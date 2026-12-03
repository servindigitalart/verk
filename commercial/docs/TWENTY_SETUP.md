# Twenty CRM setup

The Railway deployment is covered in [RAILWAY.md](RAILWAY.md). The selected template is `twenty-crm-2`, pinned to Twenty `v2.60.1`.

## 1. First administrator

1. Open `https://<twenty-domain>`.
2. The first sign-up creates the workspace and its admin. The template limits workspace creation to admins after that.
3. Email is set to `logger`, so there are no invite emails on Hobby. Add teammates from the admin panel, or share sign-up links manually.

## 2. API key

1. Go to Settings → APIs & Webhooks (Developers) → **Create API key**.
2. Name: `commercial-api`. Role: one that can read and write People, Companies, Opportunities, Notes and Note targets.
3. Set an expiration date and put a rotation reminder in the calendar.
4. The key is shown **once**. Copy it into Railway as `TWENTY_API_KEY`.
5. Set `TWENTY_API_URL` to the server's **private** address. The API sends `Authorization: Bearer <key>` to `/rest/…`.

Rate limit: 100 requests per minute per workspace. One booking sync uses about 9 calls, so this is far below the limit.

## 3. CRM model

Native objects are used wherever possible. **There is no custom Booking object.** A booking is:
- the Opportunity's current-meeting fields (`meetingAt`, `meetUrl`, `bookingStatus`, `calendarEventId`);
- **one Note per change**, linked to the Opportunity and the Person;
- the Google Calendar event, which is the record of truth.

Notes are never edited or deleted, which keeps the full history:

| Note title | Written when | Contents |
|---|---|---|
| Reunión agendada | booking | date, Meet, need, service, context |
| Reprogramación solicitada | operator request | original date, reason, requested by, expiry |
| Reunión reprogramada | prospect confirms | original → new date, reason, requested by/at, confirmed at |
| Reprogramación cancelada / expirada | operator withdraws / no answer 24 h before | the meeting that was kept |
| Reunión cancelada | either party cancels | cancelled date, initiated by (prospect / VERK), operator, reason |

Each note has a **deterministic id**: `uuid5(namespace, "<verk_key>:<revision>:<event type>")`. The API checks `GET /rest/notes/<id>` and creates the note with that id only on 404 (same for its two note targets), so a crash or retry never duplicates it.

### Fields to create

Go to Settings → Data model → object → **+ Add field**. The API names must match exactly:

| Object | API name | Type | Content |
|---|---|---|---|
| Company | `industry` | Text | «Giro», as typed by the prospect |
| Opportunity | `primaryNeed` | Text | main problem |
| Opportunity | `serviceInterest` | Text | requested service or area (optional) |
| Opportunity | `source` | Text (or Select with `WHATSAPP`) | `TWENTY_SOURCE`, default `WHATSAPP` |
| Opportunity | `meetingAt` | Date and time | meeting start |
| Opportunity | `meetUrl` | Text | Google Meet link |
| Opportunity | `calendarEventId` | Text | Google event id: the booking's identity (unchanged by reschedules); used by operators to reschedule |
| Opportunity | `bookingStatus` | Text (or Select) | `CONFIRMED` · `RESCHEDULE_PENDING` · `RESCHEDULED` · `CANCELLED` |
| Opportunity | `bookingRevision` | Number | last booking revision synced. **Commit marker, never edit by hand.** |

Native fields used:
- **Person:** `name.firstName`, `name.lastName`, `phones.primaryPhoneNumber` (the full WhatsApp number with country code, no `+`), `emails.primaryEmail`, `jobTitle`, `city`, `companyId`.
- **Company:** `name`, `domainName.primaryLinkUrl`, `address.addressCity`.
- **Opportunity:** `name`, `stage`, `companyId`, `pointOfContactId`.
- **Note:** `title`, `bodyV2.markdown`.
- **NoteTarget:** `noteId`, `opportunityId`, `personId`.

### Pipeline

Replace the Opportunity **Stage** options (Settings → Data model → Opportunities → Stage) with:

| Label | Value |
|---|---|
| Nuevo | `NUEVO` |
| Calificado | `CALIFICADO` |
| Reunión agendada | `REUNION_AGENDADA` |
| Reunión realizada | `REUNION_REALIZADA` |
| Propuesta | `PROPUESTA` |
| Ganado | `GANADO` |
| Perdido | `PERDIDO` |

