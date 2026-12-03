"""End-to-end through the HTTP layer with every external API faked (tests/conftest.py::Fake)."""
import hashlib
import hmac
import json
from datetime import datetime, timedelta

import httpx

from app.main import create_app
from app.security.crypto import issue_flow_token, read_flow_token
from tests.conftest import ADMIN
from tests.test_units import meta_decrypt_response, meta_encrypt

WA = "5215512345678"
FORM = {"full_name": "Ana López", "email": "ana@tallersur.mx", "role": "", "business_name": "Taller Sur",
        "industry": "Manufactura", "website": "tallersur.mx", "city": "", "main_problem": "Cotizamos a mano",
        "service_interest": "", "context": ""}


def new_app(settings, fake):
    return create_app(settings, httpx.AsyncClient(transport=fake.transport()), run_reconciler=False)


def sign(raw: bytes, secret="test-app-secret") -> dict:
    return {"x-hub-signature-256": "sha256=" + hmac.new(secret.encode(), raw, hashlib.sha256).hexdigest()}


def flow(client, payload: dict, **kw):
    body, key, iv = meta_encrypt(payload)
    raw = json.dumps(body).encode()
    r = client.post("/flows/endpoint", content=raw, headers=sign(raw, **kw))
    return r, (meta_decrypt_response(r.text, key, iv) if r.status_code in (200, 427) else None)


def exchange(client, token, screen, data, status=200):
    r, out = flow(client, {"version": "3.0", "action": "data_exchange", "screen": screen, "data": data,
                           "flow_token": token})
    assert r.status_code == status, (r.status_code, out)
    if status == 200:
        assert r.headers["content-type"].startswith("text/plain")
    return out


def token_for(wa=WA):
    return issue_flow_token(wa, "token-secret")


def to_summary(client, token, form=FORM, pick=0, date_idx=0):
    """Walk NECESIDAD → FECHA → HORA → RESUMEN; returns (RESUMEN data, slot)."""
    fecha = exchange(client, token, "NECESIDAD", form)
    assert fecha["screen"] == "FECHA", fecha
    d = fecha["data"]
    hora = exchange(client, token, "FECHA", {"lead": d["lead"], "date": d["dates"][date_idx]["id"]})
    assert hora["screen"] == "HORA", hora
    slot = hora["data"]["times"][pick]["id"]
    resumen = exchange(client, token, "HORA", {"lead": hora["data"]["lead"], "slot": slot})
    assert resumen["screen"] == "RESUMEN" and form["business_name"] in resumen["data"]["summary"]
    return resumen["data"], slot


def run_flow(client, token, form=FORM, pick=0, date_idx=0):
    data, slot = to_summary(client, token, form, pick, date_idx)
    return exchange(client, token, "RESUMEN", {"lead": data["lead"], "slot": slot}), slot


# ── health & webhook ──
def test_health(app_client):
    body = app_client.get("/health").json()
    assert body["status"] == "ok" and all(body["configured"].values())
    assert "secret" not in json.dumps(body).lower() and "token" not in json.dumps(body).lower()


def test_webhook_verification(app_client):
    ok = app_client.get("/webhooks/whatsapp", params={"hub.mode": "subscribe", "hub.verify_token": "verify-me",
                                                      "hub.challenge": "123"})
    assert ok.status_code == 200 and ok.text == "123"
    assert app_client.get("/webhooks/whatsapp", params={"hub.mode": "subscribe", "hub.verify_token": "x",
                                                        "hub.challenge": "1"}).status_code == 403


def inbound(msg_id: str, text="Hola") -> bytes:
    return json.dumps({"object": "whatsapp_business_account", "entry": [{"changes": [{"field": "messages", "value": {
        "messages": [{"id": msg_id, "from": WA, "type": "text", "text": {"body": text}}]}}]}]}).encode()


