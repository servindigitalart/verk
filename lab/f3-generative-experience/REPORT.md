# F3 · Generative Experience & Digital Systems · informe

**Fecha:** 2026-11-04. Es solo laboratorio: no hay integración en producción.

**Para empezar:** con `npm run lab`, abre `http://localhost:4400/lab/f3-generative-experience/`. Esa portada enlaza todo lo demás. La investigación previa está en `RESEARCH.md`.

**Decisiones aplicadas en esta fase:**
- **Tipografía:** NHG, jerarquía A, cargada con `local()` (no se copian, convierten ni distribuyen las fuentes).
- **Paleta:** la oficial.
- **Fondo del hero:** cream. Nunca `#FFF`.
- **Secciones:** corte limpio entre ellas.
- **Header:** base geo + wipe.
- **WebGL:** capa propia sobre WebGL2, sin dependencias (respuesta del 2026-11-04).

**Preguntas que no respondiste; apliqué la opción conservadora:**
- **LYGIA:** no se usa. Se sigue de «sin dependencias», y su licencia limita el uso comercial a una prueba de 30 días.
- **WebGPU:** solo investigación.
- **Capturas de productos:** no se capturó ninguna; hay placeholders visibles.

## 1. Investigación y bibliografía

Está completa en `RESEARCH.md`. Contiene las técnicas y su intención artística, las alternativas descartadas, las licencias verificadas (OGL Unlicense, LYGIA Prosperity, WebGL-Fluid-Simulation MIT), la arquitectura, los riesgos y la estrategia de rendimiento.

**Lo que se implementó de ella:**
- Ruido de gradiente con derivadas analíticas (Quilez).
- fBm, curl de una función de corriente (Bridson 2007) y domain warping de tres niveles (Quilez).
- Stable fluids: advección semilagrangiana, divergencia, Jacobi, gradiente (Stam 1999; Harris, GPU Gems cap. 38) y vorticity confinement con ε = c·h (Fedkiw 2001).
- Gray-Scott con regímenes de Pearson/Munafo.
- Transformada de distancia exacta (Felzenszwalb y Huttenlocher) con un canal por barra.

## 2. Prototipos

| Pieza | Ruta |
|---|---|
| Portada F3 | `/` |
| Hero por variante | `hero/?v=liquid` · `hero/?v=fluid` · `hero/?v=reaction` |
| Parámetros del hero | `&mode=auto` · `&intensity=` · `&speed=` · `&cursor=` · `&dprcap=` · `&tour` |
| Comparación del halftone, con controles | `compare/` |
| Sistemas | `portfolio/?p=index` · `portfolio/?p=collection` |
| Header: cuatro indicadores, pilotos y monitor | `header/` |
| Página integrada | `page/?v=…&ind=route\|mark\|coords\|route-mark&p=index\|collection` (`&debug`, `&nofield`) |

## 3. Comparación · Liquid Halftone

**Arquitectura común:** cada variante produce un campo RGBA a baja resolución:
- R = tono;
- GB = desplazamiento del material;
- A = energía.

Una sola composición halftone a pantalla completa lo convierte en una retícula a 45°. La retícula se desplaza con el material y los puntos se estiran en la dirección del flujo, así que no se limitan a crecer y encoger.

La composición también aplica a las tres por igual:
- un margen limpio alrededor de la marca;
- zonas de lectura con caída suave (no rectángulos);
- el principio «la densidad crece hacia la marca».

### El isotipo como núcleo

- Es el SVG oficial. El shader solo lee su SDF, un canal por barra.
- **Respiración autónoma constante:** 3 px por el eje de 45°, en un ciclo de 5.2 s, desfasada barra a barra.
- **Movimientos de la marca:** entrada 1-2-3, salida ligada al scroll y ráfaga al hacer clic, tap o pulsar «Intensificar». Siempre es traslación por el eje más opacidad: nunca rotación ni deformación.

