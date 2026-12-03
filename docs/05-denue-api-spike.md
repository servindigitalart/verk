# DENUE API Technical Spike

> Phase 3A from the Prospect Engine track. Verifies the live DENUE API contract before any
> Prospect Engine code is written. **No Prospect Engine code was written.**
>
> Does not modify `docs/01`–`docs/04`. Numbering note: `docs/05-site-architecture.md` already exists
> from the site track; this file shares the `05` prefix, the same harmless collision `docs/02`
> already records for `01`.
>
> Status: **complete** — 2026-09-28. 26 request attempts, 25 HTTP responses, all within ~5 minutes.

---

## 1. Objective

Turn DENUE from a researched static source (Phase 2, bulk CSV edition 05/2026) into a verified live
source contract, answering the ten questions left **UNVERIFIED** in `docs/04` §2 and 2D.6:
authentication, query shape, response schema, pagination, rate limits, error semantics,
repeatability, and whether the fields Phase 2 relied on — `raz_social`, `clee`, `correoelec`,
`www` — exist in the API.

Method: a single throwaway stdlib Python helper (outside the repo, in a session scratchpad) that
issues one GET, stores the verbatim body, and logs a redacted URL, status, latency and response
headers. Every live record was then joined by `id` against the Phase 2 static CSV
(`denue_inegi_11_.csv`, edition 05/2026) and compared field by field.

---

## 2. Credentials and environment

| Variable | Purpose |
|---|---|
| `INEGI_DENUE_TOKEN` | INEGI DENUE API token (36 characters). Read from the repo-root `.env`, which `.gitignore` excludes (`.gitignore:13`). |

- The token was never printed, logged, or written to any file. Every logged URL has it replaced with
  `<TOKEN>`; response bodies were scrubbed the same way before saving.
- Post-run check: the token string appears in **zero** files across the scratchpad, `docs/` and `src/`.
- `.env.example` was not modified — it belongs to the site, and the engine will live in its own repo
  (`docs/02` *Repository decision*).
- Local environment note: the python.org macOS build of Python 3.11 ships no system CA store; the
  first attempt failed TLS verification **locally** (`CERTIFICATE_VERIFY_FAILED`). Fixed by using the
  `certifi` bundle. Not an INEGI issue, but the engine's HTTP client must not depend on the host CA
  store being configured.

---

## 3. Endpoint/query used

Base: `https://www.inegi.org.mx/app/api/denue/v1/consulta/`. Token is the **last path segment**; no
headers, no query string.

### `BuscarAreaAct` — the discovery method

Official signature (verified live — 14 segments before the token):

```
BuscarAreaAct/{entidad}/{municipio}/{localidad}/{ageb}/{manzana}/{sector}/{subsector}/{rama}/{clase}/{nombre}/{registro_inicial}/{registro_final}/{id}/<TOKEN>
```

