# Prospect Engine

> Architecture proposal. Phase 1 — core prospecting only.
> Nothing here is implemented yet. This document exists to be argued with before code is written.
>
> Companion: `docs/02-prospect-engine-roadmap.md` (execution phases).
> Status: **draft, pending approval** — 2026-09-22.

---

## Objective

Build an internal system that finds Mexican businesses worth contacting, audits their digital
presence, and ranks them by how likely they are to both *need* and *buy* what Verk sells.

The deliverable of Phase 1 is not a database of companies. It is a **defensible shortlist**:

```
1,400 discovered
  → 890 survived normalization + filters
  → 812 unique after dedup
  → 640 websites resolved
  → 640 audited
  → 71 scored ≥ 70
  → these 71 are the outreach queue
```

Every number in that funnel must be queryable, and every score must be explainable by a list of
reasons that a human can read and disagree with. If we cannot explain a score, the score is worthless.

**The success criterion for v0.1 is not volume.** It is: *a human reviews the top 25 prospects and
agrees with at least 20 of them.* That is the only test that matters. Everything below is in service
of making that review possible and repeatable.

---

## Scope

Phase 1 covers four verbs:

| Verb | Meaning |
|---|---|
| **Discover** | Pull candidate businesses from an external source, given a query (niche + geography). |
| **Enrich** | Resolve and clean what we have: normalize names, phones, domains, industry codes. |
| **Audit** | Fetch each company's website once, politely, and record observable facts about it. |
| **Score** | Turn those facts into a number plus a list of reasons, using deterministic rules. |

Plus the plumbing that makes those four repeatable: a durable store, a pipeline runner, run-level
counters, and a small CLI.

---

## Non-goals

Explicitly **out** of this architecture. Not "later in the doc" — out.

- **No CRM.** Twenty is a downstream consumer. We design the export boundary, we do not build it.
- **No email.** No Listmonk, no SES, no templates, no sending, no deliverability work.
- **No contact/people scraping.** Phase 1 stops at the company. See *Contact Discovery boundary*.
- **No LLM in the scoring path.** See *Scoring*.
- **No web UI.** The interface is a CLI plus SQL. A read-only HTML report may appear in v0.2.
- **No crawler.** We fetch a small, bounded set of pages per domain. We do not walk sites.
- **No anti-bot evasion.** No CAPTCHA solving, no proxy rotation, no header spoofing beyond an
  honest identifying User-Agent. If a site blocks us, that is a recorded outcome, not a problem to route around.
- **No multi-country support.** Mexico only. The schema allows others; the code does not implement them.
- **No real-time anything.** This is a batch system. Freshness targets are measured in weeks.

---

## Architecture

### Shape

One Python package. One Postgres database. One CLI. No services.

```
                    ┌─────────────────────────────────────────────┐
                    │                 CLI (typer)                 │
                    │  discover · normalize · dedupe · audit ·    │
                    │  score · export · stats                     │
                    └───────────────────┬─────────────────────────┘
                                        │
   ┌────────────────────────────────────┴────────────────────────────────────┐
   │                            pipeline runner                              │
   │  each stage: reads a selection · writes forward · records a run row     │
   └────────────────────────────────────┬────────────────────────────────────┘
                                        │
   ┌─────────────┬─────────────┬────────┴───────┬─────────────┬──────────────┐
   │  discovery  │  normalize  │     dedupe     │    audit    │    scoring   │
   │  (sources)  │             │                │  (fetcher)  │  (rules)     │
   └──────┬──────┴──────┬──────┴───────┬────────┴──────┬──────┴───────┬──────┘
          │             │              │               │              │
   ┌──────┴─────────────┴──────────────┴───────────────┴──────────────┴──────┐
   │                            PostgreSQL                                   │
   │   IMMUTABLE              │            DERIVED (recomputable)            │
   │   ─────────              │            ────────────────────              │
   │   discovery_raw          │   company · company_link                     │
   │   website_snapshot       │   website_signal · company_score             │
   │   (+ pipeline_run,       │                                              │
   │    stage_error)          │                                              │
   └─────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
                             export (CSV / JSON)  →  Twenty, later
```

### The one decision that matters: raw is immutable, derived is disposable

Everything the system knows comes from two kinds of write:

- **A fetch** — an HTTP call to DENUE, or to a company's website. Expensive, rate-limited,
  externally constrained, and *not reproducible* (the web changes). Stored verbatim, forever,
  append-only.
- **A computation** — normalizing a phone number, deciding `missing_contact_form = true`,
  producing `score = 74`. Cheap, pure, and entirely reproducible from stored raw data.

Raw rows are never updated and never deleted. Derived rows can be dropped and rebuilt at any time
from raw, with zero external calls.

This buys the thing we will need constantly: **when we change the rules, we re-derive, not re-crawl.**
Tuning the scoring weights is a 4-second local operation over the entire dataset, not a 40-minute
polite crawl. We will change the rules dozens of times in the first month. Without this split, that
iteration loop is slow enough that we stop doing it, and the scores quietly rot.

It also means a bug in the parsing layer is recoverable. If `detect_cms()` is wrong, we fix it and
re-run `score`; we do not lose the HTML we already paid to fetch.

### Stack evaluation

The proposed stack was Python, FastAPI, PostgreSQL, Redis, workers, Docker, pytest. Assessed
component by component against Phase 1's actual load (hundreds to low thousands of companies,
one operator, batch execution).

