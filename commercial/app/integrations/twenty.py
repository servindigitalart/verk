"""Twenty CRM over its REST API (/rest/<objects>, Bearer API key). Never touches Twenty's database.

Idempotent sync of one booking:
  Person      matched by WhatsApp number, then by email          → created or reused (never duplicated)
  Company     matched by name (case-insensitive)                 → created or reused
  Opportunity the one with this calendarEventId, else the person's open one (stage not closed) → updated, else created
  Notes       one per history event, with a DETERMINISTIC id: uuid5(booking key, revision, event type).
              Before creating, GET /rest/notes/<id>; 404 → POST with that id. Same for its two noteTargets.
              A crash anywhere re-runs safely: nothing is created twice.
  opportunity.bookingRevision is the fast-path marker (skip when already synced), written last.

Verified against Twenty's server source (github.com/twentyhq/twenty, main, read 2026-12-03), NOT a live instance:
  - create accepts a client-supplied `id` (validated as UUID) and uses it;
  - GET /rest/<objects>/<id> answers 404 "Record not found" for a missing id;
  - filter comparators: eq neq in containsAny is gt gte lt lte startsWith endsWith like ilike. There is NO `nin`,
    so closed stages are filtered here, not in the query.
Custom fields required (docs/TWENTY_SETUP.md): company.industry, opportunity.primaryNeed, serviceInterest, source,
meetingAt, meetUrl, calendarEventId, bookingStatus, bookingRevision.
"""
import json
import uuid

import httpx

from app.config import Settings
from app.domain import Booking, Lead
from app.integrations.http import UpstreamError, request

NOTE_NS = uuid.UUID("5b0c7a52-6f53-4c55-9a43-7a8f1e3c2d10")  # fixed namespace for VERK note ids


def q(v: str) -> str:
    return json.dumps(v)  # Twenty filter values are double-quoted strings


class Twenty:
    def __init__(self, s: Settings, client: httpx.AsyncClient):
        self.s, self.client = s, client

    @property
    def configured(self) -> bool:
        return bool(self.s.twenty_api_url and self.s.twenty_api_key)

    async def _call(self, method: str, path: str, **kw) -> dict:
        r = await request(self.client, "twenty", method, f"{self.s.twenty_api_url.rstrip('/')}/rest/{path}",
                          headers={"Authorization": f"Bearer {self.s.twenty_api_key}"}, **kw)
        return r.json().get("data", {})

    async def _rows(self, objects: str, filter_: str, limit: int = 1) -> list[dict]:
        return (await self._call("GET", objects, params={"filter": filter_, "limit": limit})).get(objects, [])

    async def _first(self, objects: str, filter_: str) -> dict | None:
        rows = await self._rows(objects, filter_)
        return rows[0] if rows else None

    async def _ensure(self, objects: str, id_: str, body: dict) -> bool:
        """Create the record with this exact id unless it exists. True if created now."""
        try:
            await self._call("GET", f"{objects}/{id_}", attempts=2)
            return False
        except UpstreamError as exc:
            if exc.status != 404:
                raise
        await self._create(objects, {"id": id_, **body})
        return True

    async def _opportunity(self, b: Booking, person_id: str) -> dict | None:
        """This booking's opportunity, else the person's open one."""
        own = await self._first("opportunities", f"calendarEventId[eq]:{q(b.event_id)}")
        if own:
            return own
        closed = {x.strip() for x in self.s.twenty_closed_stages.split(",")}
        rows = await self._rows("opportunities", f"pointOfContactId[eq]:{q(person_id)}", limit=60)
        return next((o for o in rows if o.get("stage") not in closed), None)

    async def _create(self, objects: str, body: dict) -> dict:
        data = await self._call("POST", objects, json=body)
        return next(iter(data.values()))  # {"createPerson": {...}}

    async def upsert_company(self, lead: Lead) -> str:
        found = await self._first("companies", f"name[ilike]:{q(lead.business_name)}")
        if found:
            return found["id"]
        body = {"name": lead.business_name, "industry": lead.industry}
        if lead.website:
            body["domainName"] = {"primaryLinkUrl": lead.website}
        if lead.city:
            body["address"] = {"addressCity": lead.city}
        return (await self._create("companies", body))["id"]

    async def upsert_person(self, lead: Lead, company_id: str) -> str:
        found = await self._first("people", f"phones.primaryPhoneNumber[eq]:{q(lead.wa_id)}")
        if not found and lead.email:
            found = await self._first("people", f"emails.primaryEmail[eq]:{q(lead.email)}")
        if found:
            return found["id"]
        first, _, last = lead.full_name.partition(" ")
        body = {"name": {"firstName": first, "lastName": last},
                "phones": {"primaryPhoneNumber": lead.wa_id}, "companyId": company_id}
        if lead.email:
            body["emails"] = {"primaryEmail": lead.email}
        if lead.role:
            body["jobTitle"] = lead.role
        if lead.city:
            body["city"] = lead.city
        return (await self._create("people", body))["id"]

    async def sync_booking(self, b: Booking) -> None:
        """Bring Twenty up to b.rev. History is never overwritten: one Note per history event (booked, reschedule
        requested, rescheduled, request cancelled/expired, cancelled). The Opportunity shows the CURRENT meeting and
        status; its stage moves only for a new booking. Exactly-once per event via deterministic note ids."""
        lead = b.lead
        company_id = await self.upsert_company(lead)
        person_id = await self.upsert_person(lead, company_id)
        opp = await self._opportunity(b, person_id)
        same = bool(opp) and opp.get("calendarEventId") == b.event_id
        done = int(opp.get("bookingRevision") or 0) if same else 0
        if done >= b.rev:
            return
        current = {"bookingStatus": b.status.upper(), "meetingAt": b.start.isoformat(), "meetUrl": b.meet_url or "",
                   "calendarEventId": b.event_id}
        if opp is None:
            opp_id = (await self._create("opportunities", {
                "name": f"{lead.business_name} · WhatsApp", "companyId": company_id, "pointOfContactId": person_id,
                "stage": self.s.twenty_stage_booked, "primaryNeed": lead.main_problem,
                "serviceInterest": lead.service_interest, "source": self.s.twenty_source,
                "bookingRevision": 0, **current}))["id"]
        else:
            opp_id = opp["id"]
            if not same:  # a new booking on the prospect's open opportunity: it moves to «meeting booked»
                current |= {"stage": self.s.twenty_stage_booked, "primaryNeed": lead.main_problem,
                            "serviceInterest": lead.service_interest}
        for rev in range(done + 1, b.rev + 1):
            entry = b.history[rev - 1] if rev <= len(b.history) else {"t": "unknown"}
            nid = note_id(b, rev, entry)
            await self._ensure("notes", nid, {"title": note_title(entry),
                                              "bodyV2": {"markdown": note_markdown(b, entry, rev)}})
            for kind, target in (("opportunity", {"opportunityId": opp_id}), ("person", {"personId": person_id})):
                await self._ensure("noteTargets", str(uuid.uuid5(NOTE_NS, f"{nid}:{kind}")),
                                   {"noteId": nid, **target})
        await self._call("PATCH", f"opportunities/{opp_id}", json={**current, "bookingRevision": b.rev})


