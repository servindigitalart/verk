# VERK — Auditoría previa al rediseño

**Fecha:** 2026-11-02
**Alcance:** solo investigación. Esta auditoría no modificó código, no instaló dependencias, no hizo builds ni commits y no tocó la configuración. El único archivo creado es este.
**Rama:** `main` (al día con `origin/main`). Último commit: `f8d12af` (2026-09-30, página `/bot`).

**Leyenda**
- **[H]**: hecho comprobado (archivo y línea, comando o captura).
- **[Hip]**: hipótesis o interpretación que hay que validar.
- **[Rec]**: recomendación.

---

## 0. Resumen ejecutivo

Hay cinco problemas que el rediseño debe resolver antes que cualquier decisión estética:

1. **El sitio no usa la marca real** [H].
   - El isotipo oficial (`public/svg's/isotipo.svg`) son **3 barras redondeadas a 45°**.
   - `src/components/Isotipo.astro` dibuja a mano **2 paralelogramos afilados**. La documentación entera (doc 01, 02, 04, 10, 11, 18) también describe "dos paralelogramos".
   - El wordmark oficial (`public/svg's/logo-simple.svg`) es un logotipo dibujado. El sitio, en cambio, escribe `verk` como texto vivo.
2. **La tipografía de marca nunca se cargó** [H].
   - `public/fonts/` solo contiene `.gitkeep`.
   - Las 9 `@font-face` de Neue Haas Grotesk (`src/styles/typography.css`) devuelven 404 en producción (comprobado con curl).
   - Todo el sitio se renderiza en Helvetica Neue o Arial.
3. **La conversión está rota** [H].
   - Los dos CTA de WhatsApp apuntan a `https://wa.me/52XXXXXXXXXX` (`CTA.astro:47`, `Footer.astro:77`).
   - `/privacidad` y `/terminos` devuelven 404.
4. **El dominio y el SEO apuntan a un lugar que no existe** [H].
   - `verk.mx` no resuelve.
   - Canonical, `og:url`, sitemap y robots apuntan a `verk.mx`.
   - La imagen OG por defecto (`/images/logo.png`) está **borrada en el working tree**: en el próximo deploy dará 404.
5. **El rendimiento contradice la oferta** [H].
   - Hay unos 60 KB gzip de CSS que bloquean el render, casi todo fuentes Geist Mono en base64, duplicadas.
   - Hay logos PNG de hasta 1 MB que se muestran a ~70 px.
   - Varios loops de `requestAnimationFrame` corren de forma permanente.
   - El hero tarda 5.6 s en terminar de aparecer.
   - Verk vende velocidad y Core Web Vitals (`docs/03-verk-target-market.md`, l.64, 87, 892).

La buena noticia es que la base técnica es pequeña y sana:
- Astro estático, sin React ni GSAP.
- 4 dependencias de runtime.
- CSS con tokens.
- Accesibilidad razonable: skip-link, `inert` en el menú, `prefers-reduced-motion`.

Un rediseño radical **no necesita** cambiar de stack. Necesita sustituir los assets, la tipografía y la capa de motion.

---

## 1. Reconocimiento del repositorio

### 1.1 Estado de git [H]

```
On branch main — up to date with origin/main
 D public/images/logo.png              ← borrado sin commit; aún referenciado por Layout.astro:35
?? docs/01-prospect-engine-architecture.md
?? docs/02-prospect-engine-roadmap.md
?? docs/03-verk-target-market.md
?? docs/04-denue-findings.md
?? docs/05-denue-api-spike.md
?? public/svg's/                       ← isotipo.svg + logo-simple.svg (nuevos, 2026-11-02)
```

- Los 5 docs no rastreados ya existen en `../verk-prospect-engine/docs/`: cuatro son idénticos byte a byte y `01` difiere solo en formato.
- `02-prospect-engine-roadmap.md` (l.278–284) dice que se movían "en la Fase 0". La copia en `verk/` nunca se borró.
- Además, **colisionan en numeración** con los docs web `01`–`05`.
- `.env` contiene `INEGI_DENUE_TOKEN`. Está ignorado por git, correcto, pero pertenece al prospect engine, no al sitio.

### 1.2 Estructura [H]

```
astro.config.mjs        static, @astrojs/sitemap, site: https://verk.mx
netlify.toml            build, headers de seguridad (sin CSP), cache inmutable /_astro
package.json            astro ^6.4.8 (instalado 6.4.8), lenis 1.3.23, @astrojs/sitemap 3.7.3,
                        @fontsource/geist-mono 5.2.8 | dev: @astrojs/check, typescript, @types/node
src/
  layouts/Layout.astro  meta/OG, ClientRouter, importa Geist Mono + global.css, 4 scripts
  pages/index.astro     Nav, Hero, Services, Method, Systems, CTA, Footer
  pages/bot.astro       página de identidad del crawler VerkProspectBot
  components/ (13)      Nav 654 l · SystemEntry 467 · Hero 455 · Systems 405 · Method 298
                        Services 270 · Footer 247 · ArchitectureStrip 162 · CTA 157
                        ProjectPreview 133 · Isotipo 51 · ProjectStatus 47 · CapabilityLabel 24
  scripts/              lenis.ts · reveal.ts · nav-theme.ts · cursor.ts
  styles/               global.css (tokens) · reset · typography · layout · motion
public/
  fonts/.gitkeep        ← vacío
  images/               isotipo.png (871 KB), logo-simple.png (823 KB): NINGUNO referenciado
  svg's/                isotipo.svg, logo-simple.svg: NINGUNO referenciado todavía
  project-logos/        30 archivos, 3.3 MB; solo 9 referenciados
assets/references/      4 capturas UX Analyzer (2026-06-21)
docs/                   42 .md, ~140k palabras
```

El sitio es **una sola página**. `docs/05-site-architecture.md` decidió que fuera multipágina (/servicios, /trabajo, /metodo, /contacto), pero nunca se implementó.

### 1.3 Vigencia de la documentación

Estados: V = vigente, P = parcial, O = obsoleto, H = histórico. Las citas detalladas están en el informe del agente de docs y se resumen aquí.

