# F1 · Informe de prototipos (VERK)

**2026-11-03 · Todo vive en `lab/f1/`, fuera del bundle.** No se tocaron `src/`, `public/`, `package.json`, lockfiles, configuración ni documentos. No se instaló nada: se usaron el esbuild, Playwright, sharp y axe ya instalados y el Chrome del sistema.

**Cómo verlo:** `npm run lab` → `http://localhost:4400/lab/f1/<prototipo>/`.
**Cómo reproducir las cifras:**
- `node lab/f1/tools/build.mjs` (build y pesos).
- `node lab/f1/tools/measure-sculpture.mjs`, `measure-motion.mjs`, `measure-sequence.mjs`, `check.mjs` y `font-delay.mjs`.
- `node lab/f1/tools/shots.mjs` y `sheets.mjs` (capturas y hojas de comparación).

**Entorno de medición (limitación general):**
- MacBook con GPU Intel Iris Pro (ANGLE / OpenGL 4.1), Chrome 150 headless con GPU real y Node 22.16.
- «Móvil» = emulación: 390×844, DPR 3, táctil y CPU ×4. La GPU no se puede limitar. **No hay pruebas en dispositivos reales, ni en Safari ni en Firefox:** las versiones de WebKit y Firefox en caché no coinciden con Playwright 1.64, y descargarlas sería instalar.
- Los pesos son de esbuild 0.27.7 (minify, ESM, gzip -9), en KiB. El build real de Astro/Vite puede variar unos cientos de bytes.

---

## F1.1 · Hero e Instrument Sans

**Ruta:** `/lab/f1/hero/`
- `?v=a|b|c|d`: jerarquía tipográfica.
- `?m=fit`: variante móvil con la escultura reducida.
- `?cta=b`: orden alternativo de los CTA.
- `?r=three|webgl2&force=1`: escultura viva.

**Composición:** la del doc 22 §10.1, con la retícula de §7.2 (12/8/4 columnas, sin scroll horizontal). El copy es el de doc 12 y doc 21. El H1 está en las columnas 1–9, la escultura en las 7–12 por debajo, el subtítulo en las 1–5, los CTA en las 6–8 y las 9–12 quedan vacías.

**Jerarquías probadas** (Geist Mono 400 en etiquetas y datos en todas):

| Var. | H1 | Subtítulo | Nav | CTA | H1 a 1440 / 768 / 390 |
|---|---|---|---|---|---|
| A | Bold 700 · wdth 75 | Regular 400 | Medium 500 | Medium 500 | 129 / 93 / 82 px (medido) |
| B | Semibold 600 · wdth 80 | Regular 400 | Medium 500 | Semibold 600 | 124 / 89 / 78 px |
| C | Bold 700 · wdth 100 | Regular 400 | Semibold 600 | Semibold 600 | 94 / 67 / 59 px |
| D | Medium 500 · wdth 85 | Regular 400 | Medium 500 | Medium 500 | 118 / 85 / 74 px |

**Hallazgo medido:**
- «Construimos sistemas.» mide 7.40 veces el tamaño de fuente en 700/75, 10.18 veces en 700/100 y 8.09 veces en 500/85.
- Para mantener las dos líneas del doc 21, el H1 se dimensiona con `100cqi / k` (container query, sin JS).
- **El techo de 200 px de doc 22 §6.4 no es alcanzable** con las dos líneas en las columnas 1–9: a 1440 el máximo real es de unos 129 px en A.
- El ancho manda: C (wdth 100) cae a 94 px y pierde la tensión de escala.

**H1 desde el primer frame (verificado):**
- Opacidad 1, sin animación ni `clip-path`.
- Visible sin JS: `shots/hero/va-sin-js-1440.png`.
- Con la fuente retrasada 1.5 s (`hero/font-delay.json`): estado `loading`, H1 visible con la fuente de respaldo y **mismo alto antes y después del swap** (238 px a 1440, 226 px a 390).
- El CLS total es de 0.036 a 1440 y de 0.0013 a 390. Lo producen el subtítulo y los CTA al cambiar de ancho, no el H1. El `size-adjust` del fallback se calibra en F3.