TITLES = {"booked": "Reunión agendada", "reschedule_requested": "Reprogramación solicitada",
          "rescheduled": "Reunión reprogramada", "reschedule_cancelled": "Reprogramación cancelada",
          "reschedule_expired": "Reprogramación expirada", "cancelled": "Reunión cancelada"}
WHO = {"prospect": "el prospecto", "verk": "VERK"}


def note_id(b: Booking, rev: int, entry: dict) -> str:
    """Stable identity of one business event: booking identity + revision + event type."""
    return str(uuid.uuid5(NOTE_NS, f"{b.key}:{rev}:{entry.get('t')}"))


def note_title(entry: dict) -> str:
    when = entry.get("to") or entry.get("from") or entry.get("kept") or entry.get("start") or ""
    return f"{TITLES.get(entry.get('t'), 'Cambio de reunión')} · {when[:16].replace('T', ' ')}"


def note_markdown(b: Booking, entry: dict, rev: int) -> str:
    lead = b.lead
    rows = [("Fecha original", entry.get("from")), ("Nueva fecha", entry.get("to")),
            ("Se mantiene", entry.get("kept")), ("Reunión cancelada", entry.get("start")),
            ("Iniciado por", WHO.get(entry.get("initiator", ""))), ("Motivo", entry.get("reason")),
            ("Solicitada por", entry.get("by")), ("Solicitada el", entry.get("requested_at")),
            ("Vence", entry.get("expires")), ("Registrado", entry.get("at")), ("Meet", b.meet_url)]
    if entry.get("t") == "booked":
        rows += [("Necesidad", lead.main_problem), ("Servicio de interés", lead.service_interest),
                 ("Contexto", lead.context)]
    rows += [("Evento de Calendar", b.event_id), ("Revisión", str(rev)), ("Referencia", b.key)]
    return "\n".join(f"- **{k}:** {v}" for k, v in rows if v)