| Doc | Estado | Nota |
|---|---|---|
| 01-brand-strategy | **P** | Posicionamiento, audiencia y tono vigentes. Describe el isotipo como "dos paralelogramos" (l.252–265), lo cual es incorrecto. |
| 02-visual-direction | **O/P** | La paleta sigue. Elige Geist como fuente primaria y permite gradientes y rotación; doc 11 lo anula. |
| 03-design-system | **P** | Los hex coinciden. `--font-sans: Geist` está superado. `surface-mid` vale #1E1E1E aquí y #1A1A1A en el código. |
| 04-motion-interaction-system | **P** | El reparto CSS/JS/GSAP y el reduced-motion son útiles. Los hovers de 150–250 ms violan la Regla 5 y la rotación viola la Regla 3. |
| 05-site-architecture | **P** | La estrategia de CTA (auditoría + WhatsApp) sigue vigente. Lo multipágina no se implementó. |
| 06-content-strategy | **P** | Tono y "nunca inventar clientes" vigentes. Habla de 6 servicios; el sitio tiene 4. |
| 07-tech-stack | **O/P** | Dice Astro 5, Geist y Vercel. La realidad es Astro 6 y Netlify. Los presupuestos de bundle siguen útiles. |
| 08-implementation-roadmap | **H/O** | Los objetivos de la Fase 9 (Lighthouse 95/80, LCP < 2.5 s) siguen útiles. |
| 10-creative-direction | **P** | El territorio "La Obra" sigue vigente. Isotipo de "dos formas", incorrecto. |
| **11-visual-identity-lock** | **V formal, roto en la práctica** | Reglas 1–10 (ver §2.4). Su definición del isotipo no coincide con el SVG real. |
| 12-hero-copy-exploration | **V** | Copy lock en Part 9. |
| 16-systems-architecture | **V** | Taxonomía de "Sistemas" y estados. |
| 17 / 18 (Fase 5) | **P** | El 18 gana sobre el 17. Parte de su contenido se revirtió en phase5-report. |
| 19, 20, phase-*-report | **H** | Registro de lo implementado. |
| deployment.md / production-checklist | **P** | Los pendientes siguen casi todos abiertos (§7). |
| project-content/*.md | **V** | Contenido factual de los 9 sistemas (más Los Fibos). |
| 01–05 prospect-engine (no rastreados) | Fuera de alcance | Excepción: **03-verk-target-market es relevante** para el copy y la audiencia (§4.9). |
| assets/references/ | **H, poco fiable** | 3 de 4 capturas están rotas y los datos del stack se contradicen (§4.10). |

**[Rec]** El rediseño debe producir un **doc 21 que sustituya explícitamente** las partes de doc 11 que no se sostienen: geometría del isotipo, wordmark y tipografía. Si no, cada agente o persona que lea doc 11 volverá a implementar dos paralelogramos.

---

## 2. Marca y assets

### 2.1 Tipografía [H]

| Rol | Declarado | Realidad en producción |
|---|---|---|
| Display | `Neue Haas Grotesk Display` 300/400/500/700/900 (`typography.css`) | **404**, cae a Helvetica Neue o Arial |
| Texto | `Neue Haas Grotesk Text` 300/400/500/700 | **404**, cae a Helvetica Neue o Arial |
| Mono | Geist Mono 400/500 vía `@fontsource` | Carga, pero **importada dos veces** (`Layout.astro:18-19` y `global.css:29-30`) |

- La captura del hero en producción confirma un render en Helvetica (ver §4.2).
- Son 9 peticiones 404 por cada visita que pinta la página.
- Doc 11 Part 6 descarta Neue Haas como "grotesca neutral saturada" y aun así la elige. Es una tensión interna que conviene reabrir.
- **[Hip]** La licencia de NHG nunca se compró; `production-checklist.md` §Fonts sigue abierto.
- **Decisión pendiente para ti:** licenciar NHG o elegir otra familia display. El wordmark dibujado, una sans geométrica extendida, sugiere buscar pareja en esa dirección y no en una grotesca neutra.

### 2.2 Tokens de color [H] (`src/styles/global.css`)

| Token | Valor | Rol (doc 11) |
|---|---|---|
| `--color-ink` | #0F0F0F | estructura y texto |
| `--color-cream` | #F0EEE9 | superficie; nunca #FFF |
| `--color-lime` | #BFEA00 (hover #D4FF00) | **solo acción** |
| `--color-violet` | #6B6AF4 | **solo inteligencia o IA** |
| `--color-surface-dark` / `-mid` / `-card` | #111 / #1A1A1A / #1E1E1E | superficies oscuras |
| `--color-cream-warm` | #E6E1D5 | Método |
| `--color-ink-deep` | #080808 | solo CTA |
| Grises | #2A2A2A, #404040, #8C8C8C, #C4C4C0, #B3B3B3, #666 | jerarquía |

Hay valores sueltos fuera de los tokens: `rgba(17,17,17,.90)` y otros en `Nav.astro`, y `#8c8c8c` y `#fff` en `motion.css` (cursor). Son normales pero conviene tokenizarlos.

**Contraste [Hip, por calcular]:**
- `--color-grey-soft` #8C8C8C sobre cream #F0EEE9 da aproximadamente 3.1:1. Falla AA para texto normal, y se usa en labels de 10 px, en "Ver proyectos" y en captions.
- `--color-grey-dim-dark` #666 sobre #111 da aproximadamente 3.4:1. Falla AA (numerales y labels oscuros).
- Los links del nav van a `rgba(240,238,233,.5)` sobre la píldora oscura, en el límite.

Hay que medirlo con una herramienta antes de fijar la nueva paleta.

### 2.3 Inventario SVG [H]

#### `public/svg's/isotipo.svg`: isotipo oficial

| Propiedad | Valor |
|---|---|
| Tamaño | 1 478 B |
| Origen | Trazado con **potrace** (DOCTYPE SVG 1.0, `<g transform="translate(0,1254) scale(0.1,-0.1)">`) |
| `width`/`height` | `1254pt × 1254pt` (tamaño fijo en puntos; hay que quitarlo) |
| `viewBox` | `0 0 1254 1254`, con unos 35–45 % de margen vacío |
| Relleno | `fill="#000000"` en el `<g>` (hay que sustituirlo por `currentColor`) |
| Elementos | 1 `<g>` y **3 `<path>`**, cada uno con un solo subpath. Coordenadas relativas con curvas `c`. |

Cajas calculadas en el espacio del viewBox:

| Path | Forma (visual) | x | y | Tamaño |
|---|---|---|---|---|
| 1 | Barra larga superior izquierda, diagonal ↗ | 409–757 | 227–674 | 348 × 447 |
| 2 | Barra corta superior derecha, diagonal ↗ | 714–964 | 352–576 | 250 × 224 |
| 3 | Barra inferior, diagonal ↗ | 459–797 | 695–954 | 338 × 259 |

- **viewBox recortado sugerido:** `409 227 555 727`, con proporción de aproximadamente 0.76 : 1 (vertical). Conviene añadir unos 2 % de respiro.
- `public/images/isotipo.png` (1254², RGB **sin alfa**) es la misma marca en **violeta sobre crema**. El color de marca del isotipo es violeta, coherente con doc 11 ("violet: isotipo standalone").

#### `public/svg's/logo-simple.svg`: wordmark oficial "verk"

| Propiedad | Valor |
|---|---|
| Tamaño | 2 128 B, potrace, mismo `transform` y unidades `pt` |
| Elementos | 1 `<g>` y **4 `<path>`**, uno por letra |

| Path | Letra | x | y | Tamaño | Subpaths |
|---|---|---|---|---|---|
| 1 | **k** | 868–1083 | 500–715 | 215 × 215 | 1 |
| 2 | **e** | 437–662 | 553–717 | 225 × 164 | **2** (contraforma) |
| 3 | **v** | 181–449 | 557–715 | 268 × 158 | 1 |
| 4 | **r** | 687–847 | 558–714 | 160 × 155 | 1 |

- Las letras están en el archivo en el orden **k, e, v, r**, no en orden de lectura. Para un stagger hay que reordenarlas o usar índices explícitos.
- **viewBox recortado sugerido:** `181 500 902 217`, con proporción de aproximadamente **4.16 : 1**.
- La "e" usa una contraforma de bobinado opuesto bajo `nonzero`. Funciona tal cual; no hay que cambiar `fill-rule`.

#### `src/components/Isotipo.astro`: el isotipo que usa el sitio (incorrecto)

- `viewBox="0 0 100 90"`.
- 2 paths: `M28 12 L62 12 L48 42 L14 42 Z` y `M52 46 L86 46 L72 76 L38 76 Z`.
- Son paralelogramos de esquinas vivas y no se parecen a la marca.
- Se usa en: Hero (`hero-mark`), Método paso 04, SystemEntry destacado, ProjectPreview (sin logo), CTA (marco), Footer (punto final) y `cursor.ts`, que duplica los mismos paths inline.

#### Otros SVG y PNG

- `public/project-logos/sonoro/favicon.svg` y `cleansolaraus/favicon.svg` / `og-default.svg` son de terceros (clientes).
- Hay SVG inline de flechas (`Hero.astro`, `SystemEntry.astro`) y ruido `feTurbulence` en data-URI (`layout.css`, `.section-dark::after`).
- `favicon-16/32.png` y `apple-touch-icon.png` (180²) son RGB sin alfa, generados desde el PNG de la marca vieja. **[Hip]** Muestran la marca correcta si se generaron desde `isotipo.png`.
- El nombre de carpeta **`svg's`** lleva apóstrofo. Funciona, pero obliga a URL-encoding y es frágil en shells y rutas. **[Rec]** Renombrarla a `src/assets/brand/` (o importar los SVG como componentes).

### 2.4 Posibilidades de animación individual

| Técnica | Isotipo (3 paths) | Wordmark (4 paths) | Coste |
|---|---|---|---|
| `transform` y `opacity` por path (CSS) | ✅ Cada barra se desplaza por su diagonal de 45° (`translate(±d, ∓d)`), con `transform-box: fill-box` | ✅ Stagger por letra | Solo compositor; el más barato |
| "Ensamblaje": las barras llegan desde fuera de cuadro | ✅ Nativo de la geometría: tres trayectorias paralelas | n/a | CSS puro |
| Trazado del contorno (`stroke-dasharray`/`dashoffset` + `getTotalLength()`) | ✅ Dibuja el contorno de cada barra (son rellenos, así que se traza el borde) y luego hace fade del relleno | ✅ Igual por letra | CSS más 1 línea de JS para medir |
| Máscara o `clipPath` de imagen con las barras | ✅ Imágenes recortadas por la marca (doc 11 §16) | ✅ Texto como ventana | Moderado (repaint) |
| Morph | ⚠️ Necesita igualar el número de puntos; potrace genera curvas dispares | ⚠️ | Requiere un plugin (MorphSVG), no lo recomiendo |
| Ligado al scroll | ✅ `animation-timeline: view()` (CSS) o ScrollTrigger | ✅ | CSS nativo donde hay soporte, con fallback estático |
| Cursor y magnetismo | ✅ Las 3 barras como cursor (sustituye a los 2 paralelogramos de `cursor.ts`) | — | rAF solo mientras hay movimiento |

Reglas de doc 11 que **sí siguen encajando** con la geometría real: "no rotan, viajan" (Regla 3). Las tres barras comparten ángulo, así que el movimiento natural es la traslación a lo largo de su eje.

Reglas que **no encajan**, porque presuponen dos formas: "el hueco entre las dos formas es el producto", "forma superior ↗ e inferior ↘", el marco de dos esquinas del CTA y el favicon de "dos rectángulos". Hay que reescribirlas en el doc 21.

**[Rec] Preparación de los SVG (una sola vez, a mano o con `npx svgo` puntual, sin añadir dependencia):**
1. Aplanar el `transform` de potrace.
2. Recortar el viewBox.
3. Quitar `width`/`height` en pt y el DOCTYPE.
4. Poner `fill="currentColor"`.
5. Añadir `class` por path (`bar-1..3`, `l-v l-e l-r l-k`).
6. Convertirlos en componentes Astro inline (`Isotipo.astro` y un nuevo `Wordmark.astro`).

Inline es necesario para animar cada path; como `<img>`, no se puede.

### 2.5 Decisiones de marca registradas que hay que respetar o anular explícitamente

- **Posicionamiento** (doc 01): "estudio de infraestructura digital", no agencia ni freelance.
- **Territorio** (doc 10 y doc 11): "La Obra", dirección C, "La Obra como Tensión".
- **Copy lock del hero** (doc 12 Part 9): "Construimos sistemas. No sitios." Hay una contradicción con la puntuación: doc 11 Part 9 #4 dice "sin punto" y doc 12 dice "el punto es intencional".
- **Reglas de doc 11 Part 10:**
  1. El cream nunca es blanco.
  2. Lime solo para acción.
  3. El isotipo no rota.
  4. Los headlines sobre fondo oscuro no se centran.
  5. El motion dura 300 ms o más.
  6. Cada sección lleva label.
  7. El wordmark va siempre en minúsculas.
  8. Sin gradientes.
  9. Servicios en 2 frases como máximo.
  10. Todo elemento debe ser defendible en una frase.
- **"Sistemas"** como nombre de sección (doc 16), con los estados Operativo / En Evolución / Investigación / Desarrollo Activo, y nunca inventar clientes.
- **Conversión:** auditoría gratuita como CTA primario y WhatsApp como secundario (doc 05).
- **Tono:** directo y sin buzzwords. Para el sector legal, "memorándum de consultoría, nunca tono comercial agresivo" (`03-verk-target-market.md` l.423).

---

## 3. Skills y MCPs

Inventario realizado en modo solo lectura; no se instaló ni configuró nada.

### 3.1 Proyecto [H]

- `verk/` **no tiene** `.claude/`, `.mcp.json` ni `CLAUDE.md`.
- `verk-prospect-engine/` tampoco.
- `~/.claude.json` tiene `mcpServers` vacío, tanto en el global como en la entrada del proyecto verk.

### 3.2 Global [H]

| Recurso | Origen | Relevancia |
|---|---|---|
| Plugin **ponytail** 4.8.4 (ponytail, -audit, -review, -debt…) con hooks en SessionStart, SubagentStart y UserPromptSubmit | `~/.claude/plugins/cache/ponytail/…` | Media. Mantiene el JS mínimo, pero **puede frenar la exploración de motion**; conviene bajarlo a `lite` en esa fase. |
| anthropic-skills sincronizadas (chrome-browser, deep-research, skill-creator, docx, pdf…) | `~/.claude/skills/synced/…` | chrome-browser: **alta**. deep-research: media. |
| Integradas: claude-in-chrome, run, code-review, simplify, security-review, init, artifact-design/-diagramming | Claude Code | **Alta:** run, claude-in-chrome. **Media:** code-review, simplify, init. |
| **impeccable**, **emil-design-eng**, playwright (custom) | `REPOS/fibosweb/.claude/skills/` | **Alta, pero no disponibles en verk** |
| impeccable, emil-design-eng, **hallmark** | `REPOS/worldcup-oracle/.claude/skills/` | Alta, no disponibles en verk |
| frontend-design (marketplace oficial) | `~/.claude/plugins/marketplaces/…`, **no instalada** | Alta (candidata) |
| CLI de impeccable en caché npx | `~/.npm/_npx/*/node_modules/impeccable` | `npx impeccable detect dist/` ya se ejecutó en el pasado (doc 15 R-05) |

### 3.3 MCPs [H]

| MCP | Estado | Relevancia |
|---|---|---|
| Conectores claude.ai: **Figma**, **Canva** | Sin autenticar (solo exponen `authenticate`) | Figma: **alta** si el rediseño parte de Figma |
| Google Drive, Claude Docs, Shopify, Notion, Linear, Slack… | Drive y Docs activos | Baja o media |
| `ide` (getDiagnostics) | Activo | Media (diagnóstico de TS y Astro) |
| `stripe` en `enabledMcpjsonServers` de `~/.claude/settings.json` | Definido solo en `fibosweb/.mcp.json`; en verk queda inerte | Restos; baja |
| apify | Solo Codex (`~/.codex/config.toml`) | No disponible para Claude |

### 3.4 Solapamientos y huecos

**Solapamientos:**
- `chrome-browser` (sincronizada) y `claude-in-chrome` (integrada) cubren lo mismo.
- `code-review`, `simplify` y `ponytail-review` se solapan en limpieza.
- `impeccable` y `hallmark` se solapan en auditoría de diseño.

**Huecos:**
- No hay Playwright ni MCP de Lighthouse o Web Vitals.
- No hay MCP de documentación de Astro, GSAP o Lenis (context7 está en el marketplace, sin instalar).
- No hay skill de revisión de animación en verk.
- No hay `CLAUDE.md` que codifique los locks.

**Nota de esta auditoría [H]:** Chrome headless con `--virtual-time-budget` se colgó en 3 de 4 capturas. **[Hip]** La causa son los loops infinitos de rAF (Lenis más el cursor), que nunca dejan la página "quieta". Es otra razón para la §5.3. Una baseline fiable necesita Playwright o Lighthouse.

### 3.5 Oportunidades por fase (sugerencias, nada instalado)

| Fase | Herramienta |
|---|---|
| Dirección | Figma MCP (tras autenticar), deep-research, claude-in-chrome para re-capturar las referencias |
| Sistema | `init` para crear un `CLAUDE.md` de verk con los locks nuevos (doc 21) |
| Motion | Copiar `emil-design-eng` desde `fibosweb` a `verk/.claude/skills/` y bajar ponytail a `lite` |
| QA | Playwright (plugin del marketplace o el skill de fibosweb), Lighthouse CLI, `npx impeccable detect dist/` |
| Cierre | code-review, security-review, ponytail-audit |

---

## 4. Auditoría de la web publicada

**URL real:** `https://verk-site.netlify.app/`. Responde 200 y sirve **los mismos hashes de assets** que el `dist/` local (2026-09-30).

