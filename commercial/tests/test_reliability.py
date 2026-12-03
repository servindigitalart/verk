"""Concurrency, duplicates and restart recovery (all external APIs faked)."""
import asyncio
import json
from datetime import datetime, timedelta, timezone

import httpx
import pytest
from fastapi.testclient import TestClient

from app.domain import Lead
from app.integrations.google_calendar import GoogleCalendar
from app.integrations.twenty import Twenty
from app.integrations.whatsapp import WhatsApp
from app.services.availability import bookable_dates, slots_for_day
from app.services.booking import AlreadyBooked, BookingService, NotFound, RequestClosed, SlotTaken
from tests.conftest import ADMIN
from tests.test_app import FORM, WA, exchange, new_app, run_flow, token_for


def service(settings, fake) -> BookingService:
    """One BookingService = one process (its own lock)."""
    client = httpx.AsyncClient(transport=fake.transport())
    return BookingService(settings, GoogleCalendar(settings, client), Twenty(settings, client),
                          WhatsApp(settings, client))


def lead(wa=WA, **kw) -> Lead:
    return Lead.model_validate({**FORM, "wa_id": wa, **kw})


def first_slots(settings, n=2):
    now = datetime.now(timezone.utc)
    for d in bookable_dates(now, settings):
        slots = slots_for_day(d, [], now, settings)
        if len(slots) >= n:
            return slots[:n]


async def outcome(coro):
    try:
        return await coro
    except (SlotTaken, AlreadyBooked) as exc:
        return exc


# ── A. concurrency ──
def test_simultaneous_same_slot_one_process(settings, fake):
    svc, (slot, _) = service(settings, fake), first_slots(settings)

    async def race():
        return await asyncio.gather(*(outcome(svc.book(f"t{i}", lead(f"52155000000{i}"), slot)) for i in range(5)))

    results = asyncio.run(race())
    assert sum(not isinstance(r, Exception) for r in results) == 1
    assert all(isinstance(r, SlotTaken) for r in results if isinstance(r, Exception))
    assert len(fake.events) == 1


def test_simultaneous_same_slot_two_processes(settings, fake):
    """Two replicas (separate locks) whose freeBusy reads both predate the other's insert. The post-insert settle
    keeps exactly one: the event created first."""
    fake.stale_freebusy = True
    a, b = service(settings, fake), service(settings, fake)
    slot, _ = first_slots(settings)

    async def race():
        return await asyncio.gather(outcome(a.book("ta", lead("5215500000001"), slot)),
                                    outcome(b.book("tb", lead("5215500000002"), slot)))

    ra, rb = asyncio.run(race())
    assert [isinstance(r, SlotTaken) for r in (ra, rb)].count(True) == 1
    (ev,) = fake.events.values()
    winner = ra if not isinstance(ra, Exception) else rb
    assert ev["id"] == winner.event_id


def test_settle_is_deterministic_when_both_inserted(settings, fake):
    """Both processes inserted before either settled: both agree the earlier `created` wins."""
    a, b = service(settings, fake), service(settings, fake)
    slot, _ = first_slots(settings)

    async def run():
        ea = await a.calendar.create("ka", slot, lead("5215500000001"), {"t": "booked"})
        eb = await b.calendar.create("kb", slot, lead("5215500000002"), {"t": "booked"})
        await a._settle(ea)  # A is older: keeps
        with pytest.raises(SlotTaken):
            await b._settle(eb)
        return ea

    ea = asyncio.run(run())
    assert list(fake.events) == [ea.event_id]


# ── C. duplicates ──
def test_same_prospect_two_tokens_at_once(settings, fake):
    svc, (s1, s2) = service(settings, fake), first_slots(settings)

    async def race():
        return await asyncio.gather(outcome(svc.book("t1", lead(), s1)), outcome(svc.book("t2", lead(), s2)))

    results = asyncio.run(race())
    assert sum(isinstance(r, AlreadyBooked) for r in results) == 1 and len(fake.events) == 1
    assert len(fake.inserts) == 1  # caught before writing anything (settle is only the cross-process backstop)


def test_same_prospect_two_processes(settings, fake):
    a, b = service(settings, fake), service(settings, fake)
    s1, s2 = first_slots(settings)

    async def run():
        ea = await a.calendar.create("ka", s1, lead(), {"t": "booked"})
        eb = await b.calendar.create("kb", s2, lead(), {"t": "booked"})
        await a._settle(ea)
        with pytest.raises(AlreadyBooked):
            await b._settle(eb)

    asyncio.run(run())
    assert len(fake.events) == 1


