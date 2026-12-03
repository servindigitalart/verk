# Prospect Engine — Roadmap

> Execution phases for `docs/01-prospect-engine-architecture.md`.
> Small, verifiable, each ending in something runnable.
> Status: **draft, pending approval** — 2026-09-22.

---

## Principles

1. **Every phase ends with a command that works.** No phase ships a layer nobody can run.
2. **Every phase has a check that fails if the phase is wrong.** Not "tests pass" — a specific
   assertion about this phase's behavior.
3. **Vertical over horizontal.** Phase 2 gets one niche through DENUE end to end rather than
   building a perfect discovery layer for sources that do not exist yet.
4. **Research is a phase, not an assumption.** Anything in *Open decisions* gets a timeboxed spike
   before the code that depends on it.
5. **Phases are 1–3 days.** A phase that cannot be described in one paragraph is two phases.

---

## Phase 0 — Repository and skeleton

**Goal:** `verk --help` runs against a live database.

- New repository: `verk-prospect-engine`. **Not** in this repo — see *Repository decision*.
- Python 3.12, `uv` for dependency management (fast, lockfile, single tool; `pip-tools`/Poetry are
  the fallback if `uv` causes friction).
- `docker-compose.yml`: Postgres 16, one service, one named volume, `pg_trgm` enabled in the init migration.
- SQLAlchemy 2.0 + Alembic, first migration creating all tables from the data model.
- `typer` CLI with all seven commands stubbed, each printing "not implemented".
- pytest + ruff. CI is a single GitHub Action: lint + test.
- `.env.example`, README with setup steps.

**Check:** `docker compose up -d && alembic upgrade head && verk stats` prints an empty funnel
without error.

**Size:** half a day.

---

## Phase 1 — Normalization core

**Goal:** the pure layer, fully tested, before any I/O exists to obscure its bugs.

- `normalize_name`, `normalize_phone`, `normalize_domain`, `normalize_url`, `normalize_city`, `map_scian`.
- `data/legal_suffixes.yaml`, `data/shared_hosts.yaml`, `data/scian_map.yaml` (seeded with ~5 niches).
- Full Tier 1 test suite from the architecture doc.

Done first and alone because every later stage depends on it, and a normalization bug found in
Phase 5 means re-deriving everything. It is also the one layer with zero external dependencies — it
can be finished and trusted.

**Check:** `pytest tests/test_normalize.py` — all cases from the architecture doc green, including
the three legacy Mexican phone prefix forms and the `.com.mx` domain cases.

**Size:** 1 day.

---

## Phase 2 — DENUE spike (research, timeboxed)

**Goal:** find out whether DENUE actually supports this before building on it.

**Not a coding phase.** A script and a written finding.

- Register for an INEGI DENUE API token; read and record the current terms of use and rate limits.
- Pull one niche in one city (e.g. dental clinics, Leon, Guanajuato) into a JSON file.
- Measure and write down:
  - total records returned, and whether pagination behaves as documented
  - fill rate of `sitio_internet` (website) — **the critical number**
  - fill rate of `telefono`
  - fill rate and distribution of `estrato` (employee band)
  - lat/lon presence and plausibility
  - how the SCIAN codes actually cluster for this niche
  - observed rate limits and error behavior
- Output: `docs/03-denue-findings.md`.

**This phase can invalidate the plan.** If website fill rate is under ~30%, domain resolution
becomes a required component of v0.1 rather than an optional one, and the roadmap changes here
rather than in Phase 6 when it would be expensive.

**Check:** the findings doc exists, with the website fill rate stated as a number, and a go/no-go on
the current architecture.

**Size:** half a day. Hard stop at one day.

**Depends on:** Open decision #4.

---

## Phase 3 — Discovery: DENUE → `discovery_raw`

**Goal:** `verk discover` fills a table, idempotently.

- `Source` protocol; `DenueSource` implementing it.
- Rate limiting in the base class (token bucket + semaphore), configured from `sources.yaml`.
- Retry with backoff on 429/5xx; abort loudly on 4xx-other.
- `discovery_raw` writes with `payload_hash` dedup.
- `pipeline_run` row with discover counters.

**Check:** run `verk discover` twice with identical arguments. Second run reports
`{"new": 0, "unchanged": N}` and adds zero rows. Fixture-based test for the DENUE client — no live
API calls in CI.

**Size:** 1 day.

---

## Phase 4 — Normalize: `discovery_raw` → `company`

**Goal:** real company rows, with provenance and a visible rejection pile.

- `DenueNormalizer`: payload → `Company`, using Phase 1's pure functions.
- Upsert by `(source, source_id)` via `company_link`.
- Rejection with reason codes; rejected rows persist.
- Normalize counters, including `rejected_reasons` and `unmapped_scian`.

