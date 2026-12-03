# F3 · Investigación técnica previa

**Fecha:** 2026-11-04. **Estado:** no se ha construido nada. Esta investigación está pendiente de aprobación y de las decisiones de la sección 7.

## 0. Estado de partida (verificado)

- **Git.**
  - Rama `main`, HEAD `f8d12af`.
  - `git status` sin cambios desde F2 (hash del listado `f0822d75…`).
  - Las 4 modificaciones previas siguen intactas: `.gitignore`, `package.json`, `package-lock.json` y el borrado de `public/images/logo.png`.
  - Nada en staging.
- **Fases anteriores presentes:**

  | Carpeta | Archivos | Tamaño |
  |---|---|---|
  | `lab/f1` | 127 | 11 MB |
  | `lab/f2-exploration` | 104 | 26 MB |
  | `lab/f2-presentation` | 42 | 40 MB |

- **Dependencias instaladas** (devDependencies): `three` r187, `gsap` 3.15, `motion` 14.9, `esbuild` 0.27.7, `playwright` 1.64.1, `sharp` 0.34.5, `@axe-core/playwright`.
  - **No están instaladas: `ogl` ni `lygia`.**
  - El `ffmpeg` del sistema (7.1.1, con libx264) ya se usó en F2 para los vídeos.
- **Capacidades del Chrome de esta máquina:**
  - WebGL2 con render targets float (`EXT_color_buffer_float`) y filtrado float lineal. Esto es lo que necesitan el fluido y la reacción-difusión.
  - WebGPU disponible (`navigator.gpu`, adaptador Intel gen-7).
  - WebGL usa la AMD R9 M370X. Es un MacBook Pro de 2015 con dos GPU: WebGPU y WebGL no miden la misma GPU.
- **Fuentes:** NHG por `local()`, las 6 caras instaladas (F2). No se copian ni se convierten.

## 1. Técnicas y su intención artística

Ninguna técnica se elige por sí misma. Cada una responde a una frase del encargo.

| Técnica | Para qué sirve en VERK | Variante |
|---|---|---|
| **fBm + domain warping** (Quilez, *Warp*; The Book of Shaders cap. 13) | Hace que la retícula se lea como un material que se pliega, no como ondas sinusoidales. Varias escalas dan la «textura matemática visible» | A, y fondo de B y C |
| **Curl noise** (Bridson et al., SIGGRAPH 2007) | Es un campo de velocidad sin divergencia: remolinos que no se acumulan ni se vacían. Es el «movimiento vorticial» sin simular nada. El cursor se suma como un término de vórtice en la función de corriente y sigue sin divergencia | A |
| **Stable Fluids / GPU Gems cap. 38** (Stam 1999; Harris 2004) | Una sustancia que de verdad transporta y conserva: advección semilagrangiana, divergencia, presión por Jacobi, resta del gradiente. La vorticity confinement (Fedkiw 2001) devuelve los remolinos que la difusión numérica se come | B |
| **Reacción-difusión de Gray-Scott** (Pearson 1993; tutorial de Karl Sims) | Una textura que crece y se divide según reglas. El par (f, k) elige la clase de patrón (puntos, laberinto, mitosis). Recorrerlo despacio produce las «transiciones entre patrones» | C |
| **SDF del isotipo** (transformada exacta, ya en F2) | El campo «conoce» la geometría oficial sin dibujarla. Con un canal por barra (F2 Presentation), cada barra puede tener su propio comportamiento | A, B, C |
| **Retícula halftone a 45°** (F2) | Es la superficie de lectura común a las tres. En F3 la propia retícula se advecta o se deforma (los puntos viajan con el material), en lugar de solo cambiar de tamaño | A, B, C |

### Cómo cumple cada variante «no quiero puntos que solo crecen y encogen»

- **A:** se deforma la coordenada de la retícula, no solo el tono. Los puntos se estiran en la dirección del flujo (anisotropía según la velocidad del curl).
- **B:** el tinte advectado decide el tono, y la velocidad desplaza la retícula. Quedan estelas visibles.
- **C:** hay cambio de topología. Las manchas se dividen y se unen, y la frecuencia de la retícula varía con la concentración.

### El isotipo como núcleo

En las tres variantes:
- **Respiración autónoma:** traslación de 2–4 px por su eje de 45°, desfasada barra a barra, en un ciclo lento (doc 21 §5). A eso se suma la respiración del campo alrededor de cada barra: el umbral del SDF oscila. La marca nunca rota, ni se escala ni se deforma.
- **Comportamiento distinto por barra** (propuesta):
  - Barra 1: vórtice.
  - Barra 2: flujo laminar a lo largo del eje.
  - Barra 3: pulso radial.
  - En C, cada barra siembra un par (f, k) distinto.
- **Cursor y touch:** atracción, repulsión u ondas según la variante, con un parámetro de intensidad.
- **Momentos de intensidad:** una ráfaga breve al hacer clic o tap, o al entrar en la sección, que decae sola. No hay caos permanente.

