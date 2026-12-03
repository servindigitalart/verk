# Architecture

> **Deployment restriction: run exactly ONE replica with ONE uvicorn worker** (`python -m app.main`, the Docker `CMD`).
> Changes to a single booking are safe across processes (conditional writes, §Concurrency). Two *different* bookings moved into the same free slot by two processes at the same instant are not. Railway's default overlap during a redeploy is covered for new bookings (settle) but not for moves; see §Concurrency.

## Components

| Component | Runs on | Owns |
|---|---|---|
| Astro site | Netlify (unchanged) | public website |
| **commercial API** (FastAPI) | Railway service, root `/commercial`, **1 replica, 1 worker** | workflow execution, booking orchestration, integration state |
| Twenty CRM (server, worker, Postgres, Redis, Bucket) | Railway, from a template | people, companies, opportunities, notes: the commercial source of truth |
| Google Calendar «VERK — Reuniones comerciales» | Google | the meeting (event + Meet + invitation) **and the booking's durable record** |
| WhatsApp Cloud API + Flows | Meta | message delivery and the form UI |
| Meta MCP (`devtools`, `whatsapp_business_tools`) | Claude Code on a developer laptop | **admin only**: onboarding, templates, webhook config. Production never calls it. |

No other database, queue or Redis is used by the API (none was approved).

## Business rules (confirmed 2026-12-03, code defaults)

| Rule | Value | Setting |
|---|---|---|
| Timezone | America/Mexico_City (UTC−6 all year since 2022) | `BOOKING_TIMEZONE` |
| Windows | Mon–Fri 07:00–08:30, 18:00–21:00 · Sat–Sun 11:30–13:30, 17:00–19:00 | `BOOKING_WINDOWS` |
| Meeting | 20 min (the calendar event is exactly 20 min) | `MEETING_MINUTES` |
| Buffer after | 15 min, availability rule only, never part of the event | `BUFFER_AFTER_MINUTES` |
| Slot start interval | 30 min from each window's start | `SLOT_STEP_MINUTES` |
| Minimum notice | 4 h | `BOOKING_MIN_NOTICE_MINUTES` |
| Horizon | today (Mexico City) + 30 calendar days | `BOOKING_HORIZON_DAYS` |
| Holidays | no automatic blocking; optional manual dates | `BOOKING_BLACKOUT_DATES` |
| Blocking calendar | only «VERK — Reuniones comerciales» | `GOOGLE_CALENDAR_ID` |
| VERK reschedule request expiry | 24 h before the original start | `RESCHEDULE_EXPIRY_HOURS` |
| Prospect reschedule cutoff | until 1 h before the start (refused at or after it) | `PROSPECT_RESCHEDULE_CUTOFF_MINUTES` |
| Cancellation deadline | none (either party, until the meeting ends) | — |

### Slot generation (30-minute grid, 35-minute occupancy)

