# VERK — Dirección creativa y técnica

**Documento 22 · Revisión 2 · 2026-11-03 · Estado: PROPUESTA CONSOLIDADA (pendiente de aprobación). No implementa nada.**

**Autoridad:**
- Este documento **opera dentro** de `docs/21-brand-lock-v2.md` y no lo sustituye.
- Si una propuesta de aquí contradice el doc 21, gana el doc 21 hasta que se apruebe un cambio explícito. Esos cambios se listan en §22.
- Fuentes leídas:
  - Doc 21, doc 16 (Sistemas), doc 12 (copy) y doc 10 (dirección creativa).
  - `VERK-REDESIGN-AUDIT.md` y `CLAUDE.md`.
  - `skills-lock.json`, `package.json` y `playwright.config.ts`.
  - `lab/README.md` y `lab/brand/*`.
  - `docs/project-content/*.md` (9 sistemas) y el resumen técnico de Los Fibos que entregaste el 2026-11-03 (§9.4.3).
  - Revisión 2: `astro.config.mjs`, `netlify.toml`, `.nvmrc` y los usos de `astro:page-load` en `src/`, todo en solo lectura.
- **Investigación externa del 2026-11-03:**
  - 30 sitios capturados con Playwright.
  - Licencias leídas en el `LICENSE` o en la página oficial.
  - Pesos medidos con esbuild y `gzip -9`, sin instalar nada en el repo.
  - Revisión 2: Motion re-medido con esbuild 0.27.7 desde `node_modules` (salida en el scratchpad); motores de Node consultados con `npm view`.

**Marcas usadas en el documento:**

| Marca | Significado |
|---|---|
| **[APROBADO]** | Fijado **fuera** de este documento: doc 21 ([LOCK]), `CLAUDE.md` o una instrucción explícita tuya en un encargo. Nada que nazca en este documento lleva esta marca |
| **[REC]** | Recomendación fundamentada de este documento: se adopta solo si la apruebas |
| **[HIP]** | Hipótesis que necesita prototipo o medición antes de decidir |
| **⏳** | Decisión pendiente de tu aprobación (tabla completa en §22) |
| **[RIESGO]** | Riesgo técnico o de negocio |

**Unidades:** KB = KiB (1024 bytes) gzip -9, salvo que se indique otra cosa. «Medido» significa que hay un bundle real detrás; «estimado», que no.

**Cambios de la revisión 2** (decisiones resultantes en §22):
- El H1 del hero ya no se anima: es completo y legible desde el primer frame (§10.2).
- Retícula recalculada y verificada en 390, 768, 1024, 1440 y 1920 (§7.2).
- `clip-path` y `filter` dejan de presentarse como «solo compositor»; se exige medición (§5.4).
- Violet nunca como texto pequeño sobre `#1A1A1A`; estados en cream con indicador gráfico (§5.2, §5.3, §9.4).
- Motion re-medido y desglosado, y **sacado del JS inicial** para cumplir doc 21 §19 (§12.1, §15.1).
- Ubicación de dependencias según su uso real (§15.2).
- Los Fibos integrado en Sistemas como caso completo, en la posición 8 (§9.4.3).
- La escultura 3D pasa a ser el isotipo oficial extruido (§4, §11), con los límites de doc 21 §5.
- Nueva tabla consolidada de decisiones (§22).

**Resoluciones de la auditoría incorporadas (2026-11-03):**
- Despiece solo por traslación sobre el eje de 45°, sin separación en Z.
- Cámara del hero fija, sin órbita.
- Numeración SIS-08 Los Fibos, SIS-09 Bloom Undies y SIS-10 WATERLÜ.
- El resumen técnico de Los Fibos es fuente factual válida; el estado «Operativo» queda pendiente de confirmación.
- El subtítulo de doc 12 y el CTA «Ver cómo funciona» se conservan según doc 21.
- Errata del medianil a 1024 px corregida.

---

## 1. Visión y concepto creativo

**Posición [APROBADO]:**
- Verk es un estudio de infraestructura digital.
- Copy principal: **"Construimos sistemas. No sitios."** (doc 12, con puntos).
- La fórmula de este encargo: **editorial en su lenguaje, experimental en su comportamiento, tecnológica en su ejecución.**

**Concepto rector [REC]: «Una sola dirección».**

El isotipo ya contiene la tesis: **tres piezas independientes que comparten una sola trayectoria** (doc 21 §3). Esa frase define qué es un sistema para Verk, y este documento la convierte en regla de diseño para todo el sitio.

**No es un recurso decorativo, es el criterio que articula el sistema visual:** composición, color, movimiento y lenguaje espacial se deciden con él. Cada decisión de §4–§13 tiene que poder trazarse a una fila de esta tabla; si no se puede, se revisa.

| Capa | Cómo aparece «una sola dirección» |
|---|---|
| **Composición** | La diagonal de 45° es la segunda línea compositiva después de la retícula: cortes, escalonados y máscaras siguen ese vector ↗ |
| **Tipografía** | Texto de distintas escalas (display, cuerpo y Geist Mono) que comparte líneas de retícula: piezas distintas, mismo eje |
| **Color** | Cada sección tiene **una** superficie protagonista. Juntas forman una secuencia con dirección, no una alternancia |
| **Motion** | **El isotipo y sus barras, los movimientos de elementos de marca y los desplazamientos compositivos del lenguaje visual principal** (barridos, escalonados, entradas de sección) se mueven sobre el eje de 45° o sobre los ejes de la retícula. Nada gira por girar. La regla **no** se aplica a las interacciones funcionales de interfaz: el seguimiento del cursor, las respuestas con springs, los imanes y la iluminación reactiva (§11.3, §13.2) se conservan cuando tienen una función visual clara. Las piezas del isotipo nunca abandonan su eje y la cámara sigue fija |
| **Espacio y tecnología** | La pieza 3D es el isotipo oficial con volumen: tres cuerpos que se separan como un plano de despiece trasladándose sobre su eje de 45°, sin perder su identidad (§11) |

**Qué no es [APROBADO]:**
- Una agencia de marketing.
- Un template de portfolio.
- Una landing SaaS.
- Una demo genérica de WebGL.
- Un collage de efectos.

**Cómo se comprueba [REC]:** cada elemento se explica en una frase que nombre su función (doc 11, Regla 10, se conserva). Si la frase es «porque se ve bien», se elimina.

**Registro [APROBADO]:** indie, geek, editorial, experimental y sofisticado. Se lee como un *memorándum de consultoría* diseñado por alguien con criterio propio:
- La audiencia son decisores B2B (doc 21 §2).
- El sitio vende rendimiento, así que **el sitio es la prueba**: si es lento, invalida la oferta.

---

## 2. Dirección artística

**Principios [REC]**, cada uno con su razón:

1. **Plano técnico como estética.**
   - El sitio se dibuja como un plano de obra: líneas de 1 px, cruces de registro, cotas, coordenadas y numeración en Geist Mono.
   - *Razón:* el registro geek de doc 21 §10 y el territorio *La Obra como Tensión*. El sistema se deja ver.
2. **Contraste de escala extremo.**
   - Display de 140–220 px junto a etiquetas mono de 11–12 px, sin tamaños intermedios de relleno.
   - *Razón:* jerarquía de revista. La tensión viene de la escala, no de la decoración.
3. **Superficies cromáticas totales.**
   - Violet y lime ocupan secciones completas, de borde a borde.
   - *Razón:* reglas BOLD aprobadas (doc 21 §7) y la lección de Klim y Darkroom (§3).
4. **Silencio deliberado.**
   - Celdas vacías en la retícula, columnas sin contenido y márgenes amplios.
   - *Razón:* Studio Freight y Tyler Hobbs (§3). El vacío hace legible la estructura.
5. **Datos reales como imagen.**
   - Los diagramas de arquitectura, los estados y los stacks son la imagen principal de Sistemas.
   - *Razón:* Verk no tiene fotografía propia ni capturas aprobadas, y doc 16 ya define capas reales por sistema.
6. **Un gesto memorable por sección** (doc 21 §13). El tempo cambia entre capítulos.
7. **Prohibido** (doc 21 §10, se conserva):
   - Glassmorphism, gradientes «IA», iconos 3D de stock y muros de logos.
   - Métricas inventadas.
   - **Preloaders o pantallas negras antes del contenido.**
   - Lo último lo hacen 7 de los 30 sitios revisados (Lusion, Active Theory, Resn, Locomotive…) y rompe la regla de «titular visible en el primer frame».

**Materiales [HIP]:**
- Papel (cream y warm cream), tinta (ink) y dos pigmentos planos (violet y lime).
- En 3D, materiales de taller: cerámica mate, metal pintado al polvo y laca satinada. Nunca cristal iridiscente ni chrome genérico.
- Grano de ruido opcional (doc 21 §7.6), solo si un prototipo demuestra que aporta.

---

## 3. Referencias visuales comentadas

**Cómo se verificaron:** cargadas el 2026-11-03 a 1440 px con Chrome. Las capturas están en el scratchpad de la sesión y no se versionan. No se copia ningún sitio: se extrae el principio.

### 3.1 Referencias históricas del proyecto (estado actual)