**Hallazgos que requieren decisión:**
1. **Conflicto interno del doc 22 a 390 px.**
   - §10.1 pide la escultura a 1:1 en 4 columnas, y §17 pide los CTA visibles sin scroll a 390×844. Las dos cosas no caben a la vez: con la escultura a 1:1, los CTA quedan bajo el pliegue (`va-390`).
   - `?m=fit` (escultura al 58 %) cumple §17 (`va-mfit-390`).
2. **El elemento LCP es el póster, no el H1**, en 1440, 768 y 390 con la composición del doc 22.
   - El póster AVIF de 6 KB ocupa más área (419 000 / 275 000 / 128 000 px²) y se pinta a unos 120 ms en local.
   - Con `?m=fit` a 390, el LCP sí es el H1.
   - Choca con doc 22 §21, criterio 1 («el elemento LCP es el h1»).
   - Opciones: aceptar el póster como LCP (es ligero y está siempre en el HTML), reducir su área o redefinir el criterio.
3. **Orden de los CTA.**
   - Doc 12 (ratificado por doc 21) dice que «Ver cómo funciona» es el CTA lime primario.
   - Doc 22 §10.1 se puede leer como si el lime fuera el otro CTA.
   - Implementé doc 12 por defecto y la otra lectura en `?cta=b`.

**Recomendación:**
- **A (700/75)** para el H1, con subtítulo a 400, nav y CTA a 500, y etiquetas en Geist Mono 400. Es la que más contraste de escala y peso consigue dentro de Instrument Sans.
- B es la alternativa si A resulta demasiado densa.
- C y D pierden fuerza: C por tamaño, D por contraste de peso.
- Es una lectura visual: la decisión es tuya, con las hojas delante.

**Evidencia:**
- `shots/_sheets/hero-jerarquias.png`: A–D en 1440, 768 y 390.
- `shots/_sheets/hero-movil-1-1-vs-fit.png`.
- `shots/hero/*`.

**Placeholders visibles ⏳:**
- La etiqueta «Estudio de infraestructura digital · León, Gto.».
- «Ver sistemas» (doc 21 §15).
- «Auditoría» en el nav (texto de producción).

---

## F1.2 · Escultura del isotipo: A (three.js) frente a B (WebGL2 puro)

**Ruta:** `/lab/f1/sculpture/`
- `?r=three|webgl2|poster`.
- `&view=front&flat=1`: vista frontal de fidelidad.
- `&bevel=0`, `&color=split|ink`.
- `&perf=1`: render continuo para medir.

**Condiciones equivalentes:**
- A y B comparten `sculpture/src/common.js`: la **misma geometría**, la misma cámara, la misma interacción y el mismo ciclo de vida.
- **Geometría:** extrusión de los tres paths oficiales de `lab/brand/isotipo.svg`. Son 6240 triángulos con bisel o 1560 sin él.
- **Cámara:** fija, ortográfica y axonométrica (26° / 14°), sin órbita. Las barras **solo se trasladan sobre su eje de 45°**: en el despiece de scroll y hasta 12 px por proximidad del cursor. Sin Z.
- **Solo cambia el render:**
  - A: `MeshPhysicalMaterial` con entorno `RoomEnvironment` y PMREM.
  - B: Lambert + GGX y un ambiente hemisférico.
- **Exposición:** se calibró en las dos para que la cara frontal reproduzca el violet de marca (`#6B6AF4`). Medido: A `#6B6AE5`, B `#6B6AEB`.

