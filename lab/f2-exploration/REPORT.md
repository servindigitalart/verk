# F2 · Exploración de dirección visual (laboratorio)

Fecha: 2026-11-04. Todo vive en `lab/f2-exploration/`. No se tocó `lab/f1/`, `src/`, `public/`, `package.json`, los lockfiles ni los docs 21–22. No hubo staging, commits ni deploy.

**Cómo verlo** (`npm run lab`):
- `http://localhost:4400/lab/f2-exploration/hero/?v=a&d=1`: hero en NHG. `v=a|b|c|d` es la jerarquía; `d=0|1|2|3` es el campo.
- `…/field/?d=1|2|3`: cada dirección aislada. `&layers=field|mark` separa las capas.
- `…/page/?debug=1`: página completa para recorrer el header. Parámetros: `h=geo|io-mid|io-band`, `fx=fade|wipe`, `t=cut|reveal`, `short=1`.

**Evidencia:**
- Capturas: `shots/` (76 PNG).
- Hojas comparativas: `shots/_sheets/`.
- Mediciones: `field/results.json`, `page/header-results.json`, `check.json`, `sizes.json`.
- Scripts para repetirlo todo: `tools/` (`build`, `shots`, `sheets`, `check`, `measure-field`, `measure-header`, `measure-type`).

---

## 1. Tipografía: Neue Haas Grotesk

**Hechos verificados** (metadatos leídos de los archivos con fontTools):
- **Instalados en `~/Library/Fonts`** (Linotype, v1.01, 2011–2012):
  - Display Pro: **15 Ultra Thin, 25 Thin y 55 Roman**.
  - Text Pro: **55 Roman, 65 Medium y 75 Bold** (OTF y TTF).
  - La carpeta `~/Downloads/Neue Haas Grotesk` está vacía.
- **No están instalados:** Display 65, 75 y 95, ni ninguna itálica. Pediste ver Display 65, 75 y 95; no es posible con lo que hay en este equipo. Los pesos fuertes usan el corte **Text**, que está dibujado para tamaño de texto: a 120 px su espaciado es algo más abierto y sus detalles menos finos que los del corte Display.
- **Licencia:**
  - Los archivos llevan `fsType = 0x0004`: solo permiten incrustación para vista previa e impresión.
  - El copyright prohíbe «reproduced, modified… without the express written approval of Linotype».
  - Es una **licencia de escritorio**. No cubre `@font-face` ni la conversión a woff2. Monotype exige una licencia web aparte, que se limita por dominio y por páginas vistas.
- **Implementación en el lab:** `@font-face { src: local(...) }` usando el nombre PostScript (`shared/base.css`).
  - No se copia, convierte ni sirve ningún archivo.
  - En otro equipo no hay NHG, y la página lo avisa en pantalla (`shared/fonts.js`). Nunca se presenta el respaldo como si fuera NHG.
  - Las 6 caras cargaron: `loaded` en Chrome.
- **Español:** á é í ó ú, ñ, ¿ y ¡ están presentes. **Faltan → y ←** en todos los cortes (igual que en Instrument Sans).

**Jerarquías** (`hero/?v=…`; hoja `shots/_sheets/hero-jerarquias-1440.png`):

| | H1 | Tamaño del H1 a 1440 / 768 / 390 |
|---|---|---|
| **A** | Text 75 Bold, −0.045em | 127 / 68 / 60 px |
| **B** | Text 65 Medium, −0.04em | 129 / 69 / 61 px |
| **C** | Display 55 Roman, −0.035em | 146 / 79 / 68 px |
| **D** | Línea 1 en Text 75 Bold + «No sitios.» en Display 25 Thin (contraste editorial) | 127 / 68 / 60 px |

- El H1 se ajusta solo con CSS: `font-size = ancho de contenedor / k`, con `k` medido en el navegador (`hero/type-k.json`). Sin JS y sin salto de layout.
- En los cuatro casos, el subtítulo usa Text 55 y el nav y los CTA usan Text 65. Geist Mono sigue en las etiquetas.

**Antes de producción hace falta:**
1. Una **licencia web** de Neue Haas Grotesk (Monotype) para el dominio.
2. Los **archivos web** que entrega esa licencia.
3. Si se quiere un H1 en Display Bold o Black, incluir **Display 65, 75 y 95** en esa licencia. Hoy no los tenemos ni en escritorio.

**Presupuesto:** el doc 21 fija 120 KB de fuentes. Los OTF de escritorio pesan entre 160 y 189 KB cada uno, pero eso no indica cuánto pesarán los woff2 subset de la licencia web. Medirlo es trabajo pendiente.

