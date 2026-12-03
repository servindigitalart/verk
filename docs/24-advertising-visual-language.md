# 24 · Lenguaje visual para publicidad — VERK

> **Qué es este documento:** la identidad visual de VERK, reconstruida desde el repositorio y convertida en un sistema de dirección de arte para generar piezas publicitarias con modelos de imagen. No propone una identidad nueva ni rediseña nada. Documenta lo que existe, con sus fuentes.
>
> **Fecha:** 2026-11-06.
>
> **Autoridad:** doc 21 > doc 16 > doc 12 > doc 11 > docs 01–10 y 17–20 (doc 21 §0). Cuando un documento y el sitio publicado difieren, se prioriza **la implementación real** (`src/`, https://verk-site.netlify.app/) y la diferencia se registra en §16.
>
> **Numeración:** ya existe `docs/24-production-readiness.md`. Este archivo conserva el nombre solicitado y comparte el número, igual que `docs/23-advertising-business-language.md` lo comparte con `23-f3-production-integration.md`.
>
> **Complemento verbal:** `docs/23-advertising-business-language.md` (copy, posicionamiento, tono).

## Estado de cada elemento

Cada elemento lleva una de estas etiquetas:

| Etiqueta | Significado | ¿Se usa en publicidad? |
|---|---|---|
| **[CONSOLIDADO]** | Fijado en doc 21 [LOCK] **e** implementado en producción. | Sí, sin variar. |
| **[APROBADO]** | Implementado y publicado en el sitio, aprobado por el usuario en fases F2–F3. No es una regla de marca de doc 21. | Sí, como recurso. |
| **[DOCUMENTADO]** | Recomendado en doc 21/22 ([REC]/[HIP]/[EXP]), pero no implementado. | Solo como exploración, marcada como tal. |
| **[LAB]** | Prototipo o experimento en `lab/`, fuera del bundle. | No. No es una decisión. |
| **[DESCARTADO/OBSOLETO]** | Reemplazado explícitamente (doc 21 §20) o retirado del sitio. | Nunca. |

---

## 1. ADN visual

**Una frase:** *precisión de ingeniería y oficio creativo en el mismo gesto, organizado por una sola dirección: la diagonal de 45°.*

### Cinco rasgos sin los cuales una pieza deja de ser VERK

1. **Las tres barras a 45°** (isotipo oficial) y la diagonal ↗ que generan.
   - Son el movimiento de la marca.
   - No rotan, no se deforman: se trasladan sobre su eje (doc 21 §3 [LOCK]).
2. **Cuatro colores planos y nada más:**

   | Color | Valor |
   |---|---|
   | ink | `#0F0F0F` |
   | cream | `#F0EEE9` |
   | violet | `#6B6AF4` |
   | lime | `#BFEA00` |

   Violet y lime pueden ocupar superficies completas (doc 21 §7, reglas BOLD) [CONSOLIDADO].
3. **Tipografía como imagen.**
   - Titulares grotescos en 700, apretados (−0.045em) y enormes (line-height .9).
   - Al lado, etiquetas Geist Mono de 11–12 px en mayúsculas.
   - El contraste de escala es extremo (doc 21 §10, doc 22 §2) [CONSOLIDADO].
4. **Anotación técnica visible:**
   - numeración `02 · Servicios`, `/ 04`;
   - cotas;
   - estados (`OPERATIVO`);
   - líneas de 1 px.

   Es el «plano técnico como estética» (doc 21 §10, doc 22 §2) [CONSOLIDADO].
5. **Asimetría y silencio.**
   - Composiciones alineadas a la izquierda, con celdas vacías intencionales.
   - Un solo gesto protagonista por pieza (doc 22 §2, §7.3) [CONSOLIDADO].

**Registro** (doc 21 §2): indie, geek, editorial, experimental, sofisticado. La pieza debe parecer «un memorándum de consultoría hecho por alguien con oficio», no un anuncio de software.

**Fórmula operativa** (doc 22 §1): *editorial en su lenguaje, experimental en su comportamiento, tecnológica en su ejecución.*

---

## 2. Dirección de arte consolidada

Fuente: doc 21 §10–11 y doc 22 §2, verificados contra el sitio publicado.

| Principio | Qué significa en una imagen | Dónde se ve en el sitio |
|---|---|---|
| **Plano técnico como estética** | Líneas de 1 px, cruces de registro, cotas, coordenadas y numeración en Geist Mono. Son *parte de la imagen*, no adorno. | Método: ruta de 3 px y cotas (`05-metodo.webp`). Sistemas: panel con arquitectura (`07b-…`). |
| **Contraste de escala extremo** | Display de 112–220 px junto a etiquetas mono de 11–12 px. Nada en tamaños intermedios compite. | Hero (`01-hero.webp`), Sistemas (`06-sistemas.webp`). |
| **Superficies cromáticas totales** | El fondo entero es un color de la paleta. Una superficie protagonista por pieza. | Servicios violet, Contacto lime, Sistemas y Footer ink. |
| **Silencio deliberado** | Celdas vacías como decisión. El espacio negativo se reserva, no sobra. | Contacto (`08-contacto.webp`). |
| **Datos reales como imagen** | Diagramas de arquitectura, flujos y estados reales son la imagen principal, no ilustraciones de «tecnología». | Sistemas → panel → pestaña Arquitectura. |
| **Un gesto por sección** | Cada pieza tiene un único recurso protagonista: un campo halftone, *o* un isotipo, *o* un diagrama. Nunca todos juntos. | Hero = halftone. Servicios = isotipo procedural. Método = ruta. Sistemas = isolíneas. Contacto = ensamblaje. Footer = campo residual. |
| **La marca real es el objeto compositivo** | El isotipo oficial, a gran escala, organiza la composición (doc 21 §11). | Hero: isotipo violet como obstáculo del fluido halftone. |
| **«El antes presente»** | El caos previo (papeles, chats sin responder) aparece con material real o explícitamente ilustrativo (doc 21 §10; doc 10 Parte 5). | Copy de hero y Contacto (doc 23). |
| **Humor seco** | Una línea de copy contenida y declarativa, sin emojis ni signos de exclamación. | «Construimos sistemas. No sitios.» · «Seguimos construyendo.» |

### Prohibido en dirección de arte

Fuente: doc 21 §10 y doc 22 §2 [CONSOLIDADO].
- glassmorphism;
- degradados «de IA»;
- iconos 3D de stock;
- muros de logos;
- métricas inventadas;
- emojis;
- estética de plantilla SaaS;
- preloaders.

---

## 3. Evolución de conceptos

| Etapa | Documento | Concepto | Estado |
|---|---|---|---|
| 1 | doc 01 / 02 / 03 | Estudio digital genérico: Geist, isotipo de **dos paralelogramos**, lime y violeta como acentos puntuales, grano. | [OBSOLETO] por doc 21 §20 |
| 2 | doc 10 | **«La Obra»**: *obra* como pieza creativa y como sitio de construcción. Estética de plano arquitectónico: «Black ink on cream. Technical drawings that are also beautiful». Se eligió porque ningún estudio digital ocupaba ese territorio. | Absorbido en 3 |
| 3 | doc 11 | **«La Obra Como Tensión»** (Dirección C, 63 pts frente a 49/48). El vocabulario de construcción (peso estructural, líneas de precisión) y el creativo (ritmo editorial, luz cinematográfica, tipografía expresiva) están «simultaneously present in every section». Proceso y producto en el mismo encuadre. | **[LOCK]** en doc 21 §2 como «precisión de ingeniería y oficio creativo en el mismo gesto» |
| 4 | doc 17 | Evolución creativa: tres actos de temperatura (claro → grafito → cream → negro), retiro del watermark del isotipo, riel conector de 1 px en el proceso. | Parcialmente absorbido; las reglas viejas del isotipo, obsoletas |
| 5 | doc 21 | **Brand Lock v2:** isotipo real de **tres barras a 45°**, reglas BOLD (violet y lime como superficie), Geist Mono [LOCK], registro indie/geek/editorial. | **VIGENTE** |
| 6 | doc 22 | **«Una sola dirección»** [REC]: «Tres piezas distintas que comparten una sola dirección». La diagonal de 45° organiza composición, color, movimiento y espacio. Secuencia cromática A. | Implementado en el sitio (secuencia A, diagonal en botones, header y campos) |

### Lo que el concepto final exige de una imagen

- **Tres** elementos distintos (servicios, partes, capas) que avanzan en **una** dirección.
- La diagonal ↗ (abajo-izquierda → arriba-derecha) como línea compositiva secundaria. La primaria es la retícula.
- La tensión de doc 11 sigue viva: cada pieza tiene una capa técnica (mono, líneas, datos) y una capa expresiva (display, color pleno, campo generativo).

### Territorios descartados

No volver a ellos (doc 10 Parte 4; doc 11 Parte 3):
- **Materia Oscura:** fría.
- **El Corte:** demasiado cinematográfico.
- **Sistemas Vivos:** «smart technology» genérico.
- **Artesanía de Alta Velocidad:** analógico.
- **Dirección A, Infraestructura:** monocroma y DIN, sin dimensión creativa.
- **Dirección B, Creación:** cinematográfica, baja confianza.

---

## 4. Inventario de assets oficiales

### 4.1 Vectores. Úsalos siempre

| Archivo | Contenido | Geometría | Estado | Uso |
|---|---|---|---|---|
| `public/svg's/isotipo.svg` | Isotipo, trazo potrace **original** | viewBox 1254×1254, 3 paths | Fuente de verdad (doc 21 §3) | Solo como referencia. No editar. |
| `public/svg's/logo-simple.svg` | Wordmark, trazo potrace **original** | viewBox 1254×1254, 4 paths | Fuente de verdad (doc 21 §4) | Solo como referencia. No editar. |
| `lab/brand/isotipo.svg` | Isotipo limpio, `fill="currentColor"` | `viewBox="0 0 567 739"` (≈0.77:1); paths `bar-1`, `bar-2`, `bar-3` | **[CONSOLIDADO]** | **Asset maestro para composición.** |
| `lab/brand/wordmark.svg` | Wordmark limpio, `currentColor` | `viewBox="0 0 902 217"` (≈4.16:1); paths `l-v`, `l-e`, `l-r`, `l-k` | **[CONSOLIDADO]** | **Asset maestro para composición.** |
| `src/assets/brand/isotipo.svg` / `wordmark.svg` | Copias byte-idénticas de `lab/brand/` (verificado con `cmp`) | — | En producción vía `src/components/site/brand.ts` | Igual que lab/brand. |
| `lab/brand/flatten-potrace.py` | Script que generó los SVG limpios desde los originales | — | Herramienta | No ejecutar para piezas; los limpios ya existen. |

**Cajas de las barras** en unidades del original de 1254 (doc 21 §3):

| Barra | x | y |
|---|---|---|
| bar-1 | 409–757 | 227–674 |
| bar-2 | 714–964 | 352–576 |
| bar-3 | 459–797 | 695–954 |

### 4.2 Rásters existentes: legado, fuera de paleta

| Archivo | Tamaño | Contenido | Color medido | Uso permitido |
|---|---|---|---|---|
| `public/images/isotipo.png` | 1254², sin alfa | Isotipo sobre crema | violeta ≈`#5A69E6` (**no** `#6B6AF4`), fondo ≈`#F4EEEC` (**no** cream) | **No usar en piezas nuevas.** |
| `public/images/logo-simple.png` | 1254² | Wordmark | ≈`#1F1E1D` sobre ≈`#F9F4F1` | No usar. |
| `public/images/logo.png` | 1254² | Wordmark + isotipo lime ≈`#BFCD27` superpuesto + tagline «CONECTAMOS. AUTOMATIZAMOS. CONSTRUIMOS.» | Fuera de paleta | **Borrado en el árbol de trabajo**, sigue en `HEAD` y es la OG de `/bot`. No es un logotipo combinado oficial (ver §16). |
| `public/apple-touch-icon.png`, `favicon-16/32.png` | 180 / 16 / 32 px | Isotipo violet ≈`#5A69E6` | Fuera de token | Solo como iconos del sitio. |
| `public/og/verk-og.png` | 1200×630 | Wordmark ink + isotipo violet sobre cream, **generado desde los SVG oficiales** por `scripts/og-image.mjs` | En token | Referencia válida de composición logo + isotipo en un mismo lienzo (no es un lockup oficial). |

**Regla:** toda pieza publicitaria parte de los **SVG limpios** coloreados con los tokens de §7. Los PNG de legado no se usan como fuente.

### 4.3 Componentes que usan los assets (referencia de implementación)

| Componente | Asset | Color / tratamiento |
|---|---|---|
| `src/components/site/Header.astro` | wordmark (`.nav-mark`) + isotipo de progreso (`.prog-mark`, fantasma + relleno a 45°) | color de la superficie activa |
| `src/components/site/Hero.astro` | isotipo `.mark` | **violet** sobre cream; altura `min(30svh, 260px)` → `min(50svh, 460px)` en escritorio |
| `src/components/site/Services.astro` | isotipo `.svc-mark` (uno, procedural) | ink / cream por disciplina; lime al final |
| `src/components/site/Method.astro` | isotipo `.steps-end` (se ensambla al final de la ruta) | ink |
| `src/components/site/Contact.astro` | isotipo `.c-mark` (ensamblaje ligado al scroll) | ink sobre lime |
| `src/components/site/Footer.astro` | isotipo `.foot-origin` + wordmark `.foot-wm` | wordmark cream, `clamp(120px, 14vw, 190px)` sobre ink |
| `src/components/site/brand.ts` | exporta `ISOTIPO`, `WORDMARK`, `BK` (flecha de barras de los botones) | `currentColor` |

### 4.4 Capturas de referencia del sitio publicado

Capturadas el 2026-11-06 en `docs/visual-reference/`. Escritorio a 1440 px salvo indicación.

| Archivo | Muestra |
|---|---|
| `01-hero.webp` | Hero: Fluid Halftone violet sobre cream, titular, isotipo violet |
| `02-hero-modo-lima.webp` | Modo lima del hero (cursor sobre el isotipo) |
| `03-header.webp` | Píldora del header con wordmark e isotipo de progreso |
| `04-servicios.webp` | Servicios sobre violet, isotipo procedural |
| `05-metodo.webp` | Método sobre cream-warm: ruta, cotas, isotipo final |
| `06-sistemas.webp` | Sistemas sobre ink: índice e isolíneas |
| `07-sistemas-panel.webp` | Panel de proyecto |
| `07b-sistemas-arquitectura.webp` | Panel, pestaña Arquitectura: diagrama como imagen |
| `08-contacto.webp` | Contacto sobre lime |
| `09-footer.webp` | Footer: Residual Field sobre ink, wordmark cream |
| `10-hero-movil.webp` | Hero a 390 px |

Hay más capturas por viewport en `qa-artifacts/f3-integration/shots/`, `qa-artifacts/deploy/` y `qa-artifacts/header/`. Están en `.gitignore`, así que existen solo en local.

---

## 5. Manual de uso de logo e isotipo

### 5.1 Regla cero: el modelo de imagen nunca dibuja la marca

> **El logo y el isotipo son assets de referencia originales.**
>
> Nunca se pide a un modelo de imagen que invente, interprete, redibuje o reconstruya el wordmark o el isotipo a partir de una descripción («tres barras a 45°», «la palabra verk»).
>
> Los modelos alteran proporciones, radios, ángulos y letras. Incluso con una imagen de referencia, el resultado es una *aproximación*, y una aproximación de la marca es una marca falsa.

#### Flujo obligatorio de composición

1. **Generar sin marca.**
   - El modelo produce solo el fondo, la escena o el tratamiento.
   - En el prompt se reserva explícitamente la zona del logo: «área vacía de color plano en la esquina inferior izquierda, sin texto ni símbolos».
   - Se prohíbe todo texto y logotipo: «no text, no letters, no logos, no symbols».
2. **Componer el vector oficial en postproducción**, en Figma, Illustrator, Affinity o con script (por ejemplo `sharp` o resvg, como hace `scripts/og-image.mjs`):
   - se importa `lab/brand/isotipo.svg` o `lab/brand/wordmark.svg`;
   - se colorea con un token de §7 (`fill` sobre `currentColor`);
   - se escala **proporcionalmente** y se coloca en la zona reservada.
3. **Componer también la tipografía en postproducción.**
   - Titulares y etiquetas mono se escriben con las fuentes reales (§6), nunca generados por el modelo.
   - El modelo de imagen no escribe texto de marca.
4. **Verificar:**
   - colores muestreados = tokens exactos;
   - proporción intacta (isotipo 567:739, wordmark 902:217);
   - ninguna barra rotada.

#### Si el modelo admite imagen de referencia (img2img, ControlNet, IP-Adapter, edición con referencia)

- Se le entrega un **PNG renderizado desde el SVG limpio**, en un color de token, sobre fondo plano de token (por ejemplo isotipo `#6B6AF4` sobre `#F0EEE9`), a ≥2048 px.
- **No** se le entregan los PNG de legado (§4.2): están fuera de paleta.
- La referencia sirve solo para que la escena **interactúe** con la forma: un fluido que la rodea, sombras, una superficie que la refleja.
- **El píxel de marca que genera el modelo se reemplaza siempre por el vector en postproducción.** La referencia condiciona; no entrega la marca.

Renderizar la referencia, sin modificar el SVG:

```bash
# ejemplo: isotipo violet sobre cream, 2048 px de alto (sharp ya es dependencia del repo)
node -e "const s=require('sharp'),f=require('fs');
const svg=f.readFileSync('lab/brand/isotipo.svg','utf8').replace(/currentColor/g,'#6B6AF4');
s(Buffer.from(svg),{density:600}).resize({height:2048}).flatten({background:'#F0EEE9'}).png().toFile('ref-isotipo-violet.png')"
```

El reemplazo de color ocurre en memoria; el SVG fuente no se toca. Es el mismo método que usa `scripts/og-image.mjs`.

### 5.2 Isotipo [CONSOLIDADO]

| Regla | Valor | Fuente |
|---|---|---|
| Forma | Tres barras de extremos redondeados, paralelas, a 45° (abajo-izquierda → arriba-derecha) | doc 21 §3 |
| Movimiento | Solo traslación sobre su eje: `translate(d, −d)`. **Nunca rotar, deformar, sesgar ni escalar una barra por separado.** | doc 21 §3; `src/scripts/field/config.js` (`mark`: «solo traslación sobre el eje de 45°») |
| Color | Un solo color plano de token por isotipo. **Sin degradado por barra.** | doc 21 §3, §7 |
| Color por defecto, independiente | violet `#6B6AF4` sobre cream | doc 21 §3; hero |
| Sobre violet | ink | Servicios |
| Sobre lime | ink (cream sobre lime está prohibido) | Contacto; doc 21 §7 |
| Sobre ink | cream o lime (lime solo como estado o acción) | Servicios final, footer |
| Proporción | 567:739, sin estirar | `lab/brand/isotipo.svg` |
| Escala | De icono (header) a objeto compositivo (≥30% del alto del lienzo, como en el hero) | Hero `.mark` |
| Significado | «Tres piezas distintas que comparten una sola dirección». Ya **no** son «dos formas que se cruzan». | doc 21 §3 [LOCK] |

**Uso permitido en publicidad:**
- el isotipo **completo** como objeto compositivo grande, recortado por el borde (sangrado) o entero;
- como obstáculo o campo de fuerza de un tratamiento (§9);
- una barra desplazada sobre su eje, como estado de «ensamblaje» (tal como en Contacto y Método).

### 5.3 Wordmark [CONSOLIDADO]

| Regla | Valor | Fuente |
|---|---|---|
| Forma | «verk» en minúsculas, **dibujado** (SVG). Nunca texto vivo, nunca una fuente parecida, nunca «Verk» con V mayúscula en el logo. | doc 21 §4; doc 11 Rule 7 |
| Área de protección | Altura de la «e» en los cuatro lados | doc 21 §4 |
| Tamaño mínimo | 64 px de ancho | doc 21 §4 |
| Color | ink sobre cream, violet o lime · cream sobre ink | doc 21 §7; footer |
| Proporción | 902:217 | `lab/brand/wordmark.svg` |

### 5.4 Logotipo combinado (wordmark + isotipo)

**No existe un lockup oficial** (doc 21 §4; doc 22 §4). No se improvisa uno.
- Si una pieza necesita ambos, van como **dos elementos separados** de la composición, en zonas distintas de la retícula. Así lo hace el sitio: wordmark en el header o el footer, isotipo en la sección. También `public/og/verk-og.png`.
- `logo.png`, con el isotipo lime superpuesto a las letras y el tagline, es un ráster de legado: **no es el lockup**.

### 5.5 Usos incorrectos

- Dibujar, describir o regenerar la marca con IA.
- Rotar el isotipo o cualquier barra.
- Cambiar el ángulo de 45°.
- Separar las barras fuera de su eje.
- Añadir una cuarta barra o quitar una.
- Aplicar degradado, biselado, sombra, brillo, contorno o efecto metálico o cristal a la marca.
  - Excepción [DOCUMENTADO]: la escultura 3D de doc 22 §11, no implementada (§9.7).
- Colores fuera de token: `#5A69E6` de los PNG, lime `#BFCD27` de `logo.png`, `#FFF`, `#000`.
- Wordmark en mayúsculas, como texto tipográfico o con otra fuente.
- Superponer el isotipo a las letras del wordmark al estilo de `logo.png`.
- Cream sobre lime. Lime sobre cream como color del isotipo pequeño (contraste 1.21).
- Marca sobre fotografía cargada sin placa o superficie plana debajo.
- Usar el isotipo obsoleto de dos paralelogramos (`src/components/Isotipo.astro`, ya borrado; descrito en docs 01, 02, 10 y 11).

---

## 6. Sistema tipográfico

### 6.1 Lo implementado en producción [APROBADO, con licencia pendiente]

Fuente: `src/styles/site.css` líneas 1–21. La familia la decidió el usuario en F2.

| Rol | Familia | Pesos declarados | Carga |
|---|---|---|---|
| Display (declarada) | `'NHG Display'` → Helvetica Neue → Arial | 250, 300, 450 | `local()`: solo si está instalada en el equipo |
| Texto **y titulares** | `'NHG Text'` → Helvetica Neue → Arial | 400, 500, **700** | `local()` |
| Datos y etiquetas | `'Geist Mono'` | 400, 500 | woff2 latin autoalojado (fontsource) |

**Matiz:** la variable `--display` está definida pero **no se usa** en ninguna regla. Todos los titulares del sitio son **NHG Text 700**.
- Ningún archivo de NHG se sirve.
- Sin NHG instalada, el visitante ve Helvetica Neue o Arial.
- La licencia web está pendiente.

**Escala real.** Los valores salen de `site.css`. A 1440 px, `.h1` ≈ 128 px y a 390 px ≈ 60 px.

| Clase | Uso | Peso | Tamaño | Line-height | Tracking | Caja |
|---|---|---|---|---|---|---|
| `.h1` | Titular del hero | 700 | `calc(100cqi / (--km × 1.04))`; móvil `15vw` | .9 | −.045em | Oración, con punto final; `text-wrap: balance` |
| `.h2` | Titulares de sección | 700 | `clamp(44px, 7vw, 112px)` | .92 | −.045em | Oración, con punto |
| `.foot-claim` | Cierre del footer | 700 | `clamp(48px, 7.4vw, 124px)` | .92 | −.045em | Oración |
| `.pfx-title` | Título de proyecto | 700 | `clamp(34px, 4.8vw, 80px)` | .92 | −.045em | — |
| `.ix-name` | Índice de Sistemas | 700 | `clamp(30px, 4.2vw, 64px)` | 1 | −.04em | — |
| `.svc h3` | Disciplina | 700 | `clamp(28px, 3vw, 46px)` | 1.02 | −.035em | — |
| `.step b` | Paso de Método | 700 | `clamp(26px, 2.6vw, 40px)` | 1 | −.03em | — |
| `.sub` | Subtítulo | 500 (2.ª línea 400) | `clamp(19px, .75vw + 13px, 26px)` | 1.32 | −.014em | Oración, máx. 31ch |
| `.ix-glosa` | Glosa | 500 | `clamp(18px, 1.4vw, 22px)` | 1.35 | −.01em | máx. 36ch |
| `body` | Texto corrido | 400 | `clamp(16px, 1.1vw + 12px, 18px)` | 1.55 | normal | — |
| `.btn` | Botones | 500 | 15 px | — | — | Pill (radio 999) |
| `.label` | Etiquetas de sección | Geist Mono 400 | `clamp(11px, .2vw + 10px, 12px)` | 1.4 | +.04em | **MAYÚSCULAS** |
| `.cota`, `.st`, `.ly-*` | Cotas, estados, capas | Geist Mono 400 | 12 px | 1.4–1.6 | +.04em | MAYÚSCULAS |
| `.svc-num`, `.prog-k` | Numeración | Geist Mono 500 | 12 px | 1 | +.04–.06em | tabular-nums |

#### Patrones tipográficos que definen a VERK

- **Titular de dos frases cortas, con punto, en dos líneas:** «Construimos sistemas. / No sitios.», «Cuatro disciplinas. / Un sistema.», «Ya viste cómo pensamos. / Ahora construyamos el tuyo.»
- **Etiqueta mono numerada antes del titular:** `02 · Servicios`, `/ 04`. Es un recurso por defecto, no una obligación (doc 21 §20).
- **Alineación izquierda.** Nunca titulares centrados (doc 10 #13; doc 11 Rule 4).
- **Display y mono sin tamaños intermedios que compitan.**
- **Flechas → ← ↗ dibujadas en SVG**, nunca como glifo de fuente (doc 21 §6). En el sitio, la flecha de los botones es el propio isotipo en miniatura (`BK`).

### 6.2 Lo documentado

**Doc 21 §6 / doc 22 §6 [DOCUMENTADO, no implementado]:**
- **Instrument Sans** como candidata ⏳ (wght 400–700, wdth 75–100, sin 800/900); Archivo como alternativa.
- Escala propuesta:

  | Rol | Tamaño |
  |---|---|
  | hero | 56→200 px |
  | chapter | 44→144 |
  | step-3 | 28→48 |
  | step-1 | 19→22 |
  | body | 16→18 |
  | mono-label | 11→12 |

- **Geist Mono [LOCK]** coincide con producción.

### 6.3 Regla para piezas publicitarias

- Usar **la tipografía de producción**:
  - grotesca neohelvética en 700 para display;
  - 400/500 para texto;
  - Geist Mono para datos y etiquetas.
- Componerla en postproducción con NHG si hay licencia de escritorio. Si no, con Helvetica Neue, el mismo respaldo que ve el sitio.
- La decisión final entre NHG e Instrument Sans está pendiente (§16). No mezclar ambas en una misma campaña.

---

## 7. Paleta con valores reales

Fuente: `src/styles/site.css` `:root` (líneas 12–15) y doc 21 §7–8.

### 7.1 Colores de marca [CONSOLIDADO]

| Token | HEX | RGB | Rol (doc 11 C, vigente en espíritu) | Superficie | Texto sobre ella |
|---|---|---|---|---|---|
| `--ink` | `#0F0F0F` | 15, 15, 15 | Estructura | Sí (Sistemas, Footer) | cream; secundario `#8C8C8C` |
| `--cream` | `#F0EEE9` | 240, 238, 233 | Recibe. **Nunca `#FFFFFF`.** | Sí (Hero) | ink; secundario `#5C5C5C` |
| `--violet` | `#6B6AF4` | 107, 106, 244 | Inteligencia, piensa. Color del isotipo independiente. | Sí (Servicios) | **ink** (cream solo display ≥24 px) |
| `--lime` | `#BFEA00` | 191, 234, 0 | Acción, mueve | Sí (Contacto) | **ink**; secundario `#404040` |

### 7.2 Neutros de soporte [CONSOLIDADO]

| Token | HEX | Uso |
|---|---|---|
| `--cream-warm` | `#E6E1D5` | Superficie alternativa clara (Método) |
| `--dark-elevated` | `#1A1A1A` | Elementos elevados sobre ink |
| `--fg-2-light` | `#5C5C5C` | Texto secundario sobre superficies claras |
| `--fg-2-dark` | `#8C8C8C` | Texto secundario sobre ink |
| `--on-lime-2` | `#404040` | Texto secundario sobre lime |
| (footer) | `#0B0B0B` | Fondo del Residual Field (ver §16) |

### 7.3 Contrastes (doc 21 §8)

| Combinación | Ratio | Uso |
|---|---|---|
| ink sobre cream | 16.53 | Todo |
| ink sobre lime | 13.68 | Todo |
| ink sobre violet | 4.56 | Todo (AA) |
| violet sobre cream | 3.63 | **Solo texto grande** o isotipo |
| lime sobre cream | 1.21 | **Prohibido** como texto o elemento pequeño |
| cream sobre lime | — | **Prohibido** |
| `#8C8C8C` sobre cream | — | **Prohibido** |

### 7.4 Reglas BOLD (doc 21 §7) [CONSOLIDADO]

- Violet y lime pueden ser superficie completa.
- **Una superficie protagonista por pieza o sección.** Las secciones adyacentes nunca comparten superficie, lo que en un carrusel significa slides contiguos.
- Dentro de lime, el botón primario se invierte a ink.
- **Sin degradados CSS decorativos de fondo.**
- Los campos generativos solo se permiten con los cuatro colores de la paleta [EXP en doc 21; APROBADO en hero y footer].

**Secuencia cromática A** (doc 22 §5.3), implementada en el sitio: Hero cream → Servicios violet → Método cream-warm → Sistemas ink → Contacto lime → Footer ink.

---

## 8. Lenguaje de composición

Fuente: doc 21 §9, doc 22 §7.3–7.4, verificados en `site.css`.

### 8.1 Retícula [CONSOLIDADO]

| Parámetro | Valor |
|---|---|
| Unidad base | 4 px |
| Ritmo | 8 px |
| Márgenes | `clamp(16px, 4vw, 64px)` |
| Ancho máximo | 1440 px |
| Columnas | 12 (escritorio) / 8 (tableta) / 4 (móvil) |
| Línea compositiva secundaria | Diagonal de 45° ↗ |

Para piezas publicitarias:
- 12 columnas en formatos horizontales y 1:1;
- 8 columnas en 4:5;
- 4–6 en 9:16;
- márgenes ≈4% del lado corto, con un mínimo de 16 px a 1080.

### 8.2 Reglas de composición

1. **Toda pieza empieza o termina en una línea de columna.**
2. **Asimetría por defecto.**
   - Particiones: **7+4 (offset 1), 5+6, 8+3, 3+9**.
   - La simetría solo se usa con una razón escrita.
3. **Celdas vacías intencionales en cada pieza.** El vacío se reserva y se nombra.
4. **Espina de metadatos mono en las columnas 1–2:** numeración, sección, estado.
5. **Una sola escala display por pieza.**
6. **Alineación izquierda.** Nunca centrar titulares.
7. **Los escalonados avanzan una columna a la derecha por paso**, lo que reproduce la diagonal.

**Rupturas permitidas:**
- sangrado;
- display que cruza el margen;
- solapamiento;
- recorte a **exactamente 45°**;
- desfase de media columna.

Cada ruptura lleva una justificación de una frase (doc 21 §9).

### 8.3 Cómo se ve en el sitio

- **Hero** (`01-hero.webp`):
  - titular gigante a la izquierda, sobre las columnas 1–7;
  - isotipo violet a la derecha, desde la columna 8 hasta el borde;
  - subtítulo en un bloque estrecho de 31ch;
  - CTAs pill abajo;
  - un campo halftone ocupa todo el fondo, con un margen limpio de 7 px alrededor del isotipo.
- **Servicios** (`04-servicios.webp`): superficie violet, etiqueta `02 · Servicios` y `/ 04` en mono, titular a dos líneas y lista de disciplinas con un único isotipo grande.
- **Contacto** (`08-contacto.webp`): superficie lime, titular a dos líneas, una línea de texto, un botón ink y el isotipo ink ensamblado. Mucho vacío.

---

## 9. Recursos gráficos y tratamientos

### 9.1 Halftone

#### Fluid Halftone del hero [APROBADO, bloqueado]

- **Qué es:**
  - Trama de puntos **violet sobre cream** a 45°, con celda de 7.5 px y puntos estirados ×1.4 en la dirección del flujo.
  - Un fluido simulado (WebGL2) mueve el tono. El isotipo actúa como obstáculo sólido.
  - Las partículas que pasan detrás de las letras se «cargan» de color.
  - En modo lima, la trama pasa a lime cerca del isotipo (`src/scripts/field/config.js`; `01-hero.webp`, `02-hero-modo-lima.webp`).
- **Cuándo usarlo:**
  - fondo o campo de una pieza de identidad, apertura de campaña o portada;
  - como textura que *reacciona* a la marca: el isotipo, compuesto después, como obstáculo, y los puntos que lo rodean;
  - siempre a 45°, monocromo violet sobre cream, con lime como acento puntual.
- **Cuándo no usarlo:**
  - como decoración de relleno detrás de cualquier cosa (doc 22 «halftone decorativo»: ver §13);
  - en más de una pieza consecutiva de un carrusel;
  - con colores fuera de paleta;
  - con trama ortogonal, a 0° o 90°;
  - detrás de texto pequeño: el sitio reduce los puntos detrás de las letras, `textDensity: .82`.

#### Halftone como tratamiento fotográfico

**[DOCUMENTADO por extensión, no implementado].** Halftone violet a 45° sobre una fotografía convertida a tono. Es válido solo si conserva la trama a 45°, dos tintas de paleta y una justificación: por ejemplo, convertir «el antes» en material de archivo.

### 9.2 Liquid / Reaction halftone [LAB]

- **Qué son:** variantes de F1/F2 en `lab/`: líquido y reacción-difusión.
- **Estado:** el usuario aprobó **Fluid** para el hero. Las demás variantes son experimentos y **no** forman parte de la identidad.
- **Cuándo usarlas:** nunca en piezas publicadas. Pueden servir como referencia interna de qué *no* se eligió.

### 9.3 Generativo y procedural

| Recurso | Estado | Dónde | Cuándo usarlo | Cuándo no |
|---|---|---|---|---|
| **Isolíneas** (curvas de nivel topográficas, WebGL2) | [APROBADO] | Sistemas sobre ink; teñidas con el color del logo del proyecto activo | Piezas de caso o sistema: «el terreno del negocio». Sobre ink, líneas de 1 px. | Como fondo genérico «tech». Con muchas tintas. |
| **Residual Field** (partículas como trazos a 45° con estela, Canvas 2D) | [APROBADO, bloqueado] | Footer, `#0B0B0B`, violet/cream/lime | Pieza de cierre o CTA final de un carrusel: «lo que queda en movimiento». | En aperturas. Detrás de texto largo. Como «partículas» decorativas (doc 10 las prohibía como estética). |
| **Ruta de Método** (línea de 3 px con chispa lime y un isotipo que se ensambla al final) | [APROBADO] | Método, cream-warm | Piezas de proceso en pasos numerados. | Para más de 5 pasos. Con flechas de stock. |
| **Isotipo procedural de Servicios** (uno, que cambia de color por disciplina) | [APROBADO] | Servicios, violet | Serie de 4 disciplinas, un isotipo por slide con el color de su estado. | Cuatro isotipos a la vez. |
| **Trama** (finalista de F2) | [LAB] | `lab/` | — | No usar. |

**Regla común (doc 21 §7 [EXP]):** un campo generativo usa solo los cuatro colores de la paleta, sigue la dirección de 45° y es el **único** gesto de la pieza.

### 9.4 Isotipo animado [APROBADO]

**Comportamientos en el sitio:**

| Sección | Comportamiento |
|---|---|
| Hero | Respiración de 3.2 px |
| Hero | Barras repelidas por el cursor, hasta 16 px, **solo sobre el eje de 45°** |
| Header | Ensamblaje por pasos 1-2-3 |
| Contacto | Ensamblaje ligado al scroll |
| Botones | Barras que se desplazan −40 px por el eje |

**Para video o motion publicitario:**
- solo traslación diagonal;
- ease-out;
- llegadas sin ease-in;
- duraciones narrativas de 400–900 ms;
- stagger de 30–80 ms entre barras.

**Prohibido:**
- rotación;
- escala desde 0;
- rebote mayor del 3%;
- morphing de forma.

**Animar el vector oficial, nunca una versión generada.**

### 9.5 Texturas y grano

Estado: **[DOCUMENTADO, opcional]**.
- **Historial:** doc 10 y doc 11 lo exigían al 3–5%. Doc 21 lo rebaja a opcional [EXP].
- **Implementación:** en el sitio actual **no** hay grano global.
- **Cuándo usarlo:** grano fino al 3–4% sobre superficies planas grandes (ink o cream) para darles calidad de papel o impresión.
- **Cuándo no:**
  - sobre violet o lime si ensucia el color;
  - como «filtro vintage»;
  - nunca sobre el logo.

**Materiales** (doc 22 [HIP]): papel (cream, cream-warm), tinta y dos pigmentos planos. No hay vidrio, cromo ni materiales iridiscentes.

### 9.6 Diagramas como imagen [APROBADO]

- **Qué es:** el diagrama de arquitectura de un sistema real como imagen principal: nodos, flujos, capas y estados en mono (`07b-sistemas-arquitectura.webp`).
- **Cuándo usarlo:** piezas informativas, explicación de cómo funciona y casos.
- **Cuándo no:**
  - con datos inventados presentados como reales;
  - con iconos de stock dentro de los nodos.

  Si el diagrama es ilustrativo, se etiqueta como tal, por ejemplo `ESQUEMA ILUSTRATIVO` en mono.

### 9.7 3D [DOCUMENTADO, no implementado]

- **Propuesta de doc 22 §11:** el isotipo oficial **extruido** como escultura. Materiales: cerámica mate, metal con pintura en polvo o laca satinada. Nunca vidrio iridiscente ni cromo genérico.
- **Contradicción:** doc 10 decía «3D: No for V1… Only as a diagram».
- **Estado:** no existe en el sitio ni como asset.
- **Si se explora en publicidad:**
  - solo extruyendo el **vector oficial** en una herramienta 3D (Blender, Cinema 4D), nunca generando «un logo 3D» con IA;
  - con un material de la lista;
  - en un color de token;
  - como pieza única de campaña, marcada como exploración hasta que se apruebe.

### 9.8 Distorsión

- **Estado:** [no documentado como recurso].
- **Lo único aprobado:** la deformación del *campo* (fluido, isolíneas) alrededor de la marca. **La marca nunca se distorsiona.**
- **Prohibido:** warp, glitch o aberración cromática aplicados al wordmark, al isotipo o a los titulares.

### 9.9 Botones y detalles de interfaz [CONSOLIDADO]

- **CTAs pill** (radio 999): lime con texto ink, ink con texto lime, o ghost con borde `currentColor`.
- **Barrido de relleno a 45°** en hover (`skewX(-45deg)`). El icono es el isotipo en miniatura (`BK`).
- **En publicidad:** la zona CTA puede reproducir el pill. Se compone en postproducción, no la genera el modelo.

---

## 10. Territorios creativos

Cada territorio es una **aplicación** del ADN (§1), no una identidad alterna. Todos conservan las invariables de §11.1.

### 10.1 Editorial tipográfico

- **Idea:** el titular *es* la imagen. Display 700 a escala de cartel, una etiqueta mono y una superficie plena.
- **Base en el sitio:** todos los `.h2`, `.foot-claim` y el hero sin campo.
- **Composición:** titular de 2 líneas sobre las columnas 1–8, cortado por el margen si hace falta, y espina mono en las columnas 1–2. Isotipo pequeño o ninguno; wordmark en una esquina.
- **Superficies:** cualquiera de las cuatro.
- **Riesgo:** convertirse en «póster motivacional». Se evita con copy seco y anotación técnica.

### 10.2 Conceptual / metafórico

- **Idea:** «tres piezas, una dirección» y «obra». Tres objetos distintos alineados a 45°. Un andamio frente al edificio. El caos («el antes») frente al orden.
- **Base:** doc 21 §3 (significado del isotipo), doc 11 C («the blueprint and the building beside each other»).
- **Composición:**
  - un objeto o escena física, fotografiado o generado, sobre una superficie de paleta;
  - la metáfora **nunca** reemplaza al isotipo: lo acompaña;
  - el isotipo oficial se compone en postproducción.
- **Riesgo:** metáforas de stock como flechas, engranajes o cohetes. Prohibidas.

### 10.3 Fotografía intervenida

- **Idea:** fotografía documental de proceso (doc 10 Parte 5): manos, cables, papeles, un chat con 80 mensajes sin leer, mostradores reales, luz nocturna. Sobre ella, la capa VERK:
  - líneas de 1 px;
  - cotas;
  - etiquetas mono;
  - una barra de color pleno;
  - recorte a 45°.
- **Tono:** luz disponible, «fotografiado cuando nadie miraba». Nada de gente sonriendo a pantallas.
- **Tratamiento:** monocromo o desaturado hacia ink/cream, con un único acento violet o lime. El halftone violet a 45° es opcional.
- **Riesgo:** parecer stock. Si la foto podría estar en el folleto de un competidor, no sirve (doc 10).

### 10.4 Generativo / procedural

- **Idea:** el campo es la imagen: halftone fluido, isolíneas, campo residual.
- **Base:** hero, Sistemas, footer (§9.1, §9.3).
- **Composición:** el campo ocupa toda la superficie, la marca se compone después como obstáculo o foco, y el texto se limita a titular + mono.
- **Regla:** solo los 4 colores, orientación de 45° y un único campo por pieza.
- **Riesgo:** fondo de «IA» o de salvapantallas. Se evita porque el campo reacciona a la marca o a datos reales.

### 10.5 Arquitectónico / espacial

- **Idea:** «La Obra». Planos, cortes, isometrías y maquetas. El sistema del cliente dibujado como edificio (doc 11 Hero 3): «rooms that are actually process stages; corridors that are actually data flows».
- **Composición:** líneas ink de 1 px sobre cream o cream-warm, cotas mono y una sola zona rellena de violet o lime (el «módulo» que construye VERK).
- **Fotografía:** espacios arquitectónicos «shot for the light, not for the people». Materiales: concreto, papel vegetal, aluminio cepillado (doc 10).
- **Riesgo:** render arquitectónico genérico. Debe leerse como *plano técnico*.

### 10.6 Minimalismo gráfico

- **Idea:** superficie plena, el isotipo oficial a gran escala o recortado por el borde, una línea mono y nada más.
- **Base:** Contacto (`08-contacto.webp`), apple-touch-icon y OG.
- **Composición:** isotipo de 40–70% del lienzo, sangrado, más del 50% de vacío, y wordmark o URL en mono.
- **Riesgo:** confundirse con el minimalismo de cualquier marca. Lo evita el color de paleta pleno, la anotación mono y la asimetría.

---

## 11. Reglas para generación de imágenes

### 11.1 Invariables. Nunca cambian

1. **Marca:** solo los SVG oficiales, compuestos en postproducción (§5.1). Nunca los genera el modelo.
2. **Paleta:** `#0F0F0F`, `#F0EEE9`, `#6B6AF4`, `#BFEA00`, y los neutros de §7.2 como soporte.
   - Prohibidos `#FFFFFF` y `#000000`.
   - Prohibidas otras tintas como colores de marca. La fotografía puede tener color propio, pero desaturado y subordinado.
3. **Diagonal a 45° ↗** presente: en la marca, en el campo, en un recorte o en la dirección del escalonado.
4. **Tipografía real**, compuesta después:
   - display 700 con tracking −.045 y line-height .9;
   - Geist Mono en mayúsculas para datos, con tracking +.04.
5. **Una superficie protagonista por pieza.**
6. **Alineación izquierda y asimetría.**
7. **Un solo gesto protagonista.**
8. **Contrastes de §7.3.**
9. **Nada inventado:** ni clientes, ni métricas, ni logos de terceros, ni testimonios (CLAUDE.md).

### 11.2 Variables. Pueden cambiar entre piezas

- Concepto y metáfora (§10).
- Superficie protagonista: cualquiera de las cuatro, respetando la alternancia.
- Escena, objeto o fotografía.
- Tratamiento: halftone, isolíneas, campo residual, fotografía intervenida, plano técnico o plano puro.
- Escala y recorte del isotipo, y posición en la retícula.
- Partición asimétrica (7+4, 5+6, 8+3, 3+9).
- Copy (doc 23).

### 11.3 Composición

- **Titulares grandes:**
  - el display ocupa 50–70% del ancho, en 1–3 líneas cortas, con punto final;
  - es el objeto más grande de la pieza después de la superficie.
- **Espacio negativo:** al menos 30–40% del lienzo vacío o con campo de bajo contraste. El vacío se ubica en la parte asimétrica de la partición.
- **Asimetría:** el peso visual cae en un lado, normalmente con el titular a la izquierda y la marca o el objeto a la derecha. La diagonal conecta ambos.
- **Zona de marca:**
  - esquina inferior o superior izquierda (wordmark) o el lado derecho (isotipo como objeto);
  - se reserva en el prompt como «área plana vacía»;
  - respeta el área de protección (altura de la «e»).
- **Zona CTA:**
  - abajo, alineada a la columna del titular;
  - pill de §9.9 compuesto en postproducción;
  - sobre lime, el pill va en ink.
- **Zona segura de texto:** ningún elemento importante a menos de 4% del borde; en 9:16, respetar además las zonas de interfaz de la plataforma.

### 11.4 Formatos

| Formato | Proporción sugerida | Rol | Estructura |
|---|---|---|---|
| **Pieza individual** | 1:1 (1080²) o 4:5 (1080×1350) | Una idea completa | Etiqueta mono → titular → (tratamiento) → wordmark + CTA |
| **Portada de carrusel** | 4:5 | Abrir la serie | Titular display muy grande, superficie protagonista, numeración `01 / 0N`, isotipo como objeto o el campo generativo de apertura. Sin CTA. |
| **Slide informativo** | 4:5 | Explicar un punto | Cream o cream-warm, espina mono, titular `.h2`, diagrama o 2–4 líneas de texto, cotas |
| **Slide de transición** | 4:5 | Cambiar de capítulo | Superficie plena distinta a la anterior, una frase, número de capítulo en mono y mucho vacío. Opcional: el isotipo con una barra desplazada (estado de ensamblaje). |
| **Cierre / CTA** | 4:5 | Pedir la acción | **Lime** (como Contacto) o **ink + campo residual** (como el footer). Titular a dos líneas, pill CTA, wordmark e isotipo ensamblado completo. |
| **Historia / reel** | 9:16 (1080×1920) | Vertical | 4–6 columnas, titular en el tercio superior, campo o fotografía en el resto, CTA lejos de la interfaz |
| **Horizontal / OG / banner** | 1.91:1 (1200×630) o 16:9 | Enlaces, presentaciones | Partición 7+4: titular a la izquierda, isotipo a la derecha. Referencia: `public/og/verk-og.png`. |

---

## 12. Continuidad de carruseles

1. **Secuencia cromática:**
   - los slides contiguos nunca comparten superficie;
   - el orden de referencia es la secuencia A: cream → violet → cream-warm → ink → lime → ink;
   - un carrusel de 5–7 slides puede seguirla directamente.
2. **Espina constante:**
   - la etiqueta mono (`01 / 06`, nombre del capítulo) está en la **misma posición** en todos los slides;
   - el wordmark o el isotipo pequeño, en la misma esquina.
3. **La diagonal avanza:**
   - el elemento conductor se desplaza ↗ de un slide al siguiente: una barra, una línea o el titular escalonado;
   - la regla es «una columna a la derecha por paso» (doc 22 §7.3);
   - el isotipo puede *ensamblarse* a lo largo de la serie: barra 1 → barras 1–2 → isotipo completo en el cierre. Así se comportan Método y Contacto.
4. **Continuidad física:** un campo, una línea o una barra puede cruzar el borde de un slide y continuar en el siguiente. La unión cae sobre una línea de columna.
5. **Un tratamiento por carrusel,** como máximo dos (apertura y cierre). No mezclar halftone, isolíneas y foto intervenida en la misma serie.
6. **Misma escala display en todos los slides de un mismo rol.**
7. **El cierre siempre resuelve:** isotipo completo, wordmark, CTA.

---

## 13. Restricciones visuales

| Restricción | Ejemplos concretos de lo que **no** se hace | Fuente |
|---|---|---|
| **Estética SaaS genérica** | Dashboards flotantes en perspectiva, tarjetas con sombra suave, blobs pastel, ilustraciones de personas planas, badges «Nuevo», blancos puros | doc 21 §10 |
| **Plantillas** | Composiciones centradas de Canva/Envato, marcos y stickers, layouts «título + 3 iconos + botón» | doc 21 §10; doc 22 |
| **Mal uso de isotipo y wordmark** | Ver §5.5. Sobre todo: marca generada por IA, rotada, degradada o con proporción alterada, lockup improvisado | doc 21 §3–4 |
| **Tipografía genérica** | Inter, Poppins, Montserrat, serifas «editoriales» (doc 11 rechazó Editorial New y Canela), mayúsculas en titulares, texto generado por el modelo | doc 11 Parte 6; doc 21 §6 |
| **Simetría predecible** | Titular centrado con objeto centrado debajo, retículas espejo, todo alineado al eje vertical | doc 22 §7.3; doc 11 Rule 4 |
| **Halftone decorativo** | Trama de puntos como «textura» de relleno sin relación con la marca, tramas ortogonales, halftone multicolor, halftone en todas las piezas | doc 22; §9.1 |
| **Gradientes** | Fondos degradados, «auroras de IA», mesh gradients, violet → lime como fondo | doc 11 Rule 8; doc 21 §7 |
| **3D sin propósito** | Iconos 3D de stock, objetos girando, chrome, vidrio iridiscente, «logo 3D» generado | doc 10; doc 21 §10; doc 22 §11 |
| **Stock** | Gente sonriendo a laptops, apretones de manos, flechas hacia arriba, nodos brillantes, skylines de noche, equipo caminando en cámara lenta | doc 10 Parte 5; doc 02 |
| **Mockups** | Laptop o teléfono flotando con pantalla genérica, mockups de UI inventada. Si se muestra una pantalla, es de un sistema real y se compone en postproducción. | doc 21 §10 («datos reales») |
| **Otros** | Glassmorphism, neón, emojis, muros de logos, métricas inventadas, `#FFF`, `#000`, isotipo de dos paralelogramos | doc 21 §10, §20 |

---

## 14. Ejemplos de prompts visuales

**Convenciones:**
- todos los prompts generan **solo** el fondo, la escena o el tratamiento;
- la marca, los titulares, las etiquetas mono y los CTA se componen después (§5.1);
- cada prompt incluye la reserva de espacio y el bloque negativo.

**Bloque negativo común (añadir siempre):**

```
no text, no letters, no typography, no logos, no symbols, no watermark,
no gradients, no glow, no glassmorphism, no chrome, no iridescent, no lens flare,
no people smiling, no laptops, no stock photo look, no centered composition,
no pure white, no pure black, no extra colors
```

### 14.1 Editorial tipográfico: pieza individual 4:5

```
Flat solid background in exact color #6B6AF4 (violet), completely uniform, no texture.
Composition reserved for typography: the left 65% of the frame must remain an empty flat
area. On the right edge, a very thin 1px line in #0F0F0F running at exactly 45 degrees
from bottom-left to top-right, partially bleeding off the frame. Small registration cross
marks (thin, #0F0F0F) at two corners. Swiss editorial poster sensibility, technical
drawing restraint, extreme negative space. 4:5.
[bloque negativo]
```

**Postproducción:**
1. Etiqueta `02 · SERVICIOS` en Geist Mono 12 px, ink, en las columnas 1–2.
2. Titular «Cuatro disciplinas. / Un sistema.» en 700, −.045em, ink, sobre las columnas 1–8.
3. Isotipo oficial en ink, a la derecha, a 35% de alto.
4. Wordmark ink abajo a la izquierda.

### 14.2 Conceptual: «tres piezas, una dirección»

```
Studio photograph of three distinct physical objects of different materials — a matte
ceramic block, a powder-coated metal bar, a piece of folded kraft paper — placed in a
single diagonal line rising from bottom-left to top-right at 45 degrees, on a seamless
flat surface in #F0EEE9 (warm cream). Soft, directional, natural late-afternoon light,
long precise shadows also at 45 degrees. Objects occupy the right half; the left half
and the top-left corner are empty flat cream for typography. Documentary still-life,
quiet, precise, no styling props. 4:5.
[bloque negativo]
```

**Postproducción:** titular a la izquierda, isotipo oficial violet **pequeño** en la esquina inferior izquierda. No se sustituyen los objetos por el isotipo: los objetos son la metáfora y la marca va aparte.

### 14.3 Fotografía intervenida: «el antes»

```
Documentary photograph, available light at night, of a cluttered small-business counter
in Mexico: stacks of handwritten paper orders, a phone face-down, sticky notes, a
calculator. Shot from above at a slight angle, natural grain, desaturated toward warm
greys and off-white, no visible brand names, no faces. The upper-left third of the frame
is calmer and darker to host overlaid text. Photographed as if no one was watching.
Aspect 4:5.
[bloque negativo]
```

**Postproducción:**
1. Desaturar hacia ink/cream.
2. Recorte a 45° que revela una franja lime plana.
3. Líneas de 1 px y cotas Geist Mono (`ANTES · 03:12 AM`) marcadas como **ilustrativas**.
4. Titular cream sobre la zona oscura.

No poner números que parezcan datos reales.

### 14.4 Generativo: portada de carrusel con halftone

```
Generative halftone field: round dots in a single ink color #6B6AF4 on a flat
#F0EEE9 background, dot grid rotated exactly 45 degrees, dots slightly elongated along
a slow fluid flow, density varying like a soft current moving from bottom-left to
top-right. On the right side, a large clean empty region (no dots) shaped like a tall
vertical rectangle occupying 35% of the height, with a narrow clean margin around it
— reserved for a logo. Left 55% lower in dot density for a large headline. Print-like,
precise, flat colors only. 4:5.
[bloque negativo]
```

**Postproducción:**
1. Isotipo oficial violet en la zona vacía. El vacío del campo funciona como su «margen limpio», el mismo `gap: 7` del hero.
2. Titular ink a la izquierda.
3. Numeración `01 / 06`.

Si el modelo admite referencia, entregar el PNG del isotipo renderizado desde el SVG (§5.1) **para que el campo lo rodee**. Después se reemplaza por el vector.

### 14.5 Arquitectónico: slide informativo

```
Technical architectural drawing on flat #E6E1D5 paper: orthographic plan of an abstract
building where rooms are process stages, drawn with thin 1px #0F0F0F lines, dimension
lines, registration crosses and small empty label boxes. Exactly one room filled with
flat #BFEA00. Generous empty margin on the left 30% of the frame for a vertical column
of labels. Precise, quiet, blueprint sensibility, no perspective, no shading. 4:5.
[bloque negativo]
```

**Postproducción:**
- etiquetas Geist Mono en las cajas, con nombres de etapas reales del método (doc 23);
- titular `.h2`;
- `ESQUEMA ILUSTRATIVO` en mono.

### 14.6 Cierre / CTA sobre ink con campo residual

```
Dark flat background #0B0B0B. Sparse field of short straight strokes all oriented at
exactly 45 degrees (bottom-left to top-right), each leaving a faint fading trail, in
only three flat colors: #6B6AF4, #F0EEE9 and a few #BFEA00. Strokes denser on the right
third, almost absent on the left two-thirds and the bottom band, which stay empty for
text and a button. Calm, residual motion, like the last particles after a system
settles. 4:5.
[bloque negativo]
```

**Postproducción:**
1. «Seguimos / construyendo.» en cream, 700.
2. Pill CTA lime con texto ink.
3. Wordmark cream.
4. Isotipo completo.

### 14.7 Minimalismo gráfico: 1:1

```
Perfectly flat uniform background in #BFEA00. Nothing else. 1:1.
```

Toda la pieza se compone en postproducción:
1. Isotipo oficial ink al 60% del alto, sangrando por el borde derecho.
2. Una línea Geist Mono abajo a la izquierda.
3. Wordmark ink.

A veces el modelo no hace falta.

---

## 15. Referencias a archivos

| Tema | Archivo |
|---|---|
| Autoridad de marca | `docs/21-brand-lock-v2.md` (§2 concepto, §3 isotipo, §4 wordmark, §6 tipografía, §7–8 color y contraste, §9 retícula, §10 dirección de arte, §11 hero, §13 movimiento, §20 obsolescencias) |
| Dirección creativa y técnica | `docs/22-creative-technical-direction.md` (§1 «Una sola dirección», §2 dirección de arte, §4 uso de assets, §5.3 secuencia cromática, §6 tipografía, §7.3–7.4 composición, §11 escultura 3D, §22 decisiones) |
| Historia de conceptos | `docs/10-creative-direction.md` (La Obra, fotografía, territorios), `docs/11-visual-identity-lock.md` (La Obra Como Tensión, color, tipografía NHG), `docs/17-creative-evolution.md` |
| Copy y tono | `docs/12-hero-copy-exploration.md`, `docs/23-advertising-business-language.md` |
| Assets maestros | `lab/brand/isotipo.svg`, `lab/brand/wordmark.svg` (= `src/assets/brand/*`) |
| Originales | `public/svg's/isotipo.svg`, `public/svg's/logo-simple.svg` |
| Tokens y tipografía reales | `src/styles/site.css` (líneas 1–21 tokens y fuentes; 37–44 superficies; 61 `.label`; 68–97 botones; 322 `.h1`; 364 `.h2`; 488 `.foot-claim`) |
| Hero / halftone | `src/components/site/Hero.astro`, `src/scripts/field/config.js`, `src/scripts/field/*` |
| Otros recursos | `src/scripts/site/systems-field.js` (isolíneas), `src/scripts/site/footer-field.js` (Residual Field), `src/scripts/site/services.js`, `src/scripts/site/contact.js`, `src/scripts/site/header.js` |
| Componentes | `src/components/site/{Header,Hero,Services,Method,Systems,Contact,Footer}.astro`, `src/components/site/brand.ts` |
| Composición logo + isotipo desde SVG | `scripts/og-image.mjs` → `public/og/verk-og.png` |
| Capturas | `docs/visual-reference/*.webp` (§4.4); `qa-artifacts/f3-integration/shots/` (local) |
| Experimentos (no identidad) | `lab/` (F1/F2/F3, variantes Liquid y Reaction, Trama, specimen tipográfico) |

---

## 16. Contradicciones entre documentos y sitio actual

En cada fila, «Resolución para publicidad» indica la decisión aplicada en este documento.

| # | Tema | Documentos | Sitio actual | Resolución para publicidad |
|---|---|---|---|---|
| 1 | **Tipografía display/texto** | doc 21/22: Instrument Sans ⏳ (Archivo como alternativa); doc 11: NHG Display 700–900 + NHG Text; docs 02/03/10: Geist | NHG Text 700/500/400 vía `local()`, respaldo Helvetica Neue/Arial; licencia web pendiente | Usar la de producción (§6.3). **Decisión pendiente del usuario.** |
| 2 | **`--display` sin uso** | doc 11 asigna NHG Display a titulares | `--display` declarada, pero ninguna regla la usa; los titulares son NHG Text 700 | Titulares en Text 700, como el sitio |
| 3 | **Forma del isotipo** | docs 01, 02, 10 y 11 describen **dos paralelogramos** | Tres barras a 45° (doc 21) | Tres barras. Lo demás es obsoleto (doc 21 §20) |
| 4 | **Color del isotipo independiente** | doc 21: violet `#6B6AF4` | `public/images/isotipo.png` y `apple-touch-icon.png` ≈`#5A69E6` | Usar el SVG con `#6B6AF4`. Los PNG están fuera de token. |
| 5 | **`logo.png`** | doc 21 §4: no existe un lockup combinado oficial | `logo.png` (wordmark + isotipo lime ≈`#BFCD27` + tagline) está borrado en el árbol de trabajo, sigue en `HEAD` y es la OG de `/bot` vía `Layout.astro` | No es un lockup. No usar. La OG de `/bot` apuntará a un archivo inexistente si el borrado se publica (pendiente de decisión). |
| 6 | **Tagline** | «CONECTAMOS. AUTOMATIZAMOS. CONSTRUIMOS.» solo en `logo.png` | No aparece en el sitio | No usar como tagline oficial sin aprobación (ver doc 23) |
| 7 | **Neutro oscuro** | doc 11/21: dark `#111111` | Superficies con `--ink` `#0F0F0F`; footer con `#0B0B0B`; `#111111` no aparece como token | Usar `#0F0F0F`. `#0B0B0B` solo para el campo residual. |
| 8 | **Wordmark del footer** | doc 22: wordmark a ancho de retícula en el footer | Wordmark pequeño `clamp(120px, 14vw, 190px)`; el gesto del footer es el Residual Field | Seguir el sitio (footer bloqueado) |
| 9 | **Escultura 3D** | doc 22 §11: isotipo extruido como escultura oficial; doc 10: «3D: No for V1» | No existe | Solo exploración, a partir del vector oficial (§9.7) |
| 10 | **Halftone y variantes** | No aparece en docs 10/11/17 (doc 21 menciona «dither» [EXP]) | Solo **Fluid** en el hero (aprobado); Liquid, Reaction y Trama solo en `lab/` | Fluid es el halftone de marca; los demás no |
| 11 | **Máscara de barra en Sistemas** | doc 22: recorte con barra-máscara | Sistemas usa isolíneas + índice + panel | No es un recurso aprobado |
| 12 | **Grano** | doc 10/11: obligatorio al 3–5%; doc 21: opcional [EXP] | Sin grano global | Opcional (§9.5) |
| 13 | **Cantidad de lime** | doc 11: «3–5 veces» y «three at most» (contradicción interna), nunca como superficie | Contacto completo en lime | Doc 21 BOLD gana: lime como superficie, una por pieza |
| 14 | **Puntuación de titulares** | doc 11: sin punto final | Con punto («Construimos sistemas. No sitios.») | Con punto (doc 12/21) |
| 15 | **Etiqueta antes del titular** | doc 11 Rule 6: obligatoria | Presente en casi todas las secciones; el hero usa «Infraestructura Digital» | Recurso por defecto, no obligación (doc 21 §20) |
| 16 | **Degradados** | doc 11/21: prohibidos como fondo | El header usa un degradado **transitorio** de 420 ms durante el cambio de superficie (`header.js`) | Es una transición de interfaz, no un fondo. En imágenes fijas: sin degradados. |
| 17 | **Watermark del isotipo** | doc 11: violet al 8% en el hero; doc 17: drift; doc 21: obsoleto | Isotipo violet sólido como objeto (sin watermark) | Sin watermarks translúcidos de la marca |

---

**Resumen operativo:**
- El modelo genera el mundo; VERK pone la marca.
- Cuatro colores planos, una diagonal de 45°, tipografía enorme y apretada junto a mono diminuto, asimetría, vacío y un solo gesto.
- Lo que no está en esta lista o en el sitio publicado no es VERK todavía.