| Criterio | A · three.js | B · WebGL2 | Fuente |
|---|---|---|---|
| **Peso gzip del chunk final completo** (three + escena + materiales + geometría + shaders + arnés) | **137.15 KiB** (three 535.6 KiB min + 8.1 KiB propios) | **4.99 KiB** | `sizes.json` |
| Fidelidad: vista frontal frente al SVG oficial (567×739 px) | IoU **0.9935** (diferencia solo en los bordes antialias) | IoU **0.9935** | `sculpture/results.json`, `shots/_sheets/escultura-fidelidad.png` |
| Importar + init hasta el primer frame (escritorio, DPR 2) | 20 + **224 ms**, con una tarea larga de **184 ms** (PMREM + compilación) | 3.4 + **36.5 ms**, sin tarea larga propia | idem |
| Ídem en móvil emulado (CPU ×4) | 37 + **353 ms**, tarea larga de **322 ms** | 5.2 + **61 ms** | idem |
| GPU por frame, media / p95 (escritorio, DPR 2) | **1.37 / 1.39 ms** | **0.52 / 0.58 ms** | `EXT_disjoint_timer_query_webgl2` |
| CPU de render por frame (escritorio · móvil) | 0.28 · 0.86 ms | 0.09 · 0.19 ms | idem |
| Fluidez durante 5 s de cursor + scroll | 58.4 fps, p95 16.7 ms | 59.7 fps, p95 16.7 ms | idem |
| Frames en reposo (2 s sin entrada) | **0** | **0** | render bajo demanda |
| Póster (AVIF, mismo encuadre) | 6.08 KiB | 5.74 KiB | `poster-*.avif` |
| Calidad visual | Bisel mejor modelado por los reflejos del entorno; laterales más oscuros y con más volumen | Muy cercana; laterales algo más planos | `shots/_sheets/escultura-detalle-a-vs-b.png` |
| Mantenimiento | 60 líneas propias más una dependencia grande que publica cada 6–10 semanas (hay que fijar versión); API conocida | 84 líneas propias de shader y buffers (más las 193 del núcleo común, que A también usa); sin dependencias; hay que mantener la iluminación a mano | código |

**Fallbacks (verificados):**
- Con reduced-motion se queda el póster: `shots/sculpture/reduced-motion-1440.png`.
- También hay póster con Save-Data, sin WebGL2 y con nivel de dispositivo bajo (`deviceMemory` o núcleos < 4), si se pierde el contexto o si falla el import.
- El póster está en el HTML desde el primer frame: no hay loader.
- `requestIdleCallback` tiene fallback a `setTimeout`.
- El canvas se pausa fuera del viewport y con la pestaña oculta, y se libera con `dispose()` al salir.

**Lectura de la evidencia (sin declarar ganador):**
- B cumple el presupuesto sin excepción: es **27 veces más ligero**, **6 veces más rápido** en arrancar, no bloquea el hilo principal y gasta 2.6 veces menos GPU, con la misma fidelidad.
- A tiene una ventaja visual real pero pequeña: los reflejos del entorno en el bisel. Cabe bajo el techo de 150 KB con 12.85 KiB de margen.
- El coste de A que más preocupa no son los bytes, sino la **tarea larga de 184–322 ms** al inicializar. Si el usuario interactúa justo entonces, puede afectar al INP.
- Según la regla del doc 22 §11.5 («si B consigue una calidad equivalente con un coste sustancialmente menor, se prefiere B»), la pregunta para ti es solo visual: **¿la diferencia de material justifica 132 KiB y una tarea larga de 0.2–0.3 s?**
- Si no la justifica, recomiendo B. **[HIP]** Añadir a B un término de reflejo de entorno más rico probablemente cerraría la diferencia, con un coste de 1–2 KB estimados. No lo he medido.

**Limitaciones:**
- GPU antigua y una sola máquina.
- El móvil es emulado y su GPU no está limitada.
- El despiece y la respuesta al cursor se ven en `three-despiece`, `webgl2-despiece` y `*-cursor`. Las capturas no transmiten el movimiento.

**Evidencia:**
- `shots/_sheets/escultura-a-vs-b.png`: vivo A / B / póster, despiece, cursor, reduced-motion, 390 y 768.
- `shots/_sheets/escultura-detalle-a-vs-b.png`.
- `shots/_sheets/escultura-fidelidad.png`.

---

## F1.3 · Cursor y motion

**Ruta:** `/lab/f1/motion/`
- `?impl=motion|vanilla`.
- `?wm=y|opacity`: hover del wordmark.

**Qué hay:**
- **Cursor acompañante:** barra de 4×14 px a 45°. Nunca oculta el cursor nativo. Muestra una etiqueta Geist Mono a partir de `data-cursor` («abrir», «SIS-01 · operativo»), desaparece sobre el texto y cambia de color con la superficie.
- **Imanes:** como máximo 6 px en los CTA.
- **Estados:**
  - Hover con un borde interior ink, sin colores nuevos.
  - Press con `scale(.97)` en 120 ms.
  - El foco reproduce el hover.
- **Wordmark:**
  - En el eje vertical de la retícula, las letras v-e-r-k suben 1.1 px con un stagger de 30 ms.
  - O bien solo opacidad.
- **El chunk de puntero se carga con `import()`** al primer `pointermove` o en idle, nunca en el entry (doc 21 §19).

