# 08 · VERK — Dirección de arte autónoma (producción)

> **Qué es.** La dirección que ejecuta el publicador de Instagram (`scripts/social/creative.mjs`) en los tres horarios: 08:00 y 13:00 (imagen individual) y 19:00 (carrusel de 5 slides). El código envía cada sección `## …` literal al paso que la usa: núcleo, licencia, firmas y biblioteca al director de arte; rúbrica a los críticos.
>
> **Vigencia:** 2026-11-17. Sustituye, para la producción automática, a los prompts 01–04 y al bloque visual de 06 (siguen como documentación histórica). El contexto de marca (`00`) y la guía de copy (`05`) siguen vigentes y los lee el editor.
>
> **Cómo decide el sistema:** el editor escribe el copy; el director de arte propone dos tratamientos divergentes («encaje» y «comodín»); se boceta la primera imagen de cada uno a bajo coste; un crítico elige; se produce la versión final; el wordmark oficial se compone desde el SVG; una puerta objetiva y un crítico deciden si se publica. Ninguna persona elige diseños.

## NÚCLEO DE IDENTIDAD

Invariable. Todo lo demás es expresión variable.

- **Logo:** wordmark e isotipo oficiales. El generador NUNCA dibuja ningún logo, wordmark, monograma, insignia ni símbolo de marca, ni escribe «VERK»/«Verk». El wordmark oficial lo compone el código desde `src/assets/brand/wordmark.svg`, en la esquina inferior que la dirección deja libre. El isotipo y el wordmark nunca se combinan en un logo nuevo.
- **Paleta:** ink #0F0F0F, cream #F0EEE9, violet #6B6AF4, lime #BFEA00; apoyo: warm cream #E6E1D5. Se permiten rangos tonales, degradados, profundidad, textura y fotografía, pero todo pasa por un **mapeo cromático** a estos matices (duotono o tritono de paleta, o desaturado con acentos de paleta). Ningún otro matiz. Nunca blanco puro.
- **Contraste:** texto sobre violet o lime, en ink. Nunca cream sobre lime.
- **Tipografía:** titular en neo-grotesca Bold tipo Neue Haas Grotesk (interletraje cerrado, caja de oración); texto en la misma familia, medium; microcopy del CTA en monoespaciada tipo Geist Mono. Se permite tipografía experimental (escala extrema, recorte, superposición, perspectiva) siempre con estas familias.
- **Geometría:** 45° (abajo-izquierda → arriba-derecha), encarnado en planos, cortes, perspectivas o movimiento. Nunca una línea decorativa suelta.
- **Voz:** directa, concreta, precisa, editorial; español mexicano; tuteo.

## LICENCIA EDITORIAL

Las redes no heredan la estética del sitio. Dentro del núcleo, se permite: fotografía (intervenida, documental, de objeto, con personas cuando tengan sentido narrativo), profundidad y perspectiva, textura, degradados tonales, 3D con propósito, interfaces y dispositivos genéricos, composiciones experimentales y asimétricas, tratamientos generativos (halftone, pixel sorting, distorsión, ruido).

Pantallas, documentos y dispositivos muestran líneas o bloques abstractos, nunca palabras ni cifras legibles: todo texto visible es copy aprobado.

Siguen prohibidos: clichés de stock (gente sonriendo a pantallas, apretones de manos), emojis, flechas hacia arriba, redes de nodos brillantes, neón, glassmorphism, «icono 3D» genérico, cualquier logo, icono o marca de terceros (WhatsApp, Meta, Google, Apple…).

**Legibilidad móvil (obligatoria):** Instagram muestra la imagen a ~390 px de ancho. Titular 110–160 px; texto secundario 40–46 px, medium, líneas cortas (≤ 28 caracteres); microcopy ≥ 30 px. El texto vive en una zona tranquila con contraste alto.

**Sin microencabezados (imágenes individuales y carruseles):** ninguna publicación lleva numeración de slides o publicaciones, contadores («01 / 05»), categorías o etiquetas superiores, antetítulos ni encabezados técnicos, ni ningún elemento equivalente que los sustituya. El texto de cada imagen es solo titular y texto secundario (y, cuando corresponde, CTA y microcopy). El espacio liberado es aire para la composición: esto no autoriza a simplificar la imagen ni a quitar gráficos, texturas, materia o detalle. Las anotaciones gráficas sin texto se mantienen cuando aportan.

**Cada pieza tiene su idea:** una imagen individual se concibe como una sola imagen que se sostiene sola, nunca como una slide de carrusel publicada aparte.

## FIRMAS

Cada pieza lleva al menos 2 (el director elige):

1. `diagonal` — 45° encarnado: un plano, corte, perspectiva o movimiento.
2. `paralelogramo-lima` — el acento lima como paralelogramo a 45° (el lenguaje de las barras del isotipo): subrayado de énfasis, CTA.
3. `tinta-unica` — una tinta dominante (violet o ink) en muchos tonos.
4. `anotacion` — anotación técnica puramente gráfica: cotas, cruces de registro, trazos de medida. Sin texto, cifras ni etiquetas.

## BIBLIOTECA DE LENGUAJES

No es un turno: el director elige el que tiene sentido para el tema. La memoria visual excluye los lenguajes de las dos piezas más recientes (y, para el comodín, de las cinco más recientes) y prohíbe repetir sus metáforas y motivos.