**Evidencia visual:** una captura de escritorio del hero a 1440×900 (en el scratchpad de la sesión). El resto procede de la lectura del código.

### 4.1 Header / Nav (`Nav.astro`)

**[H]**
- Píldora oscura flotante y centrada.
- Wordmark como texto de 13 px, separador, 4 links de 12 px y CTA lime "Auditoría".
- Cambia de tema por sección (`nav-theme.ts`) tras una retención de 5.8 s.
- En móvil: toggle de 2 líneas, overlay a pantalla completa con stagger y ocultación al hacer scroll hacia abajo.

**Problemas [H]:**
- El wordmark no es el logotipo.
- `.nav-link.is-active` (l.395–411) **nunca se aplica**: ningún script añade esa clase. Es CSS muerto, y el estado activo con punto lime no existe.
- Hay una regla CSS duplicada y contradictoria en `.nav-menu-icon span` para el tema violet (l.487–494).
- El comentario cita un "nav.ts" que no existe.
- Si el scroll ocurre durante los primeros 5.8 s, el nav no reacciona (decisión deliberada).

**Visual [Hip]:**
- A 12 px y 50 % de opacidad, los links casi no se leen.
- Es una píldora genérica, la que doc 11 llama "firma". Para un rediseño radical es la pieza más intercambiable.