| Component | Verdict | Reasoning |
|---|---|---|
| **Python 3.12** | **Yes** | HTTP, HTML parsing, text normalization, phone parsing. Best library coverage for all four. Not in question. |
| **PostgreSQL** | **Yes** | Not for scale — for correctness. Dedup needs `UNIQUE` constraints to be *the* enforcement mechanism (not application code), and fuzzy name matching needs `pg_trgm` + GIN indexes. Both are one-line Postgres features and multi-day application code otherwise. JSONB for raw payloads. Run it via `docker compose` as a single service. |
| **SQLAlchemy 2.0 + Alembic** | **Yes** | The schema will change every week for the first two months. Hand-managed DDL across a changing schema is how you end up with three divergent databases. Alembic is the cheap insurance. |
| **pytest** | **Yes** | Non-negotiable. The pure functions — normalization, dedup rules, scoring — are exactly the code that benefits most from tests, and they are trivial to test because they have no I/O. |
| **httpx** | **Yes** | Async client, HTTP/2, sane timeouts. Used for both DENUE and website audit. |
| **selectolax** | **Yes** | HTML parsing. ~10× faster than BeautifulSoup and we are parsing thousands of documents. Same job, less waiting. |
| **typer** | **Yes** | The entire user interface. ~50 lines for all seven commands. |
| **FastAPI** | **Not in v0.1** | An API exists to serve a client. In v0.1 there is no client: the operator uses the CLI, and Twenty is fed by a file export. Adding FastAPI now means adding a server, a schema layer, auth, and a deployment target to serve zero requests. Add it when Twenty (or a dashboard) needs to *pull* — that is a real trigger, and it is 30 lines on top of the existing query layer when it arrives. |
| **Redis** | **Not in v0.1** | Redis would be a queue broker. Our queue is "the rows in state X", which is a `SELECT ... WHERE status = 'pending'` against a database we already run. At 1,000 companies, a stage is a few minutes of wall clock. A broker adds a second datastore, a second failure mode, and a second thing to inspect when a run stalls — in exchange for parallelism we can get from `asyncio.Semaphore` in one process. Add Redis/Celery when a single stage stops fitting in one process run, which is roughly 10⁵ companies away. |
| **Workers (as separate processes)** | **Not in v0.1** | Same reasoning. Concurrency is real and needed — audits are I/O-bound and must run 10–20 at a time — but that is `asyncio` inside one command, not a worker fleet. |
| **Docker** | **Partially** | Yes for Postgres (`docker-compose.yml`, one service, one volume). No for the application in v0.1 — it runs from a local venv, where the stack traces are immediate and the debugger works. Containerize the app when it moves to a schedule on a server. |

Net: **Python + Postgres + a CLI.** Two moving parts. The deferred components each have a named
trigger condition, recorded in *Open decisions*.

---

## Data model

Seven tables. Each field below earns its place or is not there.

### `company` — the normalized entity

| Field | Type | Justification |
|---|---|---|
| `id` | uuid pk | Stable internal identity, survives re-imports and merges. Not a source ID — sources disagree. |
| `display_name` | text not null | What we put in an email. The only name a human ever sees. |
| `legal_name` | text null | DENUE carries razón social separately. Useful for matching against other registries later; useless for outreach copy. Nullable because most sources don't have it. |
| `name_normalized` | text not null | Lowercased, accent-stripped, legal-suffix-stripped. Exists as a *column*, not a function call, so Postgres can index it for trigram matching. This is what dedup actually compares. |
| `industry_code` | text null | SCIAN code from DENUE. The machine-readable truth. |
| `industry` | text not null | Our own coarse bucket (`restaurant`, `dental_clinic`, `law_firm`, …). SCIAN has ~1,000 classes; we sell to maybe 15 archetypes. We map SCIAN → our bucket in a lookup table we control. |
| `country` / `state` / `city` | text | Targeting and reporting axes. `country` is `MX` for all rows today; keeping the column costs nothing and prevents a migration if we ever leave Mexico. |
| `address` | text null | Human-readable, single string. Not decomposed into street/number/colonia/CP — we never query by those parts, and DENUE's components are inconsistent enough that recombining them is the reliable move. |
| `postal_code` | text null | The exception to the above: it *is* a useful blocking key for dedup, and it is clean in DENUE. |
| `phone` | text null | E.164 normalized. Dedup key and contact channel. |
| `website_url` | text null | The input to the entire audit stage. The single highest-value field. |
| `website_domain` | text null | Registrable domain, `www`-stripped. The strongest dedup signal we have, and it needs its own index. |
| `latitude` / `longitude` | numeric null | Proximity dedup for same-name businesses, and eventually territory/route planning. DENUE provides these reliably. |
| `rating` / `review_count` | numeric, int null | Core commercial-potential signal. **Not available from DENUE** — see *Open decisions*. Modeled now, populated by a later source. |
| `employee_band` | text null | DENUE's `estrato` (`0-5`, `6-10`, `11-30`, `31-50`, `51-100`, `101-250`, `251+`). A direct, free proxy for company size. Materially better than guessing size from review counts. |
| `status` | text not null | `active` \| `merged` \| `rejected`. Soft state. Nothing is deleted. |
| `canonical_id` | uuid null fk→company | Set when this row is a duplicate of another. Non-destructive merge — see *Deduplication*. |
| `created_at` / `updated_at` | timestamptz | Freshness, re-run windows, audit trail. |

