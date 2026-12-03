"""WhatsApp Flow screen logic. Stateless between requests: everything comes from the signed flow_token, the Google
Calendar event, or the `lead` string the screens pass along (re-validated every time).

booking    (flow/booking_flow.json,    token kind "b", subject = wa_id)
  DATOS ─navigate→ NECESIDAD ─exchange→ FECHA ─exchange→ HORA ─exchange→ RESUMEN ─exchange→ SUCCESS
reschedule (flow/reschedule_flow.json, token kind "r", subject = event_id~request_id; opened from VERK's template)
  INIT → FECHA ─exchange→ HORA ─exchange→ RESUMEN ─exchange→ SUCCESS
manage     (flow/manage_flow.json,     token kind "m", subject = event_id~wa_id; sent when a prospect with an
            active booking writes to the chat)
  INIT → GESTION ─exchange→ FECHA → HORA → CONFIRMAR (reschedule)     ─exchange→ SUCCESS
                 └─exchange→ CONFIRMAR (cancel: explicit confirmation) ─exchange→ SUCCESS
For r and m the lead and number come from the event, never from the client, and the event's number must match the
token's. Every response is either the same screen or a forward edge of routing_model (Meta rejects other
transitions client-side): a slot taken at confirmation stays on the confirmation screen with the next free slot.
"""
import json
from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from pydantic import ValidationError

from app.config import Settings
from app.domain import Booking, Lead, lead_error_message
from app.services.availability import bookable_dates, slots_for_day, without
from app.services.booking import (
    AlreadyBooked,
    BookingService,
    NotFound,
    Refused,
    RequestClosed,
    SlotTaken,
    TooLate,
    human_date,
    idempotency_key,
    local_text,
)

NO_AVAILABILITY = "Por ahora no hay horarios disponibles. Te escribiremos para coordinar."
SLOT_GONE = "Ese horario acaba de ocuparse. Te proponemos el siguiente disponible."
CLOSED = "Esta solicitud ya no está activa. Tu reunión original se mantiene."
LEAD_FIELDS = list(Lead.model_fields)


class FlowTokenInvalid(Exception):
    """→ HTTP 427: WhatsApp shows the message and disables the Flow's button."""

    def __init__(self, message: str):
        super().__init__(message)
        self.message = message


def already_booked_message(b: Booking, s: Settings) -> str:
    return (f"Ya tienes una reunión con VERK el {local_text(b.start, s)}. "
            "Para cambiarla o cancelarla, escríbenos por este chat.")


