# Operations

> **Run ONE replica with ONE worker.** Never scale the API service horizontally (ARCHITECTURE §Concurrency).

## Logs

The API writes JSON lines to stdout.

```bash
railway logs --service commercial-api --lines 200
railway logs --service commercial-api --json | jq 'select(.level=="WARNING" or .level=="ERROR")'
```

What gets logged:
- Phone numbers: only the last 4 digits (`…5678`).
- Errors: the class name only, such as `UpstreamError`. Bodies, tokens and keys are never logged.
- httpx request lines are silenced, because their URLs contain filter values.

| Message | Meaning | Action |
|---|---|---|
| `flow sent` / `manage flow sent` | booking Flow / manage Flow (prospect already has a meeting) sent | none |
| `booking created` | event exists | none |
| `crm sync pending` | Twenty failed; will retry | check Twenty if it persists more than 30 min |
| `whatsapp pending` | prospect message failed; will retry | check token, template approval, number quality |
| `admin notification pending` | VERK notice failed; will retry | check `ADMIN_WHATSAPP_NUMBER`, admin template approval |
| `booking cancelled` | cancellation recorded (`initiator` prospect or verk) | none |
| `write conflict, re-reading` | the event changed between read and write (412) | none if rare; frequent = a second process is running |
| `invite not sent` | Google refused (4xx → `rejected`, no retry) or failed (5xx → retry) | none for 4xx; WhatsApp stays the channel |
| `booking lost race, removed` | two processes booked the same slot; the later one removed itself | check that only ONE replica runs |
| `reschedule requested` / `rescheduled` | operator request recorded / move confirmed (`initiator`) | none |
| `reschedule_expired` / `reschedule_cancelled` | request closed; original meeting kept | contact the prospect if VERK can't attend |
| `reconciled` | the loop retried N pending bookings | none |
| `flow request failed` | a Flow step raised (Google down, bad data) | check `screen` and `error` |
| `flow client error` | WhatsApp reported a client-side Flow error | check Flow JSON vs endpoint data |
| `message failed` | Meta delivery failure with error codes | look up the code in the Cloud API docs |

The Meta `flows` webhook field also reports endpoint error-rate and latency alerts.

## Health

```bash
curl https://<api-domain>/health
```

Every `configured` flag must be `true` in production:
- `booking_rules: false`: `BOOKING_WINDOWS` was set empty, and **no slots are offered**.
- `rescheduling: false`: `ADMIN_API_TOKEN` or `WHATSAPP_RESCHEDULE_TEMPLATE` is missing.
- `prospect_self_service: false`: `WHATSAPP_MANAGE_FLOW_ID` is missing; returning prospects can't reschedule or cancel themselves.
- `admin_notifications: false`: `ADMIN_WHATSAPP_NUMBER` is missing; VERK gets no WhatsApp notices.

## Rescheduling a meeting (operator runbook)

Rules: VERK can ask at any time **more than 24 h before** the meeting; the request expires 24 h before it. Inside 24 h, add `"override_expiry_cutoff": true` to let the prospect answer until 1 h before. The prospect can also move the meeting themselves (manage Flow) until 1 h before it.

1. Find the booking's `calendarEventId` on the Opportunity in Twenty.
2. Request the change:
   ```bash
   curl -X POST https://<api-domain>/admin/bookings/<calendarEventId>/reschedule \
     -H "Authorization: Bearer $ADMIN_API_TOKEN" -H "Content-Type: application/json" \
     -d '{"reason":"<why>","requested_by":"<your name>"}'
   ```
   - `202` with `created: true`: recorded, the template goes out in the background. `created: false`: a request was already open, nothing new is sent.
   - `409` with a reason: no template configured; booking unknown, cancelled or already started; less than 24 h before (repeat with the override if intended); too close even with the override; too many changes on the booking.
3. The prospect receives the template and picks a new time inside WhatsApp. **The original meeting stays booked** until they confirm.
4. Follow it: `curl -H "Authorization: Bearer $ADMIN_API_TOKEN" https://<api-domain>/admin/bookings/<calendarEventId>`
   - It returns `status`, `history`, the open `request`, and `sync` (`crm_rev`, `whatsapp_rev`, `admin_rev`, `invite`).
   - `sync.whatsapp_rev < rev` while pending: the template hasn't been delivered yet. Check the logs.
5. To withdraw: `DELETE` on the same path with `{"requested_by":"<you>"}`. The original is kept; the prospect's link answers «ya no está activa».
6. If nobody answers by 24 h before the meeting, the request expires on its own and the original is kept. **Nobody is messaged automatically, so contact the prospect.**
7. When the prospect confirms, you get the admin WhatsApp notice «Reunión reprogramada».

## Cancelling a meeting (operator runbook)

```bash
curl -X POST https://<api-domain>/admin/bookings/<calendarEventId>/cancel \
  -H "Authorization: Bearer $ADMIN_API_TOKEN" -H "Content-Type: application/json" \
  -d '{"reason":"<why>","requested_by":"<your name>"}'
```

