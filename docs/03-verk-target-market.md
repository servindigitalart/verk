# Verk Target Market

> Commercial specification for the Prospect Engine.
> Primary source: **"Nichos Web México: Estrategia Cold Outreach"** (internal research, ~6,300 words,
> 58 cited sources). Referred to below as **the research**.
>
> This document does **not** modify `docs/01-prospect-engine-architecture.md` or
> `docs/02-prospect-engine-roadmap.md`. Those remain the authority on everything technical.
>
> Status: **draft, pending approval** — 2026-09-22.

---

## Evidence labels used throughout

Every non-obvious claim below carries one of these. Nothing is presented as confirmed fact unless the
research or an external official source confirms it.

| Label | Meaning |
|---|---|
| **SOURCE CLAIM** | Stated in the research. Reproduced faithfully. Not independently verified by us. |
| **COMMERCIAL HYPOTHESIS** | The research's reasoning or positioning, not a measurable fact. |
| **REQUIRES VALIDATION** | Cannot become a system rule until measured — usually by the DENUE spike (Roadmap Phase 2). |
| **VERIFIED EXTERNAL** | Confirmed against an official/primary source outside the research, cited in §5. |
| **DERIVED** | Our translation of a research statement into engine vocabulary. Traceable to a quoted claim. |

---

## 0. The finding that shapes this document

Before anything else, because it affects §5, §6, §9, §10 and the Phase 2 spike:

**SCIAN classifies economic activity. It does not classify market tier.**

Every one of the research's five markets is defined by a *tier* qualifier — *de especialidad*,
*de lujo*, *premium*, *boutique*, *de alta gama*, *corporativo*. SCIAN has no such concept. Verified
against INEGI's catalog (§5):

- A fertility clinic, a cosmetic surgeon and a cardiologist are all **621113**.
- A Sotheby's luxury brokerage and a one-person storefront agency are both **531210**.
- A Legal 500-ranked corporate firm and a neighborhood notary-adjacent practice are both **541110**.
- "Turismo médico" has **no SCIAN code at all**. It is a business model, not an industry.

**Consequence:** DENUE can tell us *what a business does* and *where it is*. It cannot tell us
whether it is the premium operator the research targets. The tier dimension must be recovered
**after** discovery, from observable signals — employee band (`estrato`), colonia/postal code,
website quality, review volume — not from a discovery-time filter.

This is not a flaw in the research. The research prospects via Google Maps, where tier is partly
visible through ratings, review counts and category labels. The Prospect Engine's v0.1 is
DENUE-only. The two do not line up, and that gap is recorded as **Contradiction C3** in §14 rather
than quietly patched here.

---

## 1. Commercial Thesis

The research's thesis, preserved. A market qualifies for Verk when five conditions hold together:

| Condition | The research's framing |
|---|---|
| **High economic value** | Transaction or contract values large enough that a premium web rebuild is a rounding error against a single closed deal. |
| **Observable digital problems** | The technical deficiency is visible from outside — measurable without access to the business. |
| **Ability to pay** | "La sensibilidad al precio es baja" — price is not the objection when the pitch is framed as ROI. **COMMERCIAL HYPOTHESIS** |
| **Sufficient company density** | Enough economic units to run systematic campaigns rather than one-off deals. |
| **Systematic prospectability** | The market can be enumerated from directories, associations or geospatial extraction. |

The research states the operative asymmetry directly: identify

> "los cinco nichos de negocio en México que presentan la mayor discrepancia entre su alto valor
> transaccional y su precaria infraestructura web actual."

And the positioning that follows from it:

> "el servicio no se comercializa como el mero diseño de una página web, sino como la reconstrucción
> de la infraestructura digital del negocio."

**This aligns with the Prospect Engine's scoring design.** `docs/01`'s `quality_gate`
(`digital opportunity counts only where business quality exists`) is the mechanical expression of the
research's *discrepancy* thesis. The two documents agree on this point independently, which is the
strongest signal in either of them. **DERIVED**

### Macro context the research supplies

| Claim | Label |
|---|---|
| 95% of Mexican SMBs projected significant digitalization investment (2024) | **SOURCE CLAIM** (Telefónica México) |
| A decade of Wix / Squarespace / plugin-heavy WordPress created broad technical debt | **SOURCE CLAIM** |
| Core Web Vitals (LCP in particular) now gates organic position | **SOURCE CLAIM** |
| Cold email ROI in Hispanic markets ≈ $42 per $1 invested | **SOURCE CLAIM** — a widely-circulated general email-marketing figure, not specific to Mexican B2B cold outreach. Do not use as a planning input. **REQUIRES VALIDATION** |
| Premium web rebuild pricing ≈ MXN $7,000–30,000 | **SOURCE CLAIM** — this is Verk's own pricing decision, not a market fact. Noted because the research uses it to argue affordability. |

---

## 2. Target Market Overview

The five markets, in the research's own order. **No ranking, no scoring, no "best market" declared.**
§10 records which one the research recommended and why, as a documented recommendation — not as a
decision made here.

| Market | Original research name | Business types | Core problem | Relevant Verk capabilities | Discovery potential | Initial geography | Decision maker |
|---|---|---|---|---|---|---|---|
| **Medical Specialty** | "Sector Médico Privado de Especialidad y Alta Gama" | Private specialty clinics, fertility clinics, cosmetic/plastic surgeons, bariatric clinics, boutique hospitals, aesthetic dentistry, sub-specialty consultorios | YMYL/E-E-A-T algorithmic penalty; before/after galleries destroying LCP; dated design failing to project clinical credibility to cross-border patients | High-performance websites · Technical SEO · Lead capture · WhatsApp automation · CRM/pipeline | **High** — research claims +20,000 units, "altamente concentrados y perfilables" **SOURCE CLAIM** | CDMX, MTY, GDL, border corridors (Tijuana, Nuevo Laredo) **SOURCE CLAIM** | Cirujano principal / Director Médico / Administrador general — research notes a flat hierarchy where one person holds decision authority **SOURCE CLAIM** |
| **Logistics B2B** | "Logística B2B y Autotransporte de Carga Transfronterizo (Nearshoring)" | Freight carriers, 3PL, warehousing, customs brokers (agencias aduanales) | Sites built early last decade; no SSL; not responsive; heavy unoptimized fleet photography; no English version for the anglophone buyer; security exposure | High-performance websites · Business systems · Integrations · Custom platforms · Lead capture | **Medium-High** — research claims +10,000 formal units **SOURCE CLAIM** | Nuevo León, Baja California, Chihuahua, Querétaro, Jalisco, San Luis Potosí **SOURCE CLAIM** | Director General / Gerente Comercial / CEO **DERIVED** from the research's "tomador de decisión final (… CEO)" |
| **Luxury Real Estate** | "Bienes Raíces de Alta Gama, Desarrollos Boutique y Brokers de Lujo" | Boutique brokerages, luxury property brokers, premium developers, prestige franchise offices | IDX/MLS plugin bloat turning the site into a "agujero negro" of server queries; uncompressed hi-res carousels; "síndrome del fantasma de barrio" — competing on broad terms against portals instead of transactional local intent | High-performance websites · Technical SEO · Lead capture · WhatsApp automation · CRM/pipeline | **Medium** — research claims +5,000 offices/developers/premium agents **SOURCE CLAIM** | Polanco (CDMX), San Pedro Garza García (NL), San Miguel de Allende, Los Cabos, Riviera Maya **SOURCE CLAIM** | Broker / Socio / Director Comercial **DERIVED** |
| **Architecture & Design** | "Firmas de Arquitectura y Diseño de Interiores Especializado" | Independent architecture practices, high-end interior design studios, boutique construction firms | Unrestricted visual overload — extreme-resolution photography and heavy photorealistic renders on Wix/WordPress artistic templates; abstract navigation producing confusing menus and poor information hierarchy; no SEO on visual content | High-performance websites · Technical SEO · Lead capture | **Medium-High** — research claims +15,000 units and independent professionals **SOURCE CLAIM** | Urban and tourism development clusters **SOURCE CLAIM** — not enumerated by the research |  Socio Fundador / Director de despacho **DERIVED** from "Socio Fundador" |
| **Corporate Legal** | "Servicios Legales Corporativos, Despachos Jurídicos Boutique y Consultorías de Compliance" | Corporate law firms, boutique legal practices, compliance consultancies | Decade-old platforms; rigid layouts; dated typography; horizontal information architecture that buries partner profiles; no mobile adaptation; unpatched dynamic CMS as an institutional liability | High-performance websites · Business systems · Integrations | **Medium** — research claims +8,000 units in legal services and structured business consulting **SOURCE CLAIM** | CDMX, Nuevo León, Jalisco, Estado de México **SOURCE CLAIM** | Socio Director / Managing Partner **SOURCE CLAIM** |

**Capability vocabulary used above** (fixed list, as given): High-performance websites · Technical SEO ·
Lead capture · CRM/pipeline · WhatsApp automation · Email automation · AI · Integrations ·
Business systems · Custom platforms.

Note that **AI**, **Email automation** and several others appear in *no* market row. The research does
not support them as entry problems for any of the five markets. They are not assigned here merely to
fill cells.

---

## 3. Market Definitions

### 3.1 Medical Specialty — `medical_specialty`

**Market definition.** Private-sector healthcare providers delivering high-ticket elective or
specialty procedures, where the patient actively researches and chooses the provider, and where a
meaningful share of demand may be cross-border. The research's two economic engines: domestic
upper/upper-middle class demand, and international medical tourism from the US and Canada.
**SOURCE CLAIM**

**Include**
- Fertility / assisted reproduction clinics
- Cosmetic and plastic surgery practices
- Bariatric clinics
- Aesthetic dentistry practices
- Boutique hospitals and autonomous specialty units
- Sub-specialty consultorios (the research names "Clínica de Fertilidad", "Cirujano Plástico",
  "Clínica Bariátrica" as literal search categories)

