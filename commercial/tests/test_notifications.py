"""Administrative WhatsApp notifications: only confirmed outcomes, independent from the prospect's, exactly once."""
import httpx
from fastapi.testclient import TestClient

from tests.conftest import ADMIN, make_settings
from tests.test_app import FORM, WA, exchange, new_app, run_flow, to_summary, token_for
from tests.test_reschedule import booked, request


def test_no_notification_for_incomplete_flow(app_client, fake):
    c = app_client
    token = token_for()
    exchange(c, token, "NECESIDAD", {**FORM, "email": "nope"})  # invalid form
    to_summary(c, token)                                         # browsed dates and times, never confirmed
    assert fake.sent == [] and fake.events == {}


def test_no_admin_notification_for_pending_expired_or_withdrawn_requests(app_client, fake):
    c = app_client
    eid = booked(c, fake)
    assert len(fake.to(ADMIN)) == 1  # the booking itself
    request(c, eid)
    c.request("DELETE", f"/admin/bookings/{eid}/reschedule", json={"requested_by": "Emilio"},
              headers={"authorization": "Bearer admin-token"})
    request(c, eid)
    from datetime import datetime, timedelta
    expiry = datetime.fromisoformat(fake.events[eid]["start"]["dateTime"]) - timedelta(hours=24)
    c.portal.call(c.app.state.bookings.reconcile, expiry)
    assert fake.prop(eid, "verk_h5").count("reschedule_expired") == 1
    assert len(fake.to(ADMIN)) == 1 and fake.prop(eid, "verk_adm_rev") == "5"  # handled, nothing sent


def test_admin_and_prospect_delivery_are_independent(app_client, fake):
    c = app_client

    def admin_down(req: httpx.Request):
        if req.url.host == "graph.facebook.com" and ADMIN.encode() in req.content:
            return httpx.Response(503)

    fake.hooks.append(admin_down)
    done, _ = run_flow(c, token_for())
    assert done["screen"] == "SUCCESS"
    (eid,) = fake.events
    assert len(fake.to(WA)) == 1 and fake.to(ADMIN) == []
    assert fake.prop(eid, "verk_wa_rev") == "1" and fake.prop(eid, "verk_adm_rev") == "0"
    fake.hooks.remove(admin_down)
    assert c.portal.call(c.app.state.bookings.reconcile) == 1
    assert c.portal.call(c.app.state.bookings.reconcile) == 0
    assert len(fake.to(WA)) == 1 and len(fake.to(ADMIN)) == 1  # retried for VERK only; prospect not re-sent


def test_admin_notifications_off_when_number_unset(fake):
    with TestClient(new_app(make_settings(admin_whatsapp_number=""), fake)) as c:
        run_flow(c, token_for())
        (eid,) = fake.events
        assert {m["to"] for m in fake.sent} == {WA} and fake.prop(eid, "verk_adm_rev") == "1"
        assert c.get("/health").json()["configured"]["admin_notifications"] is False


def test_admin_template_has_four_single_line_params(fake):
    with TestClient(new_app(make_settings(whatsapp_admin_template="verk_aviso_admin"), fake)) as c:
        run_flow(c, token_for())
    (msg,) = fake.to(ADMIN)
    assert msg["type"] == "template" and msg["template"]["name"] == "verk_aviso_admin"
    params = [p["text"] for p in msg["template"]["components"][0]["parameters"]]
    assert len(params) == 4 and params[0] == "Nueva reunión" and all("\n" not in p for p in params)
    assert len(msg["template"]["components"]) == 1  # no button


def test_admin_number_is_validated():
    import pytest
    from pydantic import ValidationError
    assert make_settings(admin_whatsapp_number="+52 1 55 0000 9999").admin_whatsapp_number == "5215500009999"
    with pytest.raises(ValidationError):
        make_settings(admin_whatsapp_number="123")