## 2. Escultura: tres direcciones de campo generativo

**Separación de capas** (en las tres):
1. **Marca oficial.** Es el SVG de `lab/brand/isotipo.svg`, intacto y por encima de todo. No rota, no se deforma y no se redibuja.
2. **Campo experimental.** Es un canvas WebGL2. El shader **no dibuja la marca**. Solo lee un campo de distancias (SDF) que se calcula rasterizando con `Path2D` esos mismos paths oficiales (transformada de distancia exacta, 11–14 ms).
- La prueba está en `?layers=field`: el campo reacciona a un contorno que él mismo no pinta (hoja `campo-tres-direcciones.png`, fila 3).

| | 1 · Isolíneas | 2 · Corriente | 3 · Trama |
|---|---|---|---|
| Superficie | Cream | Ink | Violet |
| Idea | La marca como fuente de un campo de potencial. Isolíneas grabadas: precisas junto a la marca y orgánicas lejos de ella (precisión ↔ oficio) | Infraestructura como flujo. Micro-barras redondeadas a 45° que corren paralelas al eje; la corriente se abre y acelera alrededor de la marca | Impresión. Semitono a 45°, el ángulo clásico de la tinta negra, que coincide con el eje de la marca. La marca proyecta una sombra larga por su eje |
| Profundidad | Relieve: el grosor del trazo sigue la pendiente iluminada a 45° | Tres planos de partículas (paralaje sin Z) | Sombra calculada sobre el SDF (híbrido 2D/3D) |
| Cursor | Masa que curva las líneas | Desvía y arrastra según la velocidad | Lupa de imprentero |
| Scroll | Las líneas se propagan hacia fuera | La corriente acelera | La sombra se alarga |
| Técnica | Fragment shader, fbm con domain warping, AA con `fwidth` | Vertex shader sin estado, 22 000 partículas (9 000 en móvil) | Fragment shader, sombra con marcha de 32 pasos |

**Por qué no Three.js:** las tres son un *fullscreen pass* o un `gl.POINTS` sin escena. Three.js no aporta nada aquí y en F1 costó 137 KiB gzip. El chunk común de F2 pesa **6.43 KiB gzip** con las tres direcciones (`sizes.json`).

**Rendimiento** (`field/results.json`; GPU: **AMD Radeon R9 M370X**, Mac de 2015; el GPU se calentó antes de medir):

| | Primer frame | fps | GPU por frame (media / p95) | CPU por frame | Escala final |
|---|---|---|---|---|---|
| Escritorio 1440, DPR 2 · D1 | 58 ms | 58.3 | **13.4 / 20.3 ms** | 0.06 ms | 0.8 (adaptativa) |
| Escritorio 1440, DPR 2 · D2 | 50 ms | 59.7 | **0.9 / 1.6 ms** | 0.07 ms | 1 |
| Escritorio 1440, DPR 2 · D3 | 62 ms | 58.2 | **13.8 / 21.4 ms** | 0.06 ms | 0.8 (adaptativa) |
| Móvil 390 emulado (DPR 1.5, CPU ×4) · D1 / D2 / D3 | 119 / 109 / 113 ms | 60 | 4.2 / 0.3 / 4.4 ms | 0.2–0.3 ms | 1 |

- **Fuera de pantalla y en pausa:** 0 frames en 1.5 s, para las tres direcciones (no hay rAF permanente).
- **Reduced-motion:** un frame estático, sin respuesta al cursor ni al scroll.
- **Save-Data o sin WebGL2:** solo la marca.
- **Pausa:** botón visible, para cumplir WCAG 2.2.2.

**Limitaciones medidas:**
- **D1 y D3 cuestan 13–14 ms de GPU a DPR 2 en esta GPU.** La resolución adaptativa los bajó a 0.8 sin perder fps. Antes de producción convendría fijar un tope de DPR 1.5 para estas dos direcciones.
- La cifra de **«móvil» es el GPU de este Mac con la CPU limitada**, no un teléfono. Falta medir en un Android de gama media y en un iPhone.
- **Primer contexto WebGL de un Chrome recién lanzado:** ~600–730 ms con cualquier shader. Es el arranque del GPU en Chrome headless, no un coste de la dirección. Con el proceso caliente, el primer frame llega en 50–60 ms.
- **La compilación ya no bloquea el hilo principal** (`KHR_parallel_shader_compile`). Antes eran ~590 ms de tarea larga.
- Quedan **tareas largas de 50–85 ms en escritorio** y de 90–190 ms con CPU ×4. Vienen de la inicialización (SDF y primer draw). En producción habría que cargar el campo después del LCP.
- **Solo Chrome.** Safari y Firefox no se probaron: en esta máquina hace falta instalar navegadores de Playwright.

