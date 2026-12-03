"""Google Calendar API v3 over HTTP. Only the dedicated calendar (GOOGLE_CALENDAR_ID) is ever read or written.

The event is the booking's durable record. Its PRIVATE extendedProperties hold the state. The extended-properties
guide documents private properties as visible only on this calendar's copy of the event, not on attendees' copies.

Behavior relied on (developers.google.com/workspace/calendar/api, re-read 2026-12-03):
- Limits: key ≤ 44 chars (longer = silently dropped), value ≤ 1024 chars (longer = silently truncated),
  ≤ 300 properties / 32 kB per event. → lead fields ≤ 600 chars (domain.py), history entries < 1024 (_h),
  at most MAX_REV revisions per event (booking.py).
- Every change after insert is a full events.update (PUT) of the event exactly as last read, with
  `If-Match: <etag>`. version-resources guide: "you can specify an If-Match header that contains the value of the etag
  from the previous retrieval … Otherwise, you will get a 412 (Precondition failed)". That guide documents it for
  update/delete, not patch, which is why patch is no longer used. A full update also removes the open question of
  how patch merges extendedProperties: we send the whole map. 412 → Conflict → the caller re-reads and re-decides.
- conferenceDataVersion=1 on every write ("set … to 1 for all event modification requests"); the conferenceData
  read back is sent back unchanged, so the Meet link is kept on a time change.
- Deleted events are "only guaranteed to have the id field populated" and "will eventually disappear". So a
  cancellation never deletes: the event stays (status prop = cancelled, transparency = transparent: "does not
  block time on the calendar") and remains the record for pending CRM sync and notifications.
- events.list `privateExtendedProperty=name=value`: never more than one per call (guide says OR, reference AND).
  timeMin filters by event END, timeMax by START.
"""
import copy
import json
import time
from datetime import datetime, timedelta
from urllib.parse import quote

import httpx

from app.config import Settings
from app.domain import CONFIRMED, Booking, Lead
from app.integrations.http import UpstreamError, request

API = "https://www.googleapis.com/calendar/v3"
TOKEN_URL = "https://oauth2.googleapis.com/token"
LEAD_PREFIX = "l_"


class Conflict(Exception):
    """412: the event changed since it was read (another request or process). Re-read and decide again."""