**Check:** `verk normalize` twice → `{"created": 0, "updated": N}` the second time, and
`SELECT count(*) FROM company` is unchanged. Manually read 20 rows: names, phones, and cities look
right to a human. Read the rejection pile: nothing obviously good was thrown away.

**Size:** 1 day.

---

## Phase 5 — Deduplication

**Goal:** duplicates collapse, and every merge is explainable.

- `pg_trgm` GIN index on `name_normalized`; blocking query in SQL.
- Tiers 1–6 as pure functions over candidate pairs.
- Non-destructive merge (`canonical_id` + `status`), `company_canonical` view.
- Review queue for tiers 5–6: a table plus `verk dedupe --review` listing pairs with their match reason.
- **Calibration:** hand-label 200 candidate pairs from real Phase 4 data; measure precision and
  recall; adjust thresholds; record the final numbers and the labeled set in the repo.

The calibration is not optional polish. Shipping unvalidated thresholds means the merge decisions
are guesses, and bad merges surface much later as wrong prospects that are hard to trace back.

**Check:** Tier 1 dedup tests green. On the labeled set, auto-merge precision ≥ 0.95 — we accept
missed duplicates (noise) far more readily than false merges (wrong data). The shared-host blocklist
test (`wixsite.com`) must pass, or the first real run collapses hundreds of companies into one.

**Size:** 2 days (1 build, 1 calibrate).

**Depends on:** Open decision #3.

---

## Phase 6 — Website audit

**Goal:** `verk audit` fetches politely and stores snapshots.

- Async fetcher: `httpx`, 5 concurrent, 1 s per-host delay, 10 s timeout, 3 redirects, 512 KB cap.
- `robots.txt` check and cache, per run. No override flag exists.
- Honest User-Agent.
- Snapshots stored for failures too, with `error` set.
- `--stale-after` skip logic.
- Audit counters, broken down by outcome type.

**Check:** run against 50 real companies. `verk stats` shows a sane outcome distribution. Re-run
immediately → 0 fetches (staleness skip works). Point it at a domain with a restrictive
`robots.txt` → `robots_blocked`, no request made (verify in the access log or with a local server).

**Size:** 1.5 days.

---

## Phase 7 — Signal extraction

**Goal:** `website_snapshot` → `website_signal`, raw and derived, with no network I/O.

- `selectolax` parsers for the ~35 `raw.*` signals.
- `rules/website_rules.yaml` → ~8 `derived.*` signals.
- Re-derive command: drop and rebuild all `website_signal` rows from existing snapshots.
- Fixture HTML corpus: WordPress, Wix, Squarespace, Shopify, a hand-rolled 2011-era site, an SPA
  shell, and one malformed document.

**Check:** `pytest tests/test_website_signals.py` green on the corpus. Re-derive over the full
dataset completes in under 10 seconds with zero network calls — that number is the validation that
the raw/derived split is real and not just a schema shape.

**Size:** 1.5 days.

---

## Phase 8 — Scoring v1

**Goal:** `verk score` produces numbers and reasons.

- Four component functions, pure.
- `quality_gate` combination.
- `rules/scoring_v1.yaml` with every weight, threshold, and band.
- Reason codes with human labels.
- Versioned writes; score distribution counters.

**Check:** determinism test (same input → byte-identical output). Every emitted reason code resolves
to a defined rule. The gate test: a company with `business_quality = 20` and
`digital_opportunity = 95` scores below 50.

**Size:** 1.5 days.

---

## Phase 9 — Export, stats, and the first real run

**Goal:** the shortlist exists and a human reviews it.

- `verk export --min-score N --format csv` with exactly the brief's columns
  (Empresa, Industria, Ciudad, Website, Teléfono, Rating, Reviews, Website status, Tecnología,
  Problemas detectados, Oportunidades, Prospect score). Filtered against `suppression`.
- `verk stats`: funnel, score histogram, top error types, per-source health.
- **Full pipeline run on one real niche in Leon.**
- **Emilio reviews the top 25 by hand.**
- Build the golden dataset from that review: 30 labeled companies committed to the repo.

**Check — the one that decides whether v0.1 shipped:** ≥ 20 of the top 25 are prospects Emilio would
actually contact. Below that, weights get tuned as `v2` against the golden dataset and the review is
repeated. This is the phase where the system either works or gets fixed; nothing after it matters
until it passes.

**Size:** 1 day build, plus review time.

**Depends on:** Open decision #2.

---

## v0.1 complete

Total build: roughly **11–12 working days**, plus review and calibration time.

What exists: one source, one niche, one city, an explainable shortlist, and a pipeline where any
stage can be re-run safely.

---

