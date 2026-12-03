"""VERK-initiated rescheduling, end to end through the HTTP layer (all external APIs faked)."""
import json
from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient

from app.security.crypto import read_flow_token
from tests.conftest import ADMIN, make_settings
from tests.test_app import WA, exchange, flow, new_app, run_flow, token_for

AUTH = {"authorization": "Bearer admin-token"}
REQ = {"reason": "El responsable de la reunión tiene un imprevisto", "requested_by": "Emilio (VERK)"}


def booked(client, fake, date_idx=3) -> str:
    """A booking ≥ 2 days ahead: outside the 24 h expiry cutoff."""
    done, _ = run_flow(client, token_for(), date_idx=date_idx)
    assert done["screen"] == "SUCCESS"
    return next(iter(fake.events))


def request(client, eid, body=REQ, headers=AUTH):
    return client.post(f"/admin/bookings/{eid}/reschedule", json=body, headers=headers)


def r_token(fake) -> str:
    tpl = [m for m in fake.sent if m.get("type") == "template"][-1]
    return tpl["template"]["components"][1]["parameters"][0]["action"]["flow_token"]


def init(client, token, status=200):
    r, out = flow(client, {"version": "3.0", "action": "INIT", "flow_token": token})
    assert r.status_code == status, (r.status_code, out)
    return out


def pick(client, token, fecha, date_idx=0, time_idx=0):
    hora = exchange(client, token, "FECHA", {"lead": fecha["data"]["lead"],
                                              "date": fecha["data"]["dates"][date_idx]["id"]})
    assert hora["screen"] == "HORA", hora
    slot = hora["data"]["times"][time_idx]["id"]
    res = exchange(client, token, "HORA", {"lead": hora["data"]["lead"], "slot": slot})
    assert res["screen"] == "RESUMEN" and "Antes:" in res["data"]["summary"]
    return slot, res


def test_admin_endpoints_require_auth(fake):
    with TestClient(new_app(make_settings(), fake)) as c:
        eid = booked(c, fake)
        assert request(c, eid, headers={}).status_code == 401
        assert request(c, eid, headers={"authorization": "Bearer nope"}).status_code == 401
        assert c.get(f"/admin/bookings/{eid}").status_code == 401
        assert request(c, "unknown-event").status_code == 409
        assert c.get("/admin/bookings/unknown-event", headers=AUTH).status_code == 404
        assert c.get(f"/admin/bookings/{eid}", headers=AUTH).json()["status"] == "confirmed"
    with TestClient(new_app(make_settings(admin_api_token=""), fake)) as c:  # disabled, never open
        assert request(c, eid).status_code == 404
    with TestClient(new_app(make_settings(whatsapp_reschedule_template=""), fake)) as c:
        assert request(c, eid).status_code == 409  # can't reach the prospect → refuse, don't record