| | A · Liquid | B · Fluid | C · Reaction |
|---|---|---|---|
| Técnica | Curl noise + domain warping, sin estado | Stable fluids en GPU. Velocidad 205×128, tinte 512×320 (half float), Jacobi 24 (baja a 12 si el equipo no llega) | Gray-Scott en RG32F 410×256, 8 iteraciones por frame (64 durante 1.4 s de crecimiento) |
| Barras | 1 vórtice · 2 lámina por el eje · 3 ondas desde el contorno | 1 remolino · 2 chorro por el eje · 3 pulso radial. La marca es un obstáculo sólido | 1 mitosis · 2 coral · 3 gusanos. La marca es inerte y siembra con su respiración |
| Cursor y touch | Remolino + repulsión + arrastre | Inyecta impulso y tinte: estelas y remolinos reales | Siembra y empuja el régimen local hacia la mitosis |
| Ráfaga | Onda de choque | Onda radial en la velocidad y el tinte | Anillo de siembra |
| Lectura visual | Material marmóreo que se pliega | Sustancia transportada, con estelas | Estructuras que crecen y se dividen |
| gzip (runtime + variante) | 9.66 KiB | 10.70 KiB | 9.88 KiB |

### Mediciones

Fuente: `results.json`. GPU de WebGL: AMD Radeon R9 M370X (MacBook Pro de 2015).

| Perfil | A FPS · GPU ms | B FPS · GPU ms | C FPS · GPU ms |
|---|---|---|---|
| Escritorio, DPR 1 | 59.7 · 3.9 | 59.7 · 3.9 | 59.6 · 4.3 |
| Escritorio, DPR 2 con tope 1.5 (por defecto) | 59.7 · 4.3 | 59.7 · 4.0 | 59.7 · 4.7 |
| Escritorio, DPR 2 sin tope | 59.7 · 5.5 | 59.7 · 4.8 | 59.7 · 6.0 |
| Escritorio, DPR 3 sin tope | 59.7 · 10.3 | 59.6 · 9.7 | 59.7 · 10.7 |
| Móvil emulado 390, DPR 3 con tope 1.5, CPU ×4 | 60 · 2.7 | 60 · 2.8 | 60 · 2.3 |

**Comunes a las tres variantes:**
- **CPU por frame:** 0.14–0.3 ms en escritorio y 0.5–1.0 ms con CPU ×4.
- **Buffers:** 1.8 MB (A), 3.0 MB (B) y 3.1 MB (C) en escritorio.
- **Escala adaptativa:** se mantuvo en 1 en todos los perfiles.
- **Frames en reposo:** 0 con la escena fuera del viewport y 0 en pausa, en los 15 casos.
- **Reduced-motion:** 2 frames estáticos.
- **Recuperación tras perder el contexto WebGL:** 64–92 ms en escritorio y 172–209 ms con CPU ×4.
- **Fallback estático:** póster AVIF de 60–107 KiB por variante, que solo se carga si el campo no arranca.
- **LCP:** el H1 en las tres. H1 y marca son visibles sin JS.

**No hay ganadora: la decisión es tuya.**

## 4. Comparación · Sistemas

Contenido de `lab/f1/systems/data.mjs`, sin inventar nada:
- **Los Fibos:** SIS-08, «Operativo ⏳», contenido pendiente, sin vista en vivo ni enlace activo.
- **DocLink:** sin enlace.
- **UX Analyzer:** «logo pendiente ⏳».
- **Capturas de producto:** placeholder visible.

Logos reales optimizados: los PNG originales sumaban 1.5 MB y lo que se sirve son 97 KB.

| | 1 · Índice editorial | 2 · Colección |
|---|---|---|
| Composición | Lista tipográfica grande + visor fijo (hover y foco) | Mosaico de 12 columnas con escalas xl, xw, m, s y una banda; orden SIS-01→10 |
| Imágenes al recorrer la página | 1 (solo el logo visible, 0.4 KB) | 10 (124 KB) |
| LCP · CLS | H1 · 0 | H1 en escritorio, logo en móvil · 0 |
| Abrir el panel con teclado | 77 ms (301 ms con CPU ×4) | 73 ms (270 ms con CPU ×4) |

**Sistema de previews, compartido por las dos propuestas:**
- **Panel:** `<dialog>` nativo, con foco atrapado, Escape y devolución del foco (todo verificado). Pestañas Vista · Arquitectura · En vivo, con navegación por flechas, y modo «Ampliar».
- **En vivo:** se carga solo cuando se pide; nunca hay iframes al cargar la página y se destruye al cerrar el panel.
- **Política de embebido**, comprobada el 2026-11-04 (`portfolio/embed.json`):

  | Sistema | En vivo |
  |---|---|
  | Sonoro | Embebible. Carga en 660–790 ms |
  | PRISMA | Bloqueado (`DENY`) |
  | WATERLÜ | Bloqueado (`DENY`) |
  | CleanSolarAus | Bloqueado (`SAMEORIGIN`) |
  | Los Fibos | En espera de aprobación |

  Los bloqueados muestran un mensaje con su cabecera exacta y un enlace al sitio.