## 2. Bibliotecas: selección, alternativas y licencias (verificadas hoy)

| Opción | Estado / licencia | Encaje | Propuesta |
|---|---|---|---|
| **OGL** 1.0.11 (oframe) | Publicado el 2025-01-27. **Unlicense** (dominio público). Sin dependencias. 423 KB desempaquetado (se importan solo los módulos usados) | Abstrae justo lo que el fluido y la reacción-difusión necesitan: Program, Mesh, Triangle, RenderTarget, Texture, ping-pong de FBO | **Preferida** si autorizas obtenerla (ver §7) |
| Capa propia sobre WebGL2 | Ya existe en F2 (6 KiB gzip con 3 shaders) | Funciona. Faltaría un ping-pong de FBO, unas 60 líneas | **Alternativa** sin dependencias |
| **LYGIA** 1.4.1 | **Prosperity License 3.0.0 + Patron License**. El uso comercial está limitado a una **prueba de 30 días** por empresa. El uso comercial permanente exige patrocinar al autor (GitHub Sponsors), contribuir, o comprar una licencia comercial fija a una versión | Muy buena como catálogo modular (ruido, SDF, color), pero **VERK es comercial** | **No incorporarla**: escribir las funciones necesarias (ruido, curl, fbm), que son pocas y ya existen en F2. Solo se usaría si decides patrocinar |
| Three.js r187 | Instalado; MIT | En F1 costó 137 KiB gzip y una tarea de 184–322 ms. Aquí no aporta: no hay escena 3D | **Descartado** (regla de F3) |
| WebGL-Fluid-Simulation (PavelDoGreat) | **MIT**, © 2017 Pavel Dobryakov | Referencia de calidad para el fluido | **Estudiarla, no copiarla**. La implementación de B será propia, siguiendo Harris 2004. Si se reutiliza alguna pieza literal, se conserva el aviso MIT |
| **WebGPU** + compute shaders | Disponible en este Chrome. En Safari y Firefox el soporte es reciente y no se puede probar aquí | La reacción-difusión y el fluido encajan bien en compute: menos pasadas y almacenamiento sin ping-pong | **Experimental y opcional**. WebGL2 es la base obligatoria (§7) |

## 3. Arquitectura prevista

```
lab/f3-generative-experience/
  RESEARCH.md · REPORT.md
  core/        gl.js (OGL o capa propia: programa, triángulo, render targets, ping-pong) · loop.js (un solo rAF,
               pausa fuera del viewport, presupuesto adaptativo) · mark.js (SDF por barra + respiración + coreografía
               por el eje, a partir de F2 Presentation) · halftone.glsl.js (retícula 45° común) · noise.glsl.js
  liquid/      A · domain warping + curl (sin estado, 1 pasada)
  fluid/       B · stable fluids a resolución reducida (velocidad 128², tinte 512²) + composición halftone
  reaction/    C · Gray-Scott 256², 8–16 iteraciones por frame + composición halftone
  compare/     las 3 lado a lado · controles: intensidad, velocidad, respuesta al cursor · modo autónomo / interactivo
  header/      indicadores A (ruta), B (isotipo activo), C (coordenadas), A+B · demo de recorrido completo + monitor
  portfolio/   propuesta 1 y propuesta 2 · sistema de previews (captura → ampliación → panel → iframe bajo demanda → enlace)
  page/        página completa integrada (hero + header + servicios + método + sistemas + contacto + footer)
  tools/       build (esbuild ya instalado) · shots · record (ffmpeg del sistema) · measure · check (axe)
  shots/ media/
```

- **No se modifican** `lab/f1`, `lab/f2-exploration` ni `lab/f2-presentation`. Lo reutilizable (tokens, header geo + wipe, datos de Sistemas) se **lee** o se copia como variante dentro de F3.

## 4. Riesgos técnicos

1. **Coste del fluido en móvil.** Jacobi (20–40 iteraciones) es la pasada más cara. Se mitiga con resolución reducida, iteraciones adaptativas y half-float.
2. **Half-float y float en iOS.** `EXT_color_buffer_half_float` existe desde iOS 15, pero no se puede verificar aquí. Hay que detectarlo y caer a A (sin estado) si falta.
3. **Pérdida de contexto WebGL.** El fluido y la reacción-difusión pierden su estado. Se gestionan `webglcontextlost` y `restored` y se mide el tiempo de recuperación con `WEBGL_lose_context`.
4. **La reacción-difusión necesita muchas iteraciones** para evolucionar visiblemente. Hay que fijar un presupuesto por frame y decidir si sigue corriendo cuando la pestaña no se ve (no: se congela).
5. **Mac con dos GPU.** Las cifras de WebGL salen de la AMD, y WebGPU usaría la Intel.
6. **Sin Safari, Firefox ni dispositivos reales.** Instalar navegadores de Playwright requiere tu autorización.
7. **Legibilidad.** El halftone violeta sobre cream necesita zonas limpias de verdad. En F2, Trama mostró rectángulos de calma visibles; F3 las resolverá con máscaras suaves derivadas del texto, no con rectángulos.