### 4.2 Hero (`Hero.astro`)

**[H]**
- Label de 10 px, h1 de 2 líneas con `clamp(3.25rem…8rem)` en peso 700 y tracking −0.04em, subtítulo, 2 CTA y microcopy.
- Secuencia CSS: label 0.3 s → línea 1 a 1.0 s → línea 2 a 2.3 s → subtítulo 3.6 s → acciones **4.7 s** → microcopy 5.4 s → marca 5.6–6.65 s. En móvil, alrededor del 60 %.
- La marca (paralelogramos) sale a la derecha y en móvil queda como "sello" de 56 px.

**Problemas:**
- **[H]** Todo el contenido empieza con `opacity:0`. **[Hip]** El LCP no puede producirse antes de ~1.5 s aunque la red sea instantánea, y en Lighthouse el h1 contará desde su animación.
- **[H]** El CTA primario no es clicable visualmente hasta 4.7 s.
- **[H]** La captura muestra la columna derecha vacía tras el tiempo virtual. **[Hip]** O la marca aún no había llegado (la carga se cortó) o queda débil en la composición. Hay que verificarlo en un navegador real.
- **[H]** El punto del cursor aparece fijo en el centro del viewport antes de mover el ratón (`cursor.ts`: `targetX = innerWidth/2`).
- **Composición [Hip]:** es un bloque de texto alineado abajo a la izquierda, al estilo plantilla de agencia. El tamaño está bien, pero no hay tensión de grid ni objeto, y la marca no protagoniza nada.