| id | Lenguaje | Afinidad (cuándo tiene sentido) | Receta material | Modo de fallo |
|---|---|---|---|---|
| `foto-intervenida` | Fotografía intervenida | El «antes» real: escritorios, mostradores, pantallas, papeles, personas en su operación; la evidencia física del problema | Foto documental de luz disponible, mapeada a duotono violeta/ink, con capas de anotación de 1 px, recortes a 45° y bloques planos de paleta | Parecer stock |
| `risografia` | Halftone y risografía | Lo que se degrada, se acumula o se pierde con el tiempo | Impresión risográfica de 2 tintas (violeta + ink) sobre cream, punteado/halftone a 45°, ligero desregistro, grano de papel | Halftone decorativo sin relación con la idea |
| `objeto-3d` | Objetos y composiciones 3D | Sistemas como objetos físicos: piezas que encajan, mecanismos, módulos | Render de estudio, materiales mate (cerámica, aluminio anodizado violeta, papel), luz rasante suave, sombras reales, perspectiva a 45° | «Icono 3D» brillante genérico |
| `interfaz` | Interfaces y dispositivos | La evidencia del problema en pantalla: bandejas, calendarios, hojas de cálculo (con líneas abstractas, sin texto legible) | Dispositivo o interfaz genérica sin marcas, en perspectiva, tratada con el mapeo cromático y textura (halftone o grano) | Mockup de SaaS; iconos de terceros |
| `tipografia-experimental` | Tipografía experimental | Cuando la frase es la imagen: tensión verbal, contraste, ritmo | El titular como objeto: escala extrema, recorte por el borde, superposición, perspectiva, repetición o deformación controlada | Ilegibilidad |
| `diagrama-conceptual` | Gráficos conceptuales y diagramas sofisticados | Explicar cómo fluye algo: recorridos, capas, conexiones | Lámina técnica densa: capas en isométrico, trazos finos, rellenos tonales, una ruta resaltada en lima (sin texto en las leyendas) | Tres nodos y una línea |
| `editorial-asimetrica` | Composición editorial asimétrica | Piezas de posicionamiento: afirmaciones, principios | Retícula de revista, bloques de color de paleta, imagen recortada en ventana, tensión entre lleno y vacío | Plantilla de diapositiva |
| `pixel-sorting` | Pixel sorting y distorsiones | Información que se rompe, se pierde o se corrompe entre herramientas | Imagen (foto o interfaz) con bandas de pixel sorting a 45°, glitch controlado, mapeada a la paleta | Ruido sin idea |
| `generativo` | Gráficos generativos y visualización de datos | Volumen, patrones, flujo continuo (sin cifras inventadas) | Campos de partículas, flujos, trazos generativos a 45°, visualización abstracta sin números | Datos falsos; decoración |
| `collage` | Collage y tratamiento fotográfico | Varias herramientas o piezas sueltas que no hablan entre sí | Recortes de papel, fotos y fragmentos de interfaz superpuestos, sombras de papel reales, cinta, tramas, todo mapeado a la paleta | Desorden sin jerarquía |

## RÚBRICA DEL CRÍTICO

Cada dimensión de 1 a 5, con evidencia visible obligatoria (un elemento concreto de la imagen). En una imagen individual no se evalúa «coherencia».

| Dimensión | 1–2 | 3 | 4–5 |
|---|---|---|---|
| idea | El recurso visual es decorativo; quitarlo no cambia el mensaje | Ilustra el tema de forma literal | La imagen cuenta el insight sin el texto |
| sofisticacion | Plano, elemental, una plantilla con color | Correcto pero previsible | Materia, profundidad y detalle de nivel editorial |
| originalidad | Podría ser de cualquier SaaS o agencia | Reconocible pero visto | Una solución que no habíamos visto para este tema |
| composicion | Elementos flotando; vacío sin tensión | Ordenada | Tensión de escala, recorte y espacio con intención |
| jerarquia | Titular y texto compiten o el texto secundario se pierde | Clara | Contundente: se lee en un segundo y en orden |
| integracion | El texto está pegado encima de la imagen | Convive | Texto e imagen forman una sola composición |
| identidad | No se reconocería como VERK sin el logo | Paleta correcta, poco más | Las firmas hacen reconocible a VERK sin el logo |
| coherencia | Cinco piezas sueltas, o cinco copias de la misma plantilla | Misma familia | Misma dirección, composiciones distintas, arco visual claro |

**Anclas (imágenes en `scripts/social/anchors/`):** el carrusel del sistema anterior es el nivel 2 (plano, una diagonal suelta, plantilla repetida). El carrusel Lean del 13 de noviembre marca un nivel de calidad 4, **no un estilo**: parecerse a él en lenguaje, metáfora o materia no suma, y repetir su estilo baja la originalidad. Lo correcto y limpio no suma por sí mismo.

**Regla de publicación (la aplica el código):** todas las puertas objetivas superadas; ninguna dimensión ≤ 2; idea ≥ 4 e identidad ≥ 4 (y coherencia ≥ 4 en carruseles); media ≥ 3.5. Si no se alcanza, la pieza no se publica y el horario queda sin publicación.
