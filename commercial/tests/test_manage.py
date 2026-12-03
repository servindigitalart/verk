"""Prospect-initiated rescheduling and cancellation inside WhatsApp (manage Flow, token kind "m")."""
import asyncio
import json
from datetime import datetime, timedelta, timezone

import pytest

from app.security.crypto import issue_flow_token, read_flow_token
from app.services.booking import TooLate
from tests.conftest import ADMIN
from tests.test_app import FORM, WA, exchange, flow, inbound, run_flow, sign, token_for
from tests.test_reliability import service

OTHER = "5215598765432"


def booked(client, fake, date_idx=3) -> str:
    done, _ = run_flow(client, token_for(), date_idx=date_idx)
    assert done["screen"] == "SUCCESS"
    return next(iter(fake.events))


def m_token(eid, wa=WA):
    return issue_flow_token(f"{eid}~{wa}", "token-secret", kind="m")


def init(client, token, status=200):
    r, out = flow(client, {"version": "3.0", "action": "INIT", "flow_token": token})
    assert r.status_code == status, (r.status_code, out)
    return out


def to_confirm(client, token, date_idx=0, time_idx=0):
    fecha = exchange(client, token, "GESTION", {"accion": "reprogramar"})
    assert fecha["screen"] == "FECHA" and "Tu reunión actual" in fecha["data"]["intro"]
    hora = exchange(client, token, "FECHA", {"lead": fecha["data"]["lead"],
                                             "date": fecha["data"]["dates"][date_idx]["id"]})
    slot = hora["data"]["times"][time_idx]["id"]
    conf = exchange(client, token, "HORA", {"lead": hora["data"]["lead"], "slot": slot})
    assert conf["screen"] == "CONFIRMAR" and conf["data"]["accion"] == "reprogramar" and "Antes:" in \
        conf["data"]["summary"]
    return slot, conf


def confirm(client, token, conf, **kw):
    return exchange(client, token, "CONFIRMAR", {"accion": conf["data"]["accion"], "slot": conf["data"]["slot"],
                                                  "motivo": kw.get("motivo", "")}, status=kw.get("status", 200))


def test_returning_prospect_gets_manage_flow(app_client, fake):
    c = app_client
    eid = booked(c, fake)
    raw = inbound("wamid.later", "quiero cambiar mi cita")
    assert c.post("/webhooks/whatsapp", content=raw, headers=sign(raw)).status_code == 200
    msg = fake.to(WA)[-1]
    params = msg["interactive"]["action"]["parameters"]
    assert params["flow_id"] == "333" and params["flow_action"] == "data_exchange"
    assert read_flow_token(params["flow_token"], "token-secret") == ("m", f"{eid}~{WA}")


def test_opening_shows_booking_and_changes_nothing(app_client, fake):
    c = app_client
    eid = booked(c, fake)
    before, writes, sent = json.dumps(fake.events[eid]), len(fake.writes), len(fake.sent)
    out = init(c, m_token(eid))
    assert out["screen"] == "GESTION" and fake.events[eid]["hangoutLink"] in out["data"]["summary"]
    conf = exchange(c, m_token(eid), "GESTION", {"accion": "cancelar"})
    assert conf["screen"] == "CONFIRMAR" and conf["data"]["accion"] == "cancelar" and "¿Cancelar" in \
        conf["data"]["summary"]
    to_confirm(c, m_token(eid))
    assert json.dumps(fake.events[eid]) == before and len(fake.writes) == writes and len(fake.sent) == sent


def test_prospect_reschedules(app_client, fake):
    c = app_client
    eid = booked(c, fake)
    orig, meet = fake.events[eid]["start"]["dateTime"], fake.events[eid]["hangoutLink"]
    token = m_token(eid)
    slot, conf = to_confirm(c, token)
    assert slot != orig
    assert confirm(c, token, conf)["screen"] == "SUCCESS"
    ev = fake.events[eid]
    assert list(fake.events) == [eid] and ev["start"]["dateTime"] == slot and ev["hangoutLink"] == meet
    h2 = json.loads(fake.prop(eid, "verk_h2"))
    assert h2["t"] == "rescheduled" and h2["initiator"] == "prospect" and h2["from"] == orig and h2["to"] == slot
    assert fake.prop(eid, "verk_status") == "rescheduled"
    assert "se movió" in fake.to(WA)[-1]["text"]["body"]
    assert fake.to(ADMIN)[-1]["text"]["body"].startswith("Reunión reprogramada")
    opp = fake.twenty["opportunities"][0]
    assert opp["meetingAt"] == slot and opp["bookingStatus"] == "RESCHEDULED" and opp["stage"] == "REUNION_AGENDADA"
    # Meta retries the confirmation: no second move, no second message
    n_sent, n_writes = len(fake.sent), len(fake.writes)
    assert confirm(c, token, conf)["screen"] == "SUCCESS"
    assert len(fake.sent) == n_sent and len(fake.writes) == n_writes and fake.prop(eid, "verk_rev") == "2"


def test_another_numbers_token_cannot_touch_the_booking(app_client, fake):
    c = app_client
    eid = booked(c, fake)
    token = m_token(eid, wa=OTHER)  # validly signed, but for a different number
    assert "ya no está activa" in init(c, token, status=427)["error_msg"]
    assert "ya no está activa" in exchange(c, token, "CONFIRMAR", {"accion": "cancelar", "slot": ""},
                                           status=427)["error_msg"]
    assert fake.prop(eid, "verk_status") == "confirmed" and fake.prop(eid, "verk_rev") == "1"
    # and a forged subject fails the signature (427 before any lookup)
    forged = m_token(eid).replace(WA, OTHER)
    assert init(c, forged, status=427)["error_msg"]