**Deliberately absent:** `email` (that is a Contact, not a Company — see *Contact discovery boundary*),
`subindustry` (`industry_code` already carries full SCIAN granularity; a third level is a taxonomy
we'd have to invent and maintain with no consumer), `revenue`/`employee_count` (we cannot observe
either; `employee_band` is the honest version), and every social-media handle field (unobserved in
Phase 1, and each one is a column that stays `NULL` forever and quietly implies we have the data).

### `discovery_raw` — immutable source payloads

`id`, `source` (`denue`), `source_id`, `query_id`, `payload` (jsonb), `payload_hash`, `fetched_at`.

Verbatim from the API. Never updated. `UNIQUE (source, source_id, payload_hash)` — re-running the
same query writes nothing unless the source's data actually changed, which makes discovery idempotent
and gives us change history for free.

### `company_link` — provenance

`company_id`, `source`, `source_id`, `discovery_raw_id`, `first_seen_at`, `last_seen_at`.
`UNIQUE (source, source_id)`.

A company is not owned by one source. When Google and DENUE both return the same restaurant, one
`company` row gets two links. This is where "which source found this, and when" lives, and it is the
first thing we will want when a source's data quality is in question.

### `website_snapshot` — immutable fetch result

`id`, `company_id`, `url_requested`, `url_final` (after redirects), `http_status`, `scheme`,
`response_time_ms`, `content_type`, `html` (text, capped at 512 KB), `headers` (jsonb),
`error` (text null), `fetched_at`.

A failed fetch is a snapshot too, with `error` set. "This company's site times out" is a *finding*,
and quite a strong one — it must be stored, not thrown away.

### `website_signal` — derived observations

`company_id`, `snapshot_id`, `key`, `value` (jsonb), `confidence`, `computed_at`.

Key–value rather than 30 columns, because the signal set will churn weekly in early phases and each
churn would otherwise be a migration. Two namespaces, and the distinction is the point:

- `raw.*` — what we literally observed: `raw.has_form_element = true`, `raw.h1_count = 0`,
  `raw.meta_viewport = "width=device-width, initial-scale=1"`.
- `derived.*` — our interpretation: `derived.missing_contact_form = true`,
  `derived.not_mobile_ready = true`.

The reason to keep both: "mobile ready" means whatever we currently think it means, and we will
change our mind. When we do, `derived.*` is recomputed from `raw.*` with no refetch. If we only
stored the interpretation, changing the definition would mean re-crawling every site.

### `company_score` — versioned results

`company_id`, `scoring_version`, `total`, `components` (jsonb: the four sub-scores),
`reasons` (jsonb: ordered list of `{code, label, weight}`), `computed_at`.
`UNIQUE (company_id, scoring_version)`.

Scores are versioned, not overwritten. When we change weights, we write `v3` alongside `v2` and can
directly compare which ruleset produced a shortlist we actually agreed with. That comparison is how
the weights get validated, and it is impossible if each run destroys the last.

### `pipeline_run` + `stage_error` — observability

See *Observability*.

---

## Discovery abstraction

One protocol. Small enough to implement in an afternoon, wide enough that DENUE, a Places API, and a
scraped directory all fit without the core knowing which is which.

```python
class DiscoveryQuery(BaseModel):
    industry: str           # our bucket; the source maps it to its own vocabulary
    city: str
    state: str
    country: str = "MX"
    limit: int | None = None
    source_params: dict = {}   # source-specific escape hatch (e.g. SCIAN code, radius)

class DiscoveryResult(BaseModel):
    source_id: str          # stable id within the source
    payload: dict           # raw, verbatim, unmodified
    raw_name: str           # the 4 fields below are the minimum every source must produce
    raw_address: str | None
    raw_phone: str | None
    raw_website: str | None

class Source(Protocol):
    name: str
    def supports(self, q: DiscoveryQuery) -> bool: ...
    async def search(self, q: DiscoveryQuery) -> AsyncIterator[DiscoveryResult]: ...
```

Three properties make this hold up:

**Sources return raw, never `Company`.** The mapping from a source's payload to our model is a
*normalizer* — a separate, pure, unit-testable function per source. If a source changes its response
shape, one normalizer changes. The `Source` itself only knows how to make HTTP calls and paginate.

**`payload` is always carried whole.** A source may expose a field we don't use today. We store the
whole object anyway; extracting it later is a re-derive, not a re-fetch.

**`supports()` lets sources be honest about coverage.** DENUE has no useful notion of "businesses
rated above 4.0", and a directory scraper may only cover three cities. The runner asks before
dispatching, rather than every source pretending to answer every query.

**Rate limiting lives in the base class, not in each source.** A `RateLimitedSource` mixin holding a
token bucket + `asyncio.Semaphore`, configured per source from `sources.yaml`. Sources cannot opt out.
Making politeness structural rather than a per-implementation good intention is the difference between
"we respect rate limits" as a design statement and as a fact.

v0.1 implements exactly one source: **DENUE**. The abstraction is justified not by a hypothetical
second source but by a certain one — DENUE has no ratings, and ratings are load-bearing in the scoring
model, so a second source is required before scoring is complete. We are building the seam because we
already know where the cut goes, not in case a cut is needed.

---

## Normalization

Pure functions, zero I/O, the densest test coverage in the codebase. Bad normalization silently
destroys dedup and quietly poisons every downstream stage.