def test_same_request_retried_is_one_booking(settings, fake):
    svc, (slot, other) = service(settings, fake), first_slots(settings)

    async def run():
        first = await svc.book("same-token", lead(), slot)
        again = await svc.book("same-token", lead(), other)  # even with a different slot: same request
        return first, again

    first, again = asyncio.run(run())
    assert first.event_id == again.event_id and len(fake.events) == 1


def test_existing_prospect_is_told_and_can_book_after_meeting(app_client, fake):
    c = app_client
    run_flow(c, token_for())
    out = exchange(c, token_for(), "NECESIDAD", FORM)  # new Flow, new token, same number
    assert out["screen"] == "NECESIDAD" and "Ya tienes una reunión" in out["data"]["error_message"]
    assert len(fake.events) == 1
    # the meeting happened → not active any more → a new booking is allowed (no indefinite block)
    (ev,) = fake.events.values()
    past = datetime.now(timezone.utc) - timedelta(days=2)
    ev["start"]["dateTime"], ev["end"]["dateTime"] = past.isoformat(), (past + timedelta(minutes=20)).isoformat()
    done, _ = run_flow(c, token_for())
    assert done["screen"] == "SUCCESS" and len(fake.events) == 2
    assert len(fake.twenty["people"]) == 1 and len(fake.twenty["opportunities"]) == 1  # same person/opportunity


# ── B. restart recovery ──
def test_restart_recovers_pending_follow_ups(settings, fake):
    fake.fail["twenty"], fake.fail["whatsapp"] = 503, 503
    with TestClient(new_app(settings, fake)) as c1:
        done, _ = run_flow(c1, token_for())
        assert done["screen"] == "SUCCESS"
    (eid,) = fake.events
    assert fake.prop(eid, "verk_crm_rev") == "0" and fake.prop(eid, "verk_wa_rev") == "0" and fake.sent == []
    assert fake.prop(eid, "verk_adm_rev") == "0"

    # process gone. Integrations recover; a brand-new process knows nothing but the calendar.
    del fake.fail["twenty"], fake.fail["whatsapp"]
    with TestClient(new_app(settings, fake)) as c2:
        assert c2.portal.call(c2.app.state.bookings.reconcile) == 1
        assert c2.portal.call(c2.app.state.bookings.reconcile) == 0
    assert fake.prop(eid, "verk_crm_rev") == "1" and fake.prop(eid, "verk_wa_rev") == "1"
    assert fake.prop(eid, "verk_adm_rev") == "1"
    assert len(fake.twenty["opportunities"]) == 1 and len(fake.to(WA)) == len(fake.to(ADMIN)) == 1


# ── reschedule / cancellation concurrency ──

FAR = datetime(2030, 1, 7, 18, 0, tzinfo=timezone(timedelta(hours=-6)))  # a Monday, far from any cutoff
NOW = FAR - timedelta(days=5)


async def booked_far(svc, key="k1"):
    return await svc.calendar.create(key, FAR, lead(), {"t": "booked", "at": "x", "to": FAR.isoformat()})


async def requested(svc):
    b = await booked_far(svc)
    b, _ = await svc.request_reschedule(b.event_id, "Imprevisto", "Emilio", now=NOW)
    return b


async def result(coro):
    try:
        return await coro
    except (RequestClosed, SlotTaken, NotFound) as exc:
        return exc


def test_simultaneous_confirmations_of_one_request(settings, fake):
    """Two different replacement slots confirmed at once for the same VERK request: only one move happens."""
    svc = service(settings, fake)
    a, b_ = FAR + timedelta(days=1), FAR + timedelta(days=2)

    async def run():
        b = await requested(svc)
        rr = b.request["id"]
        return b, await asyncio.gather(result(svc.reschedule(b.event_id, rr, a, NOW)),
                                       result(svc.reschedule(b.event_id, rr, b_, NOW)))

    b, (r1, r2) = asyncio.run(run())
    assert not isinstance(r1, Exception) and isinstance(r2, RequestClosed)
    assert fake.events[b.event_id]["start"]["dateTime"] == a.isoformat()
    assert fake.prop(b.event_id, "verk_rev") == "3"


