# Verk — Brand Lock v2

**Documento 21 · 2026-11-03 · Estado: VIGENTE (con aprobaciones pendientes marcadas ⏳)**
Fuentes: docs 10, 11, 12, 16 y 18, y `VERK-REDESIGN-AUDIT.md`. Este documento no borra los documentos anteriores: los reemplaza donde lo indica (§20).

Marcas usadas en el documento:
- **[LOCK]**: decisión cerrada.
- **[EXP]**: territorio de experimentación. Se prueba en `lab/` y solo pasa al sitio con aprobación.
- **⏳**: aprobación pendiente.

---

## 1. Propósito y autoridad

1. **Orden de autoridad.** Este documento es la autoridad visual de Verk:
   - **doc 21 > doc 16 (Sistemas) > doc 12 (copy del hero) > doc 11 > docs 01–10, 17–20.**
   - Si un documento anterior contradice a este, gana este.
   - Si este documento calla sobre algo, sigue vigente el anterior, salvo que la regla aparezca como obsoleta en §20.
2. **Por qué existe.** La auditoría (`VERK-REDESIGN-AUDIT.md` §0) comprobó que la identidad documentada no coincidía con la real:
   - El isotipo real tiene 3 barras; los documentos y `Isotipo.astro` describen 2 paralelogramos.
   - El wordmark dibujado nunca se usó.
   - La tipografía de doc 11 (Neue Haas) nunca se cargó.
3. **Filosofía de esta versión.** *Experimentar ampliamente, seleccionar rigurosamente.* Una regla histórica solo se conserva si protege algo real: reconocimiento de marca, accesibilidad, rendimiento o conversión.
4. **Para agentes.** `CLAUDE.md` resume este documento para el trabajo diario. Si los dos difieren, gana este documento.

## 2. Posicionamiento y territorio creativo

- **Qué es Verk [LOCK].** Un **estudio de infraestructura digital**, no una agencia ni un freelancer (doc 01). Su oferta es la reconstrucción de la infraestructura digital del negocio, no "una página web" (`03-verk-target-market.md` l.75).
- **Territorio [LOCK].** *La Obra como Tensión* (doc 11, Part 3): precisión de ingeniería y oficio creativo en el mismo gesto.
- **Registro nuevo [LOCK]: indie, geek, editorial, experimental, sofisticado.**
  - **Indie:** hecho por personas con criterio propio, no por una plantilla corporativa.
  - **Geek:** el sistema se deja ver (diagramas, datos, anotaciones técnicas).
  - **Editorial:** jerarquía de revista, ritmo y silencio.
  - **Experimental:** interacciones que solo podría construir alguien que construye sistemas.
  - **Sofisticado:** todo es deliberado (doc 11, Regla 10, se conserva).
- **Límite comercial [LOCK].** La audiencia son decisores B2B: fundadores, directores y socios (doc 03 de mercado). Para el sector legal, el registro es el de un "memorándum de consultoría", nunca agresivo (l.423). Lo experimental nunca puede costar claridad, velocidad ni confianza. Verk vende rendimiento (Core Web Vitals, l.64 y l.87), así que el sitio debe ser la prueba.
- **Idioma [LOCK].** El sitio está en español. ⏳ La versión en inglés queda pendiente: los compradores de logística son anglófonos (doc 03, Q20).
- **Contenido [LOCK].** Nunca se inventan clientes, métricas, testimonios, dominio, teléfono ni credenciales. Un dato sin fuente no se publica.

## 3. Isotipo oficial: tres barras a 45°

**Fuente de verdad [LOCK]:**
- Original: `public/svg's/isotipo.svg`.
- Versión limpia para trabajar: `lab/brand/isotipo.svg` (generada con `lab/brand/flatten-potrace.py`; fiel al original, verificado por render).

**Geometría [LOCK]:**
- **Tres barras de extremos redondeados**, todas paralelas y orientadas a **45°**, de abajo a la izquierda hacia arriba a la derecha.
- Ninguna barra rota respecto de las otras.

| Clase | Barra | Caja en el SVG original (unidades del viewBox 1254) |
|---|---|---|
| `bar-1` | Larga, superior izquierda | x 409–757, y 227–674 (348 × 447) |
| `bar-2` | Corta, superior derecha | x 714–964, y 352–576 (250 × 224) |
| `bar-3` | Inferior | x 459–797, y 695–954 (338 × 259) |