def test_full_reschedule(app_client, fake):
    c = app_client
    eid = booked(c, fake)
    ev = fake.events[eid]
    orig_start, meet = ev["start"]["dateTime"], ev["hangoutLink"]
    sent_before = len(fake.sent)

    r = request(c, eid)
    assert r.status_code == 202 and r.json()["created"] and r.json()["status"] == "reschedule_pending"
    rr_id = r.json()["request"]["id"]
    again = request(c, eid)  # operator double-click: same request, no second message
    assert again.json()["created"] is False and again.json()["request"]["id"] == rr_id
    assert len(fake.sent) == sent_before + 1 and fake.sent[-1]["to"] == WA  # pending request: no admin notice

    # original booking untouched while pending
    assert ev["start"]["dateTime"] == orig_start and fake.prop(eid, "verk_status") == "reschedule_pending"
    h2 = json.loads(fake.prop(eid, "verk_h2"))
    assert h2["t"] == "reschedule_requested" and h2["by"] == REQ["requested_by"] and h2["from"] == orig_start
    expires = datetime.fromisoformat(orig_start) - timedelta(hours=24)       # expires 24 h before the meeting
    assert h2["reason"] == REQ["reason"] and datetime.fromisoformat(h2["expires"]) == expires
    assert h2["initiator"] == "verk"

    tpl = fake.sent[-1]
    assert tpl["type"] == "template" and tpl["template"]["name"] == "verk_reprogramar" and tpl["to"] == WA
    body_params = [p["text"] for p in tpl["template"]["components"][0]["parameters"]]
    assert body_params[0] == "Ana"
    token = r_token(fake)
    assert read_flow_token(token, "token-secret") == ("r", f"{eid}~{rr_id}")

    opp = fake.twenty["opportunities"][0]
    assert opp["bookingStatus"] == "RESCHEDULE_PENDING" and opp["bookingRevision"] == 2
    assert opp["meetingAt"] == orig_start and len(fake.twenty["notes"]) == 2

    fecha = init(c, token)
    assert fecha["screen"] == "FECHA" and "Necesitamos mover tu reunión" in fecha["data"]["intro"]
    slot, res = pick(c, token, fecha)
    assert slot != orig_start
    writes_before = len(fake.writes)
    done = exchange(c, token, "RESUMEN", {"lead": res["data"]["lead"], "slot": slot})
    assert done["screen"] == "SUCCESS"

    # same event, same identity, same Meet, 20 minutes at the new time
    assert list(fake.events) == [eid]
    assert ev["start"]["dateTime"] == slot and ev["hangoutLink"] == meet
    assert datetime.fromisoformat(ev["end"]["dateTime"]) - datetime.fromisoformat(slot) == timedelta(minutes=20)
    move = next(w for w in fake.writes[writes_before:] if w["body"]["start"]["dateTime"] == slot)
    assert move["params"]["conferenceDataVersion"] == "1" and move["params"]["sendUpdates"] == "all"
    assert move["headers"]["if-match"].startswith('"')  # conditional write
    assert move["body"]["conferenceData"]["entryPoints"][0]["uri"] == meet  # sent back as read, not recreated

    h3 = json.loads(fake.prop(eid, "verk_h3"))
    assert h3["t"] == "rescheduled" and h3["from"] == orig_start and h3["to"] == slot and h3["rr"] == rr_id
    assert h3["reason"] == REQ["reason"] and h3["by"] == REQ["requested_by"] and h3["requested_at"]
    assert fake.prop(eid, "verk_status") == "rescheduled" and fake.prop(eid, "verk_rr") == ""

    t = fake.twenty
    assert len(t["people"]) == len(t["companies"]) == len(t["opportunities"]) == 1
    opp = t["opportunities"][0]
    assert opp["meetingAt"] == slot and opp["bookingStatus"] == "RESCHEDULED" and opp["bookingRevision"] == 3
    assert opp["stage"] == "REUNION_AGENDADA" and opp["calendarEventId"] == eid
    titles = [n["title"] for n in t["notes"]]
    assert titles[0].startswith("Reunión agendada") and titles[1].startswith("Reprogramación solicitada")
    assert titles[2].startswith("Reunión reprogramada") and REQ["reason"] in t["notes"][2]["bodyV2"]["markdown"]

    confirm = fake.to(WA)[-1]["text"]["body"]
    assert "se movió" in confirm and meet in confirm and "actualizamos la invitación" in confirm
    admin = fake.to(ADMIN)[-1]["text"]["body"]  # confirmed reschedule → VERK notified once, before → after
    assert admin.startswith("Reunión reprogramada") and "Antes:" in admin and "→ Ahora:" in admin and meet in admin
    assert len(fake.to(ADMIN)) == 2

    # Meta retries the final request: nothing moves, nothing is sent twice
    n_sent, n_patch = len(fake.sent), len(fake.writes)
    assert exchange(c, token, "RESUMEN", {"lead": res["data"]["lead"], "slot": slot})["screen"] == "SUCCESS"
    assert len(fake.sent) == n_sent and len(fake.writes) == n_patch
    # the used link can't start another change
    assert "ya no está activa" in init(c, token, status=427)["error_msg"]


def test_replacement_slot_taken_offers_alternatives(app_client, fake):
    c = app_client
    eid = booked(c, fake)
    orig = fake.events[eid]["start"]["dateTime"]
    request(c, eid)
    token = r_token(fake)
    slot, res = pick(c, token, init(c, token))
    start = datetime.fromisoformat(slot)
    fake.extra_busy.append({"start": slot, "end": (start + timedelta(minutes=20)).isoformat()})
    out = exchange(c, token, "RESUMEN", {"lead": res["data"]["lead"], "slot": slot})
    assert out["screen"] == "RESUMEN" and "ocup" in out["data"]["error_message"]
    slot2 = out["data"]["slot"]
    assert slot2 and datetime.fromisoformat(slot2) > start and "Antes:" in out["data"]["summary"]
    assert fake.events[eid]["start"]["dateTime"] == orig                     # original kept
    assert fake.prop(eid, "verk_status") == "reschedule_pending"             # request still open
    assert exchange(c, token, "RESUMEN", {"lead": out["data"]["lead"], "slot": slot2})["screen"] == "SUCCESS"
    assert fake.events[eid]["start"]["dateTime"] == slot2


def test_unanswered_request_expires_and_keeps_original(app_client, fake):
    c = app_client
    eid = booked(c, fake)
    orig = fake.events[eid]["start"]["dateTime"]
    request(c, eid)
    token = r_token(fake)
    sent = len(fake.sent)
    bookings = c.app.state.bookings
    cutoff = datetime.fromisoformat(orig) - timedelta(hours=24)
    c.portal.call(bookings.reconcile, cutoff - timedelta(seconds=1))  # not yet
    assert fake.prop(eid, "verk_status") == "reschedule_pending"
    c.portal.call(bookings.reconcile, cutoff)                          # exactly 24 h before: expired
    assert fake.prop(eid, "verk_status") == "confirmed" and fake.prop(eid, "verk_rr") == ""
    assert json.loads(fake.prop(eid, "verk_h3"))["t"] == "reschedule_expired"
    assert fake.events[eid]["start"]["dateTime"] == orig
    assert len(fake.sent) == sent  # original meeting stands: nothing to tell, neither prospect nor VERK
    assert fake.twenty["notes"][-1]["title"].startswith("Reprogramación expirada")
    assert init(c, token, status=427)["error_msg"]


