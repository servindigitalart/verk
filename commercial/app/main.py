"""VERK commercial API. Routes:
  GET  /health               liveness + which integrations are configured (booleans only)
  GET  /webhooks/whatsapp    Meta webhook verification
  POST /webhooks/whatsapp    inbound messages and statuses (signed)
  POST /flows/endpoint       WhatsApp Flows data endpoint (signed + encrypted)
  GET    /admin/bookings/{event_id}              booking status + history        (Bearer ADMIN_API_TOKEN)
  POST   /admin/bookings/{event_id}/reschedule   operator asks the prospect for a new time
  DELETE /admin/bookings/{event_id}/reschedule   operator withdraws the request (original meeting kept)
  POST   /admin/bookings/{event_id}/cancel       operator cancels the meeting (idempotent)
"""
import asyncio
import contextlib
import hmac
import json
import logging
import time
from contextlib import asynccontextmanager
from datetime import datetime, timezone

import httpx
from fastapi import BackgroundTasks, Depends, FastAPI, HTTPException, Request, Response
from pydantic import BaseModel, Field

from app.config import Settings, get_settings
from app.integrations.google_calendar import GoogleCalendar
from app.integrations.http import new_client
from app.integrations.twenty import Twenty
from app.integrations.whatsapp import WhatsApp
from app.security.crypto import (
    FlowDecryptError,
    decrypt_flow_request,
    issue_flow_token,
    load_private_key,
    read_flow_token,
    valid_signature,
)
from app.services.booking import BookingService, NotFound, Refused, local_text
from app.services.flow import FlowHandler, FlowTokenInvalid

VERSION = "0.2.0"
log = logging.getLogger("verk")


# ── logging: one JSON object per line; never full numbers, tokens or bodies ──
class JsonFormatter(logging.Formatter):
    STD = set(vars(logging.makeLogRecord({}))) | {"message", "asctime"}

    def format(self, r: logging.LogRecord) -> str:
        out = {"ts": self.formatTime(r), "level": r.levelname, "logger": r.name, "msg": r.getMessage()}
        out |= {k: v for k, v in vars(r).items() if k not in self.STD}
        if r.exc_info:
            out["exc"] = r.exc_info[0].__name__
        return json.dumps(out, default=str)


def now_utc():
    return datetime.now(timezone.utc)


def mask(wa_id: str) -> str:
    return f"…{wa_id[-4:]}" if wa_id else ""


class TTLSet:
    """Recently seen keys. ponytail: in memory, so lost on restart (Meta retries within minutes, after which a
    duplicate only re-sends a Flow invite). Move to Redis/Postgres if that ever matters."""

    def __init__(self, ttl: float, cap: int = 10_000):
        self.ttl, self.cap, self.seen = ttl, cap, {}

    def add(self, key: str) -> bool:
        """True if new."""
        now = time.monotonic()
        if len(self.seen) > self.cap:
            self.seen = {k: t for k, t in self.seen.items() if now - t < self.ttl}
        if now - self.seen.get(key, -self.ttl) < self.ttl:
            return False
        self.seen[key] = now
        return True