### 4.3 Servicios (`Services.astro`, oscuro con acento violeta)

- **[H]** Cascada escalonada de 4 disciplinas (padding-left de 0, 6, 13 y 4 %) con `<details>` nativo.
- **[H]** La IA se marca en violeta.
- **[Hip]** La cascada es la idea más editorial del sitio, pero 6–13 % se lee como desalineación más que como gesto. El `+` rota 135° (permitido, no es el isotipo).

### 4.4 Método (`Method.astro`, cream-warm con acento lime)

- **[H]** Lista ordenada de 4 pasos, columna vertebral de 1 px, punto lime en el paso 04 y mini isotipo.
- **[H]** El lime aparece aquí como **decoración** (un punto no clicable), cosa que la Regla 2 prohíbe.
- **[Hip]** Es la sección más convencional, una lista numerada.

### 4.5 Sistemas / Proyectos (`Systems.astro` + `SystemEntry.astro`)

- **[H]** 6 capítulos y 10 sistemas, cada uno con logo enmascarado, estado, pills, `<details>` animado con `grid-template-rows` y la ArchitectureStrip.
- **[H]** El nav dice "Proyectos" (`#proyectos`) y la sección se titula "Sistemas". Es una incoherencia de vocabulario (doc 16 exige "Sistemas").
- **[H]** Logos de 1.0 MB (`BUFON-LOGO.png`) y 415 KB (`riot-logo.png`) se muestran a ~70 px. Llevan `loading="lazy"` pero no pasan por `astro:assets`.
- **[H]** El link de DocLink es una URL de preview de Vercel que expone un usuario (`b2b-prospector-…-minecraftleon182-…vercel.app`). Riesgo de imagen y de enlace roto.
- **[H]** El comentario de `SystemEntry.astro` l.428 dice que "data-reveal is intentionally omitted… pending". Está desactualizado: `Systems.astro` sí pone `data-reveal` por capítulo.
- **[Hip]** Es una sección muy larga, varios miles de px en escritorio. Repetir 10 veces el mismo patrón de fila vuelve monótona la parte que debería ser la más espectacular. Es la mayor oportunidad del rediseño (ver §6).

### 4.6 CTA (`CTA.astro`, ink-deep)

- **[H]** "Silencio" de 700 ms antes del reveal, marco con 2 formas del isotipo falso al 22 % de opacidad y **botón con un WhatsApp placeholder**.
- **[H]** Lleva `data-reveal` con retrasos de 700–1300 ms. Si el JS falla, la sección es invisible (§4.8).

### 4.7 Footer (`Footer.astro`, cream)

- **[H]** "Seguimos construyendo" más el isotipo como punto final, wordmark como texto, 4 links de servicios que apuntan todos a `#servicios`, WhatsApp placeholder y legales que dan 404.
- **[H]** Hay `<p class="footer-headline">` donde doc 11 pide un "headline declarativo"; semánticamente no es un encabezado (detalle menor).

### 4.8 Transversal

**Transiciones cromáticas [H]:**
- Secuencia: cream → oscuro (violeta) → cream-warm (lime) → oscuro (violeta) → ink-deep → cream.
- Son cortes duros de fondo; solo el nav interpola.
- **[Hip]** Es la mejor herramienta narrativa disponible y está desaprovechada: no hay ninguna transición de color ligada al scroll.

**Responsive [H]:**
- Breakpoints inconsistentes: 390, 600, 640, 768, 900 y 1024 px, distintos según el componente.
- Hay recomposición real en Hero, Services y Nav (Fase 6).