def test_duplicate_prospect_confirmation_is_one_move(settings, fake):
    svc = service(settings, fake)
    new = FAR + timedelta(days=1)

    async def run():
        b = await booked_far(svc)
        return b, await asyncio.gather(*(svc.prospect_reschedule(b.event_id, WA, new, "op-same", NOW)
                                         for _ in range(3)))

    b, results = asyncio.run(run())
    assert {r.start for r in results} == {new} and fake.prop(b.event_id, "verk_rev") == "2"


def test_duplicate_cancellation_is_one_outcome(settings, fake):
    svc = service(settings, fake)

    async def run():
        b = await booked_far(svc)
        return await asyncio.gather(svc.cancel(b.event_id, "verk", "A", "x", now=NOW),
                                    svc.cancel(b.event_id, "verk", "B", "y", now=NOW),
                                    svc.cancel(b.event_id, "prospect", "prospecto", wa_id=WA, now=NOW))

    results = asyncio.run(run())
    assert [created for _, created in results].count(True) == 1
    (eid,) = fake.events
    assert fake.prop(eid, "verk_rev") == "2" and fake.prop(eid, "verk_h3") is None


def test_reschedule_and_cancel_race_one_terminal_outcome(settings, fake):
    """Operator cancels while the prospect submits a replacement: whatever the order, it ends cancelled, never active
    again, and the history shows at most one move before the cancellation."""
    for first in ("cancel", "reschedule"):
        fake.events.clear()
        svc = service(settings, fake)

        async def run(svc, first):
            b = await requested(svc)
            rr = b.request["id"]
            c = svc.cancel(b.event_id, "verk", "Emilio", "x", now=NOW)
            r = result(svc.reschedule(b.event_id, rr, FAR + timedelta(days=1), NOW))
            return b, await asyncio.gather(*((c, r) if first == "cancel" else (r, c)))

        b, outs = asyncio.run(run(svc, first))
        eid = b.event_id
        assert fake.prop(eid, "verk_status") == "cancelled"
        types = [json.loads(fake.prop(eid, f"verk_h{i}"))["t"]
                 for i in range(1, int(fake.prop(eid, "verk_rev")) + 1)]
        if first == "cancel":
            assert types == ["booked", "reschedule_requested", "cancelled"]
            assert isinstance(outs[1], RequestClosed)
        else:
            assert types == ["booked", "reschedule_requested", "rescheduled", "cancelled"]


def test_cross_process_conflict_is_detected_and_redecided(settings, fake):
    """Process A reads the booking, process B cancels it before A writes. A's conditional write gets 412, A re-reads,
    sees `cancelled` and refuses: no reschedule of a cancelled booking, even across processes."""
    a = service(settings, fake)

    async def run():
        b = await requested(a)
        eid, rr = b.event_id, b.request["id"]
        fired = []

        def other_process_cancels(req: httpx.Request):
            if req.method == "PUT" and not fired:  # just before A's write lands
                fired.append(1)
                ev = fake.events[eid]
                ev["extendedProperties"]["private"].update({"verk_status": "cancelled", "verk_rr": "", "verk_rev": "3",
                                                            "verk_h3": '{"t":"cancelled","initiator":"verk"}'})
                ev["transparency"] = "transparent"
                fake.touch(eid)

        fake.hooks.append(other_process_cancels)
        try:
            out = await result(a.reschedule(eid, rr, FAR + timedelta(days=1), NOW))
        finally:
            fake.hooks.clear()
        return eid, out

    eid, out = asyncio.run(run())
    assert isinstance(out, RequestClosed)
    assert fake.prop(eid, "verk_status") == "cancelled"
    assert fake.events[eid]["start"]["dateTime"] == FAR.isoformat()  # never moved


def test_conflict_on_marker_write_is_retried(settings, fake):
    svc = service(settings, fake)

    async def run():
        b = await booked_far(svc)
        fake.touch(b.event_id)  # someone else wrote since b was read
        await svc._mark(b.event_id, verk_crm_rev=1)
        return b

    b = asyncio.run(run())
    assert fake.prop(b.event_id, "verk_crm_rev") == "1"


def test_moving_to_an_adjacent_slot_is_not_blocked_by_itself(settings, fake):
    svc = service(settings, fake)

    async def run():
        b = await booked_far(svc)
        return await svc.prospect_reschedule(b.event_id, WA, FAR + timedelta(minutes=30), "op", NOW)

    assert asyncio.run(run()).start == FAR + timedelta(minutes=30)