**SVG limpio:**
- `viewBox="0 0 567 739"`: recorte con 6 u de respiro y proporción de aproximadamente 0.77 : 1, vertical.
- `fill="currentColor"`.
- Un `<path>` por barra, con las clases de la tabla y coordenadas absolutas, sin `transform`.

**Significado [LOCK, sustituye doc 11 Part 5]:**
- Tres piezas distintas que comparten **una sola dirección**. Es la definición de sistema que usa Verk: partes independientes con una trayectoria común.
- El vector diagonal ↗ es el movimiento de la marca.
- Ya no aplica "dos formas que se cruzan" ni "el hueco entre las dos formas".

**Color [LOCK]:**
- El isotipo independiente es **violet** (`public/images/isotipo.png`).
- También puede ir en ink, cream o lime, siempre con el contraste de §8.
- Nunca va en degradado ni con contorno añadido, salvo en la animación de trazado de §5.

## 4. Wordmark oficial

**Fuente de verdad [LOCK]:** `public/svg's/logo-simple.svg`. Versión limpia: `lab/brand/wordmark.svg`.

- `viewBox="0 0 902 217"`, con proporción de aproximadamente **4.16 : 1**.
- Es un logotipo dibujado, no una fuente: **jamás se compone como texto vivo**. Esto corrige el estado actual del nav y el footer, que escriben `verk` en la fuente del sistema.

**Orden de los paths [LOCK]:**
- El archivo original los guarda en orden **k, e, v, r**.
- La versión limpia los reordena a orden de lectura:

| Orden | Clase | Letra | Nota |
|---|---|---|---|
| 1 | `l-v` | v | |
| 2 | `l-e` | e | 2 subpaths (contraforma, bobinado inverso con `nonzero`; no cambiar `fill-rule`) |
| 3 | `l-r` | r | |
| 4 | `l-k` | k | Es la letra más alta: su asta define la línea superior de la caja |

**Uso [LOCK]:**
- Minúsculas siempre (doc 11, Regla 7, se conserva).
- Accesibilidad: el `<svg>` lleva `role="img"` y `aria-label="verk"`. Dentro de un enlace, el nombre accesible lo da el enlace (`aria-label="verk — inicio"`) y el SVG va con `aria-hidden`.
- Respiro mínimo alrededor del wordmark: la altura de la "e".
- Tamaño mínimo: 64 px de ancho en pantalla.
- El logotipo combinado (wordmark e isotipo juntos) no existe como archivo oficial. ⏳ Si se necesita, se diseña y se aprueba; no se improvisa.

## 5. Reglas de uso y animación de los SVG

**Implementación [LOCK]:**
- Los SVG que se animan van **inline**, como componentes Astro (`Isotipo.astro` y `Wordmark.astro`, ambos por construir).
- `<img>` solo se usa para usos estáticos: favicon, OG o correo.
- Se cargan desde `lab/brand` o un futuro `src/assets/brand`, nunca dibujados a mano.

**Permitido [EXP, con estos límites]:**

| Técnica | Regla |
|---|---|
| Traslación por barra | Siempre sobre el eje de 45° de la marca (`translate(d, -d)` o `translate(-d, d)`), con `transform-box: fill-box` |
| Ensamblaje | Las barras llegan desde fuera de cuadro por su eje y se asientan |
| Stagger | Por barra (1-2-3) o por letra (v-e-r-k), con 30–80 ms entre elementos (§13) |
| Trazado | `stroke-dasharray` sobre el contorno y después el relleno. Solo en momentos de marca, no en la interfaz |
| Opacidad y máscara | Barras como máscara (`clipPath`) de imagen o color, y la barra como ventana |
| Escala uniforme | Solo en entradas, de 0.9 a 1, nunca desde 0 |
| Ligado al scroll | Con progreso continuo y reversible |

**Prohibido [LOCK]:**
- **Rotar** (doc 11, Regla 3, se conserva, ahora sobre las barras).
- Deformar: escalar en un solo eje, sesgar o hacer morph entre paths.
- Separar las barras fuera de su eje de 45°.
- Recolorear barras sueltas con gradientes.
- Animar la marca en bucle infinito sin control del usuario. Un *idle* de marca solo se permite si dura menos de 5 s o se puede pausar (WCAG 2.2.2).

