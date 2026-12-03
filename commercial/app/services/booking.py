"""Booking orchestration and the booking state machine. Deterministic, no LLM.

State lives on the Google Calendar event (google_calendar.py); every change bumps `rev` and appends history[rev].

    book ─▶ confirmed ─VERK request─▶ reschedule_pending ─prospect picks slot─▶ rescheduled ─┐
              │  ▲                        │  (original slot kept while pending)               │ (any active
              │  └── expired / withdrawn ◀┘  (prev status restored)                           │  status)
              └──────────── prospect moves it directly (until start − 1 h) ─▶ rescheduled      ▼
    any active status ── VERK or prospect cancels ─▶ cancelled (terminal; event kept, transparent)

Follow-ups per booking, all idempotent and resumable from the event alone (reconcile):
  invite  (email given)   attendee + Google invitation          verk_inv: pending → sent | rejected
  CRM     crm_rev < rev   Twenty sync, one note per history event verk_crm_rev
  WA      wa_rev < rev    prospect: confirmation / template / cancellation   verk_wa_rev
  ADMIN   adm_rev < rev   VERK: new / rescheduled / cancelled only           verk_adm_rev

Concurrency (docs/ARCHITECTURE.md §Concurrency):
- In this process, one asyncio lock serialises every read → decide → write on the calendar.
- Across processes, every write after insert is a conditional update (If-Match etag): two transitions of the SAME
  booking can't both succeed; the loser gets 412, re-reads and decides again (e.g. sees `cancelled` and refuses).
- New bookings are settled after insert (earliest `created` wins). Moves of two DIFFERENT bookings into the same
  free slot by two processes are NOT guarded (Google has no conditional insert or cross-event lock) → one replica.
"""
import asyncio
import hashlib
import json
import logging
import secrets
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from app.config import Settings
from app.domain import CANCELLED, CONFIRMED, RESCHEDULE_PENDING, RESCHEDULED, Booking, Lead
from app.integrations.google_calendar import Conflict, GoogleCalendar, _h
from app.integrations.http import UpstreamError
from app.integrations.twenty import Twenty
from app.integrations.whatsapp import WhatsApp
from app.security.crypto import issue_flow_token
from app.services.availability import blocked, overlaps, slot_is_offerable, without

log = logging.getLogger("verk.booking")
REV_FIELDS = {"verk_crm_rev": "crm_rev", "verk_wa_rev": "wa_rev", "verk_adm_rev": "adm_rev"}
# ≤ 20 revisions per event: 20 history entries (< 1 kB each) + lead (< 4 kB) stay under Google's 32 kB / 300 keys.
MAX_REV = 20


class SlotTaken(Exception):
    pass


class AlreadyBooked(Exception):
    def __init__(self, booking: Booking):
        super().__init__(booking.event_id)
        self.booking = booking


class RequestClosed(Exception):
    """The Flow can't act on this booking any more (request expired/withdrawn, booking cancelled, not yours)."""


class TooLate(Exception):
    """Prospect change at or after start − PROSPECT_RESCHEDULE_CUTOFF_MINUTES."""


class Refused(Exception):
    """An operator request that the current state doesn't allow (→ HTTP 409)."""


class NotFound(Exception):
    pass


def idempotency_key(flow_token: str) -> str:
    """One Flow message = one booking request. Also Meet's createRequest.requestId."""
    return "vk" + hashlib.sha256(flow_token.encode()).hexdigest()[:30]


def iso(dt: datetime) -> str:
    return dt.isoformat(timespec="seconds")


def _rev(b: Booking, entry: dict, **props) -> dict:
    rev = b.rev + 1
    return {"verk_rev": rev, f"verk_h{rev}": _h(entry), **props}


def _room(b: Booking, needed: int) -> None:
    if b.rev + needed > MAX_REV:
        raise Refused("too many changes on this booking; cancel it and book a new one")