def create_app(s: Settings | None = None, client: httpx.AsyncClient | None = None,
               run_reconciler: bool = True) -> FastAPI:
    s = s or get_settings()
    logging.basicConfig(level=s.log_level, force=True)
    logging.getLogger().handlers[0].setFormatter(JsonFormatter())
    logging.getLogger("httpx").setLevel(logging.WARNING)  # its INFO lines carry full URLs: numbers, emails
    client = client or new_client()
    calendar, crm, wa = GoogleCalendar(s, client), Twenty(s, client), WhatsApp(s, client)
    bookings = BookingService(s, calendar, crm, wa)
    flows = FlowHandler(s, bookings)
    private_key = load_private_key(s.private_key_pem, s.flow_private_key_passphrase) if s.flow_private_key else None
    seen_messages = TTLSet(ttl=24 * 3600)
    invited = TTLSet(ttl=30 * 60)  # don't re-send the Flow on every chat line

    async def reconcile_forever():
        await asyncio.sleep(5)  # first pass right after start: recovers what a restart/redeploy interrupted
        while True:
            try:
                n = await bookings.reconcile()
                if n:
                    log.info("reconciled", extra={"pending": n})
            except Exception as exc:
                log.warning("reconcile failed", extra={"error": type(exc).__name__})
            await asyncio.sleep(s.reconcile_interval_seconds)

    @asynccontextmanager
    async def lifespan(_: FastAPI):
        task = asyncio.create_task(reconcile_forever()) if run_reconciler and calendar.configured else None
        yield
        if task:
            task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await task
        await client.aclose()

    app = FastAPI(title="VERK commercial", version=VERSION, lifespan=lifespan, docs_url=None, redoc_url=None)
    app.state.bookings = bookings

    @app.get("/health")
    async def health():
        return {"status": "ok", "version": VERSION, "configured": {
            "whatsapp": wa.configured, "flow_endpoint": bool(private_key and s.flow_token_secret),
            "google_calendar": calendar.configured, "twenty": crm.configured,
            "booking_rules": s.booking_rules_configured,
            "rescheduling": bool(s.admin_api_token and s.whatsapp_reschedule_template),
            "prospect_self_service": bool(s.whatsapp_manage_flow_id),
            "admin_notifications": bool(s.admin_whatsapp_number)}}

    @app.get("/webhooks/whatsapp")
    async def verify(request: Request):
        p = request.query_params
        if s.whatsapp_verify_token and p.get("hub.mode") == "subscribe" \
                and p.get("hub.verify_token") == s.whatsapp_verify_token:
            return Response(p.get("hub.challenge", ""), media_type="text/plain")
        return Response(status_code=403)

    @app.post("/webhooks/whatsapp")
    async def webhook(request: Request, background: BackgroundTasks):
        raw = await request.body()
        if not valid_signature(raw, request.headers.get("x-hub-signature-256"), s.meta_app_secret):
            return Response(status_code=401)
        try:
            body = json.loads(raw)
        except ValueError:
            return Response(status_code=400)
        background.add_task(process_webhook, body)
        return Response(status_code=200)  # ack fast; Meta retries non-2xx

    async def process_webhook(body: dict):
        for entry in body.get("entry", []):
            for change in entry.get("changes", []):
                value = change.get("value", {})
                for st in value.get("statuses", []):
                    if st.get("status") == "failed":
                        log.warning("message failed", extra={"to": mask(st.get("recipient_id", "")),
                                                              "codes": [e.get("code") for e in st.get("errors", [])]})
                for msg in value.get("messages", []):
                    if seen_messages.add(msg.get("id", "")):
                        await handle_message(msg)

    async def handle_message(msg: dict):
        wa_id = msg.get("from", "")
        if msg.get("type") == "interactive" and msg.get("interactive", {}).get("type") == "nfm_reply":
            log.info("flow completed", extra={"from": mask(wa_id)})  # follow-up already scheduled by /flows
            return
        if not wa_id or not invited.add(wa_id):
            return
        try:
            active = []
            if s.whatsapp_manage_flow_id:
                try:
                    active = await calendar.active_for(wa_id, now_utc())
                except Exception as exc:  # Calendar down: the booking Flow still answers "ya tienes una reunión"
                    log.warning("active booking lookup failed", extra={"error": type(exc).__name__})
            if active:  # already has a meeting: offer to change or cancel it instead of a second booking
                b = active[0]
                token = issue_flow_token(f"{b.event_id}~{wa_id}", s.flow_token_secret, kind="m")
                await wa.send_manage_flow(wa_id, token, local_text(b.start, s))
                log.info("manage flow sent", extra={"to": mask(wa_id)})
                return
            await wa.send_flow(wa_id, issue_flow_token(wa_id, s.flow_token_secret))
            log.info("flow sent", extra={"to": mask(wa_id)})
        except Exception as exc:
            log.error("flow send failed", extra={"to": mask(wa_id), "error": type(exc).__name__})

    @app.post("/flows/endpoint")
    async def flow_endpoint(request: Request, background: BackgroundTasks):
        raw = await request.body()
        if not valid_signature(raw, request.headers.get("x-hub-signature-256"), s.meta_app_secret):
            return Response(status_code=432)
        if private_key is None:
            return Response(status_code=500)
        try:
            fr = decrypt_flow_request(json.loads(raw), private_key)
        except (FlowDecryptError, ValueError):
            return Response(status_code=421)
        req = fr.payload

        def reply(payload: dict, status: int = 200) -> Response:
            return Response(fr.encrypt_response(payload), status_code=status, media_type="text/plain")

        if req.get("action") == "ping":
            return reply({"data": {"status": "active"}})
        if (req.get("data") or {}).get("error"):
            log.warning("flow client error", extra={"screen": req.get("screen"), "error": req["data"].get("error")})
            return reply({"data": {"acknowledged": True}})
        token = read_flow_token(req.get("flow_token", ""), s.flow_token_secret)
        if not token:
            return reply({"error_msg": "Este formulario ya no es válido. Escríbenos de nuevo."}, 427)
        try:
            response, booking = await flows.handle(req, *token)
        except FlowTokenInvalid as exc:
            return reply({"error_msg": exc.message}, 427)
        except Exception as exc:
            log.error("flow request failed", extra={"screen": req.get("screen"), "error": type(exc).__name__})
            return Response(status_code=500)
        if booking:
            background.add_task(bookings.follow_up, booking)
        return reply(response)

    # ── operator endpoints. Disabled (404) unless ADMIN_API_TOKEN is set; never unauthenticated. ──
    def operator(request: Request) -> None:
        if not s.admin_api_token:
            raise HTTPException(404)
        given = request.headers.get("authorization", "").removeprefix("Bearer ")
        if not hmac.compare_digest(given.encode(), s.admin_api_token.encode()):
            raise HTTPException(401)

    def view(b) -> dict:  # no lead PII beyond what an operator needs to recognise the booking
        return {"event_id": b.event_id, "status": b.status, "end": b.end.isoformat(), "start": b.start.isoformat(),
                "business": b.lead.business_name, "rev": b.rev, "history": b.history, "request": b.request,
                "sync": {"crm_rev": b.crm_rev, "whatsapp_rev": b.wa_rev, "admin_rev": b.adm_rev, "invite": b.invite}}

    @app.get("/admin/bookings/{event_id}", dependencies=[Depends(operator)])
    async def admin_get(event_id: str):
        b = await calendar.get(event_id)
        if b is None:
            raise HTTPException(404)
        return view(b)

    @app.post("/admin/bookings/{event_id}/reschedule", dependencies=[Depends(operator)], status_code=202)
    async def admin_reschedule(event_id: str, body: RescheduleRequest, background: BackgroundTasks):
        try:
            b, created = await bookings.request_reschedule(event_id, body.reason, body.requested_by,
                                                           override=body.override_expiry_cutoff)
        except Refused as exc:
            raise HTTPException(409, str(exc)) from None
        if created:
            background.add_task(bookings.follow_up, b)  # sends the WhatsApp template, syncs Twenty
        return {"created": created, **view(b)}

    @app.delete("/admin/bookings/{event_id}/reschedule", dependencies=[Depends(operator)])
    async def admin_cancel(event_id: str, body: CancelRequest, background: BackgroundTasks):
        try:
            b = await bookings.close_request(event_id, "reschedule_cancelled", body.requested_by)
        except NotFound:
            raise HTTPException(404) from None
        background.add_task(bookings.follow_up, b)
        return view(b)

    @app.post("/admin/bookings/{event_id}/cancel", dependencies=[Depends(operator)])
    async def admin_cancel_booking(event_id: str, body: CancelBooking, background: BackgroundTasks):
        try:
            b, created = await bookings.cancel(event_id, "verk", body.requested_by, body.reason)
        except NotFound:
            raise HTTPException(404) from None
        except Refused as exc:
            raise HTTPException(409, str(exc)) from None
        background.add_task(bookings.follow_up, b)  # also resumes anything a failed first attempt left pending
        return {"created": created, **view(b)}

    return app


class RescheduleRequest(BaseModel):
    reason: str = Field(min_length=3, max_length=300)
    requested_by: str = Field(min_length=2, max_length=80)
    override_expiry_cutoff: bool = False  # allow a request inside the 24 h expiry cutoff (answers until start − 1 h)


class CancelBooking(BaseModel):
    reason: str = Field(min_length=3, max_length=300)
    requested_by: str = Field(min_length=2, max_length=80)


class CancelRequest(BaseModel):
    requested_by: str = Field(min_length=2, max_length=80)


def run():  # `python -m app.main` — Railway provides PORT
    import uvicorn
    s = get_settings()
    uvicorn.run(create_app(s), host="0.0.0.0", port=s.port, proxy_headers=True, access_log=False)


if __name__ == "__main__":
    run()