## Beyond v0.1

Sized loosely — sequence matters more than estimates, and Phase 2's findings may reorder these.

### v0.2 — Ratings and the second source
Resolve Open decision #1 (ratings source). Implement it behind the same `Source` protocol. Exercise
cross-source dedup on real data for the first time. Re-tune scoring now that business quality has
its strongest inputs available. Add a static HTML report for shortlist review — reviewing 200
prospects in a CSV does not scale, and review is the core loop.

### v0.3 — Iteration and freshness
Re-audit cadence and change detection (a company that redesigned its site is a different prospect
than one that did not). Per-niche scoring profiles — a dental clinic and a law firm do not have the
same digital opportunity surface. Scheduled runs, and containerizing the app for a server.

### v0.4 — Twenty export
Map `company` + `company_score` + reasons to Twenty's schema. Idempotent upsert keyed on domain.
Built only after a Twenty instance is running and its real schema can be read, not against docs.

### v0.5 — Contacts
`contact` table populated. Contact discovery source(s), whatever passes legal review. Suppression
enforcement moves from designed to enforced. Email verification.

### v1.0 — Outreach
Listmonk, SES, sequencing, reply handling, unsubscribe wired to `suppression`. A separate system
that consumes this one's export. Requires Open decision #6 resolved.

---

## Repository decision

**New repository: `verk-prospect-engine`. Not this one.**

This repo is an Astro 6 / TypeScript static marketing site deployed to Netlify — 30 docs, no `src`
overlap, no shared tooling, no shared dependencies, no shared deployment target. The prospect engine
is a Python batch system with a database, a container, and a completely different lifecycle.

Sharing a repo would mean one `.gitignore` covering two ecosystems, CI running Node lint on Python
commits, and the site's deploy history interleaved with pipeline runs. The only argument for a
monorepo is shared code, and there is none — the boundary between them is a CSV file.

The two architecture docs are written **here**, because this is where Verk's decision record lives
and there is no other repo yet. They move to `verk-prospect-engine/docs/` in Phase 0, with a
one-line pointer left behind.

Note: `docs/01-brand-strategy.md` already exists, so the numbering now has two `01`s. Harmless while
these docs live here; resolved by the move in Phase 0.

---

## Risk register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| **DENUE website fill rate is too low to audit anything** | Medium | **Critical** — removes the core differentiator | Phase 2 measures it before any building. If low, add domain resolution to v0.1 scope. |
| Ratings unavailable at acceptable cost | Medium | High — business quality loses its best signal | Open decision #1, resolved before v0.2. Fallback: re-weight toward `estrato` + address completeness. |
| Scoring weights produce a shortlist we disagree with | **High** (expected on the first pass) | Medium — this is the tuning loop working, not failing | Golden dataset + versioned scores make iteration cheap. Budget for 2–3 rounds. |
| Dedup false merges corrupt the dataset quietly | Medium | High — bad prospects, hard to trace | Non-destructive merges (one-`UPDATE` undo), precision-first thresholds, Phase 5 calibration. |
| DENUE data is stale — closed businesses, old phones | **High** | Medium — wasted outreach | The website audit partly detects this (dead site + low reviews). Accept some decay; measure it during the Phase 9 review. |
| Scope creep into CRM/email before the core works | Medium | High — the classic failure mode for this kind of project | Non-goals are explicit in the architecture doc. Nothing downstream is built until Phase 9's check passes. |
| Non-rendered HTML misses signals on SPA sites | Medium | Low–Medium | `raw.is_spa_shell` flag; measure the false-negative rate in Phase 7; headless browser has a defined trigger. |
| Over-building infrastructure before there is load | Medium | Medium — slows everything for no gain | FastAPI, Redis, and workers each have a written trigger condition. None is met. Revisit only when one is. |
| Legal exposure from outreach to sole proprietors | Low (in v0.1) | High (at v1.0) | No outreach in v0.1. Open decision #6 before any email. Suppression designed from the start. |

---

## What would make us stop and rethink

Honest failure conditions, written down now while they are cheap to admit:

- **Phase 2** shows DENUE website fill rate under ~15% and domain resolution turns out to be
  unreliable → the digital-opportunity thesis has no data to stand on for this market.
- **Phase 9** review agrees with fewer than 10 of the top 25 after three rounds of weight tuning →
  the scoring model is not capturing what makes a good Verk prospect, and the next move is
  understanding that manually before automating it.
- Ratings turn out to be unobtainable at any acceptable cost **and** re-weighting without them
  produces a shortlist indistinguishable from random → business quality is not measurable from
  public data in this market.

Each of these is measured before the phase that would depend on it. The point of the roadmap's
ordering is that the cheapest phases test the riskiest assumptions.