class BookingService:
    def __init__(self, s: Settings, calendar: GoogleCalendar, crm: Twenty, wa: WhatsApp):
        self.s, self.calendar, self.crm, self.wa = s, calendar, crm, wa
        self.lock = asyncio.Lock()

    @property
    def _window(self) -> timedelta:
        return timedelta(minutes=self.s.meeting_minutes + self.s.buffer_after_minutes)

    async def _check_slot(self, start: datetime, now: datetime, moving: Booking | None = None) -> None:
        """Revalidate against a fresh freeBusy read, immediately before the write. A booking being moved doesn't
        block its own new time."""
        busy = await self.calendar.busy(start - self._window, start + 2 * self._window)
        if not slot_is_offerable(start, without(busy, moving and (moving.start, moving.end)), now, self.s):
            raise SlotTaken

    async def _change(self, event_id: str, decide) -> tuple[Booking | None, bool]:
        """The only way state changes after insert: under the process lock, read → decide → conditional write.
        decide(b) returns calendar.update kwargs, None for "nothing to do", or raises. On 412 (changed elsewhere)
        it re-reads and decides again, so a decision is never made on stale state."""
        async with self.lock:
            for _ in range(3):
                b = await self.calendar.get(event_id)
                change = await decide(b)
                if change is None:
                    return b, False
                try:
                    return await self.calendar.update(b, **change), True
                except Conflict:
                    log.info("write conflict, re-reading", extra={"event_id": event_id})
            raise Conflict

    def cutoff(self, b: Booking) -> datetime:
        return b.start - timedelta(minutes=self.s.prospect_reschedule_cutoff_minutes)

    # ── new booking ──
    async def book(self, flow_token: str, lead: Lead, start: datetime, now: datetime | None = None) -> Booking:
        """Uniqueness rule: at most one ACTIVE booking per WhatsApp number among bookings that have not ended.
        Once the meeting has ended (or was cancelled) the prospect can book again."""
        now = now or datetime.now(timezone.utc)
        key = idempotency_key(flow_token)
        async with self.lock:
            existing = await self.calendar.find(key)
            if existing:
                return existing  # retry of the same Flow request
            active = await self.calendar.active_for(lead.wa_id, now)
            if active:
                raise AlreadyBooked(active[0])
            await self._check_slot(start, now)
            b = await self.calendar.create(key, start, lead, {"t": "booked", "at": iso(now), "to": iso(start)})
            await self._settle(b)
        log.info("booking created", extra={"event_id": b.event_id})
        return b

    async def _settle(self, b: Booking) -> None:
        """Cross-process guard after insert. Deterministic: every process agrees on who was first."""
        buf = timedelta(minutes=self.s.buffer_after_minutes)
        mine = blocked(b.start, b.end, buf)
        rivals = [o for o in await self.calendar.bookings_between(b.start - self._window, b.end + self._window)
                  if o.event_id != b.event_id and overlaps(mine, blocked(o.start, o.end, buf))]
        same_person = [o for o in await self.calendar.active_for(b.lead.wa_id, b.start - self._window)
                       if o.event_id != b.event_id]
        never = datetime.max.replace(tzinfo=timezone.utc)
        first = lambda o: (o.created or never, o.event_id)  # noqa: E731
        older = [o for o in rivals + same_person if first(o) < first(b)]
        if older:
            await self.calendar.delete(b.event_id)
            log.warning("booking lost race, removed", extra={"event_id": b.event_id})
            person_ids = {o.event_id for o in same_person}
            dup = next((o for o in older if o.event_id in person_ids), None)
            if dup:
                raise AlreadyBooked(dup)
            raise SlotTaken

    # ── rescheduling requested by VERK ──
    async def request_reschedule(self, event_id: str, reason: str, by: str, override: bool = False,
                                 now: datetime | None = None) -> tuple[Booking, bool]:
        """Returns (booking, created). Idempotent: an open request is returned as is. The request expires
        RESCHEDULE_EXPIRY_HOURS before the original start; inside that cutoff it is refused unless `override`, which
        lets the prospect answer until the prospect cutoff (start − 1 h). Never creates an already-expired request."""
        now = now or datetime.now(timezone.utc)
        if not self.s.whatsapp_reschedule_template:
            raise Refused("reschedule template not configured")

        async def decide(b):
            if b is None or not b.active:
                raise Refused("booking not found or not active")
            if b.start <= now:
                raise Refused("meeting already started or took place")
            if b.status == RESCHEDULE_PENDING:
                return None
            _room(b, 3)  # request + its outcome + a possible cancellation
            expires = b.start - timedelta(hours=self.s.reschedule_expiry_hours)
            if expires <= now:
                if not override:
                    raise Refused(f"less than {self.s.reschedule_expiry_hours} h before the meeting, so the request "
                                  "would already be expired; repeat with override_expiry_cutoff=true to let the "
                                  "prospect answer until the prospect cutoff")
                expires = self.cutoff(b)
                if expires <= now:
                    raise Refused("too close to the meeting to reschedule")
            rr = {"id": secrets.token_hex(6), "reason": reason[:300], "by": by[:80], "at": iso(now),
                  "expires": iso(expires), "prev": b.status, "override": override}
            return {"props": _rev(b, {"t": "reschedule_requested", "initiator": "verk", "rr": rr["id"],
                                      "at": rr["at"], "by": rr["by"], "reason": rr["reason"], "from": iso(b.start),
                                      "expires": rr["expires"], **({"override": True} if override else {})},
                                  verk_status=RESCHEDULE_PENDING, verk_rr=json.dumps(rr, ensure_ascii=False))}

        b, created = await self._change(event_id, decide)
        if created:
            log.info("reschedule requested", extra={"event_id": event_id, "rr": b.request["id"]})
        return b, created

    async def close_request(self, event_id: str, outcome: str, by: str, now: datetime | None = None) -> Booking:
        """outcome: 'reschedule_cancelled' (operator) | 'reschedule_expired' (reconcile). Original meeting kept."""
        now = now or datetime.now(timezone.utc)

        async def decide(b):
            if b is None:
                raise NotFound
            if b.status != RESCHEDULE_PENDING or not b.request:
                return None  # nothing open: idempotent
            if outcome == "reschedule_expired" and datetime.fromisoformat(b.request["expires"]) > now:
                return None
            rr = b.request
            return {"props": _rev(b, {"t": outcome, "rr": rr["id"], "at": iso(now), "by": by[:80],
                                      "kept": iso(b.start)}, verk_status=rr.get("prev", CONFIRMED), verk_rr="")}

        b, changed = await self._change(event_id, decide)
        if changed:
            log.info(outcome, extra={"event_id": event_id})
        return b

    def _open(self, b: Booking | None, rr_id: str, now: datetime) -> Booking:
        if b is None or b.status != RESCHEDULE_PENDING or not b.request or b.request["id"] != rr_id:
            raise RequestClosed
        if datetime.fromisoformat(b.request["expires"]) <= now:
            raise RequestClosed
        return b

    async def open_request(self, event_id: str, rr_id: str, now: datetime) -> Booking:
        """The booking whose request `rr_id` is open; RequestClosed otherwise. Checked on every Flow step."""
        return self._open(await self.calendar.get(event_id), rr_id, now)

    async def reschedule(self, event_id: str, rr_id: str, start: datetime, now: datetime | None = None) -> Booking:
        """Prospect answers VERK's request: move the SAME event (same id, same Meet) to `start`. The original slot is
        held until this single conditional write succeeds; any failure before it leaves the original untouched."""
        now = now or datetime.now(timezone.utc)

        async def decide(b):
            if b and any(h.get("t") == "rescheduled" and h.get("rr") == rr_id and h.get("to") == iso(start)
                         for h in b.history):
                return None  # retry of this completed reschedule; any other slot falls through to RequestClosed
            b = self._open(b, rr_id, now)
            await self._check_slot(start, now, moving=b)
            rr = b.request
            return {"props": _rev(b, {"t": "rescheduled", "initiator": "verk", "rr": rr["id"], "from": iso(b.start),
                                      "to": iso(start), "reason": rr["reason"], "by": rr["by"],
                                      "requested_at": rr["at"], "at": iso(now)},
                                  verk_status=RESCHEDULED, verk_rr=""),
                    "start": start, "send_updates": "all" if b.invite == "sent" else "none"}

        b, changed = await self._change(event_id, decide)
        if changed:
            log.info("rescheduled", extra={"event_id": event_id, "initiator": "verk"})
        return b

    # ── prospect actions (manage Flow) ──
    def owned(self, b: Booking | None, wa_id: str) -> Booking:
        """The booking, if it is active and belongs to this WhatsApp number; RequestClosed otherwise (never says
        which, so a token can't probe other bookings)."""
        if b is None or not b.active or b.lead.wa_id != wa_id:
            raise RequestClosed
        return b

    async def prospect_reschedule(self, event_id: str, wa_id: str, start: datetime, op: str,
                                  now: datetime | None = None) -> Booking:
        """Prospect moves their own meeting directly, until start − cutoff. `op` identifies the Flow request
        (token + slot), so Meta's retry of the same confirmation is a no-op. An open VERK request is fulfilled."""
        now = now or datetime.now(timezone.utc)

        async def decide(b):
            if b and b.history and b.history[-1].get("op") == op:
                return None
            b = self.owned(b, wa_id)
            if now >= self.cutoff(b):
                raise TooLate
            _room(b, 2)
            await self._check_slot(start, now, moving=b)
            entry = {"t": "rescheduled", "initiator": "prospect", "op": op, "from": iso(b.start), "to": iso(start),
                     "at": iso(now)}
            if b.request:
                entry["rr"] = b.request["id"]
            return {"props": _rev(b, entry, verk_status=RESCHEDULED, verk_rr=""),
                    "start": start, "send_updates": "all" if b.invite == "sent" else "none"}

        b, changed = await self._change(event_id, decide)
        if changed:
            log.info("rescheduled", extra={"event_id": event_id, "initiator": "prospect"})
        return b

    # ── cancellation (both parties) ──
    async def cancel(self, event_id: str, initiator: str, by: str, reason: str = "", wa_id: str | None = None,
                     now: datetime | None = None) -> tuple[Booking, bool]:
        """Terminal. One conditional write: status cancelled + history + transparent (frees the slot) + attendee
        removed with sendUpdates=all when an invitation had been sent. An open reschedule request dies with it.
        Idempotent: cancelling a cancelled booking returns (booking, False). No deadline (none was set)."""
        now = now or datetime.now(timezone.utc)

        async def decide(b):
            if b is None:
                raise NotFound
            if b.status == CANCELLED:
                if wa_id and b.lead.wa_id != wa_id:
                    raise RequestClosed
                return None
            if wa_id:
                self.owned(b, wa_id)
            if b.end <= now:
                raise Refused("meeting already took place")
            entry = {"t": "cancelled", "initiator": initiator, "by": by[:80], "reason": reason[:300],
                     "start": iso(b.start), "at": iso(now)}
            if b.request:
                entry["rr"] = b.request["id"]
            props = _rev(b, entry, verk_status=CANCELLED, verk_rr="")
            if b.invite == "pending":
                props["verk_inv"] = ""  # never invite to a cancelled meeting
            change = {"props": props, "cancelled": True}
            if b.invite == "sent":
                change |= {"attendees": [], "send_updates": "all"}
            return change

        b, changed = await self._change(event_id, decide)
        if changed:
            log.info("booking cancelled", extra={"event_id": event_id, "initiator": initiator})
        return b, changed

    # ── follow-ups ──
    async def _mark(self, event_id: str, **props) -> None:
        """Revision markers only move forward; other props are set as given."""
        async def decide(b):
            if b is None:
                return None
            todo = {k: v for k, v in props.items() if k not in REV_FIELDS or int(v) > getattr(b, REV_FIELDS[k])}
            return {"props": todo} if todo else None
        await self._change(event_id, decide)

    async def _invite(self, event_id: str) -> None:
        """Add the prospect as attendee (Google emails the invitation). 'sent' is kept only if Google's response
        lists the attendee — the most we can verify; delivery of the email itself is Google's."""
        email = ""

        async def decide(b):
            nonlocal email
            if b is None or b.invite != "pending" or not b.active:
                return None
            email = b.lead.email
            return {"props": {"verk_inv": "sent"}, "attendees": [{"email": email}], "send_updates": "all"}

        try:
            b, changed = await self._change(event_id, decide)
        except UpstreamError as exc:
            if exc.status and 400 <= exc.status < 500 and exc.status != 429:
                await self._mark(event_id, verk_inv="rejected")  # an address Google refuses: never claimed
            log.warning("invite not sent", extra={"event_id": event_id, "status": exc.status})
            return
        if changed and not any(a.get("email", "").lower() == email for a in b.raw.get("attendees", [])):
            await self._mark(event_id, verk_inv="rejected")

    async def follow_up(self, b: Booking) -> None:
        """Bring invite, CRM, prospect and admin notifications up to b.rev. Each step is independent: what fails stays
        pending for reconcile() and never undoes the booking, reschedule or cancellation."""
        if b.invite == "pending" and b.active:
            await self._invite(b.event_id)
            b = await self.calendar.get(b.event_id) or b
        steps = (("verk_crm_rev", b.crm_rev, self.crm.sync_booking, "crm sync pending"),
                 ("verk_wa_rev", b.wa_rev, self._notify, "whatsapp pending"),
                 ("verk_adm_rev", b.adm_rev, self._notify_admin, "admin notification pending"))
        for marker, done, action, warning in steps:
            if done >= b.rev:
                continue
            try:
                await action(b)
                await self._mark(b.event_id, **{marker: b.rev})
            except Exception as exc:
                log.warning(warning, extra={"event_id": b.event_id, "error": type(exc).__name__})

    async def _notify(self, b: Booking) -> None:
        """Prospect: one message for everything since wa_rev, from the CURRENT state (stale steps aren't replayed)."""
        pending = {h.get("t") for h in b.history[b.wa_rev:]}
        s = self.s
        if b.status == CANCELLED:
            if "cancelled" in pending:
                await self.wa.notify(b.lead.wa_id, cancellation_text(b, s), s.whatsapp_cancel_template,
                                     [first_name(b.lead), local_text(b.start, s)])
        elif b.status == RESCHEDULE_PENDING and "reschedule_requested" in pending:
            token = issue_flow_token(f"{b.event_id}~{b.request['id']}", s.flow_token_secret, kind="r")
            await self.wa.send_reschedule(b.lead.wa_id, first_name(b.lead), local_text(b.start, s), token)
        elif pending & {"booked", "rescheduled"}:
            await self.wa.send_text(b.lead.wa_id, confirmation_text(b, s))
        # request withdrawn/expired with no other news: the original meeting stands, nothing to send

    async def _notify_admin(self, b: Booking) -> None:
        """VERK: only confirmed outcomes — new booking, confirmed reschedule, confirmed cancellation."""
        s = self.s
        if not s.admin_whatsapp_number:
            return  # not configured: marked handled, never sent retroactively
        pending = {h.get("t") for h in b.history[b.adm_rev:]}
        kind = ("cancelled" if b.status == CANCELLED and "cancelled" in pending else
                None if b.status == CANCELLED else
                "booked" if "booked" in pending else "rescheduled" if "rescheduled" in pending else None)
        if kind:
            params = admin_message(b, kind, s)
            await self.wa.notify(s.admin_whatsapp_number, "\n".join(params), s.whatsapp_admin_template, params)

    async def reconcile(self, now: datetime | None = None) -> int:
        """Expire overdue reschedule requests, then finish every outstanding follow-up. Reads only the calendar."""
        now = now or datetime.now(timezone.utc)
        done = 0
        for b in await self.calendar.recent(now):
            if b.status == RESCHEDULE_PENDING and b.request and datetime.fromisoformat(b.request["expires"]) <= now:
                b = await self.close_request(b.event_id, "reschedule_expired", "system", now) or b
            if b.needs_follow_up:
                await self.follow_up(b)
                done += 1
        return done