- `200` with `created: true`: cancelled now. `created: false`: it was already cancelled; nothing is sent again.
- `404`: unknown booking, or admin endpoints disabled. `409`: the meeting already took place.
- Effects: the slot is free immediately; the event stays in the calendar titled «Cancelada · …» (it is the record, don't delete it until Twenty shows `CANCELLED`); the invitee is removed with a Google update if they had been invited; Twenty gets the note «Reunión cancelada» (stage unchanged); the prospect gets a WhatsApp message; you get «Reunión cancelada».
- The prospect can also cancel from WhatsApp (they write to the chat → «Ver mi reunión» → Cancelar → Confirmar). You get the same notice with «Canceló: el prospecto».
- Prefer this endpoint to deleting the event by hand: a hand-deleted event updates neither Twenty nor anybody's WhatsApp.

## Pending bookings

Pending work is found only from Google Calendar: VERK events (`verk_v=1`, cancelled ones included) that ended in the last 30 days or are still ahead, and whose `verk_crm_rev`, `verk_wa_rev` or `verk_adm_rev` is behind `verk_rev`, or whose invite is `pending` on an active booking.

Reconcile runs about 5 s after every start, then every `RECONCILE_INTERVAL_SECONDS`. To force a pass, restart the service. Reconcile also expires overdue reschedule requests.

## Hard operational constraint

**One replica, one uvicorn worker** (the default `python -m app.main`). Changes to one booking are conditional writes (safe across processes); new bookings are settled across processes; but two different bookings moved into the same free slot by two processes at once are not guarded. See ARCHITECTURE §Concurrency. Frequent `write conflict, re-reading` logs or `booking lost race, removed` mean a second process is running.

## Backups and recovery

See [RAILWAY.md](RAILWAY.md#backup-and-restore). Recovery order:

1. Restore Twenty's Postgres.
2. Restart the API.
3. Bookings and changes made during the outage are still in Calendar with `verk_crm_rev` behind `verk_rev`, and the loop syncs every missed revision.

## Credential rotation

| Secret | How | Downtime |
|---|---|---|
| `WHATSAPP_ACCESS_TOKEN` | Business settings → System user → new token → Railway var → redeploy → revoke old | none |
| `META_APP_SECRET` | App dashboard → reset → Railway var → redeploy | brief signature failures between reset and redeploy |
| Flow key pair | new pair → upload public key → update private key var → redeploy | brief 421s; clients re-fetch the key |
| `FLOW_TOKEN_SECRET` | new value → redeploy | Flow messages already sent become invalid (427): prospects write again (they get a fresh booking or manage Flow); open reschedule links stop working (withdraw and re-request) |
| `ADMIN_API_TOKEN` | new value → Railway var → redeploy → update wherever operators keep it | none |
| `ADMIN_WHATSAPP_NUMBER` | not a secret; change the var → redeploy. Notices already handled are not re-sent to the new number | none |
| `GOOGLE_OAUTH_REFRESH_TOKEN` | re-run consent → Railway var → redeploy → revoke old in Google account | none |
| `TWENTY_API_KEY` | create new key → Railway var → redeploy → delete old | none |
| Twenty `ENCRYPTION_KEY` | **never rotate** | — |

## Upgrades

- **API:** bump pins in `requirements.txt`, run `pytest`, then deploy.
- **Twenty:** see [RAILWAY.md](RAILWAY.md#upgrading-twenty).
- **Meta Graph version:** change `META_GRAPH_API_VERSION` after reading the changelog.
- **Flow JSON:** edit `flow/*.json`, run `pytest tests/test_flow_json.py`, validate and test in draft in the Flow Builder, then publish a new Flow version.

## Troubleshooting

| Symptom | Check |
|---|---|
| Meta says the webhook can't be verified | `WHATSAPP_VERIFY_TOKEN` matches; URL ends in `/webhooks/whatsapp`; service is public |
| All webhooks return 401 | `META_APP_SECRET` is the right app's secret |
| Flow health check fails with 421 | uploaded public key matches `FLOW_PRIVATE_KEY`; passphrase set |
| Flow health check fails with 432 | app secret |
| Flow shows «no hay horarios disponibles» | `booking_rules` false, or calendar full, or `GOOGLE_CALENDAR_ID` wrong |
| Prospect says «Ya tienes una reunión» | they have an active booking (one per number until it ends or is cancelled); they can write to the chat to get the manage Flow |
| Reschedule link says «ya no está activa» | request completed, withdrawn or expired, or the booking was cancelled; `GET /admin/bookings/{id}` shows which |
| Prospect can't change the date | less than 1 h before the meeting (they can still cancel) |
| 409 «less than 24 h before the meeting» | intended: the request would expire at once; use `override_expiry_cutoff` |
| No admin notices | `admin_notifications` false in `/health`, or the admin template isn't approved and the admin number hasn't written in 24 h |
| Booking OK but nothing in Twenty | `crm sync pending` logs; API key role; custom fields exist (TWENTY_SETUP §5) |
| Same person twice in Twenty | phone stored in a different format by a human edit; merge in Twenty |
