"""Twenty note idempotency: deterministic ids, crash mid-sync, restart."""
import uuid

import httpx
from fastapi.testclient import TestClient

from app.domain import Booking
from app.integrations.twenty import NOTE_NS, note_id
from tests.test_app import new_app, run_flow, token_for
from tests.test_reschedule import booked, request


def test_note_identity_is_deterministic():
    b = Booking.model_construct(key="vkabc", event_id="e1")
    a = note_id(b, 2, {"t": "reschedule_requested"})
    assert a == note_id(b, 2, {"t": "reschedule_requested"}) == str(uuid.uuid5(NOTE_NS, "vkabc:2:reschedule_requested"))
    assert len({a, note_id(b, 3, {"t": "reschedule_requested"}), note_id(b, 2, {"t": "cancelled"}),
                note_id(Booking.model_construct(key="vkother", event_id="e2"), 2, {"t": "reschedule_requested"})}) == 4


def crash_on(objects: str, nth: int = 1):
    """From the nth create of `objects` on, Twenty fails (retries included) until the hook is removed: the sync
    stops right there, as if the process had died."""
    state = {"seen": 0}

    def hook(req: httpx.Request):
        if req.url.host == "twenty.internal" and req.method == "POST" and req.url.path == f"/rest/{objects}":
            state["seen"] += 1
            if state["seen"] >= nth:
                return httpx.Response(500)
    return hook


def test_crash_between_note_and_targets_never_duplicates(settings, fake):
    hook = crash_on("noteTargets", nth=2)  # note + first target written, second target "crashes"
    fake.hooks.append(hook)
    with TestClient(new_app(settings, fake)) as c1:
        run_flow(c1, token_for())
    (eid,) = fake.events
    assert fake.prop(eid, "verk_crm_rev") == "0"
    assert len(fake.twenty["notes"]) == 1 and len(fake.twenty["noteTargets"]) == 1
    fake.hooks.remove(hook)
    with TestClient(new_app(settings, fake)) as c2:  # restart: knows nothing but the calendar
        c2.portal.call(c2.app.state.bookings.reconcile)
    t = fake.twenty
    assert len(t["notes"]) == 1 and len(t["noteTargets"]) == 2 and fake.prop(eid, "verk_crm_rev") == "1"
    assert {x["noteId"] for x in t["noteTargets"]} == {t["notes"][0]["id"]}


def test_crash_after_notes_before_commit_marker(app_client, fake):
    c = app_client
    eid = booked(c, fake)

    def opp_patch_fails(req: httpx.Request):
        if req.url.host == "twenty.internal" and req.method == "PATCH":
            return httpx.Response(500)

    fake.hooks.append(opp_patch_fails)
    request(c, eid)  # note for revision 2 is created, then the opportunity update fails
    assert len(fake.twenty["notes"]) == 2 and fake.prop(eid, "verk_crm_rev") == "1"
    fake.hooks.remove(opp_patch_fails)
    c.portal.call(c.app.state.bookings.reconcile)
    assert len(fake.twenty["notes"]) == 2 and len(fake.twenty["noteTargets"]) == 4  # not written again
    assert fake.twenty["opportunities"][0]["bookingRevision"] == 2


def test_notes_carry_their_deterministic_ids(app_client, fake):
    run_flow(app_client, token_for())
    (eid,) = fake.events
    b = app_client.portal.call(app_client.app.state.bookings.calendar.get, eid)
    assert fake.twenty["notes"][0]["id"] == note_id(b, 1, b.history[0])


def test_filters_use_only_supported_comparators(app_client, fake):
    seen = []
    fake.hooks.append(lambda req: seen.append(req.url.params.get("filter", "")) if req.url.host == "twenty.internal"
                      else None)
    run_flow(app_client, token_for())
    ops = {f.split("[", 1)[1].split("]", 1)[0] for f in seen if f}
    assert ops and ops <= {"eq", "neq", "in", "ilike", "like"}  # no `nin` (not a Twenty comparator)
