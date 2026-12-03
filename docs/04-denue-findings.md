# DENUE Findings

> Phase 2 feasibility spike from `docs/02-prospect-engine-roadmap.md`.
> Research output only. **No Prospect Engine code was written.**
>
> Does not modify `docs/01`, `docs/02` or `docs/03`.
> Status: **complete** — 2026-09-23.

---

## Method note, stated up front

**A DENUE API token was not available.** The API requires registration with an email address, which
is an account creation on Verk's behalf and was not done without authorization.

The measurements below therefore come from **INEGI's official DENUE bulk open-data distribution**,
not from the REST API:

- `https://www.inegi.org.mx/contenidos/masiva/denue/denue_11_csv.zip` (Guanajuato)
- `https://www.inegi.org.mx/contenidos/masiva/denue/denue_22_csv.zip` (Querétaro)
- Edition **DENUE 05/2026**, identifier `MEX-INEGI.EEC2.05-DENUE-2026`, modified **2026-05-20**.

This is the same directory the API serves, published under INEGI's Términos de Libre Uso. For the
questions this spike asks — fill rates, SCIAN behavior, name separability, tier observability — bulk
data is **stronger evidence than the API** would have produced: it is the complete population for
both states rather than a paginated sample, with no rate limiting and no query-shape bias.

**What this method cannot answer**, and which therefore remains **UNVERIFIED** below: live API
pagination behavior, actual rate limits, error/retry semantics, and whether the API's field set
matches the bulk file's. Those require a token. Recorded as a Phase 3 precondition in §13.

All percentages below are computed from 405,309 establishment records. Every number is reproducible
from the two ZIPs above.

---

## 1. Executive Summary

### Is DENUE viable for Verk discovery?

**Yes for `logistics_b2b`. No for `medical_specialty` as `docs/03` currently defines it.**

The difference is not marginal. It is roughly an order of magnitude on every axis that matters, and
it runs **opposite to what the commercial research recommended** as the pilot.

The single clearest way to state it — the discovery funnel in **León alone**:

| | medical_specialty | logistics_b2b |
|---|---|---|
| SCIAN pool | **2,307** | **185** |
| …with a website in DENUE | 247 (**10.7%**) | 90 (**48.6%**) |
| …unique own domains (directories removed) | 108 | 75 |
| …estimated reachable (measured probe rate) | **≈55** | **≈55** |
| **Of those, matching `docs/03`'s target submarkets** | **≈4** | **75 (all of them)** |

Read the last two rows together. **Both markets yield about 55 auditable websites in León.** But
logistics produces them from a pool 12× smaller in which *every record is on-target*, while medical
produces them from a pool of 2,307 of which only ~62 are the fertility / cosmetic / aesthetic
businesses `docs/03` actually targets — and only ~4 of those have a reachable website of their own.

**Four prospects is not a pilot.**

### What is known

Established by direct measurement, high confidence:

1. **Every SCIAN code in `docs/03` §5 exists in the live directory with the exact official
   description documented.** The mapping is sound. `docs/03` Q5 is answered.
2. **DENUE uses SCIAN 2018**, not 2023/2026 — stated in INEGI's own data dictionary. The codes are
   unchanged between versions for our markets, so nothing in `docs/03` breaks.
3. **Website fill rate is the decisive variable, and it splits the two markets hard**: 10.7% medical
   vs 48.6% logistics in León. `docs/02` set ~30% as the threshold below which domain resolution
   becomes mandatory, and ~15% as a stop-and-rethink line. Medical is below both.
4. **Email is exposed** — `correoelec`, at establishment level, 44.7% filled for medical in León and
   65.4% for logistics. Higher than expected and higher than phone in logistics.
5. **Geographic data is perfect**: 100% coordinates, 100% postal code, 100% colonia across all
   405,309 records. No gaps, no exceptions.
6. **Tier is partly observable after all** — via two fields `docs/03` did not anticipate. See §7.
   `raz_social` presence separates persona moral from persona física at 89.8% vs 5.0% between the two
   markets. This is the strongest tier proxy found, and it is free.
7. **Establishment names are highly descriptive and deterministically parseable** — 85.5% of medical
   names contain an explicit clinical descriptor. Name-based submarket separation *works
   mechanically*. It fails for medical only because the target submarkets are nearly absent from the
   Bajío, not because the names are unusable.

### What remains uncertain

- All live-API behavior (§2) — pagination, rate limits, errors. Needs a token.
- Whether the medical result is a **Bajío** result or a **market** result. Fertility and cosmetic
  surgery concentrate in CDMX, Monterrey, Guadalajara and border cities per `docs/03` §6. This spike
  measured only León and Querétaro, as instructed. The finding is "medical is not viable *here*",
  which is not the same claim as "medical is not viable."
- Reachability rates rest on samples of 45 domains per market (§8), not full population probes.
- Whether DENUE's ~4-month-old annual snapshot is fresh enough. Measurable only over time (§13).

### Pilot selection

**Not made here.** The evidence points hard in one direction for the Bajío specifically, and §12
states it as a feasibility matrix rather than a recommendation. The one genuinely unavoidable
conclusion — stated because the instruction permits it when evidence forces it — is narrower:

> **`medical_specialty` cannot be run as a DENUE-first pilot in León or Querétaro at the submarket
> definition in `docs/03`.** Four to nine reachable target websites across both cities is not a
> dataset. This is a measurement, not a judgment.

Everything beyond that — including whether to run logistics, change geography, or add a second
source — is a commercial decision that §11 and §12 supply evidence for and deliberately stop short of.

---

## 2. API Documentation

Sourced from INEGI's official API page. Marked **UNVERIFIED** where not empirically tested, because
no token was available.

### Endpoint and version

Base URL — **official documentation**:

```
https://www.inegi.org.mx/app/api/denue/v1/consulta/
```

Version **v1**. Methods documented by INEGI:

| Method | URL pattern | Relevance to Verk |
|---|---|---|
| `Buscar` | `/Buscar/{condición}/{lat},{lon}/{metros}/{token}` | Radius search, max 5,000 m. Too narrow for municipal sweeps |
| `Ficha` | `/Ficha/{id}/{token}` | Single establishment by ID |
| `Nombre` | `/Nombre/{nombre}/{entidad}/{registro_inicial}/{registro_final}/{token}` | Name search with state filter |
| `BuscarEntidad` | `/BuscarEntidad/{condición}/{entidad}/{reg_inicial}/{reg_final}/{token}` | State-scoped keyword search |
| **`BuscarAreaAct`** | `/BuscarAreaAct/{entidad}/{municipio}/{localidad}/{AGEB}/{manzana}/{sector}/{subsector}/{rama}/{subrama}/{clase}/{nombre}/{reg_inicial}/{reg_final}/{id}/{token}` | **The method Verk needs** — filters by municipality *and* SCIAN class |
| `BuscarAreaActEstr` | as above plus `{estrato}` (1–7) | **Adds estrato filtering at query time** — directly useful for tier pre-filtering (§7) |
| `Cuantificar` | `/Cuantificar/{actividad}/{área}/{estrato}/{token}` | Returns counts only. Cheap way to size a query before pulling it |

`BuscarAreaActEstr` is the most valuable method for Verk: it combines the geography filter, the SCIAN
class filter and the estrato filter that §7 shows is the primary tier proxy — all server-side.

### Authentication

A token is required on every request, passed as the final URL path segment. Obtained by registering
as an API developer with INEGI; the token is emailed to the registered address.
Registration/verification endpoint: `https://www.inegi.org.mx/app/api/denue/v1/tokenVerify.aspx`

**Not obtained.** Requires creating an account tied to a Verk email address — an outward-facing
action left for the user to authorize. See §13.

### Rate limits

**No rate limits are published in INEGI's API documentation.** **UNVERIFIED** — absence of a
published limit is not evidence of no limit. `docs/01`'s design already places rate limiting in the
`Source` base class rather than per-source, so a conservative default (documented there) applies
regardless of what INEGI enforces.

### Pagination

Documented via `{registro_inicial}` / `{registro_final}` path parameters on `Nombre`,
`BuscarEntidad`, `BuscarAreaAct` and `BuscarAreaActEstr`. **UNVERIFIED**: maximum page size, behavior
past the end of the result set, whether ordering is stable across pages — all of which matter for
idempotent discovery and none of which can be tested without a token.

### Fields returned

INEGI's API documentation lists 19–34 fields depending on method. The **bulk distribution's data
dictionary** (`denue_diccionario_de_datos.csv`, dated 20/05/2026) defines **42 columns**, verified
directly against the files:

`id` · `clee` · `nom_estab` · `raz_social` · `codigo_act` · `nombre_act` · `per_ocu` · `tipo_vial` ·
`nom_vial` · `tipo_v_e_1..3` · `nom_v_e_1..3` · `numero_ext` · `letra_ext` · `edificio` ·
`edificio_e` · `numero_int` · `letra_int` · `tipo_asent` · `nomb_asent` · `tipoCenCom` ·
`nom_CenCom` · `num_local` · `cod_postal` · `cve_ent` · `entidad` · `cve_mun` · `municipio` ·
`cve_loc` · `localidad` · `ageb` · `manzana` · `telefono` · `correoelec` · `www` · `tipoUniEco` ·
`latitud` · `longitud` · `fecha_alta`

**UNVERIFIED:** whether the API returns all 42. The bulk file is the safer assumption for field
availability; the API may return fewer.

### Four field definitions that materially affect the design

Quoted/summarized from INEGI's official data dictionary:

**`codigo_act`** — *"de acuerdo con el Sistema de Clasificación Industrial para América del Norte,
versión 2018."* **The live directory is SCIAN 2018**, not 2023 or 2026. `docs/03` §5 was verified
against a 2023/2026 structure browser; §3 below confirms every code and description still matches.

**`per_ocu`** — the `estrato`. Delivered as a **text label**, not the numeric 1–7 code:
`0 a 5 personas` · `6 a 10 personas` · `11 a 30 personas` · `31 a 50 personas` · `51 a 100 personas` ·
`101 a 250 personas` · `251 y más personas`. Defined as total occupied personnel including
third-party staff working ≥⅓ of the workday. Normalization must parse the label, not an integer.

**`raz_social`** — *"Cuando la unidad económica pertenece a una persona física, el dato no se incluye
para proteger la confidencialidad de la información."* **This is the finding of §7.** Absence of
`raz_social` is not missing data — it is a *signal* that the unit is a persona física. It separates
incorporated companies from individual practitioners for free, at 100% coverage.

**`clee`** — *"llave única de identificación estadística … cuya función es identificarlos
unívocamente y vincular a los establecimientos de una misma empresa."* A stable unique ID **and** a
multi-location linking key. Directly serves `docs/01`'s `source_id` and `docs/03`'s
`multiple_locations` signal.

### Update cadence

Metadata declares `AccrualPeriodicity: ANUAL`. Edition 05/2026, modified 2026-05-20 — **~4 months
old** as of this document. Not a live directory. §5 shows `fecha_alta` values as old as `2010-07`
still present in the current edition.

---

## 3. SCIAN Feasibility

Every code from `docs/03` §5 was looked up in the live directory. **Status column is copied verbatim
from `docs/03` — not reinterpreted.** Records are actual counts from DENUE 05/2026.

### medical_specialty

| Market | SCIAN | Status (from docs/03) | Records León | Records Qro. mun. | Notes |
|---|---|---|---|---|---|
| medical_specialty | 621113 | **PROBABLE** | 1,163 | 971 | Description matches exactly: *Consultorios de medicina especializada del sector privado*. Over-inclusion confirmed in §4 — covers all specialties |
| medical_specialty | 621211 | **PROBABLE** | 1,103 | 1,003 | *Consultorios dentales del sector privado*. Matches |
| medical_specialty | 622311 | **PROBABLE** | 14 | 13 | *Hospitales del sector privado de otras especialidades médicas*. **Volume is tiny** |
| medical_specialty | 622111 | **NEEDS VALIDATION** | 27 | 31 | *Hospitales generales del sector privado*. §7 shows these behave as a completely different population from consultorios |
| *(reference)* | 621111 | **EXCLUDED in docs/03** | 479 | 347 | *Consultorios de medicina general del sector privado*. Counted only to size the exclusion |

**Medical pool, León + Querétaro municipio: 4,325 records.**

### logistics_b2b

| Market | SCIAN | Status (from docs/03) | Records León | Records Qro. mun. | Notes |
|---|---|---|---|---|---|
| logistics_b2b | 484129 | **CONFIRMED** | 121 | 76 | *Otro autotransporte foráneo de carga general*. Largest logistics class in both cities |
| logistics_b2b | 488519 | **PROBABLE** | 32 | 113 | *Otros servicios de intermediación para el transporte de carga*. **Heavily Querétaro-weighted** — 3.5× León |
| logistics_b2b | 488511 | **CONFIRMED** | 5 | 32 | *Servicios de agencias aduanales*. **6× more in Querétaro than León.** Geographically meaningful |
| logistics_b2b | 484239 | **CONFIRMED** | 8 | 23 | *Otro autotransporte foráneo de carga especializado* |
| logistics_b2b | 493119 | **CONFIRMED** | 6 | 10 | *Otros servicios de almacenamiento general sin instalaciones especializadas* |
| logistics_b2b | 484232 | **PROBABLE** | 2 | 10 | *Autotransporte foráneo de materiales y residuos peligrosos* |
| logistics_b2b | 484233 | **CONFIRMED** | 5 | 6 | *Autotransporte foráneo con refrigeración* |
| logistics_b2b | 493111 | **CONFIRMED** | 3 | 2 | *Almacenes generales de depósito* |
| logistics_b2b | 493120 | **CONFIRMED** | 2 | 2 | *Almacenamiento con refrigeración* |
| logistics_b2b | 484121 | **PROBABLE** | 1 | 1 | *Autotransporte foráneo de productos agrícolas sin refrigeración*. Negligible |
| logistics_b2b | 493190 | **PROBABLE** | 0 | 0 | *Otros servicios de almacenamiento con instalaciones especializadas*. **Zero records in both cities** |

**Logistics pool, León + Querétaro municipio: 460 records.**

### Mapping verdict