**Exclude**
- Public sector facilities (IMSS, ISSSTE, Secretaría de Salud) — no commercial buying process.
  SCIAN separates these explicitly; see §5.
- General medicine consultorios with no elective/specialty procedure — outside the research's
  high-ticket framing.
- Pharmacies, medical labs, medical equipment retail — not the research's target.
- Large hospital groups and institutional chains — **REQUIRES VALIDATION**: the research targets
  "clínicas independientes y cirujanos especialistas" and explicitly contrasts them against
  corporate structures. Whether mid-size private hospital groups qualify is undecided.

**Typical business model.** Per-procedure fees. The research cites a basic IVF cycle at
MXN $90,000–150,000 and a Mexican cosmetic surgery market moving from USD $1.49B (2024) toward
USD $3.00B+ (2033), CAGR >8%. **SOURCE CLAIM** Cross-border patients are drawn by proximity, clinical
quality and comparative cost. **SOURCE CLAIM**

**Digital problems** (all **SOURCE CLAIM**)
1. Catastrophic load speed from uncompressed, non-lazy-loaded before/after image galleries → immediate
   abandonment.
2. Severe algorithmic penalty — Google classifies medical content as YMYL and enforces E-E-A-T.
   A slow site with broken links and dated design reads as lacking authority to both algorithm and patient.
3. Dated design fails to convey asepsis and technological currency. The research's strongest argument:
   for a US patient weighing a foreign clinic, **site quality is read as a proxy for facility quality**.
4. Up to 80% of Mexican internet users research health information online before a clinical decision.
5. Most such professionals still operate on obsolete visual builders or plugin-saturated WordPress.

**Relevant Verk capabilities**
| Capability | Grounding |
|---|---|
| High-performance websites | Directly addresses (1) and (3) — image pipeline, LCP |
| Technical SEO | Directly addresses (2) — YMYL/E-E-A-T signals |
| Lead capture | Research's conversion event is "el primer paciente adicional que decida agendar una cita" |
| CRM / pipeline | **DERIVED** — follows from appointment capture; the research does not name a CRM problem |
| WhatsApp automation | **DERIVED** — the research establishes WhatsApp's supremacy in Mexican executive messaging in its *methodology* section, and names it explicitly for real estate, **not** for medical. Verk's own `docs/01-brand-strategy.md` lists WhatsApp integration as a clinic need. Cross-source, not research-sourced. **REQUIRES VALIDATION** |

Not supported by the research for this market: AI, Email automation, Custom platforms.

**Discovery sources** (research order): Google Maps geospatial extraction in border zones and
CDMX/MTY hubs · Doctoralia · SEASS directories · medical tourism listings.
**The research does not name DENUE for this market.** See Contradiction C2 (§14).

**Decision maker.** Cirujano principal, Director Médico, or Administrador general. The research
argues this market has the lowest hierarchical friction of the five: "una estructura gerencial
horizontal donde el cirujano principal o el administrador general concentra el poder de decisión
absoluto." **SOURCE CLAIM** — Phase 1 defines the role only; no contact discovery is built.

---

### 3.2 Logistics B2B — `logistics_b2b`

**Market definition.** Companies providing physical supply-chain services in Mexico's nearshoring
corridors: freight trucking, 3PL, warehousing, and customs brokerage. The buyer is another business —
frequently a foreign manufacturer's procurement function. **SOURCE CLAIM**

**Include**
- Freight carriers (autotransporte de carga, general and specialized)
- 3PL and logistics operators
- Warehousing and almacenadoras
- Agencias aduanales (customs brokers)

**Exclude**
- Passenger transport — a different industry with a consumer buyer.
- Last-mile parcel and courier — the research's thesis rests on multi-year B2B contracts, not
  transactional delivery.
- Owner-operators and micro carriers — the research specifies "empresas formales" and
  "unidades económicas consolidadas a nivel corporativo."
- Freight forwarders that are purely digital marketplaces — **REQUIRES VALIDATION**, not addressed.

**Typical business model.** Multi-year B2B contracts worth hundreds of thousands to millions of USD —
cold chain, auto parts, electronics, cross-border medical devices. **SOURCE CLAIM** The research cites
10,800+ corporate-level economic units in freight trucking alone, and notes nearshoring has doubled
demand for industrial space and logistics services versus pre-pandemic levels. **SOURCE CLAIM**

**Digital problems** (all **SOURCE CLAIM**)
1. Transport and storage ranks among Mexico's most digitally lagging sectors; under 40% of micro and
   mid-size firms employ cybersecurity measures or contemporary web architectures.
2. Sites built in the early 2010s, often on abandoned WordPress installs.
3. Missing or outdated SSL certificates.
4. No mobile adaptability.
5. Heavy uncompressed fleet photography.
6. No optimized tracking portals — information architecture gap.
7. No multilingual optimization for the anglophone market — "lo que ahuyenta a inversores extranjeros."
8. Unoptimized, database-dependent code as an institutional data-hijacking exposure.

**The core commercial mechanism** — the research's sharpest argument for this market: when a
procurement manager at a Texas or Michigan manufacturer runs due diligence on Mexican logistics
suppliers, **that evaluation begins at the supplier's website.** A slow or unstable site
unconsciously signals operational instability and absent international quality standards.
**COMMERCIAL HYPOTHESIS**

**Relevant Verk capabilities**
| Capability | Grounding |
|---|---|
| High-performance websites | Addresses (2)(3)(4)(5) and the due-diligence mechanism |
| Business systems | Addresses (6) — tracking portals |
| Integrations | **DERIVED** — a tracking portal implies TMS/ERP integration. Not stated by the research |
| Custom platforms | **DERIVED** — same basis as above |
| Lead capture | **DERIVED** — B2B contact/quote flows. Weakest mapping in this market; contracts here are relationship-driven, not form-driven **REQUIRES VALIDATION** |

Explicitly relevant but **outside Verk's listed capability set**: multilingual (ES/EN) site delivery,
raised by the research as problem (7). Recorded in §12 Open Questions.

Not supported by the research: Technical SEO (never named as a problem here), AI,
WhatsApp automation, Email automation, CRM/pipeline.

**Discovery sources** (research order): industrial chamber-of-commerce directories · **AMACARGA** ·
industrial-park polygon extraction via Google Maps · Apollo B2B · LinkedIn · **DENUE**
(named explicitly by the research for this market).

**Decision maker.** Directivos / CEO. The research's enrichment stage names "Director Médico,
Socio Fundador, CEO" as the general decision-maker set; CEO is the one that fits here. **DERIVED**

---

### 3.3 Luxury Real Estate — `luxury_real_estate`

**Market definition.** The high-value tier of Mexican real estate: boutique agencies, luxury property
brokers, premium developers and prestige franchise offices operating in high-purchasing-power
enclaves. Explicitly **not** the national aggregator portals, which the research treats as the
competitor rather than the prospect. **SOURCE CLAIM**