class GoogleCalendar:
    def __init__(self, s: Settings, client: httpx.AsyncClient):
        self.s, self.client = s, client
        self._token, self._expires = "", 0.0

    @property
    def configured(self) -> bool:
        s = self.s
        return all([s.google_oauth_client_id, s.google_oauth_client_secret,
                    s.google_oauth_refresh_token, s.google_calendar_id])

    async def _headers(self) -> dict:
        if time.monotonic() >= self._expires:
            r = await request(self.client, "google_oauth", "POST", TOKEN_URL, data={
                "client_id": self.s.google_oauth_client_id,
                "client_secret": self.s.google_oauth_client_secret,
                "refresh_token": self.s.google_oauth_refresh_token,
                "grant_type": "refresh_token"})
            body = r.json()
            self._token, self._expires = body["access_token"], time.monotonic() + body["expires_in"] - 60
        return {"Authorization": f"Bearer {self._token}"}

    @property
    def _events_url(self) -> str:
        return f"{API}/calendars/{quote(self.s.google_calendar_id, safe='')}/events"

    async def _call(self, method: str, url: str, headers_extra: dict | None = None, **kw) -> httpx.Response:
        headers = await self._headers() | (headers_extra or {})
        return await request(self.client, "google_calendar", method, url, headers=headers, **kw)

    # ── reads ──
    async def busy(self, start: datetime, end: datetime) -> list[tuple[datetime, datetime]]:
        r = await self._call("POST", f"{API}/freeBusy", json={
            "timeMin": start.isoformat(), "timeMax": end.isoformat(), "timeZone": self.s.booking_timezone,
            "items": [{"id": self.s.google_calendar_id}]})
        cal = r.json()["calendars"][self.s.google_calendar_id]
        if cal.get("errors"):
            raise RuntimeError("freeBusy returned calendar errors")  # e.g. notFound: never treat as free
        return [(datetime.fromisoformat(b["start"]), datetime.fromisoformat(b["end"])) for b in cal["busy"]]

    async def get(self, event_id: str) -> Booking | None:
        try:
            r = await self._call("GET", f"{self._events_url}/{quote(event_id, safe='')}", attempts=2)
        except UpstreamError as exc:
            if exc.status in (404, 410):
                return None
            raise
        ev = r.json()
        return to_booking(ev) if ev.get("status") != "cancelled" and is_booking(ev) else None

    async def find(self, key: str) -> Booking | None:
        items = await self._list({"privateExtendedProperty": f"verk_key={key}"})
        return to_booking(items[0]) if items else None

    async def active_for(self, wa_id: str, now: datetime) -> list[Booking]:
        """This prospect's ACTIVE (not cancelled) bookings that have not ended yet."""
        items = await self._list({"privateExtendedProperty": f"{LEAD_PREFIX}wa_id={wa_id}",
                                  "timeMin": now.isoformat()})
        return [b for b in map(to_booking, filter(is_booking, items)) if b.active]

    async def bookings_between(self, start: datetime, end: datetime) -> list[Booking]:
        """ACTIVE VERK bookings overlapping [start, end)."""
        items = await self._list({"privateExtendedProperty": "verk_v=1",
                                  "timeMin": start.isoformat(), "timeMax": end.isoformat()})
        return [b for b in map(to_booking, filter(is_booking, items)) if b.active]

    async def recent(self, now: datetime, days_back: int = 30) -> list[Booking]:
        """Every VERK booking that ended in the last `days_back` days or is still ahead: the reconcile set."""
        items = await self._list({"privateExtendedProperty": "verk_v=1",
                                  "timeMin": (now - timedelta(days=days_back)).isoformat()})
        return [to_booking(e) for e in items if is_booking(e)]

    async def _list(self, params: dict) -> list[dict]:
        out, page = [], None
        while True:
            r = await self._call("GET", self._events_url, params={
                "singleEvents": "true", "showDeleted": "false", "maxResults": 250, **params,
                **({"pageToken": page} if page else {})})
            body = r.json()
            out += [e for e in body.get("items", []) if e.get("status") != "cancelled"]
            page = body.get("nextPageToken")
            if not page:
                return out

    # ── writes ──
    async def create(self, key: str, start: datetime, lead: Lead, history0: dict) -> Booking:
        """20-minute event + new Meet. No attendees here: the email invite is a separate, tracked step, so an
        address Google refuses can never block or undo a booking."""
        end = start + timedelta(minutes=self.s.meeting_minutes)  # the buffer is an availability rule only
        tz = self.s.booking_timezone
        props = {"verk_v": "1", "verk_key": key, "verk_status": CONFIRMED, "verk_rev": "1",
                 "verk_crm_rev": "0", "verk_wa_rev": "0", "verk_adm_rev": "0",
                 "verk_inv": "pending" if lead.email else "",
                 "verk_rr": "", "verk_h1": _h(history0),
                 **{LEAD_PREFIX + k: v for k, v in lead.model_dump().items() if v}}
        r = await self._call(
            "POST", self._events_url, params={"conferenceDataVersion": 1, "sendUpdates": "none"},
            json={"summary": f"VERK · {lead.business_name}",
                  "description": event_description(lead),
                  "start": {"dateTime": start.isoformat(), "timeZone": tz},
                  "end": {"dateTime": end.isoformat(), "timeZone": tz},
                  "guestsCanInviteOthers": False, "guestsCanSeeOtherGuests": False,
                  "conferenceData": {"createRequest": {"requestId": key,
                                                       "conferenceSolutionKey": {"type": "hangoutsMeet"}}},
                  "extendedProperties": {"private": props}})
        return to_booking(r.json())

    async def update(self, b: Booking, props: dict | None = None, *, start: datetime | None = None,
                     attendees: list[dict] | None = None, cancelled: bool = False,
                     send_updates: str = "none") -> Booking:
        """Conditional full update of the event as last read (b.raw). props: private keys to set (None = remove).
        Raises Conflict when the event changed since b was read."""
        body = copy.deepcopy(b.raw)
        for k in ("etag", "hangoutLink", "htmlLink", "iCalUID", "created", "updated", "creator", "organizer",
                  "kind", "sequence"):
            body.pop(k, None)  # read-only fields: leave them to Google
        private = body.setdefault("extendedProperties", {}).setdefault("private", {})
        for k, v in (props or {}).items():
            if v is None:
                private.pop(k, None)
            else:
                private[k] = str(v)
        if start is not None:  # same event, same conferenceData → same Meet link
            tz = self.s.booking_timezone
            body["start"] = {"dateTime": start.isoformat(), "timeZone": tz}
            body["end"] = {"dateTime": (start + timedelta(minutes=self.s.meeting_minutes)).isoformat(),
                           "timeZone": tz}
        if attendees is not None:
            body["attendees"] = attendees
        if cancelled:
            body["transparency"] = "transparent"  # stops blocking availability; the record stays
            body["summary"] = "Cancelada · " + body.get("summary", "").removeprefix("Cancelada · ")
        try:
            r = await self._call("PUT", f"{self._events_url}/{quote(b.event_id, safe='')}",
                                 params={"conferenceDataVersion": 1, "sendUpdates": send_updates}, json=body,
                                 headers_extra={"If-Match": b.raw.get("etag", "*")})
        except UpstreamError as exc:
            if exc.status == 412:
                raise Conflict from exc
            raise
        return to_booking(r.json())

    async def delete(self, event_id: str) -> None:
        """Only for our own losing insert in a race (it never had attendees)."""
        await self._call("DELETE", f"{self._events_url}/{quote(event_id, safe='')}",
                         params={"sendUpdates": "none"})