**Motion frente a vanilla** (mismo recorrido de puntero, misma rigidez y amortiguación; `motion/results.json`):

| | Motion (`motion/mini` + `spring`) | Vanilla (spring propio, un rAF que se detiene) |
|---|---|---|
| Chunk gzip | 5.66 KiB | **1.20 KiB** |
| Retraso del cursor, media / p95 | **175 / 275 px** | **42 / 77 px** |
| Script durante el recorrido | 92 ms | 44 ms |
| Retrocesos o saltos | 0 | 0 |
| rAF en reposo | 0 | 0 |

**Por qué Motion se queda atrás aquí:**
- Cada `pointermove` reinicia el spring de WAAPI desde la posición actual con velocidad cero, así que el cursor «persigue» al puntero.
- Para un seguimiento continuo haría falta el `animate` completo de Motion, que pesa 24.80 KiB (doc 22 §15.1.1).
- Para los imanes y el press, la diferencia no se percibe.

**reduced-motion y táctil (verificado):** con `prefers-reduced-motion`, a 768 y a 390 táctil, el cursor no se crea y todo queda en su estado final. Ver `shots/motion/reduced-motion-1440.png` y `tactil-*.png`.

**Respuesta de la escultura al usuario:** está en F1.2. La luz principal sigue al cursor, la barra cercana se traslada por su eje y en táctil responde al tap.

**Recomendación (contradice doc 22 T1, decisión tuya):**
- Usar un **spring vanilla** para el cursor y los imanes: sigue mejor y pesa una quinta parte.
- Motion solo entraría si aparece una necesidad que el spring propio no cubra.
- Para el wordmark, recomiendo el eje vertical. La opción de opacidad queda como alternativa.

**Evidencia:** `shots/_sheets/motion-estados.png`.

---

## F1.4 · Secuencia cromática A

**Ruta:** `/lab/f1/sequence/`, con `?sweep=clip|transform|cut`.

**Secuencia (paleta aprobada, ningún color nuevo):** Hero cream → Servicios violet → Método cream-warm → Sistemas ink → Contacto lime → Footer ink. El copy es el de producción.

**Transiciones:**
1. **Hero → Servicios:** barrido a 45° en la diagonal ↗ de la marca, ligado al scroll (`animation-timeline: view()` bajo `@supports`), en dos implementaciones: `clip-path` y una capa con `transform`. Sin soporte o con reduced-motion: corte duro.
2. **Servicios → Método:** corte con hairline.
3. **Método → Sistemas:** telón `sticky`. Solo se activa con ≥ 1024 × 760 px, porque Método tiene que caber en el viewport.
4. **Sistemas → Contacto:** el isotipo oficial cruza la frontera, con cada barra trasladándose por su eje en stagger. El texto de Contacto queda siempre por encima.
5. **Contacto → Footer:** corte.

El nav cambia de variante según la superficie con un único `IntersectionObserver`: ink sobre claros y violet, cream sobre ink y CTA cream sobre lime.

**Coste real** (traza de Chrome, mismo scroll de 6 s; `sequence/results.json`):

| | Paint (eventos · ms) escritorio | Paint (eventos · ms) móvil CPU ×4 | Frames > 33 ms |
|---|---|---|---|
| Corte duro | 55 · 8.6 | 52 · 25.8 | 0 |
| **transform** | **54 · 7.9** | **52 · 20.8** | 0 |
| clip-path | 126 · 18.3 | 200 · 73.5 | 0 |

**Lectura:**
- `clip-path` sobre una superficie a sangre **no es gratis**: repinta en cada frame del barrido, con 2.3 veces más eventos en escritorio y unas 3.5 veces más en móvil.
- La capa con `transform` cuesta lo mismo que el corte duro.
- En esta máquina ninguna variante pierde frames.
- La métrica de área pintada de la traza salió incoherente en escritorio y no se usa.

**Recomendación:** barrido con `transform`. `clip-path` solo en superficies pequeñas.

**Limitaciones:**
- `animation-timeline` solo se verificó en Chrome 150 (`sequence/engines.json`). **Falta verificar en Safari y Firefox reales.**
- El fallback (estado final sin barrido) está garantizado por la estructura del CSS, que va fuera de `@supports`, pero no se ha probado en esos motores.