MONTHS = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split()
DAYS = "lunes martes miércoles jueves viernes sábado domingo".split()


def human_date(dt) -> str:
    return f"{DAYS[dt.weekday()]} {dt.day} de {MONTHS[dt.month - 1]}"


def local_text(dt: datetime, s: Settings) -> str:
    local = dt.astimezone(ZoneInfo(s.booking_timezone))
    return f"{human_date(local)}, {local:%H:%M} h"


def first_name(lead: Lead) -> str:
    return lead.full_name.split()[0]


def confirmation_text(b: Booking, s: Settings) -> str:
    moved = b.status == RESCHEDULED
    lines = [f"Listo, {first_name(b.lead)}. Tu reunión con VERK " + ("se movió a:" if moved else "quedó agendada:"),
             f"{local_text(b.start, s).capitalize()} (hora del centro de México), {s.meeting_minutes} min."]
    if b.meet_url:
        lines.append(f"Google Meet: {b.meet_url}" + (" (el mismo enlace)" if moved else ""))
    if b.invite == "sent":  # only when Google's response listed the attendee
        lines.append("También te " + ("actualizamos" if moved else "enviamos") +
                     " la invitación de Google Calendar a tu correo.")
    return "\n".join(lines)



def cancellation_text(b: Booking, s: Settings) -> str:
    return (f"Hola {first_name(b.lead)}, tu reunión con VERK del {local_text(b.start, s)} quedó cancelada. "
            "Si quieres agendar otra, escríbenos por este chat.")