**Motion propio de la marca:**
- Hover del logo: las barras se desplazan entre 2 y 4 px por su eje y vuelven (sustituye la deriva de 2 px de dos formas de doc 11).
- Loader, si alguna vez hace falta: las barras avanzan por su eje en secuencia 1-2-3.

## 6. Sistema tipográfico ⏳

**Estado:**
- **Instrument Sans** es la **candidata aprobada para experimentación**, no una elección cerrada. ⏳ Su aprobación final llega después de probarla en los prototipos del hero.
- **Geist Mono [LOCK]** es la tipografía técnica.

**Instrument Sans: hechos verificados** (paquete `@fontsource-variable/instrument-sans@5.3.0`, inspeccionado con fontTools):

| Aspecto | Dato |
|---|---|
| Licencia | **SIL OFL 1.1** ("Copyright 2022 The Instrument Sans Project Authors"). Uso comercial, autoalojamiento y subset permitidos. No se puede vender la fuente sola |
| Ejes variables | **wght 400–700** y **wdth 75–100**, en normal e itálica |
| Límites | **No hay 300 ni 800/900.** La jerarquía de "Black 900" de doc 11 desaparece: el énfasis máximo se logra con 700, el ancho condensado y la escala |
| Peso del archivo (latin, wght + wdth) | normal 57 KB, itálica 62 KB, en woff2. Solo wght: 30 KB |
| Español | Subset latin completo: á é í ó ú, Á É Í Ó Ú, ñ Ñ, ü Ü, ¿ ¡, « », " " ' ', — –, ·, €, % # @ & |
| Faltan | **→ ←** (sí incluye ↓ ↑). Las flechas se dibujan en SVG o en Geist Mono |
| OpenType | `liga`, `locl`, `pnum`, **`tnum`** |

**Specimen:** `lab/type-specimen/index.html` (servir con `npm run lab`). Captura de referencia: `lab/type-specimen/specimen-1440.png`.

**Sistema [EXP hasta la aprobación de la familia]:**

| Rol | Familia | Configuración |
|---|---|---|
| Display | Instrument Sans | 600–700, wdth 75–100, tracking de −0.02 a −0.05em, interlineado 0.9–1.05. **El ancho condensado es la herramienta de carácter**, no un peso extra |
| Titulares | Instrument Sans | 600, wdth 90–100, interlineado 1.05–1.15 |
| Texto | Instrument Sans | 400 (500 para énfasis), wdth 100, 16–20 px, interlineado 1.5–1.6, medida de 60–70 caracteres |
| Técnica | **Geist Mono [LOCK]** | 400/500. Para etiquetas de sección, números, métricas, fechas, estados, capas de arquitectura y anotaciones. Es la voz geek |

**Reglas [LOCK]:**
- Solo dos familias.
- Se cargan solo woff2 latin, autoalojados.
- Se hace `preload` únicamente de la display.
- `font-display: swap`, con fallback ajustado mediante `size-adjust` para evitar CLS.
- Nada en base64.
- Geist Mono se importa **una sola vez** (corrige el import doble que señala la auditoría).
- `lang="es"`, `hyphens: auto` en el texto corrido, `text-wrap: balance` en los titulares.

## 7. Paleta y reglas BOLD

**Colores [LOCK], sin cambios de valor:**

| Token | Hex | Rol |
|---|---|---|
| Ink | `#0F0F0F` | Estructura y texto |
| Cream | `#F0EEE9` | Superficie clara. **Nunca `#FFFFFF`** (doc 11, Regla 1, se conserva) |
| Violet | `#6B6AF4` | Inteligencia o IA, isotipo y **superficie protagonista** |
| Lime | `#BFEA00` | Acción y **superficie protagonista** |

**Neutros de soporte [LOCK]:**
- Superficie oscura: `#111111`.
- Texto secundario sobre claro: **`#5C5C5C`**.
- Texto secundario sobre oscuro: **`#8C8C8C`**.
- Los grises de §8 que no pasen AA salen del sistema.