def test_inbound_message_sends_flow_once(app_client, fake, caplog):
    raw = inbound("wamid.1")
    assert app_client.post("/webhooks/whatsapp", content=raw, headers=sign(raw, "wrong")).status_code == 401
    assert fake.sent == []
    for msg_id in ("wamid.1", "wamid.1", "wamid.2"):  # retry of the same id + a second chat line
        raw = inbound(msg_id)
        assert app_client.post("/webhooks/whatsapp", content=raw, headers=sign(raw)).status_code == 200
    assert len(fake.sent) == 1
    params = fake.sent[0]["interactive"]["action"]["parameters"]
    assert fake.sent[0]["to"] == WA and params["flow_id"] == "222" and params["flow_message_version"] == "3"
    assert read_flow_token(params["flow_token"], "token-secret") == ("b", WA)
    assert WA not in caplog.text  # logs carry only the last 4 digits


# ── Flow endpoint protocol ──
def test_flow_protocol_errors(app_client):
    r, out = flow(app_client, {"version": "3.0", "action": "ping"})
    assert r.status_code == 200 and out == {"data": {"status": "active"}}
    r, _ = flow(app_client, {"action": "ping"}, secret="wrong")
    assert r.status_code == 432
    raw = json.dumps({"encrypted_flow_data": "AA==", "encrypted_aes_key": "AA==", "initial_vector": "AA=="}).encode()
    assert app_client.post("/flows/endpoint", content=raw, headers=sign(raw)).status_code == 421
    r, out = flow(app_client, {"action": "data_exchange", "screen": "NECESIDAD", "data": FORM, "flow_token": "unused"})
    assert r.status_code == 427 and "error_msg" in out
    r, out = flow(app_client, {"action": "data_exchange", "screen": "FECHA", "flow_token": "x",
                               "data": {"error": "INVALID_SCREEN", "error_message": "…"}})
    assert out == {"data": {"acknowledged": True}}


def test_invalid_form_stays_on_screen(app_client):
    out = exchange(app_client, token_for(), "NECESIDAD", {**FORM, "email": "nope"})
    assert out["screen"] == "NECESIDAD" and "Correo" in out["data"]["error_message"]


# ── booking ──
def test_full_booking(app_client, fake):
    token = token_for()
    done, slot = run_flow(app_client, token)
    assert done["screen"] == "SUCCESS"
    assert done["data"]["extension_message_response"]["params"]["flow_token"] == token

    (ev,) = fake.events.values()
    start, end = (datetime.fromisoformat(ev[k]["dateTime"]) for k in ("start", "end"))
    assert start == datetime.fromisoformat(slot) and end - start == timedelta(minutes=20)  # buffer not in the event
    assert ev["start"]["timeZone"] == "America/Mexico_City"
    assert ev["conferenceData"]["entryPoints"][0]["uri"] == ev["hangoutLink"]
    (ins,) = fake.inserts
    assert ins["conferenceData"]["createRequest"]["conferenceSolutionKey"]["type"] == "hangoutsMeet"
    p = ev["extendedProperties"]["private"]
    assert p["verk_status"] == "confirmed" and p["verk_rev"] == "1" and p["l_wa_id"] == WA and "l_city" not in p
    assert p["verk_crm_rev"] == "1" and p["verk_wa_rev"] == "1"

    # email given → Google invitation as a separate PATCH with sendUpdates=all, verified from the response
    invite = next(x for x in fake.writes if "attendees" in x["body"])
    assert invite["params"]["sendUpdates"] == "all" and invite["body"]["attendees"] == [{"email": FORM["email"]}]
    assert p["verk_inv"] == "sent"

    t = fake.twenty
    assert len(t["people"]) == len(t["companies"]) == len(t["opportunities"]) == len(t["notes"]) == 1
    opp = t["opportunities"][0]
    assert opp["stage"] == "REUNION_AGENDADA" and opp["calendarEventId"] == ev["id"]
    assert opp["bookingStatus"] == "CONFIRMED" and opp["bookingRevision"] == 1
    assert opp["meetUrl"] == ev["hangoutLink"] and len(t["noteTargets"]) == 2
    assert t["people"][0]["phones"]["primaryPhoneNumber"] == WA
    assert t["companies"][0]["domainName"]["primaryLinkUrl"] == "https://tallersur.mx"

    (confirm,) = fake.to(WA)
    body = confirm["text"]["body"]
    assert ev["hangoutLink"] in body and "invitación de Google Calendar" in body
    (admin,) = fake.to(ADMIN)  # VERK's own notice: name, company, date, duration, Meet; no phone or email
    note = admin["text"]["body"]
    assert note.startswith("Nueva reunión") and "Ana López · Taller Sur" in note and "(20 min)" in note
    assert ev["hangoutLink"] in note and WA not in note and FORM["email"] not in note

    # Meta retries the final request: same booking, nothing duplicated anywhere
    again = exchange(app_client, token, "RESUMEN", {"lead": json.dumps({**FORM, "wa_id": WA}), "slot": slot})
    assert again["screen"] == "SUCCESS"
    assert len(fake.events) == 1 and len(t["notes"]) == 1 and len(fake.sent) == 2