- Candidates start at each window's start, every 30 min. A candidate must **end** (start + 20) inside the window; its buffer may run past the closing time.
- Every meeting occupies `[start, start + 20 + 15)`. A candidate is offered only if its occupied period does not overlap the occupied period of any busy block (each busy block is extended by the buffer too, because freeBusy can't tell VERK meetings from manual events).
- Because 30 < 35, **adjacent grid slots conflict**: once 07:00 is booked, 07:30 is not offered (it would start inside 07:00's buffer), 08:00 is.

| Day | Window | Grid starts | Count | Max meetings in the window |
|---|---|---|---|---|
| Mon–Fri | 07:00–08:30 | 07:00 07:30 08:00 | 3 | 2 (07:00 + 08:00) |
| Mon–Fri | 18:00–21:00 | 18:00 … 20:30 | 6 | 3 (e.g. 18:00, 19:00, 20:00) |
| Sat–Sun | 11:30–13:30 | 11:30 12:00 12:30 13:00 | 4 | 2 |
| Sat–Sun | 17:00–19:00 | 17:00 17:30 18:00 18:30 | 4 | 2 |

Totals: 9 grid slots per weekday, 8 per weekend day. These numbers are asserted in `tests/test_units.py` by running the algorithm, not hard-coded in it. Any positive `SLOT_STEP_MINUTES` is safe: the step only decides where candidates start, never whether occupied periods may overlap. Zero or negative values fail at startup.

## Data ownership

- **Twenty**: contact and opportunity data, plus the booking history as Notes. The API only uses `/rest`.
- **Google Calendar**: the event, plus its private `extendedProperties` (the booking record below). Only the dedicated calendar is ever queried.
- **The API**: no state that matters. Two in-memory sets are lost on restart (acceptable): webhook message IDs already seen; numbers sent a Flow in the last 30 minutes.

## The booking record (Google Calendar private properties)

| Key | Meaning |
|---|---|
| `verk_v` | `1`, marks a VERK booking so reconciliation can list them |
| `verk_key` | idempotency key = sha256 of the original booking Flow token; also Meet's `createRequest.requestId` |
| `verk_status` | `confirmed` · `reschedule_pending` · `rescheduled` · `cancelled` |
| `verk_rev` | revision. Every state change increments it and writes `verk_h<rev>` |
| `verk_h<n>` | history entry (JSON, < 1 kB): type, initiator, who, reason, from/to, timestamps |
| `verk_rr` | the open VERK reschedule request (JSON: id, reason, by, at, expires, prev, override), or empty |
| `verk_crm_rev` · `verk_wa_rev` · `verk_adm_rev` | last revision synced to Twenty · handled for the prospect · handled for VERK's admin number |
| `verk_inv` | email invitation: empty (no email) · `pending` · `sent` · `rejected` |
| `l_*` | validated lead fields |

**Bounded, not an unlimited log.** Google allows 300 properties / 32 kB per event, values ≤ 1024 chars. A booking accepts at most `MAX_REV = 20` revisions: 20 history entries (< 1 kB each) + lead fields (< 4 kB) + markers stay under 32 kB and ~45 keys. A new VERK request needs room for 3 more revisions (request, outcome, possible cancellation), a prospect move for 2; otherwise the operator gets 409 «too many changes; cancel it and book a new one». Twenty keeps the full history as Notes regardless.

### Verified vs assumed Google behaviour (docs re-read 2026-12-03)

| Behaviour | Status |
|---|---|
| Conditional modification: `If-Match: <etag>` → **412** if the event changed | **documented** for update/delete (version-resources guide). We use `events.update` (PUT) for every change after insert, never patch. |
| `events.update` with the event as read keeps every property | documented ("Any properties not included in an update request will be deleted" → we always send the whole map) |
| Private properties invisible to attendees | documented |
| Limits 44-char keys, 1024-char values, 300 props / 32 kB | documented, enforced as above |
| `transparency: transparent` → "does not block time on the calendar" | documented on the field. **That freeBusy then omits it is inferred, not stated on the freeBusy page** → live check |
| Deleted events "only guaranteed to have the id field" and "will eventually disappear" | documented → we never delete a booking; cancellation keeps the event |
| Sending `conferenceData` back unchanged with `conferenceDataVersion=1` keeps the same Meet link on a time change | documented requirement for the version flag; link persistence → live check |
| Removing an attendee with `sendUpdates=all` emails them a cancellation | **not documented** (only deletion's `sendUpdates` is) → live check |
| `privateExtendedProperty` repeated = AND or OR | docs disagree → we send one filter per call |
| freeBusy maximum range | not documented (we query ≤ 31 days) → live check |

## State machine

```
 book ─▶ confirmed ──VERK request──▶ reschedule_pending ──prospect picks slot (r-Flow)──▶ rescheduled
            │  ▲                         │   original slot held while pending                 │
            │  └── expired / withdrawn ◀─┘   (previous status restored)                       │
            ├──── prospect moves it (m-Flow, until start − 1 h) ──────────────▶ rescheduled ◀─┘ (can repeat)
            │
 any active status ──VERK (admin) or prospect (m-Flow, explicit confirm)──▶ cancelled   [terminal]
```

| Spec state | Representation |
|---|---|
| confirmed | `verk_status=confirmed` |
| reschedule requested | `reschedule_pending` with `verk_wa_rev < verk_rev` (recorded, template not yet delivered) |
| reschedule pending | `reschedule_pending`, template sent |
| rescheduled | `verk_status=rescheduled` (active, at the new time) |
| cancelled | `verk_status=cancelled`; the event stays (record), `transparency=transparent` (frees the slot), title «Cancelada · …», attendee removed |
| completed | derived: end < now. Twenty stage «Reunión realizada» is set by people |
| request withdrawn / expired | history `reschedule_cancelled` / `reschedule_expired`; status back to the previous one |

Only one terminal outcome exists (`cancelled`), and nothing leaves it: every operation on a cancelled booking is a no-op (cancel) or refused (reschedule, request, Flow steps → 427).

### History (never overwritten)

Each entry keeps what the spec lists: original time (`from` / `start` / `kept`), new time (`to`), initiating party (`initiator`: `prospect` | `verk`), operator identity (`by`), reason, request timestamp (`at` of `reschedule_requested`, copied as `requested_at`), confirmation timestamp (`at` of `rescheduled` / `cancelled`), expiry (`expires`), final status (`t` + `verk_status`). The same history becomes one Twenty Note per entry.

## Request flows

### 1. Inbound message

1. Check the signature, ack 200, process in the background; skip message IDs already seen.
2. At most one Flow per number per 30 minutes.
3. If the number has an **active booking** and `WHATSAPP_MANAGE_FLOW_ID` is set → send the **manage Flow** (token `m.<nonce>.<event_id>~<wa_id>.<HMAC>`, `flow_action=data_exchange`). Otherwise → the **booking Flow** (token `b.<nonce>.<wa_id>.<HMAC>`). If the calendar lookup fails, the booking Flow is sent (it still detects the active booking at NECESIDAD).

### 2. Booking Flow (`flow/booking_flow.json`)

| Screen submitted | Server does | Returns |
|---|---|---|
| NECESIDAD | validate `Lead`; active-booking check; freeBusy over the horizon | FECHA, or the same screen + `error_message` |
| FECHA | freeBusy for that day | HORA, or FECHA again if the day filled up |
| HORA | summary | RESUMEN |
| RESUMEN | `book()` | `SUCCESS`; or **RESUMEN with the next free slot** + message if the slot was taken; or RESUMEN + «Ya tienes una reunión» |

Every response is the same screen or a forward edge of `routing_model`: Meta lists "next screen which is not matching the routing model" as a client-side error, so the Phase 1.5 jump back to HORA was removed.

`book()` under the lock: find by `verk_key` (Meta retry) → active check → fresh freeBusy → insert (20 min, new Meet, no attendees) → **settle**.

### 3. Follow-ups (background, idempotent, resumable from the calendar alone)

| Step | Condition | Action | Marker |
|---|---|---|---|
| Invite | `verk_inv=pending` and booking active | conditional update adding the attendee, `sendUpdates=all`, `verk_inv=sent` in the same write; `rejected` if Google answers 4xx or omits the attendee | `verk_inv` |
| Twenty | `crm_rev < rev` | sync (below) | `verk_crm_rev` |
| Prospect WhatsApp | `wa_rev < rev` | one message from the current state (below) | `verk_wa_rev` |
| Admin WhatsApp | `adm_rev < rev` | VERK notice, confirmed outcomes only (below) | `verk_adm_rev` |

The steps are independent: a failure leaves its marker behind and is retried by reconcile; it never reverses the booking, move or cancellation. Markers only move forward.

**Prospect message** (all history since `wa_rev`, decided from the current status): `cancelled` → cancellation message (template `WHATSAPP_CANCEL_TEMPLATE` if set, else text); `reschedule_pending` with a new request → reschedule template with the Flow button; booked/rescheduled → confirmation with the Meet link (mentions the email invitation only if `verk_inv=sent`); expired/withdrawn request only → nothing.

### 4. VERK-initiated rescheduling

1. `POST /admin/bookings/{calendarEventId}/reschedule` `{reason, requested_by, override_expiry_cutoff?}` with `Authorization: Bearer ADMIN_API_TOKEN`.
2. Refused (409) when: no reschedule template configured; booking unknown, cancelled or already started; too many revisions; or **less than 24 h before the meeting** (the request would already be expired). With `override_expiry_cutoff: true`, a request inside 24 h is accepted and expires at the prospect cutoff (start − 1 h); if that's already past, still 409. An already-expired request is never created.
3. Idempotent: an open request is returned with `created: false`; no second message.
4. Recorded: `reschedule_pending`, `verk_rr`, history `reschedule_requested`. The original event and slot stay booked.
5. Follow-up: Twenty note «Reprogramación solicitada»; the **template** with a FLOW button (token `r.<nonce>.<event_id>~<request_id>.<HMAC>`). **No admin notice** (pending is not an outcome).
6. The prospect opens `flow/reschedule_flow.json`: INIT → FECHA (intro with the current time) → HORA → RESUMEN. Every step checks that the request is open and unexpired, else **427**.
7. Confirm → `reschedule()`: retry of the same request + same slot returns the result; otherwise the request must be open, the slot is revalidated against a fresh freeBusy (the booking's own interval excluded), then **one conditional update of the same event**: new start/end, conferenceData sent back unchanged (same Meet), `sendUpdates=all` only if the invitation had been sent, status `rescheduled`, history. A second confirmation of the same request with a different slot → 427.
8. Follow-up: note «Reunión reprogramada», opportunity fields, prospect confirmation «se movió a…», **admin notice** (before → after).
9. Expiry: reconcile closes the request at `expires` (start − 24 h): history `reschedule_expired`, previous status restored, event untouched, **nobody messaged**. Operators withdraw with `DELETE …/reschedule {requested_by}`.

### 5. Prospect-initiated rescheduling and cancellation (`flow/manage_flow.json`)

| Step | Server does |
|---|---|
| INIT | loads the event; **the event's `l_wa_id` must equal the token's number**, and the booking must be active, else 427. Returns GESTION with the current meeting and Meet link. Nothing changes. |
| GESTION `reprogramar` | if now ≥ start − 1 h → GESTION + «Ya no es posible cambiar la fecha … Aún puedes cancelarla»; else FECHA (own interval excluded from busy) |
| GESTION `cancelar` | CONFIRMAR with «¿Cancelar tu reunión del …? Esta acción no se puede deshacer.» and an optional reason. Nothing changes. |
| FECHA / HORA | as in the booking Flow; HORA → CONFIRMAR |
| CONFIRMAR `reprogramar` | `prospect_reschedule()`: ownership, cutoff (refused at or after start − 1 h), room, fresh freeBusy, one conditional update. A Meta retry (same token + slot) is a no-op. An open VERK request is fulfilled by this move. Slot taken → CONFIRMAR with the next free slot. |
| CONFIRMAR `cancelar` | `cancel(initiator=prospect)`; this explicit confirmation is the only step that cancels. |

### 6. Cancellation (both parties)

- **VERK:** `POST /admin/bookings/{calendarEventId}/cancel` `{reason, requested_by}`, Bearer `ADMIN_API_TOKEN`; 404 when admin auth isn't configured or the booking is unknown; 409 if the meeting already ended. Returns `{created, …}`; repeating it returns `created: false` and sends nothing.
- **Prospect:** manage Flow, explicit confirmation (above).
- `cancel()`: one conditional update → status `cancelled`, history (`initiator`, `by`, `reason`, `start`, `at`), any open VERK request closed with it, `transparency: transparent` (slot freed), title «Cancelada · …», a pending invitation is dropped (never sent later), and if the invitation had been sent the attendee is removed with `sendUpdates=all`.
- The event is **not deleted**: deleted events lose everything but their id, and the record is needed for pending CRM sync and notifications and for idempotent retries.
- Follow-up: Twenty note «Reunión cancelada», `bookingStatus=CANCELLED`, **stage unchanged**; prospect cancellation message; admin notice (who, reason).
- A cancelled booking no longer counts for «one active booking per number» or for availability.

### 7. Administrative WhatsApp notifications

Recipient: `ADMIN_WHATSAPP_NUMBER` (digits, validated at startup; never in code). Empty → no notices (and missed notices are not sent later).

| Sent for | Content |
|---|---|
| New booking confirmed | «Nueva reunión» · name · company · date, time (20 min) · Meet link · Ref (event id) |
| Reschedule confirmed (either party) | «Reunión reprogramada» · name · company · Antes → Ahora · Meet · Ref |
| Cancellation confirmed (either party) | «Reunión cancelada» · name · company · date · who cancelled (+ operator) · reason · Ref |

Never sent for: Flow opened, form started or invalid, availability browsing, failed booking attempts, duplicate webhooks, CRM failures, pending, withdrawn or expired reschedule requests, unconfirmed cancellations. No phone number, email or form contents are included.

Delivery: template `WHATSAPP_ADMIN_TEMPLATE` (4 single-line params) when set; otherwise plain text, which Meta only delivers inside 24 h of the admin number last writing to the business number. Production needs the template. Tracked by `verk_adm_rev`, independent from the prospect's `verk_wa_rev`.

### 8. Twenty sync (per booking, up to `rev`)

1. Person by WhatsApp number, then email; Company by name (case-insensitive).
2. Opportunity: the one whose `calendarEventId` is this event; else the person's opportunities filtered **in code** to stages not in `TWENTY_CLOSED_STAGES` (Twenty's REST comparators have no `nin`; Phase 1.5's `stage[nin]` would have been rejected).
3. **One Note per history entry**, id = `uuid5(namespace, "<verk_key>:<rev>:<type>")`. Before creating: `GET /rest/notes/<id>`; 404 → create with that id. Its two NoteTargets have ids derived from the note id, same check. A crash anywhere → the re-run creates only what's missing.
4. Last, PATCH the opportunity (current meeting, `bookingStatus`, `bookingRevision`). `bookingRevision` is now only a fast path.
5. Stage: set to `TWENTY_STAGE_BOOKED` only for a new booking; reschedules and cancellations never move it.

## Concurrency

| Guard | Covers |
|---|---|
| Process `asyncio.Lock` | every read → decide → write in this process (bookings, requests, moves, cancellations, markers, invite) |
| **Conditional write** (`If-Match` etag, 412 → re-read and decide again, up to 3 times) | two transitions of the **same** booking from different processes: e.g. a cancel and a move can't both succeed; the loser re-reads, sees `cancelled`, refuses |
| Post-insert settle | two **new** bookings in the same slot (or same number) from different processes: earliest `created` wins, the other deletes itself |
| *(none)* | two **different existing** bookings moved into the same free slot by two processes at the same instant. Google has no conditional insert or cross-event lock; fixing it needs a shared lock (database/Redis), which is not approved. → **one replica, one worker** |

Not claimed: distributed safety for availability. Tested: simultaneous confirmations of one request (one move, the other 427), duplicate prospect confirmation (one move), triple cancellation (one outcome), reschedule/cancel race in both orders (always ends cancelled, never active again), a simulated other process writing between our read and write (412 → re-decided), marker write after a concurrent change.

## Reconciliation

- Runs ~5 s after start, then every `RECONCILE_INTERVAL_SECONDS` (600). Reads only the calendar: VERK events that ended in the last 30 days or are ahead (cancelled ones included; they remain events).
- Per booking: expire an overdue request, then run every follow-up whose marker is behind `rev`.
- Idempotent: markers, deterministic note ids, conditional writes. A process with no memory recovers everything (tested: restart after Twenty/WhatsApp outage; restart after a crash between note and note target).

## Failure scenarios

| Failure | Effect | Recovery |
|---|---|---|
| Twenty down / 5xx / 429 | outcome stands; `crm_rev < rev` | 3 retries with backoff, then reconcile (all missed history, no duplicates) |
| WhatsApp send fails | `wa_rev` / `adm_rev` behind | reconcile retries that recipient only |
| Crash between Meta accepting a message and the marker write | marker behind | reconcile re-sends → **one duplicate message possible** (Meta offers no idempotency key) |
| Google rejects the attendee email | `verk_inv=rejected`; no email claim | none |
| Google down during an operation | Flow error; nothing written | prospect retries; idempotency prevents duplicates |
| Concurrent write to the same event | 412 | re-read and re-decide (≤ 3 times), then the request errors and can be retried |
| Replacement slot taken | same screen with the next free slot; original kept | prospect confirms or picks again |
| VERK request unanswered | original kept; request expires 24 h before | reconcile; operator contacts the prospect |
| Restart / redeploy mid-follow-up | markers behind `rev` | reconcile at startup |

## Limitations (known)

- **One replica, one worker** (§Concurrency).
- **At-least-once WhatsApp delivery** in the crash window above.
- **Plain-text messages outside the 24 h window fail** (reported asynchronously by Meta). The cancellation and admin templates must be approved before production; the reschedule template already was a requirement.
- **No message on expiry or withdrawal** of a VERK request (the original stands); the operator follows up.
- **Calendar is bounded** to 20 revisions per booking.
- **Cancelled events stay** in the dedicated calendar (transparent, titled «Cancelada · …»). An operator may delete one after Twenty shows CANCELLED; deleting earlier loses its pending follow-ups.
- **Company dedupe by name.** Phones are stored as the full `wa_id`.
- **Not verified against live services**: see GOOGLE_SETUP, TWENTY_SETUP and META_SETUP checklists.