## 5. Estrategia de rendimiento

- **Ciclo de render:** un solo rAF, y solo con la escena visible y la pestaña activa (como en F2: 0 frames fuera del viewport y en pausa).
- **Simulación desacoplada de la pantalla:** la simulación corre a baja resolución, y la composición halftone, a DPR ≤ 1.5 con escala adaptativa.
- **Arranque sin bloquear el hilo principal:** shaders compilados en paralelo (`KHR_parallel_shader_compile`, ya en F2). El SDF se calcula en un Worker si supera ~30 ms.
- **Fallback estático:** el SVG oficial y un póster AVIF generado del propio campo. El H1 sigue siendo el LCP.
- **Mediciones:**
  - Gzip por variante.
  - Inicialización.
  - GPU por frame (`EXT_disjoint_timer_query_webgl2`), FPS y CPU.
  - Memoria de buffers (calculada a partir de las texturas).
  - Rendimiento a DPR 1, 2 y 3.
  - Móvil emulado con CPU ×4.
  - Recuperación tras `loseContext()`.

## 6. Sistemas / Portfolio: recursos reales disponibles

- **Logos en `public/project-logos/`:**
  - Sonoro (favicon SVG), DocLink (3), PRISMA (3), CleanSolarAus (2 SVG), Riot, Bufón (2), Bloom Undies (2), WATERLÜ (11).
  - **Los Fibos:** solo `fibos/isonegro.png`.
  - **UX Analyzer: no tiene logo.**
- **Capturas de producto: ninguna en el repositorio.**
- **URLs** (de `lab/f1/systems/data.mjs`, procedentes del sitio en producción) y política de embebido, comprobadas hoy:

  | Sistema | URL | ¿Se puede embeber? |
  |---|---|---|
  | Sonoro | sonoro-six.vercel.app | **Sí** (sin XFO ni CSP) |
  | PRISMA | prisma-site-eight.vercel.app | No (`X-Frame-Options: DENY`) |
  | CleanSolarAus | cleansolaraus.com | No (`SAMEORIGIN`) |
  | Los Fibos | losfibos.com | Técnicamente sí, pero su **contenido está pendiente de aprobación** |
  | WATERLÜ | waterlu.com.mx | No (`DENY`) |
  | DocLink, UX Analyzer, Riot, Bufón, Bloom Undies | Sin URL verificada | — (DocLink sigue sin enlace, por regla) |

## 7. Decisiones que necesito antes de construir

1. Cómo obtener **OGL**: copiar el módulo dentro del lab, usar una capa propia o instalarlo (que modifica `package.json`).
2. **LYGIA**: no usarla o patrocinar.
3. **Capturas de los productos:** autorización para capturar las URLs públicas, y qué hacer con Los Fibos y con los 5 sistemas sin URL.
4. **WebGPU**: solo investigación o una variante experimental adicional.

## Bibliografía

- **Verificado hoy (2026-11-04) en la fuente:** OGL (registro npm: versión, fecha y licencia), LYGIA (README y LICENSE en GitHub; registro npm) y la licencia de WebGL-Fluid-Simulation.
- **El resto son referencias académicas y técnicas citadas, no reconsultadas en esta sesión.**

- OGL: https://ogl.dev/ · https://github.com/oframe/ogl · npm `ogl` 1.0.11, Unlicense.
- LYGIA: https://lygia.xyz/ · licencia https://lygia.xyz/license · https://github.com/patriciogonzalezvivo/lygia (README, sección License) · Prosperity License 3.0.0.
- The Book of Shaders, P. Gonzalez Vivo y J. Lowe: https://thebookofshaders.com/ (cap. 11–13: ruido, fBm).
- I. Quilez, *Domain Warping*: https://iquilezles.org/articles/warp/
- R. Bridson, J. Houriham, M. Nordenstam, *Curl-Noise for Procedural Fluid Flow*, SIGGRAPH 2007.
- J. Stam, *Stable Fluids*, SIGGRAPH 1999.
- M. Harris, *Fast Fluid Dynamics Simulation on the GPU*, GPU Gems cap. 38: https://developer.nvidia.com/gpugems/gpugems/part-v-image-processing/chapter-38-fast-fluid-dynamics-simulation-gpu
- R. Fedkiw, J. Stam, H. W. Jensen, *Visual Simulation of Smoke* (vorticity confinement), SIGGRAPH 2001.
- P. Dobryakov, WebGL-Fluid-Simulation (MIT): https://github.com/PavelDoGreat/WebGL-Fluid-Simulation
- J. E. Pearson, *Complex Patterns in a Simple System*, Science 261, 1993 (Gray-Scott).
- K. Sims, *Reaction-Diffusion Tutorial*: https://www.karlsims.com/rd.html
- P. Felzenszwalb, D. Huttenlocher, *Distance Transforms of Sampled Functions*, 2012 (SDF, ya usado en F2).
- MDN, WebGL API: https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API · WebGPU API: https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API
