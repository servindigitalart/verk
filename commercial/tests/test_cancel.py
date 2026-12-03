"""VERK-initiated cancellation through the authenticated admin endpoint (all external APIs faked)."""
import json
from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient

from tests.conftest import ADMIN, make_settings
from tests.test_app import WA, new_app, run_flow, token_for
from tests.test_reschedule import AUTH, REQ, booked, request

CANCEL = {"reason": "El equipo no puede atender ese día", "requested_by": "Emilio (VERK)"}


def cancel(client, eid, body=CANCEL, headers=AUTH):
    return client.post(f"/admin/bookings/{eid}/cancel", json=body, headers=headers)


def test_cancel_endpoint_auth(fake):
    with TestClient(new_app(make_settings(), fake)) as c:
        eid = booked(c, fake)
        assert cancel(c, eid, headers={}).status_code == 401
        assert cancel(c, eid, headers={"authorization": "Bearer nope"}).status_code == 401
        assert cancel(c, eid, body={"requested_by": "Emilio"}).status_code == 422  # reason required
        assert cancel(c, "unknown-event").status_code == 404
    with TestClient(new_app(make_settings(admin_api_token=""), fake)) as c:
        assert cancel(c, eid).status_code == 404  # admin disabled: never open
    assert fake.prop(eid, "verk_status") == "confirmed"


def test_operator_cancels(app_client, fake):
    c = app_client
    eid = booked(c, fake)
    start = fake.events[eid]["start"]["dateTime"]
    r = cancel(c, eid)
    assert r.status_code == 200 and r.json()["created"] and r.json()["status"] == "cancelled"
    ev = fake.events[eid]
    assert ev["transparency"] == "transparent" and "attendees" not in ev  # slot freed; invitee removed
    h = json.loads(fake.prop(eid, "verk_h2"))
    assert h == {**h, "t": "cancelled", "initiator": "verk", "by": CANCEL["requested_by"],
                 "reason": CANCEL["reason"], "start": start}
    assert "quedó cancelada" in fake.to(WA)[-1]["text"]["body"]
    admin = fake.to(ADMIN)[-1]["text"]["body"]
    assert "VERK (Emilio (VERK))" in admin and CANCEL["reason"] in admin
    opp = fake.twenty["opportunities"][0]
    assert opp["bookingStatus"] == "CANCELLED" and opp["bookingRevision"] == 2 and opp["stage"] == "REUNION_AGENDADA"

    n_sent, n_notes, n_writes = len(fake.sent), len(fake.twenty["notes"]), len(fake.writes)
    again = cancel(c, eid)  # double-click / retry: idempotent, nothing sent twice
    assert again.status_code == 200 and again.json()["created"] is False and again.json()["rev"] == 2
    assert (len(fake.sent), len(fake.twenty["notes"]), len(fake.writes)) == (n_sent, n_notes, n_writes)

    # a cancelled booking can't be rescheduled, and doesn't block a new booking (number or slot)
    assert request(c, eid).status_code == 409
    done, slot = run_flow(c, token_for(), date_idx=3)
    assert done["screen"] == "SUCCESS" and slot == start


def test_cancel_uses_template_when_configured(fake):
    with TestClient(new_app(make_settings(whatsapp_cancel_template="verk_cancelacion"), fake)) as c:
        eid = booked(c, fake)
        cancel(c, eid)
    tpl = fake.to(WA)[-1]
    assert tpl["type"] == "template" and tpl["template"]["name"] == "verk_cancelacion"
    assert [p["text"] for p in tpl["template"]["components"][0]["parameters"]][0] == "Ana"


def test_cancel_while_reschedule_pending(app_client, fake):
    c = app_client
    eid = booked(c, fake)
    request(c, eid)
    r_tok = fake.to(WA)[-1]["template"]["components"][1]["parameters"][0]["action"]["flow_token"]
    assert cancel(c, eid).json()["status"] == "cancelled"
    assert fake.prop(eid, "verk_rr") == ""
    from tests.test_reschedule import init
    assert "ya no está activa" in init(c, r_tok, status=427)["error_msg"]  # replacement can't revive it


def test_cancel_after_meeting_refused(app_client, fake):
    c = app_client
    eid = booked(c, fake)
    ev = fake.events[eid]
    past = datetime.now(timezone.utc) - timedelta(days=1)
    ev["start"]["dateTime"], ev["end"]["dateTime"] = past.isoformat(), (past + timedelta(minutes=20)).isoformat()
    r = cancel(c, eid)
    assert r.status_code == 409 and fake.prop(eid, "verk_status") == "confirmed"


def test_cancel_with_twenty_and_whatsapp_down_recovers(app_client, fake):
    c = app_client
    eid = booked(c, fake)
    fake.fail["twenty"], fake.fail["whatsapp"] = 503, 503
    assert cancel(c, eid).json()["status"] == "cancelled"  # the cancellation itself stands
    assert fake.prop(eid, "verk_crm_rev") == "1" and fake.prop(eid, "verk_wa_rev") == "1"
    assert fake.prop(eid, "verk_adm_rev") == "1"
    sent = len(fake.sent)
    # retrying the endpoint must not cancel again
    assert cancel(c, eid).json()["created"] is False and fake.prop(eid, "verk_rev") == "2"
    del fake.fail["twenty"], fake.fail["whatsapp"]
    assert c.portal.call(c.app.state.bookings.reconcile) == 1
    assert c.portal.call(c.app.state.bookings.reconcile) == 0
    assert len(fake.sent) == sent + 2  # one prospect message + one admin message, once
    assert fake.twenty["opportunities"][0]["bookingStatus"] == "CANCELLED"
    assert [n["title"].split(" · ")[0] for n in fake.twenty["notes"]] == ["Reunión agendada", "Reunión cancelada"]


def test_rescheduled_then_cancelled_history_is_complete(app_client, fake):
    c = app_client
    eid = booked(c, fake)
    request(c, eid, body=REQ)
    cancel(c, eid)
    types = [json.loads(fake.prop(eid, f"verk_h{i}"))["t"] for i in (1, 2, 3)]
    assert types == ["booked", "reschedule_requested", "cancelled"]
    assert len(fake.twenty["notes"]) == 3


def test_pending_invitation_is_never_sent_after_cancellation(app_client, fake):
    import httpx

    def attendee_writes_fail(req: httpx.Request):
        if req.method == "PUT" and b'"attendees"' in req.content and b"@" in req.content:
            return httpx.Response(503)

    fake.hooks.append(attendee_writes_fail)
    c = app_client
    eid = booked(c, fake)
    assert fake.prop(eid, "verk_inv") == "pending"  # Google was down for the invitation
    cancel(c, eid)
    fake.hooks.remove(attendee_writes_fail)
    c.portal.call(c.app.state.bookings.reconcile)
    assert "attendees" not in fake.events[eid] and fake.prop(eid, "verk_inv") == ""
    assert not any(w["body"].get("attendees") for w in fake.writes)