## 3. Transiciones entre secciones

Lenguaje único (`page/`):
- Borde horizontal limpio.
- Sin degradados ni efectos de frontera.
- El mismo padding vertical y el mismo orden (etiqueta mono → título → contenido) en todas las secciones.

Se retiraron los telones sticky, los barridos y las barras cruzando.

| | `?t=cut`: corte limpio | `?t=reveal`: discreta |
|---|---|---|
| Frontera | Corte duro | Corte duro (igual) |
| Movimiento | Ninguno | Un único gesto para todas las secciones: el contenido entra una vez, opacidad + 20 px, 640 ms ease-out-expo, escalonado 50 ms |
| Sin JS / reduced-motion | Igual | Contenido visible desde el inicio: el estado oculto solo existe con `.js` y sin reduced-motion |
| Coste | 0 | 1 IntersectionObserver de un solo disparo; solo se anima `opacity` y `translate` |

Captura a medias: `shots/page/reveal-a-medias-1440.png`. Página completa: `completa-corte-{1440,768,390}.png`.

## 4. Header adaptativo

La estructura aprobada se conserva:
- Píldora flotante centrada, wordmark SVG, links «Servicios · Método · Sistemas · Contacto» y CTA.
- En móvil, toggle y overlay (con `inert` en el resto, Escape y devolución del foco), y ocultación al bajar.
- Las variantes son las del doc 22 §13.1.
- Ahora el **estado activo funciona**: `aria-current` más una barra de 2 px a 45°.

**Diagnóstico de por qué falló IntersectionObserver.** Mismo recorrido para las cuatro arquitecturas; cada frame se compara contra la superficie real bajo la píldora, leída con `elementsFromPoint`. Los datos están en `page/header-results.json`. Recorridos: continuo, rápido, saltos, rueda, una sección de 40 px, cambio de alto del viewport y carga en `#sistemas`.

| Arquitectura | Frames mal pintados (escritorio) | Peor racha (escritorio / móvil CPU ×4) |
|---|---|---|
| `io-mid`: **producción** (`src/scripts/nav-theme.ts`) | 702 / 1357 | **2950 / 1217 ms** |
| `io-mid` sin la retención de 5.8 s | 433 / 1371 | 1017 / 850 ms |
| `io-band`: **F1** | 265 / 1368 | 1033 / 650 ms |
| **`geo · fade`** (propuesta) | 193 / 1364 (todos son la transición de 140 ms, diseñada) | 167 / 133 ms |
| **`geo · wipe`** (propuesta) | **5 / 1363** | **50 / 17 ms** |

**Causas, con evidencia:**
1. **Producción: retención de 5.8 s.** Al cargar en `#sistemas`, el header tuvo la variante equivocada el 100 % del tiempo medido (72/72 frames).
2. **Producción: la sonda está a media pantalla, no bajo la píldora.** En cada frontera el header cambia cuando el borde llega a la mitad del viewport, no cuando pasa por debajo del header. Sin retención siguen siendo 245 frames con la variante lógica equivocada. Además cambia de variante más veces de las que cambia la superficie (7 cambios de más en escritorio): eso es el parpadeo.
3. **IntersectionObserver es asíncrono.** Su callback llega en el frame siguiente. La traza (`tools/trace-io.mjs`) muestra la notificación entre 1 y 15 ms después de cada salto. En F1 eso supone exactamente **un frame tarde por cambio** (14 cambios, 14 frames), al que se suma una transición de 200 ms. Con saltos seguidos (cada 140 ms), el color no termina de llegar nunca: racha de 1 s.

**Arquitectura propuesta `geo`** (`shared/header.js`, 1.78 KiB gzip):
- **Qué lee:** la geometría de las secciones se mide solo cuando cambia el layout (`ResizeObserver`, `resize`, `fonts.ready`). En cada evento `scroll`, que el navegador entrega una vez por frame antes de pintar, se busca la sección bajo el centro real de la píldora.
- **Resultado:** el cambio cae **en el mismo frame**. No depende del alto del viewport y aguanta saltos de ancla, recargas en mitad de la página y la barra del navegador. Si hay un hueco sin superficie, se queda con la última.
- **Dos presentaciones** (hoja `header-cruce-fade-vs-wipe.png`):
  - **fade:** la variante cambia cuando el borde llega al centro de la píldora, con 140 ms de color (nivel de respuesta). Es suave, pero por definición llega 140 ms tarde.
  - **wipe:** el borde de la sección **atraviesa la píldora**, ligado al scroll y sin duración. Una copia decorativa (`aria-hidden`, `inert`) se recorta exactamente por el borde. Nunca llega tarde. A mitad del cruce el texto queda partido en dos colores.
