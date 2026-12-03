# lab/: zona de experimentación

Esta carpeta está fuera del sitio: Astro no la compila y nada de `src/` la importa. Aquí viven los prototipos independientes del rediseño (hero, isotipo animado, cursor, secciones cromáticas y showcase de sistemas) hasta que se aprueban (`docs/21-brand-lock-v2.md`).

- `npm run lab` sirve la raíz del repo en http://localhost:4400/. Usa por ejemplo `/lab/type-specimen/`. Las rutas a `/node_modules/...` funcionan porque se sirve desde la raíz.
- `brand/isotipo.svg` y `brand/wordmark.svg` son las marcas oficiales limpias: `currentColor`, viewBox recortado y un path por barra o letra en orden de lectura. Se generaron a partir de `public/svg's/*.svg` con `brand/flatten-potrace.py`:
  ```
  python3 lab/brand/flatten-potrace.py "public/svg's/isotipo.svg" 403 221 567 739 bar-1,bar-2,bar-3 0,1,2 "verk isotipo"
  python3 lab/brand/flatten-potrace.py "public/svg's/logo-simple.svg" 181 500 902 217 l-v,l-e,l-r,l-k 2,1,3,0 "verk"
  ```
- `type-specimen/` es el specimen de Instrument Sans y Geist Mono. Está pendiente de aprobación.

Regla: experimentar ampliamente y seleccionar rigurosamente. Para que algo pase al sitio debe cumplir el presupuesto y la accesibilidad del doc 21 (§18–19).
