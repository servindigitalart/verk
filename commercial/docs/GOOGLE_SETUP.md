# Google Calendar setup

## What exists

The repo's Instagram publisher already uses a Google OAuth client:
- Credentials: `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` and `GOOGLE_OAUTH_REFRESH_TOKEN`.
- Scope: Drive.
- Helper: `scripts/social/auth-google.mjs`.

That refresh token **does not** carry Calendar scope. Issue a separate token for the commercial API so the two systems can be revoked independently.

## Steps

1. **Google Cloud project.** Reuse VERK's existing project or create `verk-commercial`.
   - Go to APIs & Services → Library and enable the **Google Calendar API**.
2. **OAuth consent screen.**
   - Type: Internal, if VERK uses Google Workspace. Otherwise External, **published**: in testing status, refresh tokens expire after 7 days.
   - Scope: `https://www.googleapis.com/auth/calendar`. Narrower scopes (`calendar.events` + `calendar.freebusy`) also work if the calendar already exists.
3. **OAuth client.** Choose type «Desktop app» (or Web with a localhost redirect) and get the client ID and secret.
4. **Dedicated calendar.**
   - In the VERK Google account, create a calendar named **«VERK — Reuniones comerciales»**.
   - Open Settings → Integrate calendar and copy its **Calendar ID** (`…@group.calendar.google.com`) into `GOOGLE_CALENDAR_ID`.
   - The API only ever reads and writes this calendar.
   - Busy time from personal calendars is **not** considered unless that calendar is added. This is an open decision.
5. **Refresh token.** Run a one-off consent flow as the account that owns the calendar:
   - `access_type=offline`, `prompt=consent`, scope as above.
   - The existing `scripts/social/auth-google.mjs` shows the pattern. Point it at the new client and the Calendar scope.
   - Store the result only in Railway as `GOOGLE_OAUTH_REFRESH_TOKEN`.
6. **Google Meet.**
   - Meet links come from `conferenceData.createRequest` with `conferenceSolutionKey.type = hangoutsMeet` and `conferenceDataVersion=1`.
   - The account must be allowed to create Meet conferences. This is the default for Gmail and most Workspace plans.
   - If the response has no `hangoutLink`, the confirmation is sent without one, and the event still exists.

## How the API uses it

Only `GOOGLE_CALENDAR_ID` is ever queried or written. Personal calendars never block availability (confirmed).

| Call | When |
|---|---|
| `POST oauth2.googleapis.com/token` (refresh grant) | access token cached until 60 s before expiry |
| `POST /freeBusy` (one calendar) | listing days, listing times, and revalidation right before a booking or move |
| `GET /events?privateExtendedProperty=verk_key=…` | idempotency lookup |
| `GET /events?privateExtendedProperty=l_wa_id=…&timeMin=now` | «one active booking per number»; which booking the manage Flow opens |
| `GET /events?privateExtendedProperty=verk_v=1&timeMin&timeMax` | settle after insert; reconcile (paginated) |
| `GET /events/{id}` | every state change reads the event (and its `etag`) first |
| `POST /events?conferenceDataVersion=1&sendUpdates=none` | create the 20-minute event + new Meet (`createRequest.requestId` = `verk_key`) |
| `PUT /events/{id}?conferenceDataVersion=1` + `If-Match: <etag>` | **every change after insert**: state and markers; email invitation (`attendees`, `sendUpdates=all`); move (start/end, `sendUpdates=all` if invited); cancellation (`transparency=transparent`, title, attendee removed with `sendUpdates=all` if invited). 412 → re-read, decide again |
| `DELETE /events/{id}?sendUpdates=none` | only to remove our own losing insert in a race (it never had attendees) |

Why `PUT` with `If-Match` and not `PATCH`: Google's version-resources guide documents conditional modification (412 Precondition Failed) for update and delete; the patch reference doesn't mention it. A full update also avoids the undocumented question of how patch merges `extendedProperties`.

## Invitations

- The prospect is added as an attendee **after** the booking exists, in a separate conditional update with `sendUpdates=all`.
- `verk_inv=sent` is written in that same update and kept only if Google's response lists the attendee (otherwise corrected to `rejected`). That's the most the API can see: delivery of the email is Google's.
- On a 4xx, `verk_inv=rejected`, and the WhatsApp confirmation never mentions email. On a 5xx it is retried by reconcile.
- Guests can't invite others or see other guests.
- On a move, `sendUpdates=all` only if an invitation was sent, so Google emails the updated time.
- On a cancellation: a still-pending invitation is dropped (never sent later); a sent one is withdrawn by removing the attendee with `sendUpdates=all`. The WhatsApp cancellation message never depends on this email.

## Meet links

- **New booking:** `conferenceData.createRequest` (`hangoutsMeet`, `conferenceDataVersion=1`), `requestId` = the booking's idempotency key.
- **Move:** no new Meet. The event is sent back with its `conferenceData` unchanged and `conferenceDataVersion=1`; the prospect keeps the same link and the WhatsApp confirmation says so.
- **Cancellation:** the event (and its conference) stays as the record; the slot is freed by `transparency`.
- If Google returns no link, the confirmation goes out without one and the event still exists.

## Verify against the live calendar (before go-live)

Test each on a throwaway event in the dedicated calendar, with a test address you control:

1. [ ] `PUT` with a stale `If-Match` returns **412**; with the current etag it succeeds.
2. [ ] `PUT` of the event as read (read-only fields removed) keeps every private property, the Meet link and the description.
3. [ ] A `PUT` changing start/end with the same `conferenceData` keeps the same `hangoutLink`.
4. [ ] An event with `transparency=transparent` disappears from `freeBusy` for its time.
5. [ ] Removing the attendee with `sendUpdates=all` emails them a cancellation and removes it from their calendar (undocumented).
6. [ ] An invalid attendee address returns 4xx (we then mark `rejected`), and a valid one appears in the response `attendees`.
7. [ ] `sendUpdates=all` on a time change emails the attendee an updated invitation.
8. [ ] `events.list` with `privateExtendedProperty=l_wa_id=…` and `timeMin` returns the expected events.
9. [ ] freeBusy over a 31-day range returns normally (Google documents no maximum).

## Decisions

- ✅ Only the dedicated calendar blocks availability.
- ✅ The prospect receives a Google invitation when they give an email.
- ✅ Working rules, 30-minute slot step, no automatic holiday blocking (ARCHITECTURE §Business rules).
- ✅ Cancelled bookings stay in the calendar (transparent, «Cancelada · …») as the record; they are not deleted.
