# Railway

> Nothing in this file has been executed. Each mutating step needs the owner's explicit approval first.
> State on 2026-12-02: CLI 4.66.0 is installed, **the session is expired** (`railway login` needed) and **no project is linked**.

## Services

One new Railway project, `verk-commercial`, environment `production`:

| Service | Source | Public? | Notes |
|---|---|---|---|
| `twenty-server` | template | yes, needs a domain for the CRM UI | runs migrations + cron registration |
| `twenty-worker` | template | no | `DISABLE_DB_MIGRATIONS=true`, `DISABLE_CRON_JOBS_REGISTRATION=true` |
| `postgres` | template | **no** | Twenty's database only. The API never connects to it. |
| `redis` | template | **no** | `requirepass` + AOF persistence |
| `bucket` | template | no | Twenty file storage (S3-compatible) |
| `commercial-api` | this repo, root `/commercial` | yes: Meta must reach the webhook and Flow endpoint | 1 replica |

`commercial-api` calls Twenty over the private network (`http://<twenty-server>.railway.internal:<port>`) so CRM traffic never leaves Railway.

## Twenty template: selection

Inspected 2026-12-02:

| Template | Twenty image | Postgres | Redis | Source | Verdict |
|---|---|---|---|---|---|
| [`twenty-crm-2`](https://railway.com/deploy/twenty-crm-2) | **`v2.60.1` pinned by digest** | 17.11 pinned | 8.6.8, password, AOF, `noeviction` | [TalhaRamzan/railway-twenty-crm](https://github.com/TalhaRamzan/railway-twenty-crm) (MIT, readable) | **selected** |
| [`self-hosted-twenty-crm`](https://railway.com/deploy/twenty--self-hosted-twenty-crm) | `:latest` | 18 | 8.2, password, RDB | none listed | rejected: unpinned, 1 deploy, no source |
| [`twenty`](https://railway.com/deploy/twenty) | `:latest` | 18 | 8.2.1, password | none listed | rejected: unpinned, unverified S3 variable names |

Why `twenty-crm-2`:
- Every image is pinned.
- Server and worker share one digest.
- Only the server runs migrations and cron registration.
- `IS_MULTIWORKSPACE_ENABLED=false`, and workspace creation is limited to admins.
- Telemetry is off.
- Random `APP_SECRET`, `ENCRYPTION_KEY` and DB/Redis passwords are generated at deploy.

Caveats:
- It is an **unofficial community template** with no visible deploy count.
- Before deploying, read the repo at the commit the template points to.
- `EMAIL_DRIVER=logger`, because Railway Hobby blocks SMTP. Twenty won't send email; that's fine for v1.
- It deliberately has no Railway healthcheck.
- **Never change `ENCRYPTION_KEY`** after first boot.

## Expected cost (Hobby)

Hobby is $5/month and includes $5 of usage. Memory costs $10 per GB-month, CPU $20 per vCPU-month, and volumes $0.15 per GB-month.

| Item | Estimate |
|---|---|
| Twenty server + worker idle | about 1.9–2.4 GB, which is about $19–24 |
| Postgres + Redis | about 0.3 GB, which is about $3 |
| `commercial-api` | about 0.1 GB, which is about $1 |
| Volumes and bucket | under $1 |
| **Total usage** | **about $23–29/month**, so roughly **$18–24 billed above the included $5** |

The template author's own estimate is $20–28/month. Real numbers come from the Railway usage page after one week. Hobby limits: volumes up to 5 GB, 7-day log retention.

## `commercial-api` service settings

Config-as-code (`railway.json`) is **deprecated**: new services can't opt in and existing files stop working on 2027-01-01. So the settings live on the service:

| Setting | Value |
|---|---|
| Source | GitHub repo `verk`, branch `main` (or `railway up`, below) |
| Root directory | `/commercial` |
| Watch paths | `/commercial/**`. Commits that only touch the Astro site don't redeploy the API. |
| Builder | Dockerfile (`/commercial/Dockerfile`, build context `/commercial`) |
| Healthcheck path | `/health` |
| Restart policy | On failure, 5 retries |
| Replicas | **1**, one worker: moves of different bookings into the same slot are only serialised inside one process (ARCHITECTURE §Concurrency) |
| Networking | public domain, Railway-generated `*.up.railway.app` until a custom domain is decided |

The Astro site is isolated in both directions:
- Netlify builds from the repo root with `npm run build`, which only reads `src/` and `public/`.
- Railway only sees `/commercial`.
- One optional improvement needs approval because it changes `netlify.toml`: an `ignore` command so API-only commits don't trigger Netlify builds.

## CLI runbook

Read-only first. Confirm the target before every mutation.

```bash
railway login                       # browser OAuth
railway whoami
railway list                        # projects visible to this account
railway link                        # pick verk-commercial explicitly, never assume
railway status                      # confirm project + environment
railway service                     # confirm/select service
railway variables --service commercial-api --kv | cut -d= -f1   # names only, never print values
railway logs --service commercial-api --lines 100
railway deployment list --service commercial-api
```

The commands below **need approval**:

```bash
# 1. Twenty stack from the selected template (verify the template code first in the dashboard)
railway deploy -t twenty-crm-2

# 2. Configure the API service (after it is created in the dashboard and linked to the repo)
railway environment edit --service-config commercial-api source.rootDirectory /commercial
railway environment edit --service-config commercial-api deploy.healthcheckPath /health

# 3. Manual deploy of our own code (alternative to GitHub autodeploy)
railway up ./commercial --path-as-root --service commercial-api --message "commercial-api vX.Y.Z"
```

Set secret variables in the dashboard (service → Variables → Raw Editor), not with `--set` on the command line, which leaves them in shell history.

Railway variable references:
- `TWENTY_API_URL=http://${{twenty-server.RAILWAY_PRIVATE_DOMAIN}}:${{twenty-server.PORT}}`
- Confirm the exact service name the template creates before using it.

## Deployment checklist

Every step needs approval.

1. `railway login`, then create or link the project. Confirm with `railway status`.
2. Deploy the Twenty template. Wait until both server and worker are healthy.
3. Generate the Twenty domain, create the admin, and follow [TWENTY_SETUP](TWENTY_SETUP.md).
4. Create `commercial-api` and apply the settings above. Fill the variables from `.env.example`.
5. Deploy and check `GET https://<api-domain>/health`. Every `configured` flag must be `true`.
6. Follow [META_SETUP](META_SETUP.md): webhook URL, Flow endpoint URL, public key, Flow JSON. Publish the Flow only after a draft test.
7. Run an end-to-end test from a test number. Expect one event, one person, one company, one opportunity, one note and one confirmation.

## Backup and restore

Twenty Postgres:

```bash
# Option A: the template repo's method. Temporarily enable the TCP proxy on postgres, then:
pg_dump -Fc "$PUBLIC_DATABASE_URL" > twenty-$(date +%F).dump    # store outside the repo
# Remove the TCP proxy afterwards so Postgres isn't left public.
pg_restore --clean --no-owner -d "$DATABASE_URL" twenty-YYYY-MM-DD.dump
```

- Railway volume backups (service → Backups) are the cheaper first line. Check that they are available on Hobby.
- The **bucket has no automatic backup**. In v1 it only holds attachments uploaded in Twenty.
- Google Calendar needs no backup. Bookings are recoverable from it.
- `commercial-api` is stateless.

## Upgrading Twenty

1. Back up first.
2. Read the Twenty release notes. v2.34+ needs Postgres ≥ 15, and the template already runs 17.
3. Set the **same** new image tag on `twenty-server` and `twenty-worker`.
4. Deploy the server first, since it runs the migrations, then the worker.
5. Check status with `yarn command:prod upgrade:status` in the server shell.
6. Never use `:latest`.