| Function | Behavior | Notes |
|---|---|---|
| `normalize_name` | casefold → strip accents → drop legal suffixes (`S.A. DE C.V.`, `S. DE R.L.`, `SAPI`, `SC`) → collapse whitespace/punctuation | Produces `name_normalized`. The suffix list is a data file, not a regex buried in code. |
| `normalize_phone` | `phonenumbers` lib, region `MX` → E.164 | Mexican numbering is genuinely messy: 10-digit local, legacy `01`/`044`/`045` prefixes, `+52 1` mobile forms. Do not hand-roll this. Invalid → `NULL`, and count it. |
| `normalize_domain` | URL → registrable domain via `tldextract`, lowercase, drop `www` | `tldextract` for correct handling of `.com.mx` / `.gob.mx` — naive suffix splitting gets these wrong. |
| `normalize_url` | scheme default `https`, strip fragments, strip tracking params, keep path | The audit input. |
| `map_scian` | SCIAN code → our `industry` bucket | Lookup table in `data/scian_map.yaml`, editable without a deploy. Unmapped → `other`, logged, and reviewed — an unmapped code is usually a niche we haven't defined yet, which is signal. |
| `normalize_city` | canonical city names | DENUE has spelling and accent variants for the same municipality. Without this, city filters silently lose rows. |

**Rejection, not deletion.** A row that fails normalization hard (no usable name, no locality) gets
`status = 'rejected'` with a reason code. It stays. The rejected pile is where we discover that a
filter is too aggressive, and we only get to discover that if the pile exists.

---

## Deduplication

Deterministic, tiered, explainable. No ML, no embeddings, no learned thresholds. Two reasons: with a
few thousand rows we have no labeled training data and no way to make any, and a bad merge is
expensive to detect and painful to undo — we need to read *why* two rows merged.

### Blocking

Full pairwise comparison is O(n²). Compare only within blocks, and a pair is a candidate if it shares
**any** of:

- same `website_domain`
- same `phone`
- same `postal_code` **and** trigram similarity on `name_normalized` > 0.4
- within 150 m **and** trigram similarity > 0.4

Trigram similarity comes from `pg_trgm` with a GIN index — Postgres does the blocking, not Python.
This is precisely the kind of work to push into the database.

### Rules, in order

| Tier | Rule | Action |
|---|---|---|
| 1 | Same `(source, source_id)` | Same row. Enforced by a `UNIQUE` constraint — not a code path. |
| 2 | Same `website_domain` (excluding a shared-host blocklist) | **Auto-merge.** Two businesses do not share a domain. |
| 3 | Same normalized `phone` **and** name similarity > 0.6 | **Auto-merge.** |
| 4 | Name similarity > 0.85 **and** within 200 m | **Auto-merge.** Same business, two source records. |
| 5 | Name similarity > 0.7 **and** same postal code | **Review queue.** |
| 6 | Same phone, name similarity < 0.6 | **Review queue.** Shared landline, or a franchise. |

The blocklist in tier 2 matters more than it looks: `wixsite.com`, `negocio.site`,
`mercadolibre.com.mx`, `facebook.com`, `linktr.ee`, and every other platform where thousands of
unrelated businesses share a registrable domain. Without it, the first run merges 400 companies into
one and the dedup stage looks catastrophically broken. The blocklist is a data file.

### Non-destructive merge

Merging sets `canonical_id` on the loser and `status = 'merged'`. Nothing is deleted, no fields are
combined in place. All queries read a view:

```sql
CREATE VIEW company_canonical AS
  SELECT * FROM company WHERE status = 'active' AND canonical_id IS NULL;
```