## 5. Comparación · Header

**Paleta F3:** una variante distinta por superficie.

| Superficie | Píldora | Texto | CTA |
|---|---|---|---|
| Cream | Ink | Cream | Lime |
| Violet | Cream | Ink | Ink |
| Cream-warm | Violet | Ink | Ink |
| Ink | Cream | Ink | Lime |
| Lime | Ink | Lime | Cream |

- **Contraste:** texto, indicador y CTA ≥ 4.5:1, y la píldora contra la superficie ≥ 3:1 (la tabla está en `header/`).
- **El link activo no depende solo del color:** pasa a peso 700 y lleva `aria-current`.

**Pruebas** (fuente: `header/header-results.json`). Los cuatro indicadores dan resultados idénticos, porque derivan del mismo estado:

| Recorrido | Escritorio | Móvil con CPU ×4 |
|---|---|---|
| Scroll lento | 1 frame mal de 1 242 (17 ms) | 0 |
| Rápido, saltos y cambios de dirección | 0 | 0 (1 frame aislado en A+B) |
| Cruces justo bajo la píldora | 3 frames de 526 (17 ms, subpíxel) | 3 de 420 |

En todos los casos los cambios de variante coinciden con los cambios reales de superficie: **no hay parpadeo**.

**Corrección hecha durante la fase:** la transición de color heredada de `.btn` hacía llegar el CTA 200 ms tarde. Se medían rachas de hasta 483 ms; ahora no pasan de 17 ms.

**Los indicadores:**
- **A · Ruta:** nodos y progreso continuo.
- **B · Isotipo activo:** la marca oficial se traslada; al llegar, sus barras dan un paso por su eje.
- **C · Coordenadas:** «03 /05 MÉTODO 50%».
- **A+B:** la marca recorre la ruta.

Los cuatro tienen versión compacta en móvil.

## 6. Página integrada

`page/` reúne hero, header, Servicios (violet), Método (cream-warm), Sistemas (ink), Contacto (lime) y footer (ink) con corte limpio. Cualquier combinación de variante, indicador y propuesta se elige por parámetro.

## 7–8. Capturas y vídeos

- **Capturas:** 96 PNG en `shots/` (hero, portfolio, header y página) a 1440, 768 y 390. Hojas comparativas en `shots/_sheets/`.
- **Vídeos:** 10 MP4 en `media/` (`recordings.json`):
  - cada variante a 1440: modo autónomo → cursor → ráfaga → salida por scroll y vuelta;
  - cada variante a 390, con touch;
  - el header en recorrido completo, en escritorio y en móvil;
  - las dos propuestas del portfolio.
- **Sobre la fluidez de los vídeos:** a 1440 se capturaron a 18–20 fps (a 390, a 22–31 fps), porque la captura compite por la CPU con la animación. Son una referencia visual; la fluidez real es la medida de la tabla del apartado 3.

## 9. Mediciones reales

Archivos de resultados:
- `results.json` (halftone);
- `portfolio/results.json`;
- `header/header-results.json`;
- `check.json` (axe, scroll horizontal y LCP);
- `sizes.json`.

Resultados:
- **axe (WCAG 2.2 AA):** 0 violaciones en las 12 páginas de F3.
- **Scroll horizontal:** 0 px a 390 y a 1024 en todas.

## 10. Problemas y limitaciones

1. **Tareas largas de 70–230 ms al arrancar el campo.** Proceden del SDF por barra (32 ms en escritorio, ~100 ms con CPU ×4) más el primer dibujo. La investigación proponía calcular el SDF en un Worker si pasaba de 30 ms; **no se hizo en esta fase**. Es lo primero que hay que hacer si una variante pasa a producción.
2. **Solo Chrome en este Mac.** Faltan Safari, Firefox y dispositivos reales. La cifra de «móvil» es emulación con CPU ×4, no un teléfono. Los render targets half-float en iOS no están verificados.
3. **La reacción-difusión crece** hasta cubrir su dominio. El principio de densidad hacia la marca y las zonas de calma la contienen, pero con el tiempo es la variante más densa.
4. **Las zonas de lectura protegen el texto, pero axe no ve el canvas.** La legibilidad sobre el campo se revisó a ojo en las capturas, no con una medición de contraste.
5. **Sin capturas de producto.** El repositorio no tiene ninguna y no autorizaste capturarlas. La preview depende de logos, arquitectura y la tarjeta OG de CleanSolarAus.
6. **El Mac tiene dos GPU:** WebGL mide la AMD y WebGPU usaría la Intel. WebGPU solo se investigó.
7. **El primer contexto WebGL de un Chrome recién lanzado cuesta ~0.6 s** con cualquier shader. Ocurre al arrancar el GPU y no es atribuible a ninguna variante.