**Evidencia:**
- `shots/_sheets/secuencia-completa.png`: 1440, 768, 390 y reduced-motion.
- `shots/_sheets/secuencia-barridos.png`: barridos a medias, barras cruzando y las tres variantes del nav.

---

## F1.5 · Sistemas

**Ruta:** `/lab/f1/systems/`. HTML estático generado desde `systems/data.mjs` con `systems/render.mjs`.

**Contenido:** los 10 sistemas, de SIS-01 a SIS-10, en el orden del doc 22 §9.4.1, con **Los Fibos como SIS-08**. Las fuentes:
- Estados y stack de `docs/project-content/`.
- Capas de doc 16 Part 5.
- Glosas y textos en español del sitio en producción.
- Los Fibos, del resumen técnico (doc 22 §9.4.3).

No se inventó nada.

**Composición:**
- La espina (ID, estado, capacidad) va en las columnas 1–2, el índice (nombre display, glosa y ficha `<details>` nativa) en las 3–7 y el panel en las 8–12.
- El panel lleva la preview (logo real dentro del path oficial `bar-1` como máscara) y el **diagrama SVG generado desde las capas reales**: escalera diagonal en escritorio, vertical en móvil.
- El panel es `sticky` dentro de cada sistema: cambia al hacer scroll **sin JS**.
- Con JS (y sin reduced-motion), el diagrama se reconstruye capa a capa: stagger de 50 ms, 16 px, ease-out-expo.

**Estados:**
- La etiqueta textual va siempre en cream, con un indicador gráfico: barra lime para Operativo, violet para En Evolución, contorno para Investigación y contorno discontinuo para Desarrollo Activo.
- Violet nunca se usa como texto.
- Cada barra lleva la lista de capas como alternativa textual.

**Niveles de aprobación respetados (⏳ en pantalla):**
- El estado «Operativo» de Los Fibos aparece con «⏳ por confirmar».
- Su título, descripción, capacidad, glosa y diagrama están marcados [REC] ⏳.
- DocLink va **sin enlace** («URL pública pendiente»).
- La URL de Los Fibos aparece «a verificar».
- UX Analyzer va sin logo, como pausa conceptual (doc 16).

**Limitación:** las previews usan los PNG existentes sin optimizar. En F3 irían por `astro:assets`.

**Evidencia:**
- `shots/_sheets/sistemas.png`: cabecera, SIS-01, SIS-04, SIS-08 cerrado y abierto, SIS-10.
- `shots/_sheets/sistemas-responsive.png`: 768 y 390 completas, y SIS-08 sin JS.

---

## Comprobaciones transversales (`check.json`)

- **axe WCAG 2.2 AA: 0 violaciones** en los 5 prototipos (a 1024; se excluyen las notas de laboratorio).
- **Scroll horizontal: 0 px** a 390 y 1024 en los 5. En las 63 capturas de evidencia (70 imágenes con las pruebas de fidelidad, de fuente y de motor) no hubo errores de página ni scroll horizontal.
- Áreas táctiles de 44 px o más en el nav, los CTA y los `summary`.

## Decisiones que requieren tu aprobación

1. Jerarquía tipográfica (recomiendo A).
2. Conflicto entre doc 22 §10.1 y §17 en móvil (recomiendo `m=fit`).
3. Criterio del LCP: póster o H1 (§21, criterio 1).
4. Orden de los CTA: doc 12 o la lectura alternativa de doc 22 §10.1.
5. **Escultura: A (three.js) o B (WebGL2).** Es una decisión visual con los costes de la tabla de F1.2.
6. Cursor e imanes con spring vanilla en lugar de Motion (cambia la recomendación T1 del doc 22).
7. Hover del wordmark: eje vertical u opacidad.
8. Barrido con `transform` en lugar de `clip-path`.
9. Telón `sticky` solo en escritorio alto, o retirarlo.
10. Siguen pendientes:
    - Estado, título, descripción, capacidad, glosa y diagrama de Los Fibos.
    - Las URL de DocLink y Los Fibos.
    - El copy de Contacto y la etiqueta del hero.
11. Verificación en Safari y Firefox reales y en un móvil físico. Necesita tu entorno, porque aquí no se pudo sin instalar.

**Nota sobre la documentación:** has elegido Instrument Sans (F1). Doc 21 §6 y doc 22 (P1) todavía la marcan como candidata ⏳. Hay que actualizar esos documentos cuando lo autorices; este encargo no los toca.