- The API sets `TWENTY_STAGE_BOOKED` (default `REUNION_AGENDADA`) when a meeting is booked. Reschedules and cancellations **never** move the stage (a cancelled meeting is visible in `bookingStatus` and the note; moving it to «Perdido» is a human decision).
- `TWENTY_CLOSED_STAGES` (default `GANADO,PERDIDO`) decides whether a returning prospect's existing opportunity is reused or a new one is opened.
- The other stages are moved by people in Twenty.
- All values are environment variables, so the pipeline can change without a code change.

## 4. Triggering a reschedule from Twenty

What exists today (cancellation works the same way: `POST /admin/bookings/{calendarEventId}/cancel` with `{"reason", "requested_by"}`): `POST /admin/bookings/{calendarEventId}/reschedule` with `Authorization: Bearer <ADMIN_API_TOKEN>` and `{"reason": "…", "requested_by": "…"}`. Example:

```bash
curl -X POST https://<api-domain>/admin/bookings/<calendarEventId>/reschedule \
  -H "Authorization: Bearer $ADMIN_API_TOKEN" -H "Content-Type: application/json" \
  -d '{"reason":"El responsable tiene un imprevisto","requested_by":"Emilio"}'
```

To withdraw a request: `DELETE` on the same path with `{"requested_by": "…"}`. To see status and history: `GET /admin/bookings/{calendarEventId}`.

Ways to start it from inside Twenty, checked against Twenty's docs on 2026-12-02:

| Option | What the docs confirm | What is unverified | Verdict |
|---|---|---|---|
| **Workflow, Manual trigger + HTTP Request action** | Manual triggers exist ("on a single record, multiple records, or globally"), and an action "HTTP request · Call any external API" | whether custom headers (`Authorization`) and a JSON body built from record fields are supported; whether Workflows are enabled on self-hosted v2.60.1 | **preferred**, once verified on the instance. No new code needed: the workflow calls the admin endpoint above. |
| Webhook on `opportunity.updated` (an operator sets a field) | Webhooks exist, signed `X-Twenty-Webhook-Signature` = HMAC-SHA256 of `{timestamp}:{payload}` | where the secret is obtained; every event type is sent (no filtering yet); who made the change is not documented in the payload | fallback; needs a new signed endpoint and an «operator» field |

Until one of these is verified, operators use the `curl` above, or a saved request in any HTTP client. The admin token is never stored in Twenty unless the Workflow header support is confirmed.

## 5. Verify against the live workspace (before go-live)

Twenty publishes no static REST reference. On 2026-12-03 the server source (github.com/twentyhq/twenty, `main`, not pinned to v2.60.1) was read for these points; the workspace playground (Settings → APIs → Documentation) is the authority:

| Assumption | Source-read result | Live check |
|---|---|---|
| Filter `field[op]:value`, comparators `eq neq in containsAny is gt gte lt lte startsWith endsWith like ilike` | confirmed in `parse-base-filter.util.ts`; **no `nin`** (Phase 1.5 used it; removed) | [ ] |
| `phones.primaryPhoneNumber[eq]:"…"` (composite subfield) | parser splits on `.`; resolution not read | [ ] |
| Create accepts a client-supplied `id` (UUID) and uses it | confirmed in the create runner | [ ] |
| `GET /rest/notes/<id>` → 404 «Record not found» when missing | confirmed in the find-one runner | [ ] |
| Creating an existing id fails (not silently duplicated) | DB error rethrown (status not mapped; likely 500) | [ ] |
| Responses `{"data": {"people": [...]}}`, `{"data": {"createPerson": {...}}}` | not read | [ ] |
| `bodyV2: {"markdown": …}` on Note create; `noteTargets` with `noteId`/`opportunityId`/`personId` | not found | [ ] |
| Phone stored exactly as sent | not read | [ ] |
| Custom fields above exist with these API names (`bookingRevision` is a Number) | — | [ ] |
| Workflows: Manual trigger on an Opportunity + HTTP Request with an `Authorization` header and `calendarEventId` in the URL | — | [ ] |

Then run one sync against Twenty with a test booking: book, reschedule, cancel; run reconcile twice; check that nothing is duplicated.

## Duplicate rules

| Record | Matched by | On match |
|---|---|---|
| Person | WhatsApp number, then email | reused (existing data not overwritten) |
| Company | name, case-insensitive | reused |
| Opportunity | same person, stage not closed | updated with the current meeting; stage moved to «Reunión agendada» only for a new booking, never by a reschedule |
| Opportunity (lookup) | `calendarEventId`, then the person's open one (closed stages filtered in code) | |
| Note | deterministic id (booking key, revision, type): `GET` by id first | skipped. Exactly once, also after a crash |
| Note target | deterministic id (note id + target kind) | skipped |