**Accesibilidad [H]:**
- Lo bueno: skip-link, `inert` en el overlay, `aria-expanded`, `<details>` nativo, foco visible en lime y reduced-motion global.
- Los problemas:
  - `[data-reveal]` oculta contenido **sin guarda `.js`**. La clase `no-js`/`js` de `Layout.astro` no se usa en ningún CSS. Sin JS, o si falla un script, desaparecen Servicios, Método, Sistemas y CTA.
  - `cursor: none` global en escritorio.
  - El overlay móvil no atrapa el foco (`inert` impide salir del menú, pero no cicla).
  - Contraste dudoso de los grises (§2.2).
  - Labels de 10 px fijos.

**SEO y metadatos [H]:**
- Canonical, OG y sitemap apuntan a `verk.mx`, que no resuelve.
- La imagen OG es un PNG cuadrado de 871 KB y está **borrado localmente**. Debería ser un PNG de 1200×630.
- No hay página 404.
- `/bot` mantiene un User-Agent que apunta a `verk-site.netlify.app/bot`, coherente con lo publicado. El prospect engine (`01-…architecture.md` l.381) espera `verk.mx/bot`.

**Seguridad [H, vía docs]:**
- `deployment-report.md` registra 3 avisos npm de severidad alta que requieren astro 7, entre ellos un XSS en View Transitions.
- No hay CSP.

### 4.9 Audiencia según `03-verk-target-market.md` [H]

- Cinco nichos: especialidades médicas, logística B2B y nearshoring, inmobiliaria de lujo, arquitectura y diseño, y legal corporativo.
- Los decisores son fundadores, directores y socios.
- El pitch se basa en ROI y auditoría de velocidad.
- Los compradores de logística son anglófonos, lo que deja abierta la pregunta Q20 (ES/EN).
- `04-denue-findings` indica que medicina no es viable en León y logística sí.
- **[Hip]** El microcopy del hero ("clínicas, despachos…") puede estar desalineado con el piloto real, probablemente logística del Bajío.
- **Implicación:** experimental sí, pero con el registro de un "memorándum de consultoría" y **rápido**. Un sitio lento invalida la venta.

### 4.10 Referencias (`assets/references/`) [H]

- Capturadas el 2026-06-21 con UX Analyzer.
- **3 de 4 capturas están rotas** (basic y instrument en blanco o con error de Vimeo; las imágenes de B&B sin cargar). Solo la de Studio Freight es fiable.
- `animation-stack.json` dice "css-only" en todos los casos, mientras los resúmenes dicen GSAP, Lenis o Animate.css: se contradicen.
- Patrones recurrentes que sí se pueden extraer:
  - Reveal de líneas con máscara (BASIC).
  - Secciones pinned narrativas (BASIC tiene 11; Instrument, 1 larga).
  - Wordmark a ancho de viewport (Instrument).
  - Pareja serif más mono y grid asimétrico con celdas vacías (Studio Freight).
  - Marquee que pausa al pasar el ratón (B&B).
  - Grano de ruido.
- Malos encajes: glassmorphism, WebGL, muros de logos de clientes, páginas de ~19 000 px.
- **[Rec]** Re-capturar con Playwright antes de usar estas referencias como base del rediseño.

---

## 5. Rendimiento técnico

### 5.1 Lo que se envía al cliente [H] (`dist/`, idéntico a producción)

| Recurso | Raw | Gzip | Nota |
|---|---|---|---|
| `Layout.*.css` | 100 KB | **59.8 KB** | Bloquea el render. Contiene Geist Mono **duplicado** (cada `@font-face` dos veces) y 4+ fuentes en **base64** (subsets cyrillic, latin-ext, vietnamese, symbols) |
| `index.*.css` | 35 KB | 5.7 KB | Estilos con scope de los componentes |
| `Layout.astro…js` | 18 KB | 5.3 KB | Lenis 1.3.23 más reveal, nav-theme y cursor |
| `ClientRouter…js` | 16 KB | 5.6 KB | View Transitions de Astro para un sitio de **una sola página** |
| `index.html` | 70 KB | 12 KB | 3 `<script type=module>` inline más 1 inline |
| 9 logos `<img>` | ~1.7 MB | — | Bufón 1 MB, Riot 415 KB, Bloom 53 KB… |
| `public/images/*.png` sin usar | 1.7 MB | — | Se despliegan aunque nadie los referencia |
| `project-logos` sin usar | ~1.5 MB | — | 21 de 30 archivos sin referencias |
| NHG `.woff2` | — | — | **9 peticiones 404** |

- **JS total: unos 11 KB gzip.** Está dentro del presupuesto de doc 07 (< 20 KB sin GSAP).
- **No hay React Islands.** Ningún `client:*` en `src/` y nada de React, GSAP, Motion o Three en `node_modules`. "Astro, React Islands" aparece solo como texto del stack de Sonoro y Los Fibos.

### 5.2 Dependencias

| Dependencia | Veredicto | Motivo |
|---|---|---|
| `astro` 6.4.8 | **Conservar y actualizar** | La migración a 7 está pendiente por los avisos de seguridad. Hay que verificar los breaking changes. |
| `@astrojs/sitemap` | Conservar | Barato y útil |
| `@fontsource/geist-mono` | **Sustituir** por `.woff2` latin autoalojados (2 archivos, unos 26 KB) con `preload`, o seguir con fontsource importando solo `latin-400`/`latin-500`. Eliminar el import duplicado. | Es la mayor parte del CSS que bloquea el render |
| `lenis` | **Decidir en el rediseño.** Conservar si hay scroll narrativo con GSAP (se sincronizan bien); eliminar si el motion es solo CSS | 5 KB, pero mantiene un rAF permanente |
| `ClientRouter` (astro:transitions) | **[Rec] Eliminar** y usar View Transitions **nativas entre documentos** (`@view-transition { navigation: auto; }`) si hay varias páginas | 5.6 KB, superficie del XSS citado y complejidad de ciclo de vida (§5.3) |
| `@astrojs/check`, `typescript`, `@types/node` | Conservar | Solo dev |
| **GSAP** (más ScrollTrigger y SplitText) | **[Rec] Añadir solo si** el rediseño incluye pinning o scrub narrativo. Desde 2025 es gratuito, plugins incluidos. **[Hip]** Confirmar la licencia actual al instalar. Cargarlo con `import()` dinámico al acercarse a la sección. | Unos 25–45 KB gzip según los plugins; doc 07 presupuesta menos de 50 KB con GSAP |
| React, Framer Motion, Three, Lottie | **No añadir** | Ya rechazados en doc 07 y sin justificación aquí |