- **Casos límite:**
  - Una sección más baja que la píldora (40 px) produce 3 frames imperfectos en wipe, porque wipe resuelve un solo borde dentro de la píldora a la vez.
  - El redondeo de subpíxel en un borde produce 1 frame.

**Limitaciones:**
- Con el scroll en el compositor, cualquier solución con JS puede quedarse un frame detrás si el hilo principal está bloqueado.
- Solo se probó en Chrome. Falta un iPhone real (barra dinámica, rebote elástico).

## 5. Calidad (`check.json`)
- **axe (WCAG 2.2 AA):** 0 violaciones en los 9 estados auditados (hero ×4, campo ×3, página ×2).
- **Scroll horizontal:** 0 px a 390 y a 1024 en todos.
- **LCP del hero:** el **H1** (`span.l1`, ~130 ms) incluso con el campo activo. Resuelve el problema de F1, donde el LCP era el póster. El H1 tiene opacidad 1 y ninguna animación desde el primer frame, también sin JS.
- **Límite de axe:** no ve los píxeles del canvas. La legibilidad del texto sobre el campo depende de la **zona de calma** (el campo baja al 20 % detrás de la etiqueta, el H1, el subtítulo y los CTA) y se revisó a ojo en las capturas, no con una medición de contraste.

## 6. Recomendación razonada (la decisión es tuya)

- **Tipografía: A (Text 75 Bold).** Es la que recupera la presencia que faltaba en F1. **C (Display 55)** es la más «editorial suiza» y se ve más fina a gran tamaño. **D** pone a prueba el contraste, pero vuelve a usar un corte fino, que fue tu objeción a Instrument. La licencia web condiciona cualquiera de las cuatro.
- **Campo:** la propuesta más «Verk» me parece **1 · Isolíneas**:
  - Hace visible la tesis «precisión ↔ oficio».
  - Vive sobre cream, que es lo recomendado por el doc 22 para el LCP y para diferenciarse del «WebGL sobre negro».
  - Convive mejor con un H1 grande.
  - Su coste de GPU obliga a poner un tope de DPR.

  **3 · Trama** es la más original y editorial, y la de mayor riesgo de moiré en pantallas y escalados (no lo vi en estas capturas; falta probarlo en dispositivos reales). **2 · Corriente** es la más barata (0.9 ms) y la más enérgica, pero implica un hero en ink, que el doc 22 marca como alternativa no recomendada.
- **Transiciones:** el **corte limpio** como base. La entrada uniforme (`reveal`) solo si quieres un gesto de lectura; no compite con el contenido.
- **Header:** la **arquitectura `geo`** es claramente superior en los datos.
  - **wipe** es la única opción que cumple a la vez «no llega tarde» y «no parpadea».
  - **fade** es más convencional y llega tarde 140 ms por diseño.

## 7. Decisiones que necesito
1. Jerarquía tipográfica: A, B, C o D.
2. Licencia web de NHG: ¿se compra, y con qué pesos? (Display 65, 75 y 95 hoy no existen en este equipo.)
3. Dirección del campo: 1, 2 o 3. Con D2 también decides si el hero pasa a ink.
4. Transición: corte limpio o entrada uniforme.
5. Header: `geo · wipe` o `geo · fade`.
6. Permiso para instalar los navegadores de Playwright (WebKit y Firefox) o para probar en tus dispositivos.
7. Siguen abiertos de F1: la etiqueta del hero ⏳, «Ver sistemas», el copy de Contacto y el estado de Los Fibos.

## 8. Archivos
- `shared/`: `base.css` (tokens + NHG `local()`), `fonts.js` (aviso si no hay NHG), `header.css` y `header.js` (4 arquitecturas; `dist/` minificado).
- `hero/`: plantilla, `index.html` generado y `type-k.json`.
- `field/`: `src/field.js` (runtime + 3 shaders), `src/paths.gen.js` (generado desde la marca oficial), `dist/field.js`, plantilla, `index.html` y `results.json`.
- `page/`: plantilla, `index.html` y `header-results.json`. Los Sistemas se leen de `lab/f1/systems/data.mjs` sin modificarlo.
- `tools/`, `shots/` (76 PNG), `check.json`, `sizes.json` y este informe.
