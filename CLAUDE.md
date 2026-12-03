# VERK — guía práctica para agentes

Sitio de Verk, un estudio de infraestructura digital (México). Está en **pleno rediseño radical**.
**La autoridad visual es `docs/21-brand-lock-v2.md`.** Este archivo es su resumen operativo y, si los dos difieren, gana el doc 21.
Contexto de partida: `VERK-REDESIGN-AUDIT.md`. Los docs 01–20 son históricos donde el doc 21 los reemplaza (§20).

## Restricciones duras
- **Nunca inventes** clientes, métricas, testimonios, dominio, teléfono ni credenciales. Usa un placeholder visible y repórtalo.
- **No hagas** commit, push, deploy ni cambios en producción (Netlify, `https://verk-site.netlify.app/`) sin petición explícita.
- Los cambios de cada fase se limitan a lo que el usuario aprobó. Pregunta antes de tocar componentes, estilos o páginas existentes si no se pidió.
- `/bot` (`src/pages/bot.astro`) debe sobrevivir al rediseño con sus límites intactos: es la identidad pública de VerkProspectBot.

## Identidad (doc 21)
- **Isotipo** = 3 barras redondeadas a 45°: `lab/brand/isotipo.svg`, paths `bar-1..3`. **Wordmark** = SVG dibujado: `lab/brand/wordmark.svg`, paths `l-v l-e l-r l-k`.
  - Nunca los dibujes a mano ni escribas "verk" como texto en lugar del logo.
  - `src/components/Isotipo.astro` (2 paralelogramos) está **obsoleto**.
- Las barras **no rotan ni se deforman**: se trasladan sobre su eje de 45°.
- **Paleta:** ink `#0F0F0F`, cream `#F0EEE9` (nunca `#FFF`), violet `#6B6AF4`, lime `#BFEA00`.
  - BOLD: violet y lime pueden ser superficie completa, una por sección.
  - Texto sobre violet y sobre lime: **ink**.
  - Cream sobre lime está prohibido.
  - El texto secundario es `#5C5C5C` en superficies claras y `#8C8C8C` en oscuras.
- **Tipografía:**
  - Instrument Sans (⏳ candidata; wght 400–700, wdth 75–100; sin → ←).
  - Geist Mono para datos y etiquetas.
  - Solo woff2 latin autoalojados, sin base64, Geist importada una sola vez.
- **Copy del hero:** el de doc 12. **"Sistemas"** es el nombre de la sección de proyectos (doc 16).

## Arquitectura
- Astro estático y Netlify. **Sin framework de UI en el cliente** salvo justificación escrita.
- Hoy el sitio es una sola página más `/bot`. El código actual (`src/`) es el sitio en producción: no lo trates como base del rediseño sin aprobación.
- `lab/` es la zona de experimentación, fuera del bundle (`npm run lab` → http://localhost:4400/lab/…). Los prototipos viven ahí hasta que se aprueban.
- Las dependencias de experimentación (`gsap`, `motion`, `three`, `@fontsource-variable/instrument-sans`) son **devDependencies**.
  - Pasarlas al sitio requiere `import()` dinámico y justificar su peso frente al presupuesto.

## Movimiento (doc 21 §13; referencia Emil Kowalski)
- **Niveles de duración:**
  - Respuesta: 100–160 ms.
  - Interfaz: 150–300 ms, con ease-out `cubic-bezier(.23,1,.32,1)`.
  - Narrativa: 400–900 ms, con ease-out-expo.
  - Ligado al scroll: sin duración.
- Nunca ease-in en llegadas, nunca `transition: all`, nunca `scale(0)`.
- Stagger de 30–80 ms. Las interacciones se hacen con transitions interrumpibles.
- Herramienta por orden de preferencia: **CSS → WAAPI/Motion → GSAP (solo pin/scrub) → Three/shaders (solo piezas aprobadas)**.
- Un solo reloj (gsap.ticker si hay Lenis). Toda animación con JS tiene su `cleanup`.
- Prohibido el rAF permanente y el `cursor: none` global.
- `prefers-reduced-motion` = estado final, sin movimiento.

## Rendimiento y accesibilidad (doc 21 §18–19)
- **Rendimiento:**
  - LCP < 2.5 s en móvil, CLS < 0.1, INP < 200 ms.
  - JS inicial ≤ 20 KB gzip, CSS crítico ≤ 15 KB, fuentes ≤ 120 KB.
  - **El titular del hero es visible desde el primer frame.** Hoy el home no emite LCP porque arranca con `opacity: 0`.
- **Accesibilidad:**
  - WCAG 2.2 AA y el contraste de la tabla del doc 21 §8.
  - Contenido visible sin JS: los estados ocultos solo bajo `.js`.
  - Foco visible y áreas táctiles de 44 px.
  - El movimiento de más de 5 s es pausable.
  - Sin scroll horizontal a 390 ni a 1024 px.

## QA (dev-only; usa el Chrome del sistema)
- `npm run qa`: Playwright en 1440/768/390 contra la URL provisional. `npm run qa:local` lo corre contra `astro dev`.
- Por categoría: `qa:a11y` (axe), `qa:perf` (presupuesto), `qa:shots` (capturas por sección en `qa-artifacts/screenshots/`).
- `qa:lighthouse [url]` (Lighthouse 12, móvil y escritorio) y `qa:report`.
- Una tarea visual no está terminada sin capturas revisadas en los 3 viewports, más axe y perf, sin regresiones.
- MCP del proyecto (`.mcp.json`): `context7` para documentación actualizada (Astro, GSAP, Motion, Three) y `chrome-devtools` para trazas y consola.

## Skills (en `.claude/skills/`)
| Tarea | Skills |
|---|---|
| Dirección o composición visual | `frontend-design`, `impeccable` (shape/critique/bolder), `ckw-design` |
| Construir una animación | `animate`, `emil-design-eng`, `animation-vocabulary` |
| Revisar o pulir motion | `review-animations`, `improve-animations`, `find-animation-opportunities`, `remove-animations` |
| Jank y rendimiento | `animation-performance` |
| Prototipos en `lab/` | `prototype` |
| Robustez de UI | `break-ui` |
| Capturas y QA visual | `playwright` (scripts propios), o `npm run qa:shots` |

## Ponytail (plugin global 4.8.4; no reconfigurar)
- **`/ponytail lite`** en exploración y prototipado en `lab/`.
- **`full`** (por defecto) en implementación en `src/` y en auditoría de código.
- Antes de cerrar una fase de implementación: `/ponytail-review` o `/ponytail-audit`.