### 5.3 Problemas de carga y animación [H, en el código]

1. **Los loops de rAF se acumulan con la navegación.**
   - `lenis.ts`: `raf()` se vuelve a programar **siempre**, incluso después de `destroyLenis()`, y cada `astro:page-load` crea un loop nuevo. Tras N navegaciones hay N loops. El comentario dice lo contrario de lo que hace el código.
   - `cursor.ts`: `frame()` corre a 60 fps **para siempre**, aunque el ratón esté quieto. Con ClientRouter, el `<body>` se reemplaza, se crea un cursor nuevo y el loop viejo sigue vivo sobre un nodo desconectado.
2. **Los observers no se desconectan.** `nav-theme.ts` y `reveal.ts` crean un `IntersectionObserver` y un `setTimeout(5800)` nuevos por cada `page-load`, sin limpiar los anteriores. Lo mismo pasa con los listeners de `scroll`/`keydown` de `Nav.astro`.
3. **`will-change: opacity, transform` permanente** en todos los `[data-reveal]`. Promueve capas que no se liberan nunca. Hay que quitarlo tras `.is-visible`.
4. **Retrasos de `setTimeout` por elemento** en `reveal.ts`. Pueden sustituirse por `transition-delay` en CSS (`style="--d:…"`).
5. **`<details>` animado con `grid-template-rows`:** provoca layout en cada frame mientras dura la animación. Es aceptable en filas pequeñas, pero hay alternativas de solo compositor.
6. **`backdrop-filter: blur(12–20px)`** en el nav fijo y en el overlay. Es caro en móviles de gama baja mientras se hace scroll. **[Hip]**
7. **`body { overflow-x: hidden }`** combinado con Lenis puede romper `position: sticky` en algunos navegadores. Hay que usar `overflow-x: clip`. **[Hip]** Es relevante si el rediseño usa sticky o pinning.
8. **El hero oculta el LCP** (§4.2).
9. **El cursor sustituye el cursor nativo** con `cursor:none` y su posición va retrasada por el lerp de 0.2. En pantallas de 120 Hz, el lerp por frame sin delta-time cambia la sensación.

### 5.4 Cómo conseguir motion fluido sin sacrificar rendimiento [Rec]

**Reglas técnicas**
1. **Animar solo `transform` y `opacity`.**
   - Los cambios de color de sección se hacen con capas superpuestas y opacidad, o con `background-color` sobre un único elemento fijo. Nunca se anima `background` en secciones largas.
2. **Una sola fuente de tiempo.**
   - Si hay Lenis y GSAP: `gsap.ticker.add(t => lenis.raf(t*1000))` y `lagSmoothing(0)`, sin más loops propios.
   - El cursor se mueve con `gsap.quickTo` o con un rAF que **se detiene** al converger.
3. **CSS primero, JS solo donde haga falta.**
   - Los reveals usan CSS más un único IntersectionObserver, o `animation-timeline: view()` como mejora progresiva bajo `@supports`.
   - GSAP se reserva para pinning y scrub, con carga diferida mediante `import()` cuando la sección está cerca.
4. **Ciclo de vida limpio.**
   - Sin ClientRouter no hay ciclo `page-load` que gestionar.
   - Si se conserva, cada init devuelve un `cleanup()` que se ejecuta en `astro:before-swap`, o se usa `gsap.context().revert()`.
5. **Guardas de mejora progresiva.**
   - El estado oculto solo aplica bajo `.js [data-reveal]`.
   - Un fallo de JS debe dejar el contenido visible.
6. **El hero pinta en el primer frame.**
   - El h1 se ve desde el inicio: se anima con `clip-path` o máscara sobre un texto ya pintado, o se parte de `opacity: .001` con transform.
   - La secuencia total queda por debajo de 1.5 s y el CTA es usable en menos de 1 s.
7. **Fuentes.**
   - 2–4 `.woff2` subset latin, con `preload` de la display.
   - `font-display: swap` con `size-adjust` o `ascent-override` en el fallback para evitar CLS.
   - Nada en base64.
8. **Imágenes.**
   - Los logos pasan por `astro:assets` (`<Image>`) a WebP o AVIF del tamaño real mostrado, o a SVG cuando exista.
   - Hay que borrar o mover fuera de `public/` todo lo que no se use.
9. **Reduced motion.**
   - Mantener el interruptor global.
   - En el modo reducido, el contenido llega en su estado final y el pinning se convierte en flujo normal.
10. **Presupuesto (doc 08 Fase 9, sigue vigente):**
    - LCP < 2.5 s en móvil 4G.
    - CLS < 0.1.
    - INP < 200 ms.
    - JS de entrada < 20 KB gzip; con GSAP diferido, < 50 KB.
    - CSS crítico < 15 KB gzip.
    - Se mide con Lighthouse y Playwright **antes y después**.

---

## 6. Oportunidades para el rediseño

**[Hip], direcciones abiertas a tu aprobación**

1. **La marca real como sistema de motion.**
   - Tres barras paralelas a 45° dan una gramática nativa: trayectorias diagonales, "ensamblaje" al cargar, barras como máscaras de imagen y transición de página como barrido diagonal.
   - Es mucho más rico que los dos paralelogramos actuales.
2. **El wordmark dibujado a escala de viewport**, con reveal letra a letra (v-e-r-k) y en el hero o en el footer.
   - Coincide con un patrón recurrente de las referencias (Instrument).
3. **Narrativa cromática ligada al scroll.**
   - El ritmo cream/oscuro ya existe; hacerlo continuo (el color "entra" por la diagonal del isotipo) en lugar de cortes duros.
4. **Sistemas como pieza central.**
   - Hoy son 10 filas iguales. Puede convertirse en una sección con pinning donde la ArchitectureStrip "se construye" capa por capa (petición → lógica → datos → IA), que es literalmente la tesis "Construimos sistemas".
5. **Tipografía con carácter.**
   - Hay que resolver la familia display. Con la licencia de NHG o con una alternativa más afín al wordmark extendido, y Geist Mono para datos.
