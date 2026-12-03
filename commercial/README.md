# VERK · Commercial system

Inbound sales over WhatsApp. A prospect writes to VERK, fills a WhatsApp Flow, picks a slot and gets a 20-minute Google Meet. The contact and the opportunity land in Twenty CRM. Either side can reschedule or cancel, the prospect entirely inside WhatsApp; VERK gets a WhatsApp notice for every confirmed booking, reschedule and cancellation.
Deterministic: **no LLM anywhere in the flow**.

This directory is a separate deployable (Railway, root directory `/commercial`). It is **not** part of the Astro site, its build or its Netlify deploy.

## Flow

```
prospect ─msg─▶ POST /webhooks/whatsapp ─▶ booking Flow (b-token) — or, with an active booking, manage Flow (m-token)
booking Flow ─▶ POST /flows/endpoint (RSA/AES-GCM)
   NECESIDAD ─▶ FECHA ─▶ HORA ─▶ RESUMEN: lock · idempotency · fresh freeBusy · insert (20 min + Meet) · settle
manage Flow:  GESTION ─▶ FECHA ─▶ HORA ─▶ CONFIRMAR (move, until start − 1 h)   or   GESTION ─▶ CONFIRMAR (cancel)
operator: POST /admin/bookings/{id}/reschedule (≥ 24 h before) ─▶ template + reschedule Flow (r-token)
          POST /admin/bookings/{id}/cancel
every change: one conditional update (If-Match) of the same Calendar event; history appended
background: Google invitation ─▶ Twenty (one note per history event, deterministic ids) ─▶ prospect WhatsApp ─▶ admin WhatsApp
reconcile: at startup and every 10 min, from the calendar alone (expiry + every unfinished follow-up)
```

Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Layout

```
app/main.py                       HTTP routes, JSON logging, webhook dedupe, reconcile loop
app/config.py                     typed env configuration
app/domain.py                     Lead validation/normalization, Booking (state, revisions, history)
app/security/crypto.py            X-Hub-Signature-256, Flow encryption protocol, flow_token
app/services/availability.py      slot generation + buffer rule (pure)
app/services/booking.py           state machine: book · settle · reschedule · cancel · expire · notify · reconcile
app/services/flow.py              Flow screens: booking (token b), VERK reschedule (r), prospect manage (m)
app/integrations/                 google_calendar.py · twenty.py · whatsapp.py · http.py (retry/backoff)
flow/booking_flow.json            Flow JSON: booking
flow/reschedule_flow.json         Flow JSON: VERK-initiated rescheduling (opened from the template)
flow/manage_flow.json             Flow JSON: the prospect reschedules or cancels
tests/                            pytest; every external API faked, no credentials needed
```

## Local development

```bash
cd commercial
uv venv -p 3.12 .venv && uv pip install -p .venv -r requirements-dev.txt
cp .env.example .env            # fill only what you are testing; .env is git-ignored
.venv/bin/python -m pytest -q   # 100 tests, offline, no credentials
PORT=8000 .venv/bin/python -m app.main
curl localhost:8000/health
```

To test the Flow endpoint against Meta from a laptop, use a tunnel such as `cloudflared tunnel --url http://localhost:8000`. See [docs/META_SETUP.md](docs/META_SETUP.md).

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | liveness, plus which integrations are configured (booleans, no secrets) |
| GET | `/webhooks/whatsapp` | Meta verification handshake (`hub.verify_token`) |
| POST | `/webhooks/whatsapp` | messages and statuses; 401 without a valid signature |
| POST | `/flows/endpoint` | Flow data endpoint; 432 bad signature, 421 undecryptable, 427 foreign/closed token |
| GET | `/admin/bookings/{event_id}` | status, history, sync state (Bearer `ADMIN_API_TOKEN`) |
| POST | `/admin/bookings/{event_id}/reschedule` | operator asks the prospect for a new time `{reason, requested_by, override_expiry_cutoff?}` |
| DELETE | `/admin/bookings/{event_id}/reschedule` | operator withdraws the request `{requested_by}`; original kept |
| POST | `/admin/bookings/{event_id}/cancel` | operator cancels the meeting `{reason, requested_by}`; idempotent |

## Environment

All variables are listed in [`.env.example`](.env.example), with placeholders only.

The confirmed rules are the code defaults (ARCHITECTURE §Business rules):
- America/Mexico_City; weekdays 07:00–08:30 and 18:00–21:00, weekends 11:30–13:30 and 17:00–19:00;
- 20-minute meeting plus a 15-minute buffer that is not part of the event; slots every 30 min from each window's start (adjacent slots can't both be booked);
- 4 h notice, 30-day horizon, no automatic holiday blocking;
- VERK reschedule requests expire 24 h before the meeting; the prospect can move it until 1 h before; either side can cancel.

> **Deployment restriction: one replica, one worker** ([ARCHITECTURE](docs/ARCHITECTURE.md#concurrency)).

Docker (not built yet on this machine, the daemon was down): `docker build -t verk-commercial . && docker run --rm -p 8000:8000 -e PORT=8000 verk-commercial`, then `curl localhost:8000/health`.

## Docs

[ARCHITECTURE](docs/ARCHITECTURE.md) · [RAILWAY](docs/RAILWAY.md) · [META_SETUP](docs/META_SETUP.md) · [GOOGLE_SETUP](docs/GOOGLE_SETUP.md) · [TWENTY_SETUP](docs/TWENTY_SETUP.md) · [OPERATIONS](docs/OPERATIONS.md)