**Include**
- Boutique real estate agencies
- Luxury property brokers (independent)
- Premium / boutique developers
- Prestige franchise offices (the research names Sotheby's International Realty as the archetype)

**Exclude**
- National aggregator portals — competitors, not prospects. The research is explicit.
- Volume residential developers — the thesis rests on per-transaction commission value, not volume.
- Property management and rental administration — different business model.
- General-market agencies outside high-value enclaves — **the tier boundary is the market's
  definition, and it is exactly what SCIAN cannot express.** See §0.

**Typical business model.** Commission on sale or rental. The research is explicit that market size
here "no se mide por el volumen masivo de transacciones, sino por el valor astronómico de cada
operación individual" — colonial estates, corporate penthouses, beachfront villas. **SOURCE CLAIM**

**Digital problems** (all **SOURCE CLAIM**)
1. WordPress saturated with heavy IDX/MLS database plugins for property listings.
2. Ultra-HD photo carousels with no compression protocol.
3. Resulting code is a "agujero negro" of server queries — response time inflated, CSS render-blocked.
4. "Síndrome del fantasma de barrio": competing futilely on broad terms against giant portals instead
   of optimizing for qualified transactional local-intent searches, which are what actually close.
5. Slow landing pages destroying paid traffic from Google Ads and Meta Ads.

**Paid-acquisition dependency is the distinguishing commercial signal of this market.** The research's
recommended pitch is that site slowness destroys existing ad spend — which presumes the prospect is
already buying ads. **COMMERCIAL HYPOTHESIS**

**Relevant Verk capabilities**
| Capability | Grounding |
|---|---|
| High-performance websites | Addresses (1)(2)(3) — the research names headless/decoupled architecture as the fix |
| Technical SEO | Addresses (4) directly — transactional local intent over broad terms |
| Lead capture | Addresses (5) — converting paid traffic |
| WhatsApp automation | **SOURCE CLAIM for this market specifically**: "la integración de WhatsApp en las estrategias de contacto, presentan tasas de apertura que eclipsan a los canales convencionales" — stated in real estate context |
| CRM / pipeline | **DERIVED** — follows from lead volume. Not named by the research |

Not supported by the research: AI, Email automation, Business systems, Integrations, Custom platforms.

**Discovery sources** (research order): **LuxuryEstate.com** listings · **AMPI** (Asociación Mexicana
de Profesionales Inmobiliarios) · Google Maps extraction over AAA zones · LinkedIn for developers.
**DENUE not named for this market.**

**Decision maker.** Broker, socio, or commercial director. **DERIVED** — the research does not name a
role for this market specifically.

---

### 3.4 Architecture & Design — `architecture_design`

**Market definition.** Design-led professional practices whose portfolio *is* their sales instrument:
independent architecture studios, high-end interior design practices, and boutique construction firms
billing million-peso residential or corporate projects. **SOURCE CLAIM**

**Include**
- Independent architecture practices / despachos
- High-end interior design studios
- Boutique construction firms

**Exclude**
- Large-scale construction contractors and infrastructure builders — industrial procurement,
  not portfolio-driven selling.
- Engineering-only firms with no visual portfolio — the entire thesis is portfolio rendering.
- Individual freelance designers with no firm structure — **REQUIRES VALIDATION**; the research counts
  "unidades y profesionales independientes" together in its +15,000 estimate, so the boundary is
  unresolved in the source itself.

**Typical business model.** Project fees and construction commissions on residential or corporate
work valued in millions of pesos, with wide structural margins. **SOURCE CLAIM** Macro context:
construction is projected to grow ~2.6% annually through the end of the decade and contributes >7%
of national GDP. **SOURCE CLAIM**

**Digital problems** (all **SOURCE CLAIM**)
1. **The cardinal problem: unrestricted visual overload.** Extreme-resolution photography and heavy
   photorealistic renders loaded onto generic platforms (Wix, artistic WordPress templates) that lack
   deep optimization engines and attempt to load dozens of media files simultaneously.
2. Site weight explodes → acute slow-load, devastating for both retention and image SEO.
3. Navigation architecture privileges minimalist abstraction → confusing menus, poor information
   hierarchy, driving away corporate prospects who want concrete answers.
4. No SEO optimization of visual content.

The research flags the irony precisely: these professionals have refined aesthetic judgment and
understand physical-space UX, yet commit elementary technical errors when moving portfolios online.
Its framing of the stakes: *if the portfolio takes fifteen seconds to render on a prospect's phone,
the opportunity is gone before the first image finishes appearing.* **COMMERCIAL HYPOTHESIS**

**Relevant Verk capabilities**
| Capability | Grounding |
|---|---|
| High-performance websites | Addresses (1)(2) — the research names build-time image processing, lazy loading and format transformation as the native fix |
| Technical SEO | Addresses (4) — image SEO specifically |
| Lead capture | Addresses (3) — the conversion failure from abstract navigation |

Not supported by the research: CRM/pipeline, WhatsApp automation, Email automation, AI, Integrations,
Business systems, Custom platforms. **This is the narrowest capability fit of the five markets** —
essentially a website-performance sale. Noted, not corrected.

**Discovery sources** (research order): specialized magazines and awards (**AD México**, **Obras** /
"Diez Despachos") · **Colegios de Arquitectos** · geolocated Google Maps searches for "Despacho de
Arquitectura" at municipal level.
**DENUE not named for this market**, though the research does refer generally to prospecting
"unidades económicas dedicadas a los servicios profesionales y técnicos."

**Decision maker.** Socio fundador / principal of the practice. **DERIVED** from the research's
enrichment stage naming "Socio Fundador."

---

### 3.5 Corporate Legal — `corporate_legal`

**Market definition.** High-level legal services billing corporate fees or monthly retainers
(*igualas*): corporate law firms, boutique practices, and compliance consultancies. Revenue comes
from M&A, regulatory compliance and IP advisory to transnational companies. **SOURCE CLAIM**

**Include**
- Corporate law firms (the research references The Legal 500 and Chambers and Partners rankings as
  the quality marker)
- Boutique legal practices
- Compliance consultancies

**Exclude**
- Individual litigation practitioners and consumer-facing legal services — no corporate retainer model.
- Notarías públicas — a distinct regulated function with a distinct SCIAN class (§5) and, notably,
  no competitive acquisition problem.
- Legal document/trámite services — volume-transactional, not the retainer model.

**Typical business model.** High corporate fees and monthly retainers for M&A, compliance and IP
advisory. **SOURCE CLAIM** The research cites 34,000+ economic units across professional, scientific
and technical services (of which legal is a fraction), concentrated in CDMX, Nuevo León, Jalisco and
Estado de México. **SOURCE CLAIM** — note this figure is for the whole professional-services sector,
not legal alone; the research says so explicitly, and it should not be read as a legal-firm count.

**Digital problems** (all **SOURCE CLAIM**)
1. Web platforms over a decade old — extreme institutional conservatism in tech adoption.
2. Rigid layouts; outdated typography harming legibility.
3. Horizontal information architecture that buries partner profiles.
4. No adaptation to contemporary mobile devices.
5. **The distinctive problem: unmaintained, unpatched dynamic CMS as an institutional liability.**
   In a practice where data protection and corporate confidentiality are non-negotiable mandates,
   a web infrastructure vulnerable to code injection is a critical institutional exposure.

The research's argument for static architecture here is specifically about attack surface: pre-compiled
sites with no live database connected to the public portal reduce it toward zero. **COMMERCIAL HYPOTHESIS**
Secondary benefit it names: a modern site attracts both multinational clients and recent law graduates
evaluating the firm before applying — a talent-acquisition angle, not a client-acquisition one.

**Relevant Verk capabilities**
| Capability | Grounding |
|---|---|
| High-performance websites | Addresses (1)(2)(4) and the static-architecture security argument in (5) |
| Business systems | **DERIVED** — weak. The research names no operational system need here |
| Integrations | **DERIVED** — weak, same basis |

Not supported by the research: Technical SEO (never named as a legal-market problem — these firms are
found by reputation and ranking directories, not search), Lead capture, CRM/pipeline, WhatsApp
automation, Email automation, AI, Custom platforms.

**The research also names the longest sales cycle of the five here**: "La burocracia en la toma de
decisiones puede alargar los ciclos de venta." **SOURCE CLAIM**

**Discovery sources** (research order): **The Legal 500 México** · **DENUE** (named explicitly) ·
barras de abogados · LinkedIn corporate profile extraction · Google Maps.

**Decision maker.** Socio Director / Managing Partner. **SOURCE CLAIM** — named directly, and the
research specifies the required register: a consulting memorandum, never an aggressive commercial tone.

---

## 4. Verk Industry Taxonomy

Three levels. Five markets, twelve submarkets. Small enough to maintain by hand; that is the point.

```
market                    submarket                   business_type
────────────────────────────────────────────────────────────────────────────────
medical_specialty         fertility_clinic            specialized_clinic
                          cosmetic_surgery            specialized_clinic
                          aesthetic_dentistry         private_practice
                          specialty_medical_center    medical_center | boutique_hospital
                          ⤷ medical_tourism is a CROSS-CUTTING ATTRIBUTE, not a submarket

logistics_b2b             freight_trucking            carrier
                          logistics_3pl               logistics_operator
                          warehousing                 warehouse_operator
                          customs_brokerage           customs_broker

luxury_real_estate        luxury_brokerage            brokerage_office
                          premium_developer           developer

architecture_design       architecture_firm           design_practice
                          interior_design             design_practice
                          boutique_construction       construction_firm

corporate_legal           corporate_law_firm          law_firm
                          compliance_consultancy      consultancy
```

### Why `medical_tourism` is an attribute, not a submarket

The research treats medical tourism as one of two demand engines, not as a distinct kind of clinic.
A fertility clinic in Tijuana serving US patients and one in Guadalajara serving domestic patients are
the same submarket with different demand mixes. Medical tourism is not observable from SCIAN, and it
is only partially observable from a website (English version, USD pricing, international patient
page). Modeling it as a submarket would create a category we cannot populate at discovery time.

Modeled instead as a **commercial signal** (§7): `serves_international_audience`. **DERIVED**

### Tier is an attribute too

For the same reason as §0 — `luxury_real_estate`, `boutique_construction` and the "especialidad"
qualifier in medical all encode tier, which discovery cannot filter on. Tier is recovered
post-discovery from signals, not selected at query time. The taxonomy keeps the research's names
because they are the commercial vocabulary; the engine must not assume it can query for them.

---

## 5. SCIAN Mapping

**The research contains no SCIAN codes.** Every code below was verified externally for this section
only, against INEGI's published classification structure. Sources at the end of the section.

### Confidence definitions

| Level | Meaning |
|---|---|
| **CONFIRMED** | Code and official description verified, and the class maps cleanly onto the Verk submarket with acceptable over-inclusion. |
| **PROBABLE** | Code and description verified, but the class materially over-covers or under-covers the submarket. Usable as a discovery query; **not** usable as a market definition. |
| **NEEDS VALIDATION** | No SCIAN class expresses this submarket. Requires the DENUE spike to determine what is actually recoverable. |

### 5.1 Medical Specialty

| SCIAN | Official description | Verk market | Submarket | Confidence | Notes |
|---|---|---|---|---|---|
| 621113 | Consultorios de medicina especializada del sector privado | medical_specialty | fertility_clinic, cosmetic_surgery, specialty_medical_center | **PROBABLE** | The primary code for this market. Covers *all* private specialty consultation — cardiology, gastroenterology, gynecology, nutrition, psychiatry, ophthalmology and more. Fertility and cosmetic surgery are **not separable** at SCIAN level. Expect heavy over-inclusion. |
| 621211 | Consultorios dentales del sector privado | medical_specialty | aesthetic_dentistry | **PROBABLE** | Covers all private dentistry. Aesthetic dentistry is not separable. |
| 622311 | Hospitales del sector privado de otras especialidades médicas | medical_specialty | specialty_medical_center | **PROBABLE** | Matches the research's "hospitales boutique" and "unidad de especialidad autónoma" — but also covers large specialty hospitals the research may intend to exclude. |
| 622111 | Hospitales generales del sector privado | medical_specialty | specialty_medical_center | **NEEDS VALIDATION** | General private hospitals. Whether these are prospects at all is undecided — see §3.1 Exclude. |
| 621111 | Consultorios de medicina general del sector privado | — | — | **EXCLUDED** | General medicine. Outside the research's high-ticket framing. Listed to make the exclusion explicit. |
| 621114, 621212, 622112, 622312 | *(public sector equivalents)* | — | — | **EXCLUDED** | SCIAN separates public from private at class level, which is genuinely useful: the public sector is excluded by code, not by heuristic. |
| — | *turismo médico* | medical_specialty | *(attribute)* | **NEEDS VALIDATION** | **No SCIAN code exists.** Medical tourism is a business model. Not discoverable via DENUE by any code. |

### 5.2 Logistics B2B

| SCIAN | Official description | Verk market | Submarket | Confidence | Notes |
|---|---|---|---|---|---|
| 484121 | Autotransporte foráneo de productos agrícolas sin refrigeración | logistics_b2b | freight_trucking | **PROBABLE** | *Foráneo* (long-haul) classes are the better fit for the cross-border thesis than *local* ones. |
| 484129 | Otro autotransporte foráneo de carga general | logistics_b2b | freight_trucking | **CONFIRMED** | The best single fit for general long-haul freight. |
| 484233 | Autotransporte foráneo con refrigeración | logistics_b2b | freight_trucking | **CONFIRMED** | Directly matches the research's "gestión de cadenas de frío." |
| 484232 | Autotransporte foráneo de materiales y residuos peligrosos | logistics_b2b | freight_trucking | **PROBABLE** | Specialized long-haul. Fit depends on whether hazmat carriers are in scope — not addressed by the research. |
| 484239 | Otro autotransporte foráneo de carga especializado | logistics_b2b | freight_trucking | **CONFIRMED** | Covers auto parts, electronics, medical devices — the research's named cargo types. |
| 484119, 484221–484229 | *(local carriage classes)* | logistics_b2b | freight_trucking | **NEEDS VALIDATION** | Local haulage does not obviously serve the cross-border nearshoring thesis. Include or exclude is an open commercial decision. |
| 488511 | Servicios de agencias aduanales | logistics_b2b | customs_brokerage | **CONFIRMED** | Exact match. The cleanest single code in this entire mapping. |
| 488519 | Otros servicios de intermediación para el transporte de carga | logistics_b2b | logistics_3pl | **PROBABLE** | The closest available code for freight forwarding / 3PL intermediation. SCIAN has no "3PL" concept. |
| 493111 | Almacenes generales de depósito | logistics_b2b | warehousing | **CONFIRMED** | |
| 493119 | Otros servicios de almacenamiento general sin instalaciones especializadas | logistics_b2b | warehousing | **CONFIRMED** | |
| 493120 | Almacenamiento con refrigeración | logistics_b2b | warehousing | **CONFIRMED** | Cold chain, matching the research. |
| 493190 | Otros servicios de almacenamiento con instalaciones especializadas | logistics_b2b | warehousing | **PROBABLE** | |
| 484210 | Servicios de mudanzas | — | — | **EXCLUDED** | Moving services. Consumer-facing; not the B2B contract model. |

### 5.3 Luxury Real Estate

| SCIAN | Official description | Verk market | Submarket | Confidence | Notes |
|---|---|---|---|---|---|
| 531210 | Inmobiliarias y corredores de bienes raíces | luxury_real_estate | luxury_brokerage | **PROBABLE** | The only applicable code. Covers **every** real estate agency and broker in Mexico with no tier distinction whatsoever. The luxury filter is entirely post-discovery. |
| 236112 | Edificación de vivienda multifamiliar | luxury_real_estate | premium_developer | **NEEDS VALIDATION** | Multi-family residential construction. Whether the research's "desarrolladoras premium" are classified here, under 531210, or under a construction code depends on how each firm self-declares to INEGI. Unknown. |
| 236111 | Edificación de vivienda unifamiliar | luxury_real_estate | premium_developer | **NEEDS VALIDATION** | Same uncertainty. Also overlaps `boutique_construction` in §5.4 — the same code may serve two Verk markets, which the taxonomy must tolerate. |
| 531311, 531319 | Servicios de administración de bienes raíces / Otros servicios relacionados | — | — | **EXCLUDED** | Property administration. Different business model — see §3.3 Exclude. |

### 5.4 Architecture & Design

| SCIAN | Official description | Verk market | Submarket | Confidence | Notes |
|---|---|---|---|---|---|
| 541310 | Servicios de arquitectura | architecture_design | architecture_firm | **CONFIRMED** | Exact match for "despacho de arquitectura." |
| 541410 | Diseño y decoración de interiores | architecture_design | interior_design | **CONFIRMED** | Exact match. |
| 541320 | Servicios de arquitectura de paisaje y urbanismo | architecture_design | architecture_firm | **PROBABLE** | Landscape and urbanism. Portfolio-driven like the core market, but the research does not name it. |
| 236221 | Edificación de inmuebles comerciales y de servicios, y otras edificaciones no residenciales, excepto la supervisión | architecture_design | boutique_construction | **NEEDS VALIDATION** | Covers all non-residential building. "Boutique" is not expressible. |
| 236111 / 236112 | Edificación de vivienda unifamiliar / multifamiliar | architecture_design | boutique_construction | **NEEDS VALIDATION** | Overlaps §5.3. Same code, two candidate markets. |
| 541330 | Servicios de ingeniería | — | — | **EXCLUDED** | Engineering without a visual portfolio — see §3.4 Exclude. |
| 236113, 236212, 236222 | *(supervisión classes)* | — | — | **EXCLUDED** | Construction supervision. Not portfolio-driven design practices. |

### 5.5 Corporate Legal

| SCIAN | Official description | Verk market | Submarket | Confidence | Notes |
|---|---|---|---|---|---|
| 541110 | Bufetes jurídicos | corporate_legal | corporate_law_firm | **PROBABLE** | The only code for law firms. Covers every practice from a Legal 500 corporate firm to a two-person litigation office. Tier is invisible. |
| 541610 | Servicios de consultoría en administración | corporate_legal | compliance_consultancy | **NEEDS VALIDATION** | Management consulting — very broad. Whether compliance consultancies self-classify here, under 541110, or under 541690 is unknown. |
| 541690 | Otros servicios de consultoría científica y técnica | corporate_legal | compliance_consultancy | **NEEDS VALIDATION** | Same uncertainty. |
| 541620 | Servicios de consultoría en medio ambiente | — | — | **EXCLUDED** | Environmental consulting. Not the research's compliance framing. |
| 541120 | Notarías públicas | — | — | **EXCLUDED** | Distinct regulated function — see §3.5 Exclude. |
| 541190 | Servicios de apoyo para efectuar trámites legales | — | — | **EXCLUDED** | Transactional trámite services. |

### 5.6 Mapping summary

| Market | Confirmed | Probable | Needs validation |
|---|---|---|---|
| medical_specialty | 0 | 3 | 2 |
| logistics_b2b | 6 | 4 | 1 (a class group) |
| luxury_real_estate | 0 | 1 | 2 |
| architecture_design | 2 | 1 | 2 |
| corporate_legal | 0 | 1 | 2 |

**Read this table carefully.** Logistics B2B is the only market with a clean SCIAN expression — its
submarkets *are* SCIAN activities. Medical Specialty, the market the research recommends as pilot,
has **zero CONFIRMED codes**: its submarkets are procedures, not activities, and SCIAN does not see
procedures. That tension is real and is recorded as Contradiction C3 (§14) and as an explicit input
to the §10 pilot decision.

### Sources consulted for §5

External research was performed **only** for this section, as authorized.

- INEGI — Clasificadores, Catálogo SCIAN 2023 — https://www.inegi.org.mx/scian/
- SCIAN México hierarchical catalog (INEGI-derived structure browser), subsectors 236, 484, 488, 493,
  531, 541, 621, 622 — https://scian-mexico.com/estructura/
- Data México (Secretaría de Economía) — Inmobiliarias y Corredores de Bienes Raíces (531210) —
  https://www.economia.gob.mx/datamexico/es/profile/industry/real-estate-agents-and-brokers
- Datos México — Consultorios de medicina especializada del sector privado (621113) —
  https://datosmexico.com/actividades-economicas/clase/621113/consultorios-de-medicina-especializada-del-sector-privado
- INEGI — DENUE Documento Metodológico — https://www.inegi.org.mx/contenidos/temas/directorio/doc/metodologia.pdf
- INEGI — API del DENUE, field reference — https://www.inegi.org.mx/servicios/api_denue.html

**Caveat on §5 as a whole.** Codes and official descriptions were verified through the structure
browser and cross-checked against Data México / Datos México class pages. They were **not** verified
against a downloaded copy of the official INEGI SCIAN catalog file, and the SCIAN version in the live
DENUE API was not confirmed. **REQUIRES VALIDATION** — one verification task in Roadmap Phase 2, at
the cost of downloading one PDF.

---

## 6. Geographic Strategy

### What the research specifies

| Market | Geographies named | Label |
|---|---|---|
| Medical Specialty | CDMX, Guadalajara, Puebla, border zones (Tijuana, Nuevo Laredo), Monterrey | **SOURCE CLAIM** |
| Logistics B2B | Nuevo León, Baja California, Chihuahua, Querétaro, Jalisco, San Luis Potosí — "el norte y el Bajío" | **SOURCE CLAIM** |
| Luxury Real Estate | Polanco (CDMX), San Pedro Garza García (NL), San Miguel de Allende, Los Cabos, Riviera Maya | **SOURCE CLAIM** |
| Architecture & Design | "clústeres urbanos y turísticos de gran desarrollo" — not enumerated | **SOURCE CLAIM**, unusable as a query without specifics |
| Corporate Legal | CDMX, Nuevo León, Jalisco, Estado de México | **SOURCE CLAIM** |

**León and the Bajío appear nowhere in the research as a target geography** — the Bajío is named only
as part of the logistics corridor, via Querétaro and San Luis Potosí.

`docs/01-brand-strategy.md` defines Verk's V1 market as **"León, Bajío, México."** The two documents
disagree. Recorded as **Contradiction C1** (§14). Not resolved here.

### Pilot geography — UNRESOLVED

`docs/02` Phase 2 uses "dental clinics, León, Guanajuato" as an illustrative example, not a decision.
Three candidate positions, each with a real argument:

| Option | Argument for | Argument against |
|---|---|---|
| **León / Bajío** | Verk's stated V1 market; local knowledge; reachable for in-person close; existing brand positioning | The research's named markets barely overlap it; luxury real estate and corporate legal are thin here |
| **Research-named geography** (CDMX / MTY / border) | Where the research says the money and the pain are | Contradicts brand strategy; no local presence; remote-only sales motion |
| **Logistics in the Bajío corridor** (Querétaro, SLP, Guanajuato) | The only option satisfying **both** documents: the research names this corridor, and it is Verk's region | The research recommends medical, not logistics, as the pilot market — and logistics is a longer, more relationship-driven sale |

**PENDING VALIDATION.** Resolution belongs to §10 plus the Phase 2 DENUE spike, not to this section.

### Expansion geography

Once the pilot passes its check, expansion follows the research's per-market geographies above,
one market-geography pair at a time. `docs/01` requires v0.1 be proven on one niche in one city
before scaling, and nothing here overrides that.

### Geographic representation for the engine

DENUE exposes `entidad federativa`, `municipio`, `localidad`, `colonia`, `código postal`, plus
`latitud`/`longitud`. **VERIFIED EXTERNAL**

This matters more than it appears: the research's luxury enclaves (Polanco, San Pedro Garza García)
are **colonia-level**, not city-level. `colonia` and `código postal` are therefore the only
discovery-time handle we have on the luxury tier — the one place where §0's tier problem is partly
solvable at query time. Whether DENUE's colonia values are clean enough to use this way is
**REQUIRES VALIDATION** (Phase 2).

---

## 7. Prospect Signals

Translation of the research's commercial vocabulary into signals a program can observe. **No weights
are assigned here.** Scoring architecture lives in `docs/01`; this section supplies the vocabulary it
consumes.

Signals are marked by availability: **[DENUE]** available at discovery · **[WEB]** from the website
audit · **[EXT]** requires a source not in v0.1 · **[MANUAL]** human judgment only.

### 7.1 Business signals

| Signal | Availability | Grounding |
|---|---|---|
| `industry_scian` | [DENUE] | Discovery axis. §5 |
| `market` / `submarket` | [DENUE] derived | Via `scian_map`. §4 |
| `state`, `city`, `municipio` | [DENUE] | §6 |
| `colonia`, `postal_code` | [DENUE] | The luxury-enclave handle. §6 |
| `employee_band` (`estrato`) | [DENUE] | Free size proxy. The research's "unidades económicas consolidadas a nivel corporativo" for logistics; the independent-practice framing elsewhere |
| `has_phone` | [DENUE] | |
| `has_email` | [DENUE] | DENUE exposes `correo electrónico` at establishment level **VERIFIED EXTERNAL**. Note: company-level, not person-level — it does **not** make this contact discovery |
| `has_website_recorded` | [DENUE] | `página de internet`. The single most load-bearing field for the whole pipeline — see §12 |
| `latitude` / `longitude` | [DENUE] | |
| `rating` | **[EXT]** | Research leans on Google ratings as a pain filter. **Not in DENUE.** Blocked by `docs/01` Open decision #1 |
| `review_count` | **[EXT]** | Same. The research's "+247 reviews" style of signal is unavailable in v0.1 |
| `sector_public_private` | [DENUE] | Free — SCIAN separates public/private at class level for medical. §5.1 |

### 7.2 Website signals

Each maps to a `derived.*` signal already defined in `docs/01` §Website intelligence, or flags a gap.

| Signal | Research grounding | Engine mapping |
|---|---|---|
| `website_exists` | All five markets | `company.website_url is null` |
| `website_unreachable` | Logistics: "instalaciones de WordPress abandonadas" | `derived.site_unreachable` |
| `no_https` / `invalid_ssl` | Logistics: "sin certificados SSL actualizados" **SOURCE CLAIM** | `raw.https_failed`, `raw.ssl_valid` |
| `not_mobile_ready` | Logistics: "sin adaptabilidad para dispositivos móviles"; Legal: "falta de adaptación total a dispositivos móviles" **SOURCE CLAIM** | `derived.not_mobile_ready` |
| `heavy_page_weight` | **The strongest cross-market signal in the research.** Medical: before/after galleries. Real estate: ultra-HD carousels. Architecture: extreme-resolution renders. Logistics: uncompressed fleet photos | `raw.html_bytes`, `raw.image_count`, `raw.script_tag_count` — **all three are weak proxies for real image weight** |
| `unoptimized_images` | Named in four of five markets | **GAP** — `docs/01` v0.1 does not fetch images or measure their bytes. See §12 |
| `dated_platform` | Wix / Squarespace / plugin-heavy WordPress across all markets | `derived.dated_platform`, `raw.cms_guess` |
| `plugin_bloat` | Real estate: IDX/MLS plugins; medical: "plantillas saturadas de complementos" | **PARTIAL** — `raw.script_tag_count` and `raw.cms_guess` only approximate it |
| `weak_seo_basics` | Medical (YMYL/E-E-A-T); architecture (image SEO); real estate (broad vs transactional terms) | `derived.weak_seo_basics` |
| `missing_contact_form` | Medical: appointment booking; architecture: conversion failure from abstract navigation | `derived.missing_contact_form` |
| `no_whatsapp` | Real estate **SOURCE CLAIM**; general methodology | `raw.whatsapp_links` |
| `no_analytics` | **DERIVED** — not named by the research in any market | `derived.no_analytics` |
| `no_booking` | Medical: "agendar una cita" | `raw.booking_links` |
| `no_english_version` | **Logistics, explicitly**: "sin optimización multilingüe para el mercado anglosajón"; medical: cross-border patients | **GAP** — no signal defined in `docs/01`. See §12 |
| `weak_information_architecture` | Architecture: "menús confusos y jerarquía de información pobre"; legal: "arquitecturas de información horizontales que entierran el perfil de sus socios" | **GAP** — genuinely hard to observe from one homepage fetch. Possible weak proxies: nav link count, heading depth. **REQUIRES VALIDATION** |
| `slow_response` | All markets | `raw.response_time_ms` — TTFB only, not LCP. The research's argument is about LCP, which v0.1 does not measure |
| `security_exposure` | Legal (5); logistics (8) — unpatched dynamic CMS | **PARTIAL** — `raw.cms_guess` detects WordPress but not its patch level. We will not probe for vulnerabilities; that is out of scope and out of bounds |

### 7.3 Commercial signals

Observable indicators of tier and buying capacity — the recovery mechanism for §0.

| Signal | Availability | Grounding |
|---|---|---|
| `high_value_service` | [DENUE] via submarket | Structural to the market definition |
| `premium_positioning` | **[WEB] + [MANUAL]** | **The tier signal. Currently has no reliable automated definition.** Candidate proxies: colonia, price language on site, English content, brand-name franchise. **REQUIRES VALIDATION** |
| `serves_international_audience` | [WEB] | Medical tourism and nearshoring both depend on it. Detectable via English version, USD pricing, "international patients" page. Currently a **GAP** in `docs/01` |
| `multiple_locations` | [DENUE] partial | Multiple establishments under one razón social. Detectable via dedup grouping |
| `b2b_orientation` | [DENUE] via market | Structural: logistics and legal are B2B; medical and real estate are B2C/B2B2C |
| `paid_acquisition_dependency` | **[WEB]** | **Real estate specifically** — the research's pitch presumes active ad spend. Partial proxy: presence of GA4/GTM/Meta Pixel/TikTok Pixel, already in `docs/01`'s `raw.*` set |
| `established_operation` | [DENUE] | Via `employee_band`. Legal and logistics both emphasize institutional standing |

### 7.4 Negative signals

Characteristics that should reduce relevance.

| Signal | Grounding |
|---|---|
| `public_sector` | Not a commercial buyer. Excludable by SCIAN class. §5.1 |
| `no_website_and_no_reviews` | **The §0 principle applied.** `docs/01` states it directly: a dead site on a business with 300 reviews is the best prospect in the dataset; a dead site on a business with 2 reviews is probably a dead business |
| `micro_unit` | `estrato 0-5`. The research specifies "empresas formales" and corporate-level units for logistics. **REQUIRES VALIDATION** for medical and architecture, where a small unit may be exactly the independent practice the research targets |
| `already_modern_site` | No opportunity. Fast, responsive, current platform, good SEO basics |
| `national_portal_or_aggregator` | Real estate: explicitly a competitor, not a prospect. §3.3 |
| `chain_or_institutional_group` | **REQUIRES VALIDATION** — decision authority sits outside the local unit, undermining the research's low-friction argument. Whether this disqualifies or merely deprioritizes is undecided |
| `shared_platform_domain` | Wix/Facebook/Linktree as the entire web presence. **Ambiguous**: it is simultaneously the strongest evidence of the research's core problem *and* a signal of a business too small to buy. Interpretation likely differs per market |
| `franchise_of_national_brand` | **REQUIRES VALIDATION** — web decisions may be made corporately. Note this conflicts with the research naming Sotheby's franchise offices as targets |

---

## 8. Market → Signal Matrix

Values assigned **only** where the research provides grounding. `Unknown` is used wherever it does
not — and it is used often, which is the honest outcome.

**Legend:** `Strong` — the research names this as central · `Relevant` — supported but secondary ·
`Neutral` — no bearing · `Negative` — reduces relevance · `Unknown` — no basis in the research.

### Business signals

| Signal | Medical | Logistics | Real Estate | Architecture | Legal |
|---|---|---|---|---|---|
| High `employee_band` | Unknown | **Strong** | Unknown | Unknown | **Relevant** |
| Low `employee_band` (independent unit) | **Relevant** | **Negative** | Unknown | **Relevant** | Unknown |
| High `review_count` | **Strong** | Unknown | Unknown | Unknown | Unknown |
| High `rating` | **Relevant** | Unknown | Unknown | Unknown | Unknown |
| Public sector | **Negative** | Neutral | Neutral | Neutral | Neutral |
| Premium colonia / enclave | Unknown | Neutral | **Strong** | Unknown | **Relevant** |
| Industrial-zone location | Neutral | **Strong** | Neutral | Neutral | Neutral |
| Border-zone location | **Strong** | **Strong** | Unknown | Unknown | Neutral |

### Website signals

| Signal | Medical | Logistics | Real Estate | Architecture | Legal |
|---|---|---|---|---|---|
| No website at all | Unknown | Unknown | Unknown | Unknown | Unknown |
| Site unreachable | Unknown | **Relevant** | Unknown | Unknown | **Relevant** |
| No HTTPS / invalid SSL | Unknown | **Strong** | Unknown | Unknown | **Strong** |
| Not mobile ready | Unknown | **Strong** | Unknown | Unknown | **Strong** |
| Heavy page weight / unoptimized images | **Strong** | **Relevant** | **Strong** | **Strong** | Unknown |
| Dated platform (Wix/old WP) | **Strong** | **Strong** | **Strong** | **Strong** | **Strong** |
| Plugin bloat | **Relevant** | Unknown | **Strong** | Unknown | **Relevant** |
| Weak SEO basics | **Strong** | Unknown | **Strong** | **Strong** | Unknown |
| Missing contact form / booking | **Strong** | Unknown | **Relevant** | **Relevant** | Unknown |
| No WhatsApp | Unknown | Neutral | **Strong** | Unknown | Neutral |
| No English version | **Relevant** | **Strong** | Unknown | Unknown | Unknown |
| Weak information architecture | Unknown | **Relevant** | **Relevant** | **Strong** | **Strong** |
| Slow response / poor LCP | **Strong** | **Strong** | **Strong** | **Strong** | **Relevant** |
| Unpatched dynamic CMS | Unknown | **Relevant** | Unknown | Unknown | **Strong** |
| Analytics / pixel present | Unknown | Unknown | **Strong** | Unknown | Unknown |

### Commercial signals

| Signal | Medical | Logistics | Real Estate | Architecture | Legal |
|---|---|---|---|---|---|
| High transaction value | **Strong** | **Strong** | **Strong** | **Strong** | **Strong** |
| Premium positioning | **Strong** | Unknown | **Strong** | **Strong** | **Strong** |
| International audience | **Strong** | **Strong** | **Relevant** | Unknown | **Relevant** |
| B2B orientation | Neutral | **Strong** | Unknown | **Relevant** | **Strong** |
| Paid acquisition dependency | Unknown | Unknown | **Strong** | Unknown | Unknown |
| Multiple locations | Unknown | Unknown | Unknown | Unknown | Unknown |

### Reading the matrix

Three patterns are worth naming before any playbook is designed:

1. **`dated_platform` and `slow_response` are Strong or Relevant in all five markets.** They are the
   universal signals — the research's foundational thesis restated. They will not differentiate
   between markets and should not be expected to.
2. **`no_https` and `not_mobile_ready` are Strong in exactly two markets** — logistics and legal, the
   two most technologically conservative. In medical, real estate and architecture the research
   describes the opposite failure: sites that are visually ambitious and technically heavy, not sites
   that are old and neglected. **These are two different kinds of prospect and the scoring model
   should not treat them identically.** This is the strongest argument in this document for
   per-market scoring profiles.
3. **`review_count` and `rating` are Strong only in Medical** — the one market where the research
   leans on them, and the one where they are unavailable in v0.1. That is not a coincidence; it is the
   same gap as `docs/01` Open decision #1, arriving from the commercial side.

The many `Unknown` cells are not a defect of this matrix. They mark where a per-market playbook would
be guessing, and they are the specification for what the Phase 9 manual review should be looking at.

---

## 9. Discovery Strategy

Per market. **No scraping is implemented or specified here.** `docs/01` fixes v0.1 = DENUE only, and
that stands.

### 9.1 Medical Specialty
| | |
|---|---|
| **Primary (research)** | Google Maps geospatial extraction — the research names categories literally: "Clínica de Fertilidad", "Cirujano Plástico", "Clínica Bariátrica" |
| **Secondary (research)** | Doctoralia · SEASS directories · medical tourism listings |
| **Primary (v0.1 reality)** | **DENUE** — the research does not name it for this market. Substitution forced by architecture |
| **Geographic query** | CDMX, Monterrey, Guadalajara, Puebla, Tijuana, Nuevo Laredo — or the pilot geography once §10 resolves |
| **Industry query** | SCIAN 621113, 621211, 622311 |
| **DENUE strategy** | Query by SCIAN class + municipio. **Expect heavy over-inclusion**: 621113 returns every private specialty consultorio, of which fertility and cosmetic surgery are a fraction we cannot isolate by code. Post-filtering on establishment name (`nombre del establecimiento` containing "fertilidad", "estética", "plástica", "bariátrica") is the obvious fallback — **REQUIRES VALIDATION** that DENUE names are descriptive enough to support it. This is the single most important thing the Phase 2 spike must measure |

### 9.2 Logistics B2B
| | |
|---|---|
| **Primary (research)** | **DENUE — named explicitly by the research for this market** |
| **Secondary (research)** | AMACARGA directory · industrial chamber directories · Google Maps over industrial parks · Apollo B2B · LinkedIn |
| **Primary (v0.1)** | DENUE — **no substitution needed; the research and the architecture agree here** |
| **Geographic query** | Nuevo León, Baja California, Chihuahua, Querétaro, Jalisco, San Luis Potosí |
| **Industry query** | SCIAN 484129, 484233, 484239, 484121, 488511, 488519, 493111, 493119, 493120 |
| **DENUE strategy** | Cleanest of the five. SCIAN classes map near-exactly onto the submarkets (§5.6), and `estrato` directly expresses the "empresas formales / consolidadas" filter the research specifies. Filter `estrato ≥ 11-30` as a starting point — **REQUIRES VALIDATION** |

### 9.3 Luxury Real Estate
| | |
|---|---|
| **Primary (research)** | LuxuryEstate.com listings |
| **Secondary (research)** | AMPI · Google Maps over AAA zones · LinkedIn for developers |
| **Primary (v0.1 reality)** | DENUE — not named by the research for this market |
| **Geographic query** | **Colonia-level, not city-level**: Polanco, San Pedro Garza García, San Miguel de Allende, Los Cabos, Riviera Maya |
| **Industry query** | SCIAN 531210 (+ 236111/236112 for developers, unvalidated) |
| **DENUE strategy** | **The hardest of the five.** 531210 returns every real estate agency in Mexico with zero tier information. The only discovery-time tier handle is `colonia` / `código postal` restricted to the named enclaves. Everything else — brand recognition, listing prices, portfolio quality — is post-discovery or manual. **REQUIRES VALIDATION**: whether DENUE colonia values are clean and consistent enough to filter on |

### 9.4 Architecture & Design
| | |
|---|---|
| **Primary (research)** | Geolocated Google Maps searches for "Despacho de Arquitectura" at municipal level |
| **Secondary (research)** | AD México · Obras ("Diez Despachos") · Colegios de Arquitectos |
| **Primary (v0.1 reality)** | DENUE — the research refers generally to prospecting "unidades económicas … de servicios profesionales y técnicos", which is DENUE's vocabulary, but does not name it |
| **Geographic query** | "Clústeres urbanos y turísticos de gran desarrollo" — **the research never enumerates these.** A specific city list must be decided commercially. §12 |
| **Industry query** | SCIAN 541310, 541410 (+ 541320, 236221 unvalidated) |
| **DENUE strategy** | 541310 and 541410 are among the cleanest codes available (§5.6). The open question is not *which code* but *which geography*, and the research does not answer it |

### 9.5 Corporate Legal
| | |
|---|---|
| **Primary (research)** | The Legal 500 México rankings |
| **Secondary (research)** | **DENUE (named explicitly)** · barras de abogados · LinkedIn · Google Maps |
| **Primary (v0.1)** | DENUE — named by the research, though as a secondary source |
| **Geographic query** | CDMX, Nuevo León, Jalisco, Estado de México |
| **Industry query** | SCIAN 541110 (+ 541610 / 541690 for compliance, unvalidated) |
| **DENUE strategy** | 541110 returns all law firms without tier. The research's own tier mechanism is a *ranking directory* (Legal 500 / Chambers) — which is a genuinely good tier signal but is not DENUE. Using DENUE alone for this market means recovering tier from `estrato` + colonia + website quality, which is materially weaker than what the research assumes |

### Cross-cutting note on discovery

**In three of five markets, v0.1's DENUE-only constraint substitutes a source the research did not
choose.** The research's primary source for medical, real estate and architecture is Google Maps
extraction — chosen partly *because* it exposes ratings, review counts and category labels, which is
exactly the tier and quality information SCIAN lacks.

This is not an argument to add Google Maps to v0.1. It is the reason the Phase 2 spike must measure
what DENUE actually yields before the pilot is chosen. Recorded as **Contradiction C2** (§14).

---

## 10. Pilot Candidate

### What the research recommended

**Sector Médico Privado de Especialidad** — Clínicas de Turismo Médico, Cirugía Estética y Fertilidad.
The research is unambiguous: "la recomendación comercial definitiva es iniciar la campaña de ventas
enfocándose **exclusivamente** en el Sector Médico Privado de Especialidad."

### Why — the three stated axioms

| # | Axiom | Reasoning as given |
|---|---|---|
| 1 | **La Penalización Algorítmica Implacable (El Dolor)** | Nowhere is Google's technical rigor as implacable as in health (YMYL). A border clinic investing in international advertising fails outright if its platform has latency or questionable design. The technical problem converts into quantifiable, visible loss of international patients month over month |
| 2 | **Economía de Cierre Instantánea (La Solvencia)** | The lifetime value of a foreign medical patient, or the unit cost of a fertility procedure, systematically exceeds the margin of any other retail service. A premium static rebuild is not a liability but an acquisition tool, recovered on the first additional patient who books |
| 3 | **Baja Fricción Jerárquica (Accesibilidad)** | Unlike transnational logistics corporations or large law firms, the specialty clinic typically has a flat management structure where the lead surgeon or general administrator holds absolute decision authority. Reaching their inbox is technically and commercially simpler than navigating corporate filters |

The research also specifies the intended sequence: after early wins in medical produce quantifiable
speed and organic-lead case studies, expand horizontally to **Logistics / Nearshoring** as the
strategic secondary sector.

### The assumptions underneath that recommendation

Each is an assumption, not a fact, and each is separately falsifiable:

| # | Assumption | Status |
|---|---|---|
| A1 | ~20,000 clinics, boutique hospitals and sub-specialty consultorios exist nationally, "altamente concentrados y perfilables" | **SOURCE CLAIM** — not verified against DENUE |
| A2 | These clinics are discoverable at scale with contact data | **SOURCE CLAIM** — asserted for **Google Maps**, not for DENUE |
| A3 | Most operate on obsolete builders or plugin-saturated WordPress | **SOURCE CLAIM** — no measurement given |
| A4 | Decision authority is concentrated in one reachable person | **COMMERCIAL HYPOTHESIS** — plausible, untested |
| A5 | Price sensitivity is low because a single procedure amortizes the investment | **COMMERCIAL HYPOTHESIS** — ROI framing, not observed behavior |
| A6 | Medical tourism demand makes site quality a proxy for clinical credibility | **COMMERCIAL HYPOTHESIS** — the research's most compelling argument, and its least measurable |
| A7 | The pain is quantifiable and demonstrable to the prospect | **COMMERCIAL HYPOTHESIS** — depends on the "auditoría de velocidad" pitch actually landing |

### What the Prospect Engine can and cannot check before choosing

Phase 2 of `docs/02` must measure, for whichever niche is spiked:

| Measurement | Why it matters to this decision |
|---|---|
| **Website fill rate of `sitio de internet`** | `docs/02` already calls this "the critical number." For medical it is decisive: if specialty clinics rarely record a website in DENUE, there is nothing to audit and the entire digital-opportunity thesis has no input |
| Total volume returned for 621113 / 621211 / 622311 in the target geography | Tests A1, and tests whether SCIAN over-inclusion leaves a workable population |
| **Whether establishment names permit submarket separation** | Tests whether "fertility clinic" and "cosmetic surgery" can be isolated from the 621113 mass at all. **If this fails, the recommended pilot cannot be executed as specified on DENUE alone** |
| `estrato` distribution | Tests whether the independent-practice profile is visible |
| Phone and email fill rate | Tests A2 under DENUE rather than Google Maps |
| Lat/lon and colonia quality | Tests the geographic filtering strategy for this and other markets |
| Pagination, rate limits, error behavior | Engineering feasibility |

### Decision

**PENDING VALIDATION.**

The pilot market is **not selected in this document.** The research's recommendation is recorded above
with its reasoning and its assumptions intact. Selection requires, at minimum:

1. The Phase 2 DENUE spike results — particularly website fill rate and name-based separability.
2. A resolution of **Contradiction C1** (geography: León/Bajío vs. the research's markets).
3. An explicit position on **Contradiction C2** (the research recommends medical partly *because*
   Google Maps prospecting works well for it; v0.1 does not have Google Maps).

**One observation offered for that decision, not as a recommendation:** §5.6 shows Logistics B2B is
the only market whose submarkets map cleanly onto SCIAN classes, the only one where the research
names DENUE as a primary source, and the only one whose named geography includes Verk's own region.
Medical Specialty is the research's recommendation and has zero CONFIRMED SCIAN codes. That tension
is real, it is exactly what Phase 2 exists to resolve, and **this document does not resolve it.**

---

## 11. Data Contract for Prospect Engine

What the engine will eventually need from this document. **Commercial documentation, not a schema.**
No Python, no table definitions — `docs/01` owns the data model.

### Market definition record

| Field | Description | Source in this doc |
|---|---|---|
| `market_id` | `medical_specialty`, `logistics_b2b`, `luxury_real_estate`, `architecture_design`, `corporate_legal` | §4 |
| `market_label` | Human-readable name, Spanish, as used commercially | §2 |
| `research_name` | Original name from the research, preserved for traceability | §2 |
| `submarket_ids` | Submarkets belonging to this market | §4 |
| `business_types` | Business type vocabulary | §4 |
| `core_problem` | One-sentence problem statement | §2, §3 |
| `verk_capabilities` | Subset of the ten capabilities, with grounding | §3 |
| `decision_maker_types` | Role names only — **no contact records** | §3 |

### Submarket definition record

| Field | Description | Source |
|---|---|---|
| `submarket_id` | e.g. `fertility_clinic` | §4 |
| `market_id` | Parent | §4 |
| `scian_codes` | List of `{code, description, confidence, notes}` | §5 |
| `include_examples` / `exclude_examples` | Boundary definitions | §3 |
| `name_keywords` | Terms for post-discovery separation where SCIAN cannot separate (e.g. "fertilidad", "estética") — **REQUIRES VALIDATION**, see §10 | §9 |

### Geographic targeting record

| Field | Description | Source |
|---|---|---|
| `target_states` / `target_cities` | Per market | §6 |
| `target_colonias` / `target_postal_codes` | Luxury real estate specifically; the only discovery-time tier handle | §6, §9.3 |
| `pilot_flag` | Which market-geography pair is the pilot | §10 — **currently unset** |

### Signal vocabulary record

| Field | Description | Source |
|---|---|---|
| `signal_id` | e.g. `heavy_page_weight` | §7 |
| `signal_class` | `business` / `website` / `commercial` / `negative` | §7 |
| `availability` | `denue` / `web` / `external` / `manual` | §7 |
| `engine_mapping` | The `raw.*` or `derived.*` signal in `docs/01`, or `GAP` | §7 |
| `market_relevance` | Per market: Strong / Relevant / Neutral / Negative / Unknown | §8 |

### Discovery query record

| Field | Description | Source |
|---|---|---|
| `query_id` | Stable identifier for a market × geography × SCIAN combination | §9 |
| `market_id`, `submarket_id` | | §4 |
| `scian_codes`, `geography` | Query inputs | §5, §6 |
| `expected_over_inclusion` | Known over-coverage warning for this query | §5, §9 |
| `post_filter_hints` | Name keywords, estrato floor, colonia restriction | §9 |

### Explicitly not in this contract

- Contact records of any kind. `docs/01` fixes the Company → Contact boundary and Phase 1 stops at
  the company. `decision_maker_types` holds **role names**, never people.
- Scoring weights. `docs/01` owns scoring. §7 supplies vocabulary; §8 supplies per-market relevance;
  neither assigns a number.
- Outreach templates, sequences or messaging. Out of scope for the Prospect Engine entirely.

---

## 12. Open Questions

### Blocking the pilot decision

| # | Question | Resolves via |
|---|---|---|
| Q1 | **Which market and geography is the pilot?** | Phase 2 spike + C1 + C2 |
| Q2 | **What is DENUE's website fill rate for the candidate niches?** | Phase 2 spike. `docs/02` already names this the critical number |
| Q3 | **Can establishment names separate submarkets that SCIAN cannot?** (fertility vs. cardiology inside 621113) | Phase 2 spike. If no, the recommended pilot is not executable on DENUE alone |
| Q4 | **León/Bajío or the research's geographies?** | Commercial decision — C1 |

### SCIAN and taxonomy

| # | Question | Notes |
|---|---|---|
| Q5 | Verify §5 against the official INEGI SCIAN catalog file, and confirm which SCIAN version the live DENUE API uses | One PDF download. Fold into Phase 2 |
| Q6 | Are private general hospitals (622111) prospects, or only specialty ones? | §3.1, §5.1 |
| Q7 | Do premium developers classify under 531210, 236111/236112, or vary by firm? | §5.3 — affects two markets |
| Q8 | Where do compliance consultancies actually classify — 541110, 541610, or 541690? | §5.5 |
| Q9 | Is local freight carriage (484119, 4842xx local classes) in or out? | §5.2 |
| Q10 | **Should `luxury_real_estate` and `architecture_design` merge?** Both are portfolio/visual-weight markets, share construction SCIAN codes, and overlap geographically | §4, §5.3, §5.4 |
| Q11 | **Should `compliance_consultancy` be dropped?** It has no clean code, no distinct digital problem in the research, and only appears in the market's title | §3.5, §5.5 |

### Signal gaps (affect `docs/01`, do not modify it)

| # | Gap | Why it matters |
|---|---|---|
| Q12 | **No image-weight signal.** "Unoptimized heavy images" is the research's most-cited problem — named in four of five markets — and v0.1 cannot measure it. `raw.html_bytes` does not include image bytes | The single largest gap between the commercial thesis and the engine's v0.1 observability |
| Q13 | **No English-version signal.** Explicit in logistics, relevant in medical | §7.2 |
| Q14 | **No information-architecture signal.** Explicit in architecture and legal | §7.2 — hard from one homepage fetch |
| Q15 | **No reliable `premium_positioning` definition.** This is §0's tier problem in signal form | §7.3 — arguably the most important open question in this document |
| Q16 | **No real LCP measurement.** The research's entire technical argument is LCP; v0.1 measures TTFB | `docs/01` defers this deliberately. Now has commercial weight behind it |

### Commercial

| # | Question |
|---|---|
| Q17 | Should `not_mobile_ready` / `no_https` weigh differently per market? §8 pattern (2) suggests two distinct prospect archetypes — "neglected" vs. "ambitious but heavy" |
| Q18 | Do franchise offices and institutional chains qualify? The research names Sotheby's franchises as targets while arguing that low hierarchical friction is a key criterion — these pull in opposite directions |
| Q19 | Should the research's lead-volume estimates (+20,000 / +15,000 / +10,000 / +8,000 / +5,000) be validated against DENUE, or treated as directional only? |
| Q20 | Does Verk offer multilingual (ES/EN) delivery? Raised as a market problem in logistics but absent from the ten-capability list |
| Q21 | Should additional markets be introduced later? Out of scope now by instruction; the taxonomy accommodates it without restructuring |
| Q22 | Source freshness: how stale is DENUE for these niches, and does it matter more for some markets than others? |

---

## 13. Relationship to Prospect Engine

### Authority split

| `docs/01` + `docs/02` are the authority on | This document is the authority on |
|---|---|
| Pipeline stages and their order | Which markets Verk targets |
| Database schema and data model | Market → submarket → business type taxonomy |
| Discovery **abstraction** (the `Source` protocol) | Discovery **context** (which sources, which queries, which geographies) |
| Scoring **architecture** (components, `quality_gate`, YAML config, versioning) | Commercial **vocabulary** the scoring consumes, and per-market signal relevance |
| Normalization and deduplication mechanics | SCIAN → Verk market mapping, and its confidence |
| CLI, testing strategy, error handling, observability | Geographic strategy and rollout sequence |
| Compliance posture and crawling conduct | Decision-maker role definitions (roles only) |

### Concrete consumption points

| This document supplies | Consumed by |
|---|---|
| §5 SCIAN mapping | `data/scian_map.yaml` — `docs/01` Open decision #5 ("Our industry taxonomy") is answered here, with confidence levels attached |
| §4 taxonomy | `company.industry` bucket values in `docs/01`'s data model |
| §6 geography | `DiscoveryQuery.city` / `.state` inputs |
| §9 discovery strategy | `DiscoveryQuery.source_params` (SCIAN codes) and post-filter hints |
| §7 signal vocabulary | The commercial meaning behind `docs/01`'s `derived.*` rules |
| §8 market → signal matrix | Per-market scoring profiles — `docs/02` v0.3 ("niche playbooks") |
| §7.4 negative signals | Rejection reasons and score penalties |
| §10 pilot analysis | Roadmap Phase 2 spike scope and Phase 9 acceptance review |

### What this document deliberately does not do

- Does not define scoring weights. §7 gives vocabulary, §8 gives relevance, neither gives a number.
  `docs/01` Open decision #2 stays open and stays there.
- Does not modify the pipeline, schema, or v0.1 scope.
- Does not add sources to v0.1. §9 records what the research prefers; v0.1 remains DENUE-only.
- Does not resolve `docs/01` Open decision #1 (ratings source) — it strengthens the case that it
  matters most for the market the research recommends, which is a finding, not a resolution.
- Does not define contacts. Roles only.

---

## 14. Contradictions found — recorded, not resolved

As instructed. Each is real, each affects a decision, and none is silently patched.

### C1 — Geography: the research vs. Verk's brand strategy

**The research** targets CDMX, Monterrey, Guadalajara, Puebla, border corridors, Polanco, San Pedro
Garza García, Los Cabos, Riviera Maya. **León and the Bajío appear only as part of the logistics
corridor** (via Querétaro and San Luis Potosí).

**`docs/01-brand-strategy.md`** defines Verk's V1 market as **"León, Bajío, México"**, with primary
clients listed as clínicas y consultorios médicos, despachos de arquitectura, inmobiliarias y
constructoras, and firmas de servicios profesionales.

The *industries* largely agree. The *geography* does not. `docs/02` Phase 2 uses León only as an
illustrative example, so the roadmap does not settle it either.

**Unresolved.** Directly blocks Q1 and Q4.

### C2 — Discovery source: Google Maps vs. DENUE

The research's primary discovery source for **medical, luxury real estate and architecture** is Google
Maps extraction (via Scrap.io). It names DENUE only for **logistics** and **legal**.

`docs/01` fixes v0.1 = DENUE only.

This is not merely a tooling difference. The research chooses Google Maps for those markets partly
*because* it exposes ratings, review counts and category labels — the tier and quality information
SCIAN structurally lacks (§0). Substituting DENUE changes what is discoverable, not just how.

**Unresolved.** Affects Q1, Q2 and §10.

### C3 — SCIAN cannot express the research's market definitions

All five markets are defined by tier. SCIAN classifies activity. Verified in §5: fertility clinics,
cosmetic surgeons and cardiologists share 621113; luxury and ordinary brokerages share 531210;
Legal 500 firms and small practices share 541110; "turismo médico" has no code at all.

**Sharpest form of the problem:** the research's recommended pilot market has **zero CONFIRMED SCIAN
codes** (§5.6), while the market it recommends second has six.

**Unresolved.** This is the central finding of the document and the primary input to §10.

### C4 — Ratings: the research depends on what v0.1 cannot get

The research's pain-filtering method relies on "calificaciones de usuario" — Google ratings and review
counts. `docs/01` Open decision #1 states DENUE has neither and that Google Places Details carries
both a cost and ToS caching restrictions.

§8 shows `review_count` and `rating` are **Strong only in Medical** — the recommended pilot market.
The commercial analysis and the technical analysis independently identified the same gap, from
opposite directions.

**Unresolved.** `docs/01` Open decision #1 is unchanged; this adds commercial weight to it.

### C5 — Prospecting conduct: the research's methodology vs. the architecture's compliance posture

The research recommends Scrap.io, Apollo and Hunter.io for mass extraction, LinkedIn profile scraping,
"segmentación geo-algorítmica" over polygons, and executive-profile enrichment to identify named
decision makers.

`docs/01` explicitly forbids aggressive scraping, mandates `robots.txt` compliance with no override
flag, permits one request per domain per run, and excludes people scraping from v0.1 entirely. Its
stance: "a block is a recorded outcome, never something to defeat."

The research's outreach methodology (5–8 sequenced follow-ups, warmup infrastructure, WhatsApp
migration) also sits entirely outside the Prospect Engine's scope and is subject to `docs/01`
Open decision #6 (LFPDPPP posture).

**Partially bounded, not resolved.** v0.1 builds nothing in this area, so nothing conflicts yet.
Hunter.io and Apollo are contact discovery — `docs/02` v0.5 at the earliest. The conduct question
must be settled before that phase, not during it.

**One point of genuine agreement worth noting:** DENUE exposes an establishment-level
`correo electrónico` field (§7.1, **VERIFIED EXTERNAL**). Company email obtained from a public
government directory is a materially different posture from person-level email discovery via
enrichment vendors. That does not resolve C5, but it narrows what v0.5 must actually solve.

### C6 — Volume estimates are unverified

The research's per-market lead volumes (+20,000 medical, +15,000 architecture, +10,000 logistics,
+8,000 legal, +5,000 real estate) are **SOURCE CLAIM** with no stated derivation. They are also stated
at *national* scope and for *untiered* categories — the +20,000 medical figure counts all clinics,
hospitals and consultorios, not the specialty subset the research actually targets.