## 11. Recomendaciones (sin elegir por ti)

- **Hero:**
  - **A · Liquid** es la más barata y robusta: sin estado, pierde el contexto sin consecuencias y es el mejor fallback técnico de cualquiera de las otras dos.
  - **B · Fluid** es la que mejor cumple «una sustancia que realmente fluye» y la más interactiva.
  - **C · Reaction** es la más singular y la más «crece según reglas», con el mayor riesgo de densidad a largo plazo.
  - Una combinación razonable sería B (o C) con A como respaldo donde falte half-float.
- **Sistemas:**
  - **1 · Índice** es más editorial y mucho más ligera (solo carga lo que se ve).
  - **2 · Colección** luce mejor los recursos visuales. Ganaría mucho con capturas reales de producto.
- **Header:** los cuatro indicadores son técnicamente equivalentes; la diferencia es de lenguaje.
  - **C** es el más claro en móvil y para quien no conoce la marca.
  - **B** es el más «de marca».
  - **A+B** es el más rico, pero su marca de 6×8 px se lee poco.

## 12. Decisiones que requieren tu aprobación

1. Variante del hero (o combinación).
2. Propuesta de Sistemas.
3. Indicador del header.
4. Paleta del header por superficie: la de F3, con cinco variantes, o la del doc 22 §13.1.
5. Captura de las URL públicas de los productos, y qué hacer con Los Fibos y los cinco sistemas sin URL.
6. Pruebas en Safari, Firefox y dispositivos reales.
7. Actualizar los docs 21 y 22 con las decisiones de F2 y F3. No se han tocado.

## 13. Archivos creados (todos en `lab/f3-generative-experience/`)

| Grupo | Archivos |
|---|---|
| Documentos | `RESEARCH.md`, `REPORT.md`, `index.html` |
| Núcleo | `core/gl.js`, `core/glsl.js`, `core/mark.js`, `core/runtime.js`, `core/header.js`, `core/header.css`, `core/hero.css` |
| Variantes | `variants/liquid.js`, `variants/fluid.js`, `variants/reaction.js` |
| Hero | `hero/index.tpl.html` → `hero/index.html` |
| Comparación | `compare/index.tpl.html` → `compare/index.html` |
| Header | `header/index.tpl.html` → `header/index.html`, `header/header-results.json` |
| Página | `page/index.tpl.html` → `page/index.html` |
| Portfolio | `portfolio/render.mjs`, `portfolio/portfolio.js`, `portfolio/portfolio.css`, `portfolio/index.tpl.html` → `portfolio/index.html`, `portfolio/embed.json`, `portfolio/systems.gen.json`, `portfolio/results.json`, `portfolio/assets/logos.json` y 7 WebP |
| Generados | `dist/liquid.js`, `dist/fluid.js`, `dist/reaction.js`, `dist/header.js`, `dist/portfolio.js` |
| Fallback | `posters/liquid.avif`, `posters/fluid.avif`, `posters/reaction.avif` |
| Herramientas | `tools/build.mjs`, `logos.mjs`, `posters.mjs`, `measure.mjs`, `measure-header.mjs`, `measure-portfolio.mjs`, `check.mjs`, `shots.mjs`, `record.mjs` |
| Resultados | `results.json`, `sizes.json`, `check.json` |
| Evidencia | `shots/` (96 PNG + hojas), `media/` (10 MP4 + `recordings.json`) |

## 14. Estado de Git

- Rama `main`, HEAD `f8d12af`. Sin commits nuevos y nada en staging.
- `git status` es igual que antes de F3: las mismas 4 modificaciones previas, y `lab/` sigue sin rastrear.
- **Sin cambios en:** `lab/f1`, `lab/f2-exploration`, `lab/f2-presentation`, `src/`, `public/`, `package.json`, `package-lock.json`, `node_modules`, la configuración, `/bot`, los docs 21–22, skills ni MCP. Desde F2 y `public/` solo se lee.