Field-level resolution (which row's `website_url` wins) happens at read time via a priority order —
source trust rank, then recency, then completeness. A wrong merge is undone with one `UPDATE`, which
is the property we want, because early dedup rules are always somewhat wrong.

### Thresholds are guesses

Every number above (0.4, 0.6, 0.85, 200 m) is a starting point, not a decision. They get calibrated
against a hand-labeled sample of ~200 pairs in Phase 3. Recorded in *Open decisions*.

---

## Website intelligence

The smallest thing that produces real signal. One request per company, two at most.

### Fetch policy

- `GET https://{domain}/` — follow up to 3 redirects, 10 s timeout, cap body at 512 KB.
- If `https` fails and `http` succeeds → `raw.https_failed = true`. That is a strong finding on its own.
- Honest `User-Agent`: `VerkProspectBot/0.1 (+https://verk.mx/bot)`. Identifiable and contactable.
- **`robots.txt` checked and respected** before the request, cached per domain for the run.
- Max 1 request per domain per run, 5 concurrent requests globally, 1 s minimum between requests to
  the same host. At 640 sites this is a few minutes — well inside the budget, so there is no reason
  to be less polite than this.
- Optional second fetch only when the homepage has no contact affordance: try `/contacto` and
  `/contact`, once each. Gated behind a flag, off by default in v0.1.

No JavaScript execution in v0.1. A headless browser costs ~1.5 s and ~300 MB per page and would
be the single heaviest dependency in the system. We instead record `raw.is_spa_shell = true` when
the HTML has a near-empty `<body>` and a bundled script — an SPA marketing site is itself a
meaningful signal, and one we can act on without rendering. Revisit if the false-negative rate on
`derived.*` exceeds ~15% on SPA-heavy niches.

### `raw.*` signals from one HTML document

| Group | Signals |
|---|---|
| Transport | `http_status`, `scheme_final`, `redirect_count`, `response_time_ms`, `ssl_valid` |
| Content | `title`, `title_length`, `meta_description`, `meta_description_length`, `h1_texts`, `h1_count`, `lang`, `html_bytes` |
| Mobile | `meta_viewport`, `viewport_is_responsive` |
| Tech | `generator_meta`, `cms_guess`, `framework_guess`, `platform_guess` (Wix/Squarespace/Shopify/WordPress via meta tags, asset path patterns, known headers) |
| Contact | `has_form_element`, `mailto_links[]`, `tel_links[]`, `whatsapp_links[]`, `booking_links[]` (Calendly/Doctoralia/OpenTable patterns) |
| Marketing | `has_ga4`, `has_gtm`, `has_meta_pixel`, `has_tiktok_pixel`, `cta_button_count` |
| SEO | `has_canonical`, `has_og_tags`, `has_schema_org`, `schema_types[]`, `has_favicon`, `image_count`, `images_missing_alt` |
| Weight | `total_bytes_html`, `script_tag_count`, `stylesheet_count`, `inline_style_bytes` |

Not real performance metrics — no Lighthouse, no Core Web Vitals. `html_bytes` and `script_tag_count`
are crude proxies that cost nothing. Real performance measurement is a per-page browser run, and
that is a v0.3 conversation with a real cost attached.

### `derived.*` signals

Pure functions over `raw.*`, defined in `rules/website_rules.yaml`:

```yaml
- key: derived.missing_contact_form
  when: "not raw.has_form_element and not raw.mailto_links and not raw.whatsapp_links"
- key: derived.not_mobile_ready
  when: "not raw.viewport_is_responsive"
- key: derived.no_analytics
  when: "not raw.has_ga4 and not raw.has_gtm"
- key: derived.weak_seo_basics
  when: "not raw.meta_description or raw.h1_count == 0 or raw.title_length < 10"
- key: derived.site_unreachable
  when: "raw.http_status is null or raw.http_status >= 500"
- key: derived.dated_platform
  when: "raw.cms_guess in ['wix', 'joomla', 'blogspot'] or raw.generator_meta is null"
```

Editing a rule and re-running `score` reprocesses the full dataset in seconds with no network I/O.
That loop is the entire point of the raw/derived split.

**`site_unreachable` is not automatically an opportunity.** A dead site on a business with 300
reviews is the best prospect in the dataset. A dead site on a business with 2 reviews is probably a
dead business. The scoring model must treat digital weakness as opportunity *only when* commercial
strength is present — this is the core interaction, and it is why the four components are combined
multiplicatively rather than additively. See below.

---

## Scoring

Deterministic. A pure function from stored signals to `(total, components, reasons)`.

No LLM anywhere in this path. An LLM would be non-deterministic across runs, unexplainable in a way
we can argue with, impossible to unit test, and would cost money per company on every re-score — and
re-scoring is something we plan to do constantly. The rules encode our commercial judgment; if we
cannot articulate that judgment as rules, we do not yet understand our own targeting well enough for
a model to help.

An LLM has a defensible role later, in exactly one place: writing the human-readable *rationale* for
an already-computed score, and drafting outreach angles from the reasons list. Narration, not judgment.

### Structure

Four components, each 0–100, each independently inspectable.

| Component | Question | Primary inputs |
|---|---|---|
| **Business Quality** | Is this a real, established business? | `review_count`, `rating`, `employee_band`, address completeness, phone validity |
| **Commercial Potential** | Can they afford us, and is the niche worth it? | `employee_band`, `industry` tier, `review_count` as demand proxy |
| **Digital Opportunity** | Is there a problem worth fixing? | `derived.*` signals |
| **Contactability** | Can we actually reach them? | valid phone, WhatsApp present, `mailto`, contact form, website reachable |

### Combination — and why not a weighted sum

The obvious move is a weighted sum. It is wrong here, and predictably so: a weighted sum gives a
decent score to a company with terrible digital presence and no commercial substance, because
`digital_opportunity = 95` carries it. Those companies are the top of the naive list and the bottom
of the real one.

The relationship is conditional: **digital opportunity is only valuable when multiplied by business
quality.** A broken website is an opportunity if there is a real business behind it and noise if
there is not.

```python
base = (0.35 * business_quality
      + 0.30 * commercial_potential
      + 0.20 * digital_opportunity
      + 0.15 * contactability)

quality_gate = min(1.0, business_quality / 50)   # halves the score below BQ=50
total = round(base * quality_gate)
```

`quality_gate` is the mechanism, not the weights. It makes the model say *"opportunity counts only
where substance exists"* rather than *"opportunity counts 20%"*. **All four weights and the gate
threshold are proposals pending validation** — see *Open decisions*.

### Reasons are a first-class output

Every rule that fires appends a reason:

```json
{
  "total": 82,
  "scoring_version": "v1",
  "components": {"business_quality": 88, "commercial_potential": 76,
                 "digital_opportunity": 71, "contactability": 90},
  "reasons": [
    {"code": "high_review_count",      "label": "247 Google reviews",        "weight": +12},
    {"code": "high_rating",            "label": "4.8 rating",                "weight": +8},
    {"code": "established_size",       "label": "11-30 employees",           "weight": +6},
    {"code": "not_mobile_ready",       "label": "Poor mobile experience",    "weight": +10},
    {"code": "missing_cta",            "label": "No obvious CTA",            "weight": +7},
    {"code": "no_whatsapp",            "label": "No WhatsApp detected",      "weight": +5},
    {"code": "has_contact_email",      "label": "Contact email found",       "weight": +4}
  ]
}
```

Reasons are what turn a ranked list into a reviewable one, and they are the raw material for the
first line of any outreach message. A score without reasons is not usable by a human, and a human
reviewing the top 25 is our one real validation mechanism.

### Configuration

All weights, thresholds, and bands in `rules/scoring_v1.yaml`. Changing a weight is a config edit
plus `verk score --version v2`, never a code change. Versions coexist; the comparison between them
is the tuning signal.

---

## Pipeline

Each stage is an independent, idempotent CLI command. There is no orchestrator, no DAG engine, no
scheduler in v0.1 — stages are run in order by a human or by a four-line shell script. Adding Airflow
or Prefect to sequence five commands would be more infrastructure than the pipeline it sequences.

```
verk discover --source denue --industry dental_clinic --city Leon --state Guanajuato
    → writes discovery_raw

verk normalize [--since 24h]
    → discovery_raw → company (+ company_link)

verk dedupe [--auto-merge]
    → sets canonical_id, status; fills review queue

verk audit [--limit 500] [--stale-after 30d]
    → company.website_url → website_snapshot (network I/O; slowest stage)

verk score [--version v1]
    → website_snapshot → website_signal → company_score

verk export --min-score 70 --format csv
    → stdout / file

verk stats [--run-id X]
    → funnel counters
```

### Idempotency

| Stage | Re-running it does | Mechanism |
|---|---|---|
| `discover` | Nothing, unless source data changed | `UNIQUE (source, source_id, payload_hash)` |
| `normalize` | Upsert by `(source, source_id)` | `company_link` unique constraint |
| `dedupe` | Converges; no new merges on a stable dataset | Rules are pure functions of current state |
| `audit` | Skips domains fetched within `--stale-after` | `website_snapshot.fetched_at` |
| `score` | Overwrites only the same `scoring_version` | `UNIQUE (company_id, scoring_version)` |

Consequence: **any stage can be re-run at any time without damage.** A failed audit run is resumed
by re-running the same command. That property is worth more than any amount of orchestration
machinery, and it comes from the constraints rather than from code.

### Failure isolation

A stage processes rows in batches and commits per batch. One company's malformed HTML kills that
company's row, not the run — the error is written to `stage_error` and the loop continues. Only a
genuinely global failure (database unreachable, source returning 401) aborts the stage, and it aborts
loudly.

---

## Observability

Two tables and one command. No Prometheus, no Grafana, no OpenTelemetry — we need to answer maybe
eight questions, and they are all SQL.

### `pipeline_run`

`id`, `stage`, `started_at`, `finished_at`, `status` (`running`/`ok`/`failed`), `params` (jsonb),
`counters` (jsonb), `notes`.

Counters are stage-specific and written on completion:

```json
// discover
{"requested": 500, "returned": 487, "new": 341, "unchanged": 146, "api_errors": 2}
// normalize
{"input": 487, "created": 402, "updated": 85, "rejected": 12,
 "rejected_reasons": {"no_name": 3, "no_locality": 9},
 "unmapped_scian": 7, "invalid_phone": 41}
// dedupe
{"candidates": 1204, "auto_merged": 88, "review_queued": 23}
// audit
{"attempted": 640, "ok_200": 512, "redirected": 71, "http_error": 44,
 "timeout": 61, "dns_fail": 23, "robots_blocked": 4}
// score
{"scored": 812, "distribution": {"0-19": 210, "20-39": 244, "40-59": 201,
 "60-79": 128, "80-100": 29}}
```

### `stage_error`

`run_id`, `stage`, `company_id` (nullable), `error_type`, `message`, `context` (jsonb), `occurred_at`.

Every non-fatal failure lands here. Grouping by `error_type` after a run is how systematic problems
(a source field that changed shape, a whole city returning empty) get noticed instead of averaging
into the success rate.

### `verk stats`

Prints the funnel, the score histogram, top error types, and per-source health. One screen. That is
the whole observability story for v0.1, and it answers every question in the brief.

---

## Error handling

| Failure | Response |
|---|---|
| Source API 429 | Exponential backoff with jitter, up to 5 attempts, then abort the stage. Do not quietly degrade — a partial discovery run that looks complete is worse than a failed one. |
| Source API 5xx | Retry 3×, then record in `stage_error` and continue to the next query. |
| Source returns unexpected shape | Store raw anyway; fail in `normalize`, where it is a recoverable, re-runnable derive. |
| Website timeout / DNS failure | Snapshot with `error` set. This is data, not an error — it feeds `derived.site_unreachable`. |
| `robots.txt` disallows | Snapshot with `error = 'robots_disallowed'`. Never fetched. No retry, ever. |
| HTML unparseable | Snapshot kept, signal extraction records `stage_error`, company continues with partial signals. |
| Scoring rule references a missing signal | Treat as absent (default), record once per run in `stage_error`. Never crash the stage over one rule. |
| Database constraint violation | Abort the batch loudly. A constraint violation means our model of the data is wrong, and continuing past it corrupts everything downstream. |

Rule of thumb: **network and content failures are data; logic and constraint failures are bugs.**
The first get recorded and scored; the second get raised.

---

## Testing strategy

The pure core is ~80% of the logic and needs no database, no network, and no fixtures. Test it hard.
Everything touching I/O gets thin tests against recorded fixtures.

### Tier 1 — pure functions (fast, exhaustive, run on every save)

```
test_normalize.py
  ✓ "Café Méndez S.A. de C.V." → "cafe mendez"
  ✓ "RESTAURANTE  EL  PATIO," → "restaurante el patio"
  ✓ phone "477 123 4567" → "+524771234567"
  ✓ phone "01 477 1234567" → "+524771234567"
  ✓ phone "044 477 123 4567" → "+524771234567"   # legacy mobile prefix
  ✓ phone "12345" → None
  ✓ domain "https://WWW.Ejemplo.COM.MX/x?y=1" → "ejemplo.com.mx"
  ✓ domain "http://negocio.wixsite.com/mi-sitio" → "wixsite.com"  # shared host
  ✓ SCIAN "722511" → "restaurant"
  ✓ SCIAN "999999" → "other" + logged

test_dedupe.py
  ✓ same domain → auto-merge
  ✓ same shared-host domain (wixsite.com) → NOT merged
  ✓ same phone + similar name → auto-merge
  ✓ same phone + dissimilar name → review queue
  ✓ similar name + 3 km apart → no merge
  ✓ similar name + 80 m apart → auto-merge
  ✓ merge is non-destructive: loser retains its own fields, gains canonical_id
  ✓ merge is transitive-safe: A→B, B→C resolves to C, no cycles

test_website_signals.py       # fixture HTML files, no network
  ✓ WordPress homepage → cms_guess == "wordpress"
  ✓ Wix homepage → cms_guess == "wix"
  ✓ no viewport meta → derived.not_mobile_ready
  ✓ viewport present → not not_mobile_ready
  ✓ mailto present, no <form> → NOT missing_contact_form
  ✓ wa.me link → whatsapp_links non-empty
  ✓ empty <body> + bundle script → raw.is_spa_shell
  ✓ malformed HTML → partial signals, no exception

test_scoring.py
  ✓ identical input → identical output (determinism)
  ✓ every reason code maps to a defined rule
  ✓ low business_quality + high digital_opportunity → gated below 50
  ✓ high business_quality + high digital_opportunity → top band
  ✓ missing signals → defaults applied, no crash
  ✓ reasons list is non-empty for any score > 0
```

### Tier 2 — stage integration (Postgres via testcontainers, or a disposable local DB)

```
✓ discover writes discovery_raw; re-running writes 0 new rows
✓ normalize creates company + company_link; re-running updates, never duplicates
✓ audit skips snapshots newer than --stale-after
✓ score v1 and v2 coexist for the same company
✓ a batch failure rolls back that batch only; the run continues
```

### Tier 3 — golden dataset (the one that actually validates the product)

30 hand-picked companies from one Leon niche, manually labeled good/bad prospect. The suite asserts
that the top 10 by score contains at least 7 of the hand-labeled good ones. This test **will fail
initially, and that is its job** — it is the feedback signal for weight calibration, and it is the
only test in the suite that measures whether the system is useful rather than whether it is correct.

Not tested: the DENUE client against the live API (recorded fixtures instead — live API tests are
flaky and burn rate limit), and anything that would require network access in CI.

---

## Security and compliance considerations

**Data.** Company-level business data — names, business phones, public addresses, public websites.
Under Mexico's LFPDPPP, business contact data of *moral persons* is largely out of scope, but a
sole proprietor's business phone can be personal data. Practical stance: treat every record as
potentially personal, keep the database private, and never publish it. Scope and obligations under
LFPDPPP for B2B prospecting need a real answer before outreach begins — recorded in *Open decisions*.

**Access.** Local Postgres, no public exposure. Credentials in `.env`, never committed.
No public API in v0.1, which also means no public attack surface.

**Crawling conduct.**
- `robots.txt` honored, without exception and without an override flag.
- Identifying User-Agent with a contact URL.
- One request per domain per run; 1 s minimum inter-request delay per host.
- No CAPTCHA solving, no proxy rotation, no browser fingerprint spoofing, no header games.
- A block is a recorded outcome (`error = 'blocked'`), never something to defeat.
- Domain-level denylist, honored permanently, populated by any opt-out request we receive.

**Source terms.** DENUE is open government data under INEGI's terms of use — permissive, but
attribution and rate limits apply and must be verified against the current terms before Phase 2.
Google Places has explicit caching and display restrictions that would constrain what we may store
and for how long; that constraint must be read before, not after, choosing it as a source. Directory
scraping is the highest-risk category and stays out of v0.1 entirely.

**Suppression, designed now, built later.** A `suppression` table (`domain`, `phone`, `email`,
`reason`, `created_at`) with the export stage filtering against it. The table and the filter cost
almost nothing to define now, and defining them now means the opt-out path exists structurally
before the first email is ever sent — rather than being retrofitted under pressure after someone asks
to be removed.

---

## Contact discovery boundary

Phase 1 ends at the company. The boundary is drawn now so the two models never fuse:

```
company (1) ─── (N) contact
                     id, company_id, full_name, role, email,
                     email_status, phone, source, confidence,
                     created_at
```

Rules from day one:

1. **No contact fields on `company`.** No `contact_email`, no `owner_name`. The moment one appears,
   the models are entangled and separating them later is a migration plus a rewrite of every consumer.
2. **Company scoring never reads contacts.** `contactability` scores *channels* (is there a phone, a
   WhatsApp link, a form), not *people*. A company is contactable before we know who to contact.
3. **Contacts are person data**, with materially stricter obligations than company data. Keeping the
   tables separate keeps that legal line visible in the schema.

v0.1 creates the table and nothing else. No enrichment provider, no email-pattern guessing, no
verification. That is Phase 6 at the earliest.

---

## v0.1

Ships when a human can run five commands and get a reviewable shortlist.

**In:**
- New repository, Python 3.12, Postgres via `docker-compose`, Alembic migrations.
- Seven tables: `company`, `company_link`, `discovery_raw`, `website_snapshot`, `website_signal`,
  `company_score`, `pipeline_run`, `stage_error`. (Plus empty `contact` and `suppression`.)
- `Source` protocol + **DENUE source only**.
- Full normalization layer with the test suite above.
- Deterministic dedup, tiers 1–4 auto-merge, 5–6 to a review queue.
- Website audit: single homepage fetch, `robots.txt` respected, ~35 `raw.*` signals,
  ~8 `derived.*` rules.
- Scoring v1: four components, `quality_gate`, YAML config, reasons output.
- CLI: `discover`, `normalize`, `dedupe`, `audit`, `score`, `export`, `stats`.
- CSV export with the exact columns from the brief.
- `pipeline_run` counters + `stage_error`.
- README with a working end-to-end example for one niche in one city.

**Acceptance:** one niche, one city, ~300–800 companies discovered, full pipeline executed end to
end, `verk stats` printing the funnel, and a human reviewing the top 25 and agreeing with ≥20.

## Explicitly NOT in v0.1

| Excluded | Why | Add when |
|---|---|---|
| FastAPI / any HTTP API | Zero consumers | Twenty or a dashboard needs to pull |
| Redis / Celery / workers | `asyncio` in-process covers 10³ | A stage exceeds ~30 min in one process |
| Any source other than DENUE | Prove the seam on one first | Ratings are needed for scoring (soon) |
| Google Places | Unresolved cost + ToS constraints | After the cost/terms research task |
| Contact discovery | Different model, different legal posture | Phase 6 |
| LLM anywhere | Deterministic rules are sufficient and explainable | Rationale writing only, post-v0.2 |
| Headless browser | ~300 MB and 1.5 s/page for marginal signal | SPA false-negative rate > 15% |
| Lighthouse / CWV | Expensive; proxies suffice | Real performance becomes a sales argument |
| Web UI | CSV + SQL is enough for one operator | More than ~2 people need access |
| Twenty integration | Do not build against a schema we have not run | After a Twenty instance exists |
| Scheduling / cron | Manual runs are the right cadence while rules churn weekly | Rules stabilize |
| Multi-country | Mexico only | Never, probably |

---

## Future phases

Detail in `docs/02-prospect-engine-roadmap.md`. Direction only:

- **v0.2** — Second source (ratings/reviews), which completes the scoring model. Cross-source dedup
  exercised for real. Static HTML report for shortlist review.
- **v0.3** — Weight calibration against outreach outcomes. Re-audit cadence and change detection
  ("this company redesigned their site"). Niche playbooks.
- **v0.4** — Twenty export: company + score + reasons, idempotent upsert by domain.
- **v0.5** — Contact discovery, suppression enforcement, consent posture.
- **v1.0** — Listmonk + SES, outreach sequencing, reply handling. A different system that consumes
  this one's output.

---

## Open decisions

Ordered by how much they block. Each needs an answer before the phase that depends on it.

| # | Decision | Why it is open | Blocks | Proposed resolution |
|---|---|---|---|---|
| 1 | **Where do `rating` and `review_count` come from?** | DENUE has neither, and they are the strongest business-quality signals in the model. Google Places Details is ~$17/1k requests with caching restrictions in its ToS. | Scoring validity | Timebox: read Places ToS + price a 1k-company run. Decide between paying, finding a legitimate alternative, or re-weighting the model to not depend on ratings. **Must resolve before v0.2.** |
| 2 | **Scoring weights and the gate threshold** | 0.35/0.30/0.20/0.15 and `BQ/50` are informed guesses with no outcome data behind them. | Shortlist quality | Do not freeze. Build the golden dataset in Phase 3, tune against it, then tune again against reply rates once outreach exists. |
| 3 | **Dedup thresholds** | 0.4/0.6/0.85/200 m are unvalidated. | Merge correctness | Hand-label 200 candidate pairs from the first real run, measure precision/recall, adjust. Precision over recall — a missed duplicate is noise, a bad merge is a wrong prospect. |
| 4 | **DENUE coverage and freshness for our niches** | DENUE is a census snapshot updated on a slow cadence; unknown how stale, and its `sitio_internet` field is sparse. If most target companies have no website recorded, the audit stage has little to work on. | Feasibility of the whole approach | Spike in Phase 2: pull one niche in Leon, measure website-field fill rate. If it is under ~30%, domain resolution becomes a required component, not an optional one. |
| 5 | **Our industry taxonomy** | Which ~15 SCIAN buckets Verk actually sells into. Commercial question, not technical. | `scian_map.yaml`, targeting | Emilio defines the list. Until then, map on demand as niches are run. |
| 6 | **LFPDPPP posture for B2B prospecting** | Business data is largely out of scope, but sole proprietors blur the line and the outreach phase raises the stakes. | Phase 5+ | Legal review before any email is sent. Does not block v0.1 (no outreach). |
| 7 | **Re-audit cadence** | How often a website snapshot goes stale. Unknown without observing change rates. | v0.3 | Measure: re-audit the same 100 sites after 30 days, count material changes. |
| 8 | **Postgres hosting** | Local is correct for v0.1. Managed (Supabase/Neon/RDS) matters when runs get scheduled. | v0.3+ | Defer. Alembic makes the move mechanical. |
| 9 | **SPA false-negative rate** | We assume non-rendered HTML gives adequate signal. Untested on real Mexican SMB sites. | Headless browser decision | Measure in Phase 4: hand-check 30 audited sites against their `derived.*` signals. |