**All 15 codes exist in SCIAN 2018 with descriptions matching `docs/03` §5 character for character.**
No code was missing, renamed, or repurposed. `docs/03`'s external verification holds against the live
directory, and its open question Q5 ("verify against the official catalog and confirm the API's SCIAN
version") is **answered**: SCIAN 2018, all codes valid.

Two volume observations that `docs/03` §5.6 could not have known:

- `docs/03` rated logistics the cleaner SCIAN mapping (6 CONFIRMED vs 0). **That is confirmed** — and
  §4/§5 show it translates into far better data quality, not just tidier taxonomy.
- **But the logistics pool is 9× smaller in absolute terms.** `docs/03` §5.6's cleanliness advantage
  came with a volume cost that was invisible until measured. Both facts matter.

---

## 4. Medical Specialty Test

**Population:** SCIAN 621113, 621211, 622311, 622111 in León (2,307) and Querétaro municipio (2,018).
**Total 4,325 records.**

### Field fill rates

| Field | León (n=2,307) | Qro. mun. (n=2,018) | Guanajuato state (n=6,466) |
|---|---|---|---|
| `www` (website) | **10.7%** | 14.3% | 5.1% |
| `telefono` | 54.0% | 64.0% | 48.2% |
| `correoelec` | 44.7% | 62.0% | 28.1% |
| `latitud`/`longitud` | **100%** | **100%** | **100%** |
| `cod_postal` | **100%** | **100%** | **100%** |
| `nomb_asent` (colonia) | **100%** | **100%** | **100%** |
| `raz_social` | **4.4%** | 5.7% | 4.1% |
| `per_ocu` ≥ 11 personas | **3.8%** | 2.6% | 2.6% |

### Per-SCIAN breakdown (León + Qro. mun.)

| SCIAN | n | Website | Phone | Email | `raz_social` | ≥11 personas |
|---|---|---|---|---|---|---|
| 621113 | 2,134 | 17.1% | 56.7% | 60.9% | 2.3% | 2.6% |
| 621211 | 2,106 | **6.2%** | 61.3% | 43.8% | 4.8% | 1.3% |
| 622311 | 27 | 40.7% | 48.1% | 66.7% | 66.7% | 59.3% |
| 622111 | 58 | **48.3%** | 34.5% | 72.4% | **79.3%** | **72.4%** |

**This table contains the most important structural finding about medical.** The four codes are not
one market. They are two:

- **Consultorios (621113 + 621211, n=4,240):** 11.7% website, 3.6% `raz_social`, 1.9% ≥11 personas.
  These are individual practitioners operating as personas físicas.
- **Hospitals (622111 + 622311, n=85):** 45.9% website, 75.3% `raz_social`, 68.2% ≥11 personas.
  These are incorporated institutions — and they behave statistically like the logistics market, not
  like the consultorios they are grouped with.

The hospital subset has good data. It has 85 records across two cities.

### Establishment names — the separability test

`docs/03` Q3 asks whether names can separate submarkets SCIAN cannot. Tested deterministically with
accent-normalized keyword matching. **No LLM was used**, per instruction.

**Names are highly descriptive.** A random sample of 621113 records:

```
CONSULTORIO DE PEDIATRIA                        CONSULTORIO DE OTORRINOLARINGOLOGIA
CONSULTORIO DE GINECOLOGIA                      CONSULTORIO DE ENDOSCOPIA GASTROINTESTINAL
CONSULTORIO MEDICO DE ESPECIALIDAD NEFROLOGIA   CONSULTORIO MEDICO CIRUGIA PLASTICA
CONSULTORIO MEDICO PROCTOLOGIA                  CONSULTORIO DE ANGIOLOGIA Y CIRUGIA VASCULAR
CONSULTORIO DE INFECTOLOGIA PEDIATRICA          CONSULTORIO MEDICO DE MEDICINA ESTETICA
```

The specialty is spelled out in the name in the large majority of cases. **85.5%** of medical names
contain an explicit clinical descriptor; 0% are a verbatim copy of `nombre_act`; only 0.9% are bare
practitioner names (`DR …`).

**So the mechanism works. The population does not.**

| Target submarket | Keywords | Matches | % of 4,325 |
|---|---|---|---|
| Fertility | FERTILIDAD, REPRODUCCION, IN VITRO, INSEMINAC, FIV | **2** | **0.05%** |
| Cosmetic / aesthetic / bariatric | ESTETIC, PLASTIC, COSMETIC, BARIATRIC, LIPO | 74 | 1.71% |
| Dermatology | DERMATOL, DERMA | 61 | 1.41% |
| Aesthetic dentistry | ORTODON, ESTETICA DENTAL, SONRISA, IMPLANTOLOG | 96 | 2.22% |
| **Any target keyword** | | **221** | **5.11%** |

**Two fertility establishments in León and Querétaro combined.** `docs/03` built `fertility_clinic`
as a submarket on the research's framing; in the Bajío it does not exist as a discoverable population.

### The funnel that decides it

Applying `docs/03`'s target submarket definition and then requiring an auditable website:

| Stage | León | Qro. mun. | Both |
|---|---|---|---|
| SCIAN pool | 2,307 | 2,018 | 4,325 |
| Name matches target submarkets | 62 | 70 | 132 |
| …with a website | 12 | 13 | 25 |
| …own domain (not a directory) | 7 | 11 | 18 |
| …estimated reachable (§8 probe rate 51%) | **≈4** | **≈6** | **≈9** |

For contrast, ignoring submarkets and taking the whole medical SCIAN pool: 247 websites → 108 own
domains → **≈55 reachable in León**. Usable volume exists, but it is cardiologists, pediatricians and
general dentists — **not the market `docs/03` defines**.

### Duplicates and false positives

**Duplicate pattern — a serious warning for `docs/01`'s dedup design:**

| Name | Occurrences |
|---|---|
| `CONSULTORIO DENTAL` | **317** |
| `CONSULTORIO DENTAL SIN NOMBRE` | **171** |
| `CONSULTORIO DE GINECOLOGIA` | 33 |
| `DENTISTA` | 33 |
| `CONSULTORIO DE GINECOLOGIA Y OBSTETRICIA` | 30 |

1,894 of 4,325 medical records share a `nom_estab` with at least one other record. These are **not
duplicates** — they are distinct practices with generic names. `docs/01`'s dedup tier 4
("name similarity > 0.85 AND within 200 m") would merge hundreds of unrelated consultorios sharing a
medical plaza. Flagged to §11 Q10.

**Obvious false positives** (in scope by SCIAN, out of scope commercially): the 621113 pool is
dominated by pediatrics, gynecology, cardiology, traumatology, internal medicine, oncology — none of
which are `docs/03` targets. Over-inclusion is roughly **95%** relative to the target submarkets.

**Obvious false negatives:** `CONSULTORIO MEDICO SIN NOMBRE` and similar placeholders cannot be
classified by name at all. A fertility clinic named after its founder would be missed by keyword
matching entirely — which is a real limitation of the deterministic approach, though with only 2
fertility records found, it cannot account for the gap.

---

## 5. Logistics Test

**Population:** the 11 SCIAN codes from `docs/03` §5.2 in León (185) and Querétaro municipio (275).
**Total 460 records.**

### Field fill rates

| Field | León (n=185) | Qro. mun. (n=275) | GTO state (n=470) | QRO state (n=481) |
|---|---|---|---|---|
| `www` | **48.6%** | **52.4%** | 37.9% | 44.1% |
| `telefono` | 32.4% | 32.7% | 27.9% | 35.1% |
| `correoelec` | **65.4%** | **67.6%** | 57.7% | 67.4% |
| `latitud`/`longitud` | 100% | 100% | 100% | 100% |
| `cod_postal` | 99.5% | 100% | 99.1% | 100% |
| `raz_social` | **91.9%** | **88.4%** | 87.0% | 82.5% |
| `per_ocu` ≥ 11 personas | **60.5%** | **50.9%** | 57.4% | 51.8% |

**Email exceeds phone by roughly 2:1 in this market.** Unexpected, and directly relevant to the
eventual outreach channel.

### Per-SCIAN breakdown (León + Qro. mun.)

| SCIAN | n | Website | Email | `raz_social` | ≥11 personas |
|---|---|---|---|---|---|
| 488511 (agencias aduanales) | 37 | **64.9%** | 81.1% | **100%** | 43.2% |
| 488519 (intermediación) | 145 | 59.3% | 66.9% | 95.9% | 46.9% |
| 493111 (almacenes generales) | 5 | 60.0% | 40.0% | 100% | 60.0% |
| 484233 (foráneo refrigerado) | 11 | 54.5% | 63.6% | 100% | 45.5% |
| 493120 (almacenamiento refrigerado) | 4 | 50.0% | 100% | 100% | 50.0% |
| 484129 (foráneo carga general) | 197 | 45.7% | 61.9% | 84.8% | 62.4% |
| 484239 (foráneo especializado) | 31 | 41.9% | 83.9% | 74.2% | 58.1% |
| 493119 (almacenamiento general) | 16 | 37.5% | 56.2% | 93.8% | 50.0% |
| 484232 (materiales peligrosos) | 12 | 33.3% | 66.7% | 100% | 75.0% |

**No logistics code falls below 33% website fill.** The worst logistics class outperforms the best
medical consultorio class (621113, 17.1%) by roughly 2×. Customs brokerage (488511) — the code
`docs/03` called "the cleanest single code in this entire mapping" — has the highest website fill,
100% `raz_social`, and 81% email.

### Establishment names

Real company brands, not activity descriptions:

```
[11 a 30 |488519] ALOW FORWARDING MEXICO            WWW.ALOW.COM
[51 a 100|488519] HUNT MEXICANA                     WWW.JBHUNT.COM
[6 a 10  |488519] SAVINO DEL BENE MEXICO            WWW.SAVINODELBENE.COM
[11 a 30 |488519] ORGANIZACION ADUANAL DE QUERETARO WWW.OAQ.COM
[101-250 |484129] LEMA TEANSPORTES                  WWW.LEMATRANSPORT.COM
[11 a 30 |484129] FERDAN LOGISTICA                  WWW.GRUPOFERDAN.COM
[31 a 50 |484232] AUTOTRANSPORTE FORANEO DE MAT…    WWW.TSGEGM.COM.MX
[0 a 5   |484129] AUTOTRANSPORTES DE CARGA TRESGUERRAS  WWW.TRESGUERRAS.COM.MX
```

Note `LEMA TEANSPORTES` — a typo in INEGI's own data. Name normalization must tolerate source typos;
`docs/01`'s trigram approach handles this correctly.

Most repeated logistics name: `OTRO AUTOTRANSPORTE FORÁNEO DE CARGA GENERAL SIN NOMBRE`, **9
occurrences**. Compare with medical's `CONSULTORIO DENTAL` at 317. Only 89 of 460 logistics records
share a name with another, and the top repeats (`TRANSPORTES CASTORES` ×8, `TRESGUERRAS` ×4) are
**genuine multi-site operations** — real duplicates that dedup *should* collapse.

### Does SCIAN provide a cleaner discovery boundary than medical?

**Yes, measurably, on every axis tested:**

| | Medical | Logistics |
|---|---|---|
| Over-inclusion vs. `docs/03` target submarkets | ~95% | **~0%** |
| Submarket = SCIAN class? | No — submarkets are procedures | **Yes** — submarkets *are* activities |
| Website fill (León) | 10.7% | **48.6%** |
| Name separability needed? | Yes, and it fails on population | **No — the code is the filter** |
| Name-collision dedup hazard | **Severe** (317 identical names) | Low (max 9, mostly real) |

The logistics pool requires **no post-filtering at all**. A query for the 11 SCIAN codes in a
municipality returns freight, warehousing and customs businesses — which is the market definition.
`docs/03` §0's tier problem largely dissolves here, because the "B2B corporate" qualifier is captured
by `raz_social` + `estrato` (§7) rather than needing to be inferred.

**Evidence only. No commercial recommendation is made in this section.**

---

## 6. Geographic Feasibility

| Metric | León (GTO) | Querétaro (QRO mun.) | Guanajuato state | Querétaro state |
|---|---|---|---|---|
| Total establishments | **92,103** | 55,019 | 296,441 | 108,868 |
| Website fill (all sectors) | 8.1% | **16.5%** | 5.4% | 12.4% |
| Phone fill (all sectors) | 41.8% | 47.5% | 32.6% | 46.4% |
| Email fill (all sectors) | 20.0% | **33.7%** | 13.8% | 26.0% |
| `raz_social` (all sectors) | 24.7% | 29.2% | 20.1% | 24.6% |
| ≥11 personas (all sectors) | 8.0% | 10.0% | 6.2% | 8.5% |
| **Medical SCIAN pool** | 2,307 | 2,018 | 6,466 | 2,835 |
| Medical website fill | 10.7% | 14.3% | 5.1% | 11.6% |
| **Logistics SCIAN pool** | **185** | **275** | 470 | 481 |
| Logistics website fill | 48.6% | 52.4% | 37.9% | 44.1% |

### Observations

**Querétaro is systematically better instrumented than León** across every sector and every field:
2× the baseline website fill (16.5% vs 8.1%), 1.7× the email fill, more incorporated businesses. This
is a property of the business population, not of DENUE.

**Querétaro has 49% more logistics establishments than León** (275 vs 185) despite having 40% fewer
total establishments. The nearshoring corridor concentration `docs/03` §6 documents from the research
is visible in the directory. Most pronounced in customs brokerage: **32 in Querétaro vs 5 in León**.

**León has more medical volume** (2,307 vs 2,018) but worse fill rates on every contact field.

**Neither city alone gives logistics much volume.** León's 185 logistics records yield ~75 own
domains. Combining León + Querétaro municipio gives 460 records and 206 own domains — a materially
different dataset. Whether combining two cities violates `docs/01`'s "one niche, one city" v0.1
constraint is a scope question for §11 Q10, not settled here.

**No national extrapolation is made.** Per instruction, and because §6's own data shows why it would
be wrong: Querétaro's logistics density per establishment is roughly 2.5× León's. Neither is
representative of anything but itself.

---

## 7. Tier Detection

`docs/03` §0 identified this as the central problem: SCIAN classifies activity, not tier. This spike
found **two fields that partly solve it** — neither of which `docs/03` anticipated.

### DIRECTLY OBSERVABLE

| Field | What it gives | Coverage |
|---|---|---|
| **`per_ocu` (estrato)** | Employee band in 7 levels. Directly filterable at query time via `BuscarAreaActEstr` | **100%** |
| **`raz_social` presence** | **Persona moral vs. persona física.** INEGI omits it *only* for personas físicas, by documented policy. Its absence is therefore information, not a gap | **100%** (as a binary) |
| `nomb_asent` (colonia) | Named neighborhood — the handle for `docs/03` §6's luxury enclaves | **100%** |
| `cod_postal` | 5-digit postal code | **100%** |
| `latitud`/`longitud` | Exact coordinates | **100%** |
| `clee` | Links establishments of the same firm → multi-location detection | **100%** |
| `tipoUniEco` | Fijo / Semifijo. 1.9% of GTO records are semifijo — excludable outright | **100%** |

### How well the two primary proxies actually separate

| Population | n | `raz_social` present | ≥11 personas |
|---|---|---|---|
| All Guanajuato | 296,441 | 20.1% | 6.2% |
| Medical consultorios (621113+621211) | 4,240 | **3.6%** | 1.9% |
| Medical hospitals (622111+622311) | 85 | **75.3%** | 68.2% |
| Logistics (all codes) | 460 | **89.8%** | 54.8% |
| Logistics 488511 (aduanales) | 37 | **100%** | 43.2% |

**This is a clean, strong separation.** `raz_social` presence discriminates between individual
practitioners (3.6%) and incorporated firms (89.8%) with a 25× ratio, at zero cost and full coverage.
For a market whose definition is "corporate/institutional", it is close to a direct measurement of
the tier qualifier.

It also **explains the medical result mechanically**: 96.4% of medical consultorios are personas
físicas — individual doctors. `docs/03`'s "boutique clinic with a flat management structure" maps in
DENUE to a single practitioner with no company, no website 89% of the time, and 0–5 employees 98% of
the time.

### POSSIBLE PROXY

| Signal | Basis | Caveat |
|---|---|---|
| **Establishment name keywords** | 85.5% of medical names carry a clinical descriptor; logistics names are real brands | Works mechanically (§4); fails on population for medical targets |
| **Colonia / postal code** | 100% coverage; `docs/03` §6's enclaves are colonia-level | **Not validated for luxury tier** — neither market tested here is geography-tier-dependent. Still open for `luxury_real_estate` |
| **Has own domain vs. directory URL** | 13.5% of medical "websites" are Doctoralia/social; 0% of logistics | A quality signal about the business, computed at discovery |
| **`fecha_alta` age** | Registry entry date | Reflects INEGI's survey cycle, not business age. Weak |
| **Email domain type** | 92% of medical emails are free providers vs 21% of logistics (§9) | Strong signal in practice; see §9 for the compliance caveat |

### NOT AVAILABLE

- Revenue, billing, ticket size — no field, no proxy.
- Google rating / review count — **absent from DENUE entirely.** Confirms `docs/01` Open decision #1
  and `docs/03` Contradiction C4 empirically.
- Brand prestige, awards, directory rankings (Legal 500, AD México) — nothing in DENUE.
- Price positioning, service quality, client profile.
- International orientation — not in DENUE; only inferable from the website later.

**No scoring model is proposed here.** These are availability findings. Weights remain `docs/01`
Open decision #2.

---

## 8. Website Discovery

### Fill rate by market and geography

`website_present / total_records`:

| Market | León | Qro. mun. | GTO state | QRO state |
|---|---|---|---|---|
| medical_specialty | **10.7%** (247/2,307) | 14.3% (288/2,018) | 5.1% | 11.6% |
| medical — target submarkets only | **19.4%** (12/62) | 18.6% (13/70) | — | — |
| logistics_b2b | **48.6%** (90/185) | 52.4% (144/275) | 37.9% | 44.1% |
| *(baseline, all sectors)* | 8.1% | 16.5% | 5.4% | 12.4% |

Medical's 10.7% in León is **barely above the all-sector baseline of 8.1%** — specialty medicine is
not meaningfully more digitized than the general economy there. Logistics at 48.6% is **6× baseline**.

### URL format

| | Medical | Logistics |
|---|---|---|
| Values | 535 | 234 |
| With `http(s)://` prefix | **0 (0%)** | 1 (0.4%) |
| Containing a space | 0 | 0 |
| Containing `@` | 0 | 0 |
| Missing a dot entirely | 0 | 0 |
| Unrecognized/odd TLD | 11 (3.5% of domains) | 8 (3.9% of domains) |

**DENUE stores bare domains, almost never a scheme** — typically `WWW.EXAMPLE.COM.MX`, uppercase.
Normalization must prepend a scheme. `docs/01`'s `normalize_url` already defaults to `https`, which
is correct for this data.

**Malformed examples found:**

```
medical:   arandadelaparra.commx   arandadelaparra.com.mzx   detalloth.commx
           doctoraliac             clinicajauregui           dentnuvo
logistics: tramac.nx               victorypackagingcom       tmlogistics.uec
           cysaduanales            clipper-transport
```

Two distinct failure modes: **missing dots** (`commx`, `victorypackagingcom`) and **bare hostnames
with no TLD** (`clinicajauregui`). The first is mechanically repairable; the second is not. ~3.5–4%
of domains in both markets.

### Domains, duplicates and shared hosting

| | Medical | Logistics |
|---|---|---|
| Unique domains | 315 | 206 |
| Domains appearing >1× | 23 (covering 243 rows) | 18 (covering 46 rows) |
| Directory/social URLs | **72 (13.5%)** | **0 (0%)** |
| Shared-host platforms (Wix/Blogspot) | 2 | **0** |
| Own auditable domains | 312 | 206 |

**Medical's top repeated domains:**

| Domain | Rows |
|---|---|
| `arandadelaparra.com.mx` | **108** |
| `doctoralia.com` | 45 |
| `doctoralia.com.mx` | 26 |
| `medicabrisas.com.mx` | 11 |
| `christusmuguerza.com.mx` | 7 |

**243 of 535 medical website values (45%) point at just 23 domains** — mostly one hospital group
(Aranda de la Parra, whose in-house consultorios all list the group site) and a physician directory.
Auditing `arandadelaparra.com.mx` 108 times produces one finding, not 108 prospects.

**Logistics' top repeats** are `castores.com.mx` (7), `tresguerras.com.mx` (4), `expressmg.com.mx`
(3) — genuine multi-branch carriers. Real signal, and exactly what dedup should collapse.

### Reachability probe

**Method, stated for reproducibility:** random sample of 45 unique domains per market, single HEAD
request each, `https` attempted first then `http`, 8-second timeout, ~0.8 s spacing, identifying
User-Agent (`VerkProspectBot/0.1`). Homepage only, no crawling. This is a connectivity count, **not
the website audit** — that remains Phase 6.

| | Medical (n=45) | Logistics (n=45) |
|---|---|---|
| Reachable | **23 (51%)** | **33 (73%)** |
| HTTPS on first attempt | 21 (47%) | 29 (64%) |
| HTTP-only (HTTPS failed) | 2 | 4 |
| DNS/connection failure | 18 | 8 |
| HTTP error status | 3 | 3 |
| Timeout / disconnect | 1 | 1 |

**Roughly half of medical domains and a quarter of logistics domains do not resolve at all.** Dead
domains in a 4-month-old annual snapshot. Per `docs/01`, an unreachable site is a recorded finding,
not an error — but for *feasibility sizing* it halves the usable medical pool again.

**HTTPS gap:** 2 medical and 4 logistics domains served HTTP but not HTTPS — the
`derived.https_failed` signal `docs/03` §7.2 marks **Strong** for logistics is real and present, at
roughly 9–12% of reachable sites in this small sample.

### Net auditable population

| | León | Qro. mun. | Both |
|---|---|---|---|
| Medical — all SCIAN | ≈55 | ≈106 | **≈159** |
| Medical — target submarkets only | **≈4** | ≈6 | **≈9** |
| Logistics | ≈55 | ≈99 | **≈150** |

---

## 9. Email Discovery

### Is email present?

**Yes.** Field `correoelec`, defined by INEGI as *"Correo electrónico … que posibilita a las unidades
económicas el envío y recepción de mensajes."* Establishment-level, 75 characters, present in the
bulk distribution and listed in the API field set.

### Fill rate

| Market | León | Qro. mun. | GTO state |
|---|---|---|---|
| medical_specialty | **44.7%** | 62.0% | 28.1% |
| logistics_b2b | **65.4%** | 67.6% | 57.7% |
| *(baseline, all sectors)* | 20.0% | 33.7% | 13.8% |

Both markets are far above baseline. **In logistics, email fill (65.4%) is double phone fill
(32.4%)** — the directory's best contact channel for that market is email, not telephone.

Format validity is essentially perfect: **2,281 of 2,282** medical and **307 of 307** logistics values
parse as well-formed addresses.

### Field semantics — and the compliance line

This is where the two markets diverge in a way that matters legally, not just commercially.

| | Medical (n=2,282) | Logistics (n=307) |
|---|---|---|
| Free provider (gmail/hotmail/yahoo/outlook) | **92%** | **21%** |
| Role-based (`info@`, `contacto@`, `ventas@`, `citas@`) | 2% | 12% |
| Corporate domain | 8% | 79% |

**Observed medical values:**
```
draariadnajuarez@outlook.com    luisajimenez573@gmail.com    adym23@hotmail.com
odontologiain.ara@gmail.com     armoniadentofacial@hotmail.com
```

**Observed logistics values:**
```
etorres@accel.com.mx            contab@autolineasvillarreal.com.mx
diana.alonso@aralo.com.mx       chelita.calzado@gmail.com
```

**The semantics are not uniform, and the field name is misleading.** INEGI defines `correoelec` as
the economic unit's address, but in practice:

- **Medical: predominantly personal addresses of individual practitioners.**
  `draariadnajuarez@outlook.com` is a named person on a free consumer provider. Combined with §7's
  finding that 96.4% of medical consultorios are personas físicas, **most medical `correoelec` values
  are personal data of an identified natural person**, not company contact data.
- **Logistics: predominantly corporate**, though `etorres@`, `diana.alonso@` are named individuals at
  a company domain — person-level data in a business context.

**This bears directly on `docs/01` Open decision #6 (LFPDPPP posture).** `docs/03` §14 C5 noted that
company email from a public government directory is a different posture from vendor-based person
enrichment. That remains true, **but it is not uniformly true across markets**: the medical field is
substantially personal data and the logistics field substantially is not. A single blanket policy for
`correoelec` would be wrong in one direction or the other.

Recorded as a finding. **No contact enrichment was performed and none is proposed** — this is a field
characterization, and `docs/01`'s Company→Contact boundary is untouched.

---

## 10. Discovery Quality Sample

**Methodology:** 30 records drawn per market by `pandas.DataFrame.sample(random_state=11)` from the
León + Querétaro-municipio pool — uniform random, seeded, reproducible. Classified by reading
`nom_estab`, `codigo_act`, `per_ocu` and `www` against `docs/03`'s Include/Exclude definitions.
Manual judgment, no LLM classification. **n=30 per market; no synthetic accuracy score is computed,
and these proportions carry wide error bars.**

### Medical sample (n=30)

| Classification | Count | Basis |
|---|---|---|
| Clearly relevant to `docs/03` submarkets | **1** | `CONSULTORIO DE ORTODONCIA` (aesthetic dentistry, has own site) |
| Ambiguous | 3 | `CLÍNICA DE DIAGNOSTICO` (11–30 personas); `CONSULTORIO DE RADIO ONCOLOGIA`; `CLINICA DENTAL MX` |
| Clearly irrelevant | **26** | Pediatrics, cardiology ×3, traumatology ×2, neurosurgery, diabetology, urology, gynecology ×3, oncology, internal medicine, generic dental ×8 |

Observed in the sample: `CONSULTORIO DENTAL` appears **four times** as an identical string;
`CONSUTORIO MEDICO` and `GINECOBTETRICIA` are source typos; one record lists
`WWW.ARANDADELAPARRA.COMMX` (malformed) and another the same group's correct domain.

### Logistics sample (n=30)

| Classification | Count | Basis |
|---|---|---|
| Clearly relevant | **28** | Named freight carriers, forwarders, customs organizations, 3PL, warehousing |
| Ambiguous | 2 | `OTRO AUTOTRANSPORTE FORÁNEO DE CARGA GENERAL SIN NOMBRE` ×2 — unnamed, 0–5 personas |
| Clearly irrelevant | **0** | — |

International operators appear directly in the sample (`HUNT MEXICANA`/JB Hunt, `SAVINO DEL BENE`,
`SCHRYVER`, `STG LOGISTICS`, `ALOW FORWARDING`) — consistent with `docs/03`'s nearshoring framing,
though this spike does not test that thesis.

### Shape of the results

The two samples have qualitatively different shapes. **Medical requires aggressive post-filtering to
find a minority of relevant records.** **Logistics requires none** — the SCIAN query is already the
market definition, and the only ambiguity is unnamed micro-operators that `estrato` and `raz_social`
filter out cleanly.

---

## 11. Critical Findings

### Q1. Can DENUE separate our target submarkets?

**Mechanically yes; in practice it depends entirely on the market.**

- **Logistics: YES, and no name parsing is needed.** Submarkets *are* SCIAN classes — freight
  (484xxx), customs (488511), warehousing (493xxx). 0% over-inclusion observed.
- **Medical: the mechanism works, the population does not.** 85.5% of names carry an explicit clinical
  descriptor and keyword matching is deterministic and reliable. But `docs/03`'s target submarkets
  total **221 of 4,325 records (5.11%)**, with **fertility at 2 records (0.05%)**.

`docs/03` Q3 is answered: names *can* separate what SCIAN cannot — but in the Bajío there is almost
nothing to separate.

### Q2. Can DENUE distinguish premium/specialized/corporate businesses sufficiently for discovery?

**Partially — better than `docs/03` §0 assumed, via a field it did not anticipate.**

`raz_social` presence (persona moral vs. física) separates at **89.8% logistics vs 3.6% medical
consultorios** — a 25× ratio, 100% coverage, free, and filterable. Combined with `per_ocu`, the
"corporate/institutional" tier qualifier is close to directly observable.

**Not recoverable from DENUE:** premium, luxury, boutique, prestige. No revenue, no ratings, no
rankings, no price positioning. `docs/03` §0's core finding stands for those qualifiers.

### Q3. Is website coverage sufficient?

**Logistics: YES. Medical: NO.**

- Logistics León **48.6%**, Querétaro **52.4%** — above `docs/02`'s ~30% threshold.
- Medical León **10.7%** — **below `docs/02`'s ~15% stop-and-rethink line**, and barely above the
  8.1% all-sector baseline.
- After removing directory URLs and dead domains: **≈55 auditable medical sites in León from a pool
  of 2,307**, versus ≈55 from a logistics pool of 185.

### Q4. Is email coverage sufficient?

**Yes for both, and better than expected** — medical 44.7%, logistics 65.4% in León, against a 20.0%
baseline. In logistics it is the best available channel, exceeding phone 2:1.

**With a qualification that is not a detail:** 92% of medical emails are personal addresses of
individual practitioners on free providers (§9). Sufficient as *data*; it raises a compliance
question `docs/01` Open decision #6 must answer before it is sufficient as a *channel*.

### Q5. Does León provide enough volume for a meaningful pilot?

**Logistics: marginal. Medical: no, at `docs/03`'s submarket definition.**

- Logistics León: 185 records → 90 websites → 75 own domains → **≈55 reachable.** Enough to exercise
  the full pipeline and run `docs/02` Phase 9's top-25 review. Thin, but sufficient.
- Medical León, target submarkets: **≈4 reachable sites.** Not a pilot.
- Medical León, whole SCIAN pool: ≈55 reachable — but they are pediatricians and general dentists,
  outside `docs/03`'s definition.

### Q6. Does Bajío materially improve the sample?

**Yes for logistics, meaningfully. For medical it raises volume without fixing the problem.**

Adding Querétaro municipio:
- Logistics: 185 → **460 records** (+149%), 75 → **206 own domains** (+175%). Customs brokerage goes
  from 5 to 37. Querétaro is also better instrumented across the board (16.5% vs 8.1% baseline website
  fill).
- Medical: 2,307 → 4,325 records, but target submarkets only 62 → 132, and reachable target sites
  **≈4 → ≈9**.

### Q7. Is medical_specialty feasible as a DENUE-first market?

**No — in León and Querétaro, at `docs/03`'s submarket definition.**

Three independent measurements, any one of which would be disqualifying:
1. Website fill **10.7%**, below `docs/02`'s stop-and-rethink threshold.
2. Target submarkets are **5.11%** of the pool; fertility is **2 records**.
3. **96.4% of consultorios are personas físicas** with 0–5 employees — individual practitioners, not
   the institutional clinics `docs/03` describes.

**Two important scope limits on this answer.** It is a *Bajío* finding — `docs/03` §6 places fertility
and cosmetic surgery in CDMX, Monterrey, Guadalajara and border cities, none of which were measured
here. And it is a finding about *DENUE*: the research chose Google Maps for this market
(`docs/03` C2), which exposes ratings and category labels DENUE lacks. **The medical thesis is not
disproven. It is shown to be un-executable on DENUE in this geography.**

One sub-population does work: **hospitals (622111 + 622311)** — 45.9% website, 75.3% `raz_social`,
68.2% ≥11 personas. Excellent data, **85 records across both cities.**

### Q8. Is logistics_b2b feasible as a DENUE-first market?

**Yes, with a volume caveat.**

Supporting: website fill 48.6–52.4%; `raz_social` 88–92%; estrato ≥11 at 51–61%; email 65%+;
0% directory URLs; 0% shared-host platforms; 73% reachability; 0 clearly-irrelevant records in the
n=30 sample; no post-filtering required; SCIAN codes verified CONFIRMED in `docs/03`.

Caveat: **185 records in León alone.** `docs/02`'s Phase 9 acceptance (human reviews top 25) works at
that scale, but there is no room for aggressive filtering. León + Querétaro (460 records, ≈150
auditable) is the more comfortable footing — at the cost of a two-city v0.1.

### Q9. What information must be obtained from a second discovery source?

Confirmed absent from DENUE by direct inspection:

| Missing | Needed for | Priority |
|---|---|---|
| **Rating / review count** | `business_quality` — the largest single input to `docs/01`'s scoring | **Blocking** for scoring as designed. Confirms `docs/01` Open decision #1 |
| **Website for the ~89% of medical / ~51% of logistics records without one** | Audit input | High for medical; moderate for logistics |
| **Submarket precision for medical** | Isolating fertility/cosmetic | High — and DENUE cannot supply it at any geography |
| Prestige/tier markers (Legal 500, AD México, LuxuryEstate) | `luxury_real_estate`, `corporate_legal` | Deferred — neither market tested here |
| Business status (open/closed) | ~27–49% dead domains suggest stale records | Moderate |

### Q10. Does any finding require changing docs/01 or docs/02?

**Four findings warrant changes. None is made here** — `docs/01` and `docs/02` are explicitly out of
scope for this phase. Listed for the user's decision.

| # | Finding | Affects | Suggested change |
|---|---|---|---|
| **1** | **Dedup tier 4 would fire catastrophically on medical data.** `CONSULTORIO DENTAL` appears 317× and `CONSULTORIO DENTAL SIN NOMBRE` 171×, many in the same postal code. `docs/01`'s rule "name similarity > 0.85 AND within 200 m → auto-merge" would merge hundreds of unrelated practices in one medical plaza | `docs/01` Deduplication | Add a **generic-name guard**: block auto-merge when `name_normalized` occurs above a frequency threshold in the dataset. `docs/01` already has the shared-host blocklist precedent for exactly this class of problem |
| **2** | **`raz_social` presence is a high-value signal, not a nullable field.** 25× separation between personas físicas and morales, 100% coverage | `docs/01` data model; `docs/03` §7 | Model as a derived boolean (`is_incorporated`) rather than treating `raz_social IS NULL` as missing data |
| **3** | **`clee` links establishments of the same firm.** Directly serves multi-location detection and dedup | `docs/01` data model | Store it; it is a better `source_id` than a bare establishment ID and supplies `multiple_locations` for free |
| **4** | **DENUE stores bare uppercase domains with no scheme**, ~3.5–4% malformed (missing dots, absent TLDs) | `docs/01` normalization | `normalize_url`'s https default is already correct. Add an explicit malformed-domain rejection path with a reason code |

Not requiring change: the `Source` protocol (DENUE fits cleanly), the raw/derived split (validated —
re-deriving from stored payloads is exactly what this spike did by hand), the scoring architecture,
the compliance posture.

---

## 12. Recommendation Boundary

**Feasibility states, not commercial rankings.** Each cell reflects observed evidence from §3–§10.

| Criterion | Medical | Logistics |
|---|---|---|
| **SCIAN clarity** | **PARTIAL** — codes verified and descriptions exact, but ~95% over-inclusion vs. target submarkets; 4 codes span two unrelated populations (consultorios vs. hospitals) | **GOOD** — 6 CONFIRMED codes, ~0% over-inclusion, submarkets are SCIAN classes |
| **Submarket separability** | **LIMITED** — name parsing works (85.5% descriptive) but targets are 5.11% of pool; fertility = 2 records | **GOOD** — no separation needed; the code *is* the filter |
| **Website coverage** | **LIMITED** — 10.7% León, below `docs/02`'s 15% line, barely above 8.1% baseline | **GOOD** — 48.6% León / 52.4% Qro., 6× baseline |
| **Phone coverage** | **GOOD** — 54.0% León / 64.0% Qro. | **PARTIAL** — 32.4% León / 32.7% Qro., below baseline |
| **Email coverage** | **GOOD** as data (44.7% León) / **PARTIAL** as channel — 92% personal free-provider addresses (§9) | **GOOD** — 65.4% León, 79% corporate domains, exceeds phone 2:1 |
| **Geographic fit** | **PARTIAL** — volume present in León (2,307) but target submarkets nearly absent; `docs/03` places them elsewhere | **PARTIAL** — good data quality, low absolute volume (185 León); Querétaro 49% denser |
| **Tier observability** | **PARTIAL** — `raz_social` + estrato work well, and reveal 96.4% are personas físicas (the opposite of the target tier) | **GOOD** — 89.8% `raz_social`, 54.8% ≥11 personas, 100% for customs brokerage |
| **Discovery complexity** | **LIMITED** — needs SCIAN query + keyword post-filter + directory-URL exclusion + generic-name dedup guard | **GOOD** — SCIAN query by municipality; no post-filtering |
| **Main limitation** | **Target submarkets do not exist in measurable numbers in the Bajío.** ≈4 reachable target websites in León, ≈9 across both cities | **Low absolute volume.** 185 records in León; 460 across León + Querétaro |

**Not assessed, insufficient evidence:** national viability of either market (only two cities
measured); the other three `docs/03` markets (not in scope); live API behavior (no token).

---

## 13. Phase 2 Exit Criteria

Assessed against `docs/02` Phase 2 as written.

| `docs/02` requirement | Status | Evidence |
|---|---|---|
| Register for an INEGI DENUE API token | **FAIL** | Not obtained — requires account creation on Verk's behalf. Bulk open data substituted |
| Read and record current terms of use and rate limits | **PASS WITH CONDITIONS** | Términos de Libre Uso recorded; endpoints and pagination parameters documented from official docs. **No published rate limits exist**, and none verified empirically |
| Pull one niche in one city into a file | **PASS** | Two markets × two cities. Full state populations: 296,441 GTO + 108,868 QRO |
| Total records returned; pagination behaves as documented | **PASS / FAIL** | Record counts measured exactly. **Pagination UNVERIFIED** — needs a token |
| **Fill rate of `sitio_internet` — "the critical number"** | **PASS** | Medical **10.7%** León; logistics **48.6%** León. Measured across four geographies and 15 SCIAN codes |
| Fill rate of `telefono` | **PASS** | Medical 54.0%; logistics 32.4% (León) |
| Fill rate and distribution of `estrato` | **PASS** | 100% coverage. Full distribution §4/§5/§7 |
| Lat/lon presence and plausibility | **PASS** | **100%** across all 405,309 records |
| How SCIAN codes cluster for the niche | **PASS** | Per-code counts and per-code fill rates, §3–§5 |
| Observed rate limits and error behavior | **FAIL** | Cannot be observed without API access |
| Output: a findings doc with website fill rate as a number and a go/no-go | **PASS** | This document |

### Overall: **PASS WITH CONDITIONS**

Every question about *data* is answered with direct measurement on complete populations. Every
question about *API mechanics* is unanswered and requires a token.

### `docs/02` go/no-go triggers, evaluated

`docs/02` set two thresholds. Both are now measured:

> *"If website fill rate is under ~30%, domain resolution becomes a required component, not an
> optional one."*

**Medical: 10.7% — triggered.** Logistics: 48.6% — not triggered.

> *"Phase 2 shows DENUE website fill rate under ~15% and domain resolution turns out to be
> unreliable → the digital-opportunity thesis has no data to stand on for this market."*

**Medical León is 10.7% — below the 15% line.** The first half of the condition is met. The second
half (whether domain resolution is unreliable) was **not tested** and would need its own spike before
the stop-and-rethink conclusion is warranted for medical.

### Additional measurements recommended before Phase 3

| # | Measurement | Why |
|---|---|---|
| 1 | **Obtain an API token; verify pagination, rate limits, error behavior, and that the API returns all 42 fields** | The only remaining unknowns. Blocks the `DenueSource` implementation in Phase 3 |
| 2 | **Run the same measurement for medical in CDMX, Monterrey and Tijuana** | Separates "medical is not viable" from "medical is not viable in the Bajío". Cheap — same script, three more ZIPs. **Directly addresses `docs/03` C1** |
| 3 | **Domain-resolution feasibility spike** | Required by `docs/02`'s own rule now that medical is under 30%. Also completes the stop-and-rethink evaluation |
| 4 | **Measure `architecture_design` in León** (SCIAN 541310, 541410 — CONFIRMED in `docs/03`) | `docs/01-brand-strategy` names despachos de arquitectura as a primary León client. Two clean codes, one query, and it is the one `docs/03` market this spike did not test that is squarely in Verk's stated geography |
| 5 | **Full-population reachability probe** rather than n=45 samples | Reachability halves the usable pool; it deserves better than ±15% error bars |
| 6 | Re-download DENUE in ~6 months and diff | Answers `docs/01` Open decision #7 (re-audit cadence) and quantifies staleness of an annual snapshot |

---

## 14. Sources

### Official INEGI documentation

- **API del DENUE** — endpoints, methods, token requirement, parameters.
  https://www.inegi.org.mx/servicios/api_denue.html
- **Token generation / verification.**
  https://www.inegi.org.mx/app/api/denue/v1/tokenVerify.aspx
- **DENUE Documento Metodológico.**
  https://www.inegi.org.mx/contenidos/temas/directorio/doc/metodologia.pdf
- **DENUE bulk distribution** (the datasets measured).
  https://www.inegi.org.mx/app/descarga/?ti=6
  `denue_11_csv.zip` (Guanajuato) · `denue_22_csv.zip` (Querétaro)
- **Data dictionary** — `denue_diccionario_de_datos.csv`, dated 20/05/2026, shipped inside both ZIPs.
  Source of all field definitions quoted in §2, including `codigo_act` = SCIAN 2018, the `per_ocu`
  band table, the `raz_social` confidentiality rule, and the `clee` linking definition.
- **Metadata** — `metadatos_denue.txt`, shipped inside both ZIPs. Identifier
  `MEX-INEGI.EEC2.05-DENUE-2026`, Modified `2026-05-20`, `AccrualPeriodicity: ANUAL`,
  License: Términos de Libre Uso del INEGI.
- **Catálogo SCIAN.** https://www.inegi.org.mx/scian/

### Observed API results

**None.** No live API call was made — no token. Every API statement in §2 is documentation-sourced and
marked **UNVERIFIED** where not otherwise confirmed.

### Observed data results

All quantitative findings in §3–§10 derive from the two bulk CSVs above:
**296,441 Guanajuato + 108,868 Querétaro = 405,309 establishment records**, DENUE 05/2026.

Analysis was performed with throwaway pandas scripts in the session scratchpad — not committed, not
Prospect Engine code. Reproducible from the two public ZIPs.

Sampling methodology, stated where it applies: §8 reachability = 45 random unique domains per market,
HEAD only, identifying User-Agent. §10 quality sample = `sample(random_state=11)`, n=30 per market.
Both carry wide error bars and are labeled as such at the point of use.

### Manual observations

§4 name descriptiveness, §5 logistics name character, §10 relevance classification, and the
identification of `arandadelaparra.com.mx` as a hospital-group domain and `doctoralia.com` as a
physician directory — all by direct reading of returned records. Judgment, not measurement, and
labeled so.

### Commercial assumptions from docs/03

Used as the **definition of what to measure**, never as evidence of DENUE behavior. Specifically:
`docs/03` §5 supplied the SCIAN codes and their status labels (reproduced verbatim in §3, not
reinterpreted); §4 supplied the submarket taxonomy tested in §4; §6 supplied the geographies; §7
supplied the signal vocabulary assessed in §7.

**The original niche research was not treated as evidence of current DENUE behavior at any point.**
Where this spike's measurements contradict that research's assumptions — notably the availability and
discoverability of fertility and cosmetic-surgery clinics in the Bajío — **the measurement is
reported and the contradiction is left standing**, per `docs/03`'s own convention.

---
---

# Phase 2B — Geographic and Architecture Follow-up

> Added 2026-09-23, after the original León/Querétaro findings above.
> **Nothing in §1–§14 has been rewritten.** Those measurements stand as published.
> This section adds two new measurements and, at the end, an updated decision matrix.
>
> Same methodology, same definitions, same SCIAN codes, same edition of DENUE.
> No API token requested or used. No Prospect Engine code written.
> `docs/01`, `docs/02` and `docs/03` untouched.

## 2B.0 Method continuity

Identical to §1–§14 in every respect that could otherwise explain a difference in results:

| | Phase 2 (§1–§14) | Phase 2B (this section) |
|---|---|---|
| Source | INEGI bulk open data | **Same** |
| Edition | DENUE 05/2026, `MEX-INEGI.EEC2.05-DENUE-2026`, modified 2026-05-20 | **Same — verified in each ZIP's `metadatos_denue.txt`** |
| Medical SCIAN codes | 621113, 621211, 622311, 622111 | **Same** |
| Target-submarket keywords | FERTILIDAD, REPRODUCCION, IN VITRO, INSEMINAC, ESTETIC, PLASTIC, COSMETIC, BARIATRIC, DERMATOL | **Same, unchanged** |
| Name matching | Accent-normalized, uppercase, deterministic substring. **No LLM** | **Same** |
| Directory/social exclusion list | doctoralia, facebook, instagram, linktr, google., youtube, tiktok, wa.me | **Same**, plus behance/houzz/archdaily for architecture |
| Reachability probe | ≤45 random unique own-domains, HEAD only, https-then-http, 8 s timeout, 0.8 s spacing, identifying UA, `random.seed(5)` | **Same, same seed** |

New files downloaded:

- `denue_09_csv.zip` — Ciudad de México — 462,732 establishments
- `denue_19_csv.zip` — Nuevo León — 211,349 establishments
- `denue_02_csv.zip` — Baja California — 139,208 establishments

Phase 2B total: **813,289 additional establishment records**, bringing the two phases to
**1,218,598 records** across five states.

**One geographic definition note.** León, Monterrey, Tijuana and Querétaro are measured as
*municipios*, directly comparable to each other. **CDMX is measured as the entire federal entity**
(all 16 alcaldías) because the city *is* the entity — there is no "Ciudad de México" municipio. Its
base of 462,732 establishments is therefore a metropolitan figure against four municipal ones. This
inflates CDMX's absolute pool counts and does **not** affect any percentage. Monterrey municipio
(62,758) excludes San Pedro Garza García, Guadalupe, Apodaca and San Nicolás; the Monterrey
metropolitan pool would be roughly 3× the figures shown.

---

## 2B.1 Test A — Medical Specialty outside the Bajío

**Question:** does `medical_specialty` become operationally discoverable outside the Bajío?

### Core measurements

Phase 2B cities first; León and Querétaro repeated from §4 **for reference only**, unchanged.

| City | Base estab. | SCIAN pool | Website | Website % | Unique own domains | `raz_social` | Email | Phone | ≥11 personas | Coords |
|---|---|---|---|---|---|---|---|---|---|---|
| **CDMX** (entidad) | 462,732 | **10,844** | 847 | **7.8%** | 697 | 8.5% | 36.3% | 48.9% | 2.6% | 100% |
| **Monterrey** (mun.) | 62,758 | 2,833 | 261 | **9.2%** | 247 | 16.9% | 52.9% | 42.3% | 3.3% | 100% |
| **Tijuana** (mun.) | 65,253 | 2,645 | 392 | **14.8%** | 364 | 13.9% | 57.8% | 40.0% | 3.9% | 100% |
| *[ref] León* | 92,103 | 2,307 | 247 | *10.7%* | 108 | *4.4%* | *44.7%* | *54.0%* | *3.8%* | *100%* |
| *[ref] Querétaro mun.* | 55,019 | 2,018 | 288 | *14.3%* | 207 | *5.7%* | *62.0%* | *64.0%* | *2.6%* | *100%* |

### Target submarket separability

| City | Target submarket matches | % of pool | With website | Own domain | **Fertility-only matches** |
|---|---|---|---|---|---|
| **CDMX** | 290 | **2.67%** | 38 | 38 | **15** |
| **Monterrey** | 88 | **3.11%** | 14 | 14 | **11** |
| **Tijuana** | 68 | **2.57%** | 22 | 21 | **2** |
| *[ref] León* | 62 | *2.69%* | 12 | 7 | *2* |
| *[ref] Querétaro mun.* | 70 | *3.47%* | 13 | 11 | *0* |

### Reachability probe (same method, same seed)

| City | Own-domain population | Sampled | Reachable | HTTPS-first |
|---|---|---|---|---|
| **CDMX** | 697 | 45 | **18 (40%)** | 17 (38%) |
| **Monterrey** | 247 | 45 | **21 (47%)** | 21 (47%) |
| **Tijuana** | 364 | 45 | **20 (44%)** | 18 (40%) |
| *[ref] León* | 108 | 45 | *23 (51%)* | *21 (47%)* |

### The funnel, all five cities

| City | SCIAN pool | Target matches | Target w/ website | Target own domains | Probe rate | **≈ reachable target sites** |
|---|---|---|---|---|---|---|
| CDMX | 10,844 | 290 | 38 | 38 | 40% | **≈15** |
| Monterrey | 2,833 | 88 | 14 | 14 | 47% | **≈7** |
| Tijuana | 2,645 | 68 | 22 | 21 | 44% | **≈9** |
| *[ref] León* | 2,307 | 62 | 12 | 7 | 51% | *≈4* |
| *[ref] Querétaro mun.* | 2,018 | 70 | 13 | 11 | 51% | *≈6* |
| **All five combined** | **20,647** | **578** | **99** | **91** | — | **≈41** |

### Finding: this is a DENUE problem, not a Bajío problem

**The target-submarket rate is essentially flat across all five cities: 2.57% – 3.47%.**
León (2.69%) sits in the middle of that range. Querétaro — a Bajío city — has the *highest* rate of
all five (3.47%), and Tijuana — the border medical-tourism city the research names — has the
*lowest* (2.57%).

Whatever is limiting medical discovery is not geography. It is the structure of SCIAN 621113/621211,
which groups the target procedures with every other private specialty and dental practice, in every
state measured.

**Website fill did not improve either, and in two cities it got worse:**

- CDMX **7.8%** — the *lowest* of all five, below León's 10.7%.
- Monterrey **9.2%** — also below León.
- Tijuana **14.8%** — the highest measured, still **half** of `docs/02`'s ~30% threshold.
- CDMX and Monterrey are both **below `docs/02`'s ~15% stop-and-rethink line**, which León also fell
  below in §13.

**Reachability got worse in the larger cities**, not better: 40% CDMX, 47% Monterrey, 44% Tijuana,
against León's 51%. Scaling to the largest markets in the country lowered the share of DENUE-recorded
medical domains that actually resolve.

**Net yield across all five cities: ≈41 reachable target-submarket websites from 20,647 records —
0.20%.** CDMX, with a pool 4.7× León's, produced ≈15 (0.14% of its pool).

### Three secondary findings worth recording

**1. Fertility clinics *do* concentrate where the research said — and the counts are still tiny.**
By name: CDMX **15**, Monterrey **11**, Tijuana 2, León 2, Querétaro 0. The geographic thesis in
`docs/03` §6 is directionally supported by the data. It just does not translate into a discoverable
population: **28 name-matched fertility establishments across the three largest target cities**, before
filtering for a working website.

**2. Institutional medicine is more common outside the Bajío — by a factor of 2–4× — and still rare.**
`raz_social` presence: Monterrey **16.9%**, Tijuana **13.9%**, CDMX **8.5%**, versus León **4.4%** and
Querétaro **5.7%**. Using §7's proxy, incorporated medical entities are meaningfully more prevalent in
Monterrey and Tijuana. But ≥11 personas stays at 2.6–3.9% in every city including León. The population
is still dominated by individual practitioners everywhere.

**3. A new name-separability failure mode appears at scale, and it is worst in the big cities.**
Unnamed placeholder records:

| City | `SIN NOMBRE` records | % of pool | Records sharing a name with another |
|---|---|---|---|
| **Monterrey** | 517 | **18.2%** | 1,368 (48.3%) |
| **CDMX** | 1,572 | **14.5%** | 6,078 (**56.0%**) |
| Querétaro | 225 | 11.1% | 839 (41.6%) |
| León | 198 | 8.6% | 938 (40.7%) |
| Tijuana | 222 | 8.4% | 880 (33.3%) |

Monterrey's most common establishment name is
`CONSULTORIOS DE MEDICINA ESPECIALIZADA DEL SECTOR PRIVADO SIN NOMBRE` — **238 occurrences**, a
verbatim copy of the SCIAN class description. CDMX has `CONSULTORIO DENTAL` **1,908 times** and
`CONSULTORIO DENTAL SIN NOMBRE` **1,012 times**.

Two consequences. Name-based separation degrades precisely where the pool is largest — 14–18% of
records carry no usable name at all. And **§11 finding #1 (the generic-name dedup hazard) is
substantially worse than the León data showed**: 56% of CDMX medical records share a `nom_estab`
with at least one other record, against 40.7% in León.

### Answer to Test A's critical question

**No. `medical_specialty` does not become operationally discoverable outside the Bajío.**

The §7 conclusion is now established on five cities and 20,647 records rather than two cities and
4,325. The limitation is structural to SCIAN and to DENUE's website coverage of individual medical
practitioners, and it reproduces in every geography tested, including the two the original research
identified as the strongest markets.

**Stated as a scope limit, in the same terms as §11 Q7:** this still measures *DENUE*, not the
market. `docs/03` C2 records that the research chose Google Maps for this market, which exposes
ratings, review counts and category labels DENUE lacks. This result does not disprove the commercial
thesis. It closes the remaining question about whether the DENUE result was a Bajío artifact — **it
was not.**

---

## 2B.2 Test B — Architecture & Design in León

**Question:** can `architecture_design` provide a clean DENUE-first discovery market inside Verk's
V1 geography?

SCIAN **541310** (Servicios de arquitectura) and **541410** (Diseño y decoración de interiores) —
both rated **CONFIRMED** in `docs/03` §5.4. Status not reinterpreted.

### Core measurements — León

| Metric | León |
|---|---|
| SCIAN pool | **95** (541310: 76 · 541410: 19) |
| Website | 22 (**23.2%**) |
| Unique domains | 22 |
| Own domains (non-directory) | **22 (100%)** |
| Directory/social URLs | **0** |
| Shared-host platforms (Wix/Blogspot) | **0** |
| `raz_social` present | 35.8% |
| Email | 56.8% |
| Phone | 34.7% |
| ≥11 personas | 15.8% |
| Coordinates / postal code / colonia | 100% |

### Per-SCIAN

| SCIAN | Description | n | Website | `raz_social` | Email | Phone | ≥11 personas |
|---|---|---|---|---|---|---|---|
| 541310 | Servicios de arquitectura | 76 | 22.4% | 39.5% | 57.9% | 32.9% | 15.8% |
| 541410 | Diseño y decoración de interiores | 19 | 26.3% | 21.1% | 52.6% | 42.1% | 15.8% |

### Reachability

Population of 22 own domains was small enough to probe **in full — not a sample**:

| | León architecture |
|---|---|
| Domains probed | **22 (100% of population)** |
| Reachable | **10 (45%)** |
| HTTPS-first | 10 (45%) |
| DNS/connection failure | 10 |
| HTTP error | 2 |

### Establishment-name quality

All 95 names were read — **this is a full-population inspection, not the n=30 sample methodology used
in §10.**

| Measure | León architecture | *[ref] medical León* |
|---|---|---|
| Names containing ARQUITECT / DISEÑ / INTERIOR / ESTUDIO / TALLER / DESPACHO | **64.2%** | — |
| `SIN NOMBRE` placeholder | **6.3%** | *8.6%* |
| Records sharing a name with another | **12 (12.6%)** | *938 (40.7%)* |
| Same `nom_estab` + same postal code | **2** | *1,168* |
| Most repeated name | `DESPACHO DE ARQUITECTURA` (**3**) | `CONSULTORIO DENTAL` (*149*) |

**The dedup hazard that dominates medical does not exist here.** Maximum name repetition is 3, and
only 2 records share a name *and* a postal code. `docs/01`'s tier-4 rule would behave correctly on
this market without the generic-name guard that §11 finding #1 requires for medical.

Names are real practice brands: `ANGULO 90 ARQUITECTOS`, `MACLO ARQUITECTOS`, `MN ARQUITECTOS`,
`GRAD ARQUITECTOS`, `LE MODULOR ARQUITECTOS MORADO Y ASOCIADOS`, `OFICINA ARCHITEKTON`,
`TECNICA TALLER DE ARQUITECTURA`, `PLAT & PORTAL`, `LOZANO ANAYA ESTUDIO`. Source typos are present
as elsewhere (`CLEGIO DE ARQUTECTOS`).

### Target vs non-target — full-population classification

Classified against `docs/03` §3.4 Include/Exclude by reading all 95 records. Manual judgment,
documented so it can be disagreed with:

| Classification | Count | % | Examples |
|---|---|---|---|
| **Clearly relevant** | **≈63** | 66% | Named architecture practices and interior studios: `MACLO ARQUITECTOS`, `GRAD ARQUITECTOS`, `OFICINA ARCHITEKTON`, `PLAT & PORTAL`, `MARCOS VERONA` |
| **Ambiguous** | ≈16 | 17% | Constructoras and developers (`MATSA CONSTRUCTORA`, `CONSTRUCTORA LOPTIA`, `DESARROLLADORA GALINDO`, `GRUPO AREYAL`); small decorators (`DECORACION MARIA PASTRANO`, `COLLAGE DECORATION`); `SSOE DE MEXICO` (large A/E firm — relevant activity, not boutique); `AMERICAN BIMTECH ENGINEERING` |
| **Clearly irrelevant** | **≈16** | **17%** | `REVISTA ARQUITECTURA` (a magazine) · `CLEGIO DE ARQUTECTOS DE LEON` (professional association) · `PERSIANAS DAJO` + `SALA DE EXHIBICION PERSIANAS DAJO` (blinds retail) · `DTAYE EN VINILO` (vinyl) · `TIENDA DE DECORACION E INTERIORES ESPACIO AD` (retail) · `OFICINA DE DISEÑO GRAFICO` (graphic design) · `INMOBILIARIA NUESTRA CASA YA` (real estate) · `GALCA DEJ ARTICULOS TACTICOS` (tactical goods) · `PROYECTOS DE INGENIERIA CIVIL` and `TALLER DE DISEÑO Y CALCULO ESTRUCTURAL` (engineering — excluded by `docs/03` §3.4) · `ELABORACION DE PLANOS ARQUITECTONICOS SIN NOMBRE` (drafting) |

**≈17% clearly irrelevant** — materially better than medical's ~95% over-inclusion, materially worse
than logistics' ~0%. The contamination is a mix of retail (blinds, decoration stores), engineering
(explicitly excluded by `docs/03`), and one professional association.

### Geographic reference points

Same two SCIAN codes, other cities, for context only:

| City | Pool | Website | Website % | Own domains | ≈ reachable | `raz_social` | ≥11 personas |
|---|---|---|---|---|---|---|---|
| **León** | **95** | 22 | **23.2%** | 22 | **≈10** | 35.8% | 15.8% |
| Querétaro mun. | 100 | 32 | 32.0% | 32 | ≈14 | 49.0% | 11.0% |
| CDMX (entidad) | 430 | 159 | **37.0%** | 159 | ≈72 | 62.3% | 24.7% |

Architecture shows the geographic gradient medical did not: website fill rises from 23.2% (León) to
32.0% (Querétaro) to 37.0% (CDMX), and `raz_social` from 35.8% to 62.3%. CDMX alone has 4.5× León's
pool and 7× its auditable domains.

### Answer to Test B's critical question

**Partially. The data is clean; the volume is not sufficient on its own.**

**What works:** zero directory URLs, zero shared-host platforms, 100% own domains — the cleanest URL
data of any market measured in either phase. Negligible dedup hazard. 100% geographic coverage. 56.8%
email. `raz_social` at 35.8% and ≥11 personas at 15.8% — 8× and 4× the medical consultorio rates,
meaning §7's tier proxies do discriminate here. Website fill of 23.2% is 2.2× medical's and 2.9× the
León all-sector baseline of 8.1%.

**What does not:** a pool of **95 establishments** yielding **22 websites** and **≈10 reachable
sites** in León. Website fill sits below `docs/02`'s ~30% threshold, which by that document's own
rule makes domain resolution a required component. And ~17% of the pool is retail, engineering or a
magazine.

Ten reachable sites will not support `docs/02` Phase 9's acceptance criterion, which requires a human
to review a top-25.

---

## 2B.3 León side-by-side — all three markets measured

Same city, same edition, same method. This is the comparison Phase 2B makes possible:

| | medical (all SCIAN) | logistics | architecture |
|---|---|---|---|
| SCIAN pool | **2,307** | 185 | **95** |
| Website fill | 10.7% | **48.6%** | 23.2% |
| Own domains | 108 | 75 | 22 |
| **≈ reachable sites** | **≈55** | **≈55** | **≈10** |
| Of which on-target | ≈4 | **≈55 (all)** | ≈7 |
| `raz_social` | 4.4% | **91.9%** | 35.8% |
| Email | 44.7% | **65.4%** | 56.8% |
| Phone | **54.0%** | 32.4% | 34.7% |
| Directory/shared-host URLs | 13.5% | **0%** | **0%** |
| Dedup name hazard | **Severe** (149× repeat) | Low | **Negligible** (3× max) |
| Post-filtering required | Heavy, and it fails | **None** | Moderate (~17%) |

*(All-sector León baseline for reference: 8.1% website, 20.0% email, 41.8% phone, 24.7% `raz_social`.)*

---

## 2B.4 Updated decision matrix

Supersedes §12 with Phase 2B evidence added. **§12 is left intact above as the Phase 2 record.**
States are feasibility assessments, **not commercial rankings**, and are used only where observed
evidence supports them.

| Criterion | Medical (Bajío) | Medical (CDMX/MTY/TJ) | Logistics (Bajío) | Architecture (León) |
|---|---|---|---|---|
| **SCIAN clarity** | **PARTIAL** — codes exact, ~95% over-inclusion | **PARTIAL** — identical structure, unchanged by geography | **GOOD** — 6 CONFIRMED, ~0% over-inclusion | **GOOD** — 2 CONFIRMED codes, ~17% contamination |
| **Submarket separability** | **LIMITED** — targets 2.69% of pool | **LIMITED** — 2.57–3.11%; *worsened* by 14–18% `SIN NOMBRE` in CDMX/MTY | **GOOD** — no separation needed | **GOOD** — not required; market ≈ SCIAN class |
| **Website coverage** | **LIMITED** — 10.7% León | **LIMITED** — 7.8% CDMX, 9.2% MTY, 14.8% TJ; none ≥30%, two below 15% | **GOOD** — 48.6–52.4% | **PARTIAL** — 23.2%, below `docs/02`'s 30% threshold |
| **Phone coverage** | **GOOD** — 54.0% | **PARTIAL** — 40.0–48.9% | **PARTIAL** — 32.4% | **PARTIAL** — 34.7% |
| **Email coverage** | **GOOD** as data / **PARTIAL** as channel (92% personal) | **GOOD** as data — 36.3–57.8% / **PARTIAL** as channel | **GOOD** — 65.4%, 79% corporate | **GOOD** — 56.8% |
| **Geographic fit** | **PARTIAL** — volume present, targets absent | **LIMITED** — largest markets in Mexico, yield unchanged; outside Verk's V1 geography | **PARTIAL** — good quality, low volume | **GOOD** — squarely in Verk's stated V1 geography |
| **Tier observability** | **PARTIAL** — proxies work, reveal 96.4% personas físicas | **PARTIAL** — `raz_social` 2–4× higher (8.5–16.9%) but ≥11 personas still 2.6–3.9% | **GOOD** — 89.8% `raz_social`, 54.8% ≥11p | **PARTIAL** — 35.8% `raz_social`, 15.8% ≥11p |
| **Discovery complexity** | **LIMITED** — needs keyword filter + directory exclusion + dedup guard | **LIMITED** — same, plus a `SIN NOMBRE` handling path | **GOOD** — SCIAN query only | **GOOD** — SCIAN query + light exclusion list |
| **Dedup safety** | **LIMITED** — 40.7% share a name | **LIMITED** — **56.0% in CDMX**; worse at scale | **GOOD** — repeats are real multi-site firms | **GOOD** — max repeat 3; 2 same-name+CP |
| **Volume at pilot scale** | **LIMITED** — ≈4 reachable target sites | **LIMITED** — ≈15 CDMX, ≈7 MTY, ≈9 TJ; ≈41 across all five cities | **PARTIAL** — ≈55 León, ≈150 León+Qro | **LIMITED** — ≈10 reachable in León |
| **Main limitation** | Target submarkets absent | **Same limitation, now shown to be structural rather than geographic** | Low absolute volume | **Pool of 95 establishments** |

### What Phase 2B changed

| | Before Phase 2B | After Phase 2B |
|---|---|---|
| Medical's limitation | Possibly a Bajío artifact (§11 Q7 explicitly left this open) | **Structural to SCIAN + DENUE.** Flat 2.57–3.47% target rate across five cities; website fill never exceeds 14.8%; reachability *falls* in the largest cities |
| `docs/03` C1 (geography contradiction) | Unresolved, and medical might have argued for leaving the Bajío | **The geographic argument for leaving the Bajío on medical's behalf is not supported by DENUE.** C1 remains a live commercial question for other reasons; this particular justification does not hold |
| Architecture | Untested — recommended as measurement #4 in §13 | **Measured.** Cleanest data of any market; smallest pool of any market |
| Generic-name dedup hazard (§11 #1) | Observed in León at 40.7% | **Worse at scale — 56.0% in CDMX.** Strengthens the case for the guard |

### Not assessed

The other two `docs/03` markets (`luxury_real_estate`, `corporate_legal`) remain unmeasured. All live
API behavior remains **UNVERIFIED** — §13's measurement #1 still stands as a Phase 3 precondition.
Reachability figures for CDMX, Monterrey and Tijuana rest on n=45 samples and carry the same error
bars flagged in §8; the León architecture figure is a full-population probe (n=22) and does not.

### No pilot selected

Per instruction, and because the choice is not forced by this evidence. Phase 2B narrows the field
but does not close it: logistics has the best data and thin volume; architecture has the cleanest
data, Verk's own geography, and the thinnest volume; medical has volume everywhere and target
submarkets nowhere. Whether to combine markets, combine cities, add a second source, or revise the
`docs/03` submarket definitions are all commercial decisions this document deliberately stops short
of making.

---

## 2B.5 Sources — Phase 2B

### Official INEGI data

- `https://www.inegi.org.mx/contenidos/masiva/denue/denue_09_csv.zip` — Ciudad de México
- `https://www.inegi.org.mx/contenidos/masiva/denue/denue_19_csv.zip` — Nuevo León
- `https://www.inegi.org.mx/contenidos/masiva/denue/denue_02_csv.zip` — Baja California

Edition and modification date verified independently in each ZIP's `metadatos_denue.txt`:
`MEX-INEGI.EEC2.05-DENUE-2026`, Modified `2026-05-20` — identical to the Guanajuato and Querétaro
files used in §1–§14. License: Términos de Libre Uso del INEGI.

### Observed API results

**None.** No token requested, no live API call made, per instruction. Every API statement in §2
remains documentation-sourced and **UNVERIFIED**.

### Observed data results

All Phase 2B figures derive from the five bulk CSVs: CDMX 462,732 · Nuevo León 211,349 ·
Baja California 139,208 · Guanajuato 296,441 · Querétaro 108,868 = **1,218,598 establishment
records**. Throwaway pandas scripts in the session scratchpad; not committed, not Prospect Engine
code; reproducible from the five public ZIPs.

### Manual observations

The full-population classification of all 95 León architecture establishments (2B.2) is manual
judgment against `docs/03` §3.4, labeled as such. The identification of `REVISTA ARQUITECTURA` as a
magazine, `CLEGIO DE ARQUTECTOS DE LEON` as a professional association, and `PERSIANAS DAJO` as
blinds retail is reading, not measurement.

### Commercial assumptions from docs/03

Used only to define what to measure. SCIAN codes and their CONFIRMED/PROBABLE status are reproduced
from `docs/03` §5 verbatim and were not reinterpreted. The target-submarket keyword list is unchanged
from §4. Where Phase 2B measurements contradict the original research's assumptions — notably the
expectation that fertility and cosmetic-surgery clinics would be discoverable in CDMX, Monterrey and
Tijuana — **the measurement is reported and the contradiction is left standing.**

---
---

# Phase 2C — Remaining Target-Market Tests

> Added 2026-09-23, after Phase 2 (§1–§14) and Phase 2B.
> **No previous content has been rewritten, reinterpreted or deleted.**
> `docs/01`, `docs/02`, `docs/03` untouched. No Prospect Engine code. No API token.
> No pilot selected. No market ranked.

## 2C.1 Scope and methodology

Measures the two `docs/03` markets never tested: **`luxury_real_estate`** and **`corporate_legal`**,
in **León, Guanajuato**.

### Methodology continuity

Identical to Phase 2 and 2B. Nothing was changed, and no threshold was moved.

| | Phase 2 / 2B | Phase 2C |
|---|---|---|
| Source | INEGI bulk open data, `denue_11_csv.zip` | **Same file, already local** |
| Edition | DENUE 05/2026, modified 2026-05-20 | **Same** |
| Geographic unit | `municipio == "León"` | **Same** |
| Fill-rate definition | non-null, non-empty, non-`"nan"` | **Same** |
| Domain extraction | strip scheme, strip `www.`, take host | **Same** |
| Directory/social exclusion | doctoralia, facebook, instagram, linktr, google., youtube, tiktok, wa.me | **Same**, plus real-estate portals (inmuebles24, vivanuncios, lamudi, propiedades.com, icasas, metroscubicos, easybroker) |
| Shared-host list | wixsite, wordpress.com, blogspot, negocio.site, mercadolibre, jimdo, weebly, godaddysites, business.site | **Same** |
| Reachability probe | HEAD, https-then-http, 8 s timeout, identifying UA | **Same probe**; see below for population vs sample |
| Name matching | accent-normalized uppercase substring, **no LLM** | **Same** |

**Reachability is a full-population measurement in both tests, not a sample.** Test C has 72 own
domains and Test D has 93 — both small enough to probe completely, as the instruction prefers. This
makes 2C's reachability figures **stronger** than the n=45 samples in §8 and 2B.1, and equal in kind
to the n=22 full probe of León architecture in 2B.2. Every figure below is labeled.

### SCIAN codes — taken verbatim from `docs/03`, not reinterpreted

**Test C** (`docs/03` §5.3): **531210** PROBABLE · **236112** NEEDS VALIDATION · **236111** NEEDS
VALIDATION. Excluded by `docs/03`: 531311, 531319 — measured for reference only, not in any pool
total, exactly as §3 did with 621111.

**Test D** (`docs/03` §5.5): **541110** PROBABLE · **541610** NEEDS VALIDATION · **541690** NEEDS
VALIDATION. Excluded by `docs/03`: 541620, 541120, 541190 — measured for reference only.

### The critical methodological rule, applied

`docs/03` §0 establishes that SCIAN encodes activity, not tier. It does **not** establish
`SCIAN population = Verk target market` for either market here. Accordingly:

- **SCIAN population** and **keyword-qualified population** are reported as two separate quantities
  throughout, never merged.
- Keyword analyses are labeled **SUPPLEMENTARY** and exist to answer *"can DENUE names express this
  concept at all?"* — not to produce a filtered target list.
- **No establishment is classified as luxury, premium or corporate by intuition.** Where the concept
  cannot be established from DENUE, the finding recorded is that it cannot be established.

This differs from the medical tests in §4 and 2B.1, and the difference is deliberate: there, the
keyword list came from `docs/03`'s own submarket names (`fertility_clinic`, `cosmetic_surgery`).
Here, `docs/03` supplies no keyword vocabulary for "luxury" or "corporate", because both are tier and
specialization attributes rather than submarkets. Inventing one would violate the rule.

---

## 2C.2 Test C — Luxury Real Estate

### Per-SCIAN measurements — León

| SCIAN | Official description | Status (docs/03) | n | Website | Web % | `raz_social` | Email | Phone | ≥11 personas |
|---|---|---|---|---|---|---|---|---|---|
| **531210** | Inmobiliarias y corredores de bienes raíces | **PROBABLE** | **164** | 51 | **31.1%** | 68.9% | 49.4% | 32.9% | 17.1% |
| **236111** | Edificación de vivienda unifamiliar | **NEEDS VALIDATION** | **96** | 20 | 20.8% | 81.2% | 55.2% | 16.7% | **57.3%** |
| **236112** | Edificación de vivienda multifamiliar | **NEEDS VALIDATION** | **9** | 5 | 55.6% | 66.7% | 66.7% | 22.2% | 55.6% |
| *531311* | *Servicios de administración de bienes raíces* | *EXCLUDED* | *82* | *18* | *22.0%* | *74.4%* | *50.0%* | *35.4%* | *20.7%* |
| *531319* | *Otros servicios relacionados* | *EXCLUDED* | *47* | *9* | *19.1%* | *36.2%* | *59.6%* | *42.6%* | *6.4%* |

### Pool measurements — León (included codes only)

| # | Metric | Value |
|---|---|---|
| 1 | **Total SCIAN pool** | **269** |
| 2 | Records with website | **76** |
| 3 | **Website fill %** | **28.3%** |
| 4 | Unique domains | **72** |
| 5 | **Reachable websites** | **49 of 72 — 68% (FULL POPULATION PROBE)** |
| 6 | Verified target-market records | **CANNOT BE ESTABLISHED — see below** |
| 7 | Reachable target-market websites | **CANNOT BE ESTABLISHED** |
| 8 | `raz_social` % | **73.2%** |
| 9 | `correoelec` % | **52.0%** |
| 10 | ≥11 employees | **32.7%** |
| 11 | `SIN NOMBRE` / generic | 14 (5.2%) |
| 12 | Most repeated names | `EDIFICACIÓN DE VIVIENDA UNIFAMILIAR SIN NOMBRE` (8) · `INMOBILIARIA` (4) · `CASAS YES` (3) · `CIUDAD MADERAS` (2) |
| 13 | Duplicate-name hazard | **Low** — 21 share a name (7.8%); **2** share name + postal code |
| 14 | Directory/portal URL % | **0 of 72 domains (0.0%)** |
| 15 | Shared-platform contamination | **0** |
| 16 | Post-filter population | **Not applicable — no sanctioned filter exists (see below)** |
| 17 | Obvious contamination | See below |
| 18 | Sub-activity distinction | See below |

Phone (26.8%) is the lowest of the pool's contact fields; coordinates, postal code and colonia are
100% as in every other market.

### Item 6 — why "luxury" cannot be established from DENUE

`docs/03` §5.3 states 531210 "covers **every** real estate agency and broker in Mexico with no tier
distinction whatsoever. The luxury filter is entirely post-discovery." Measurement confirms this and
adds a second, sharper finding.

**SUPPLEMENTARY — tier wording declared in establishment names (a word count, not a classification):**

| Wording | Matches | % of 269 |
|---|---|---|
| LUXURY / LUJO / PREMIUM / EXCLUSIV | **1** | **0.37%** |
| BOUTIQUE | **0** | **0.00%** |
| International prestige/franchise brands (REMAX, CENTURY 21, COLDWELL, SOTHEBY, KELLER, ENGEL) | **2** | 0.74% |

**Luxury is not merely unclassified by SCIAN — it is almost never self-declared in the establishment
name either.** One record in 269 uses any premium wording. Two carry an international franchise
brand (`KW LEON NORTE` — Keller Williams; `OBREGON &OBREGON`, whose domain is
`century21obregon.com.mx`), and `docs/03` Q18 explicitly leaves franchise treatment unresolved.

`docs/03` §6 and §9.3 identify colonia/postal code restricted to named enclaves as the only
discovery-time tier handle. **León is not among the enclaves `docs/03` names** (Polanco, San Pedro
Garza García, San Miguel de Allende, Los Cabos, Riviera Maya). There is therefore **no
`docs/03`-sanctioned tier filter available in León**, and none was invented.

**What additional signal would be required to identify premium/luxury:** listing prices or portfolio
value (nowhere in DENUE); prestige-directory membership such as LuxuryEstate.com or AMPI, which
`docs/03` §9.3 names as the research's actual primary source; brand recognition; or website content
analysis — which is a *post-audit* signal, arriving two pipeline stages after discovery and therefore
unable to filter discovery at all.

**Conclusion for item 6: `luxury_real_estate` cannot be operationalized through DENUE alone.** The
269 records are a **potentially relevant population**, not a target population. The 49 reachable sites
are potentially relevant sites. No subset of them can be called luxury on this evidence.

### Item 18 — sub-activity distinction

The three included codes describe **three different businesses**, and the data separates them:

| | Brokers (531210) | Developers/builders (236111 + 236112) |
|---|---|---|
| n | 164 | 105 |
| `raz_social` | 68.9% | **80.0%** |
| ≥11 personas | 17.1% | **57.1%** |
| Website | 31.1% | 23.6% |

Developers are markedly larger and more incorporated; brokers have better web presence. `docs/03` Q7
asks whether premium developers classify under 531210 or the 236xxx codes. **Evidence: both.** Among
531210 records with a website, `APC DESARROLLOS`, `DESARROLLOS ANTA CAPITAL`,
`DESARROLLOS RESIDENCIALES DE LEON`, `QDI CONSTRUCTORA` and `CONSTRUCTORA GRUPO IGUSA` are clearly
development businesses filed under the broker code. The two populations overlap in practice.

**SUPPLEMENTARY name-based activity separation** (names carrying an activity word):

| Wording | Matches | % of 269 |
|---|---|---|
| INMOBILIARIA / BIENES RAICES / REALTY / CORREDOR | 81 | 30.1% |
| CONSTRUCTORA / DESARROLL / EDIFICA / URBANIZ | 49 | 18.2% |
| ADMINISTRACION / RENTA / ARRENDA | 7 | 2.6% |
| ARQUITECT *(overlap with `architecture_design`, 541310)* | 5 | 1.9% |

Roughly **49% of names carry no activity word at all**, so name-based separation of broker vs.
developer is partial at best. The SCIAN code is the better separator, and `docs/03` §5.3's
NEEDS VALIDATION on 236111/236112 is now **partially resolved**: the codes are real and populated,
but they do not cleanly own the developer population.

Property managers (531311) and other related services (531319) are `docs/03`-excluded and were not
counted; together they are a further **129 records** in León — meaning the excluded population is
nearly half the size of the included one.

### Item 17 — contamination observed

Reading the 51 named 531210 records that carry a website:

| Contamination type | Examples |
|---|---|
| **Not a real-estate business at all** | `UNIDAD CLINICA LEON` → `hospitalangeles.com` (a hospital) · `PLAZA GALERIAS LAS TORRES` (shopping centre) · `SMART OFICE` (office space) · `MEJORES LOCALES COMERCIALES` (commercial units) |
| **Sales booths / showrooms rather than companies** | **7 records (2.6%)** — `CASETA DE VENTAS DE INMOBILIARIA CENTAURI`, `ISLA DE EXIBICION DESARROLLO RESIDENCIAL LA VALENCIANA`, `ISLA PROMORTA DE CASAS CIUDAD MADERAS`, `OFICINA DE VENTA QDI`, `OFICINA DE VENTAS GRUPO GP` |
| **Named development, not the developer** | `EL MOLINO RESIDENCIAL Y GOLF`, `RESIDENCIAL TORRE LAR`, `ZANDA RESIDENCIAL`, `RESIDENCIAL RUBI CONDOMINIOS` — the *project* is the establishment |
| **Malformed URLs** | 3 of 76 (3.9%): `WWW.QDI.COM.MCX`, `VIVABOX.WWW`, `WWW.GALERIASLASTORRES.COM4777761764` |

The sales-booth pattern is new and does not appear in any previously measured market. A mall kiosk
selling `CIUDAD MADERAS` units is an establishment of a developer, not a prospect — and its `www`
points at the developer's corporate site. This is a **multi-site pattern**, the kind `docs/01`'s
dedup exists to collapse, and it is the reason `CIUDAD MADERAS` appears twice under different
establishment names.

---

## 2C.3 Test D — Corporate Legal

### Per-SCIAN measurements — León

| SCIAN | Official description | Status (docs/03) | n | Website | Web % | `raz_social` | Email | Phone | ≥11 personas |
|---|---|---|---|---|---|---|---|---|---|
| **541110** | Bufetes jurídicos | **PROBABLE** | **436** | 55 | **12.6%** | **18.8%** | 51.1% | 43.8% | **4.8%** |
| **541610** | Servicios de consultoría en administración | **NEEDS VALIDATION** | **105** | 36 | **34.3%** | **64.8%** | 51.4% | 31.4% | **19.0%** |
| **541690** | Otros servicios de consultoría científica y técnica | **NEEDS VALIDATION** | **9** | 4 | 44.4% | 66.7% | 66.7% | 22.2% | 11.1% |
| *541120* | *Notarías públicas* | *EXCLUDED* | *70* | *10* | *14.3%* | *10.0%* | *77.1%* | *35.7%* | *25.7%* |
| *541190* | *Servicios de apoyo para trámites legales* | *EXCLUDED* | *35* | *5* | *14.3%* | *34.3%* | *51.4%* | *40.0%* | *14.3%* |
| *541620* | *Consultoría en medio ambiente* | *EXCLUDED* | *9* | *5* | *55.6%* | *77.8%* | *55.6%* | *77.8%* | *44.4%* |

### Pool measurements — León (included codes only)

| # | Metric | Value |
|---|---|---|
| 1 | **Total SCIAN pool** | **550** |
| 2 | Records with website | **95** |
| 3 | **Website fill %** | **17.3%** |
| 4 | Unique domains | **93** |
| 5 | **Reachable websites** | **51 of 93 — 55% (FULL POPULATION PROBE)** |
| 6 | Target-market records | **CANNOT BE ESTABLISHED — see below** |
| 7 | Reachable target-market websites | **CANNOT BE ESTABLISHED** |
| 8 | `raz_social` % | **28.4%** |
| 9 | `correoelec` % | **51.5%** |
| 10 | ≥11 employees | **7.6%** |
| 11 | `SIN NOMBRE` / generic | **61 (11.1%)** |
| 12 | Most repeated names | **`DESPACHO JURIDICO` (57)** · **`DESPACHO JURIDICO SIN NOMBRE` (34)** · `DESPACHO DE ABOGADOS` (11) · `DESPACHO DE ABOGADOS SIN NOMBRE` (6) |
| 13 | **Duplicate-name hazard** | **SEVERE — 124 share a name (22.5%); 80 share name + postal code** |
| 14 | Directory/portal URL % | 0 of 93 (0.0%) |
| 15 | Shared-platform contamination | **1** — `serra-abogados.negocio.site` |
| 16 | Post-filter population | **Not applicable — no sanctioned filter exists (see below)** |
| 17 | Obvious contamination | See below |
| 18 | Practice-area separation | See below |

### Item 6 and 18 — why "corporate" cannot be established from DENUE

`docs/03` §5.5 states 541110 "covers every practice from a Legal 500 corporate firm to a two-person
litigation office. Tier is invisible." Measurement confirms it.

**SUPPLEMENTARY — practice-area wording in establishment names (a word count, not a classification):**

| Practice area | Matches | % of 550 |
|---|---|---|
| CORPORATIVO / EMPRESARIAL / MERCANTIL | **30** | **5.5%** |
| FISCAL / TRIBUTARIO | 6 | 1.1% |
| LABORAL | 9 | 1.6% |
| CIVIL | 2 | 0.4% |
| PENAL | 1 | 0.2% |
| FAMILIAR | 1 | 0.2% |
| MIGRATORIO | 1 | 0.2% |
| PROPIEDAD INTELECTUAL / PATENTES / MARCAS | **0** | **0.00%** |
| **COMPLIANCE / CUMPLIMIENTO** | **0** | **0.00%** |
| *(generic: DESPACHO / ABOGAD / JURIDIC / BUFETE / LEGAL)* | *368* | *66.9%* |
| **ANY specialization word (excluding generic)** | **47** | **8.55%** |

**91.45% of the pool declares no practice area whatsoever.** Two-thirds carry a generic legal word
and nothing more. `docs/03`'s two legal submarkets fare differently but both fail: `corporate_law_firm`
is nameable for at most 5.5% of records, and **`compliance_consultancy` is nameable for exactly zero**
— the words "compliance" and "cumplimiento" do not appear in a single León establishment name across
all 550 records.

**Conclusion for item 6: DENUE cannot distinguish corporate legal from general legal services.** The
550 records are a **potentially relevant population**. "Corporate" is a client and service
specialization, not a SCIAN activity, and León's DENUE data does not express it. No filter was
invented.

**What additional signal would be required:** ranking-directory membership (The Legal 500, Chambers) —
which `docs/03` §9.5 identifies as the research's own primary source for this market and which it
already calls "a genuinely good tier signal but not DENUE"; practice-area content on the firm's
website (post-audit, too late for discovery); or client-base information, which is not public.

### The 541110 / 541610 split — `docs/03` Q8 answered

The PROBABLE code and the NEEDS VALIDATION codes describe **structurally different populations**:

| | 541110 (bufetes) | 541610 + 541690 (consultoría) |
|---|---|---|
| n | 436 | 114 |
| `raz_social` | **18.8%** | **65.0%** |
| ≥11 personas | **4.8%** | 18.4% |
| Website | **12.6%** | 35.1% |

**541110 behaves almost exactly like the medical consultorios of §4** — personas físicas, 0–5
employees, ~12% website fill. 541610 behaves like an incorporated business population.

But reading the 36 named 541610 records that carry a website shows **541610 is not compliance
consulting**. Observed members include `JAFRA` (cosmetics direct sales), `MINERALES BAR`,
`OFICINA DE LAS DUYAS` → `churrerialasduyas.com` (a churrería), **`HAPAG LLOYD MEXICO`** (a global
shipping line — arguably `logistics_b2b`), `RESUELVE TU DEUDA` (debt settlement),
`OFICINAS MARKETING DIGITAL LIEVANT STUDIO` (a marketing agency), `DELOITTE LEON` and `JA DEL RIO`
(accounting/advisory), plus multiple HR and actuarial consultancies.

**`docs/03` Q8 asked where compliance consultancies classify — under 541110, 541610 or 541690.**
Evidence: **none of the three.** 541610 is a catch-all for corporate services of every description
and does not represent `compliance_consultancy` in any usable sense. `docs/03` §5.5's
NEEDS VALIDATION status on 541610/541690 is resolved in the negative.

### Item 17 — contamination observed

| Contamination type | Examples |
|---|---|
| **Non-commercial / government** | `REPRESENTACION GRATUITA EN MATERIA CIVIL Y FAMILIAR` → `sg.guanajuato.gob.mx` (a **state government** office) · `SIJUFOR` → `.org` · `CNEMCO.ORG` |
| **Not a law firm** | `CORREDURIA PUBLICA 6` (correduría — a distinct regulated function, like the excluded notarías) · `BAKERTILLY` (accounting) · `EMPRESA DE TRANSMISORES DISPERSORES DE DINERO` (money transmitter) |
| **Filed as legal, operating as something else** | `CABEZA DE VACA HERRERA ABOGADOS` → `cvhbienesraices.com` · `DESPACHO BIENES RAICES AYLEN TU FUTURO` — both real-estate businesses under 541110 |
| **541610 cross-market contamination** | `HAPAG LLOYD MEXICO` (shipping), `JAFRA` (cosmetics), a churrería, a marketing agency |
| **Malformed URLs** | 3 of 95 (3.2%): `WWW.BARRONYASOCIADOS` (no TLD), `WWW.DELOITTE.COM/MX`, `WWW.OMARSOTOESTRATEGIAS.NEGOCIO.SYTE` |

### Duplicate-name hazard — the worst measured in any market

**80 records share both an establishment name and a postal code.** `DESPACHO JURIDICO` alone appears
57 times, `DESPACHO JURIDICO SIN NOMBRE` 34 times.

This reproduces §11 finding #1 in a second market, and in a harder form. In medical, §4 measured 1,168
same-name-plus-postal-code records out of 4,325 (**27.0%**); here it is 80 of 550 (**14.5%**) — lower
in absolute proportion, but concentrated in a pool small enough that `docs/01`'s tier-4 rule
("name similarity > 0.85 AND within 200 m → auto-merge") could collapse a substantial share of León's
law firms into a handful of entities. Legal practices cluster in the same downtown blocks, so the
200 m proximity condition is met routinely.

**The generic-name dedup guard recommended in §11 finding #1 is not a medical-specific fix.** It is
required by at least two of the five markets measured.

---

## 2C.4 León comparison — all five tested markets

Same city, same DENUE edition, same methodology. **No ranking is implied; the rows are ordered as the
markets were tested.**

| Metric | Medical | Logistics | Architecture | **Luxury Real Estate** | **Corporate Legal** |
|---|---|---|---|---|---|
| **SCIAN pool** | 2,307 | 185 | 95 | **269** | **550** |
| **Website fill** | 10.7% | **48.6%** | 23.2% | **28.3%** | **17.3%** |
| Unique own domains | 108 | 75 | 22 | **72** | **93** |
| **Reachable websites** | ≈55 *(51%, n=45 sample)* | ≈55 *(73%, n=45 sample)* | 10 *(45%, FULL)* | **49 *(68%, FULL)*** | **51 *(55%, FULL)*** |
| **Target population** | 62 *(2.69% — keyword)* | 185 *(100% — SCIAN)* | ≈63 *(66% — manual)* | **Cannot be established** | **Cannot be established** |
| **Target reachable** | ≈4 | ≈55 | ≈7 | **n/a — 49 potentially relevant** | **n/a — 51 potentially relevant** |
| `raz_social` | 4.4% | **91.9%** | 35.8% | **73.2%** | **28.4%** |
| `correoelec` | 44.7% | **65.4%** | 56.8% | **52.0%** | **51.5%** |
| Phone | **54.0%** | 32.4% | 34.7% | 26.8% | 41.1% |
| ≥11 personas | 3.8% | **60.5%** | 15.8% | **32.7%** | 7.6% |
| **Directory contamination** | **13.5%** | 0% | 0% | **0%** | **0%** |
| Shared-host contamination | 2 | 0 | 0 | **0** | **1** |
| Malformed URLs | 3.5% | 3.9% | — | **3.9%** | **3.2%** |
| **Dedup hazard** | **Severe** *(149× repeat; 1,168 name+CP)* | Low | Negligible *(3× max)* | **Low** *(8× max; 2 name+CP)* | **SEVERE** *(57× repeat; 80 name+CP)* |
| **Primary limitation** | Target submarkets absent (≈4 reachable) | Low absolute volume (185) | Pool of 95 (≈10 reachable) | **Tier invisible — luxury undeclared in 99.6% of names** | **Specialization invisible — 91.5% declare no practice area; worst dedup hazard** |

*León all-sector baseline for reference: 8.1% website, 20.0% email, 41.8% phone, 24.7% `raz_social`,
8.0% ≥11 personas.*

Every market in this table reaches 100% on coordinates, postal code and colonia.

---

## 2C.5 What Phase 2C establishes

### A. Findings about DENUE representation

1. **DENUE represents activity well and positioning not at all — now demonstrated on two further
   markets.** `docs/03` §0 predicted this. Phase 2C measures it: "luxury" appears in 0.37% of real
   estate names, "boutique" in 0.00%, "compliance" in 0.00% of legal names, and any legal practice
   area in 8.55%.
2. **A `PROBABLE` SCIAN code and a `NEEDS VALIDATION` one can describe entirely different
   populations.** 541110 (PROBABLE) is 18.8% incorporated and 12.6% online; 541610 (NEEDS VALIDATION)
   is 64.8% and 34.3%. Reading a pool total across codes of differing status averages away a real
   structural split. The same applies to Test C's brokers vs. developers (17.1% vs 57.1% at ≥11
   personas) and, in §4, to medical consultorios vs. hospitals.
3. **`raz_social` continues to behave as §7 described, across all five markets.** León: 91.9%
   logistics · 73.2% real estate · 35.8% architecture · 28.4% legal · 4.4% medical. It is now the
   single most consistent discriminator found in this entire spike.
4. **The generic-name dedup hazard is not market-specific.** It appears severely in two of five
   markets (medical, legal), and in both the repeated string is a copy of the activity description.
   §11 finding #1 is strengthened.
5. **Website-field quality is uniformly good where a website exists.** Zero directory contamination
   in four of five markets; medical's 13.5% remains the sole outlier. Malformed URLs hold steady at
   3.2–3.9% everywhere, consistent with §8.
6. **A new establishment-type pattern appears**: sales booths and named developments registered as
   separate establishments pointing at a parent company's domain (2.6% of the Test C pool). A
   multi-site/dedup concern, not a data-quality defect.

### B. Findings about the actual target markets

1. **`luxury_real_estate` cannot be operationalized through DENUE alone in León.** 269 potentially
   relevant records and 49 reachable sites exist, and none of them can be identified as luxury on
   DENUE evidence. Separately, `docs/03` names no León enclave, so even its own colonia-based handle
   is unavailable here.
2. **`corporate_legal` cannot be separated from general legal services in León.** 550 potentially
   relevant records, 51 reachable sites, 91.45% declaring no practice area.
3. **`compliance_consultancy` has no DENUE representation at all.** Zero name matches; 541610 is a
   catch-all containing shipping lines, cosmetics distributors and a churrería.
4. **Both markets have materially better *business-quality* signals than medical.** Real estate:
   73.2% `raz_social`, 32.7% ≥11 personas, 68% reachability — the highest reachability measured in
   any market in any phase. Legal: weaker (28.4%, 7.6%) and dominated by the 541110 sole-practitioner
   population.
5. **Neither market's limitation is volume in the way architecture's is.** Test C yields 49 reachable
   sites and Test D 51 — comparable to logistics' ≈55 and medical's ≈55, and roughly 5× architecture's
   10. The limitation is that nobody can say which of those sites belong to the market as `docs/03`
   defines it.

### C. Questions that remain unanswered

1. Whether a **post-audit** tier signal (site quality, listing prices, English content) could
   recover luxury or corporate positioning after discovery. Not tested; `docs/01` places website
   audit at Phase 6, two stages after discovery, so it cannot filter discovery regardless.
2. Whether **LuxuryEstate.com / AMPI** (real estate) and **Legal 500 / Chambers** (legal) are
   workable as sources. `docs/03` §9.3 and §9.5 name them as the research's own primaries. Untested.
3. Whether `luxury_real_estate` behaves differently in a `docs/03`-named enclave. One reference point
   was measured — **San Miguel de Allende, which is in Guanajuato and is named in `docs/03` §6**:
   531210 there shows **54.5% website fill** against León's 31.1%, from a pool of 44. Suggestive of a
   real enclave effect; far too small to conclude anything, and offered only as an observation.
4. Whether the 541110/541610 split means `corporate_legal` should be redefined around incorporated
   entities rather than around the word "corporate". A `docs/03` question, not a measurement.
5. **All live DENUE API behavior** — unchanged from §13 and 2B.4.

### Scope statement

**This experiment evaluates DENUE as a discovery source. It does not measure the Mexican market.**

There are certainly luxury brokerages and corporate law firms in León. Some are very likely among the
49 and 51 reachable sites measured. The finding is narrower and entirely about tooling: **DENUE does
not carry the information needed to tell which ones they are at discovery time.** Nothing here
supports or refutes the commercial attractiveness of either market — consistent with the scope limits
stated in §11 Q7 and 2B.1.

---

## 2C.6 Updated open questions

Only questions directly affected by Phase 2C. `docs/03` and previous sections are unmodified; this
records what the evidence now says about them.

### `docs/03` §12 questions

| # | Question | Status after 2C |
|---|---|---|
| **Q7** | Do premium developers classify under 531210, 236111/236112, or vary by firm? | **Partially answered: they vary by firm.** Both code groups are populated in León (531210 n=164, 236xxx n=105) and named development businesses appear under the broker code. The two overlap; neither cleanly owns the population |
| **Q8** | Where do compliance consultancies classify — 541110, 541610, or 541690? | **Answered, in the negative: none of them.** Zero "compliance/cumplimiento" name matches in 550 records. 541610 is a catch-all containing a shipping line, a cosmetics distributor and a churrería |
| **Q10** | Should `luxury_real_estate` and `architecture_design` merge? | **New evidence, not a resolution.** 1.9% of Test C names contain ARQUITECT, and Querétaro's real-estate pool contains `AGUILERA ARQUITECTURA` and `MG ARQUITECTOS`. Real overlap exists. But the two differ sharply on size (269 vs 95) and structure (73.2% vs 35.8% `raz_social`). Still a commercial decision |
| **Q11** | Should `compliance_consultancy` be dropped? | **Strong evidence in favor.** No SCIAN home, no name expression, no measurable population. The strongest empirical case for dropping anything in the taxonomy |
| **Q15** | No reliable `premium_positioning` definition | **Confirmed and sharpened.** Not only is tier absent from SCIAN, it is absent from establishment names: 0.37% luxury wording, 0.00% boutique. The signal does not exist in DENUE at any level |
| **Q19** | Validate the research's lead-volume estimates against DENUE? | **New data point, no conclusion drawn.** The research estimated +5,000 luxury real-estate offices and +8,000 legal units nationally. León shows 269 and 550 *untiered* records. Not comparable — national vs municipal, tiered vs untiered — and no extrapolation is made, consistent with §6 |

### `docs/04` questions

| # | Question | Status after 2C |
|---|---|---|
| **§11 Q1** (submarket separation) | **Extended to two more markets, both negative.** Neither luxury nor corporate specialization is separable. Of the five markets tested, only logistics separates cleanly at discovery time |
| **§11 Q2** (tier observability) | **Extended.** `raz_social` + estrato work as proxies for *incorporation and size*, now across five markets. They do not recover *prestige*. The distinction is now measured rather than asserted |
| **§11 Q3** (website coverage) | **Two new values, both below `docs/02`'s 30% threshold**: real estate 28.3%, legal 17.3%. Real estate is the closest any market has come to the threshold without meeting it. By `docs/02`'s own rule, domain resolution becomes a required component for both |
| **§11 Q9** (what a second source must supply) | **Two entries added**: prestige-directory membership for real estate (LuxuryEstate/AMPI) and for legal (Legal 500/Chambers) — both named by `docs/03` as the research's own primary sources for those markets |
| **§11 Q10 / finding #1** (dedup guard) | **Strengthened.** Now required by two of five markets. Legal has 80 same-name-plus-postal-code records; medical has 1,168. In both, the repeated string copies the activity description |

### Unchanged

`docs/01` Open decision #1 (ratings) — neither market tested here supplies ratings, as expected.
`docs/01` Open decision #6 (LFPDPPP) — Test D's 541110 population is 81.2% personas físicas, so §9's
observation about personal data in `correoelec` likely extends to legal; not measured, not asserted.

---

## 2C.7 Recommendation for the next research step

**No pilot selected. No market ranked.** What follows is what evidence is still required.

### The empirical DENUE feasibility matrix is now complete

All five `docs/03` markets have been measured in León with one methodology, plus medical across four
additional cities and architecture/real-estate/legal reference points in Querétaro, CDMX and San
Miguel de Allende. **1,218,598 establishment records across five states.** No further market-coverage
measurement is needed to answer the question this spike was set.

### The one remaining technical requirement, re-checked against the documents

`docs/02` Phase 2 requires registering for a token and verifying rate limits and pagination; §13
recorded both as **FAIL**. `docs/02` Phase 3 (`Discovery: DENUE → discovery_raw`) specifies retry with
backoff on 429/5xx, rate limiting configured from `sources.yaml`, and an idempotency check that
re-running a query returns `{"new": 0}`. **None of those can be implemented or tested against a
source whose live behavior is unverified.**

So yes — the documents still support it. **The remaining requirement before Phase 3 is live API
verification:** authentication, pagination semantics, rate limits, response structure versus the
42-column bulk file, error behavior, and reproducibility of an identical query. It requires an INEGI
token, which requires registration with a Verk email address — **not requested here, per
instruction.**

### Two research questions the evidence newly raises

Neither is a pilot decision; both are cheap and both are now better motivated than before.

1. **Domain-resolution feasibility.** `docs/02`'s own rule makes it mandatory below 30% website fill.
   **All five markets are now below 30%** — medical 10.7%, legal 17.3%, architecture 23.2%, real
   estate 28.3% — except logistics at 48.6%. This was listed as measurement #3 in §13 for medical
   alone; it now applies to four of five markets and is the single highest-leverage unmeasured item.
2. **Whether a second source can supply tier.** Three of five markets fail on a tier or specialization
   attribute that `docs/03` itself says comes from a directory DENUE is not: LuxuryEstate/AMPI,
   Legal 500/Chambers, and (for medical) the Google Maps ratings of `docs/01` Open decision #1. These
   are three instances of one question, and answering it once may resolve all three.

### Still not measured

The §13 items not superseded: full-population reachability for the sampled markets (medical in four
cities, logistics), and re-downloading DENUE in ~6 months to quantify staleness. Neither blocks
Phase 3.

---

## 2C.8 Sources — Phase 2C

### Official INEGI data

`https://www.inegi.org.mx/contenidos/masiva/denue/denue_11_csv.zip` (Guanajuato) and
`denue_22_csv.zip` (Querétaro) — **the same files used in §1–§14**, edition
`MEX-INEGI.EEC2.05-DENUE-2026`, modified 2026-05-20. No new downloads were required.
License: Términos de Libre Uso del INEGI.

### Observed API results

**None.** No token requested, no live API call made, per instruction.

### Observed data results

All Test C and Test D figures derive from the León subset (92,103 establishments) of the Guanajuato
file, with Querétaro municipio and San Miguel de Allende as reference points. Reachability figures are
**full-population probes** (72 and 93 domains), explicitly distinguished from the n=45 samples used in
§8 and 2B.1. Throwaway pandas scripts in the session scratchpad; not committed, not Prospect Engine
code.

### Manual observations

The contamination readings in 2C.2 and 2C.3 — `UNIDAD CLINICA LEON` as a hospital,
`PLAZA GALERIAS LAS TORRES` as a shopping centre, `sg.guanajuato.gob.mx` as a government office,
`HAPAG LLOYD MEXICO` as a shipping line, `OFICINA DE LAS DUYAS` as a churrería, `CORREDURIA PUBLICA 6`
as a distinct regulated function — are reading, not measurement, and are labeled as judgment.

### Commercial assumptions from docs/03

SCIAN codes and their PROBABLE / NEEDS VALIDATION / EXCLUDED status are reproduced verbatim from
`docs/03` §5.3 and §5.5 and were not reinterpreted. `docs/03` §3.3 and §3.5 supplied the Include/
Exclude definitions; §6 and §9 supplied the enclave and discovery-source context. **No keyword filter
was treated as a target-market definition**, and where `docs/03` supplies no vocabulary for a concept,
none was invented — the absence is reported as the finding.

---
---

# Phase 2D — Domain Resolution and Second-Source Feasibility

> Added 2026-09-24, after Phases 2, 2B and 2C.
> **All previous content preserved exactly.** `docs/01`, `docs/02`, `docs/03` untouched.
> No Prospect Engine code. No DENUE API token. No pilot selected. No market ranked.

## 2D.1 Scope and methodology

Answers the two questions 2C.7 identified: **(A)** is low DENUE website fill recoverable through
domain resolution, and **(B)** can a second source supply the tier/specialization attributes DENUE
cannot represent.

### Samples

**Test A.** 150 León establishments, 30 per market, drawn from records **without a usable DENUE
website URL** with `pandas.DataFrame.sample(random_state=2026)` — deterministic random, seed recorded,
no bias toward recognizable companies. The without-website subpopulations these were drawn from:

| Market | León pool | Without website | % |
|---|---|---|---|
| medical | 2,307 | 2,060 | 89.3% |
| logistics | 185 | 95 | 51.4% |
| architecture | 95 | 73 | 76.8% |
| luxury_real_estate | 269 | 193 | 71.7% |
| corporate_legal | 550 | 455 | 82.7% |

**Test B.** Sources named in `docs/03` only. Matching tested against the same León pools.

### Evidence sources and limits

Test A used public search results, public business listings, and first-party sites reached from them.
**No aggressive scraping, no CAPTCHA bypass, no proxies, no personal-profile scraping, no contact
enrichment.** Domain discovery only. All web research is labeled as such and kept separate from
measurements computed on the local DENUE files.

### Confidence definitions

| Class | Definition |
|---|---|
| **A** | First-party domain confidently found — name matches and the site is the business's own |
| **B** | Website found, ownership confidence insufficient — e.g. several candidate domains, or a locality mismatch |
| **C** | Only third-party profile/listing presence (Doctoralia, LinkedIn, Facebook, Kompass, Sección Amarilla). **Directories are not first-party domains** |
| **D** | No credible web presence found |
| **E** | Ambiguous, or insufficient identifying evidence to form a query at all |

### The limitation that shapes Test A

**Externally researching 150 establishments one at a time was not achievable within this phase.**
Rather than reduce every market to an unusably small n or silently pad with estimates, Test A reports
three distinct bodies of evidence, each labeled:

1. **A deterministic identifiability triage over all 150** — computed locally, no research.
2. **An intra-DENUE recovery measurement over the complete León population** (2,876 records without a
   website) — computed locally, no research.
3. **Case-by-case external research on n=24** — 3–8 per market. **Small. Per-market rates from it are
   indicative, not precise**, and are never extrapolated to the population.

Where the three agree, the finding is reported as solid. Where only (3) speaks, it is labeled as a
small sample.

---

## 2D.2 Test A — Domain Resolution

### A.1 Identifiability triage — can a query even be formed?

Deterministic rule applied to all 150: a record is **resolvable-in-principle** if it has a
`raz_social`, **or** a `nom_estab` that is non-generic (normalized form occurring ≤2× across all
92,103 León records, and not containing `SIN NOMBRE`). Otherwise no query identifies it.

| Market | n | Has `raz_social` | Non-generic name | **Resolvable-in-principle** | Unresolvable (E by construction) |
|---|---|---|---|---|---|
| medical | 30 | **1** | 19 | 19 (63%) | **11 (37%)** |
| logistics | 30 | **27** | 24 | **29 (97%)** | 1 (3%) |
| architecture | 30 | 7 | 26 | 26 (87%) | 4 (13%) |
| luxury_real_estate | 30 | **21** | 27 | **28 (93%)** | 2 (7%) |
| corporate_legal | 30 | 8 | 25 | 25 (83%) | 5 (17%) |
| **Aggregate** | **150** | 64 | 121 | **127 (84.7%)** | 23 (15.3%) |

**Resolvable-in-principle is an upper bound, not a prediction.** The external research below shows
the gap between being searchable and being findable is large, and differs sharply by market.

Note the `raz_social` column: 27/30 in logistics and 21/30 in real estate, against **1/30 in
medical**. §7's tier proxy is also the resolution key.

### A.2 Intra-DENUE recovery — before going outside at all

A record with no `www` may share an operator with another León record that has one. Measured over the
**complete** without-website population (2,876 records), no external research:

| Market | No website | via `raz_social` | via non-generic `nom_estab` | **Total** | % |
|---|---|---|---|---|---|
| medical | 2,060 | 2 | 12 | 14 | **0.7%** |
| logistics | 95 | **16** | 1 | **17** | **17.9%** |
| architecture | 73 | 0 | 0 | 0 | **0.0%** |
| luxury_real_estate | 193 | 8 | 0 | 8 | 4.1% |
| corporate_legal | 455 | 0 | 0 | 0 | **0.0%** |
| **Aggregate** | **2,876** | **26** | **13** | **39** | **1.4%** |

Recovered examples: `AUTOTRANSPORTES DE CARGA TRESGUERRAS` → `tresguerras.com` ·
`PAQUETERIA CASTORES` → `castores.com.mx` · `CASAS YES` → `casasyes.com` ·
`CLINICA DENTAL DENTALIX` → `dentalix.com.mx`.

#### The most important methodological result in this phase

The same join **without** the generic-name guard reports **608 recoveries (21.1%)** instead of 39
(1.4%). **94% of the apparent recovery is false.**

The unguarded join produces, among others, **89 different law firms all named `DESPACHO JURIDICO`
assigned the single domain `guerreromendezabogados.com.mx`**, and 480 medical records assigned
domains belonging to unrelated practices sharing a generic name.

This is §11 finding #1 arriving from a second direction. The generic-name guard is not only a dedup
concern — **any name-keyed enrichment join needs it**, or it will confidently attach wrong domains to
hundreds of records. Both numbers are reported so the difference is visible.

### A.3 External research — case-by-case (small n, labeled)

| Market | **n** | A | B | C | D | E | **A/n** | **(A+B)/n** |
|---|---|---|---|---|---|---|---|---|
| medical | **3** | 0 | 0 | 1 | 2 | 0 | **0%** | **0%** |
| logistics | **8** | **5** | 0 | 1 | 2 | 0 | **63%** | **63%** |
| architecture | **4** | 0 | 0 | 0 | 4 | 0 | **0%** | **0%** |
| luxury_real_estate | **5** | **3** | 0 | 0 | 2 | 0 | **60%** | **60%** |
| corporate_legal | **4** | 1 | 1 | 0 | 1 | 1 | 25% | 50% |
| **Aggregate** | **24** | **9** | 1 | 2 | 11 | 1 | **37.5%** | **41.7%** |

**n per market is 3–8, not the 30 requested.** Rates are indicative only and are not extrapolated.

### A.4 Representative examples

**Class A — first-party domain found**

| DENUE record | Domain found | Resolution key | Note |
|---|---|---|---|
| `TRANSPORTES PITIC` | `transportespitic.com` | nom_estab | **Parent** — HQ Hermosillo; León is a branch |
| `LOGISTEED MEXICO` | `vantec-gl.com/mx` | nom_estab + `raz_social` | **Parent**; formerly Vantec — and `VANTEC` appears **separately** in the same sample |
| `AUTOTRANSPORTES EL BISONTE` | `traxion.global/atb` | nom_estab | **Parent** — acquired by Grupo Traxión |
| `FLETES LA ALTEÑA` | `fletesaltena.com` | nom_estab | **Parent** — HQ Guadalajara. Note ñ→n in the domain |
| `DCS GROUP LOGISTICA` | `delcoronascardiglimexico.com` | **`raz_social` only** | nom_estab alone would not have resolved |
| `CASAS YES` | `casasyes.com` | nom_estab | First-party, León HQ |
| `GRUPO AMPERSAND` | `grupoampersand.com.mx` | nom_estab | **Already present in DENUE on a different establishment record of the same firm** |
| `GP VIVIENDA` | `gpvivienda.com` | nom_estab | **Parent** — HQ Monterrey. `raz_social` is `INTERMETROPOLITANA DE VIVIENDA`, which would *not* have resolved |
| `MASCAREÑO Y ASOCIADOS` | `mascarenoyasociados.com.mx` | nom_estab | First-party |

**Class B** — `GV ABOGADOS`: `gvabogadosleon.com.mx` found, but `gvabogados.mx` and `gvpabogados.com`
also exist and the site's address (Las Bugambilias) differs from DENUE's colonia (San Juan Bosco).
Same-firm-different-record pattern again: `DESPACHO JURIDICO GV ABOGADOS` carries that exact domain
in DENUE already.

**Class C** — `CLINICA DE CARDIOLOGIA DR ROBERTO BARBA PADILLA`: present on Doctoralia and
DoctorAnytime with specialty and address, **no first-party site**. `TRANSPORTADORA INTERAMERICANA`:
Cosmos, Kompass, Cylex, AiYellow listings only.

**Class D** — `CONSVICA` (**251+ employees**), `MONT BLANC CONSTRUCCIONES` (31–50),
`GRAD ARQUITECTOS`, `WALID MUBARQUI`, `LE MODULOR ARQUITECTOS`, `GRUPO AZAREEL`,
`CONSTRUCTORA LOPTIA`, `TRANSPORTES ATLANTA`, `CARGA CENTRAL DEL BAJÍO`. A 251+-employee construction
company with no findable domain is a real observation.

**Class E** — `ANDRADE NAUN Y ASOCIADOS`: `andradenava.com.mx` is a near-match (Naun vs Nava) and a
separate `Andrade & Asociados` exists on Facebook. Not resolvable without forcing it.

### A.5 Special cases — all four the brief anticipated, all observed

| Case | Observed |
|---|---|
| **Parent-company domain** | **6 of 9 class-A results.** Pitic, Logisteed, El Bisonte, Fletes Alteña, Del Corona, GP Vivienda — every one resolved to a corporate domain whose HQ is in another city |
| **Branch → corporate domain** | Same six. The León establishment has no site of its own and never will |
| **Multiple establishments, one corporate domain** | `TRANSPORTES CASTORES` (8 León records), `TRESGUERRAS` (4), `CASAS YES` (2), `GRUPO AMPERSAND` (2), `GV ABOGADOS` (2) |
| **Franchise domains** | `KW LEON NORTE` → `kwleon.kw.com`; `OBREGON &OBREGON` → `century21obregon.com.mx` (both already in DENUE, from 2C.2) |
| **Developer sales booths** | 2C.2's pattern confirmed: `CASAS YES`'s DENUE colonia is `LYRATA EDEN URBANO` — one of its own developments |

**The dominant special case is the parent-company domain, and it changes what "recovery" means.**
Resolving a branch to its parent's corporate site does not produce a new prospect: it produces a
second pointer to a company that already had a website, usually headquartered elsewhere. For the
audit stage this is a duplicate; for the score it is the same site; for outreach it is a head office
in Hermosillo or Monterrey rather than a business in León.

### A.6 Failure modes

1. **No identifying string.** 37% of the medical sample and 15% overall. `CONSULTORIO DENTAL` in
   colonia Jardines del Moral cannot be queried. Not a research failure — a data limitation.
2. **A distinctive name that still resolves to nothing.** `GRAD ARQUITECTOS`, `WALID MUBARQUI`,
   `GRUPO AZAREEL` are perfectly searchable and simply have no website. This is the gap between
   84.7% resolvable-in-principle and the observed rates.
3. **Directory-only presence.** Consistently reachable, never a first-party domain.
4. **Ambiguity between similarly-named firms** — the `Andrade Naun`/`Andrade Nava` case. Any
   automated resolver would need to refuse here, and a naive one would not.
5. **Source typos.** `LEMA TEANSPORTES` (§5), `CONTRUCTORA CONSVICA`, `TRAZA TRNSPORTES`,
   `IMOBILIARIA ANGEL` — INEGI's own data, degrading exact-match queries.
6. **`raz_social` ≠ brand.** `GP VIVIENDA`'s razón social is `INTERMETROPOLITANA DE VIVIENDA`;
   `DCS GROUP LOGISTICA`'s is `DEL CORONA Y SCARDIGLI MEXICO`. **Both keys are needed, and neither is
   sufficient alone.**

### A.7 Interpretation — answering the critical question

The brief offers four possible verdicts. **None applies uniformly: the answer is market-dependent,
and the split follows exactly the same line as every previous phase.**

| Market | Intra-DENUE (full pop.) | External A/n (small n) | Verdict |
|---|---|---|---|
| **logistics** | **17.9%** | **63%** (n=8) | **Materially changes the pool** |
| **luxury_real_estate** | 4.1% | **60%** (n=5) | **Materially changes the pool** |
| **corporate_legal** | 0.0% | 25–50% (n=4) | **Useful but modest** |
| **architecture** | 0.0% | **0%** (n=4) | **Negligible** |
| **medical** | 0.7% | **0%** (n=3) | **Negligible** |

Both independent measurements agree on the ordering, which is the strongest thing that can be said
from evidence this size.

**Three qualifications that matter more than the rates:**

1. **Most recovery is parent-company domains** (6 of 9 class A). The auditable *pool* grows far less
   than the recovery rate suggests, because several recovered records point at one site, often
   already in DENUE via another establishment.
2. **Where recovery works, DENUE already had the best coverage.** Logistics is 48.6% filled and
   recovers best; medical is 10.7% filled and recovers worst. **Domain resolution widens the existing
   gap between markets rather than closing it.** It does not rescue the markets that need rescuing.
3. **The naive version is actively harmful.** 94% of unguarded intra-DENUE recovery is wrong.

**Does it deserve to be a first-class discovery stage?** The evidence supports a narrower statement:
it is worth a stage **for markets whose records carry a `raz_social` and a real brand name**, and it
is close to worthless for markets of unnamed personas físicas. Whether to build it is a scoping
decision that depends on which market is pursued — recorded in 2D.5 without a recommendation.

---

## 2D.3 Test B — Second-Source Feasibility

### B.1 Sources tested and why

Only sources `docs/03` already names. No unrelated source was substituted.

| Market | Source (`docs/03` ref) | Accessible? | Outcome |
|---|---|---|---|
| medical | **Doctoralia** (§3.1, §9.1) | **Yes** | Tested |
| medical | Google Maps / Places (§9.1, `docs/01` OD#1) | **Not tested** | Requires a paid API key and carries ToS caching restrictions — `docs/01` Open decision #1. Out of scope for a no-token phase |
| luxury_real_estate | **LuxuryEstate.com** (§3.3, §9.3) | **Partially** — direct fetch returned **HTTP 405**; content reached via search results only | Tested indirectly |
| luxury_real_estate | **AMPI** (§3.3, §9.3) | **Partially** — `ampileon.org` fails DNS resolution; an `ampileon.wiggot.com` property exists; member directory not publicly verified | **Not tested** |
| corporate_legal | **Legal 500 México** (§3.5, §9.5) | **Yes** | Tested |
| corporate_legal | **Chambers** (§3.5) | **Yes**, via search | Tested |

### B.2 Matching methodology

Two directions, because they answer different questions:

- **Source → DENUE** (executed): take names the second source publishes for León and look for them in
  the DENUE León pool. Tests whether the populations intersect at all.
- **DENUE → source** (partially executed, via Test A research): take a DENUE record and look for it in
  the source.

Matching used name and, where available, colonia/address. **No personal data was used to force a
match.** Substring matching was used and **produced false positives** — `HOM` matched `EASY HOMES`,
`ARLO` matched `CARLOS`. Those are excluded from the counts below and recorded as a failure mode.

### B.3 Results — Medical / Doctoralia

**Source → DENUE**, 9 León clinics surfaced from Doctoralia and search:

| Class | n | Detail |
|---|---|---|
| **A — exact/high-confidence** | **4** | `CLINICA ESCALANTE` → `CLINICA ESCALANTE CONSULTORIO DENTAL` · `LOTUS DENTAL` → `CONSULTORIO DENTAL LOTUS DENTAL` · `CLINICA DENTAL DIGNA` → exact · `DENTAL SAN MIGUEL` → `COSULTORIO DENTAL SAN MIGUEL` (source typo) |
| B — probable | 0 | |
| C — ambiguous | 1 | `ARLO` — substring false positive, rejected |
| **D — no match** | **4** | `INNOVADENT`, `ONEDENTAL`, `CLINICA DENTAL IRERI`, `IDDENTAL` |
| **Match rate** | **4/9 = 44%** | |

**Attribute recovery** — verified on a live profile (`Dr. Roberto Barba Padilla`, cardiólogo, León):

| Attribute needed | Recovered? | Evidence |
|---|---|---|
| **Specialization** | **YES** | "Cardiólogo" explicit. Doctoralia is organised by specialty, with per-specialty and **per-colonia** León pages (`/dentista-odontologo/leon/panorama`, `/leon/centro25`) |
| **Review count** | **YES** | "6 opiniones" |
| Star rating | **Partial** | Not displayed on the profile checked; Doctoralia states ranking depends on "opiniones, disponibilidad y tipo de perfil (gratuito o de pago)" |
| Address / colonia | **YES** | "Avenida Panorama 205, Panorama, León, 37160" — **colonia `PANORAMA` matches DENUE's `nomb_asent` exactly** for that record |
| Positioning / tier | **NO** | No explicit tier attribute |
| First-party domain | **NO** | Not linked — Doctoralia does **not** help Test A |

**Major failure mode, and it is structural:** *Doctoralia is organised by practitioner name; DENUE's
medical records are mostly unnamed establishments.* §4 measured 85.5% of medical names as generic
clinical descriptors and A.1 found **1 of 30** medical records carrying a `raz_social`. The two
sources are keyed on different things, and the join key mostly does not exist on the DENUE side. The
4 successful matches were all *named clinics* — the minority case.

`CLINICA DENTAL DIGNA` also **already carries its website in DENUE**, so matching it recovered
nothing new.

### B.4 Results — Luxury Real Estate / LuxuryEstate + AMPI

**Coverage first, because it decides the outcome.** LuxuryEstate's León page lists
**2 agencies** (`ALFONSO GAMA Bienes Raices`, 1 property; `HEB Locales Comerciales`, 1 property), plus
`OM GROUP REAL ESTATE` (15 properties) reachable from the same source. DENUE's León pool is
**269 records**.

**Source → DENUE**, 7 portal/luxury-listed León agencies:

| Class | n | Detail |
|---|---|---|
| A — exact/high-confidence | **0** | |
| B — probable | 0 | |
| C — ambiguous | 1 | `HOM` — substring false positive (`EASY HOMES BROKERS`, `GOL HOM CONSTRUCTORA`), rejected |
| **D — no match** | **6** | `OM GROUP`, `ALFONSO GAMA`, `HEB LOCALES`, `OYUKI`, `GPI GRUPO PROMOTOR`, `INMOBILIARIA MG` |
| **Match rate** | **0/7 = 0%** | |

**Attribute recovery:** the attribute **does** exist in the source — `OM GROUP REAL ESTATE` is
labeled "luxury real estate agent" with an explicit luxury-property inventory, which is exactly the
tier signal `docs/03` §0 and 2C.2 found missing everywhere else. **But it is attached to businesses
that are not in DENUE's real-estate pool.**

| Attribute needed | Recovered? |
|---|---|
| Luxury/premium positioning | **YES in the source** — but **0% matched** to DENUE |
| High-end category | YES in the source, same caveat |
| Enclave/location | Partial — LuxuryEstate is organised by city, not colonia |
| Reputation/tier ranking | No |

**AMPI León** — the more promising option, **not tested**: `ampileon.org` fails DNS; an
`ampileon.wiggot.com` property exists; the member directory's public accessibility was not verified.
Published membership is **44 asociados + 14 afiliados** against DENUE's 164 León `531210` records — a
**ceiling of roughly 27%** coverage, and membership itself would be a legitimate documented tier
signal. Recorded as untested, per instruction, rather than substituted.

### B.5 Results — Corporate Legal / Legal 500 + Chambers

**Coverage decides this one too.** Legal 500's Mexico page surfaces roughly 30 top-ranked firms and
publishes no León or Guanajuato section. The only Guanajuato-linked firm found in either directory is
**Cuesta Campos y Asociados**, described as covering the market "through its offices in Mexico City,
Guadalajara and Guanajuato" — a national firm with a regional office.

**Source → DENUE**, 5 directory/search-surfaced firms:

| Class | n | Detail |
|---|---|---|
| **A — exact/high-confidence** | **2** | `GV ABOGADOS` → two DENUE records · `MASCAREÑO Y ASOCIADOS` → exact |
| B — probable | 0 | |
| C — ambiguous | 0 | |
| D — no match | 1 | `ANDRADE NAVA` |
| **E — source does not contain the category** | **2** | `CUESTA CAMPOS` not in DENUE León; and **Legal 500/Chambers contain no León-tier ranking at all** |
| **Match rate** | **2/5 = 40%** | |

**Attribute recovery:**

| Attribute needed | Recovered? |
|---|---|
| Corporate/commercial practice | **YES in the source** — Legal 500 and Chambers are organised by practice area (Corporate/M&A etc.) |
| Firm specialization | YES in the source |
| Professional tier/reputation | **YES — this is precisely what these directories are** |
| **Applicable to León** | **NO** — the directories rank a national elite that essentially excludes León's 550 records |

The two successful matches (`GV ABOGADOS`, `MASCAREÑO`) came from **general web search**, not from
Legal 500 or Chambers. And `GV ABOGADOS`'s domain **was already in DENUE** on a sibling record.

### B.6 Verdict per source

The brief offers four states.

| Source | Verdict | Basis |
|---|---|---|
| **Doctoralia** (medical) | **Usable for enrichment** — of a minority | Recovers specialization and review count, the two attributes `docs/01` OD#1 and `docs/03` C4 identify as missing. But the join key is a practitioner/clinic name that ~85% of DENUE medical records do not have. Enriches the named minority; cannot reach the rest |
| **LuxuryEstate** (real estate) | **Requires a different source/strategy** | The tier attribute exists; the population does not intersect DENUE's. 2 agencies vs 269 records, 0/7 matched |
| **AMPI León** (real estate) | **Unknown — untested** | 44 members vs 164 brokers is a plausible ~27% ceiling and membership is a real tier signal. Accessibility unverified |
| **Legal 500 / Chambers** (legal) | **Unusable for this geography** | National-elite rankings with no León coverage. The attribute is exactly right and the geography is wrong |
| **Google Maps / Places** (medical) | **Not tested** | Paid API + ToS caching restrictions; `docs/01` Open decision #1 remains open |

### B.7 Discovery vs enrichment — kept separate

Nothing here argues that any source should replace DENUE. The measurements are of **enrichment
reach**: given a record DENUE already discovered, can a second source add the missing attribute?

- **Doctoralia: yes, for named clinics.** Enrichment, not discovery.
- **LuxuryEstate: no**, at 0/7 — its León population is not DENUE's.
- **Legal 500: no** for León.

None of these was evaluated as a discovery source, and their total populations are not treated as
evidence of anything about DENUE.

---

## 2D.4 Combined findings

"unknown" where this experiment does not establish something. **No ranking is implied.**

| Market | DENUE web fill (León) | Domain recovery | Second-source match | Target attribute recovered | Main limitation |
|---|---|---|---|---|---|
| **medical** | 10.7% | **Negligible** — 0.7% intra-DENUE; 0/3 external | **44%** (4/9, Doctoralia) | **Partial** — specialization ✓, review count ✓, rating partial, tier ✗, domain ✗ | Join key absent: 1/30 has `raz_social`, ~85% generic names. Enrichment reaches only named clinics |
| **logistics** | 48.6% | **Material** — 17.9% intra-DENUE; 5/8 external | unknown — no second source tested | unknown | Recovery is mostly **parent-company** domains of out-of-town HQs |
| **architecture** | 23.2% | **Negligible** — 0.0% intra-DENUE; 0/4 external | unknown — not tested | unknown | Distinctive names that simply have no website |
| **luxury_real_estate** | 28.3% | **Material** — 4.1% intra-DENUE; 3/5 external | **0%** (0/7, LuxuryEstate) | **No** — luxury attribute exists in source, 0% matched. AMPI unknown | Second-source population does not intersect DENUE's |
| **corporate_legal** | 17.3% | **Modest** — 0.0% intra-DENUE; 1–2/4 external | **40%** (2/5), but via general search, not the directories | **No for León** — Legal 500/Chambers carry the attribute, not the geography | Directories rank a national elite; León is absent |

---

## 2D.5 Impact on Prospect Engine architecture

Evidence-supported implications only. **Nothing implemented, nothing in `docs/01` changed.**

| Candidate implication | Evidence | Assessment |
|---|---|---|
| **Domain resolution as its own stage** | 17.9% / 4.1% intra-DENUE for logistics and real estate; 0.0–0.7% for the other three | **Supported conditionally.** Worth a stage for markets with `raz_social` and real brand names; not worth it otherwise. The cheap half — the intra-DENUE join — needs no external source and is a pure function over stored records, which fits `docs/01`'s re-derive model exactly |
| **A generic-name guard on every name-keyed join** | **94% of unguarded intra-DENUE recovery is false** | **Strongly supported.** §11 finding #1 was scoped to dedup; this shows it applies to enrichment joins too. Without it, enrichment silently corrupts data rather than failing visibly |
| **Both `raz_social` and `nom_estab` as resolution keys** | `DCS GROUP` resolved only via `raz_social`; `GP VIVIENDA` only via `nom_estab` | **Supported.** Neither key alone is sufficient |
| **A Source/Enrichment abstraction distinct from discovery** | Doctoralia enriches but cannot discover (no domains, practitioner-keyed); LuxuryEstate neither; the useful attributes arrive per-field, not per-record | **Supported.** Enrichment is a different shape from `docs/01`'s `Source` protocol: it takes an existing company and returns fields, rather than returning new companies |
| **DENUE as a discovery source, not the universal source** | Every phase; here, ratings/specialization/tier all absent and only partly recoverable elsewhere | **Supported** — and already `docs/01`'s design, which puts DENUE behind a `Source` protocol precisely so it is one source among several |
| **Website audit operating on domains discovered outside DENUE** | 9 external class-A domains are auditable and are not in `company.website_url` | **Supported.** The audit stage should read a resolved domain regardless of origin |
| **Per-field provenance on enrichment** | Doctoralia supplies specialization and review count but not domain; intra-DENUE supplies domain but no attributes; external search supplies domain at varying confidence | **Strongly supported.** A single `source` column on `company` cannot express "domain from intra-DENUE join at low confidence, review count from Doctoralia, everything else from DENUE." Provenance and confidence belong per field, and `docs/01`'s existing raw/derived split already accommodates this if `website_signal`-style key-value storage is used for enrichment too |
| **Parent/branch modeling** | 6 of 9 class-A results are parent domains; `clee` links same-firm establishments (§2) | **Supported.** Resolving a branch to a parent must not create a new prospect. `docs/01`'s `canonical_id` and DENUE's `clee` already provide the mechanism |

---

## 2D.6 Remaining unknowns before Phase 3

### Live DENUE API — unchanged and still blocking

Recorded FAIL in §13, restated in 2B.4 and 2C.7. Still unresolved, still requires a token that was
not requested:

- **Authentication** — token obtained and working
- **Pagination** — max page size, behavior past end-of-results, ordering stability across pages
- **Rate limits** — none published; none observed
- **Retry behavior** — 429/5xx semantics, which `docs/02` Phase 3 explicitly specifies handling for
- **Response shape** — whether the API returns all 42 bulk columns, and whether `raz_social`,
  `correoelec` and `clee` are among them. **`raz_social` and `clee` are load-bearing in every finding
  since §7; if the API omits them, the discovery design changes**
- **Idempotency** — whether an identical query returns an identical set, required by `docs/02`
  Phase 3's `{"new": 0}` check

### Opened or left open by Phase 2D

1. **AMPI León directory accessibility and coverage.** The most promising untested tier source: 44
   members vs 164 DENUE brokers, membership as a documented signal. `ampileon.org` failed DNS here.
2. **Whether Google Places recovers what Doctoralia cannot** for unnamed medical establishments.
   `docs/01` Open decision #1, still open; Places is keyed on location, which DENUE has at 100%, so it
   may not share Doctoralia's join-key problem.
3. **External domain-resolution rates at real n.** 3–8 per market is too small for anything but
   ordering.
4. **Whether resolved parent domains are prospects at all.** A commercial question: is a León branch
   of a Hermosillo carrier a Verk prospect? It affects how much of the "material" recovery is real.
5. Unchanged from §13: full-population reachability for the sampled markets, and DENUE staleness over
   time.

---

## 2D.7 Recommended next research/implementation step

**No pilot selected. No market ranked.**

### What the evidence now settles

- **Low website fill is not broadly recoverable.** Domain resolution helps the two markets that
  already had the best coverage and does essentially nothing for medical and architecture. It **does
  not rescue** a market failing on website fill. The `docs/02` rule that triggers domain resolution
  below 30% is satisfiable only where it is least needed.
- **The missing tier/specialization attributes are only partly recoverable, and never where they are
  most needed.** Doctoralia recovers specialization and review count for named medical clinics.
  LuxuryEstate holds a genuine luxury attribute for businesses that are not in DENUE. Legal 500 holds
  a genuine tier attribute for a national elite that excludes León. **Two of the three gaps
  `docs/03` identified remain open after testing the sources `docs/03` itself named.**
- **Any name-keyed join needs the generic-name guard.** Measured at 94% false recovery without it.
- **Enrichment is architecturally distinct from discovery**, and provenance belongs per field.

### What remains necessary before Phase 3

**One item is blocking, and it has been blocking since §13: live DENUE API verification.** `docs/02`
Phase 3 cannot be built or tested against an unverified source — its retry, rate-limit and idempotency
requirements are all statements about API behavior. It needs an INEGI token, which needs registration
with a Verk email address. **Not requested here, per instruction.**

**Two items are not blocking but would change scope if answered first:**

1. **AMPI León** — one accessibility check on the only untested tier source that is both León-specific
   and named by `docs/03`.
2. **Google Places pricing and ToS** — `docs/01` Open decision #1, now three phases old, and the one
   remaining candidate for the medical attributes Doctoralia cannot reach at scale.

**No further market-coverage measurement is needed.** The feasibility matrix is complete across five
markets, five states, and 1,218,598 records, and now includes both recovery mechanisms this phase
tested.

---

## 2D.8 Sources — Phase 2D

### Local DENUE data (measurements)

`denue_11_csv.zip`, edition `MEX-INEGI.EEC2.05-DENUE-2026`, modified 2026-05-20 — the same file used
since §1. A.1, A.2 and the Test B source→DENUE matching are computed on the León subset (92,103
records). Deterministic sampling seed **2026**; generic-name guard defined inline in A.2.

### Web research (clearly separate from the above)

Public search results and publicly accessible pages, reached without scraping, CAPTCHA bypass, proxies
or profile harvesting. Sources consulted: company first-party sites reached from search;
`doctoralia.com.mx` (one profile page); `legal500.com/c/mexico`; `luxuryestate.com` (via search
results — direct fetch returned HTTP 405); `ampileon.org` (**failed DNS resolution**).

### Observed API results

**None.** No DENUE token requested, no live DENUE API call made.

### Judgment, not measurement

Class A–E assignments in A.3, the parent-vs-first-party determinations in A.5, and the rejection of
the `HOM` and `ARLO` substring matches in B.2–B.4 are manual judgment against the definitions in
2D.1, and are labeled as such.

### Commercial assumptions from docs/03

`docs/03` §3.1, §3.3, §3.5, §9.1, §9.3 and §9.5 supplied the second sources tested; none was
substituted, and inaccessible ones are recorded as inaccessible. `docs/03` §5 supplied the SCIAN
codes defining every pool. **No target-market classification was invented, and no market-size figure
was introduced.**

---
---

## Phase 2D — Domain Resolution and Second-Source Feasibility

> **Full-sample run, added 2026-09-27.** The earlier Phase 2D section above (2026-09-24) is preserved
> unchanged. Its external research reached only n=24 for Test A (3–8 per market) and 21 records for
> Test B. This section runs the experiment at the requested sample sizes: **150 records for Test A and
> 60 for Test B**. Where the two runs disagree, both are reported and the larger sample is given
> priority. The earlier section's conclusions are not rewritten.
>
> `docs/01`, `docs/02`, `docs/03` untouched. No Prospect Engine code. No DENUE API token. No pilot
> selected. No market ranked.

### 1. Scope and methodology

#### Data

`denue_11_csv.zip` was downloaded again from INEGI. The copy used in earlier phases was in a
previous session's scratchpad and no longer exists. Its `metadatos_denue.txt` confirms the same
edition: `MEX-INEGI.EEC2.05-DENUE-2026`, modified 2026-05-20. All pools are `municipio == "León"`
with the same SCIAN codes as §3, 2B.2 and 2C.1.

#### Samples

| Test | Market | Pool | Eligible subpopulation | n | Selection |
|---|---|---|---|---|---|
| A | medical | 2,307 | 2,060 without `www` | **30** | `DataFrame.sample(random_state=2026)` |
| A | logistics | 185 | 95 without `www` | **30** | same |
| A | architecture | 95 | 73 without `www` | **30** | same |
| A | luxury_real_estate | 269 | 193 without `www` | **30** | same |
| A | corporate_legal | 550 | 455 without `www` | **30** | same |
| B | medical | 2,307 | 901 with a non-generic name and at least one of `www` / `raz_social` / `telefono` | **20** | same seed |
| B | luxury_real_estate | 269 | 219, same rule | **20** | same seed |
| B | corporate_legal | 550 | 280, same rule | **20** | same seed |

**Reproducibility check.** The Test A draw gives identical identifiability counts to the earlier
2D A.1 table:

- resolvable-in-principle: 19 / 29 / 26 / 28 / 25
- `raz_social` present: 1 / 27 / 7 / 21 / 8

The 150 records are therefore the same sample the earlier run drew from. "Generic" means the same
thing as in A.1: the normalized `nom_estab` occurs more than twice in León, or contains
`SIN NOMBRE`. "Without website" means `www` is empty, the same definition used in A.1.

#### Evidence sources

| Source | Kind | Used for |
|---|---|---|
| Local DENUE file | **Measurement** | Sampling, triage, the email-domain key (§2.3), overlap of recovered domains with existing `www` values |
| DNS lookups | **Measurement** | Whether a candidate email domain resolves. `gethostbyname` only; no HTTP requests |
| Public web search | **Web research** | Finding first-party domains and second-source records |
| Single homepage or contact page of a candidate site | **Web research** | Confirming name, address and phone. At most 1–2 pages per candidate |
| Doctoralia, LuxuryEstate, AMPI, Legal 500, Chambers, bar associations | **Web research** | Test B. Only sources named in `docs/03` §9 |

There was no scraping, no CAPTCHA bypass, no proxies and no fingerprint evasion. No personal
profiles were harvested. Individual practitioners' and lawyers' names are not recorded here.
Researchers could see the DENUE record, including `correoelec`, and used the **domain part** of a
non-free email address as a business identifier. This is disclosed because it affects Test A: see
§2.3.

#### Confidence definitions

These are the same as in the earlier 2D.1.

- **A** — first-party domain confirmed. The name matches, and address, phone, colonia, city or
  `raz_social` corroborates it, or the name is unambiguous together with León.
- **B** — a website was found, but ownership is uncertain.
- **C** — only social, directory or portal presence was found.
- **D** — searched, and no credible presence was found.
- **E** — ambiguous, or no discriminating query could be formed.

**Directories, portals, social profiles and Google Business Profile are never counted as class A.**

#### Limitations

1. **The session web-search budget ran out.** The research tool allowed 200 searches per session,
   shared across all parallel researchers, and they used all of it.
   - **18 of 150 Test A records got no search at all.** Of these, **9 have a distinctive name** and
     are genuinely unmeasured: 2 in logistics and 7 in legal. The other 9 are generic names that
     would be class E anyway: 4 in architecture and 5 descriptive names in legal.
   - Test B records later in each batch were searched in combined batches rather than one at a time.
   - Every affected record is marked in the result files, and the rates below are given with and
     without them.
2. **The search tool is US-indexed.** Searching by Mexican phone number almost never returned a
   hit, across all markets. Queries containing "León" often returned León, Spain.
3. **n=30 per market still gives wide intervals.** The 95% Wilson interval for a 27% rate is 14–44%.
   Intervals are shown with every rate.
4. **Search-based classification is not fully repeatable.** The earlier 2D section names 21 records
   that were also classified in this run. 15 got the same class; 6 changed:

   | Record | Earlier run | This run | Why it changed |
   |---|---|---|---|
   | `CARGA CENTRAL DEL BAJÍO` | D | **A** | Homepage shows the exact DENUE address |
   | `TRANSPORTADORA INTERAMERICANA` | C | **A** | Resolved via the DENUE email domain |
   | `TRANSPORTES ATLANTA` | D | B | Candidate domain from the DENUE email |
   | `WALID MUBARQUI` | D | C | Social profile found |
   | `CONSTRUCTORA LOPTIA` | D | C | Directory mention found |
   | `GV ABOGADOS` | B | A | Name and city judged sufficient despite the address mismatch |

   An automated resolver would show the same run-to-run variance.

### 2. Test A — Domain Resolution

#### 2.1 Per-market results (n=30 each, external research)

| Market | n | A | B | C | D | E | Not searched (distinctive name) | **A / n** | 95% CI | **(A+B) / n** | 95% CI |
|---|---|---|---|---|---|---|---|---|---|---|---|
| medical | 30 | 2 | 7 | 7 | 8 | 6 | 0 | **7%** | 2–21% | **30%** | 17–48% |
| logistics | 30 | **22** | 1 | 1 | 5 | 1 | 2 (both counted as D) | **73%** | 56–86% | **77%** | 59–88% |
| architecture | 30 | 1 | 0 | 7 | 14 | 8 | 0 | **3%** | 1–17% | **3%** | 1–17% |
| luxury_real_estate | 30 | **8** | 1 | 7 | 10 | 4 | 0 | **27%** | 14–44% | **30%** | 17–48% |
| corporate_legal | 30 | 5 | 0 | 1 | 7 | 17 | **7** (counted as E) | **17%** | 7–34% | **17%** | 7–34% |

Rates for the two truncated markets:

- **Legal:** 17% is a lower bound. Leaving out the 7 unsearched distinctive-name records gives
  5 of 23 = **22%**. If all 7 had resolved, the ceiling would be 40%. A 7-for-7 result is unlikely
  given the 5 of 16 hit rate among legal records that were searched.
- **Logistics:** 22 of 28 searched = **79%**.

#### 2.2 Aggregate

| | n | A | B | C | D | E | A / n | (A+B) / n |
|---|---|---|---|---|---|---|---|---|
| **All five markets** | 150 | **38** | 9 | 23 | 44 | 36 | **25.3%** | **31.3%** |

**This aggregate has little meaning on its own.** Each market has an equal n=30, so the figure
weights logistics (95 no-website records) the same as medical (2,060). It is not a population rate,
and 22 of the 38 class-A results come from logistics. The per-market rows are the finding.

#### 2.3 What the class-A results actually are

A recovered domain is not necessarily a new audit target. Each class-A domain was checked against
the `www` values that already exist in León DENUE:

| Market | A | Unique A domains | Already a `www` on another León DENUE record | **New unique domains** | Ownership of the A results |
|---|---|---|---|---|---|
| medical | 2 | 1 | 0 | **1** | Both `hospitallaluz.com.mx`, a hospital group. **0 practice-owned domains** |
| logistics | 22 | 18 | 5 (`castores`, `tresguerras`, `leon-mexico`, `fletesaltena`, `potosinos`) | **13** | **17 parent / 5 establishment** |
| architecture | 1 | 1 | 0 | **1** | Parent: HQ in San Francisco del Rincón |
| luxury_real_estate | 8 | 8 | 3 (`casasyes`, `grupoampersand`, `duanbienesraices`) | **5** | 5 establishment · 2 developer-parent (sales booth) · 1 parent |
| corporate_legal | 5 | 5 | 1 (`gvabogadosleon`) | **4** | 4 establishment (one is a site-builder subdomain, `*.ueniweb.com`) · 1 parent |

Medical class B needs its own note. All 7 B records are consultorios in hospital towers: Hospital
Ángeles León (Cerro Gordo 311) and the Médica Campestre towers. Their only domain is the hospital's
(`hospitalangeles.com`, `medicacampestre.com`). A hospital's domain says nothing about the practice's
own digital presence. **Across 30 randomly sampled medical establishments without a website, not
one practice-owned first-party domain was found.**

#### 2.4 The email-domain key — a local measurement over the full population

This is new in this run. Among records with no `www`, some have a `correoelec` on a non-free domain.
Free providers were excluded, including misspellings such as `hotmai.com.mx` and `hotmal.com`. The
table counts those records and checks whether the domain resolves in DNS. This covers **all
2,876 no-website records**, not a sample.

| Market | No `www` | Corporate email domain | % | Domain resolves (DNS) | Records | Already a León `www` |
|---|---|---|---|---|---|---|
| medical | 2,060 | 35 | **1.7%** | 18 of 30 unique | 19 (**0.9%**) | 0 |
| logistics | 95 | 33 | **34.7%** | 23 of 32 | 24 (**25.3%**) | 5 |
| architecture | 73 | 10 | 13.7% | 7 of 10 | 7 (9.6%) | 0 |
| luxury_real_estate | 193 | 30 | 15.5% | 25 of 28 | 27 (**14.0%**) | 8 |
| corporate_legal | 455 | 33 | 7.3% | 27 of 33 | 27 (5.9%) | 1 |

Research results for these records:

- Among Test A records carrying a corporate email domain, external research confirmed a first-party
  site for 7 of 7 in logistics, 3 of 4 in real estate and 3 of 4 in legal. None of the medical or
  architecture samples carried one.
- **A resolving email domain does not guarantee a website.** `conjur.mx` and `nftgrup.mx` handle mail
  only and serve no site.

This is the cheapest resolution path measured in any phase. It is local, deterministic and needs no
external request beyond DNS. **It reaches a quarter of logistics' no-website records and almost none
of medical's.**

Compliance note: only the domain after `@` is used. §9's LFPDPPP observation still applies to the
full address.

#### 2.5 Representative examples

| Class | DENUE record | Result | Resolution key |
|---|---|---|---|
| A | `CARGA CENTRAL DEL BAJIO` | `cargacentraldelbajio.com.mx`. Homepage shows the exact DENUE address | `nom_estab` |
| A | `DESARROLLO LOGISTICO` | `solistica.com`. Parent is FEMSA, HQ Monterrey | **email domain**. Brand ≠ name |
| A | `TRANSPORTADORA INTERAMERICANA` | `tisaleon.com` | email domain plus address |
| A | `LOGISTEED MEXICO` / `VANTEC` | `carter.logisteed.com` / `vantec-gl.com`. **The same group appears twice in one sample** | `nom_estab` + `raz_social` |
| A | `UNIVERSIDAD DE BIENES RAICES` | `universidaddebienesraices.com`. Address matches exactly | `nom_estab` |
| A | `INDRET MEXICO PARAISO DE LAS JOYAS` | `indret.mx`. A development sales office; `raz_social` is `PROMOCIONES INMOBILIARIAS FIMA` | `nom_estab`. Sales booth → developer |
| A | `DESPACHO ABOGADOS DEL MONTE` | `delmonteabogados.com`. Address matches exactly; **TLS certificate expired** | email domain |
| A | `ENLACE CONSTRUCTIVO` (architecture) | `enlaceconstructivo.com.mx`. The León branch address matches | `nom_estab`. Parent |
| B | `INMOBILIARIA EL MOLINO RESIDENCIAL` | `el-molino.com.mx` is the development's site. It names a different developer from the `raz_social` | name |
| B | `CONSULTORIO DE UROLOGIA` | `hospitalangeles.com`. The tower's hospital, not the practice | address |
| C | `CLINICA DENTAL ODONTO PEDIATRA` | Address and phone match on `clinicadentalsonrisa.es`, which is an aggregator | — |
| C | `COLLAGE DECORATION`, `CONSTRUCTORA FESER` | Facebook only | — |
| D | `GRAD ARQUITECTOS` (11–30 personas), `DISEÑO Y ARQUITECTURA GROUPTHINK`, `CONTRUCTORA CONSVICA` (251+) | Distinctive names; nothing found | — |
| D | `LE MODULOR ARQUITECTOS` | `modulorarquitectos.com` is a **parked, for-sale domain**. Rejected | — |
| E | `DESPACHO JURIDICO SIN NOMBRE`, `ARQUITECTURA`, `CONSULTORIO DENTAL` | No discriminating query possible | — |

#### 2.6 Special cases

| Case | Count in the 150 | Examples |
|---|---|---|
| **Parent-company domain** | **20 of 38 A results** | 17 in logistics; GP Vivienda; Enlace Constructivo; Consorcio Jurídico |
| Branch → corporate domain | same 20 | Tresguerras (HQ Celaya), Pitic, Fletes La Alteña (Guadalajara), XCF (Monterrey), Potosinos (San Luis Potosí) |
| **Multiple establishments, one domain** | `castores.com.mx` ×3 and `leon-mexico.com.mx` ×3 in one sample of 30 | Three different DENUE names (`TRANSPORTES LEON`, `TRANSPORTES LEON MEXICO`, `PAQUETERIA TRANSPORTES LEON-MEXICO`) share one domain |
| Franchise domain | 0 in this sample | The earlier run's KW and Century 21 cases came from records that already had a website |
| **Developer sales booth → developer domain** | 2 A + 1 B | Casas Yes (the DENUE colonia is one of its own developments), Indret, El Molino |
| **Hospital-group domain** (new) | 2 A + 7 B in medical | Hospital La Luz, Hospital Ángeles, Médica Campestre |
| Site-builder subdomain | 1 | `mascareno-asociados.ueniweb.com`. First-party content on a domain the firm does not own |
| Email-only domain | 2 | `conjur.mx`, `nftgrup.mx` |

#### 2.7 Failure modes

1. **No identifying string.** Generic names made up 37% of the medical sample. Nothing can be
   queried.
2. **A distinctive name with no website.** Architecture gave the clearest cases: 14 class-D records,
   several with 11–30 employees.
3. **Hospital-tower consultorios.** The address resolves to the building's owner, not the practice.
   This is specific to medical, and it produces convincing B results that are wrong for audit
   purposes.
4. **Lookalike and parked domains.** Parked domains (`modulorarquitectos.com`), unrelated same-name
   firms (`espaciosadhoc.com` in CDMX) and results from León, Spain. A name-only resolver would record
   these as false A results.
5. **Brand, `raz_social` and development name all differ.** Examples: Solistica / Desarrollo
   Logístico; El Molino / Grupo Torfer / Grupo DMI; Indret / FIMA. All three keys, plus the email
   domain, are needed.
6. **Branch addresses can't be verified.** A national carrier's parent site often doesn't list the
   León branch, or lists a different street: XCF is on Morelos per directories but Olímpica in DENUE.
7. **Found domains that are dead or broken.** An expired TLS certificate (`delmonteabogados.com`,
   `gruasatlanta.com`), and a dead DNS name for a doctor's domain (`alergiaparapeques.com.mx`).
   Resolving a domain does not make it auditable. §8's reachability losses apply again.
8. **Phone numbers are not searchable** with the tool available. The most distinctive key DENUE
   provides could not be used in practice.

#### 2.8 Interpretation — the critical question

| Market | External A/n (95% CI) | New unique domains per 30 | Email-domain key (full pop.) | Verdict |
|---|---|---|---|---|
| **logistics** | **73%** (56–86%) | 13 | **25.3%** | **Materially changes the auditable pool.** Mostly parent domains |
| **luxury_real_estate** | **27%** (14–44%) | 5 | 14.0% | **Materially changes the pool relative to its 72 existing own domains**, but with the widest uncertainty. Ownership is mixed: developers, sales booths, establishments |
| **corporate_legal** | **17–22%** (7–34%) | 4 | 5.9% | **Useful but modest** |
| **medical** | **7%** (2–21%), all hospital-group | 1 (a hospital) | 0.9% | **Negligible for practice domains** |
| **architecture** | **3%** (1–17%) | 1 | 9.6% | **Negligible** |

Rates from the earlier small-n run versus this run:

| Market | Earlier run | This run |
|---|---|---|
| logistics | 63% (n=8) | **73%** |
| luxury_real_estate | 60% (n=5) | **27%** |
| corporate_legal | 25% (n=4) | **17–22%** |
| architecture | 0% (n=4) | **3%** |
| medical | 0% (n=3) | **7%** |

**The earlier run's real-estate rate was overstated by roughly 2×.** The ordering between markets,
and the qualitative conclusion, are unchanged.

**Is domain resolution a first-class discovery stage?** The evidence supports three points:

1. **It is highly effective where DENUE coverage is already good.** In logistics it pushes effective
   coverage well beyond DENUE's 48.6%.
2. **It is close to useless where coverage is worst.** Medical is 10.7% filled in DENUE and has 0%
   practice-owned recovery. Architecture is 23.2% filled and recovers 3%.
3. **Its cheapest form is local**: the `raz_social` and name join from the earlier A.2, plus the email
   domain from §2.4. External search mostly adds parent domains and confirms what those keys already
   suggest.

So it deserves to be a stage **for markets whose records are incorporated, branded businesses**. It
does not rescue the markets that fail on website fill. The earlier run reached the same conclusion,
and this run confirms it at n=150.

**Estimate, labeled as such.** These are per-market rates applied to León's no-website counts. They
count records, not unique domains:

| Market | Estimated no-website records with a findable first-party domain |
|---|---|
| logistics | ~53–82 of 95 |
| luxury_real_estate | ~27–85 of 193 |
| corporate_legal | ~32–155 of 455 |

**Unique new domains will be well below these figures.** Branch records collapse onto shared
parents, as with `castores` ×3 in a single sample of 30, and about a quarter of recovered domains
are already in DENUE. No estimate is made for other cities.

### 3. Test B — Second-Source Feasibility

#### 3.1 Sources tested and why

Only sources named in `docs/03` §9 were tested. Direction: **DENUE record → source (enrichment)**.
The earlier run tested source → DENUE; both are reported.

| Market | Source (`docs/03`) | Access in this run |
|---|---|---|
| medical | **Doctoralia** (§9.1 secondary) | **Accessible** through search and profile pages |
| medical | Google Maps (§9.1 primary) | **Not tested.** A paid API key is required and scraping is excluded. No rating appeared in any search snippet. `docs/01` OD#1 is still open |
| medical | SEASS / medical-tourism listings (§9.1) | Did not come up for any record |
| real estate | **LuxuryEstate.com** (§9.3 primary) | **Partial.** The León agency directory returns **HTTP 405** again. Search index only |
| real estate | **AMPI** (§9.3 secondary) | **Not accessible for matching** — see §3.4 |
| legal | **The Legal 500 México** (§9.5 primary) | **Accessible.** Rankings, firm profiles, directory of about 120 firms. **No León or Guanajuato section**; the only city focus is Monterrey |
| legal | **Chambers & Partners** (§3.5) | **Accessible.** National bands only; no León section |
| legal | **Barras de abogados** (§9.5 secondary) | **No accessible member directory.** The Barra Mexicana site lists leadership and chapter contacts only. The Colegio de Abogados de León exists only on social media. `abogacia.mx` pages titled "Barra de abogados León" are a **commercial listing site, not a bar association**; they were not used, to avoid a silent substitution |

#### 3.2 Matching methodology

Each record was searched in the source by name, with address, colonia, phone and domain as
corroboration. Classes:

- **A** — exact
- **B** — probable
- **C** — ambiguous
- **D** — the source covers the category but the record is absent
- **E** — the source lacks the category or geography, or can't be accessed for matching

No personal data was used to force a match. If a firm's **own website** described its positioning,
that was recorded separately as first-party self-description. It is a post-audit signal and **is
not counted as a second-source match**.

#### 3.3 Medical — Doctoralia

| n | A | B | C | D | E | **Match rate (A+B)** | High-confidence (A) |
|---|---|---|---|---|---|---|---|
| 20 | 3 | 2 | 5 | 10 | 0 | **25%** (5/20) | 15% |

**Attributes recovered, among the 5 matched records:**

| Attribute | Recovered | Notes |
|---|---|---|
| **Specialization** | **5 / 5** | More specific than SCIAN or the DENUE name. Examples: laparoscopy/hysteroscopy, pediatric infectology, **"infertilidad y reproducción asistida"** |
| Star rating | **0 / 5** | Not displayed on any matched profile |
| **Review count** | **4 / 5** | Values 9, 4, 3, 0. Present, but too small to discriminate |
| Positioning (explicit on the page) | 4 / 5 | Board certification, "private patients only" with a first-visit price, a listed insurer panel, self-described "ginecología de alta especialidad". **None is a tier label**, and none was interpreted as premium |
| First-party domain | 0 / 5 | Doctoralia does not help Test A |

**Attribute recovery rate: 5 of 20 sampled records (25%) gained specialization. 0 of 20 gained a
rating.**

The fertility specialization matters. It belongs to `CONSULTORIO GINECOLOGO NUEVO SER INSTITUTO`,
whose DENUE name contains none of the §4 fertility keywords. Doctoralia exposed a `docs/03` target
submarket that **name-keyword matching in DENUE missed**. This is the false-negative type §4
anticipated. It is one record, and it shows that the gap is real, not how large it is.

Failures:

- **Ambiguous (C):** generic names at multi-practitioner towers. Examples: `UROLOGO` at the Hospital
  La Luz tower, `COSULTORIO PEDIATRICO` at Blvd Campestre 108, a maxillofacial practice at Cerro
  Gordo 311.
- **Not found (D):** small named dental clinics with no profile: `ECO DENTAL`, `DENTAL BAND`,
  `DENTAL MEDIC`.
- **Same name elsewhere (D):** `CLINICA DENTALI` exists only in Monterrey, and `ORTHODENTS` only in
  Ciudad Juárez.

The earlier run matched source → DENUE at **4 of 9 (44%)**. In both directions, matches happen
only for **named** practices.

#### 3.4 Luxury Real Estate — LuxuryEstate and AMPI

| Source | n | A | B | C | D | E | Match rate |
|---|---|---|---|---|---|---|---|
| LuxuryEstate | 20 | 0 | 0 | 0 | **20** | 0 | **0%** |
| AMPI León | 20 | 0 | 0 | 0 | 0 | **20** (inaccessible) | **not measurable** |

**Attribute recovery: 0 of 20** for explicit luxury positioning, high-end category, enclave or
tier.

- **LuxuryEstate.** The D results are search-index misses. The directory itself can't be fetched,
  so absence is weak evidence. Taken with the earlier run's **0 of 7** source → DENUE, the two
  directions agree: **LuxuryEstate's León population and DENUE's barely overlap.** LuxuryEstate
  lists brokers, so the large developers in the sample (Grupo Sadasi, Ruba) fall outside it.
- **AMPI.**
  - `ampileon.org` still fails DNS. Search engines still index its former `/owners` page, titled
    "ASOCIADOS | AMPI León", but it can't be fetched.
  - `ampileon.wiggot.com` has only contact details and branding.
  - The national "directorio certificado" on `ampi.org` points to a JavaScript-rendered WeChamber
    app that returned no data without a browser session, which was not attempted.
  - `ampi.org.mx` now belongs to an unrelated association.
  - The CDMX, Cancún and Puebla chapters do publish directories. **León currently does not.**
  - The earlier run's ~27% coverage ceiling (44 members vs 164 brokers) still stands as an
    inference. It is not a measurement.
- **First-party self-description (not a second-source match):**
  - 6 sites were read. **None makes an explicit luxury claim.** `ctu.com.mx` has a "CTU Residencial"
    division, which is a product-line label.
  - One site does use explicit luxury language: `globalbrokersmexico.com` ("Residencias LUXURY").
    But it matches an **ambiguous** DENUE record. It shows no León office, it is affiliated with a
    different association, and a separate León business "Global BR+A" exists. **Not counted.**
  - `grupobcr.com.mx` describes industrial and commercial construction. That **contradicts** its DENUE
    code (236111, housing developer).

#### 3.5 Corporate Legal — Legal 500, Chambers and bar associations

| Source | n | A | B | C | D | E | Match rate |
|---|---|---|---|---|---|---|---|
| Legal 500 | 20 | 0 | 0 | 0 | 12 | 8 | **0%** |
| Chambers | 20 | 0 | 0 | 0 | 12 | 8 | **0%** |
| Bar associations | 20 | 0 | 0 | 0 | 0 | 20 (no directory) | **not measurable** |

The 12 D results are law firms (541110). The 8 E results are consulting firms (541610/541690), which
fall outside both guides' scope.

**Attribute recovery from second sources: 0 of 20** for corporate practice, specialization and tier.

- **Why the directories miss León.** Legal 500 *can* hold León offices: one national multi-city
  firm (EC Rubio) shows a León contact. But it does so only for large multi-office firms. The
  largest law firm in this sample, `ULLOA MORA Y ASOCIADOS` (11–30 personas), is in neither guide.
  Its DENUE-listed site has an expired certificate.
- **First-party sites (post-audit, not second-source):** 5 of the 20 have a DENUE `www`.
  - 2 were readable, 1 showed a title only and 2 were unreachable.
  - 3 specialization values were recovered: talent/business consulting, HR outsourcing, and lease
    legal protection.
  - **2 are explicitly *not* corporate.**
  - `VIPRA CORPORATIVO LEGAL` is "corporate" only in its DENUE name. No source confirms it.
- **The earlier run's 2 of 5 legal matches came from general web search, not from the directories.**
  This run confirms that the directories contribute nothing for León.

#### 3.6 Per-source verdict

| Source | Verdict | Basis |
|---|---|---|
| **Doctoralia** | **Usable for enrichment, of a minority.** Not strong enough on this evidence for a formal adapter | 25% match; specialization 5/5 when matched; rating 0/5; review counts too small. Its ToS for automated access was not reviewed |
| **Google Maps** | **Not tested** | `docs/01` OD#1 is still open. It is the only remaining candidate for ratings |
| **LuxuryEstate** | **Requires a different source or strategy** | 0/20 and, earlier, 0/7. The attribute exists; the populations don't intersect; the directory blocks direct fetch |
| **AMPI León** | **Requires a different access route** | No public member directory. The national directory needs a browser session |
| **Legal 500 / Chambers** | **Unusable for this geography** | 0/20. National-elite coverage only |
| **Bar associations** | **Unusable as tested** | No accessible member directory |

#### 3.7 Discovery vs enrichment

All 60 Test B records came from DENUE. Every rate above measures **enrichment reach**. No source's
total population is used as evidence about DENUE, and no source was assessed as a replacement.
LuxuryEstate and Legal 500 do contain businesses that DENUE's León pool lacks. That would be a
*discovery* question, and it was not asked here.

### 4. Combined findings

"unknown" where this experiment does not establish something. **No ranking is implied.**

| Market | DENUE web fill | Domain recovery | Second-source match | Target attribute recovered | Main limitation |
|--------|-----------------|-----------------|----------------------|----------------------------|-----------------|
| **medical** | 10.7% | **7%** A (2–21%). All hospital-group; **0 practice-owned**. Email key 0.9% | **25%** (Doctoralia, 5/20) | **Partial**: specialization 25% of sample; review count present but small; rating 0%; tier none | No join key on generic records; hospital-tower addresses resolve to the building's owner |
| **logistics** | 48.6% | **73%** A (56–86%). 17 of 22 are parent domains; 13 new unique domains per 30. Email key 25.3% | unknown (not tested) | unknown | Recovery is mostly out-of-town parent domains shared by several branches |
| **architecture** | 23.2% | **3%** A (1–17%). Email key 9.6% | unknown (not tested) | unknown | Distinctive, often mid-sized firms that have no website |
| **luxury_real_estate** | 28.3% | **27%** A (14–44%). Mixed establishment, developer and sales booth. Email key 14.0% | **0%** (LuxuryEstate 0/20). AMPI inaccessible | **No** (0/20) | The tier source doesn't intersect DENUE, and AMPI León's directory isn't public |
| **corporate_legal** | 17.3% | **17–22%** A (7–34%). 7 records unmeasured. Email key 5.9% | **0%** (Legal 500 / Chambers 0/20). Bar directory inaccessible | **No** (0/20) | Ranking directories cover a national elite that excludes León |

### 5. Impact on Prospect Engine architecture

Evidence-supported implications only. **Nothing is implemented, and nothing in `docs/01` is
changed.**

| Implication | Evidence | Assessment |
|---|---|---|
| **Domain resolution as its own stage** | 73% / 27% / 17–22% / 7% / 3% | **Supported, conditionally.** Worth a stage where records are incorporated and branded. Adds almost nothing for medical practices and architecture |
| **Local resolution keys before external search** | The email-domain key (§2.4) covers 25.3% of logistics no-website records at zero external cost. External search mostly confirmed what that key and `raz_social` already pointed to | **Supported.** These keys are pure functions over stored DENUE fields, so they fit `docs/01`'s re-derive model. External search is the expensive fallback. The resolver needs a mail-only-domain check (`conjur.mx`, `nftgrup.mx`) |
| **Generic-name guard on every name-keyed join** | Earlier run: 94% false recovery without it. This run: lookalike, parked and León-Spain false positives | **Strongly supported.** The guard alone is not enough. Name-only external matches need corroboration from address, `raz_social` or email domain, or they must be refused |
| **Parent / branch / hospital-group modeling** | 20 of 38 A results are parent domains. `castores` ×3 and `leon-mexico` ×3 in one sample. 9 medical records resolve to hospital domains | **Supported.** A resolved domain needs an ownership type (establishment / parent / developer / hospital group / site-builder). A parent domain must not create a new prospect or a new audit. `clee` and `docs/01`'s `canonical_id` are the existing hooks |
| **Source/Enrichment abstraction separate from discovery** | Doctoralia returns fields (specialization, review count) for known records, never new companies or domains | **Supported** by the shape of what was recovered. **Weakly supported** by volume: the only working enricher reaches 25% of one market |
| **DENUE as a discovery source, not the universal source** | No tested source replaces it for León. Every missing attribute is only partly recoverable elsewhere | **Supported.** This is already `docs/01`'s design |
| **Website audit on domains found outside DENUE** | 24 new unique domains came from 150 no-website records. Some have expired certificates or dead DNS | **Supported.** Audit should use a resolved domain whatever its origin, carrying that domain's provenance and ownership type |
| **Per-field provenance and confidence** | One record can have its domain from the email key, its specialization from Doctoralia and everything else from DENUE. Some confirmations were high confidence and some low | **Strongly supported.** A single per-company `source` field can't represent this |

### 6. Remaining unknowns before Phase 3

#### Live DENUE API — still unresolved and still blocking

This was first recorded in §13 and restated in 2B.4, 2C.7 and the earlier 2D.6. No token was
requested.

- **Authentication**: whether the token works, and how.
- **Pagination**: maximum page size, behavior past the end, and whether ordering is stable.
- **Rate limits**: none published, none observed.
- **Retry behavior**: 429/5xx semantics, which `docs/02` Phase 3 requires the engine to handle.
- **Response shape**: whether `raz_social`, `clee` and **`correoelec`** are returned.
  - `correoelec` is now **load-bearing for domain resolution** (§2.4), in addition to its §9 role.
  - If the API omits any of these three, both the discovery design and the resolution design change.
- **Idempotency**: whether an identical query returns an identical set.

#### Genuinely open after this run

1. **Legal external recovery for the 7 unsearched distinctive-name records.** They set legal's rate
   anywhere between 17% and 40%. The rest of Test A is measured.
2. **AMPI León membership.** The only access route left needs a browser session on WeChamber, or
   direct contact with the chapter. Neither was attempted.
3. **Google Places.** `docs/01` OD#1 is still open, and Places is still the only untested candidate
   for ratings. It is keyed on location, which DENUE has at 100%. That may avoid Doctoralia's
   name-key problem. It may also reproduce the hospital-tower ambiguity. Unknown.
4. **Doctoralia's terms for automated access.** This must be settled before it can be anything more
   than a manual enrichment source.
5. **Whether parent-domain branches are prospects.** This is a commercial question. It decides how
   much of logistics' 73% counts.
6. **Whether an automated resolver matches manual precision.** Manual research rejected parked
   domains, lookalikes and León-Spain results by judgment. An automated version's precision was not
   measured.
7. Unchanged from §13: full-population reachability for the sampled markets, and DENUE staleness
   over time.

### 7. Recommended next research/implementation step

**No pilot selected. No market ranked.**

#### Evidence that is now sufficient

- **Whether low website fill can be recovered.**
  - Answered at n=150: it can be, strongly for logistics and moderately for real estate.
  - Legal is modest.
  - Architecture and medical practices are negligible.
  - Recovery does not rescue the markets with the worst fill. Where it works, much of it comes from
    local DENUE fields rather than external search.
- **Whether a second source can supply the missing attributes.**
  - Answered for every source `docs/03` names that could be reached, **except Google Maps**.
  - Medical specialization can be recovered for about a quarter of records, through Doctoralia.
  - Luxury positioning and corporate-legal tier were **not recovered for a single León record**.
  - **Two of the three attribute gaps stay open** after testing the research's own named sources at
    n=20 each.
- The resolution keys (`raz_social`, `nom_estab`, email domain), the need for an ownership type on
  resolved domains, and per-field provenance are well enough characterized to design against.

#### Still necessary before Phase 3

1. **Blocking:** live DENUE API verification, including whether the API returns `raz_social`, `clee`
   and `correoelec`. This needs an INEGI token and registration with a Verk email address. It was
   not requested, per instruction.
2. **Not blocking, but it changes scope:** Google Places pricing and ToS (`docs/01` OD#1). This is
   now the only untested route to ratings, and the only untested named source for medical.
3. **Optional, low cost:** finish the 7 unsearched legal records, which would narrow legal's range
   from 17–40%. Try one sanctioned access route to AMPI León's membership.

No further market-coverage or sample-size measurement is needed to answer the two questions this
phase set.

#### Sources — this run

- **Local:** `denue_11_csv.zip` (edition `MEX-INEGI.EEC2.05-DENUE-2026`, modified 2026-05-20),
  re-downloaded from `https://www.inegi.org.mx/contenidos/masiva/denue/denue_11_csv.zip`. Seed
  **2026**. DNS-only resolution checks for email domains.
- **Web research, kept separate from the above:**
  - public search results
  - candidate first-party homepage and contact pages, 1–2 per candidate
  - `doctoralia.com.mx` profile pages
  - `legal500.com/c/mexico` and its directory
  - `chambers.com` Mexico rankings
  - `bma.org.mx` directories
  - `luxuryestate.com` (search index; direct fetch returned 405)
  - `ampileon.org` (DNS failure), `ampileon.wiggot.com`, `ampi.org`
- **Judgment, not measurement:** all A–E assignments, ownership types, and rejections of
  lookalike, parked and aggregator domains.
- **Budget limitation:** the 200-search session cap was exhausted. Affected records are marked in
  the result files and in §1.
- **No DENUE API call was made. No market-size figure was introduced. No target-market
  classification was invented.**

---
---

## Phase 2E — Google Maps Matching and Phase 2 Closeout

> Added 2026-09-28. **All previous content is preserved exactly.** That includes both Phase 2D
> sections: the partial run headed `# Phase 2D` (2026-09-24) and the full-sample run headed
> `## Phase 2D` (2026-09-27). Neither was merged or rewritten. Where they differ, this section cites
> the full-sample run, following the priority rule that run states for itself.
>
> `docs/01`, `docs/02`, `docs/03` untouched. No code. No DENUE API token. No Google Places key. No
> pilot selected. No market ranked.

### 1. Scope and methodology

#### The question this phase was set

**Can Google Maps / Google Business information supply the target attributes DENUE cannot?**

- **Medical:** specialty, ratings and reviews, positioning.
- **Luxury real estate:** luxury positioning, tier, property specialization.
- **Corporate legal:** corporate/commercial practice, practice area, positioning.

#### Outcome, stated first

**The Google Maps experiment could not be executed.** **No Google Maps record was matched, and no
Google Maps attribute was observed.** Google Maps is therefore recorded as **UNTESTED / UNRESOLVED**.

- This is **not** evidence that Google Maps is ineffective.
- It is **not** evidence that it would work.
- None of the results below should be read as a measurement of Google Maps.

The phase was repurposed, on the user's explicit instruction, to:

1. document the limitation;
2. consolidate the empirical findings of Phases 2–2D;
3. separate what is established from what is not;
4. identify the minimum technical step before Phase 3.

#### The sample that was prepared

For consistency, the brief preferred reusing an existing Phase 2D sample. The sample prepared was
the full-sample Phase 2D Test B draw:

| Market | Pool (León) | Eligible | n prepared | Records with phone | Records with DENUE `www` |
|---|---|---|---|---|---|
| medical | 2,307 | 901 | **20** | 19 | 1 |
| luxury_real_estate | 269 | 219 | **20** | 6 | 4 |
| corporate_legal | 550 | 280 | **20** | 13 | 5 |

- **Selection:** records with a non-generic `nom_estab` and at least one of `www`, `raz_social` or
  `telefono`, drawn with `DataFrame.sample(random_state=2026)`. This is deterministic, uses a
  recorded seed, and does not cherry-pick.
- **Source file:** the same DENUE file as every earlier phase, edition
  `MEX-INEGI.EEC2.05-DENUE-2026`.
- **Advantage of reuse:** the same 60 records already carry Doctoralia, LuxuryEstate, AMPI, Legal 500,
  Chambers and bar-association results. Google Maps results would have been directly comparable,
  record for record.
- **Records tested against Google Maps: 0 of 60.** Deviation from n=20: all 60 untested, for the
  reason in §2.

#### Match criteria, defined before any application

These were fixed in advance. **They were never applied**, because no Google Maps listing was reached.
They are recorded so that a later spike can use them unchanged.

| Class | Criterion |
|---|---|
| **A — exact / high-confidence** | Name matches or sufficiently matches, **and** at least two of: same street address or coordinates within one block; same phone; same website domain |
| **B — probable** | Name matches, plus **one** corroborating identifier |
| **C — ambiguous** | More than one plausible listing, or a name-only match, or a shared building (e.g. medical towers) with several candidates |
| **D — no match found** | Listing search completed; no plausible candidate |
| **E — source/category unavailable** | Source not reachable for this record, or the category is not represented |

**A name-only match is never class A.** The Phase 2D rejections — `HOM`, `ARLO`, `espaciosadhoc.com`,
León-Spain collisions — are the reason.

### 2. Google Maps matching experiment

#### Access attempts, recorded exactly

| Route | Result |
|---|---|
| Web search (the session's only search tool) | **Refused.** Verbatim: *"this session has used its web search budget (200 of 200 WebSearch calls)"*. The budget was used up during Phase 2D and did not reset |
| Direct fetch of a Google Maps search URL (`google.com/maps/search/CLINICA+DENTAL+ODENT+Leon+Guanajuato`) | **Empty JavaScript shell.** The response contained only the title "Google Maps": no listing, category, rating, reviews, address, phone or website |
| Search result snippets as a proxy | **Not reliable.** The search tool is not Google and is US-indexed. In Phase 2D, **0 of 60** Test B records showed a Google rating or review count in any snippet, and the researchers recorded Google as `not_tested` for all 60 |

**Routes considered and declined by the user:**

| Route | Why declined |
|---|---|
| Viewing listings in the user's own browser | Uses the user's Google session, and Google's terms restrict automated access |
| Google Places API | Needs a paid key; `docs/01` Open decision #1 and the brief's constraints apply |
| Restarting the session with a higher search cap | Search snippets are not a reliable proxy for Maps data in any case |

#### Metrics

Every Google Maps metric the brief requested is **not measured**:

- A / B / C / D / E counts
- high-confidence match rate, and broader match rate (A+B)
- attribute recovery rate
- website recovery rate, and genuinely new-domain recovery rate
- rating, review-count and category availability rates

The same applies to every market and to the aggregate. **No number is given for any of them,
including zero**, because zero would imply a measurement took place.

### 3. Medical results

**Google Maps: not measured.**

This includes business category, specialty, rating, review count, website, address, phone and any
other business-level signal. So the key question — whether category plus reviews can tell target
submarkets apart from generic medical establishments — **remains unanswered.**

What the record does establish for this market (not from Google Maps):

| Attribute | DENUE | Doctoralia (2D full run, n=20) | Other |
|---|---|---|---|
| Specialty | Only via name keywords. 85.5% of names carry a clinical descriptor (§4); target submarkets are 2.57–3.47% of the pool in five cities (2B.1) | **5 of 20 records (25%)**: all matched records exposed specialty, including one fertility practice DENUE's name missed | — |
| Rating | Absent (§7) | **0 of 5** matched profiles displayed one | Google: not measured |
| Review count | Absent (§7) | 4 of 5 matched; values 0–9 | Google: not measured |
| Positioning | `raz_social` 4.4%, ≥11 personas 3.8% in León (§4) | 4 of 5 carried explicit statements: certification, private-only pricing, "alta especialidad". None is a tier label | — |
| First-party domain | 10.7% fill | 0 of 5 linked | 2D Test A: **0 practice-owned domains in 30**. Both class-A results were a hospital group |

**`docs/03` C4 and `docs/01` Open decision #1 remain open.** Rating and review count are rated
**Strong only in Medical** (`docs/03` §8). No source tested in Phase 2 supplied them in usable form.

### 4. Luxury real estate results

**Google Maps: not measured.**

This includes real-estate category, broker/developer distinction, premium or luxury positioning,
property category, enclave signal, rating, review count and website. Whether Google Maps can
establish luxury positioning **is not known**. By the brief's own rule, nothing is classified as
luxury on any other basis.

What the record establishes:

| Attribute | DENUE | Second sources | Other |
|---|---|---|---|
| Luxury / premium positioning | **0.37%** of names use premium wording; **0.00%** "boutique" (2C.2) | LuxuryEstate: **0 of 20** (full run) and **0 of 7** source → DENUE (partial run). AMPI León: **no public member directory** | First-party sites: 6 read, **0 explicit luxury claims** |
| Broker vs developer | Separable by SCIAN: 531210 vs 236xxx, though the populations overlap (2C.2) | — | — |
| Enclave | `docs/03` names no León enclave (2C.2) | LuxuryEstate is organised by city, not colonia | San Miguel de Allende 531210: 54.5% web fill, n=44, an observation only (2C.5) |
| First-party domain | 28.3% fill | — | 2D Test A: 27% (14–44%) confidently found. Ownership mixed: establishment, developer-parent, sales booth |

**Absence of a luxury signal in these sources is not evidence that any business is not luxury.** It
is evidence that no tested source records the attribute for these records.

### 5. Corporate legal results

**Google Maps: not measured.**

This includes legal category, corporate/commercial category, practice specialization, rating, review
count, website, address and phone. It also means Google Maps's ability to distinguish corporate law
from litigation, family, criminal, labor, notarial or general legal services **is not known**.

What the record establishes:

| Attribute | DENUE | Second sources | Other |
|---|---|---|---|
| Corporate / commercial practice | 5.5% of names; **91.45% declare no practice area** (2C.3) | Legal 500: **0 of 20**. Chambers: **0 of 20**. Bar associations: **no accessible member directory** | First-party sites: 3 specializations recovered, **2 explicitly not corporate** |
| Notarial activity | **Separable by SCIAN**: 541120 is its own code, excluded by `docs/03` (2C.3) | — | — |
| Tier / reputation | `raz_social` 18.8% for 541110 vs 64.8% for 541610 (2C.3) | Legal 500 and Chambers carry tier **for a national elite that excludes León** | — |
| First-party domain | 17.3% fill | — | 2D Test A: 17% confidently found; **17–40%** once the 7 unsearched records are allowed for |

**Absence of a corporate signal is not evidence that a firm is not corporate.** It is evidence that
DENUE names and the directories tested do not record it for León firms.

### 6. Domain recovery findings

**Google Maps as a website source: not measured.** That covers DENUE-versus-Google website presence,
same versus new domain, shared/parent domains, and directory or social URLs.

The domain evidence that **was** measured, consolidated from the full-sample Phase 2D (n=30 per
market, records without a DENUE website). A indicates a first-party domain confidently found:

| Market | A / n | 95% CI | Unique A domains | …already a `www` elsewhere in León DENUE | **New unique domains** | Parent / shared | Email-domain key (full population) |
|---|---|---|---|---|---|---|---|
| medical | 7% | 2–21% | 1 | 0 | **1** (a hospital) | 2 of 2 are hospital-group | 0.9% |
| logistics | 73% | 56–86% | 18 | 5 | **13** | 17 of 22 parent | 25.3% |
| architecture | 3% | 1–17% | 1 | 0 | **1** | 1 of 1 parent | 9.6% |
| luxury_real_estate | 27% | 14–44% | 8 | 3 | **5** | 3 of 8 (developer-parent, parent) | 14.0% |
| corporate_legal | 17% (17–40% range) | 7–34% | 5 | 1 | **4** | 1 of 5 parent | 5.9% |

The three categories the brief asks to keep apart are already separated in the measured data:

- **Existing domain:** already present in DENUE on another record, e.g. `castores.com.mx`,
  `casasyes.com`, `gvabogadosleon.com.mx`.
- **Shared/parent domain:** one domain for several establishments, e.g. `leon-mexico.com.mx` ×3 in a
  single sample of 30, or a head office in another city.
- **New first-party domain:** the remainder in the "New unique domains" column.

**Google Maps would need to report the same three-way split to be comparable.** Whether it can is
unknown.

### 7. Second-source comparison

Descriptive only. **No source is ranked and no winner is declared.** Direction is noted because the
two Phase 2D runs tested opposite directions.

| Market | Source | Sample | Match | Attribute recovered | Main limitation |
|--------|--------|--------|-------|---------------------|-----------------|
| medical | Doctoralia | n=9, source → DENUE (partial 2D) | 4 / 9 (44%) A | Specialty ✓; review count ✓ (1 profile checked) | Keyed on practitioner names; ~85% of DENUE medical names are generic |
| medical | Doctoralia | n=20, DENUE → source (full 2D) | 3 A + 2 B = **5 / 20 (25%)**; 5 C; 10 D | Specialty 5/5; review count 4/5 (0–9); rating 0/5; explicit positioning 4/5; domain 0/5 | Generic names at multi-practitioner towers are ambiguous; small clinics absent; ToS for automated access not reviewed |
| luxury_real_estate | LuxuryEstate | n=7, source → DENUE (partial 2D) | 0 / 7 | Luxury attribute present in the source, but on non-matching businesses | Its León population does not intersect DENUE's |
| luxury_real_estate | LuxuryEstate | n=20, DENUE → source (full 2D) | **0 / 20** (D, search index only) | 0 / 20 | Directory returns HTTP 405; broker-only scope excludes developers |
| luxury_real_estate | AMPI León | n=20 (full 2D) | **Not measurable** (20 × E, inaccessible) | Not measured | `ampileon.org` fails DNS; the national directory is a JavaScript app; ~44 + 14 members per press, names not published |
| corporate_legal | Legal 500 / Chambers | n=5, source → DENUE (partial 2D) | 2 / 5, **via general web search, not the directories** | Not from the directories | No León coverage |
| corporate_legal | Legal 500 / Chambers | n=20, DENUE → source (full 2D) | **0 / 20** (12 D, 8 E) | 0 / 20 | National-elite coverage; consulting codes out of scope |
| corporate_legal | Bar associations | n=20 (full 2D) | **Not measurable** (20 × E) | Not measured | No accessible member directory |
| medical, luxury_real_estate, corporate_legal | **Google Maps** | n=60 prepared | **UNTESTED** | **UNTESTED** | Search budget exhausted (200/200); Maps pages return an empty JavaScript shell; snippets not a reliable proxy |

### 8. Combined evidence

| Market | DENUE web fill (León) | Domain recovery (2D full, A/n) | Google Maps match | Target attribute recovery | Main remaining gap |
|--------|-----------------|-----------------|-------------------|--------------------------|--------------------|
| **medical** | 10.7% | 7% (2–21%). **0 practice-owned** | **not measured** | Specialty: 25% via Doctoralia. Rating: **not established** from any source. Tier: **not established** | Ratings and reviews (`docs/01` OD#1); practice-owned websites |
| **logistics** | 48.6% | 73% (56–86%), mostly parent domains | not measured (not in brief) | Not required at discovery: the SCIAN code is the market definition (§5) | Whether parent-domain branches count as prospects (commercial question) |
| **architecture** | 23.2% | 3% (1–17%) | not measured (not in brief) | Not tested. Target population ≈63 of 95 by manual classification (2B.2) | Firms without websites; pool of 95 |
| **luxury_real_estate** | 28.3% | 27% (14–44%) | **not measured** | Luxury positioning: **not established** from any source tested | A source that records tier for DENUE's León population |
| **corporate_legal** | 17.3% | 17–40% | **not measured** | Corporate / practice area: **not established** from any source tested | A source that records practice area for non-elite León firms |

### 9. Architectural implications

These are descriptive, evidence-supported implications. **Nothing is implemented**, and `docs/01`'s
schema, weights and thresholds are unchanged. For each one, the existing mechanism in `docs/01` is
named so the implication can be judged against the current design.

| Implication | Evidence | `docs/01` today | Assessment |
|---|---|---|---|
| **DENUE is one Source adapter, not the universal source** | Every phase. Ratings absent (§7); tier and practice area absent (2C); only partly recoverable elsewhere (2D) | `Source` protocol, with DENUE as its only v0.1 implementation | **Supported, and consistent with the existing design.** No change implied |
| **Domain resolution as a separate stage** | A/n from 3% to 73% by market. Local keys (`raz_social`, name, email domain) reach 0.9–25.3% at no external cost. 94% false recovery without the generic-name guard (partial 2D) | Pipeline has no resolution stage between `dedupe` and `audit`; `docs/02` Phase 2 said one becomes "required" below ~30% fill | **Supported, conditionally.** Effective for incorporated, branded populations; negligible for medical practices and architecture |
| **Second-source enrichment separate from discovery** | Doctoralia returns fields for records DENUE already found; it discovers nothing and gives no domains | `Source` returns new records; enrichment of an existing company has no separate seam | **Supported by the shape of the results.** Only weakly supported by volume, since the one working enricher reaches 25% of one market |
| **Field-level provenance** | Within one record: domain from the email key, specialty from Doctoralia, everything else from DENUE, each at a different confidence | `company_link` records provenance per source, per company. Field winners are resolved at read time by source priority | **Supported.** Per-company links can't say which field came from which source at what confidence. The evidence shows the need; how to model it is Phase 3+ design, not decided here |
| **Explicit handling of shared parent domains** | 20 of 38 class-A results were parent domains; `castores` ×3 and `leon-mexico` ×3 in one sample; 9 medical records resolved to hospital domains | Dedup tier 2 auto-merges on same domain, excluding shared hosts | **Supported, and it matters.** Under tier 2 as written, the several León records resolving to `leon-mexico.com.mx` would auto-merge: branches collapsed into one company, or distinct consultorios merged into their hospital. Recorded as a finding, not a rule change |
| **`clee` and company relationships** | `clee` links same-firm establishments by definition (§2); sales booths and branches point at parent domains (2C.2, 2D) | Not modeled | **Supported.** Its availability in the live API is **unverified** (§10) |
| **Website audit on domains found outside DENUE** | 24 new unique domains from 150 no-website records (2D). Some have expired TLS or dead DNS | Audit reads `company.website_url` | **Supported.** Audit should accept a resolved domain along with its provenance and ownership type |
| **Scoring distinguishes observed from inferred signals** | `raz_social` absence encodes persona física by INEGI policy (§2), an inference from a documented rule. Doctoralia positioning is self-description. Parent-domain audits describe the parent, not the branch | `raw.*` / `derived.*` separation exists for website signals only | **Supported in principle.** Several company-level inputs are inferred or second-hand, and scoring reasons would otherwise present them as if observed. No weights or rules are proposed |

### 10. Remaining unknowns

#### Live DENUE API — still unresolved

Re-checked against §2, §13, 2B.4, 2C.7 and both 2D sections. Every item is still open, because no
token has been requested in any phase:

| Item | Status | Why it matters |
|---|---|---|
| Authentication | **UNVERIFIED** | Token in the URL path, per documentation only |
| Pagination | **UNVERIFIED** | Max page size, behavior past the end of results, ordering stability. Required for `docs/02` Phase 3's `{"new": 0}` check |
| Rate limits | **UNVERIFIED** | None published; none observed |
| Retry / error behavior | **UNVERIFIED** | `docs/01` specifies 429 and 5xx handling against behavior nobody has seen |
| Response schema | **UNVERIFIED** | Documentation lists 19–34 fields by method; the bulk file has 42 |
| `correoelec` returned? | **UNVERIFIED** | Load-bearing for domain resolution (2D §2.4: 25.3% of logistics no-website records) |
| `clee` returned? | **UNVERIFIED** | Load-bearing for multi-location detection and parent handling |
| `raz_social` returned? | **UNVERIFIED** | Load-bearing since §7: the strongest discriminator measured in five markets |
| Reproducibility / idempotency | **UNVERIFIED** | Whether identical queries return identical sets |
| API vs bulk equivalence | **UNVERIFIED** | Every Phase 2 number comes from the bulk file |

#### Other open questions

1. **Google Maps as an enrichment source: UNTESTED.** It was the brief's remaining named source.
   Access was not obtainable in this environment.
2. **Google Places pricing and ToS** (`docs/01` OD#1, `docs/03` C4). Unchanged since 2026-09-22.
3. **AMPI León membership**: no public route found.
4. **Doctoralia terms for automated access**: not reviewed.
5. **Legal domain recovery**: 7 unsearched records leave a 17–40% range.
6. **Whether parent-domain branches are prospects**: a commercial question (2D).
7. **Precision of an automated resolver** compared with manual judgment: not measured.
8. Unchanged since §13: full-population reachability for the sampled markets; DENUE staleness over
   time.

### 11. Phase 2 closeout

#### Q1. What has been established about DENUE as a discovery source?

Measured directly on 1,218,598 records across five states (bulk file, edition 05/2026):

- **The mapping is sound.** Every `docs/03` §5 SCIAN code exists in SCIAN 2018 with the exact
  description (§3).
- **Geography is complete.** Coordinates, postal code and colonia are present in 100% of records (§6).
- **Website fill varies by market** (León):

  | Market | Website fill |
  |---|---|
  | medical | 10.7% |
  | corporate_legal | 17.3% |
  | architecture | 23.2% |
  | luxury_real_estate | 28.3% |
  | logistics | 48.6% |

  Medical stays between 7.8% and 14.8% in all five cities measured (2B.1).
- **Email is present** at 44.7–65.4% across markets in León. Its content ranges from mostly personal
  addresses (medical) to mostly corporate ones (logistics) (§9).
- **`raz_social` presence** consistently separates incorporated firms from personas físicas, in all
  five markets (2C.5).
- **`per_ocu` (estrato)** gives employee band at 100% coverage.
- **`clee`** links establishments of the same firm, by definition (§2).
- **Market by market**, the SCIAN pool relates to the `docs/03` definition differently:
  - Logistics: the SCIAN pool **is** the market definition.
  - Architecture: approximates it, with ≈17% contamination.
  - Medical, luxury_real_estate and corporate_legal: the pool is a **potentially relevant population**,
    not a target population.

  These are descriptive states, not a ranking.

#### Q2. Which limitations are structural to DENUE?

These are inherent in the data model or in INEGI policy, and no amount of volume or geography changes
them:

1. **Tier is not encoded.** SCIAN classifies activity (`docs/03` §0), and names almost never declare
   it: 0.37% luxury wording, 0.00% boutique, 8.55% any legal practice area (2C).
2. **No ratings or reviews.** There is no such field (§7).
3. **Personas físicas are unnamed by policy.** INEGI withholds `raz_social` for them. Where they
   dominate (medical consultorios 96.4%; 541110 at 81.2%), there is no legal name to join on, and
   names are often generic.
4. **Generic names are common.** Examples: `CONSULTORIO DENTAL` ×1,908 in CDMX, `DESPACHO JURIDICO`
   ×57 in León. This is a hazard for dedup and for any name-keyed join (§11, 2B.1, 2C.3, 2D).
5. **Establishments are not companies.** Branches, sales booths and hospital-tower consultorios are
   separate records (2C.2, 2D).
6. **Annual snapshot.** The edition was ~4 months old at measurement. Staleness itself was not
   measured.

#### Q3. Which limitations are potentially recoverable through domain resolution?

**Only the missing website, and only for some markets** (full 2D, n=30 each):

| Market | Recovery |
|---|---|
| logistics | 73% |
| luxury_real_estate | 27% |
| corporate_legal | 17–40% |
| medical | 7%, with 0 practice-owned domains |
| architecture | 3% |

- A large share of what is recovered is parent or shared domains.
- Local keys (`raz_social`, name, email domain) supply much of it at no external cost.
- **Domain resolution does not recover tier, specialty or ratings.**
- `docs/02`'s stop-and-rethink condition has two halves. For medical in León, both have now been
  measured:
  - website fill under ~15%: **10.7%**;
  - domain resolution: 0 practice-owned domains recovered in 30.

  Whether that meets `docs/02`'s wording ("unreliable") is a judgment for the project owner, and is
  not made here.

#### Q4. Can a second source reliably enrich DENUE records?

**Not established for any source tested.**

- The only source that enriched DENUE records at all was Doctoralia: specialty for 25% of a
  20-record medical sample.
- LuxuryEstate, Legal 500 and Chambers matched 0 of 20 each.
- AMPI and bar associations could not be accessed.
- **Google Maps is untested.**

So Phase 2 cannot answer "yes" or "no" for second-source enrichment in general. It answers it only
for the sources it could reach.

#### Q5. Can Google Maps provide the missing attributes?

| Market | Answer |
|---|---|
| medical | **Unknown.** Not measured. `docs/03` records the research's claim that Google Maps exposes ratings, review counts and category labels (C2, C4). That claim is **SOURCE CLAIM** and remains unverified |
| luxury_real_estate | **Unknown.** Not measured |
| corporate_legal | **Unknown.** Not measured |

**Google Maps remains an open enrichment-source question.** It can be tested later as a separate
spike if it becomes necessary. §12 explains why it does not block Phase 3.

#### Q6. What does the evidence imply about Prospect Engine architecture?

See §9. In summary, the evidence supports:

- DENUE as one `Source`, which is already the design;
- a domain-resolution stage, useful where records are incorporated and branded;
- enrichment as a separate seam from discovery;
- provenance per field rather than only per company;
- explicit handling of parent and shared domains, which dedup tier 2 as written would collapse;
- `clee` as a relationship key, subject to API availability;
- audit that accepts externally resolved domains;
- scoring inputs that record whether a signal was observed or inferred.

None of these is implemented. None changes `docs/01`'s schema, weights or thresholds in this
document.

#### Q7. What remains unknown?

See §10. The decisive unknowns are technical. **Every live DENUE API property is still unverified**,
including whether the API returns `correoelec`, `clee` and `raz_social` — the three fields Phase 2's
findings rely on most. Beyond that, the external-source questions are still open: Google Maps,
Places ToS and pricing, AMPI, and Doctoralia terms.

#### Q8. What is the minimum next step before Phase 3?

**A technical DENUE API spike.** The evidence supports this conclusion:

- **`docs/02` requires it.** Phase 2 required token registration and rate-limit and pagination
  verification; §13 recorded both as **FAIL**. Phase 3's checks — retry and backoff, rate limiting,
  and a second identical run returning `{"new": 0}` — are statements about live API behavior that
  cannot be built or tested against an unverified source.
- **Phase 2's field findings assume the bulk file's 42 columns.** If the API omits `raz_social`,
  `clee` or `correoelec`, several conclusions in this document change for an API-based pipeline:
  - tier proxies (§7);
  - multi-location handling (§2, 2D);
  - the cheapest domain-resolution path (2D §2.4).
- **Google Maps does not block Phase 3.** Phase 3 is DENUE discovery only. `docs/01` places ratings
  in v0.2 ("must resolve before v0.2"), not v0.1. It remains necessary before scoring is complete.

### 12. Minimum next step before Phase 3

#### The boundary

```
RESEARCH COMPLETE (Phases 2–2E, this document)
        ↓
TECHNICAL DENUE API SPIKE   ← next; requires authorization to register for an INEGI token
        ↓
IMPLEMENTATION (docs/02 Phase 3 onward)
```

**This session does not cross that boundary.**

#### What the API spike must answer

These are the questions only. Its design is left to that spike.

1. **Authentication.** Register a token, which is an account tied to a Verk email address and needs
   the project owner's authorization. Confirm the token works on `BuscarAreaAct` and
   `BuscarAreaActEstr`.
2. **Response schema.** Compare one León query's API response field by field with the bulk file's
   42 columns. **Explicitly confirm or refute that `raz_social`, `clee` and `correoelec` are
   returned.**
3. **Pagination.** Maximum page size, behavior past the end, and ordering stability across pages.
4. **Rate limits and errors.** Whatever is observable at polite request rates. Do not probe limits
   aggressively.
5. **Idempotency.** Run an identical query twice and compare the result sets.
6. **Bulk equivalence.** Compare counts for one market in León between the API and the 05/2026 bulk
   file.

#### Not part of the next step

- Google Maps
- Places pricing
- AMPI
- Doctoralia terms

Each is a **separate, optional** spike, triggered only if a later decision needs it — for example,
`docs/01` OD#1 before v0.2. **The commercial pilot remains an explicit downstream decision**, and
nothing in Phase 2 selects it.

#### Sources — Phase 2E

- **Local:** the Phase 2D Test B sample (seed 2026) from `denue_11_csv.zip`, edition
  `MEX-INEGI.EEC2.05-DENUE-2026`, modified 2026-05-20.
- **Access attempts:** one web search, refused because the 200/200 budget was exhausted, and one
  fetch of a `google.com/maps/search/` URL, which returned an empty JavaScript shell.
- **No Google Maps data was obtained.**
- **No DENUE API call was made, no token or key was requested or used, and no code was written.**
- Every other figure in this section is carried over from earlier sections of this document and is
  cited by section. **No new measurement was introduced except the access attempts.**