def test_prospect_cutoff_one_hour_before(settings, fake):
    svc = service(settings, fake)
    start = datetime(2030, 1, 7, 18, 0, tzinfo=timezone(timedelta(hours=-6)))
    new = start + timedelta(days=1)

    async def run():
        b = await svc.calendar.create("k1", start, _lead(), {"t": "booked"})
        cutoff = start - timedelta(hours=1)
        with pytest.raises(TooLate):  # exactly 1 h before: refused
            await svc.prospect_reschedule(b.event_id, WA, new, "op1", now=cutoff)
        with pytest.raises(TooLate):
            await svc.prospect_reschedule(b.event_id, WA, new, "op2", now=cutoff + timedelta(minutes=30))
        moved = await svc.prospect_reschedule(b.event_id, WA, new, "op3", now=cutoff - timedelta(seconds=1))
        return moved

    moved = asyncio.run(run())
    assert moved.start == new and moved.status == "rescheduled"


def test_cutoff_in_the_flow(app_client, fake):
    c = app_client
    eid = booked(c, fake)
    token = m_token(eid)
    slot, conf = to_confirm(c, token)
    ev = fake.events[eid]  # the meeting is now 59 minutes away
    soon = datetime.now(timezone.utc) + timedelta(minutes=59)
    ev["start"]["dateTime"], ev["end"]["dateTime"] = soon.isoformat(), (soon + timedelta(minutes=20)).isoformat()
    assert "60 minutos" in confirm(c, token, conf, status=427)["error_msg"]
    assert fake.prop(eid, "verk_status") == "confirmed"
    out = exchange(c, token, "GESTION", {"accion": "reprogramar"})
    assert out["screen"] == "GESTION" and "Aún puedes cancelarla" in out["data"]["error_message"]
    # cancelling is still allowed (no cancellation deadline was set)
    conf = exchange(c, token, "GESTION", {"accion": "cancelar"})
    assert confirm(c, token, conf)["screen"] == "SUCCESS" and fake.prop(eid, "verk_status") == "cancelled"


def test_prospect_cancels_with_explicit_confirmation(app_client, fake):
    c = app_client
    eid = booked(c, fake)
    start = fake.events[eid]["start"]["dateTime"]
    token = m_token(eid)
    conf = exchange(c, token, "GESTION", {"accion": "cancelar"})
    assert fake.prop(eid, "verk_status") == "confirmed"  # reaching the confirmation screen changes nothing
    assert confirm(c, token, conf, motivo="Se me cruzó un viaje")["screen"] == "SUCCESS"

    ev = fake.events[eid]
    assert fake.prop(eid, "verk_status") == "cancelled" and ev["transparency"] == "transparent"
    assert ev["summary"].startswith("Cancelada · ")
    h = json.loads(fake.prop(eid, "verk_h2"))
    assert h["t"] == "cancelled" and h["initiator"] == "prospect" and h["reason"] == "Se me cruzó un viaje"
    assert h["start"] == start
    # the invitation had been sent → attendee removed with sendUpdates=all (Google's cancellation notice)
    w = fake.writes[-4]  # the cancel write precedes the three marker writes
    assert w["body"].get("attendees", []) == [] and w["params"]["sendUpdates"] == "all"
    assert "attendees" not in ev
    assert "quedó cancelada" in fake.to(WA)[-1]["text"]["body"]
    admin = fake.to(ADMIN)[-1]["text"]["body"]
    assert admin.startswith("Reunión cancelada") and "el prospecto" in admin and "Se me cruzó un viaje" in admin
    opp = fake.twenty["opportunities"][0]
    assert opp["bookingStatus"] == "CANCELLED" and opp["stage"] == "REUNION_AGENDADA"  # stage untouched
    assert fake.twenty["notes"][-1]["title"].startswith("Reunión cancelada")

    # retry of the same confirmation: same answer, nothing new
    n = len(fake.sent)
    assert confirm(c, token, conf, motivo="Se me cruzó un viaje")["screen"] == "SUCCESS"
    assert len(fake.sent) == n and fake.prop(eid, "verk_rev") == "2"
    # the slot is free again and the prospect may book anew
    done, slot = run_flow(c, token_for(), date_idx=3)
    assert done["screen"] == "SUCCESS" and slot == start


def test_prospect_cancel_closes_pending_verk_request(app_client, fake):
    c = app_client
    eid = booked(c, fake)
    c.post(f"/admin/bookings/{eid}/reschedule", json={"reason": "Imprevisto", "requested_by": "Emilio"},
           headers={"authorization": "Bearer admin-token"})
    r_tok = fake.to(WA)[-1]["template"]["components"][1]["parameters"][0]["action"]["flow_token"]
    conf = exchange(c, m_token(eid), "GESTION", {"accion": "cancelar"})
    assert confirm(c, m_token(eid), conf)["screen"] == "SUCCESS"
    assert fake.prop(eid, "verk_rr") == "" and json.loads(fake.prop(eid, "verk_h3"))["rr"]
    r, out = flow(c, {"version": "3.0", "action": "INIT", "flow_token": r_tok})
    assert r.status_code == 427  # VERK's link is dead: the cancellation won


def _lead():
    from app.domain import Lead
    return Lead.model_validate({**FORM, "wa_id": WA})


def test_calendar_down_on_inbound_still_answers(app_client, fake):
    fake.fail["google"] = 503
    raw = inbound("wamid.z")
    assert app_client.post("/webhooks/whatsapp", content=raw, headers=sign(raw)).status_code == 200
    (msg,) = fake.to(WA)
    assert msg["interactive"]["action"]["parameters"]["flow_id"] == "222"  # booking Flow as fallback