| Referencia | Qué hace hoy | Principio para VERK | Qué no copiar |
|---|---|---|---|
| [Bakken & Bæck](https://bakkenbaeck.com/) | Hero de una sola frase declarativa y capacidades en matriz 3×3 (Brand/Web/Product × Strategy/Design/Code). El caso Sierra abre con una **traza técnica en mono** ("Transcription 242ms") | **La portada de un caso técnico es un diagrama del sistema, no una captura.** Las capacidades se presentan como matriz, no como tarjetas | Su marquee de logos (Verk no tiene muro de clientes) |
| [Studio Freight](https://studiofreight.com/) | Titular serif dentro de una retícula de miniaturas con **celdas vacías**; nav y footer en mono | El vacío como parte de la retícula: se lee como archivo, no como galería | La pareja serif + mono (Verk usa grotesca + mono) |
| [Instrument](https://instrument.com/) | Wordmark condensado a todo el ancho y secciones separadas por **hairline + etiqueta mono en mayúsculas** | Un único divisor de sección, aplicado con disciplina | El ticker de premios |
| [BASIC/DEPT®](https://basicagency.com/) (redirige) | La UI real del cliente enmarcada sobre una foto a sangre y un cursor-badge «WATCH REEL» | Mostrar el producto real dentro de un marco editorial | Cursor-badge, tarjetas de caso de agencia y barra de cookies. Hoy es la más genérica de las cuatro |

### 3.2 Referencias adicionales

| # | Referencia | Categoría | Principio | Adaptación concreta en VERK | Riesgo |
|---|---|---|---|---|---|
| 1 | [Darkroom Engineering](https://darkroom.engineering/) | Estudio de diseño y tecnología (autores de Lenis) | Disciplina de un color sobre negro, el nombre del estudio como entrada de diccionario y `llms.txt` | Sistemas en ink con violet como único pigmento de señal. `/llms.txt` como gesto de «sistemas»: **pospuesto** ⏳ | Su display pixelado no encaja con Instrument Sans |
| 2 | [Locomotive](https://locomotive.ca/) | Estudio | **Índice tipográfico a todo el ancho**: nombres enormes entre hairlines | Systems Index como filas regladas: nombre en display más una columna de metadatos en Geist Mono | Intro negra con loader, prohibida en Verk |
| 3 | [Obys](https://obys.agency/) | Estudio | **Columna vertebral de tres columnas**: lista a la izquierda, media al centro, metadatos fijos a la derecha y resaltado ligado al scroll | Patrón base del Systems Index (§9.4) | Su gris de bajo contraste no pasa AA |
| 4 | [Studio Dumbar/DEPT](https://studiodumbar.com/) | Estudio (linaje suizo) | **Una pieza por pantalla** con pie de foto mínimo en la esquina. Su «50» de Utah Jazz es un objeto extruido sobre negro, recortado por el marco | La escultura 3D como *objeto*, no como «escena» (§11) | El vídeo a pantalla completa en móvil |
| 5 | [Order](https://order.design/) | Estudio | Nav en mono minúscula y tags de proyecto subrayados | Las etiquetas de Sistemas funcionan también como filtros (fase posterior) | Austeridad excesiva si falta contraste de escala |
| 6 | [Koto](https://koto.com/) | Estudio | **Reloj vivo en el header**: «12:01 UTC-6» | Línea de estado en Geist Mono («León · 12:01»). Cuesta unos 0.3 KB de JS (estimado). **Pospuesto** ⏳ | Solo con datos verdaderos; nada de «sistemas en línea» si no se mide |
| 7 | [The Pudding](https://pudding.cool/) | Publicación editorial | **Numeración de números** («#226 · OCT 2026») sobre campos de color saturado | Identificadores `SIS-01…10` en orden editorial (§9.4) en pastillas mono | Su display tipo sticker |
| 8 | [Are.na](https://www.are.na/) | Software editorial | Definición en lista con letras («Are.na is a. … b. … c.») | Subbloque del hero o del cierre: «Verk es a. … b. … c.». **Pospuesto** ⏳ | Demasiado callado como hero por sí solo |
| 9 | [Grilli Type: GT Mechanik](https://www.grillitype.com/) | Fundición suiza | **Panel de instrumento**: círculos de registro, escalas y etiquetas mono sobre un glifo gigante desvanecido | Capa esquemática en hairline violet con anotaciones de Geist Mono sobre el wordmark a escala | Decoración sin dato detrás se vuelve pastiche |
| 10 | [Dinamo](https://abcdinamo.com/) | Fundición experimental | Presencia viva («33 online»): un dato honesto en tiempo real | Fecha real del último deploy o versión del sitio en el footer ⏳ | El humor kitsch no encaja con «sofisticado» |
| 11 | [Klim](https://klim.co.nz/) | Fundición | **Campo de color a sangre** con una sola etiqueta pequeña | Las transiciones a violet o lime entran como un campo plano con una etiqueta mono | Un campo vacío puede parecer roto o sin cargar |
| 12 | [Tyler Hobbs](https://tylerxhobbs.com/) | Arte generativo | Retícula de piezas iguales con huecos deliberados sobre blanco cálido | «Campo de barras»: el módulo de barra a 45° repetido en retícula con huecos, en cream (§10.3) | No imitar su *flow field* |
| 13 | [Bret Victor](https://worrydream.com/) | Pensamiento de interacción | Índice con columna de año, título y glosa | Formato del índice de Sistemas: `SIS-01 · Sonoro: <glosa>` | Su estética ilustrada de época |
| 14 | [Linear Method](https://linear.app/method) | Editorial de producto | Overline en mono, principios numerados y diagramas de línea discontinua | Método con principios numerados y diagramas de trazo fino | El look SaaS de gradiente oscuro |
| 15 | [Teenage Engineering](https://teenage.engineering/) | Producto | El producto iluminado como **objeto de museo** | Iluminación de estudio para la escultura: una luz principal y un relleno | Fotografía de producto que Verk no tiene |
| 16 | [Nicky Case](https://ncase.me/) y Bret Victor | Explicaciones explorables | Un diagrama que el lector recorre paso a paso | Diagrama de arquitectura por pasos ligado al scroll en Sistemas | Nada |

**No verificadas:** experimentaljetset.nl (conexión rechazada), zach.li (error de certificado) y Codrops (403). Lusion, Active Theory, Igloo Inc y Resn respondieron, pero solo mostraron su loader. Se citan únicamente como contraejemplo de entrada.

**Las cuatro lecciones transferibles:**
1. Índice tipográfico reglado con columna mono de metadatos (Locomotive, Obys, Bret Victor).
2. Capa esquemática de instrumento (Grilli).
3. Traza o diagrama como portada de un caso (Bakken & Bæck).
4. Un color por sección a sangre (Klim, Darkroom).

---

## 4. Identidad visual

**Recursos oficiales [APROBADO]:**
- `lab/brand/isotipo.svg`, con paths `bar-1`, `bar-2` y `bar-3`.
- `lab/brand/wordmark.svg`, con paths `l-v`, `l-e`, `l-r` y `l-k`.
- Ambos se generaron a partir de `public/svg's/` con `flatten-potrace.py` y se verificaron por render.

**Reglas [APROBADO] (doc 21 §3–5):**
- Se usan **exclusivamente** el isotipo oficial de tres barras y el wordmark SVG oficial con sus paths.
- El isotipo no rota, no se deforma y no cambia sus proporciones. Sus barras solo se trasladan sobre el eje de 45° (`translate(d,-d)`).
- El wordmark nunca se compone ni se reconstruye como texto.
- Ninguna marca se dibuja a mano. `src/components/Isotipo.astro` (2 paralelogramos) está obsoleto.

**Uso por sección [REC]:**

| Lugar | Marca | Técnica | Por qué |
|---|---|---|---|
| Header | Wordmark (64–80 px de ancho) | Estático; hover con las letras desplazándose 1–2 px en stagger v-e-r-k | Firma constante y discreta |
| Hero | **Isotipo SVG** de 24–32 px como marca de autoría junto a la etiqueta | Ensamblaje de las 3 barras por su eje en el primer segundo | Un único gesto de entrada (doc 21 §11.4) |
| Hero | Escultura 3D: **el isotipo oficial extruido** | §11 | Extensión material de la identidad; acompaña al titular sin competir con él |
| Sistemas | Barra como **máscara** de las previews | `clipPath` con la geometría de una barra | La barra es una ventana al sistema |
| Contacto | Isotipo a gran escala, en ink sobre lime | Las barras entran por su eje ligadas al scroll | Cierre de marca |
| Footer | **Wordmark a ancho de retícula** (12 columnas) | Reveal letra a letra, una sola vez | Firma final, como el wordmark de viewport de Instrument |

**La pieza 3D y el isotipo [REC]** (sustituye la lectura de la revisión 1, que proponía usar solo el «módulo» con proporciones propias):
1. **La escultura es el isotipo oficial con profundidad.** Su geometría se extruye directamente de los paths `bar-1..3` de `lab/brand/isotipo.svg`. No se redibuja, no se reinterpreta y conserva sus proporciones. Así cumple doc 21 §11.3 («la marca real es el objeto compositivo») y la regla de no dibujar a mano.
2. **El objeto nunca rota ni se deforma.** Ninguna barra gira respecto de las otras ni del conjunto. Las tres conservan su eje de 45°, y la geometría oficial (los tres paths, sus proporciones y relaciones espaciales, la forma de cada pieza y la cara frontal del SVG) no se altera.
3. **Cámara fija [APROBADO, resolución del 2026-11-03].** No hay órbita ni ningún movimiento de cámara. La profundidad se obtiene con extrusión, iluminación, materiales, perspectiva y el movimiento permitido de las piezas.
4. **Despiece en scroll [APROBADO, resolución del 2026-11-03]:** solo por traslación de las barras sobre su eje de 45° (§11.3). No hay separación en profundidad (eje Z).
5. Siempre lleva **cotas y anotaciones** («fig. 01») en el DOM, y nunca aparece junto al wordmark como si fuera un lockup (el logotipo combinado no existe, doc 21 §4).

**Logotipo combinado:** no existe ⏳ (doc 21). Este documento no lo propone.

---

## 5. Sistema cromático

### 5.1 Paleta [APROBADO] (doc 21 §7), con dos neutros [REC]

| Token | Hex | Rol |
|---|---|---|
| `--ink` | `#0F0F0F` | Texto y estructura; superficie más oscura |
| `--cream` | `#F0EEE9` | Superficie clara (nunca `#FFF`) |
| `--violet` | `#6B6AF4` | Inteligencia, isotipo y superficie protagonista |
| `--lime` | `#BFEA00` | Acción y superficie protagonista |
| `--dark` | `#111111` | Superficie oscura de sección |
| `--dark-elevated` | `#1A1A1A` | Filas, paneles y planos dentro de una sección oscura. **[REC] ⏳:** no figura en doc 21 |
| `--cream-warm` | `#E6E1D5` | Superficie clara alternativa (plano técnico). **[REC] ⏳:** doc 21 §8 lo cita en el contraste (5.13), pero no como token |
| `--fg-2-light` | `#5C5C5C` | Texto secundario sobre claros |
| `--fg-2-dark` | `#8C8C8C` | Texto secundario sobre oscuros |

### 5.2 Contrastes nuevos

Doc 21 §8 cubre el resto. Estos se calcularon el 2026-11-03 con la fórmula WCAG 2.x:

| Texto / superficie | Ratio | Uso |
|---|---|---|
| Cream / `#1A1A1A` | 15.01 | AAA |
| `#8C8C8C` / `#1A1A1A` | 5.18 | AA, secundario sobre elevado |
| Lime / `#1A1A1A` | 12.42 | Estados y señales |
| Violet / `#1A1A1A` | 4.14 | **No alcanza AA (4.5) para texto normal.** Prohibido como texto pequeño. Solo como indicador, borde, fondo, forma o gráfico (≥ 3:1, WCAG 1.4.11) |
| Violet / `#0F0F0F` | 4.56 | AA por un margen mínimo (doc 21 §8). En Sistemas no se usa como texto por coherencia: las filas son `#1A1A1A` |
| Ink / `#E6E1D5` | 14.69 | AAA |
| `#5C5C5C` / `#E6E1D5` | 5.13 | AA |
| Violet / `#E6E1D5` | 3.22 | Solo grande o UI |
| `#404040` / violet | 2.47 | **Prohibido**: sobre violet no hay gris secundario |

### 5.3 Secuencia cromática A [REC] ⏳

Es la secuencia recomendada. Coincide con el punto de partida de doc 21 §14, con cream-warm en Método y footer ink.

```mermaid
flowchart LR
  H["01 Hero<br/>CREAM<br/>declaración"] -->|barrido diagonal 45°| S["02 Servicios<br/>VIOLET<br/>capacidad"]
  S -->|corte con hairline| M["03 Método<br/>CREAM-WARM<br/>plano técnico"]
  M -->|"telón ink (sticky)"| X["04 Sistemas<br/>INK / #1A1A1A<br/>archivo vivo"]
  X -->|barras cruzan el viewport| C["05 Contacto<br/>LIME<br/>acción"]
  C -->|corte| F["06 Footer<br/>INK<br/>firma"]
```

| Sección | Superficie | Intención narrativa | Jerarquía interna | Señal permitida |
|---|---|---|---|---|
| **Hero** | Cream | Papel y plano: la declaración se lee como un documento. Diferencia a Verk de los estudios «WebGL sobre negro» y es la superficie más barata para el LCP | Ink display; `#5C5C5C` secundario; Geist Mono para cotas | Violet en la escultura y el isotipo; lime solo en el CTA primario |
| **Servicios** | **Violet** | Primera superficie BOLD: «esto es lo que sabemos hacer». Violet = inteligencia | **Todo el texto en ink** (4.56). Jerarquía por escala, peso y mono, nunca por gris. Cream solo en display de ≥ 24 px | Lime prohibido como texto; el CTA dentro de violet es una pastilla ink |
| **Método** | Cream-warm `#E6E1D5` | Respiro y precisión: el plano técnico con su retícula visible | Ink; `#5C5C5C`; hairlines al 12–16 % de ink | Violet en las cotas (3.22, solo UI o grande) |
| **Sistemas** | Ink `#0F0F0F` con filas en `#1A1A1A` | El archivo o laboratorio: densidad de información, la sección más larga | Cream; `#8C8C8C`; Geist Mono | **Estados:** la etiqueta textual (OPERATIVO, EN EVOLUCIÓN…) va **siempre en cream**, en Geist Mono. El color vive solo en un indicador gráfico junto a ella: barra a 45° lime = Operativo; violet = En Evolución; contorno cream = Investigación; contorno cream discontinuo = Desarrollo Activo. Ningún estado depende solo del color. **Violet nunca como texto pequeño** (4.14 sobre `#1A1A1A`) |
| **Contacto** | **Lime** | Acción total: la sección entera es el botón | Solo ink; secundario `#404040` (7.40) | CTA invertido: pastilla ink con texto lime (13.68) |
| **Footer** | Ink | Firma y cierre | Cream y `#8C8C8C` | Wordmark en cream; isotipo en violet |

**Por qué este orden y no una alternancia:**
- Las superficies BOLD van en las posiciones 2 y 5: abren y cierran el argumento comercial.
- Las neutras (3 y 4) sostienen la lectura larga.
- Ninguna pareja adyacente coincide (doc 21 §7.4).

**Alternativa B (evaluada, no recomendada):** Hero en ink (oscuro) → Servicios en cream → Método en violet → Sistemas en ink → Contacto en lime → Footer en cream.
- *A favor:* escultura más dramática.
- *En contra:* se parece al patrón genérico «3D sobre negro», encarece el LCP percibido y pone dos ink casi adyacentes.

### 5.4 Transiciones entre superficies [REC]

| Transición | Técnica | Coste JS | Coste de render |
|---|---|---|---|
| Hero → Servicios | **Barrido diagonal a 45°** del violet sobre el cream, con `clip-path: polygon()` ligado al scroll mediante `animation-timeline: view()` bajo `@supports`. Sin soporte, corte duro | 0 KB | **A medir** [HIP]: `clip-path` sobre una superficie a sangre puede repintar en cada frame según el navegador |
| Servicios → Método | Corte duro con hairline y etiqueta mono (Instrument) | 0 | Nulo |
| Método → Sistemas | El telón ink sube como bloque `position: sticky` que cubre el plano | 0 KB | Bajo (scroll nativo); a confirmar en la traza |
| Sistemas → Contacto | Tres barras lime cruzan el viewport por su eje (`transform`) y la tercera «se convierte» en la superficie. Scroll-driven en CSS bajo `@supports`; sin soporte, corte duro | 0 KB | **A medir** [HIP] |
| Contacto → Footer | Corte | 0 | Nulo |

**Lo que no se garantiza:** `clip-path` y `filter` **no** se ejecutan de forma garantizada solo en el compositor. Según el navegador, la versión y el contexto (tamaño de la capa, contenido debajo, si la animación es scroll-driven o no), pueden generar trabajo de pintura en el hilo principal. La revisión 1 decía «solo compositor»; esa afirmación se retira.

**Criterios de aceptación de cada efecto [REC]:**
1. **Traza de Performance** en Chrome (MCP `chrome-devtools`): sin tareas largas ni *Paint* recurrente en cada frame durante el barrido.
2. **Paint Flashing y Layer borders** (DevTools › Rendering): el área repintada se limita a la zona que cambia.
3. **Navegadores reales:** Chrome, Safari y Firefox de escritorio, más un Android de gama media y un iPhone. No solo emulación.
4. **FPS y GPU:** sin caídas sostenidas por debajo de 60 fps en escritorio ni de 50 fps en el móvil de prueba; tiempo de GPU por frame visible en la traza.
5. **Superficie mínima:** no se aplican `clip-path` animado ni `filter` a superficies grandes si un `transform` sobre una capa equivalente consigue el mismo efecto. Si un efecto no pasa los criterios 1–4, se sustituye por un corte duro.

**[APROBADO]:** sin degradados entre superficies, y el header cambia de variante según la superficie (§13).

---

## 6. Tipografía

### 6.1 Estado [APROBADO]
- Instrument Sans es **candidata, sin aprobación final** ⏳.
- Geist Mono está fijada [LOCK] para metadatos, índices, coordenadas y datos.

### 6.2 Candidatas verificadas el 2026-11-03

Datos de la API de Fontsource y de fontTools sobre los woff2 latin.

| Familia | Licencia | Ejes | Woff2 latin (wght + wdth) | Solo wght | Español | Faltan | OpenType |
|---|---|---|---|---|---|---|---|
| **Instrument Sans** | OFL-1.1 | wght 400–700 · wdth 75–100 · ital | 57 KB | 30 KB | Completo | → ← | liga, locl, pnum, tnum |
| **Archivo** (Omnibus-Type) | OFL-1.1 | wght **100–900** · wdth **62–125** · ital | 88 KB | 35 KB | Completo | → ← ↗ | liga, locl, pnum, tnum, frac |
| **Mona Sans** (GitHub) | OFL-1.1 | wght 200–900 · wdth 75–125 · ital | 96 KB | 39 KB | Completo | → ← ↗ | liga, locl, pnum, tnum, frac |
| Bricolage Grotesque | OFL-1.1 | opsz 12–96 · wght 200–800 · wdth 75–100 | 128 KB | 40 KB | Completo | → ← ↗ | sin `liga` |

**Lectura [REC]:**
- **Instrument Sans sigue siendo la recomendación.** Es la más ligera y tiene un dibujo contemporáneo con el ancho condensado como recurso de carácter. Pero su techo de 700 y su ancho mínimo de 75 limitan el display extremo.
- **Archivo es la alternativa seria.** Su rango de 62 a 125 de ancho y de 100 a 900 de peso permite un display ultracondensado y pesado, y un cuerpo normal, con una sola familia. El coste es de unos 31 KB más.
  - Se puede recortar el rango de ejes con `fontTools.varLib.instancer` para no enviar el rango completo.
  - ⏳ Antes de recortarla, hay que verificar si su OFL declara *Reserved Font Name*. Si lo hace, la versión modificada debe renombrarse.
- Mona Sans es equivalente a Archivo, pero de identidad más reconocible (GitHub). Bricolage tiene demasiada personalidad propia y pesa más.
- Ninguna de pago. No se proponen familias sin licencia verificada.

### 6.3 Protocolo de evaluación [REC]

Se hace en `lab/type-specimen/`, que se ampliará en la fase de prototipos.

| Prueba | Configuración | Criterio de aprobación |
|---|---|---|
| Display hero | «Construimos sistemas. No sitios.» a 96, 144 y 200 px; pesos 600 y 700; anchos 75, 85 y 100; tracking −0.02 a −0.05em | Compite con la escultura sin parecer plantilla. La «s» y la «C» resisten a 200 px. El punto final se ve como gesto |
| Display de capítulo | «Sistemas», «Método» y «Hablemos» a 120–180 px en violet y lime | Ink sobre violet legible; contraforma de la «e» abierta |
| Lectura | Problema y solución reales de `sonoro.md` traducidos, de 16 a 20 px, interlineado 1.5–1.6 y medida de 60–70 caracteres | 3 párrafos sin fatiga; `hyphens: auto` correcto en español |
| Navegación | Labels de 13–14 px con 500 de peso en la píldora, en las 4 variantes de superficie | Legible a 390 px; nada por debajo de 12 px |
| Etiquetas | Geist Mono de 11–12 px en mayúsculas, tracking +0.04em, junto a Instrument a 160 px | El contraste de escala funciona sin un tercer tamaño |
| Composición | Un titular que cruza línea de columna sobre la escultura | El texto se mantiene legible sobre la escultura (contraste de §5) |
| Responsive | 390, 768, 1440 y 1920 | Sin desbordes; el display escala con `clamp()` sin quedar ilegible |
| Rendimiento | Una sola display con `preload`; fallback con `size-adjust` | CLS < 0.01 por la fuente |

**Decisión:** la familia se aprueba **viendo el prototipo del hero** con Instrument Sans y Archivo en paralelo (A/B en el mismo layout). No se cierra en este documento.

### 6.4 Escala [REC]

La escala fluida usa el **método Utopia**: se pegan tokens `clamp()` generados con [utopia.fyi](https://utopia.fyi/type/calculator/), sin dependencia.

| Rol | Mín. a 390 px | Máx. a 1440 px |
|---|---|---|
| `--step-hero` | 56 px | 200 px (`clamp` con vw) |
| `--step-chapter` | 44 px | 144 px |
| `--step-3` | 28 px | 48 px |
| `--step-1` | 19 px | 22 px |
| `--step-0` (cuerpo) | 16 px | 18 px |
| `--mono-label` | 11 px | 12 px |

Las flechas → ← ↗ se dibujan en SVG, alineadas con la diagonal de la marca. Ninguna candidata las incluye.

---

## 7. Sistema de composición y grids

### 7.1 Decisión técnica [REC]

**CSS nativo, sin librería.** La investigación (§15.1) puso a prueba la hipótesis contraria, la de una librería o utilidades de grid, y perdió:
- Las líneas con nombre expresan asimetría y sangrados mejor que las clases de span.
- Subgrid es *Baseline widely available* desde el 2026-03-15.
- Las container size queries son *widely available* desde el 2025-08-14.
- Coste en producción: **0 KB de JS**.
- Las dos carencias del CSS nativo tienen solución sin dependencia:
  1. **Overlay de retícula:** el inspector de grid de Chrome y Firefox, más una *Astro Dev Toolbar app* propia de unas 40 líneas que solo existe en `astro dev`.
  2. **Matemática fluida:** tokens de Utopia pegados.
- [dostevskii/grid-system](https://github.com/dostevskii/grid-system) se verificó:
  - Licencia MIT; creado el 2026-09-16, sin estrellas.
  - Es una **app React/Vite de exploración**, no una librería. Su export usa `position: absolute` sobre un lienzo fijo.
  - Sirve como **referencia para bocetar proporciones**, no como código.

### 7.2 Retícula raíz [REC]

Los valores salen del doc 21 §9 [APROBADO]. La revisión 2 corrige la fórmula de la revisión 1.

**Qué fallaba en la revisión 1** (`repeat(var(--cols), minmax(0, calc(1440px / var(--cols))))` con `column-gap` en toda la retícula):
1. **Rompía el máximo de 1440 px.** Cada track podía crecer hasta 1440/12 = 120 px, y a eso se sumaban 11 medianiles. A 1920 px, el contenido medía 12 × 114.7 + 11 × 32 = **1728 px**, no 1440.
2. **Duplicaba los márgenes.** `column-gap` también se aplica entre la columna de margen y la primera de contenido, así que el margen real era *margen + medianil* (96 px a 1920, no 64).
3. **Podía desbordar el viewport** en cuanto un track perdiera el mínimo `0` (por ejemplo, si se usaba `calc(1440px / 12)` como tamaño fijo) o un hijo impusiera su `min-content`, como una palabra display larga o una imagen. Ahí la suma de tracks, medianiles y márgenes supera el ancho disponible.
4. El token `--gutter: clamp(16px, 2vw, 32px)` era único y no respetaba la tabla de 16 / 20–24 / 24–32 px.

**Definición corregida [REC]:**

| Variable | Valor | Regla |
|---|---|---|
| `--max` | `1440px` | Ancho máximo del **contenido**, de la primera a la última columna (doc 21 §9) |
| `--margin` | `clamp(16px, 4vw, 64px)` | Distancia mínima entre el borde del viewport y el contenido |
| `--cols` | 4 / 8 / 12 | < 768 / 768–1023 / ≥ 1024 |
| `--gutter` | `16px` / `clamp(20px, 2.5vw, 24px)` / `clamp(24px, 2vw, 32px)` | Medianil entre columnas, por tramo |
| Track de columna | `minmax(0, var(--track-max))` | Flexible; nunca más ancho que lo que permite `--max` |
| `--track-max` | `(--max − (--cols − 1) × --gutter) / --cols` | Así 12 tracks y 11 medianiles suman exactamente `--max` |
| Track de margen | `minmax(var(--margin) − var(--gutter), 1fr)` | Se resta el medianil porque `column-gap` ya lo añade entre el margen y el contenido |

**Lógica:**
- Ancho del contenido = `min(viewport − 2 × margin, --max)`.
- Por debajo de ≈ 1565 px, los márgenes se quedan en su mínimo y las columnas se encogen.
  - El tope se alcanza cuando `0.92 × viewport = 1440` (con un margen de 4vw).
- Por encima de ≈ 1565 px, las columnas se quedan en `--track-max` y **los dos tracks `1fr` absorben el sobrante**: el contenido se centra y los márgenes crecen.
- El sangrado (`full-start` → `full-end`) siempre ocupa el ancho completo del contenedor.
- Condición de validez: `--margin ≥ --gutter` en todos los tramos, para que el track de margen nunca sea negativo. Se cumple: en el peor caso, a 390 px, ambos valen 16 px.
- Se usan los porcentajes del contenedor (la retícula ocupa el 100 % del `body`), no `100vw`, porque `vw` incluye la barra de scroll clásica y generaría scroll horizontal.

**Verificación a mano** (sin barra de scroll; t = ancho de cada columna):

| Viewport | Col. | Medianil | Margen | Contenido | t | Track de margen | Suma total |
|---|---|---|---|---|---|---|---|
| 390 | 4 | 16 | 16 (el mínimo de 16 px del clamp prevalece sobre 4vw = 15.6) | 358 | (358 − 48) / 4 = **77.5** | 0 | 2·0 + 2·16 + 358 = 390 ✓ |
| 768 | 8 | 20 (el mínimo de 20 px del clamp prevalece sobre 2.5vw = 19.2) | 30.72 | 706.56 | (706.56 − 140) / 8 = **70.82** | 10.72 | 2·10.72 + 2·20 + 706.56 = 768 ✓ |
| 1024 | 12 | 24 (`clamp(24px, 2vw, 32px)`: el mínimo de 24 px prevalece sobre 2vw = 20.48) | 40.96 | 942.08 | (942.08 − 264) / 12 = **56.51** | 16.96 | 2·16.96 + 2·24 + 942.08 = 1024 ✓ |
| 1440 | 12 | 28.8 | 57.6 | 1324.8 | (1324.8 − 316.8) / 12 = **84.00** | 28.8 | 2·28.8 + 2·28.8 + 1324.8 = 1440 ✓ |
| 1920 | 12 | 32 (el máximo de 32 px del clamp prevalece sobre 2vw = 38.4) | 64 → 240 efectivo | **1440** (tope) | (1440 − 352) / 12 = **90.67** = `--track-max` | 208 | 2·208 + 2·32 + 1440 = 1920 ✓ |

Una columna de 56 px a 1024 es estrecha para texto: por eso los módulos de lectura ocupan al menos 4 columnas y se recomponen con container queries (§7.5).

```css
/* Especificación, no implementación */
.page-grid {
  --max: 1440px;
  --margin: clamp(16px, 4vw, 64px);
  --cols: 4;
  --gutter: 16px;
  --track-max: calc((var(--max) - (var(--cols) - 1) * var(--gutter)) / var(--cols));
  --edge: max(0px, var(--margin) - var(--gutter));

  display: grid;
  column-gap: var(--gutter);
  grid-template-columns:
    [full-start] minmax(var(--edge), 1fr)
    [content-start] repeat(var(--cols), minmax(0, var(--track-max)))
    [content-end] minmax(var(--edge), 1fr) [full-end];
}
@media (min-width: 768px)  { .page-grid { --cols: 8;  --gutter: clamp(20px, 2.5vw, 24px); } }
@media (min-width: 1024px) { .page-grid { --cols: 12; --gutter: clamp(24px, 2vw, 32px); } }

.page-grid > section { grid-column: full; display: grid; grid-template-columns: subgrid; }
.page-grid > section > * { min-width: 0; } /* el min-content de un hijo no ensancha el track */
/* Los módulos internos usan @container. Cada breakpoint se prueba con scrollWidth − clientWidth === 0 */
```

- Las líneas `[col]` con nombre se pueden añadir dentro de `repeat()` si los prototipos las necesitan. La ruptura de margen usa `full-start` y `content-start`.
- Las cifras de la tabla se comprueban en F3 con el overlay de desarrollo y la prueba automática de scroll horizontal (§21, criterio 6).

- Cada sección es un **subgrid** de la raíz: todas comparten las mismas líneas de columna, que es el sistema de alineación compartido.
- Los módulos internos (fila de sistema, paso de método) son contenedores (`container-type: inline-size`) y se recomponen según *su* ancho, no según el viewport.
- **Ritmo vertical:** unidad de 4 px y ritmo de 8 px (doc 21). Espaciado de sección de `clamp(96px, 14vw, 240px)`.

### 7.3 Reglas de composición [REC]

1. **Toda pieza arranca o termina en una línea de columna.** Las excepciones se rigen por §7.4.
2. **Asimetría como principio por defecto.**
   - Particiones de partida a 12 columnas: 7+4 con desfase de 1, 5+6, 8+3 y 3+9.
   - **La simetría (6+6, centrado) no está prohibida.** Se usa cuando tiene una razón visual, funcional o narrativa deliberada, escrita en la frase de justificación de la sección. Por ejemplo: un díptico antes/después, una comparación o una pausa.
   - Lo que no vale es la simetría por comodidad de implementación.
3. **Celdas vacías intencionadas:** cada sección deja al menos una zona de columnas vacías visible, que es el silencio de §2.4.
4. **Columna mono:** en Sistemas y Método, las columnas 1–2 son una espina de metadatos en Geist Mono (índice, estado, año). Comparten la línea `col 3` en todas las secciones.
5. **Diagonal secundaria:** las composiciones escalonadas avanzan **1 columna a la derecha por cada paso de ritmo hacia abajo**, que es el vector ↗ de la marca leído al revés en el flujo de lectura.
6. **Una sola escala display por sección.** El resto, en el cuerpo o en mono.

### 7.4 Reglas de ruptura de retícula [REC]

Romper la retícula exige una frase de justificación (doc 21 §9) y **nunca genera scroll horizontal**: `overflow-x: clip` y la comprobación `scrollWidth − clientWidth === 0` a 390 y a 1024 px.

| Ruptura permitida | Ejemplo | Límite |
|---|---|---|
| Sangrado | Escultura o superficie de `full-start` a `full-end` | Solo una por sección |
| Display que cruza el margen | «No sitios.» invade el margen derecho y lo recorta el viewport | El texto completo es legible a 390 px |
| Solape | Titular sobre la escultura o el número sobre la fila | Contraste AA del texto sobre lo que queda debajo |
| Diagonal | Clip a 45° de superficies y máscaras | Ángulo exacto de 45°, nunca otro |
| Desfase de media columna | Un número de paso desplazado `calc(var(--col) / 2)` | Máximo uno por sección |

### 7.5 Comportamiento responsive [REC]

**Recomponer, no encoger** (doc 19 y doc 21 §17):
- **Las rupturas se transforman:** el sangrado horizontal pasa a sangrado vertical, y el solape lateral pasa a apilado con desfase.
- **La espina mono** pasa de columna lateral a línea superior en cada bloque.
- **El escalonado diagonal** se conserva con desfases de 1 columna sobre las 4 de móvil, o se aplana en reposo si hay menos de 4 pasos.

### 7.6 Layouts aplicados por sección [REC]

Ningún layout se repite.

```
HERO (1440, 12 col)                         MÓVIL (4 col)
|01·02·03·04·05·06·07·08·09·10·11·12|      |01·02·03·04|
[mono: etiqueta ⏳ · isotipo            ]  [mono etiqueta ]
[CONSTRUIMOS SISTEMAS.          ][ESCUL- ]  [CONSTRUIMOS  ]
[NO SITIOS. ··········→ cruza →][ TURA   ]  [SISTEMAS.    ]
[sub 1–5 ][CTA 1–3 ]   [ vacío ][fig.01  ]  [NO SITIOS.   ]
                                            [escultura 4c ]
                                            [sub · CTA    ]

SERVICIOS (violet): MATRIZ-ÍNDICE
[01 ][SITIOS WEB ··········][dos frases ][fig]
[02 ][AUTOMATIZACIONES ····][dos frases ][fig]
 …una fila por servicio; el número y el nombre en display a 2 escalas;
 la columna de figura es un mini-diagrama SVG del servicio

MÉTODO (cream-warm): ESCALERA DIAGONAL
[01 ENTENDEMOS ]
      [02 DISEÑAMOS ]
            [03 CONSTRUIMOS ]
                  [04 VERIFICAMOS ]   ← cada paso avanza 3 col; las cotas unen los pasos

SISTEMAS (ink): ESPINA DE TRES COLUMNAS (Obys/Locomotive)
[SIS-01 ▰OPERATIVO][ SONORO (display)          ][ preview sticky   ]
[SIS-02 ▰EN EVOL.][ DocLink                    ][ diagrama capas   ]
 …10 sistemas (SIS-08 = Los Fibos); estado = texto cream + indicador ▰
 lista a la izquierda; panel derecho sticky con diagrama y metadatos

CONTACTO (lime): CARTEL
[ HABLEMOS. (display que sangra al margen derecho, 12 col)              ]
[ isotipo ink a gran escala, cols 8–12 ][ CTA ink · dato de contacto ⏳ ]
```

---

## 8. Arquitectura narrativa

Toda la página es un argumento en cinco tiempos. Cada uno responde a la pregunta del decisor B2B y tiene su propio tempo:

| # | Sección | Pregunta del visitante | Respuesta | Tempo | Gesto memorable |
|---|---|---|---|---|---|
| 1 | Hero: *Declaración* | ¿Qué es esto? | «Construimos sistemas. No sitios.» | Rápido: todo listo en ≤ 1.2 s | Ensamblaje de las barras y la escultura que responde al cursor |
| 2 | Servicios: *Capacidades* | ¿Qué hacen exactamente? | 4 servicios, dos frases cada uno | Firme | Barrido violet a 45° |
| 3 | Método: *Proceso* | ¿Cómo trabajan? | 4 pasos verbales | Pausado | Las cotas se trazan entre pasos con scroll |
| 4 | Sistemas: *Evidencia* | ¿Lo han hecho de verdad? | 10 sistemas reales con arquitectura | Denso, controlado por el lector | El diagrama de capas se construye al cambiar de sistema |
| 5 | Contacto: *Cierre* | ¿Cómo empiezo? | Un CTA y un canal real ⏳ | Corte, silencio y acción | Las barras lime cruzan y se vuelven superficie |

La transición de la escultura del hero a Servicios (su vista de despiece, §11) anticipa visualmente las *capas* que luego aparecen en los diagramas de Sistemas. **Es el hilo que une hero y evidencia.**

---

## 9. Dirección de cada sección

### 9.1 Hero: Declaración

Se detalla en §10.

### 9.2 Servicios: Capacidades

**Contenido [APROBADO]:**
- Servicios: Sitios Web, Automatizaciones, Integraciones CRM y Herramientas con IA.
- Dos frases como máximo por servicio (se conserva).

**Composición [REC]: matriz-índice sobre violet, sin tarjetas.**
- Cada servicio es una **fila reglada a todo el ancho**:
  - Número en Geist Mono de 12 px, columnas 1–2.
  - Nombre en display de capítulo, columnas 2–7.
  - Dos frases, columnas 8–10.
  - Figura SVG de 1 px en ink, columnas 11–12.
- **La figura es un diagrama mínimo de la *forma* del servicio**, no un icono:
  - Sitio Web: página → caché → CDN.
  - Automatizaciones: disparador → pasos → salida.
  - CRM: formulario → lead → pipeline.
  - IA: entrada → modelo → decisión.
  - Es la lección de Bakken & Bæck: el diagrama como portada.
- **Herramientas con IA** recibe el único énfasis: su fila invierte a ink sobre violet (bloque ink con texto cream), porque violet ya significa inteligencia.

**Interacción [HIP]:**
- Al pasar el cursor o hacer foco en una fila, su figura se «ejecuta»: el trazo recorre el diagrama una vez (`stroke-dashoffset`, 600 ms con ease-out-expo).
- Las demás filas no se atenúan, para no castigar la lectura.
- En táctil, la figura se ejecuta al entrar en el viewport.

**Motion [REC]:** el barrido diagonal de entrada (§5.4) y un reveal de filas con stagger de 60 ms, CSS con `view()`.

### 9.3 Método: Proceso

**Contenido [APROBADO]:** 1. Entendemos. 2. Diseñamos. 3. Construimos. 4. Verificamos.

**Composición [REC]: escalera diagonal sobre un plano técnico cream-warm.**
- Los cuatro pasos descienden en diagonal ↘ y avanzan 3 columnas por paso. Es la diagonal de la marca hecha recorrido.
- Están unidos por **cotas** de 1 px con valores en Geist Mono: la cota describe la *salida* real del paso, no un tiempo inventado.
  - Por ejemplo: «→ alcance», «→ prototipo», «→ sistema en producción», «→ QA: Lighthouse · axe · Playwright».
  - La última es verdad para este mismo sitio (`npm run qa`).
- La retícula de 12 columnas es **visible como hairlines al 8 %**, el ornamento ocasional que permite doc 21 §10.

**Gesto [HIP]:** las cotas se dibujan ligadas al scroll entre paso y paso (`stroke-dashoffset` con `animation-timeline: view()`). El paso 04 lleva el **ensamblaje del isotipo** de 24 px como sello de verificación.

**Móvil:** la escalera pasa a columna con desfase alterno de 1 columna, y las cotas se vuelven verticales.

### 9.4 Systems Index: Sistemas

#### 9.4.1 Contenido y orden

**[APROBADO] (doc 21 §15 y doc 16):** nombre «Sistemas», taxonomía de 6 capacidades, 4 estados y ningún cliente ni resultado inventado.

**[APROBADO] (tu instrucción del 2026-11-03):** son **10 sistemas** y Los Fibos forma parte del listado como caso completo, sin condicionarlo a una ficha futura. Se mantiene el orden editorial de doc 16 y Los Fibos entra en la posición 8:

| # | ID | Sistema | Estado (doc 16) | Fuente factual |
|---|---|---|---|---|
| 1 | SIS-01 | Sonoro | Operativo | `project-content/sonoro.md` |
| 2 | SIS-02 | DocLink | En Evolución | `doclink.md` |
| 3 | SIS-03 | PRISMA | En Evolución | `prisma.md` |
| 4 | SIS-04 | UX Analyzer | Investigación | `ux-analyzer.md` |
| 5 | SIS-05 | CleanSolarAus | Operativo | `cleansolaraus.md` |
| 6 | SIS-06 | Riot | En Evolución | `riot.md` |
| 7 | SIS-07 | Bufón | En Evolución | `bufon.md` |
| 8 | **SIS-08** | **Los Fibos** | Operativo ⏳ **pendiente de confirmación** (lo muestra el sitio actual, `Systems.astro`; doc 16 no lo mapea). Hay que verificarlo antes de publicar la ficha | Resumen técnico del 2026-11-03 (fuente factual válida), consolidado en §9.4.3 |
| 9 | SIS-09 | Bloom Undies | Desarrollo Activo | `bloom-undies.md` |
| 10 | SIS-10 | WATERLÜ | Operativo | `waterlu.md` |

**Numeración definitiva [APROBADO, resolución del 2026-11-03]:** `SIS-01…10` en orden editorial, con **SIS-08 Los Fibos, SIS-09 Bloom Undies y SIS-10 WATERLÜ**. Los encabezados de las fichas de Bloom Undies y WATERLÜ en `project-content/` todavía no siguen esta numeración. Se alinean en la fase de contenido; este encargo no las toca.

**Por qué en la posición 8:** Los Fibos amplía la evidencia de plataforma (doc 16 Part 1, capacidad 4) con un sistema de comercio propio completo. Encaja después de Riot y Bufón, que cierran el bloque de producto, y antes de Bloom Undies, que es el sistema menos denso antes del cierre con WATERLÜ.

#### 9.4.2 Composición, diagrama e interacción

**Composición [REC]: índice con espina de tres columnas** (Obys + Locomotive + Bret Victor).

| Columna | Contenido | Fuente |
|---|---|---|
| Espina (cols 1–2, mono) | `SIS-01…10`, estado (texto cream + indicador) y capacidad | Tabla de §9.4.1; «Current State» de cada `.md`; doc 16 Part 4 |
| Índice (cols 3–7) | Nombre en display; al activarse, glosa de una línea con el problema | «Problem» y «System» |
| Panel (cols 8–12, sticky) | **Diagrama de arquitectura**, stack, enlace público si existe y preview (logo en máscara de barra) | doc 16 Part 5 (capas por sistema); «Technologies»; «Public URL» |

**El diagrama de arquitectura [REC]: SVG generado desde datos, no 3D.**
- Las capas de doc 16 Part 5 (3 a 6 por sistema, con nombres propios por sistema; las de Los Fibos, en §9.4.3) se dibujan como **nodos y conectores ortogonales en la diagonal**:
  - Cada capa es una barra redondeada horizontal con su nombre en mono.
  - Los conectores siguen la retícula.
- Al cambiar de sistema, el diagrama **se reconstruye capa a capa**: stagger de 50 ms, traslación de 16 px y opacidad. Es literalmente «construimos sistemas».
- Accesibilidad: el diagrama tiene una alternativa textual, la lista ordenada de capas, que es la misma fuente de datos.

**Interacción [REC]:**
- **Desktop:** el scroll recorre el índice. El sistema activo es el que cruza la línea central (un solo `IntersectionObserver` o `view()`), y el panel sticky cambia.
- **Clic o Enter** en un sistema despliega su ficha (problema, sistema, capacidades) dentro del flujo, con `<details>` nativo.
- **Táctil y móvil:** sin panel sticky. Cada sistema es un bloque completo con el diagrama vertical (doc 16: «top to bottom on mobile»).
- **Opcional ⏳:** conmutador lista ↔ retícula (Obys). Fuera de la v1.

**Por qué sin Three.js en Sistemas [REC]:** la sección se construye con **SVG, HTML y datos reales**, sin otra escena Three.js.
- La información, que son nombres de capas y tecnologías, debe ser **legible, seleccionable, indexable y accesible**. En WebGL sería una imagen.
- Doc 21 §19 permite una sola escena WebGL activa a la vez, y su sitio narrativo es el hero.
- El despiece 3D del hero (§11) ya cuenta visualmente la idea de «capas». Sistemas la concreta con datos.

**Preview y logos:**
- Solo los archivos existentes de `public/project-logos/`, por `astro:assets` al tamaño mostrado. Hoy hay PNG de 1 MB mostrados a 70 px (auditoría §4.5).
- UX Analyzer va sin logo, como pausa conceptual (doc 16).
- **URLs [RIESGO]:** DocLink apunta a un preview de Vercel con usuario visible. ⏳ Hay que sustituirlo o quitar el enlace.

**Estados [REC]:**
- Etiqueta textual explícita en Geist Mono y **en cream** (15.01 sobre `#1A1A1A`).
- El color es solo un indicador gráfico al lado (barra a 45°, borde o forma), con 3:1 como mínimo contra la fila. Mapeo en §5.3.
- Ningún estado se comunica solo con color. Violet nunca es texto pequeño en esta sección.

#### 9.4.3 Los Fibos: caso completo

**Fuente [APROBADO, resolución del 2026-11-03]:** el resumen técnico del proyecto que entregaste el 2026-11-03 es una fuente factual válida. Todo lo que figura aquí sale de ese resumen; lo que no aparece en él no se afirma. La ficha en `project-content/` se podrá crear en la fase de contenido, pero no se crea ahora.

**Qué está aprobado y qué no:**

| Nivel | Estado |
|---|---|
| Inclusión de Los Fibos en Sistemas como SIS-08 | [APROBADO] (tu instrucción y resolución del 2026-11-03) |
| Resumen técnico como fuente factual de los datos técnicos | [APROBADO] (resolución del 2026-11-03) |
| Título, descripción editorial, capacidad, diagrama y glosa | [REC] ⏳: necesitan tu aprobación expresa; la inclusión del proyecto no los aprueba |
| Estado «Operativo» | ⏳ Pendiente de confirmación antes de publicar la ficha; sin quinto estado |

| Campo | Contenido |
|---|---|
| ID y posición | SIS-08 · 8.º de 10 |
| Nombre | Los Fibos |
| Categoría | Ecommerce · Backend · Inventario · Integraciones |
| Capacidad (doc 16) | 4 · Sistemas de negocio a nivel de plataforma [REC] ⏳ (la misma que usa el sitio actual) |
| Estado | Operativo ⏳ **pendiente de confirmación**. Es el que muestra el sitio actual. Hay que verificarlo antes de publicar la ficha. Se usa uno de los 4 estados de doc 16; no se crea ningún estado nuevo |
| Título editorial [REC] ⏳ | **«Una tienda propia. Un sistema completo de comercio.»** |
| Descripción [REC] ⏳ | «Una plataforma de ecommerce desarrollada a medida para una banda independiente. Desde el catálogo y el inventario hasta los pagos, pedidos y administración, cada componente forma parte de una infraestructura propia.» |
| URL pública | `https://losfibos.com/` (la del sitio actual). ⏳ Antes del deploy hay que verificar que sea pública y estable, igual que las demás (§21) |
| Logo | `public/project-logos/fibos/isonegro.png` (existente), servido por `astro:assets` al tamaño mostrado |

**Qué demuestra [REC]:** que Verk construye sistemas de comercio con backend, persistencia, inventario transaccional, pagos e interfaz administrativa propios. **No es una tienda Shopify ni WooCommerce** y no se presenta como tal: es una aplicación de ecommerce desarrollada a medida.

**Arquitectura documentada (del resumen técnico):**

| Capa | Componentes y comportamiento |
|---|---|
| **Frontend** | Astro 5; React para los componentes interactivos; TypeScript; CSS con design tokens |
| **Backend** | Astro API Routes; Netlify SSR y funciones serverless |
| **Persistencia** | Neon PostgreSQL con Drizzle ORM. Modelos: productos y variantes, inventario, reservas temporales, clientes, pedidos, historial de estados, suscriptores y solicitudes |
| **Pagos** | Stripe Checkout con Stripe Price IDs. Validación en servidor de producto, variante, precio e inventario. Verificación de la firma de los webhooks. Idempotencia para evitar órdenes duplicadas. Confirmación de pedidos |
| **Inventario** | Transacciones PostgreSQL con `SELECT … FOR UPDATE`. Reservas temporales con liberación y expiración. Protección frente a condiciones de carrera y ventas duplicadas |
| **Administración** | Panel propio en `/admin`: Overview, Orders, Order detail, Inventory, Products, Newsletter, City requests y System. Autenticación con contraseña y cookie HttpOnly. Las operaciones administrativas se ejecutan en el servidor |
| **Correo** | Resend: confirmaciones de pedido, notificaciones, formularios y solicitudes |
| **Infraestructura** | Netlify con despliegues conectados a GitHub, SSR, funciones serverless y variables de entorno |

**Fuera del sistema construido:**
- **SkydropX** u otra integración logística no está implementada. Puede mencionarse solo como evolución arquitectónica futura y con esa etiqueta explícita, nunca como funcionalidad.
- **No se publican** facturación, métricas, volumen de ventas, usuarios, conversiones ni resultados comerciales. No están en el resumen y no se inventan.

**Diagrama de arquitectura [REC] ⏳:** se construye con el mismo componente SVG desde datos que los otros 9 sistemas (mismas barras, conectores, tipografía y animación capa a capa). Las capas son reales:

```
Frontend      Astro 5 · React · TypeScript · tokens
   │
Backend       Astro API Routes · Netlify SSR / functions
   ├──────────── Pagos        Stripe Checkout · webhooks firmados · idempotencia
   ├──────────── Correo       Resend
   │
Persistencia  Neon PostgreSQL · Drizzle ORM
   └──────────── Inventario   transacciones · SELECT … FOR UPDATE · reservas con expiración
Administración /admin · cookie HttpOnly · operaciones en servidor   (lee y escribe en Persistencia)
Infraestructura Netlify · GitHub · variables de entorno             (base de todas las capas)
```

- Glosa del índice (una línea, «Problem»): «Una banda necesita vender su mercancía con un sistema propio, no con un enlace a una plataforma ajena» [REC] ⏳. Es una reformulación del texto de producción actual.
- **Ficha desplegada:** título editorial, descripción, la tabla de capas resumida en 6 bloques y el stack. Ocupa la misma estructura y la misma longitud que las demás.
- **En la implementación:** la content collection (§16.1) recibe la entrada de Los Fibos con estos datos. Es un paso de implementación, no una condición para que el sistema aparezca.

### 9.5 Contact: Cierre

**Composición [REC]: cartel sobre lime.**
- Display de capítulo que sangra por el margen derecho.
- Isotipo ink a gran escala en las columnas 8–12.
- **Un solo CTA primario**: pastilla ink con texto lime.

**Copy:** el del CTA vigente hasta su revisión ⏳. No se inventa ningún dato:
- **WhatsApp:** solo con número real ⏳. Mientras tanto, un placeholder visible solo en `lab/` y ningún `href` falso en producción.
- **Email o formulario:** ⏳ sin decidir. Netlify Forms es nativo del hosting y no añade dependencias.
- **Legales:** sus enlaces aparecen solo cuando existan las páginas.

**Gesto [HIP]:** las tres barras lime cruzan el viewport por su eje y la tercera se convierte en la superficie (§5.4). Después, silencio: ningún movimiento más en la sección.

---

## 10. Hero e identidad animada

### 10.1 Composición [REC]

Primera opción, sobre cream:

- **Columnas 1–8:**
  - Etiqueta mono ⏳. El texto de trabajo («Estudio de infraestructura digital · León, Gto.») es un placeholder, no un copy aprobado.
  - El isotipo SVG pequeño.
  - **«Construimos sistemas. / No sitios.»** [APROBADO, doc 12 y doc 21 §11] en `--step-hero`, 600–700, condensado (wdth 75–85).
  - La línea 2 cruza hacia la escultura. El H1 **siempre queda por encima** de la escultura y es legible en todo momento: la escena no compite con el mensaje.
- **Columnas 7–12, superpuestas:** la escultura 3D (§11), con una cota «fig. 01: sistema, vista axonométrica».
- **Debajo:**
  - Subtítulo de doc 12 [APROBADO, doc 21 §11] en las columnas 1–5.
  - En las columnas 6–8, el CTA «Ver cómo funciona» [APROBADO, doc 21 §11] y el CTA primario lime. Para el primario, doc 21 §15 mantiene pendiente ⏳ la elección entre «Ver proyectos» y «Ver sistemas». «Solicitar auditoría» es una exploración no aprobada de este documento.
  - Las columnas 9–12 quedan vacías.
- **Móvil:** el titular va primero; la escultura queda debajo, en 4 columnas y con proporción 1:1; después el subtítulo y los CTA.

### 10.2 Secuencia de entrada [REC], dentro de los límites de doc 21 §11

**Corrección de la revisión 1:** la revisión 1 decía que el H1 era visible desde el primer frame y, a la vez, proponía revelarlo con `clip-path` entre 0 y 600 ms. Las dos cosas no pueden ser ciertas: durante ese reveal, parte del H1 está oculta. **El reveal del H1 se elimina.** (Doc 21 §11.1 permitiría una máscara sobre texto ya pintado; este documento recomienda la opción más estricta.)

**Regla [REC]:** el H1 completo es visible y legible en el primer frame. Su visibilidad no depende de:
- una animación, de ningún tipo;
- JavaScript, ni la clase `.js`;
- la carga de la fuente display: con `font-display: swap` y el fallback ajustado con `size-adjust`, el texto se pinta con la fuente de respaldo y cambia sin desplazamientos;
- la inicialización de WebGL.

Sí se pueden animar el isotipo, las cotas, la escultura y los elementos decorativos. El subtítulo y los CTA también se pintan en el frame 1; como mucho, pueden recibir una entrada de 8–16 px de `translate` sin partir de `opacity: 0`, y nunca bajo un estado que los oculte sin `.js`.

```mermaid
sequenceDiagram
  participant HTML as HTML+CSS crítico
  participant F as Fuente display
  participant SVG as Isotipo SVG
  participant P as Póster escultura
  participant JS as Chunk 3D (import diferido)
  HTML->>HTML: t=0 · H1 completo, sub y CTA pintados y estáticos (LCP = H1)
  F-->>HTML: swap con fallback size-adjust (sin CLS, el H1 nunca se oculta)
  SVG->>SVG: 150–750 ms · barras 1-2-3 llegan por su eje (stagger 60 ms)
  P->>P: t=0 · póster estático de la escultura (SVG o AVIF ≤ 12 KB)
  Note over HTML: ≤ 1.2 s · CTA usable desde el primer frame
  JS-->>JS: tras load + idle (requestIdleCallback o timeout) + en viewport + dispositivo apto
  JS->>P: fundido póster → canvas vivo (300 ms) sin desplazar el layout
```

- **El H1 es el elemento LCP** y no tiene animación. Ningún elemento del hero arranca en `opacity: 0` sin la guarda `.js`. Esto corrige el hallazgo de la auditoría, que encontró un LCP inexistente.
- **Sin loader, sin pantalla negra y sin espera** antes del contenido (§2.7).
- **El ensamblaje del isotipo SVG** es el único gesto de marca. Es CSS puro: `@starting-style` o una animación con `translate` sobre el eje y `transform-box: fill-box`.
- **`requestIdleCallback` con fallback:** no existe en todos los navegadores objetivo (hay que verificarlo en Safari). La carga diferida usa `requestIdleCallback(fn, { timeout: 2000 })` si existe y `setTimeout(fn, 200)` después del evento `load` si no. **Esta API solo decide cuándo empieza la mejora 3D.** Ningún contenido esencial depende de ella.

### 10.3 Variante sin 3D [REC] (fallback y reduced-motion)

- **Póster:** un render estático de la escultura en el mismo encuadre que la escena viva, más las cotas en SVG.
- Para reduced-motion, Save-Data, dispositivos sin WebGL o JS fallido.
- **Alternativa [HIP]:** «campo de barras». Una barra tomada del path oficial (`bar-2`) se repite en una retícula con huecos (Tyler Hobbs) en SVG estático, por si el prototipo 3D no supera la revisión (§21). Es un patrón gráfico: no sustituye al isotipo y nunca se presenta como logo.

---

## 11. Experiencia 3D con Three.js

### 11.1 Decisión de alcance [REC]

**Una sola experiencia 3D, en el hero.** Es una extensión de la identidad y no compite con el mensaje: el H1 está siempre por encima y es legible en todo momento. Sin loader, sin pantalla negra y sin espera, porque el póster está en el HTML desde el primer frame. Concentra todo el presupuesto 3D:
- **Hero:** sí. Es el único lugar donde la pieza cumple una función narrativa, como contrapunto material de la declaración tipográfica, y donde la respuesta al cursor tiene sentido.
- **Systems Index:** no (§9.4). Las arquitecturas son datos que deben ser legibles. Una segunda escena duplicaría el coste y violaría «una escena WebGL activa a la vez».
- **Puente narrativo:** la escena del hero termina en una *vista de despiece* al hacer scroll hacia Servicios (§11.3), que anticipa las capas de Sistemas sin otra escena.

Esto reconcilia el doc 10 («3D solo con propósito, con lenguaje de render arquitectónico, como diagrama») con este encargo: la escultura **es un dibujo axonométrico que se puede tocar**.

### 11.2 Concepto: «fig. 01: Sistema» [HIP]

| Aspecto | Propuesta |
|---|---|
| **Forma** | **El isotipo oficial extruido:** la geometría sale de los paths `bar-1..3` de `lab/brand/isotipo.svg` (por ejemplo, con `SVGLoader` + `ExtrudeGeometry`). Conserva exactamente los tres paths oficiales, sus proporciones y relaciones espaciales y la forma de cada pieza. **La cara frontal reproduce fielmente el SVG oficial.** La extrusión añade profundidad real, por lo que la silueta tridimensional en vista axonométrica puede diferir del contorno plano del SVG, y eso es correcto. Nunca se redibuja, deforma ni altera la geometría (§4) |
| **Material** | Cerámica mate o metal pintado al polvo (`MeshPhysicalMaterial`: roughness 0.45–0.7, clearcoat bajo). Colores: **violet** en una barra y **ink** en dos sobre fondo cream, o variantes para validar en el laboratorio. Sin iridiscencia ni transmisión |
| **Iluminación** | De estudio: una luz principal, un relleno y un entorno `RoomEnvironment` + `PMREMGenerator` de 128–256 px. Sombra de contacto suave en el «suelo» cream, horneada en una textura o un plano con blur, no un shadow map en móvil |
| **Cámara** | **Fija** [APROBADO, resolución del 2026-11-03]. Ortográfica (axonométrica, como un dibujo de arquitectura); un toque de perspectiva, también fija, solo si el prototipo lo justifica. Sin órbita ni ningún movimiento de cámara. La profundidad sale de la extrusión, la iluminación, los materiales, la perspectiva y el movimiento permitido de las piezas |
| **Anotaciones** | Cotas y etiquetas Geist Mono en **HTML/SVG superpuesto**, no en WebGL. Son legibles y accesibles. Se proyectan a las coordenadas de la escena en cada render |

### 11.3 Interacción [HIP]

| Entrada | Respuesta | Parámetros iniciales |
|---|---|---|
| Cursor (desktop) | **La luz principal sigue al cursor**: la iluminación reactiva es la respuesta principal, más fina que mover el objeto. La cámara está fija y el objeto no rota | Amortiguación exponencial `damp(x, target, λ=6, dt)` sobre `dt` real, independiente de los Hz |
| Proximidad a una barra | Esa barra **se traslada sobre su eje** hasta 12 px en pantalla. Raycast simple sobre 3 mallas, sin BVH | Spring, nunca rotación de la barra |
| Scroll (salida del hero) | **Vista de despiece** [APROBADO, resolución del 2026-11-03]: las barras se separan como las capas de un sistema **solo trasladándose sobre su eje de 45°** (`translate(d,-d)`). Conservan forma, proporción y orientación, y no se separan en profundidad (eje Z). Las cotas se renombran: «presentación · lógica · datos» | Progreso 0→1 ligado al scroll, reversible, sin duración |
| Táctil | Sin cursor. Solo el despiece por scroll y un tap que lanza una traslación breve por el eje | Sin giroscopio, porque pide permiso en iOS |
| Teclado | La escena es decorativa (`aria-hidden`). Su contenido, las cotas, está en el DOM | — |
| Reposo | **Sin bucle autónomo permanente.** Después de la entrada, deriva sutil de la luz de 4 s como máximo (nunca de la cámara) y luego quietud hasta la siguiente entrada | Cumple WCAG 2.2.2 sin botón de pausa |

### 11.4 Ciclo de vida y rendimiento [REC]

```mermaid
stateDiagram-v2
  [*] --> Poster: HTML (siempre)
  Poster --> Eligible: load + idle (rIC o timeout) + IO visible
  Eligible --> Poster: reduced-motion / Save-Data / sin WebGL2 / tier bajo
  Eligible --> Loading: import('./sculpture.ts')
  Loading --> Live: primer frame listo → fundido 300 ms
  Live --> Idle: entradas quietas y amortiguación convergida
  Idle --> Live: pointer / scroll / resize
  Live --> Paused: fuera de viewport / pestaña oculta
  Paused --> Live: visible otra vez
  Live --> Poster: webglcontextlost
  Paused --> [*]: dispose() de geometría, material, renderer + listeners
```

**Reglas:**
- **Render bajo demanda:** se renderiza solo mientras una entrada cambia o la amortiguación no ha convergido. No hay rAF permanente.
- `setPixelRatio(min(devicePixelRatio, 2))` en desktop y 1.5 en móvil.
- `antialias: false` más un FXAA barato, o MSAA ×4 solo en desktop. Se decide en el laboratorio.
- **Nivel de dispositivo** por heurística sin red: `hardwareConcurrency`, `deviceMemory` y una sonda de tiempo de frame que baja el DPR si un frame supera los 20 ms. No se usa `detect-gpu`, que descarga benchmarks desde un CDN.
- `powerPreference: 'default'`, más gestión de `webglcontextlost` y `webglcontextrestored`.
- `dispose()` completo y `forceContextLoss()` al salir de la página.

### 11.5 Presupuesto 3D: excepción condicionada [REC] ⏳

**Qué es y qué no es:** doc 21 §19 fija 60 KB por sección y deja Three.js fuera salvo que se apruebe una excepción por pieza. Los 150 KB gzip son **un techo para esa excepción, no una autorización automática**. La excepción solo se concede si se cumplen todas estas condiciones:
1. El **chunk final completo** medido en `dist/` está por debajo de 150 KB gzip.
2. El prototipo B (WebGL2 puro) no consigue una calidad visual equivalente con un coste sustancialmente menor (ver «Control»).
3. La escena cumple los criterios de GPU, INP y LCP de esta tabla en los dispositivos de prueba.
4. El fallback estático funciona y la escena no bloquea ningún contenido.

**Qué se mide:** el chunk (o los chunks) que el navegador descarga para la escena, tal y como los emite `astro build`. Incluye:
- la parte de three.js que realmente queda en el bundle;
- el código propio de la escena;
- materiales y geometrías, incluidos el loader y la extrusión de los paths del SVG;
- shaders;
- dependencias auxiliares y cualquier módulo adicional (FXAA, entorno, utilidades).

**No hay que confundir** el tamaño de three tras el tree-shaking (los 132–144.7 KB de abajo) con el tamaño de la experiencia final.

| Concepto | Presupuesto | Medido o estimado |
|---|---|---|
| Chunk 3D final (todo lo anterior) | **≤ 150 KB gzip** como techo de la excepción, fuera del JS inicial | **Sin medir:** se mide en F1 sobre el build real del prototipo. Referencia: bundles **sintéticos** de imports de three 0.187 (esbuild, sin código de escena): renderer + escena mínima, **132 KB** (doc 21); + ExtrudeGeometry, MeshPhysical y luces, **142.9 KB**; + RoomEnvironment y PMREM, **144.7 KB**. Quedan unos 5 KB para la escena, `SVGLoader` y el antialias, así que **el techo está en riesgo** y debe medirse |
| Póster | ≤ 12 KB (SVG o AVIF) | Estimado |
| Geometría | ≤ 20 k triángulos, 3 draw calls más 1 de sombra | Estimado |
| GPU | ≤ 6 ms por frame en un desktop medio; ≤ 12 ms en móvil de gama media | A medir en `lab/` |
| Inicio de la carga | Después de LCP y con el hilo libre: **nunca compite con el LCP ni con el INP** | Se verifica con `qa:perf` y Lighthouse |
| Memoria | Un solo contexto WebGL | — |

**Por qué puede merecer la excepción [HIP]:** sería un coste único, diferido y cacheable, a cambio de:
- la única pieza de la web que demuestra ejecución técnica *visible* en el primer viewport;
- materiales y luz de calidad editorial que un shader hecho a mano tarda más en igualar.

No retrasa el contenido ni la interacción si se cumplen las condiciones de carga. Esto se comprueba midiendo, no se supone.

**Control [REC]: prototipo B en WebGL2 puro con SDF** (se mantiene).
- Raymarch SDF de las 3 barras en un triángulo a pantalla completa, de unos 3–6 KB (**estimado, sin medir**).
- **Condición de marca:** la cara frontal de B tiene que reproducir fielmente los paths de `lab/brand/isotipo.svg` (diff de la cara frontal contra el render del SVG). No se exige que su silueta axonométrica coincida con el contorno plano. Si las cápsulas SDF solo aproximan la forma de las piezas, B se descarta, porque sería un isotipo dibujado a mano.
- **Regla de decisión:** si B consigue una calidad visual equivalente con un coste sustancialmente menor (menos bytes, menos GPU por frame o ambas cosas), **se prefiere B**, porque cumple el presupuesto sin excepción.
- Si no la consigue, A con la excepción condicionada ⏳.
- A y B se comparan con las mismas capturas, en los mismos dispositivos y con la misma traza.

**Fallback [APROBADO, doc 21 §19]:** el póster estático está siempre en el HTML. La escena es una mejora progresiva que nunca bloquea contenido.

**[RIESGO]:**
- Unos 145–150 KB en 4G móvil de gama baja. Mitigación: el nivel de dispositivo decide póster o escena.
- Un raymarch tiene coste de relleno de píxeles en GPUs modestas.
- three publica una versión cada 6–10 semanas. Hay que fijar la versión.

---

## 12. Sistema de motion

### 12.1 Arquitectura: una herramienta por necesidad [REC]

**Recomendación [REC] ⏳:**
- **CSS** para las transiciones y las animaciones base.
- **Motion** para las interacciones y los springs pequeños.
- **Three.js**, cargado de forma diferida, para la escena del hero.
- **GSAP** solo como alternativa futura, si aparece una necesidad concreta que justifique incorporarlo.

No se introduce ninguna librería por moda.

**Corrección respecto a la revisión 1:** la revisión 1 metía Motion en el JS inicial, y eso contradice doc 21 §19 («GSAP, Motion y Three se importan solo con `import()` dinámico…, nunca en el entry global»). Gana doc 21: **el JS inicial es vanilla** y Motion llega en un chunk diferido.

```mermaid
flowchart TB
  subgraph Inicial["JS inicial ≤ 20 KB · vanilla, sin librerías"]
    CSS["CSS<br/>transitions · @starting-style · animation-timeline bajo @supports<br/>barridos, reveals, cotas, superficies"]
    WAAPI["WAAPI nativa<br/>animaciones únicas interrumpibles"]
    OBS["site.ts<br/>observer de superficies · .js · carga diferida"]
  end
  subgraph Diferido["Diferido · import()"]
    MM["Motion mini + spring/hover/press<br/>5.80 KB medido · cursor, imanes, springs<br/>al primer pointermove o en idle (pointer: fine)"]
    T3["three.js · chunk final ≤ 150 KB (techo, a medir)<br/>escultura del hero"]
    GS["GSAP + ScrollTrigger ≈ 45 KB<br/>ALTERNATIVA FUTURA: solo con necesidad concreta"]
  end
  SVG["SVG inline<br/>isotipo, wordmark, diagramas"] --> CSS
  CSS --> Sections["Secciones"]
  OBS --> MM
  OBS --> T3
  MM --> Cursor["Cursor e imanes"]
  T3 --> Hero["Hero"]
  VT["View Transitions entre documentos<br/>(@view-transition, nativo)"] --> Pages["/ ↔ /bot ↔ futuras páginas"]
```

| Necesidad | Herramienta | Coste | Por qué esta y no otra |
|---|---|---|---|
| Hover, foco, active, menús | **CSS transitions** | 0 | Interrumpibles; niveles de doc 21 §13 |
| Entradas de elementos | **CSS** `@starting-style` y transiciones bajo `.js` | 0 | Contenido visible sin JS |
| Reveals, barridos y trazados ligados al scroll | **CSS `animation-timeline: view()/scroll()`**, siempre bajo `@supports (animation-timeline: view())` | 0 | Mejora progresiva. **Fallback funcional:** sin soporte, el elemento se muestra en su estado final o con un corte duro, sin JS. **No se asume compatibilidad universal:** hay que verificar en los navegadores objetivo (Chrome, Safari y Firefox actuales y la versión anterior de Safari iOS) antes de dar cada efecto por bueno. Que sustituya a un `IntersectionObserver` concreto se decide caso por caso, con una prueba |
| Pin narrativo de Sistemas | **`position: sticky`** (+ `view()` como mejora) | 0 | Cubre el panel sticky sin librería |
| Springs, cursor, imanes, `press` y `hover` | **Motion** (`motion/mini` + `spring`, `hover`, `press`) con `import()` | **5.80 KB medido** (§15.1) | MIT, vanilla, aceleración por hardware. **No gestiona reduced-motion por sí sola**: hay que guardarlo con `matchMedia`. Solo se carga con `(hover: hover) and (pointer: fine)` |
| Animación única desde JS | **WAAPI** (`el.animate`) | 0 | Nativa |
| Escultura 3D | **three.js** | Chunk final ≤ 150 KB, diferido (§11.5) | §11 |
| Identidad (isotipo y wordmark) | **SVG + CSS** | 0 | Traslación por eje; doc 21 §5 |
| Transiciones de página | **View Transitions nativas entre documentos** | 0 | Sin Firefox (navegación normal = degradación aceptable). **Retirar ClientRouter** [REC] ⏳, coordinado con §16.3 |
| Scroll suave | **Ninguno** (scroll nativo) [REC] ⏳ | Lenis medido en 5.0 KB | No hay una necesidad concreta que justifique un scroll propio |

### 12.2 GSAP: alternativa futura, no base [REC]

- La licencia actual ([gsap.com/standard-license](https://gsap.com/standard-license), vigente desde 2025-04-30 y modificada el 2025-05-30) es **gratuita pero propietaria y no OSI**:
  - Permite el uso comercial en sitios web.
  - Prohíbe herramientas de animación visual sin código que compitan con Webflow.
  - **Webflow puede revocarla discrecionalmente.**
- Sus puntos fuertes (pin y scrub complejos, SplitText con ARIA, Flip) **no son necesarios** en el diseño propuesto:
  - El hero tiene 2 líneas conocidas que se marcan a mano, sin splitter.
  - Sistemas resuelve el pin con sticky.
- **Regla:** GSAP solo entra si aparece una necesidad concreta y medida (por ejemplo, que el prototipo de Sistemas demuestre que CSS y sticky no bastan), y con su justificación escrita frente al presupuesto.
  - En ese caso, un único módulo `scroll-narrative.ts` con `import()`, `gsap.matchMedia()` para reduced-motion y `revert()` como limpieza.
  - Antes de GSAP se prueba Motion `scroll()` (+3.81 KB medido de forma aislada).
- **Lenis: retirar** [REC] ⏳. No hay una necesidad concreta de scroll personalizado. Solo volvería si entrara GSAP con un pin que lo exigiera, y entonces en una versión ≥ 1.3.27, porque la 1.3.23 instalada no tiene `respectReducedMotion`. Su retirada se coordina con la de ClientRouter (§16.3).

### 12.3 Reglas [APROBADO, doc 21 §13]

- **Niveles de duración:**

  | Nivel | Duración |
  |---|---|
  | Respuesta | 100–160 ms |
  | Interfaz | 150–300 ms, con `cubic-bezier(.23,1,.32,1)` |
  | Narrativa | 400–900 ms, con ease-out-expo |
  | Movimiento en pantalla (ensamblajes, traslados largos) | 500–900 ms, con `cubic-bezier(0.77, 0, 0.175, 1)` |
  | Ligado al scroll | Sin duración |

- Nunca ease-in en llegadas, nunca `transition: all`, nunca `scale(0)`.
- Stagger de 30–80 ms. Solo se animan `transform`, `opacity`, `clip-path` y `filter` (blur ≤ 20 px).
- **Un reloj:** el único rAF es el de la escena 3D, y solo mientras hay cambios. El cursor detiene su bucle al converger.
- **Cada inicialización devuelve `cleanup()`.**
- **Reduced motion:** estado final, sin pin, póster en lugar de 3D y sin cursor propio.

### 12.4 Repertorio por técnica

Lo que el brief pide investigar, con la decisión tomada:

| Técnica | Decisión | Herramienta |
|---|---|---|
| Animación tipográfica | **El H1 del hero no se anima** (§10.2). En los titulares de capítulo, reveal de línea con máscara bajo `.js` y medido según §5.4; letra a letra solo en el wordmark (paths) | CSS `clip-path` |
| Transiciones de página | Nativas entre documentos | `@view-transition` |
| Scroll-driven | Sí, como mejora progresiva bajo `@supports`, con fallback en estado final y verificada en los navegadores objetivo | CSS `view()` |
| Parallax | Solo en la escultura, mediante la traslación de las barras sobre su eje (nunca con la cámara), y como máximo 1 capa por sección. Nunca en el texto | three / CSS `view()` |
| Imanes | En los CTA, ≤ 6 px (doc 21 §12) | Motion `spring` |
| Cursor | §13 | Motion |
| Reveals | `.js` + `view()` | CSS |
| Máscaras | Barra como `clipPath` | SVG/CSS |
| Distorsiones | **No** en la v1: compiten con la legibilidad y no tienen función | — |
| Morphing | **Prohibido en la marca**. En otras formas no hace falta (flubber está abandonado; MorphSVG es propietario) | — |
| Animación SVG | Trazado de cotas y diagramas, traslación de barras | CSS `stroke-dashoffset` |
| Física | Springs. No hace falta un motor | Motion `spring` |
| Reacción al cursor | Luz de la escultura (cámara fija); imanes | three / Motion |
| Transiciones cromáticas | Barrido a 45° y barras | CSS `view()` |
| Movimiento 3D | §11.3 | three |

---

## 13. Cursor, navegación e interacciones

### 13.1 Navegación [APROBADO para la estructura] / [REC] para la apariencia

**Estructura [APROBADO]:** se conserva la píldora flotante centrada:
- Wordmark SVG, links y CTA.
- En móvil, toggle, overlay y ocultación al hacer scroll hacia abajo.
- Labels: «Servicios», «Método», «Sistemas» y «Contacto».

**Variantes por superficie [REC]:**

| Superficie bajo el header | Píldora | Texto | CTA |
|---|---|---|---|
| Cream / cream-warm | Ink | Cream | Lime con texto ink |
| Violet | Ink | Cream | Lime con texto ink |
| Ink | Cream | Ink | Lime con texto ink |
| Lime | Ink | Cream | **Cream con texto ink**: lime sobre lime desaparecería |

**Detección:**
- Un único `IntersectionObserver` con `rootMargin` en la franja del header lee el `data-surface` de la sección que pasa por debajo.
- El mismo observer marca el **estado activo** del link (`aria-current="true"` más un indicador: barra de 2 px a 45° bajo el label).
- Arregla el `.is-active` muerto que encontró la auditoría.

**Transición entre variantes:**
- 200 ms de `background-color` y `color` en la píldora (un solo elemento pequeño, coste trivial).
- **Sin la retención de 5.8 s.**

**Scroll:**
- En móvil se oculta al bajar y aparece al subir.
- En desktop siempre está visible.

**Rendimiento:**
- `backdrop-filter` ≤ 12 px solo en la píldora de desktop. Nunca en el overlay móvil.

**Overlay móvil:**
- Foco atrapado, `inert` en el resto, cierre con Escape y devolución del foco.
- Links grandes en display; las barras del isotipo entran por su eje como único gesto.

### 13.2 Cursor [REC]

- **Nunca se oculta el cursor nativo** (doc 21 §12). El cursor propio es un *acompañante*.
- Solo existe con `(hover: hover) and (pointer: fine)` y sin `prefers-reduced-motion`.
- Su código y Motion llegan con `import()` al primer `pointermove` o en idle (doc 21 §19). Hasta entonces solo existe el cursor nativo, y no se pierde nada.

| Estado | Forma | Comportamiento |
|---|---|---|
| Reposo | **Barra redondeada de 4×14 px a 45°** en ink, o cream según la superficie (`mix-blend-mode` no; color por `data-surface`) | Sigue con spring (Motion), ligeramente retrasada. **El bucle se detiene al converger** |
| Sobre un link o botón | La barra se traslada 6 px por su eje y aparece una **etiqueta Geist Mono** contextual: «abrir», «ver sistema», «escribir» | Etiqueta desde `data-cursor="…"`. Sin etiqueta, sin cambio |
| Sobre una fila de Sistemas | La etiqueta muestra el ID y el estado: «SIS-01 · operativo» | Datos del propio DOM |
| Sobre la escultura | El acompañante se oculta y la escena responde (§11.3) | Evita dos respuestas a la vez |
| Texto seleccionable | El acompañante se oculta y queda el caret nativo | Cero interferencia con la lectura |

- Contrastes: la barra necesita 3:1 contra la superficie (WCAG 1.4.11). Ink sobre lime, violet y cream, y cream sobre ink.
- **Táctil:** el cursor no existe y ninguna información depende de él. Las etiquetas contextuales son una ayuda, no contenido.

### 13.3 Microinteracciones [APROBADO, doc 21 §12]

- `:active` aplica `scale(.97)` en 120 ms.
- Todo `:hover` tiene su equivalente en `:focus-visible`.
- Foco con 3:1 como mínimo: anillo ink o lime según la superficie.
- Nada se anima con teclado repetido.

---

## 14. Ecosistema de skills

Instaladas en `.claude/skills/` y verificadas contra su origen en `skills-lock.json`. **No se reinstalan.**

| Etapa | Skills | Uso concreto en VERK |
|---|---|---|
| **Dirección y exploración** | `frontend-design`, `impeccable` (`shape`, `critique`, `bolder`, `typeset`, `layout`, `colorize`), `ckw-design` (`design-spatial`, `design-thinking`) | Validar este documento contra los prototipos; critique por sección; `typeset` para el A/B tipográfico |
| **Prototipos en `lab/`** | `prototype` (Emil), `animate`, `animation-vocabulary` | Variantes divergentes de hero, cursor, transiciones y Sistemas. **Excepción:** `prototype` pide «nombres y números plausibles»; en Verk solo se usan datos de `project-content/` o placeholders visibles |
| **Construcción de motion** | `emil-design-eng`, `animate` | Curvas, duraciones, interrupción y salidas |
| **Revisión de motion** | `review-animations`, `improve-animations`, `find-animation-opportunities`, `remove-animations` | Antes de aprobar cada sección; `remove-animations` como contrapeso final |
| **Rendimiento** | `animation-performance` | Jank, propiedades y capas de la escena 3D y los barridos |
| **Robustez** | `break-ui` | Nombres largos (WATERLÜ, «Herramientas con IA»), sistemas sin URL o sin logo, 390 px |
| **QA visual** | `playwright` (recuperada) + `npm run qa:shots` | Capturas en 1440, 768 y 390. La skill usa 375 px y `docs/screenshots`; para el proyecto manda `npm run qa` |
| **Higiene de código** | Ponytail 4.8.4: `/ponytail lite` en exploración y planificación; `full` en implementación y auditoría; `/ponytail-review` antes de cerrar cada fase | No se reconfigura ni se actualiza |
| **Documentación de librerías** | MCP `context7` | API vigente de Astro, three y Motion durante la implementación |
| **Trazas** | MCP `chrome-devtools` | Rendimiento de la escena y de los barridos |

**Huecos:** ninguno que justifique otra skill. La generación de variantes de impeccable (`live`/`generate`) se solapa con `prototype`; se usa `prototype` porque trae el estándar de Emil.

---

## 15. Investigación de librerías y repositorios open source

### 15.1 Tabla de evaluación

Verificada el 2026-11-03. Las licencias se leyeron en el `LICENSE` o en la página oficial. Los pesos son esbuild min + `gzip -9` del bundle realista, o del dist publicado cuando el paquete no está instalado.

**A. Grids y layouts**

| Nombre | URL | Licencia | Estado | Compat. | Peso | Valor para VERK | Decisión |
|---|---|---|---|---|---|---|---|
| CSS Grid + líneas con nombre + subgrid | [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout/Subgrid) | Plataforma | Subgrid *widely available* desde 2026-03-15 | CSS | 0 | Retícula 12/8/4, sangrados y alineación compartida | **Adoptar** |
| Container queries | [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries) | Plataforma | Size *widely available* desde 2025-08-14; style *newly* 2026-05 | CSS | 0 | Módulos que se recomponen por su ancho | **Adoptar** (size); style, como mejora |
| Utopia | [utopia.fyi](https://utopia.fyi/) | Sin licencia (es un método); `utopia-core` es ISC | Web activa; la librería, sin cambios desde 2024 | Tokens pegados | ≈ 0.5 KB CSS | Escala fluida de tipo y espacio | **Adoptar el método**, sin instalar |
| dostevskii/grid-system | [GitHub](https://github.com/dostevskii/grid-system) | MIT | Creado 2026-09, 0★ | App React/Vite, no npm | — | Bocetar proporciones de retícula | **Referencia** |
| Every Layout | [every-layout.dev](https://every-layout.dev/) | Libro de pago (69 USD); términos de uso del código sin leer | Activo | Conceptos | — | Primitivas intrínsecas (Stack, Cluster) fuera de la retícula | **Referencia** |
| Layout breakouts (R. Mulligan) | [ryanmulligan.dev](https://ryanmulligan.dev/blog/layout-breakouts/) | Artículo | 2022 | CSS | — | Patrón `full / feature / content` | **Referencia** |
| Full-bleed (J. Comeau) | [joshwcomeau.com](https://www.joshwcomeau.com/css/full-bleed/) | Artículo | — | CSS | — | Sangrado con grid | **Referencia** |
| Jen Simmons Layout Lab | [labs.jensimmons.com](https://labs.jensimmons.com/) | Demos | — | CSS | — | Layouts editoriales con grid | **Referencia** |
| Inspector de grid (Chrome y Firefox) | [Chrome](https://developer.chrome.com/docs/devtools/css/grid) · [Firefox](https://firefox-source-docs.mozilla.org/devtools-user/page_inspector/how_to/examine_grid_layouts/) | Integrado | Mantenido | Navegador | 0 | Líneas con nombre y subgrid visibles | **Adoptar** |
| Astro Dev Toolbar app propia | [docs](https://docs.astro.build/en/reference/dev-toolbar-app-reference/) | MIT (Astro) | Mantenido | Solo `astro dev` | 0 en producción | Overlay de 12/8/4 columnas y de ritmo | **Adoptar** (≈ 40 líneas, fase de implementación) |
| VisBug | [GitHub](https://github.com/GoogleChromeLabs/ProjectVisBug) | Apache-2.0 | **Archivado** | Extensión | 0 | Medición | **Descartar** |
| Pesticide / Gridlover / modularscale | — | MIT o sin verificar | Abandonados o redundantes | — | — | Lo cubren DevTools y Utopia | **Descartar** |

**B. Motion**

| Nombre | URL | Licencia | OSI | Estado | Compat. | gzip | Valor | Decisión |
|---|---|---|---|---|---|---|---|---|
| CSS scroll-driven animations | [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline) | Plataforma | — | *Baseline newly* 2026-10-27 según la investigación de la revisión 1; **hay que verificarlo en los navegadores objetivo** | CSS | 0 | Reveals, barridos y cotas | **Adoptar como mejora progresiva** (`@supports` + fallback) |
| View Transitions entre documentos | [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@view-transition) | Plataforma | — | Chrome 126+ y Safari 18.2+; sin Firefox | CSS | 0 | Transiciones de página | **Adoptar** (mejora progresiva) |
| WAAPI | [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API) | Plataforma | — | Universal | JS | 0 | Animaciones únicas | **Adoptar** |
| Motion 14.9.0 | [motion.dev](https://motion.dev/) | MIT | Sí | Activo (2026-11-03) | Vanilla | **5.80** (conjunto recomendado, medido; desglose en §15.1.1) | Springs, cursor, imanes | **Adoptar** (producción, **diferido** con `import()`) |
| Motion+ | [motion.dev/plus](https://motion.dev/plus) | MIT, pero de pago (399 USD) | — | — | Principalmente React | — | splitText, Cursor… | **Descartar** |
| GSAP 3.15 + plugins | [gsap.com/standard-license](https://gsap.com/standard-license) | «Standard No-Charge License» (Webflow) | **No** | Activo | Vanilla | core 27.6 · +ScrollTrigger 45.1 · SplitText 3.7 · Flip 9.7 · MorphSVG 9.6 · DrawSVG 2.2 | Pin y scrub complejos | **Alternativa futura** (§12.2) |
| Lenis 1.3.23 → 1.3.27 | [GitHub](https://github.com/darkroomengineering/lenis) | MIT | Sí | Activo | Vanilla | 5.0 | Scroll suave | **Retirar** [REC] ⏳ (§12.2, §16.3) |
| anime.js 4.5 | [GitHub](https://github.com/juliangarnier/anime) | MIT | Sí | Activo | Vanilla | animate 12.7 | Se solapa con Motion | **Referencia** |
| Splitting / SplitType | [Splitting](https://github.com/shshaw/Splitting) · [SplitType](https://github.com/lukePeavey/SplitType) | MIT / ISC | Sí | 2024 / 2023, paradas | Vanilla | 1.8 / 4.5 | Sin manejo de ARIA | **Descartar** |
| mouse-follower (Cuberto) | [GitHub](https://github.com/Cuberto/mouse-follower) | MIT | Sí | Activo | **Requiere GSAP global** | 3.0 + GSAP | Cursor | **Descartar** (≈ 40 líneas propias) |
| Matter.js | [GitHub](https://github.com/liabru/matter-js) | MIT | Sí | Lento | Vanilla | 25.9 | Física 2D | **Referencia** |
| Rapier | [GitHub](https://github.com/dimforge/rapier) | Apache-2.0 | Sí | Activo | wasm de 3.4 MB | — | — | **Descartar** |
| flubber | [GitHub](https://github.com/veltman/flubber) | MIT | Sí | **Abandonado** (2018) | — | 18.4 | Morphing (prohibido en la marca) | **Descartar** |
| Barba / Swup | [Barba](https://github.com/barbajs/barba) · [Swup](https://github.com/swup/swup) | MIT | Sí | 2024 / activo | Vanilla | 9.9 / 8.4 | Superados por las View Transitions nativas | **Descartar** |
| Astro ClientRouter | [docs](https://docs.astro.build/en/guides/view-transitions/) | MIT | Sí | — | Astro | ≈ 5.6 (auditoría) | Avisos de XSS en Astro 6.4 (GHSA-7pw4-f3q4-r2p2, GHSA-4g3v-8h47-v7g6, GHSA-mpr7-6m5w-76rw) | **Retirar** [REC] ⏳, coordinado (§16.3) |

**C. 3D y WebGL**

| Nombre | URL | Licencia | Estado | Compat. | gzip | Valor | Decisión |
|---|---|---|---|---|---|---|---|
| three.js r187 | [GitHub](https://github.com/mrdoob/three.js) · [docs](https://threejs.org/) | MIT | Muy activo (cada 6–10 semanas) | Vanilla, ESM | Bundles sintéticos de imports, sin escena: 132 (mínimo) · 142.9 (extrude + physical) · 144.7 (+ entorno). **No es el chunk final** (§11.5) | Escultura del hero | **Adoptar** (diferido, excepción condicionada ⏳) |
| three WebGPURenderer / TSL | [manual](https://threejs.org/manual/en/webgpurenderer) | MIT | El manual aún recomienda WebGLRenderer para WebGL2 puro | — | 230.7 | Nada para esta pieza | **Descartar** |
| WebGL2 a mano (SDF) | [MDN](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext) | Código propio | — | Nativo | ≈ 3–6 (estimado) | Prototipo de control | **Prototipo B** |
| OGL | [GitHub](https://github.com/oframe/ogl) | Unlicense | Lento (2025-04) | Vanilla | 14.1 | Sin PBR | **Referencia** |
| twgl.js | [GitHub](https://github.com/greggman/twgl.js) | MIT | Activo | Vanilla | 12.0 | Ayuda para WebGL | **Referencia** |
| pmndrs/postprocessing | [GitHub](https://github.com/pmndrs/postprocessing) | Zlib | Activo | Vanilla + three | ≈ +14 | Bloom o grano si hiciera falta | **Referencia** |
| Ejemplos oficiales de three | [threejs.org/examples](https://threejs.org/examples/) | MIT | — | — | — | Recetas: `webgl_materials_physical_*`, `webgl_interactive_*` | **Referencia** (copiables con atribución MIT) |
| Radiant | [GitHub](https://github.com/pbakaus/radiant) | MIT | Activo (2026-09), 94 shaders | HTML independiente | Por archivo | Patrones legibles de quad a pantalla completa | **Referencia** |
| Canvas UI | [canvasui.dev](https://canvasui.dev/) | **MIT + Commons Clause** (no OSI) | — | Basado en la API experimental html-in-canvas | — | — | **Descartar** |
| shaders (npm) | [shaders.com](https://shaders.com/) | MIT (© Shader Effects Inc.) | Activo | **Solo WebGPU** | 29.5 MB descomprimido | **Telemetría activa por defecto en producción** (≈ 5 % de sesiones; hostname, navegador, FPS) | **Descartar** |
| lygia | [GitHub](https://github.com/patriciogonzalezvivo/lygia) | **Prosperity 3.0 (no comercial) o Patron License** | Activo | GLSL | — | Funciones GLSL | **Referencia: no copiar** sin licencia Patron |
| The Book of Shaders | [GitHub](https://github.com/patriciogonzalezvivo/thebookofshaders) | **«All rights reserved»** | — | — | — | Aprendizaje | **Referencia: no copiar** |
| detect-gpu | [GitHub](https://github.com/pmndrs/detect-gpu) | MIT | 2025-02 | Vanilla | 3.3 | Descarga benchmarks de un CDN (sin verificar) | **Descartar** (heurística propia) |
| maath / camera-controls / three-mesh-bvh / drei | pmndrs y yomotsu | MIT | Varios | drei solo React | 56 / 200 / — | Sobra para 3 mallas | **Descartar** |
| Codrops demos | [tympanus.net/codrops](https://tympanus.net/codrops/) | **Sin verificar** (403); cada repositorio tiene su `LICENSE` | — | — | — | Ideas | **Referencia** (verificar caso por caso) |
| Three.js Journey | [threejs-journey.com](https://threejs-journey.com/) | Curso de pago | — | — | — | Aprendizaje | **Referencia** |

**D. SVG y generativo**

| Nombre | URL | Licencia | gzip | Valor | Decisión |
|---|---|---|---|---|---|
| SVG + CSS (`stroke-dashoffset`, `clipPath`, `transform-box`) | [MDN](https://developer.mozilla.org/en-US/docs/Web/SVG) | Plataforma | 0 | Marca, cotas y diagramas | **Adoptar** |
| simplex-noise | [GitHub](https://github.com/jwagner/simplex-noise.js) | MIT | 0.77 | Deriva o campo de barras, si hiciera falta | **Adoptar solo si un prototipo lo necesita** |
| p5.js | [p5js.org](https://p5js.org/) | **LGPL-2.1** | Pesado | — | **Descartar** |
| Paper.js / two.js | [paperjs.org](http://paperjs.org/) · [two.js.org](https://two.js.org/) | MIT | Sin medir | Innecesarios | **Referencia** |

**E. Desarrollo y QA**, ya instalados en la fase anterior y solo para desarrollo:

| Herramienta | Uso |
|---|---|
| `@playwright/test` 1.64 | `npm run qa`: 1440, 768 y 390; capturas por sección |
| `@axe-core/playwright` 4.14 | `qa:a11y`, WCAG 2.2 AA |
| `lighthouse` 12.8.2 | `qa:lighthouse`. Requiere Node ≥ 18.16 (verificado en su `package.json`), así que funciona con el Node actual. La 13 requiere Node ≥ 22.19 (`npm view lighthouse@13 engines`); no hace falta mientras la 12 cubra el QA |
| Chrome DevTools (MCP `chrome-devtools`) | Trazas de la escena 3D y de los barridos |
| Para medir animaciones | DevTools > Performance, Rendering > *Paint flashing* y *Layer borders* |

**F. Skills y agentes:** §14. No se recomienda ninguna nueva.

### 15.1.1 Desglose de Motion (medido)

**Cómo se midió (2026-11-03, revisión 2):**
- `motion@14.9.0` instalado en `node_modules`, que arrastra `motion-dom`, `motion-utils` y `framer-motion`. Son paquetes internos de Motion, sin dependencias externas adicionales.
- esbuild 0.27.7 con `bundle`, `minify` y `format: esm`, y después gzip -9.
- Script y salidas en el scratchpad de la sesión; nada se escribió en el repo.
- KB = KiB. Doc 21 da 3.3 KB para `motion/mini`, que es la misma medida en kB decimales (3.18 KiB ≈ 3.26 kB).

| Import | Tipo de cifra | min | gzip |
|---|---|---|---|
| `animate` de `motion/mini` | Individual | 8.09 | **3.18** |
| `spring` | Individual (aislado) | 3.82 | 1.84 |
| `hover` | Individual (aislado) | 1.16 | 0.58 |
| `press` | Individual (aislado) | 2.03 | 1.02 |
| `inView` | Individual (aislado) | 0.80 | 0.47 |
| `scroll` | Individual (aislado) | 8.57 | 3.81 |
| mini + `spring` | **Acumulado** | 11.80 | **4.83** (+1.65 sobre mini) |
| mini + `spring` + `hover` + `press` | **Acumulado: conjunto recomendado** | 14.28 | **5.80** (+0.97) |
| … + `inView` | Acumulado | 14.76 | 5.99 (+0.19) |
| `animate` de `motion` (híbrido, no mini) | Individual, para comparar | 67.64 | 24.80 |
| `motion` (`animate` + `scroll` + `inView`) | Acumulado | 74.70 | 27.62 (doc 21: 28.2 kB) |

**Cómo se lee:**
- **Las cifras individuales no se suman:** los módulos comparten código. Por ejemplo, 3.18 + 1.84 + 0.58 + 1.02 = 6.62, mientras que el acumulado real es 5.80.
- El «≈ 5–7 KB» de la revisión 1 mezclaba cifras individuales y acumuladas. Se sustituye por **5.80 KB medido** para el conjunto recomendado. `inView` no se incluye porque el observer de `site.ts` cubre ese papel.
- **El bundle real es el que emita `astro build`** (Vite/Rollup, otro minificador y otro *chunking*), así que puede variar unos cientos de bytes. La cifra válida para el presupuesto es la de `dist/`, medida con `qa:perf` en F1.
- **Ubicación:** ese chunk es **diferido** (§12.1). No cuenta contra los 20 KB iniciales, sino contra los 60 KB por sección.

### 15.2 Separación por destino

| Categoría | Contenido |
|---|---|
| **1. Skills de Claude Code** (ya instaladas) | Las 10 de Emil, impeccable, frontend-design, ckw-design, playwright y Ponytail (global) |
| **2. Referencias para estudiar o adaptar** (no se instalan) | dostevskii/grid-system, Utopia, Every Layout, artículos de breakout, ejemplos de three, Radiant, OGL, twgl, anime.js, Matter.js, Codrops, lygia y Book of Shaders (**solo lectura**) |
| **3. Herramientas de desarrollo** (`devDependencies`, se quedan) | Playwright, axe, Lighthouse, `@astrojs/check`, TypeScript, `@types/*` |
| **4. Experimentación en `lab/`** (`devDependencies` mientras no entren en `src/`) | gsap, motion, three e Instrument Sans |
| **5. Dependencias de producción** ⏳ (pasan a `dependencies` cuando se aprueben e importen desde `src/`) | `motion` (diferido, 5.80 KB medido); `three` (diferido, chunk final ≤ 150 KB a medir); la fuente final, según cómo se sirva (ver abajo); `gsap` solo si aparece la necesidad. **Se retiran** [REC] ⏳: ClientRouter y Lenis |

**`dependencies` frente a `devDependencies` en Astro estático y Netlify [REC]:**
- **Cómo funciona hoy:** el sitio es estático (`astro.config.mjs` no tiene adapter, y `netlify.toml` publica `dist`). Vite empaqueta en tiempo de build todo lo que importan los scripts de cliente. En producción no se ejecuta nada desde `node_modules`: el navegador recibe chunks en `/_astro/`.
- **Consecuencia:** técnicamente da igual que motion o three estén en `devDependencies`, porque Netlify instala las dos listas en el build, salvo que `NODE_ENV=production` o un `npm ci --omit=dev` las omitan. Pero si alguna vez ocurre eso, el build se rompe.
- **Decisión documentada:**
  - Toda librería cuyo código acaba en el bundle de producción se declara en **`dependencies`**. Lenis ya lo está.
  - Las herramientas de QA, tipos y experimentación se quedan en `devDependencies`.
  - motion y three pasan a `dependencies` en la fase de implementación en la que se importen desde `src/`, con la justificación de peso que exige doc 21 §19.
  - gsap se queda en `devDependencies` mientras siga siendo una alternativa futura.
  - Este encargo no modifica `package.json`.
- **Fuente:** si el woff2 final se copia a `public/fonts/` (autoalojado, doc 21 §6), el paquete `@fontsource-variable/*` solo sirve de origen y puede quedarse en dev. Si se importa su CSS desde `src/`, pasa a `dependencies`. Lo mismo vale para `@fontsource/geist-mono`, que hoy está en `dependencies`.
- **Si un día hay SSR** (un adapter de Netlify para formularios), las dependencias que se ejecuten en funciones de servidor sí son runtime y van en `dependencies` sin excepción.

**Gratuito no es open source.** GSAP (gratuito, propietario, revocable), Canvas UI (Commons Clause), lygia (Prosperity o Patron) y The Book of Shaders (todos los derechos reservados) no son OSI. Ningún código de estos últimos se copia.

---

## 16. Arquitectura técnica

### 16.1 Estructura propuesta [REC]

Se implementa después de aprobar este documento y los prototipos.

```
src/
  assets/brand/          isotipo.svg · wordmark.svg   (copiados de lab/brand)
  components/brand/      Isotipo.astro · Wordmark.astro   (paths inline, clases por barra/letra)
  components/sections/   Hero · Services · Method · Systems · Contact · Footer · Nav
  components/systems/    SystemRow · ArchitectureDiagram (SVG desde datos)
  content/sistemas/      colección de 10 entradas: 9 desde docs/project-content + Los Fibos (§9.4.3)
  styles/                tokens.css (fuente única) · grid.css · base.css · motion.css
  scripts/
    site.ts              entry inicial ≤ 20 KB, vanilla: surface-observer (nav + estado activo) · clase .js · cargador diferido
    pointer.ts           import() diferido: Motion + cursor acompañante + imanes (solo pointer: fine)
    sculpture/           index.ts (import diferido) · scene.ts · fallback.ts
public/fonts/            woff2 latin: display (preload) + Geist Mono 400/500
```

**Contenido como datos:**
- `docs/project-content/*.md` → content collection de Astro con esquema: id, nombre, estado, capacidad, capas, stack, URL y logo.
- Los Fibos entra en la colección con los datos de §9.4.3. Se puede crear su ficha en `project-content/` en la fase de contenido para que quede todo en un solo sitio, pero eso es organización, no una condición para que aparezca.
- Los diagramas y las filas se generan de ahí, así que cualquier cambio de contenido vive en un solo sitio.

### 16.2 Carga de recursos

```mermaid
flowchart LR
  A["HTML estático<br/>H1 completo y estático · póster"] --> B[CSS crítico ≤ 15 KB<br/>tokens · grid · hero]
  B --> C[Fuente display<br/>preload · swap + size-adjust]
  A --> D["site.ts ≤ 20 KB, vanilla<br/>(observer + .js + cargador)"]
  D -->|"pointermove o idle · pointer: fine · sin reduced-motion"| M["import('pointer') · Motion 5.80 KB<br/>cursor · imanes"]
  D -->|"load + idle (rIC o timeout) + IO + tier OK"| E["import('sculpture')<br/>chunk final ≤ 150 KB (a medir)"]
  D -->|IO near Sistemas| F["import('systems-diagram')<br/>solo si hay lógica no-CSS"]
  E -.->|reduced-motion / Save-Data / sin WebGL2 / error| G[Póster estático]
```

### 16.3 Plataforma [REC] ⏳

| Cambio | Motivo | Estado |
|---|---|---|
| Evaluar Astro 6.4.8 → 7.x en una **rama independiente** | Aviso crítico de producción y 3 GHSA en ClientRouter (auditoría) | [REC] ⏳. **No bloquea la exploración visual** (F1 vive en `lab/`, fuera del bundle) |
| Retirar `<ClientRouter />` | Sitio de una página más `/bot`; View Transitions nativas | [REC] ⏳, coordinado (ver abajo) |
| Retirar Lenis | No hay una necesidad concreta de scroll propio | [REC] ⏳, coordinado (ver abajo) |
| Geist Mono una sola vez, sin base64 | 59.8 KB de CSS que hoy bloquea el render | Doc 21 [APROBADO] |
| `public/` sin PNG sin uso; logos por `astro:assets` | Unos 3 MB desplegados sin uso | ⏳ fase de higiene |
| Corregir canonical, OG y sitemap (`verk.mx` no resuelve) | Dominio pendiente | ⏳ |
| `/bot` intacto | Identidad pública de VerkProspectBot (`CLAUDE.md`) | [APROBADO] |
| Node | Ver abajo | ⏳ verificar antes de decidir |

**Retirada de ClientRouter y Lenis: dependencias verificadas en `src/` (2026-11-03).** No se elimina nada sin cubrir esto:
- `src/layouts/Layout.astro` monta `<ClientRouter />` y el script de Lenis.
- **Hay seis listeners de `astro:page-load` en cinco archivos.** Es un evento que emite el router de Astro: `scripts/reveal.ts`, `scripts/cursor.ts`, `scripts/nav-theme.ts`, `scripts/lenis.ts` y `components/Nav.astro` (dos veces).
  - Hay que verificar en la documentación vigente (context7) si ese evento se sigue emitiendo sin ClientRouter.
  - Si no se emite, cada inicialización pasa a ejecutarse directamente al cargar el módulo. Si no se hace, el nav, el menú móvil, el tema del nav, los reveals y el cursor dejarían de inicializarse.
- `scripts/lenis.ts` también usa `astro:before-swap`, y `styles/global.css` y `styles/reset.css` desactivan `scroll-behavior` porque «Lenis lo gestiona». Sin Lenis hay que revisar esas dos reglas.
- **Estado de página:** sin ClientRouter cada navegación es una carga completa, así que no hay estado persistente entre `/` y `/bot`. Hay que comprobar que nada depende de `transition:persist` ni de scripts que sobrevivan al swap.
- **`/bot`:** su navegación de ida y vuelta, sus metadatos y sus límites se prueban antes y después, con capturas y `site.spec.ts`.
- Se hace en la rama de plataforma (F2), con QA de regresión. En el sitio actual no se toca nada hasta que lo apruebes.

**Astro 7: qué incluye la evaluación [REC]** (en la rama independiente):
1. Compatibilidad de las dependencias: `@astrojs/sitemap`, `@astrojs/check`, `@fontsource/*`, sharp y los tipos.
2. **Netlify SSR y rutas API:** hoy el sitio es estático y no tiene adapter. La evaluación confirma que el build estático sigue igual y deja documentado qué cambia si en el futuro se añade `@astrojs/netlify` (formularios). No se activa SSR en esta evaluación.
3. Comportamiento de `/bot`.
4. Navegación, junto con la retirada de ClientRouter.
5. Build: `astro build` y `astro check` limpios.
6. Pruebas de regresión: `npm run qa` completo, capturas en los 3 viewports, axe y presupuesto.

**Node [REC] ⏳: no se exige Node ≥ 22.19 sin una razón verificable.** Hechos comprobados el 2026-11-03:

| Hecho | Fuente |
|---|---|
| Netlify compila con **Node 22.16.0** | `netlify.toml` (`NODE_VERSION`) y `.nvmrc` |
| `package.json` declara `engines.node >= 22.12.0` | `package.json` |
| Astro 6.4.8 instalado: `>= 22.12.0` | `node_modules/astro/package.json` |
| Lighthouse 12.8.2 instalado: `>= 18.16` | `node_modules/lighthouse/package.json` |
| Lighthouse 13: `>= 22.19` | `npm view lighthouse@13 engines` |
| Astro 7.0.0: `>= 22.12.0`; **Astro 7.4.5 (la última): `>= 22.23.4`** | `npm view astro@… engines` |

**Conclusión:**
- Hoy no hace falta subir Node: todo lo instalado funciona con 22.16.0, y Lighthouse 12 cubre el QA.
- **La razón verificable para subirlo es Astro 7.** Según la versión menor que se elija, puede exigir Node ≥ 22.23.4, por encima de lo que compila Netlify.
- Si la rama de Astro 7 adopta esa versión, se actualizan juntos `netlify.toml`, `.nvmrc` y `engines`, y se comprueba que Netlify ofrece esa versión. Esto se decide dentro de esa rama.

---

## 17. Responsive

**Breakpoints [APROBADO]:** 390, 768, 1024, 1440 y 1920. Retícula de 4, 8 y 12 columnas (§7.2).

| Sección | 1440+ | 768 | 390 |
|---|---|---|---|
| Hero | Titular en las columnas 1–8 con la escultura superpuesta en las 7–12 | Titular a todo el ancho; escultura debajo a 8 columnas | Titular; escultura 1:1; CTA visibles **sin scroll** en 390×844 |
| Servicios | Fila de 4 zonas (número, nombre, texto, figura) | Figura bajo el texto | Número y nombre; texto; figura en línea |
| Método | Escalera diagonal de 3 columnas por paso | 2 columnas por paso | Apilado con desfase alterno |
| Sistemas | Espina, índice y panel sticky | Índice con el panel desplegado bajo cada fila | Bloque completo por sistema; diagrama vertical |
| Contacto | Cartel: display sangrado e isotipo | Isotipo más pequeño | Display a 4 columnas; CTA a todo el ancho (≥ 44 px) |
| Nav | Píldora con links | Píldora con links compactos | Toggle con overlay |

**Reglas [APROBADO]:**
- `overflow-x: clip`, `safe-area-inset-*` y áreas táctiles de 44 px.
- En móvil, el motion es más corto y no hay cursor.
- **3D en móvil:** solo con nivel de dispositivo apto. Si no, póster.

---

## 18. Rendimiento

**Presupuestos [APROBADO, doc 21 §19]:**
- LCP < 2.5 s (móvil, 4G).
- CLS < 0.1.
- INP < 200 ms.
- Lighthouse ≥ 90 en móvil y ≥ 95 en escritorio.
- JS inicial ≤ 20 KB gzip.
- CSS crítico ≤ 15 KB.
- Fuentes ≤ 120 KB.

| Concepto | Presupuesto propuesto | Base |
|---|---|---|
| JS inicial | ≤ 20 KB, **vanilla y sin librerías** (doc 21 §19): observer de superficies, clase `.js` y cargador diferido (≈ 2–4 KB) | Estimado; se mide en `dist/` |
| Chunk de puntero (diferido) | Motion mini + spring + hover + press (5.80) más cursor e imanes (≈ 1–2) | 5.80 medido; el resto, estimado |
| Chunk 3D | **Excepción condicionada** con techo de 150 KB sobre el chunk final completo ⏳ (§11.5) | Sin medir. 144.7 KB es solo three sintético |
| JS diferido por sección | ≤ 60 KB (doc 21) | — |
| Fuentes | Display de 30–57 KB (Instrument) u 88 KB (Archivo completo, recortable) más Geist Mono de unos 26 KB | Medido |
| Imágenes | Logos por `astro:assets` al tamaño mostrado; póster ≤ 12 KB | — |

**Hallazgos que el diseño corrige desde su concepción:**

| Hallazgo de la auditoría | Decisión de diseño |
|---|---|
| Hero invisible y sin LCP | H1 completo, pintado en el frame 1 y **sin animación** (§10.2) |
| Neue Haas con 404 | Familia OFL autoalojada; ninguna referencia a NHG |
| CSS de 37–60 KB | Geist único, sin base64, sin estilos muertos |
| Loops rAF perpetuos | Un único rAF condicionado (§12.3); el cursor se detiene al converger |
| Listeners y observers sin cleanup | `cleanup()` obligatorio; un solo observer de superficies; sin ClientRouter no hay ciclo de navegación |
| PNG pesados | `astro:assets`; limpieza de `public/` |
| Lenis con rAF permanente | Scroll nativo; retirar Lenis [REC] ⏳ (§16.3) |

**Verificación:** `npm run qa:perf`, `qa:lighthouse` y trazas con el MCP `chrome-devtools` **antes y después** de cada sección.

---

## 19. Accesibilidad

**[APROBADO, doc 21 §18]**, con las aplicaciones concretas de esta propuesta:

| Requisito | Aplicación |
|---|---|
| Contraste | §5.2 y doc 21 §8: ink en violet y lime; sin gris sobre violet; **violet nunca como texto pequeño sobre `#1A1A1A`** (4.14); los estados con etiqueta en cream, nunca solo color |
| Sin JS | Todo el contenido visible. Los estados ocultos solo existen bajo `.js`. La escena 3D es mejora progresiva; el póster va siempre en el HTML |
| Reduced motion | Estado final; sin barridos (corte); sin pin; póster en lugar de escena; sin cursor; las cotas, ya dibujadas |
| Movimiento > 5 s | No hay bucles autónomos (§11.3); la deriva dura ≤ 4 s |
| Teclado | Skip link; orden lógico; foco ≥ 3:1 por superficie; `<details>` nativo en Sistemas; overlay con foco atrapado y Escape |
| Semántica | `<header>`, `<main>`, una `<section>` con `aria-labelledby` por capítulo, jerarquía `h1 → h2 → h3`, el índice de Sistemas como `<ol>` y cada diagrama con su lista de capas |
| Canvas | `aria-hidden="true"`; las anotaciones son DOM real |
| Cursor | Acompañante, nunca necesario; el cursor nativo siempre está visible |
| Idioma | `lang="es"`; los nombres de capa en inglés técnico van con `lang="en"` (doc 16) |
| Verificación | `npm run qa:a11y` (axe), teclado manual y VoiceOver en Safari |

---

## 20. Roadmap de implementación

**Ninguna fase empieza sin aprobación.** «Primero propuesta. Después aprobación. Finalmente implementación.»

```mermaid
flowchart TB
  P0["F0 · Aprobación de doc 22<br/>(tabla de §22)"] --> P1
  P0 -.->|en paralelo, no bloquea F1| P2
  P1["F1 · Prototipos en lab/ (/ponytail lite)<br/>a) hero A/B Instrument vs Archivo · H1 estático<br/>b) isotipo 3D: A (three) vs B (WebGL2 SDF) · chunk final medido<br/>c) cursor acompañante (Motion diferido)<br/>d) secuencia cromática A + barridos medidos (§5.4)<br/>e) Sistemas: índice de 10 + diagrama SVG (incl. Los Fibos)"] --> R1{"Revisión visual<br/>+ qa:perf + axe<br/>+ navegadores reales"}
  R1 -->|aprobado| P3
  R1 -->|iterar| P1
  P2["F2 · Plataforma (rama independiente)<br/>evaluación Astro 7 · Node según la versión menor<br/>retirar ClientRouter + Lenis con sus dependencias<br/>Geist único · limpieza public/ · OG · 404 · /bot intacto"] --> P3
  P3["F3 · Fundaciones en src/ (/ponytail full)<br/>tokens · grid §7.2 · fuentes · Isotipo/Wordmark<br/>content collection (10 sistemas) · deps a dependencies"] --> P4
  P4["F4 · Secciones, una a la vez<br/>Hero → Nav → Servicios → Método → Sistemas → Contacto → Footer"] --> P5
  P5["F5 · Motion y 3D integrados<br/>escultura diferida · cursor · transiciones"] --> P6
  P6["F6 · QA y cierre<br/>qa · a11y · lighthouse · break-ui · review-animations · ponytail-review"] --> B{"Bloqueantes de producción<br/>dominio · WhatsApp · canal · legales · copy"}
```

| Fase | Salida verificable | Skills y herramientas |
|---|---|---|
| F1 | 5 prototipos independientes en `lab/`, con capturas a 1440, 768 y 390. Números de rendimiento **medidos**: chunk 3D final de A y B, chunk de puntero, traza de los barridos. A/B tipográfico con la misma composición, textos y tamaños | `prototype`, `animate`, `impeccable shape/critique`, `typeset`, `animation-performance` |
| F2 | En una rama propia: informe de la evaluación de Astro 7 (los 6 puntos de §16.3); `astro check` limpio; `npm audit --omit=dev` sin críticos; los listeners de `astro:page-load` resueltos; `/bot` sin regresiones. **No bloquea F1** | context7, Ponytail full |
| F3 | Tokens únicos; retícula de §7.2 verificada en los 5 anchos con el overlay de desarrollo; marca real en todas las superficies; dependencias de producción ubicadas según §15.2 | `frontend-design`, `ckw-design` |
| F4 | Cada sección aprobada por separado con capturas y axe | `review-animations`, `break-ui` |
| F5 | La escena cumple §11.5 (o se queda en póster); reduced-motion completo | `animation-performance`, chrome-devtools |
| F6 | Criterios de §21 | `npm run qa*`, `/ponytail-review` |

---

## 21. Criterios de aceptación

**Medibles y comprobados con las herramientas existentes:**

| # | Criterio | Cómo se mide |
|---|---|---|
| 1 | LCP < 2.5 s en móvil (perfil `mobile-390` con limitación de red); **el elemento LCP es el H1**, completo y legible en el primer frame, sin animación ni dependencia de JS, fuentes o WebGL | `qa:perf` (entrada LCP registrada), Lighthouse, captura del primer frame con JS desactivado |
| 2 | CLS < 0.1 e INP < 200 ms | `qa:perf`, Lighthouse, trazas |
| 3 | Lighthouse ≥ 90 en móvil y ≥ 95 en escritorio; accesibilidad ≥ 95 | `qa:lighthouse` |
| 4 | JS inicial ≤ 20 KB **sin librerías**, CSS ≤ 15 KB y fuentes ≤ 120 KB; chunks diferidos ≤ 60 KB; **el chunk 3D final completo** ≤ 150 KB (solo si se aprueba la excepción) y se carga **después** de LCP | `qa:perf` (bytes por tipo y por chunk en `dist/`), Network |
| 5 | 0 violaciones de axe WCAG 2.2 AA en `/` y `/bot` | `qa:a11y` |
| 6 | Sin scroll horizontal a 390, 768, 1024, 1440 y 1920 | `site.spec.ts` |
| 7 | Sin errores de consola, 404 ni `href` placeholder | `site.spec.ts` |
| 8 | Contenido completo con JS desactivado | Playwright con `javaScriptEnabled: false` (prueba nueva en F6) |
| 9 | Con reduced-motion: sin animaciones, póster en lugar de escena y pin desactivado | `sections.spec.ts` + revisión |
| 10 | Ningún rAF activo con la página quieta durante 2 s | Traza de DevTools (sin frames con la entrada quieta) |
| 11 | La escena 3D se pausa fuera del viewport o con la pestaña oculta, y libera recursos al salir | Traza + `renderer.info` |
| 12 | Isotipo y wordmark idénticos a `lab/brand/`: sin rotación, deformación ni dibujo a mano. En la escultura: geometría extruida desde los tres paths oficiales, con proporciones, relaciones espaciales y forma de cada pieza intactas; **cara frontal fiel al SVG oficial**; cámara fija; barras a 45° y solo traslación sobre su eje (sin Z). No se exige que la silueta axonométrica del objeto extruido coincida con el contorno plano del SVG | Revisión visual + diff de paths + diff de la cara frontal (vista frontal ortográfica) frente al render del SVG |
| 13 | Los datos de Sistemas proceden de `docs/project-content/` (9 sistemas) y del resumen técnico de Los Fibos (§9.4.3). Los 10 aparecen en el orden de §9.4.1 | Revisión de la content collection |
| 14 | Ningún cliente, métrica, testimonio, dominio ni teléfono inventado | Revisión de copy |
| 15 | Cada sección aprobada con capturas en los 3 viewports y su «frase de justificación» | `qa:shots` + aprobación |
| 16 | Cada efecto con `clip-path` o `filter` pasa los criterios de §5.4 (traza, Paint Flashing, navegadores reales, FPS) | MCP `chrome-devtools`, DevTools › Rendering, dispositivos reales |
| 17 | Todo efecto con `animation-timeline` está bajo `@supports` y su fallback funciona en los navegadores objetivo | Prueba con y sin soporte; revisión manual en Safari y Firefox |
| 18 | La retícula cumple la tabla de §7.2 a 390, 768, 1024, 1440 y 1920 | Overlay de desarrollo + `site.spec.ts` |
| 19 | Sin regresiones en `/bot` tras retirar ClientRouter y Lenis | `site.spec.ts`, capturas antes y después |

---

## 22. Decisiones: tabla consolidada

**Cómo se lee:**
- Esta tabla es la lista completa de lo que tienes que aprobar. No hace falta reconstruir nada a partir de otras secciones.
- **[APROBADO]** solo aparece donde la decisión ya viene de doc 21, de `CLAUDE.md` o de una instrucción tuya explícita.
- **[REC]** es una recomendación de este documento: no está aprobada hasta que la apruebes.
- **[HIP]** necesita un prototipo o una medición antes de decidir.
- Todo lo marcado con ⏳ espera tu respuesta.

### 22.1 Decisiones creativas

| ID | Decisión | Estado | § | Qué apruebas |
|---|---|---|---|---|
| C1 | Concepto rector **«Una sola dirección»**: la diagonal de 45° organiza composición, color, movimiento y espacio | [REC] ⏳ | §1 | El concepto como criterio de todo el sistema |
| C2 | **Secuencia cromática A:** Hero cream → Servicios violet → Método cream-warm → Sistemas ink → Contacto lime → Footer ink | [REC] ⏳ | §5.3 | La secuencia, B descartada, y los neutros `#1A1A1A` y `#E6E1D5` (§5.1) |
| C3 | Solo isotipo oficial (3 barras) y wordmark SVG oficial con sus paths; nunca reconstruidos como texto; sin rotación ni deformación; traslación por su eje | [APROBADO] doc 21 §3–5 | §4 | — |
| C4 | Asimetría por defecto; simetría solo con una razón visual, funcional o narrativa escrita | [REC] ⏳ | §7.3 | La regla (sustituye la prohibición del 6+6) |
| C5 | **Una sola experiencia 3D**, en el hero; Sistemas con SVG, HTML y datos reales | [REC] ⏳ | §9.4.2, §11.1 | El alcance del 3D |
| C6 | La escultura es **el isotipo oficial extruido** desde `bar-1..3` | [REC] ⏳ | §4, §11.2 | Sustituir la lectura del «módulo» de la revisión 1 |
| C7 | **Cámara fija**, sin órbita; la profundidad sale de luz, materiales, perspectiva y el movimiento permitido de las piezas | [APROBADO] (resolución del 2026-11-03) | §4, §11.2 | — |
| C8 | Despiece al hacer scroll **solo por traslación sobre el eje de 45°**; sin separación en Z | [APROBADO] (resolución del 2026-11-03) | §4, §11.3 | — |
| C9 | Sin loader, sin pantalla negra, sin espera; **H1 completo, estático y legible desde el primer frame** | H1 visible: [APROBADO] doc 21 §11 · sin animación: [REC] | §10.2 | Que el H1 no tenga ninguna animación |
| C10 | Estados de Sistemas: etiqueta en cream y color solo como indicador; violet nunca como texto pequeño | [REC] (aplica doc 21 §8) | §5.3, §9.4.2 | El mapeo de indicadores |
| C11 | **Los Fibos en Sistemas como SIS-08**, caso completo, con el resumen técnico como fuente factual válida; numeración SIS-09 Bloom Undies y SIS-10 WATERLÜ | [APROBADO] (tu instrucción y resolución del 2026-11-03) | §9.4.1, §9.4.3 | — |
| C12 | Título, descripción editorial, capacidad 4, diagrama y glosa de Los Fibos | [REC] ⏳ (la inclusión del proyecto y la fuente están aprobadas en C11; estos elementos editoriales no) | §9.4.3 | Título, descripción, capacidad, diagrama y glosa |
| C13 | Composición por sección (matriz de Servicios, escalera de Método, espina de Sistemas, cartel de Contacto) | [REC] + [HIP] en los gestos | §7.6, §9 | Como punto de partida de F1 |

### 22.2 Decisiones técnicas

| ID | Decisión | Estado | § | Qué apruebas |
|---|---|---|---|---|
| T1 | Motion: **CSS** de base → **Motion** para interacciones y springs → **three.js diferido** para el hero → **GSAP** solo como alternativa futura ante una necesidad concreta | [REC] ⏳ | §12.1, §12.2 | La arquitectura |
| T2 | **JS inicial vanilla, sin librerías**; Motion y three solo con `import()` | [APROBADO] doc 21 §19 (corrige la revisión 1) | §12.1, §16 | — |
| T3 | Retícula: `--max` de 1440, márgenes de `clamp(16px, 4vw, 64px)`, 4/8/12 columnas, medianil por tramo y tracks `minmax(0, --track-max)` con margen compensado | [REC] ⏳ | §7.2 | La fórmula y la tabla verificada |
| T4 | `clip-path` y `filter` sin garantía de compositor: cada efecto se mide (traza, Paint Flashing, navegadores reales, FPS y GPU) y se sustituye por un corte si no pasa | [REC] | §5.4, §21 (16) | Los criterios |
| T5 | Three.js: **excepción condicionada** con techo de 150 KB gzip sobre el **chunk final completo**; si B (WebGL2 SDF) iguala con un coste sustancialmente menor, **gana B**; fallback estático siempre | [REC] + [HIP] ⏳ | §11.5 | Las condiciones de la excepción |
| T6 | `requestIdleCallback` con fallback a `setTimeout`; ningún contenido esencial depende de él | [REC] | §10.2 | — |
| T7 | `animation-timeline` siempre bajo `@supports`, con fallback funcional y verificado en los navegadores objetivo | [REC] | §12.1, §21 (17) | — |
| T8 | **Retirar Lenis** | [REC] ⏳ | §12.2, §16.3 | La retirada |
| T9 | **Retirar ClientRouter**, coordinado con los 6 listeners de `astro:page-load`, el estado de página y `/bot` | [REC] ⏳ | §16.3 | La retirada y su orden |
| T10 | Evaluar **Astro 7** en una rama independiente (dependencias, Netlify SSR, rutas API, `/bot`, navegación, build, regresión); **no bloquea F1** | [REC] ⏳ | §16.3, §20 | Abrir la rama en F2 |
| T11 | Dependencias: lo que llega al bundle va en `dependencies` cuando se importe desde `src/`; QA, tipos y laboratorio en `devDependencies` | [REC] ⏳ | §15.2 | La regla (aplicada en F3) |
| T12 | Cifras de Motion: **5.80 KB medido** para el conjunto recomendado, en un chunk diferido | Medido | §15.1.1 | — |

### 22.3 Contradicciones resueltas en la auditoría (2026-11-03)

| # | Tema | Resolución |
|---|---|---|
| 1 | Despiece en Z frente a doc 21 §5 | **Sin separación en Z.** El despiece se hace solo por traslación sobre el eje de 45° (§4, §11.3) |
| 2 | Órbita de cámara | **Cámara fija**, sin órbita (§4, §11.2) |
| 3 | Fuente factual de Los Fibos | El resumen técnico es una fuente válida. La ficha en `project-content/` se podrá crear en la fase de contenido (§9.4.3) |
| 4 | Numeración SIS | **SIS-08 Los Fibos, SIS-09 Bloom Undies y SIS-10 WATERLÜ** (§9.4.1) |
| 5 | Copy del hero | Prevalece doc 21: se conservan el subtítulo de doc 12 y «Ver cómo funciona», que no están pendientes (§10.1) |

**Sigue abierto, sin contradicción documental:** el estado de Los Fibos. «Operativo» queda pendiente de confirmación y debe verificarse antes de publicar la ficha (P15).

### 22.4 Siguen pendientes (⏳, sin recomendación cerrada)

| # | Decisión | Estado |
|---|---|---|
| P1 | **Instrument Sans o Archivo** | [HIP] A/B visual real con la misma composición, textos y tamaños (§6.3). Si gana Archivo, hay que verificar el *Reserved Font Name* antes de recortar ejes |
| P3 | Etiqueta y microcopy de audiencia del hero | ⏳ (doc 21 §11) |
| P4 | CTA primario del hero: «Ver proyectos» o «Ver sistemas» | ⏳ (doc 21 §15). «Solicitar auditoría» es solo una exploración no aprobada. «Ver cómo funciona» no está en discusión |
| P5 | Copy de Contacto | ⏳ |
| P6 | Dominio definitivo (`verk.mx` no resuelve) | ⏳ Bloquea producción |
| P7 | WhatsApp y canal de contacto (Netlify Forms o email) | ⏳ Bloquea producción. Hasta entonces, ningún `href` falso |
| P8 | Páginas legales y sus contenidos | ⏳ Bloquea producción |
| P9 | Inglés | Fuera del alcance inicial; no descartado |
| P10 | `/llms.txt` | Pospuesto |
| P11 | Reloj real y bloque «Verk es a/b/c» | Pospuestos |
| P12 | Toggle lista ↔ retícula en Sistemas | Fuera de la v1 |
| P13 | Node | Verificar dentro de la rama de Astro 7 (§16.3). Hoy no hace falta subirlo |
| P14 | URL pública estable de DocLink, o quitar el enlace | ⏳ |
| P15 | Los Fibos: confirmar el estado «Operativo» antes de publicar la ficha; confirmar la glosa y la URL (§9.4.3) | ⏳ Confirmación. No se añade un quinto estado |
| P16 | Logotipo combinado | No existe (doc 21 §4); no se propone |

### 22.5 Riesgos técnicos

| # | Riesgo | Probabilidad | Mitigación |
|---|---|---|---|
| R1 | El chunk 3D final supera los 150 KB (three sintético ya suma 144.7) o degrada el INP en móviles modestos | **Alta** (techo) / Media (INP) | Medir en F1 sobre `dist/`; control B; carga tras LCP e idle; niveles de dispositivo; póster |
| R2 | La escultura se lee como «3D genérico de agencia» | Media | Isotipo oficial, cámara fija ortográfica, cotas, materiales mate sobre cream; revisión con `impeccable critique` |
| R3 | GSAP, propietario y revocable | Baja | Fuera de la base; solo como alternativa futura y aislado en un módulo |
| R4 | Scroll-driven CSS sin soporte o con diferencias entre navegadores | Media | `@supports`, estado final estático y verificación en los navegadores objetivo (§21, criterio 17) |
| R5 | Sin View Transitions entre documentos en Firefox | Segura | Navegación normal, degradación aceptable |
| R6 | Instrument Sans sin peso > 700 limita el display | Media | A/B con Archivo |
| R7 | Copiar shaders con licencias restrictivas (lygia, Book of Shaders) | Baja | Prohibido; solo código propio o MIT |
| R8 | Datos de Sistemas desactualizados o URL frágiles (DocLink, Los Fibos) | Media | Content collection única; revisión de URL antes del deploy |
| R9 | Rompe-retícula que provoca scroll horizontal | Media | Fórmula de §7.2, `min-width: 0`, `overflow-x: clip` y la prueba automática en 5 anchos |
| R10 | Astro 6.4 con avisos de seguridad mientras dura el rediseño | Alta | Evaluación de Astro 7 en F2, en paralelo a F1 y antes de construir sobre `src/` |
| R11 | Retirar ClientRouter sin migrar los listeners de `astro:page-load` deja el nav y los scripts sin inicializar | Alta si no se coordina | Checklist de §16.3 y QA de regresión, `/bot` incluido |
| R12 | `clip-path` o `filter` en superficies grandes provoca pintura por frame | Media | Criterios de §5.4; sustitución por corte duro |

---

*Fin del documento 22, revisión 2. No se ha implementado nada. Siguiente paso: tu revisión de la tabla de §22.*