6. **El "antes" que pide doc 11 #20.**
   - Un bloque de diagnóstico tipo "auditoría de velocidad" que demuestre el producto. Encaja con el pitch de CWV de doc 03.
7. **Coherencia de vocabulario:** Sistemas en todas partes y un solo CTA primario ("Solicitar auditoría") con un destino que funcione.
8. **Multipágina mínima** si el contenido lo pide: casos `/sistemas/[slug]` a partir de `docs/project-content/*.md` con content collections. Es nativo de Astro y no necesita dependencias.

---

## 7. Riesgos

| # | Riesgo | Tipo | Mitigación |
|---|---|---|---|
| R1 | Implementar sobre una definición de isotipo equivocada (docs) | Marca | Doc 21 que sustituya doc 11 Part 5 antes de escribir código |
| R2 | Licencia tipográfica sin resolver, que bloquea toda decisión visual | Legal y marca | Decidir la familia en la fase 0 |
| R3 | El motion degrada el LCP y el INP y contradice la oferta | Rendimiento y negocio | Presupuesto y baseline medidos; GSAP diferido; el hero pinta en el primer frame |
| R4 | WhatsApp y legales rotos en producción **hoy** | Conversión y legal | Arreglarlo antes, o en paralelo, del rediseño; es independiente |
| R5 | El deploy actual con `logo.png` borrado rompe la OG | SEO | Crear una OG de 1200×630 antes de hacer commit del borrado |
| R6 | Astro 6 → 7 por los avisos de seguridad; puede romper `astro:transitions` | Seguridad y técnico | Hacer la migración en una rama propia y quitar ClientRouter primero |
| R7 | Dominio `verk.mx` sin resolver; el UA del bot y los canonicals divergen | SEO y operación | Decidir el dominio; actualizar `site`, el bot y el prospect engine a la vez |
| R8 | La audiencia real (logística B2B, anglófona) frente al copy actual (clínicas) | Contenido | Validar el piloto; preparar `i18n` sin implementarlo todavía |
| R9 | Las referencias son poco fiables (capturas rotas) | Proceso | Re-capturar con Playwright |
| R10 | Ponytail frena la exploración de motion | Proceso | Nivel `lite` durante la fase de motion |
| R11 | Docs duplicados o colisionados confunden a agentes futuros | Proceso | Mover o borrar los 01–05 del prospect engine; crear un `CLAUDE.md` |
| R12 | Enlace de DocLink a un preview de Vercel con usuario visible | Imagen | Usar una URL pública o quitar el enlace |

---

## 8. Arquitectura recomendada [Rec]

```
Astro 7 (static) · sin framework UI · sin ClientRouter
src/
  assets/brand/         isotipo.svg, wordmark.svg   (limpios, viewBox recortado, currentColor)
  components/brand/     Isotipo.astro (3 paths inline, clases por barra)
                        Wordmark.astro (4 paths en orden v-e-r-k)
  components/sections/  una sección = un componente; sin estilos cruzados :global salvo brand
  content/sistemas/     content collection desde docs/project-content (si hay páginas de caso)
  styles/               tokens.css (fuente única) · base.css · motion.css
  scripts/motion/       index.ts  — un único entry: reveal (IO) + tema por sección + cursor
                        scroll.ts — GSAP + ScrollTrigger + Lenis, import() diferido, cleanup
public/fonts/           .woff2 latin subset (display + mono), preload
```

**Principios:**
- Un único ticker.
- Toda animación JS tiene su `cleanup`.
- CSS para el 80 % del motion.
- GSAP solo para pin y scrub.
- Contenido visible sin JS.
- Las imágenes van por `astro:assets`.
- View Transitions nativas entre documentos si hay varias páginas.

---

## 9. Fases de implementación propuestas

Ninguna fase empieza sin tu aprobación.

| Fase | Contenido | Salida verificable |
|---|---|---|
| **0. Decisiones** | Familia tipográfica (¿NHG con licencia o alternativa?), dominio, número de WhatsApp, piloto de audiencia, ES/EN | Doc 21 "Brand Lock v2" que sustituye doc 11 Part 5/6 y la regla del wordmark |
| **1. Baseline** | Lighthouse y Playwright del sitio actual (escritorio y móvil), capturas por sección, re-captura de referencias | Números de partida archivados |
| **2. Higiene** (independiente del rediseño) | WhatsApp real, páginas legales, OG de 1200×630, 404, limpiar `public/` de PNG sin uso, Geist sin duplicar, mover los docs del prospect engine, renombrar `svg's` | Deploy sin 404 y CSS menor a 15 KB gzip |
| **3. Plataforma** | Astro 7, quitar ClientRouter, tokens unificados, `CLAUDE.md` | `astro check` limpio y avisos npm resueltos |
| **4. Marca** | `Isotipo.astro` y `Wordmark.astro` reales, favicon SVG, fuentes autoalojadas | Marca correcta en todas las superficies |
| **5. Dirección visual** | Grid editorial, tipografía, composición por sección (Figma o prototipo HTML) | Aprobación visual por sección |
| **6. Motion** | Capa CSS de reveals, motion de marca, narrativa cromática y, si se aprueba, GSAP con pinning en Sistemas | 60 fps en un dispositivo de gama media y reduced-motion completo |
| **7. QA** | Lighthouse, Playwright visual, axe y contraste, teclado, dispositivos reales | Presupuestos de §5.4 cumplidos |

---

## 10. Hechos frente a hipótesis: lo que falta verificar

- **[Hip]** Valores de contraste exactos (§2.2): falta medirlos con una herramienta.
- **[Hip]** LCP, INP y CLS reales: no existe ninguna baseline. Chrome headless no completó las capturas (§3.4).
- **[Hip]** Que la marca del hero no se vea en la captura puede deberse a un tiempo virtual insuficiente o a un problema de composición: falta comprobarlo en un navegador real.
- **[Hip]** Que los loops de rAF causen el cuelgue de Chrome headless: el código es concluyente, la causa del cuelgue no está probada.
- **[Hip]** Términos actuales de la licencia de GSAP y breaking changes de Astro 7: hay que confirmarlos al planificar.
- **[Hip]** Origen de los favicons (¿marca vieja o nueva?): falta inspeccionarlos visualmente.