class FlowHandler:
    def __init__(self, s: Settings, bookings: BookingService):
        self.s, self.bookings = s, bookings

    async def handle(self, req: dict, kind: str, subject: str,
                     now: datetime | None = None) -> tuple[dict, Booking | None]:
        """Returns (response, booking). A booking means the caller must schedule follow_up."""
        now = now or datetime.now(timezone.utc)
        if kind == "r":
            return await self._reschedule(req, subject, now)
        if kind == "m":
            return await self._manage(req, subject, now)
        if kind != "b":
            raise FlowTokenInvalid("Este formulario ya no es válido.")
        wa_id = subject
        action, screen, data = req.get("action"), req.get("screen"), req.get("data") or {}
        if action == "INIT":
            return {"screen": "DATOS", "data": {}}, None
        if action != "data_exchange":
            raise ValueError(f"unsupported action {action!r}")

        if screen == "NECESIDAD":
            try:
                lead = Lead.model_validate({**{k: data.get(k, "") for k in LEAD_FIELDS}, "wa_id": wa_id})
            except ValidationError as exc:
                return {"screen": "NECESIDAD", "data": {"error_message": lead_error_message(exc)}}, None
            active = await self.bookings.calendar.active_for(wa_id, now)
            if active:
                return {"screen": "NECESIDAD", "data": {
                    "error_message": already_booked_message(active[0], self.s)}}, None
            return await self._dates(lead, now, origin="NECESIDAD"), None

        lead = Lead.model_validate({**json.loads(data["lead"]), "wa_id": wa_id})
        if screen == "FECHA":
            return await self._times(lead, date.fromisoformat(data["date"]), now), None
        if screen == "HORA":
            return self._summary(lead, data["slot"]), None
        if screen == "RESUMEN":
            if not data.get("slot"):
                return self._no_slot(lead, "RESUMEN"), None
            start = datetime.fromisoformat(data["slot"])
            try:
                booking = await self.bookings.book(req["flow_token"], lead, start, now)
            except SlotTaken:
                return await self._slot_gone(lead, start, now), None
            except AlreadyBooked as exc:
                resp = self._summary(lead, data["slot"])
                resp["data"]["error_message"] = already_booked_message(exc.booking, self.s)
                return resp, None
            return self._success(req, booking), booking
        raise ValueError(f"unknown screen {screen!r}")

    # ── VERK asked to reschedule (template button) ──
    async def _reschedule(self, req: dict, subject: str, now: datetime) -> tuple[dict, Booking | None]:
        event_id, _, rr_id = subject.partition("~")
        action, screen, data = req.get("action"), req.get("screen"), req.get("data") or {}
        if action == "data_exchange" and screen == "RESUMEN":
            try:
                if not data.get("slot"):
                    b = await self.bookings.open_request(event_id, rr_id, now)
                    return self._no_slot(b.lead, "RESUMEN", b), None
                start = datetime.fromisoformat(data["slot"])
                booking = await self.bookings.reschedule(event_id, rr_id, start, now)
            except RequestClosed:
                raise FlowTokenInvalid(CLOSED + " Escríbenos si necesitas otro cambio.") from None
            except SlotTaken:
                b = await self._open(event_id, rr_id, now)
                return await self._slot_gone(b.lead, start, now, b), None
            return self._success(req, booking), booking

        b = await self._open(event_id, rr_id, now)
        if action == "INIT":
            resp = await self._dates(b.lead, now, origin=None, current=b)
            if resp is None:
                raise FlowTokenInvalid(NO_AVAILABILITY + " Tu reunión original se mantiene.")
            resp["data"]["intro"] = (f"Necesitamos mover tu reunión del {local_text(b.start, self.s)}. "
                                     "Elige un nuevo día; tu horario actual se mantiene hasta que confirmes.")
            return resp, None
        if action != "data_exchange":
            raise ValueError(f"unsupported action {action!r}")
        if screen == "FECHA":
            return await self._times(b.lead, date.fromisoformat(data["date"]), now, current=b), None
        if screen == "HORA":
            return self._summary(b.lead, data["slot"], current=b), None
        raise ValueError(f"unknown screen {screen!r}")

    async def _open(self, event_id: str, rr_id: str, now: datetime) -> Booking:
        try:
            return await self.bookings.open_request(event_id, rr_id, now)
        except RequestClosed:
            raise FlowTokenInvalid(CLOSED) from None

    # ── the prospect manages their own booking ──
    async def _manage(self, req: dict, subject: str, now: datetime) -> tuple[dict, Booking | None]:
        event_id, _, wa_id = subject.partition("~")
        action, screen, data = req.get("action"), req.get("screen"), req.get("data") or {}
        if action == "data_exchange" and screen == "CONFIRMAR":
            return await self._manage_confirm(req, event_id, wa_id, data, now)

        try:  # identity: the event's number must be the token's number
            b = self.bookings.owned(await self.bookings.calendar.get(event_id), wa_id)
        except RequestClosed:
            raise FlowTokenInvalid("Esta reunión ya no está activa. Escríbenos si necesitas algo más.") from None
        if action == "INIT":
            return self._gestion(b, now), None
        if action != "data_exchange":
            raise ValueError(f"unsupported action {action!r}")
        if screen == "GESTION":
            if data.get("accion") == "cancelar":
                return {"screen": "CONFIRMAR", "data": {
                    "accion": "cancelar", "slot": "", "ask_reason": True,
                    "summary": f"¿Cancelar tu reunión con VERK del {local_text(b.start, self.s)}? "
                               "Esta acción no se puede deshacer."}}, None
            if now >= self.bookings.cutoff(b):
                return self._gestion(b, now, error=self._too_late_text()), None
            resp = await self._dates(b.lead, now, origin=None, current=b)
            if resp is None:
                return self._gestion(b, now, error=NO_AVAILABILITY), None
            return resp, None
        if screen == "FECHA":
            return await self._times(b.lead, date.fromisoformat(data["date"]), now, current=b), None
        if screen == "HORA":
            return self._summary(b.lead, data["slot"], current=b, screen="CONFIRMAR"), None
        raise ValueError(f"unknown screen {screen!r}")

    async def _manage_confirm(self, req, event_id, wa_id, data, now) -> tuple[dict, Booking | None]:
        """The explicit confirmation. Only this step changes anything; opening the Flow never does."""
        try:
            if data.get("accion") == "cancelar":
                booking, _ = await self.bookings.cancel(event_id, "prospect", "prospecto",
                                                        reason=(data.get("motivo") or "").strip(), wa_id=wa_id,
                                                        now=now)
                return self._success(req, booking), booking
            if data.get("accion") != "reprogramar":
                raise ValueError("unknown accion")
            if not data.get("slot"):
                b = self.bookings.owned(await self.bookings.calendar.get(event_id), wa_id)
                return self._no_slot(b.lead, "CONFIRMAR", b), None
            start = datetime.fromisoformat(data["slot"])
            op = idempotency_key(f"{req['flow_token']}|{data['slot']}")
            booking = await self.bookings.prospect_reschedule(event_id, wa_id, start, op, now)
            return self._success(req, booking), booking
        except (RequestClosed, NotFound):
            raise FlowTokenInvalid("Esta reunión ya no está activa. Escríbenos si necesitas algo más.") from None
        except Refused:
            raise FlowTokenInvalid("Esta reunión ya ocurrió. Escríbenos si necesitas algo más.") from None
        except TooLate:
            raise FlowTokenInvalid(self._too_late_text() + " Tu reunión se mantiene.") from None
        except SlotTaken:
            b = self.bookings.owned(await self.bookings.calendar.get(event_id), wa_id)
            return await self._slot_gone(b.lead, start, now, b, screen="CONFIRMAR"), None

    def _too_late_text(self) -> str:
        return (f"Ya no es posible cambiar la fecha: faltan menos de "
                f"{self.s.prospect_reschedule_cutoff_minutes} minutos para la reunión. Aún puedes cancelarla.")

    def _gestion(self, b: Booking, now: datetime, error: str | None = None) -> dict:
        text = (f"Tu reunión con VERK: {local_text(b.start, self.s)} (centro de México), "
                f"{self.s.meeting_minutes} min por Google Meet.")
        if b.meet_url:
            text += f"\n{b.meet_url}"
        data = {"summary": text}
        if error:
            data["error_message"] = error
        return {"screen": "GESTION", "data": data}

    # ── screens ──
    def _success(self, req: dict, booking: Booking) -> dict:
        return {"screen": "SUCCESS", "data": {"extension_message_response": {
            "params": {"flow_token": req["flow_token"], "event_id": booking.event_id}}}}

    def _summary(self, lead: Lead, slot: str, current: Booking | None = None, screen: str = "RESUMEN") -> dict:
        when = local_text(datetime.fromisoformat(slot), self.s).capitalize()
        text = f"{when} (centro de México) · {self.s.meeting_minutes} min por Google Meet."
        if current:
            text += f"\nAntes: {local_text(current.start, self.s)}. Se mantiene el mismo enlace de Meet."
        else:
            text += f"\n{lead.business_name} · {lead.full_name}"
        if screen == "CONFIRMAR":
            return {"screen": screen, "data": {"accion": "reprogramar", "slot": slot, "summary": text,
                                               "ask_reason": False}}
        return {"screen": screen, "data": {"lead": lead.model_dump_json(), "slot": slot, "summary": text}}

    def _no_slot(self, lead: Lead, screen: str, current: Booking | None = None) -> dict:
        data = {"slot": "", "summary": NO_AVAILABILITY, "error_message": NO_AVAILABILITY}
        if screen == "CONFIRMAR":
            data |= {"accion": "reprogramar", "ask_reason": False}
        else:
            data["lead"] = lead.model_dump_json()
        return {"screen": screen, "data": data}

    async def _busy(self, start: datetime, end: datetime, current: Booking | None) -> list:
        return without(await self.bookings.calendar.busy(start, end), current and (current.start, current.end))

    async def _slot_gone(self, lead: Lead, start: datetime, now: datetime, current: Booking | None = None,
                         screen: str = "RESUMEN") -> dict:
        """Stay on the confirmation screen and propose the next free slot after the one just taken."""
        nxt = None
        days = [d for d in bookable_dates(now, self.s)
                if d >= start.astimezone(ZoneInfo(self.s.booking_timezone)).date()]
        if days:
            tz = ZoneInfo(self.s.booking_timezone)
            busy = await self._busy(now, datetime.combine(days[-1] + timedelta(days=1), datetime.min.time(), tz),
                                    current)
            nxt = next((t for d in days for t in slots_for_day(d, busy, now, self.s) if t > start), None)
        if nxt is None:
            return self._no_slot(lead, screen, current)
        resp = self._summary(lead, nxt.isoformat(), current, screen)
        resp["data"]["error_message"] = SLOT_GONE
        return resp

    async def _dates(self, lead: Lead, now: datetime, origin: str | None,
                     current: Booking | None = None) -> dict | None:
        days = bookable_dates(now, self.s)
        if days:
            tz = ZoneInfo(self.s.booking_timezone)
            busy = await self._busy(now, datetime.combine(days[-1] + timedelta(days=1), datetime.min.time(), tz),
                                    current)
            days = [d for d in days if slots_for_day(d, busy, now, self.s)]
        if not days:
            return {"screen": origin, "data": {"error_message": NO_AVAILABILITY}} if origin else None
        data = {"lead": lead.model_dump_json(),
                "dates": [{"id": d.isoformat(), "title": human_date(d).capitalize()} for d in days]}
        if current:
            data["intro"] = (f"Tu reunión actual: {local_text(current.start, self.s)}. Elige un nuevo día; "
                             "se mantiene hasta que confirmes.")
        return {"screen": "FECHA", "data": data}

    async def _times(self, lead: Lead, day: date, now: datetime, current: Booking | None = None) -> dict | None:
        tz = ZoneInfo(self.s.booking_timezone)
        start = datetime.combine(day, datetime.min.time(), tz)
        slots = slots_for_day(day, await self._busy(start, start + timedelta(days=1), current), now, self.s)
        if not slots:  # stay on FECHA (same screen) with the refreshed list
            resp = await self._dates(lead, now, origin=None, current=current)
            if resp is None:
                return {"screen": "FECHA", "data": {"lead": lead.model_dump_json(), "dates": [],
                                                    "error_message": NO_AVAILABILITY}}
            resp["data"]["error_message"] = "Ese día ya no tiene horarios. Elige otro."
            return resp
        return {"screen": "HORA", "data": {
            "lead": lead.model_dump_json(),
            "times": [{"id": t.isoformat(), "title": f"{t.astimezone(tz):%H:%M}"} for t in slots]}}