def test_operator_cancels_request(app_client, fake):
    c = app_client
    eid = booked(c, fake)
    request(c, eid)
    token = r_token(fake)
    r = c.request("DELETE", f"/admin/bookings/{eid}/reschedule", json={"requested_by": "Emilio"}, headers=AUTH)
    assert r.status_code == 200 and r.json()["status"] == "confirmed"
    again = c.request("DELETE", f"/admin/bookings/{eid}/reschedule", json={"requested_by": "Emilio"}, headers=AUTH)
    assert again.status_code == 200 and again.json()["rev"] == r.json()["rev"]  # idempotent
    assert json.loads(fake.prop(eid, "verk_h3"))["t"] == "reschedule_cancelled"
    assert init(c, token, status=427)
    # a fresh request after a cancelled one works and gets a new id
    new = request(c, eid)
    assert new.json()["created"] and new.json()["request"]["id"] != json.loads(fake.prop(eid, "verk_h2"))["rr"]


def test_request_recorded_even_if_whatsapp_down(app_client, fake):
    c = app_client
    eid = booked(c, fake)
    fake.fail["whatsapp"] = 503
    assert request(c, eid).status_code == 202
    view = c.get(f"/admin/bookings/{eid}", headers=AUTH).json()
    assert view["status"] == "reschedule_pending" and view["sync"]["whatsapp_rev"] < view["rev"]  # = "requested"
    del fake.fail["whatsapp"]
    c.portal.call(c.app.state.bookings.reconcile)
    assert fake.to(WA)[-1]["type"] == "template" and fake.prop(eid, "verk_wa_rev") == "2"


def test_cannot_reschedule_past_meeting(app_client, fake):
    c = app_client
    eid = booked(c, fake)
    ev = fake.events[eid]
    past = datetime.now().astimezone() - timedelta(days=1)
    ev["start"]["dateTime"], ev["end"]["dateTime"] = past.isoformat(), (past + timedelta(minutes=20)).isoformat()
    r = request(c, eid)
    assert r.status_code == 409 and "already" in r.json()["detail"]


def test_crm_outage_during_reschedule_keeps_history(app_client, fake):
    c = app_client
    eid = booked(c, fake)
    fake.fail["twenty"] = 503
    request(c, eid)
    token = r_token(fake)
    slot, res = pick(c, token, init(c, token))
    exchange(c, token, "RESUMEN", {"lead": res["data"]["lead"], "slot": slot})
    assert len(fake.twenty["notes"]) == 1 and fake.prop(eid, "verk_crm_rev") == "1"
    del fake.fail["twenty"]
    c.portal.call(c.app.state.bookings.reconcile)
    notes = [n["title"] for n in fake.twenty["notes"]]
    assert len(notes) == 3 and notes[1].startswith("Reprogramación solicitada")  # both missed revisions recorded
    assert fake.twenty["opportunities"][0]["bookingRevision"] == 3 and fake.prop(eid, "verk_crm_rev") == "3"


def test_request_inside_24h_cutoff_needs_override(app_client, fake):
    c = app_client
    eid = booked(c, fake, date_idx=0)
    ev = fake.events[eid]
    soon = datetime.now(timezone.utc) + timedelta(hours=10)  # meeting in 10 h: a 24 h-expiry request is dead on arrival
    ev["start"]["dateTime"], ev["end"]["dateTime"] = soon.isoformat(), (soon + timedelta(minutes=20)).isoformat()
    sent = len(fake.sent)
    r = request(c, eid)
    assert r.status_code == 409 and "override_expiry_cutoff" in r.json()["detail"]
    assert fake.prop(eid, "verk_status") == "confirmed" and len(fake.sent) == sent  # nothing recorded or sent
    r = request(c, eid, body={**REQ, "override_expiry_cutoff": True})
    assert r.status_code == 202 and r.json()["created"]
    expires = datetime.fromisoformat(r.json()["request"]["expires"])
    assert expires == soon.replace(microsecond=0) - timedelta(hours=1)  # answers allowed until the 1 h cutoff
    assert json.loads(fake.prop(eid, "verk_h2"))["override"] is True


def test_override_refused_inside_prospect_cutoff(app_client, fake):
    c = app_client
    eid = booked(c, fake, date_idx=0)
    ev = fake.events[eid]
    soon = datetime.now(timezone.utc) + timedelta(minutes=50)
    ev["start"]["dateTime"], ev["end"]["dateTime"] = soon.isoformat(), (soon + timedelta(minutes=20)).isoformat()
    r = request(c, eid, body={**REQ, "override_expiry_cutoff": True})
    assert r.status_code == 409 and "too close" in r.json()["detail"]