**Unresolved.** Q19. Do not use as planning inputs until measured against DENUE.

### C7 — Volume orientation vs. quality orientation

The research's lead-generation methodology is volume-shaped: mass database compilation, 5–8 follow-up
sequences, scaled sending infrastructure.

`docs/01` states the opposite priority explicitly: "The success criterion for v0.1 is not volume," and
sets acceptance as a human agreeing with 20 of the top 25 prospects.

These are not strictly incompatible — a quality filter needs volume to filter *from*. But they point
at different optimizations, and the tension will resurface when the outreach phase is designed.

**Noted, not resolved.**

---

## Appendix — Provenance summary

### Taken directly from the research
Commercial thesis and its five conditions · the five markets, their names and their framing · all
per-market digital problems · market size, growth and pricing figures · geographies per market ·
discovery sources per market · decision-maker roles for medical, logistics and legal · sales approach
per market · lead volume estimates · the pilot recommendation and its three axioms · the
medical → logistics expansion sequence · all macro claims in §1.

### Added by us, marked as such
The Verk taxonomy structure (§4) · the entire SCIAN mapping and its confidence levels (§5) ·
signal-to-engine mappings (§7) · the market → signal matrix values (§8) · the data contract (§11) ·
all `GAP` markers · the §0 tier finding · all seven contradictions (§14).

### Requiring external validation
Everything in §5 (verified against INEGI structure, not against the official catalog file — Q5) ·
DENUE field availability (verified against INEGI's API documentation) · all **SOURCE CLAIM** figures ·
everything the Phase 2 spike is scoped to measure (§10).

### Commercial decisions still open
Pilot market and geography (Q1, Q4) · whether to merge `luxury_real_estate` and `architecture_design`
(Q10) · whether to drop `compliance_consultancy` (Q11) · franchise and chain treatment (Q18) ·
multilingual delivery as a capability (Q20) · per-market scoring profiles (Q17) · resolution of all
seven contradictions in §14.