def _h(entry: dict) -> str:
    """History entry as compact JSON, kept under the 1024-char value limit by trimming the free-text reason."""
    raw = json.dumps(entry, ensure_ascii=False, separators=(",", ":"))
    if len(raw) > 1000 and entry.get("reason"):
        return _h({**entry, "reason": entry["reason"][: max(0, len(entry["reason"]) - (len(raw) - 1000))]})
    return raw


def event_description(lead: Lead) -> str:
    rows = [("Contacto", lead.full_name), ("Puesto", lead.role), ("Negocio", lead.business_name),
            ("Giro", lead.industry), ("Ciudad", lead.city), ("Sitio", lead.website), ("Correo", lead.email),
            ("Necesidad", lead.main_problem), ("Servicio", lead.service_interest), ("Contexto", lead.context)]
    return "\n".join(f"{k}: {v}" for k, v in rows if v) + "\n\nOrigen: WhatsApp Flow"


def meet_url(event: dict) -> str | None:
    if event.get("hangoutLink"):
        return event["hangoutLink"]
    for ep in event.get("conferenceData", {}).get("entryPoints", []):
        if ep.get("entryPointType") == "video":
            return ep.get("uri")
    return None


def is_booking(event: dict) -> bool:
    return "verk_key" in event.get("extendedProperties", {}).get("private", {})


def to_booking(event: dict) -> Booking:
    p = event.get("extendedProperties", {}).get("private", {})
    rev = int(p.get("verk_rev", "1"))
    lead = Lead.model_validate({k.removeprefix(LEAD_PREFIX): v for k, v in p.items() if k.startswith(LEAD_PREFIX)})
    return Booking(
        key=p["verk_key"], event_id=event["id"], lead=lead, meet_url=meet_url(event),
        start=datetime.fromisoformat(event["start"]["dateTime"]),
        end=datetime.fromisoformat(event["end"]["dateTime"]),
        created=datetime.fromisoformat(event["created"].replace("Z", "+00:00")) if event.get("created") else None,
        status=p.get("verk_status", CONFIRMED), rev=rev,
        crm_rev=int(p.get("verk_crm_rev", "0")), wa_rev=int(p.get("verk_wa_rev", "0")),
        adm_rev=int(p.get("verk_adm_rev", "0")), invite=p.get("verk_inv", ""),
        history=[json.loads(p[f"verk_h{i}"]) for i in range(1, rev + 1) if p.get(f"verk_h{i}")],
        request=json.loads(p["verk_rr"]) if p.get("verk_rr") else None,
        raw=event)