**Reglas BOLD [LOCK, sustituyen doc 11 Reglas 2 y 8 y Part 9 #19]:**
1. **Violet y lime pueden protagonizar secciones completas como superficie.** El límite antiguo de "lime 3 veces por página" queda derogado.
2. **Lime sigue significando acción**, pero lo que señala la acción es su *función* y no solo el color:
   - Fuera de una superficie lime, el botón primario es lime.
   - **Dentro de una sección lime, el botón primario se invierte a ink** (pastilla ink con texto lime o cream).
   - Lime nunca se usa como color de texto sobre cream (1.21:1).
3. **Una superficie protagonista por sección.** Una sección es cream, ink, violet o lime. El otro acento puede aparecer como señal (un botón o un dato), nunca como segunda superficie.
4. **Secciones adyacentes nunca comparten superficie.** Se conserva el principio de doc 18 de que cada sección es un capítulo.
5. **Sin degradados CSS decorativos como fondo.** Doc 11, Regla 8, se conserva para `linear-gradient` y similares.
   - [EXP] Se permiten **campos generativos** (shader, ruido, grano o dither) construidos *solo* con los cuatro colores de la paleta, si cumplen el rendimiento de §19 y tienen aprobación por pieza.
6. **Grano de ruido:** opcional ([EXP]), ya no es firma obligatoria (doc 11, Part 9 #3).

## 8. Contraste y combinaciones permitidas

Valores calculados con la fórmula WCAG 2.x. "Grande" significa 24 px, o 18.66 px en negrita.

| Texto \ Superficie | Cream | Ink / #111 | Violet | Lime |
|---|---|---|---|---|
| **Ink** | 16.53 AAA | — | **4.56 AA** | 13.68 AAA |
| **Cream** | — | 16.53 AAA | 3.63 solo grande | **1.21 PROHIBIDO** |
| **Violet** | 3.63 solo grande o UI | 4.56 AA (sobre #111: 4.49, solo grande) | — | 3.00 solo grande o UI |
| **Lime** | 1.21 PROHIBIDO | 13.68 AAA | 3.00 solo grande o UI | — |
| `#5C5C5C` (secundario claro) | 5.77 AA (cream-warm 5.13) | — | — | — |
| `#8C8C8C` (secundario oscuro) | **2.90 PROHIBIDO** | 5.62 AA | — | — |
| `#404040` | 8.94 AAA | — | — | — |

**Consecuencias [LOCK]:**
- **Sección violet:** todo el texto normal va en **ink**. El cream solo se usa en display de 24 px o más. No hay gris secundario que pase AA sobre violet, así que la jerarquía se construye con tamaño, peso y Geist Mono, no con grises.
- **Sección lime:** solo texto ink. Los secundarios usan `#404040` o ink en peso 400.
- **Ink sobre violet** es la combinación textual de la marca en BOLD.
- Los elementos no textuales (bordes de foco, iconos, gráficos) necesitan 3:1 como mínimo (WCAG 1.4.11).
- `#8C8C8C` sobre cream queda prohibido para texto. Era el color de las etiquetas y los captions actuales.

## 9. Sistema de grids editoriales

**Base [LOCK]:**
- Unidad de 4 px y ritmo de 8 px.
- Márgenes: `clamp(16px, 4vw, 64px)`.
- Contenido máximo de 1440 px, con salidas a sangre completa permitidas.

| Viewport | Columnas | Medianil |
|---|---|---|
| ≥ 1024 | 12 | 24–32 px |
| 768–1023 | 8 | 20–24 px |
| < 768 | 4 | 16 px |

**Editorial [EXP]:**
- Se permiten grids asimétricos con líneas con nombre (`grid-template-columns: [full-start] … [content-start] …`), columnas vacías intencionadas, solapes, texto que cruza la línea de columna y cajas que "rompen" el grid.
- **Condición [LOCK]:** romper el grid es una decisión explicable en una frase (doc 11, Regla 10, se conserva) y nunca provoca scroll horizontal. Verificación obligatoria: `scrollWidth - clientWidth === 0` a 390 y 1024 px.
- **La diagonal de 45° del isotipo es la línea compositiva secundaria** del sistema: cortes, máscaras y transiciones.

## 10. Dirección de arte: indie y geek

**Sí [EXP]:**
- **Anotación técnica visible:** etiquetas en Geist Mono, coordenadas, números de sección (`01/06`), estados (`OPERATIVO`), versiones y marcas de tiempo *reales*.
- **Diagramas como imagen principal:** la ArchitectureStrip evoluciona a un diagrama vivo (petición → lógica → datos → IA).
- **El grid visible como ornamento ocasional:** líneas de 1 px y cruces de registro.
- **Tipografía como imagen:** wordmark a escala de viewport y titulares condensados enormes.
- **Contraste de escala extremo:** 160 px junto a 12 px.
- **El "antes" presente** (doc 11, Part 9 #20, se conserva): el problema mostrado (un sitio lento, un WhatsApp caótico) con *material real o explícitamente ilustrativo*, nunca falsificado.
- **Humor seco y precisión:** microcopy honesto, sin hype.

**No [LOCK]:**
- Estética de plantilla SaaS: tarjetas glassmorphism, gradientes de "IA", iconos 3D genéricos, ilustraciones de stock.
- Muros de logos de clientes.
- Métricas inventadas.
- Emojis como recurso gráfico.

## 11. Hero: composición y principios

**Copy [LOCK] (doc 12, Part 9):**
- "Construimos sistemas. No sitios.", en dos líneas y **con puntos**. Queda resuelta la contradicción con doc 11, Part 9 #4: gana doc 12.
- El subtítulo y "Ver cómo funciona" se conservan.
- ⏳ El microcopy de audiencia ("clínicas, despachos…") se revisará contra el piloto real (logística B2B, `04-denue-findings`).
- ⏳ "Ver proyectos" frente a "Ver sistemas": ver §15.

**Principios [LOCK]:**
1. **El titular es visible desde el primer frame.** Se anima con máscara o `clip-path` sobre texto ya pintado, nunca desde `opacity: 0` total, porque así el LCP no espera a la animación.
2. **El CTA es usable en menos de 1 s.** La secuencia completa del hero dura **1.2 s o menos** (sustituye los 5.6 s actuales y el "1200 ms entre elementos" de doc 11, Part 4).
3. **La marca real es el objeto compositivo:** isotipo a gran escala o wordmark a ancho de viewport. Doc 11, Part 9 #17, se conserva con la geometría nueva.
4. Un solo gesto de entrada memorable, por ejemplo el ensamblaje de las 3 barras. No hay que sumar efectos.
5. **[EXP]** Fondo reactivo (cursor o scroll) solo si respeta §19 y se degrada a estático.

## 12. Cursor e interacciones

**[LOCK]:**
- **El cursor nativo nunca se oculta globalmente.** `cursor: none` queda prohibido en enlaces, botones y campos.
- Cualquier cursor propio es un *acompañante* (seguidor, etiqueta o marca) y solo aparece con `(hover: hover) and (pointer: fine)` y sin `prefers-reduced-motion`.
- Sus bucles de `requestAnimationFrame` **se detienen cuando el cursor está quieto**.
- Las respuestas al cursor son sutiles (doc 11, Part 8, se conserva): desplazamiento magnético de 6 px como máximo y nada que persiga agresivamente.
- Todo `:hover` tiene equivalente en `:focus-visible`.
- `:active` aplica `scale(0.97)` en botones (Emil).
- No se anima nada que se dispare con teclado de forma repetida (Emil, tabla de frecuencia).

**[EXP]:** cursor como barra del isotipo que se orienta a 45°, etiquetas contextuales ("ver sistema") y efectos de imán en CTA.

## 13. Sistema de motion (referencia: Emil Kowalski)

Las skills `emil-design-eng`, `animate`, `review-animations` y `animation-performance` están instaladas en `.claude/skills/` y son la referencia operativa.

**Duraciones por nivel [LOCK, sustituye doc 11 Regla 5, "nunca menos de 300 ms"]:**

| Nivel | Ejemplos | Duración | Easing |
|---|---|---|---|
| Respuesta | `:active`, pulsación, toggle | 100–160 ms | ease-out |
| Interfaz | Hover, menú, disclosure, tooltip | 150–300 ms (las salidas, más cortas que las entradas) | `cubic-bezier(0.23, 1, 0.32, 1)` |
| Narrativa | Reveals de sección, momentos de marca | 400–900 ms | ease-out-expo `cubic-bezier(0.16, 1, 0.3, 1)` |
| Movimiento en pantalla | Ensamblajes y traslados largos | 500–900 ms | `cubic-bezier(0.77, 0, 0.175, 1)` |
| Ligado al scroll | Pinning, scrub y color | Sin duración: sigue al scroll | Lineal o mapeado |

**Reglas [LOCK]:**
- **Nunca ease-in en llegadas** (doc 11 y Emil coinciden).
- Nunca `transition: all`.
- Nunca `scale(0)`; el mínimo es 0.9 con opacidad.
- **Stagger de 30–80 ms** que nunca bloquea la interacción.
- Las interacciones de UI se hacen con **transitions** (interrumpibles), no con keyframes.
- Se usan springs en gestos y en todo lo interrumpible, con rebote sutil.
- Las entradas recorren entre 8 y 32 px (de doc 11 se conserva el máximo de 32).
- **Frecuencia:** lo que se usa cien veces no se anima; lo raro puede deleitar.
- **Un solo gesto memorable por sección.** El tempo cambia entre secciones (doc 18, Part 9, se conserva).
- Solo se animan `transform`, `opacity`, `clip-path` y `filter` (blur de 20 px como máximo).
- Las propiedades de layout no se animan en bucles.
- **`prefers-reduced-motion`:** todo llega en su estado final; el pinning pasa a flujo normal; los vídeos y shaders quedan en un frame estático.

**Herramienta por caso [LOCK]:**
1. **CSS primero:** transitions, keyframes y `animation-timeline: view()` como mejora progresiva bajo `@supports`.
2. **Motion o WAAPI** para springs e interrupciones.
3. **GSAP + ScrollTrigger** solo para pinning y scrub narrativo. Se carga con `import()` diferido.
4. **Three.js y shaders** solo en piezas aprobadas (§19).
5. **Un único reloj:** si coexisten Lenis y GSAP, `gsap.ticker` gobierna a Lenis. Cada animación con JS tiene su `cleanup`.

## 14. Comportamiento cromático por sección

**[LOCK]:**
- Cada sección declara su superficie con `data-surface="cream|ink|violet|lime"`.
- El header lee esa superficie (§16).
- Dos secciones adyacentes nunca son iguales (§7.4).

**Transiciones [EXP]:**
- Corte duro: es el valor por defecto y sigue siendo válido.
- Barrido diagonal a 45° (la geometría del isotipo) con `clip-path`, ligado al scroll.
- Cambio de superficie fija con barras que cruzan el viewport.
- **Nunca degradados entre superficies** (§7.5).

**Secuencia [EXP] ⏳:** la decidirán los prototipos de secciones cromáticas. Punto de partida para probar: cream (hero) → violet (servicios) → cream (método) → ink (sistemas) → lime (CTA) → ink o cream (footer).

## 15. Sistema de proyectos

**[LOCK], heredado de doc 16:**
- El nombre de la sección es **"Sistemas"**.
- La taxonomía tiene 6 capacidades.
- Los 4 estados son Operativo, En Evolución, Investigación y Desarrollo Activo.
- Los contenidos factuales están en `docs/project-content/*.md`.
- No se inventan clientes ni resultados.
- **El nav dice "Sistemas"**, no "Proyectos": se corrige la incoherencia de la auditoría §4.5.
- ⏳ El CTA del hero "Ver proyectos" queda bloqueado por doc 12 hasta una revisión de copy.

**Presentación [EXP]:**
- Showcase como pieza central: pinning, diagrama de arquitectura que se construye y cambio de sistema ligado al scroll.
- Logos en SVG cuando existan; si no, en raster optimizado por `astro:assets` al tamaño mostrado. Hoy hay PNG de 1 MB mostrados a 70 px.
- Máscara con las barras del isotipo.
- Estados en Geist Mono.
- ⏳ Las URL de los proyectos deben ser públicas y estables. La de DocLink es hoy un preview de Vercel que expone un usuario.

## 16. Header y footer

**Header [LOCK]:**
- **Se conservan la estructura y el comportamiento general:** píldora flotante centrada, wordmark, links, CTA, y en móvil toggle con overlay y ocultación al hacer scroll hacia abajo.
- Cambios obligatorios:
  - El **wordmark SVG** sustituye al texto.
  - La píldora tiene una variante por cada superficie (`cream`, `ink`, `violet` y `lime`), y el texto mantiene el contraste de §8 en todas.
  - El estado activo funciona de verdad (hoy `.is-active` es CSS muerto).
  - Sin retención de 5.8 s.
  - El label "Sistemas".
- [EXP]: material, desenfoque, microinteracciones y morph del toggle.
- Límite de rendimiento: `backdrop-filter` de 12 px como máximo y nunca en el overlay a pantalla completa en móvil.

**Footer [LOCK]:**
- Abre con una frase declarativa (doc 11, Part 9 #15, se conserva).
- Wordmark SVG a gran escala permitido.
- Los enlaces legales solo aparecen cuando existan las páginas.
- **WhatsApp solo con número real** (⏳ número pendiente).
- Nada de `href` placeholder en producción.

## 17. Responsive

**[LOCK]:**
- Breakpoints de referencia: **390 · 768 · 1024 · 1440 · 1920**.
- Se permiten container queries para los componentes.
- En móvil la composición se recompone, no se encoge (se conserva el principio de doc 19).
- Áreas táctiles de 44 × 44 px como mínimo.
- `safe-area-inset-*` en todos los elementos fijos.
- `overflow-x: clip` en lugar de `hidden`, porque `hidden` rompe `sticky` y pinning.
- En móvil, el motion es más corto y más simple; nada de efectos de cursor.
- QA obligatoria en 1440, 768 y 390 (`npm run qa`).

## 18. Accesibilidad

**[LOCK] WCAG 2.2 AA:**
- **Contraste:** según §8.
- **El contenido es visible sin JavaScript.** Los estados ocultos de los reveals solo aplican bajo `.js` (corrige la auditoría §4.8).
- **Movimiento:** `prefers-reduced-motion` se respeta en todo. Cualquier cosa que se mueva más de 5 s es pausable (2.2.2).
- **Teclado:** foco visible con 3:1 como mínimo, orden lógico y skip-link. Los overlays tienen foco atrapado, `inert`, cierre con Escape y devuelven el foco al cerrarse.
- **Estructura:** jerarquía de encabezados real.
- **SVG:** los decorativos llevan `aria-hidden`; los de marca, nombre accesible.
- **Imágenes:** con `alt` real.
- **Idioma:** `lang` en los fragmentos en inglés.
- **Canvas y WebGL:** son decorativos (`aria-hidden`) o tienen una alternativa textual equivalente.
- **Verificación:** `npm run qa:a11y` (axe-core) y teclado manual.

## 19. Rendimiento

**Presupuestos [LOCK]**, medidos con `npm run qa:lighthouse` y `npm run qa:perf`:

| Métrica | Presupuesto |
|---|---|
| LCP (móvil, 4G) | < 2.5 s |
| CLS | < 0.1 |
| INP | < 200 ms |
| Lighthouse | rendimiento ≥ 90 en móvil y ≥ 95 en escritorio; accesibilidad ≥ 95 |
| JS inicial | ≤ 20 KB gzip |
| JS diferido por sección | ≤ 60 KB gzip |
| CSS crítico | ≤ 15 KB gzip |
| Fuentes | ≤ 2 archivos precargados, ≤ 120 KB en total |

**Reglas [LOCK]:**
- Astro estático, **sin framework de UI en el cliente** salvo que una isla lo justifique por escrito.
- GSAP, Motion y Three se importan solo con `import()` dinámico al acercarse a la sección (`IntersectionObserver` o `requestIdleCallback`), nunca en el entry global.
- **Three.js y shaders:**
  - Se pausan fuera de pantalla y en una pestaña oculta.
  - DPR de 2 como máximo.
  - Respetan `prefers-reduced-motion` y `Save-Data`.
  - Tienen una imagen estática de respaldo.
  - Solo una escena WebGL activa a la vez.
- **Pesos medidos** (esbuild 0.27, minificado y gzip -9, 2026-11-03):

  | Librería | Peso | Encaje en el presupuesto |
  |---|---|---|
  | `motion/mini` (`animate`) | 3.3 KB | Cabe incluso en el JS inicial |
  | `motion` (`animate`, `scroll`, `inView`) | 28.2 KB | Diferido |
  | `gsap` (núcleo) | 27.6 KB | Diferido |
  | `gsap` + `ScrollTrigger` | 45.1 KB | Diferido; cabe en 60 KB |
  | `three` (renderer, escena, cámara, malla y shader mínimos) | **132 KB** | **Excede el presupuesto por sección**: solo con excepción aprobada por pieza, o con un shader WebGL escrito a mano (sin Three) |

  - Todas son ESM y compatibles con Vite/Astro 6 mediante `import()` dinámico; Astro las separa en chunks propios.
  - Licencias: Motion y Three son MIT. GSAP usa la "Standard No-Charge License" de gsap.com: gratuita, plugins incluidos, pero **no es OSI**. Hay que revisar sus términos antes de producción.
- Ningún bucle de rAF permanente.
- `will-change` solo durante la animación.
- Imágenes a través de `astro:assets` (AVIF o WebP) al tamaño mostrado.
- Las dependencias de experimentación son `devDependencies`. **Pasar una al sitio requiere justificar su peso frente a este presupuesto.**

## 20. Reglas que este documento reemplaza

| Regla anterior | Fuente | Estado | Sustituida por |
|---|---|---|---|
| Isotipo de "dos paralelogramos", "el hueco entre las dos formas", trayectorias ↗/↘ | doc 11 Part 5 y Part 9 #2; docs 01, 02, 04, 10 Part 6/7 y 18 Part 4 | **OBSOLETA** | §3 y §5 |
| `src/components/Isotipo.astro` (2 paths dibujados a mano) | código | **OBSOLETO** (no se usa en el rediseño) | `lab/brand/isotipo.svg` |
| Wordmark como texto vivo en el nav y el footer | `Nav.astro`, `Footer.astro` | **OBSOLETO** | §4 |
| Neue Haas Grotesk como primaria; Black 900 | doc 11 Part 6, doc 12 (notas tipográficas), `typography.css` | **OBSOLETA** | §6 (Instrument Sans ⏳) |
| Geist (sans) como primaria | docs 02, 03, 07, 08 y 10 Part 8 #9 | **OBSOLETA** | §6 |
| Regla 2: lime nunca como fondo; lime 3–5 veces por página o "tres como máximo" | doc 11 Part 7, Part 9 #19 y Part 10 | **REEMPLAZADA** | §7 BOLD |
| Regla 5: el motion nunca dura menos de 300 ms | doc 11 Part 10 | **REEMPLAZADA** | §13 (niveles) |
| Hovers de 150–250 ms como máximo; isotipo que "rota" | doc 04 | **REEMPLAZADA / OBSOLETA** | §13 y §5 |
| Isotipo de hero en violet al 8 % como marca de agua | doc 11 Part 4/5 y doc 12 Part 9 | **OBSOLETA** (doc 18 ya la había retirado) | §11 |
| Hero con 1200 ms entre elementos; secuencia de 5.6 s | doc 11 Part 4, `Hero.astro` | **OBSOLETA** | §11 (≤ 1.2 s) |
| Titulares sin punto final | doc 11 Part 9 #4 | **OBSOLETA** | §11 (gana doc 12) |
| Cursor lime que se convierte en anillo; `cursor: none` global | doc 11 Part 9 #6, `motion.css` | **OBSOLETA** | §12 |
| Grano de ruido obligatorio en oscuros | doc 11 Part 9 #3 | **REBAJADA a opcional** | §7.6 |
| Etiqueta de 10–11 px en `#8C8C8C`, NHG Display | doc 11 Part 6 y Part 9 #5, `typography.css` | **REEMPLAZADA** | Etiqueta en Geist Mono ≥ 11 px con contraste AA (§6 y §8). La etiqueta encima de cada titular sigue siendo el recurso por defecto, no una obligación |
| Píldora del nav siempre oscura | doc 11 Part 9 #11 | **REEMPLAZADA** | §16 (variante por superficie) |
| Sitio multipágina /servicios, /trabajo… | doc 05 | **SIN DECIDIR** ⏳ | Una sola página con /bot; páginas de sistema cuando el contenido las justifique |
| Despliegue en Vercel | docs 07 y 08 | **OBSOLETA** | Netlify (URL provisional `https://verk-site.netlify.app/`) |

**Se conservan expresamente** (siguen vigentes):
- Cream nunca blanco.
- Wordmark en minúsculas.
- Ningún titular centrado sobre fondo oscuro, que es el valor por defecto.
- Servicios en dos frases como máximo.
- Todo elemento defendible en una frase.
- Sin degradados CSS decorativos.
- El isotipo no rota.
- Footer declarativo.
- Bordes de 1 px.
- El "antes" presente.
- La taxonomía y los estados de doc 16.
- El copy de doc 12.
- El territorio "La Obra como Tensión".

## Aprobaciones pendientes ⏳

1. Familia tipográfica final (Instrument Sans o alternativa), tras los prototipos.
2. Secuencia cromática por sección (§14).
3. Microcopy de audiencia del hero y "Ver proyectos" frente a "Ver sistemas".
4. Logotipo combinado (wordmark con isotipo): no existe; diseñarlo solo si hace falta.
5. Dominio definitivo, número de WhatsApp y páginas legales (fuera del alcance visual, pero bloquean producción).
6. Versión en inglés.
7. Cada pieza con shader o WebGL que pretenda pasar del laboratorio al sitio.