**Discrepancy with `docs/04` §2:** `docs/04` documents an extra `{subrama}` segment between `{rama}` and
`{clase}`. That URL returns **HTTP 404, empty body** (request #2). The official page has no
`{subrama}` parameter; removing it produced HTTP 200. The class filter accepts the 6-digit SCIAN code
directly. `0` means "all" for every filter.

### Queries executed

| Market | Method | Path (token omitted) | Purpose |
|---|---|---|---|
| logistics_b2b, León | `Cuantificar` | `Cuantificar/484129/11020/0` | Server-side count |
| logistics_b2b, León | `BuscarAreaAct` | `…/11/020/0/0/0/0/0/0/484129/0/{ini}/{fin}/0` | Main query; pages 1–5, 1–50, 51–100, 101–150, 151–200, 1–200 (×2), 1–1000 |
| medical_specialty, León | `Cuantificar` | `Cuantificar/622311,621113/11020/0` | Counts for two classes in one call |
| medical_specialty, León | `BuscarAreaAct` | `…/11/020/0/0/0/0/0/0/622311/0/1/50/0` | Private specialty hospitals — full class (14) |
| medical_specialty, León | `BuscarAreaAct` | `…/11/020/0/0/0/0/0/0/621113/0/1/10/0` | Specialist consultorios — first 10 of 1,163 (persona física behavior) |

Mapping from Phase 2 query terms: Guanajuato = `entidad 11`; León = `municipio 020` (`Cuantificar`
takes the concatenated area `11020`); SCIAN class = `clase`. SCIAN 484129 is the largest León
logistics class in `docs/04` §3 (121 records) — large enough to span pages, small enough to pull whole.

---

## 4. Authentication result

**PASS.** The token works as a trailing path segment on `Cuantificar` and `BuscarAreaAct`. No
session, cookie, or header auth is involved. Server: `Microsoft-IIS/10.0` / ASP.NET.

Invalid-token behavior was **not tested**, by instruction.

---

## 5. Live response schema

`BuscarAreaAct` returns a **JSON array of flat objects, 34 keys each, every value a string** (4,114 of
4,114 values in run A were strings, including coordinates and IDs). Key order is identical in every
record. Key casing is inconsistent (`Id`, `CLEE`, `Razon_social`, `tipo_corredor_industrial`,
`CLASE_ACTIVIDAD_ID`) — keys must be matched exactly, not case-normalized by assumption.

One live record, verbatim (public establishment, persona moral):

```json
{"CLEE":"11020484129000111001014497S2","Id":"1273320","Nombre":"AUTO EXPRESS TEPA",
 "Razon_social":"AUTO EXPRESS TEPA","Clase_actividad":"Otro autotransporte foráneo de carga general",
 "Estrato":"11 a 30 personas","Tipo_vialidad":"BOULEVARD","Calle":"HERMANOS ALDAMA",
 "Num_Exterior":"1906","Num_Interior":"","Colonia":"LAS MARGARITAS","CP":"37468",
 "Ubicacion":"LEÓN DE LOS ALDAMA<…94 spaces…>, León, GUANAJUATO","Telefono":"4777124369",
 "Correo_e":"LEO@ATOEXPRESTEPATITLSN.COM","Sitio_internet":"","Tipo":"Fijo",
 "Longitud":"-101.67946299","Latitud":"21.09401046","tipo_corredor_industrial":"",
 "nom_corredor_industrial":"","numero_local":"","AGEB":"1067","Manzana":"037",
 "CLASE_ACTIVIDAD_ID":"484129","EDIFICIO_PISO":"","SECTOR_ACTIVIDAD_ID":"48",
 "SUBSECTOR_ACTIVIDAD_ID":"484","RAMA_ACTIVIDAD_ID":"4841","SUBRAMA_ACTIVIDAD_ID":"48412",
 "EDIFICIO":"","Tipo_Asentamiento":"COLONIA","Fecha_Alta":"2010-07","AreaGeo":"110200001"}
```

### Field table

"Match" = value-for-value comparison against the static CSV, joined by `id`, over all 121 logistics +
14 + 10 medical records (145 records).

| Field | Present? | Example type/value | Equivalent to Phase 2 field? | Notes |
|---|---|---|---|---|
| establishment name | **Yes** — `Nombre` | str `"AUTO EXPRESS TEPA"` | `nom_estab` | 145/145 match |
| razón social | **Yes** — `Razon_social` | str, `""` when absent | `raz_social` | 145/145 match, **including blanks**. Same persona-física suppression as static |
| CLEE | **Yes** — `CLEE` | str, 28 chars `"11020484129000111001014497S2"` | `clee` | 145/145 match; 121/121 unique in logistics |
| source ID | **Yes** — `Id` | str of digits `"1273320"` | `id` | Identical ID space to the bulk file; 121/121 unique |
| email | **Yes** — `Correo_e` | str `"LEO@…COM"` or `""` | `correoelec` | 145/145 match. **Renamed** — not `correoelec` |
| website | **Yes** — `Sitio_internet` | str `"WWW.TRESGUERRAS.COM.MX"` or `""` | `www` | 145/145 match. Same uppercase, scheme-less format as static (`docs/04` §8) |
| SCIAN code | **Yes** — `CLASE_ACTIVIDAD_ID` | str `"484129"` | `codigo_act` | Plus `SECTOR_`/`SUBSECTOR_`/`RAMA_`/`SUBRAMA_ACTIVIDAD_ID`, which the bulk file lacks |
| SCIAN description | Yes — `Clase_actividad` | str | `nombre_act` | 121/121 match |
| phone | **Yes** — `Telefono` | str `"4777124369"` or `""` | `telefono` | 145/145 match |
| address | **Yes, split** — `Tipo_vialidad`, `Calle`, `Num_Exterior`, `Num_Interior`, `Colonia`, `Tipo_Asentamiento`, `EDIFICIO`, `EDIFICIO_PISO`, `numero_local` | str | `tipo_vial`, `nom_vial`, `numero_ext`, `numero_int`, `nomb_asent`, `tipo_asent`, `edificio`, `edificio_e`, `num_local` | All 121/121 match |
| postal code | **Yes** — `CP` | str `"37468"` | `cod_postal` | 145/145 match |
| municipality | **Embedded only** — inside `Ubicacion`; code inside `AreaGeo` | `"<localidad padded>, León, GUANAJUATO"` | `municipio`, `cve_mun` | No discrete municipality field. `AreaGeo` = `cve_ent`+`cve_mun`+`cve_loc` (121/121 verified) |
| state | **Embedded only** — inside `Ubicacion`; code = `AreaGeo[0:2]` | `"GUANAJUATO"` | `entidad`, `cve_ent` | No discrete state field. **Casing differs** from static: API `LEÓN DE LOS ALDAMA` / `GUANAJUATO`, static `León de los Aldama` / `Guanajuato` |
| employee band | **Yes** — `Estrato` | str label `"11 a 30 personas"` | `per_ocu` | 145/145 match. Text label, as `docs/04` §2 predicted — not the 1–7 code the `…Estr` method takes |
| latitude | **Yes** — `Latitud` | str, always 8 decimals `"21.09401046"` | `latitud` | Numerically equal 121/121; string-unequal in 13 cases (static trims trailing zeros) |
| longitude | **Yes** — `Longitud` | str, 8 decimals | `longitud` | Numerically equal 121/121; string-unequal in 22 cases (same reason) |
| registration date | Yes — `Fecha_Alta` | str `"YYYY-MM"` | `fecha_alta` | 121/121 match |
| unit type | Yes — `Tipo` | `"Fijo"` | `tipoUniEco` | 121/121 match |
| commercial centre / corridor | Yes — `tipo_corredor_industrial`, `nom_corredor_industrial` | `"CENTRO Y PLAZA COMERCIAL"`, `"ZONA INDUSTRIAL"` | `tipoCenCom`, `nom_CenCom` | **Misleading name**: values equal the static commercial-centre columns and include plazas, not only industrial corridors |
| AGEB / manzana | Yes — `AGEB`, `Manzana` | str | `ageb`, `manzana` | 121/121 match |
| cross streets | **NOT PRESENT IN LIVE API RESPONSE** | — | `tipo_v_e_1..3`, `nom_v_e_1..3` | Filled 121/121 in static for this class. Not load-bearing in `docs/01`/`docs/04` |
| `letra_ext`, `letra_int` | **NOT PRESENT IN LIVE API RESPONSE** | — | same | Filled 31 and 5 of 121 in static. Not load-bearing |
| locality name / code | Embedded only — in `Ubicacion` and `AreaGeo[5:9]` | — | `localidad`, `cve_loc` | Right-padded with spaces inside `Ubicacion` |

**All 42 bulk columns are accounted for.** The API carries 34 keys: 8 static columns are absent
outright (6 cross-street, 2 letter suffixes), 6 geographic columns are compressed into `Ubicacion` +
`AreaGeo`, and 4 SCIAN hierarchy IDs are added. **No field any Phase 2 finding depends on is missing.**

`Cuantificar` returns `[{"AE": "<activity>", "AG": "<area>", "Total": "<string int>"}]`, one object
per activity × area. Comma lists work (`622311,621113` → two objects).

---

## 6. Pagination behavior

| Question | Observed |
|---|---|
| Mechanism | Inclusive 1-based record range in the path: `{registro_inicial}/{registro_final}` |
| Page size | Caller-chosen; `fin − ini + 1`. 5, 10, 50, 200 and 1,000 all accepted |
| Maximum page size | **UNKNOWN above 121.** A `1/1000` range was accepted and returned all 121; no query returning more than 121 records was run, by design |
| Total count | **Not exposed** in `BuscarAreaAct` responses. Available separately from `Cuantificar` — which returned `121`, exactly the number of records retrieved |
| Termination | Short page (`101/150` → 21 records), then `151/200` → HTTP 200, `Content-Type: text/plain`, body `"No hay resultados. "` (a JSON string, trailing space included). Terminate on short page, or on non-array body |
| Repeats between pages | **None observed.** Pages 1–50, 51–100, 101–150: 121 records, 121 unique `Id`, 121 unique `CLEE`, set-equal to the single `1/200` pull |
| Page order deterministic? | **Mostly.** Results are sorted by `Nombre` ascending. Ties are **not** broken stably across different ranges — see below |

**Tie-ordering finding.** Two records share `Nombre = "PAQUETERIA TINY PACK"` (Ids `1180465`, `7942745`)
at positions 50–51. In the `1/200` pull the order was `7942745, 1180465`; in the paged pulls, page 1
ended with `1180465` and page 2 began with `7942745`. The set was still complete, but this shows the
server sorts on `Nombre` alone and resolves ties per query. **If a tie group straddles a page boundary,
a record can in principle appear on both pages and another on neither.** It did not happen here, but
the ordering guarantee needed to rule it out does not exist.

Confirming evidence for the sort key: the first 10 records of `621113` from the API are exactly the
first 10 by name from the static file's 1,163.

---

## 7. Rate limits and errors

### Rate limits

| | |
|---|---|
| **DOCUMENTED LIMIT** | None. INEGI's API page publishes no rate limit, quota, or page-size cap |
| **OBSERVED BEHAVIOR** | 5 identical back-to-back requests (about 1 req/s, the helper's process-start overhead): all HTTP 200, byte-identical bodies. No `Retry-After`, `X-RateLimit-*` or similar headers on any of the 25 responses. No `Cache-Control` header either |
| Latency | 303 ms – 3,252 ms. The slowest were the first 50-record pages (2.3–3.3 s); the same data in one 121-record pull took 1.1–2.4 s |
| 429 / 5xx | **Never observed.** Retry semantics for either remain **UNKNOWN** — not provoked, per the no-abuse rule |

### Errors

| Case | Request | HTTP | Content-Type | Body |
|---|---|---|---|---|
| Normal | `…/484129/0/1/5/0` | 200 | `application/json` | JSON array |
| Empty result (real class, zero records in León — `docs/04` §3 predicted 0) | `…/493190/0/1/50/0` | 200 | `text/plain` | `"No hay resultados. "` |
| Nonexistent SCIAN class `999999` | `…/999999/0/1/50/0` | 200 | `text/plain` | `"No hay resultados. "` — **indistinguishable from a genuinely empty result** |
| Past end of results | `…/484129/0/151/200/0` | 200 | `text/plain` | `"No hay resultados. "` |
| Reversed range (`50/1`) | `…/484129/0/50/1/0` | 200 | `text/plain` | `"No hay resultados. "` — no validation error |
| Malformed parameter (`entidad = XX`) | `BuscarAreaAct/XX/…` | 200 | `text/plain` | `""` (empty JSON string) |
| Wrong segment count (13 or 15 segments) | | 404 | none | empty |
| Unknown method | `BuscarNoExiste/…` | 404 | none | empty |
| `Cuantificar` with zero results | `Cuantificar/493190/11020/0` | 200 | `application/json` | `[{…,"Total":"0"}]` — a real zero, not the text sentinel |

The API **never returns a 4xx for a bad parameter value**. Errors in values surface as HTTP 200 with a
string body; errors in route shape surface as a bare 404. Neither carries an error message beyond the
`"No hay resultados."` sentinel.

---

## 8. Idempotency / repeatability

Run A and run B: the identical `1/200` query, 2 seconds apart (plus a third identical pull as `1/1000`).

| Compared | Result |
|---|---|
| Count | 121 / 121 / 121 |
| `Id` set and order | Identical |
| `CLEE` set | Identical |
| Fields | Identical |
| Ordering | Identical for the same range |
| Bytes | **A and B byte-identical** (122,361 bytes each); the `1/1000` pull parses to the same array |
| Per-record `sha256(json.dumps(record, sort_keys=True))` | Identical for all 121 |

Five further identical `1/5` requests (§7) were also byte-identical.

**Conclusion.** Under `docs/01`'s `UNIQUE (source, source_id, payload_hash)`, with `source_id = Id` and a
hash over the record object, a second ingestion of the same query would produce **zero new rows**.
Hashing must be per record, not per page: page composition changes with range (§6), but record content
does not.

This is repeatability **within one edition over a short window**. Behavior across an edition change
(annual per `docs/04` §2) is not tested — and because order is by name, any added or removed
establishment shifts every later offset between editions.

---

## 9. Phase 2 cross-check

| Phase 2 dependency | Live API | Discrepancy |
|---|---|---|
| `raz_social` — persona moral/física proxy (`docs/04` §7) | `Razon_social`; blank exactly where static is blank (145/145) | None. Fill in the live sample: logistics 484129 111/121 (91.7%); hospitals 622311 9/14; consultorios 621113 1/10 — same split `docs/04` reported |
| `clee` — stable ID and multi-location key | `CLEE`, value-identical, unique | None |
| `correoelec` — email coverage (`docs/04` §9) | `Correo_e`, value-identical; logistics 74/121 = static 74/121 | Name only |
| `www` — website fill rate, the decisive variable (`docs/04` §8) | `Sitio_internet`, value-identical; logistics 63/121 = static 63/121 | Name only |
| `per_ocu` — tier proxy | `Estrato`, same text labels | None |
| Record population | `Cuantificar` = 121 and 14 = static counts for 484129 and 622311 in León; `Id` sets equal | None |
| SCIAN codes and descriptions | `CLASE_ACTIVIDAD_ID`, `Clase_actividad` match | None |
| Geography (lat/lon, CP, colonia) | All present and equal | Coordinates string-format only; locality/state case differs inside `Ubicacion` |
| `BuscarAreaAct` URL pattern (`docs/04` §2) | Has no `{subrama}` segment | **`docs/04` §2 is wrong**; its pattern returns 404 |
| "API may return fewer fields than 42" (`docs/04` §2) | 34 fields; the 8 absent are not load-bearing | Confirmed, harmless |

**The API serves the same edition as the Phase 2 bulk file, record for record, in both markets
tested.** Every quantitative Phase 2 finding that rested on these fields stands. Nothing here reopens
market research.

Scope of the claim: 145 records, 3 SCIAN classes, 1 municipality. The API and ZIP matched on every
record compared, but a sample this size cannot prove they agree everywhere.

---

## 10. API limitations discovered

1. **No total count in search responses.** Needs a separate `Cuantificar` call.
2. **Unstable tie order.** Sorted by `Nombre` only; equal names can reorder between ranges (§6).
3. **Errors are 200s.** Empty, invalid class, reversed range and past-end all return
   `"No hay resultados. "`; a malformed value returns `""`. **An invalid SCIAN code cannot be told
   apart from a genuinely empty class** from the response alone.
4. **Response body type varies:** JSON array on success, JSON string otherwise; `Content-Type` switches
   to `text/plain` in the second case.
5. **Everything is a string**, including coordinates, IDs, counts.
6. **No discrete municipality/state fields**; they sit in a space-padded `Ubicacion` string, with codes
   recoverable from `AreaGeo`.
7. **Misleading field name**: `tipo_corredor_industrial` carries commercial-centre data too.
8. **No cross-street fields**, unlike the bulk file.
9. **No rate-limit signalling** of any kind; 429/5xx behavior unknown.
10. **Maximum page size unknown** above 121.
11. Local: the Python client needs an explicit CA bundle on this machine.

Not tested, out of scope: `BuscarAreaActEstr` (numeric estrato filter), `Buscar`, `Ficha`, `Nombre`,
`BuscarEntidad`, invalid token.

---

## 11. Implications for docs/01 architecture

Only what the experiment supports. `docs/01` is not rewritten here.

1. **`DiscoveryResult.source_id` = `Id`.** Unique, stable across repeated calls, same ID space as the
   bulk file. `CLEE` is equally available for multi-location linking.
2. **`UNIQUE (source, source_id, payload_hash)` works as designed**, provided the hash is per record
   (§8). The `{"new": 0}` check in `docs/02` Phase 3 is achievable against the live API.
3. **The four minimum `DiscoveryResult` fields map directly:** `raw_name` ← `Nombre`,
   `raw_phone` ← `Telefono`, `raw_website` ← `Sitio_internet`, `raw_address` ← the split address fields.
   Store `payload` whole, as `docs/01` already requires. That also keeps `Razon_social`, `CLEE` and
   `Estrato` for the normalizer.
4. **The "unexpected shape" row in `docs/01`'s error-handling table becomes the normal empty case.** The
   client must treat a non-array body as "zero results", not as an error to store and fail on later.
   Distinguish `"No hay resultados. "` from `""` (malformed request, which is a bug on our side).
5. **"Abort loudly on 4xx-other" (`docs/02` Phase 3) will fire only on 404 route errors.** Bad values
   never produce a 4xx, so query validation (valid SCIAN class, valid municipality code) has to happen
   before the call. `Cuantificar` is a cheap pre-check: a nonzero `Total` confirms the query means
   something.
6. **Pagination should be guarded by the count**: `Cuantificar` first, then either one range
   `1..Total` or pages whose union is checked against `Total` and against `Id` uniqueness. That guard
   catches the tie-boundary case (§6) instead of silently dropping a record.
7. **Retry/backoff for 429/5xx stays as designed, but it is written against unobserved behavior.** The
   base-class rate limiter is the only protection; the server signals nothing.
8. **Normalization must parse strings**: coordinates, `Estrato` labels, and municipality/state from
   `Ubicacion` or `AreaGeo`.

---

## 12. Phase 3 readiness

| Prerequisite | Status | Basis |
|---|---|---|
| authentication | **PASS** | Token accepted on every well-formed request |
| query | **PASS** | `BuscarAreaAct` by state + municipality + SCIAN class verified; count matches static |
| pagination | **PASS** | Range mechanism, termination and no-repeat verified over 3 pages. Conditions: tie ordering unstable (§6); max page size UNKNOWN above 121 |
| raw persistence | **PASS** | Responses are flat JSON with string values, storable verbatim, byte-identical across runs. Verified as behavior only — no `discovery_raw` table exists yet |
| schema | **PASS** | 34 fields documented; all 42 bulk columns accounted for |
| raz_social | **PASS** | `Razon_social`, 145/145 identical to static including blanks |
| clee | **PASS** | `CLEE`, 145/145 identical, unique |
| correoelec | **PASS** | Present as `Correo_e`, 145/145 identical |
| website | **PASS** | Present as `Sitio_internet`, 145/145 identical |
| error handling | **PASS** for empty/invalid/malformed/route errors; **UNKNOWN** for 429/5xx | 429/5xx never observed and not provoked |
| idempotency | **PASS** | Identical query → byte-identical response; per-record hashes identical |

**The live-API blocker recorded since `docs/04` §13 is cleared.** The one remaining UNKNOWN (429/5xx
semantics) is covered by `docs/01`'s retry design and cannot be tested safely.

---

## 13. Exact next implementation step

**`docs/02` Phase 0: create `verk-prospect-engine` with its skeleton.** Nothing in this spike changes
Phase 0's content. It carries two things forward into it:

- `INEGI_DENUE_TOKEN` as the one DENUE entry in that repo's `.env.example`.
- The response shapes in §5 and §7 (a success array, the `"No hay resultados. "` sentinel, the `""`
  malformed body, a `Cuantificar` object) as the fixtures `docs/02` Phase 3 needs for its "no live API
  calls in CI" test. Captured here; re-record them in the new repo instead of copying raw business data
  across.

Phases 1 and 3 follow as `docs/02` orders them. Folding §11 into `docs/01` and correcting the
`BuscarAreaAct` pattern in `docs/04` §2 wait for the Phase 0 docs move, when those files change anyway.

---

## Appendix — request log

All times 2026-09-28, local. Token redacted from every path.

| # | Label | Path | HTTP | ms | Result |
|---|---|---|---|---|---|
| 1 | log_p1_5 | `BuscarAreaAct/11/020/0/0/0/0/0/0/0/484129/0/1/5/0` | — | 1666 | Local TLS failure (no CA bundle); no HTTP response |
| 2 | log_p1_5 | same (15 segments, `docs/04` pattern) | 404 | 321 | Empty body |
| 3 | log_p1_5 | `BuscarAreaAct/11/020/0/0/0/0/0/0/484129/0/1/5/0` | 200 | 1447 | 5 records |
| 4 | log_count | `Cuantificar/484129/11020/0` | 200 | 609 | Total 121 |
| 5 | log_p1_50 | `…/484129/0/1/50/0` | 200 | 3252 | 50 |
| 6 | log_p51_100 | `…/484129/0/51/100/0` | 200 | 2277 | 50 |
| 7 | log_p101_150 | `…/484129/0/101/150/0` | 200 | 878 | 21 |
| 8 | log_p151_200 | `…/484129/0/151/200/0` | 200 | 887 | `"No hay resultados. "` |
| 9 | log_runA_1_200 | `…/484129/0/1/200/0` | 200 | 1064 | 121 |
| 10 | log_runB_1_200 | `…/484129/0/1/200/0` | 200 | 2350 | 121, byte-identical to #9 |
| 11 | log_1_1000 | `…/484129/0/1/1000/0` | 200 | 1482 | 121 |
| 12 | med_count | `Cuantificar/622311,621113/11020/0` | 200 | 1157 | 14; 1,163 |
| 13 | med622311_1_50 | `…/622311/0/1/50/0` | 200 | 962 | 14 |
| 14 | med621113_1_10 | `…/621113/0/1/10/0` | 200 | 608 | 10 |
| 15–19 | rapid1–5 | `…/484129/0/1/5/0` ×5 | 200 | 785–1289 | 5 each, byte-identical |
| 20 | err_empty_493190 | `…/493190/0/1/50/0` | 200 | 1006 | `"No hay resultados. "` |
| 21 | err_class_999999 | `…/999999/0/1/50/0` | 200 | 681 | `"No hay resultados. "` |
| 22 | err_state_XX | `BuscarAreaAct/XX/020/…/484129/0/1/5/0` | 200 | 303 | `""` |
| 23 | err_range_reversed | `…/484129/0/50/1/0` | 200 | 911 | `"No hay resultados. "` |
| 24 | err_missing_segment | 13 segments | 404 | 1295 | Empty body |
| 25 | err_unknown_method | `BuscarNoExiste/11/020/0/1/5` | 404 | 1678 | Empty body |
| 26 | err_count_empty | `Cuantificar/493190/11020/0` | 200 | 2331 | Total 0 |