def test_no_email_means_no_invite_and_no_claim(app_client, fake):
    run_flow(app_client, token_for(), form={**FORM, "email": ""})
    (ev,) = fake.events.values()
    assert ev["extendedProperties"]["private"]["verk_inv"] == "" and "attendees" not in ev
    assert not any("attendees" in x["body"] for x in fake.writes)
    assert "invitación" not in fake.to(WA)[0]["text"]["body"]


def test_rejected_invite_is_never_claimed(app_client, fake):
    fake.reject_emails.add(FORM["email"])
    done, _ = run_flow(app_client, token_for())
    assert done["screen"] == "SUCCESS"  # the booking stands
    (ev,) = fake.events.values()
    assert ev["extendedProperties"]["private"]["verk_inv"] == "rejected"
    body = fake.to(WA)[0]["text"]["body"]
    assert "invitación" not in body and ev["hangoutLink"] in body  # WhatsApp stays the confirmation channel


def test_slot_taken_between_offer_and_confirm(app_client, fake):
    token = token_for()
    data, slot = to_summary(app_client, token)
    start = datetime.fromisoformat(slot)
    fake.extra_busy.append({"start": start.isoformat(), "end": (start + timedelta(minutes=20)).isoformat()})
    out = exchange(app_client, token, "RESUMEN", {"lead": data["lead"], "slot": slot})
    # stays on RESUMEN (a jump back to HORA would break routing_model) and proposes the next free slot
    assert out["screen"] == "RESUMEN" and "ocup" in out["data"]["error_message"]
    alt = out["data"]["slot"]
    assert alt and datetime.fromisoformat(alt) > start
    assert fake.events == {} and fake.sent == []  # failed attempt: nothing written, nobody notified
    done = exchange(app_client, token, "RESUMEN", {"lead": out["data"]["lead"], "slot": alt})
    assert done["screen"] == "SUCCESS" and len(fake.events) == 1


def test_crm_outage_keeps_booking_and_reconciles(app_client, fake):
    fake.fail["twenty"] = 503
    done, _ = run_flow(app_client, token_for())
    assert done["screen"] == "SUCCESS"
    (ev,) = fake.events.values()
    assert fake.prop(ev["id"], "verk_crm_rev") == "0" and fake.prop(ev["id"], "verk_wa_rev") == "1"
    assert fake.twenty["people"] == []

    del fake.fail["twenty"]
    n = app_client.portal.call(app_client.app.state.bookings.reconcile)
    assert n == 1 and fake.prop(ev["id"], "verk_crm_rev") == "1"
    assert len(fake.twenty["opportunities"]) == 1 and len(fake.to(WA)) == len(fake.to(ADMIN)) == 1  # no repeats
    assert app_client.portal.call(app_client.app.state.bookings.reconcile) == 0  # nothing left: idempotent