WHO = {"prospect": "el prospecto", "verk": "VERK"}


def admin_message(b: Booking, kind: str, s: Settings) -> list[str]:
    """[title, who, when, detail]: the four body params of the admin template, or the lines of the text message.
    Name and business only: no phone, email or form contents."""
    who = f"{b.lead.full_name} · {b.lead.business_name}"
    when = f"{local_text(b.start, s).capitalize()} ({s.meeting_minutes} min)"
    ref = f"Ref: {b.event_id}"
    meet = f"Meet: {b.meet_url} · {ref}" if b.meet_url else ref
    if kind == "booked":
        return ["Nueva reunión", who, when, meet]
    if kind == "rescheduled":
        prev = next((h.get("from") for h in reversed(b.history) if h.get("t") == "rescheduled"), None)
        before = local_text(datetime.fromisoformat(prev), s) if prev else "—"
        return ["Reunión reprogramada", who, f"Antes: {before} → Ahora: {when}", meet]
    h = next((h for h in reversed(b.history) if h.get("t") == "cancelled"), {})
    by = WHO.get(h.get("initiator", ""), "—") + (f" ({h['by']})" if h.get("initiator") == "verk" and h.get("by")
                                                 else "")
    detail = f"Canceló: {by}" + (f" · Motivo: {h['reason']}" if h.get("reason") else "") + f" · {ref}"
    return ["Reunión cancelada", who, when, detail]
