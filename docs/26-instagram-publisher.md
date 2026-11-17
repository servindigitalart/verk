# 26 · Publicador de Instagram

> Estado al 2026-11-17: **operación automática diaria con el director de arte autónomo (Lean).** El cron de `social.yml` está activo y `SOCIAL_ENABLED=true`. Cada ejecución programada genera, valida, guarda en Drive y publica a la hora exacta, sin aprobación humana. Una pieza que no supera las puertas objetivas o la regla de calidad no se publica: queda `failed` en Drive con todas sus imágenes, y el horario se queda sin publicación (no hay respaldo con el sistema anterior). `social-publish-ready` se conserva para publicar a mano una pieza `ready`.

## 1. Qué hace

En cada horario (08:00 y 13:00, imagen individual; 19:00, carrusel de 5 slides; hora de León, UTC−6 todo el año):

1. Revisa el `manifest.json` del horario en Drive y no hace nada si ya está publicado (o, en el respaldo, si ya existe).
2. **Editor** (`TEXT_MODEL`): elige tema y objetivo (sin repetir los temas recientes) y escribe el copy con `00` y `05`: titular y texto secundario por imagen; CTA y microcopy en el cierre (carrusel) o cuando el objetivo es conversión (individual). Sin microencabezados. Salida estructurada estricta; las reglas de copy (`05`), las cifras y el caption se comprueban en código **antes de pagar imágenes**.
3. **Director de arte** (`TEXT_MODEL`, `08`): dos tratamientos divergentes, «encaje» y «comodín», con tesis visual, metáfora, lenguaje de la biblioteca, materia, paleta, luz, composición, firmas y plan de cada imagen. La memoria visual (manifests recientes) excluye los lenguajes recientes y prohíbe repetir metáforas y motivos. En el individual el concepto es de una sola imagen; nunca una slide suelta.
4. **Exploración:** un boceto barato de la primera imagen de cada tratamiento (`low`, 768×960) → `exploracion/` en Drive.
5. **Selección** (`VISION_MODEL`): comparación por pares con la rúbrica de `08`; los empates van al tratamiento más ambicioso.
6. **Producción** (`high`, 1088×1360): la imagen final es una edición del boceto elegido (conserva la composición). En el carrusel, las slides 2–5 se generan en paralelo con la portada como referencia de **estilo** (no de composición).
7. **Acabado determinista:** reducción a 1080×1350 (misma proporción) y **wordmark oficial compuesto desde `src/assets/brand/wordmark.svg`** en la esquina inferior que dejó libre la dirección (§3).
8. **Puerta objetiva** (una llamada de visión para todas las imágenes, vistas a 390 px de ancho): copy letra por letra, texto no solicitado (encabezados, numeración, etiquetas), marcas tipo logo y marcas de terceros.
9. **Crítico** (una llamada de visión): rúbrica de `08` con evidencia, anclas de calidad en `scripts/social/anchors/` y la huella visual para la memoria.
10. **Refinamiento acotado:** como mucho 1 imagen (individual) o 2 (carrusel), solo por problemas objetivos o «mayores» del crítico, y solo si cabe en el presupuesto. Se vuelve a pasar la puerta por las imágenes refinadas y, si el motivo era del crítico, el crítico una vez más. La versión anterior queda en `rechazos/`.
11. **Regla de publicación** (código, `creative.mjs decide`): todas las puertas superadas; ninguna dimensión ≤ 2; idea ≥ 4 e identidad ≥ 4 (y coherencia ≥ 4 en el carrusel); media ≥ 3.5. Si no se cumple: `failed`, sin publicar.
12. **Drive:** `exploracion/`, `original/`, `final/`, `rechazos/`, `manifest.json` y, en carrusel, `hoja-de-contacto.jpg`.
13. Espera a la hora exacta del horario y **publica** (sin cambios respecto a la versión anterior): comparte `final/*.jpg`, comprueba bytes JPEG públicos, crea los contenedores, `media_publish`, verifica (`IMAGE` o `CAROUSEL_ALBUM` con 5 hijos), guarda el permalink y **retira siempre el permiso público**.

## 2. Archivos

| Archivo | Función |
|---|---|
| `scripts/social/run.mjs` | Orquestador y CLI: `--slot 0800\|1300\|1900 [--dry-run] [--now]` |
| `scripts/social/creative.mjs` | Director de arte autónomo: editor, dirección, bocetos, selección, producción, wordmark, puerta, crítico, refinamiento, regla de publicación, memoria |
| `docs/creative-prompts/08-DIRECCION-DE-ARTE.md` | Núcleo de identidad, licencia editorial, firmas, biblioteca de lenguajes y rúbrica (el código las envía literales) |
| `scripts/social/anchors/` | Anclas del crítico: sistema anterior (nivel 2) y carrusel Lean del 2026-11-13 (nivel 4 de calidad, no de estilo) |
| `scripts/social/validate.mjs` | Imagen, copy, caption, comparación de texto, URL pública |
| `scripts/social/openai.mjs` | Verificación de modelos, imágenes, Responses, costo por llamada |
| `scripts/social/instagram.mjs` | Contenedores, estado, individual, carrusel, conciliación |
| `scripts/social/drive.mjs` | OAuth, carpetas, subida, manifest, permisos |
| `scripts/social/http.mjs` | Reintentos acotados y errores sin credenciales |
| `scripts/social/auth-google.mjs` | Uso local, una sola vez: obtiene el refresh token |
| `scripts/social/drive-check.mjs` | Prueba de conexión con Drive (E2), sin OpenAI ni Instagram |
| `.github/workflows/social-drive-check.yml` | Manual: prueba de Drive con los tres secretos de Google |
| `.github/workflows/social-publish-ready.yml` | Manual: publica una pieza ya `ready`, con confirmación escrita; nunca genera |
| `scripts/social/social.test.mjs` | 38 pruebas con red y OpenAI simulados (se ejecutan antes de cada generación en CI) |
| `.github/workflows/social.yml` | Cron de los tres horarios + respaldos, y ejecución manual |

Sin dependencias nuevas ni cambios en `package.json`. `sharp` llega como dependencia de Astro: si Astro dejara de traerlo, habría que declararlo.

## 3. Identidad: wordmark oficial y marcas

- **Wordmark:** nunca lo dibuja el generador. El código lo compone desde `src/assets/brand/wordmark.svg` (220 px de ancho en 1080, margen 48 px) en la esquina inferior planificada. Mide la esquina **antes** de componer: color medio, contraste y ocupación (desviación tras desenfoque, que ignora el grano de papel y detecta objetos).
  - Color: **ink** si alcanza el mínimo (sobre cream, violet, lime y tonos medios); **cream** solo donde ink no llega (fondos oscuros).
  - Mínimo de contraste **3:1**. Un logotipo no es texto: WCAG 1.4.3 exime a los logotipos, y 3:1 es el criterio de objetos gráficos (1.4.11). El umbral de 4.5:1 de texto normal no se aplica.
  - Ocupación ≤ 24. Calibrado con el carrusel del 2026-11-13: violeta con grano 2–4; zona con objetos 65–80.
  - Si la esquina planificada no es apta se prueba la otra esquina inferior; si ninguna lo es, es un problema objetivo (se refina o no se publica).
- **Isotipo:** no se genera ni se compone en esta versión. Nunca se combina con el wordmark.
- **Marcas inventadas o de terceros:** la puerta pregunta por marcas que se lean como logo (letras, monograma, insignia, icono, barras paralelas dispuestas como logo) y por marcas de terceros. Cualquiera bloquea.

## 4. Texto, encabezados y caption

- **Sin microencabezados (individual y carrusel):** ni numeración, ni contadores («01 / 05»), ni categorías, etiquetas, antetítulos o encabezados técnicos, ni equivalentes. Se aplica en cuatro capas:
  1. **redacción:** el esquema del editor no tiene campo de etiqueta y la instrucción lo prohíbe;
  2. **dirección de arte:** `08` y el prompt del director;
  3. **prompts de imagen:** cada prompt prohíbe cualquier texto de cabecera y pide usar ese espacio como aire, sin simplificar la imagen;
  4. **validación:** la puerta lo detecta y bloquea (abajo).
- **Copy en la imagen:** cada texto aprobado debe aparecer letra por letra en la transcripción a 390 px (solo se normalizan espacios, saltos de línea y palabras partidas con guion).
- **Texto no solicitado, sin falsos positivos:**
  - el copy nunca lleva cifras (se comprueba antes), así que **cualquier cifra** en la imagen es no solicitada (`01 / 05`, contadores);
  - un bloque que la visión marca como no solicitado cuenta solo si contiene una palabra ajena al copy;
  - cualquier otro bloque, solo si contiene dos;
  - nunca cuentan fragmentos de palabras del copy (cortes de línea o guiones) ni transcripciones imperfectas (distancia de edición 1–2).
- **Pantallas y documentos** dentro de la imagen muestran líneas abstractas, no palabras: todo texto visible es copy aprobado.
- **Caption** (sin hashtags, sin cifras, ≤ 2 200 caracteres, sin palabras prohibidas):
  - individual: titular, texto secundario y «CTA · microcopy» si hay CTA;
  - carrusel: el hook del editor y «Solicitar auditoría · Auditoría gratuita y personalizada · Por WhatsApp».

## 5. Seguridad operativa

- **Duplicados:**
  - el grupo de concurrencia es por horario;
  - el `manifest.json` lleva la clave fecha local + horario;
  - con `published`, la ejecución termina sin hacer nada.
- **Publicación parcial:**
  - nunca hay padre de carrusel sin los hijos `FINISHED`;
  - un hijo en `ERROR` o `EXPIRED` corta todo antes de crear el padre.
- **`media_publish`:** nunca se reintenta.
  - Si Meta lo rechaza (4xx), no hubo publicación.
  - Si se cae la red o hay un 5xx, se consulta `/{ig-user}/media` buscando el mismo caption, publicado después del inicio.
  - Si no aparece, el estado queda `publishing` y la siguiente ejecución vuelve a conciliar, sin publicar de nuevo.
- **Reintentos:** 429, 5xx y errores de red se reintentan con espera creciente (1, 2 y 4 s). Los demás 4xx no se reintentan. El 429 por límite de gasto de OpenAI no se reintenta.
- **Fallo al publicar:** la pieza vuelve a `ready`. Una reejecución manual solo publica, sin volver a generar ni pagar.
- **Logs públicos** (el repositorio es público):
  - solo muestran IDs, estados y número de llamadas;
  - el copy, los prompts y el detalle de los errores van al manifest en Drive;
  - los tokens viajan en cabeceras, nunca en URLs.
- **Interruptores:**
  - **cuenta:** cada ejecución comprueba primero (gratis) que el token de Instagram apunta a `INSTAGRAM_USERNAME` (@verk.digital), y después que los tres modelos existen. Si algo no cuadra, no se gasta nada;
  - **publicación revisada:** `--publish-ready` (workflow `social-publish-ready`) publica solo una pieza `ready` de la fecha y el horario indicados, con `SOCIAL_ENABLED=false`, y exige escribir «PUBLICAR AAAA-MM-DD HHMM». Nunca genera y no recibe la clave de OpenAI;
  - sin `--dry-run` ni `--publish-ready`, nada ocurre salvo que `SOCIAL_ENABLED=true`;
  - `--dry-run` genera y guarda, pero nunca comparte archivos ni llama a Instagram (consume OpenAI).

## 6. Medición de consumo por pieza

- Cada llamada a OpenAI (editor, director de arte, bocetos, selección, imágenes finales, puerta, crítico, refinamientos) se guarda en `manifest.usage[]` con `step`, `model`, `usage` (tokens tal como los devuelve la API) y `costUsd`.
- `manifest.cost.usd` es la suma de la pieza y `manifest.cost.prices` la fecha de la tabla de precios. Las regeneraciones cuentan.
- La tabla está en `scripts/social/openai.mjs` (`PRICES`, verificada el 2026-11-10, en USD por 1M tokens):

  | Modelo | Precio |
  |---|---|
  | `gpt-image-2.6-sunburst` | texto 5 · imagen 8 · imagen en caché 2 · salida 30 |
  | `gpt-6.1-sol` | 2 · caché 0.10 · salida 10 |
  | `gpt-6.1-terra` | 1 · caché 0.05 · salida 5 |

- Si un modelo no está en la tabla, se guardan los tokens y el costo queda `null`. Hay que actualizar la tabla si cambian los precios.

## 7. Límites de gasto en OpenAI (lo configuras tú)

Recomendación: un **proyecto dedicado** (p. ej. «verk-social») con su propia API key, para que el límite y el consumo de este publicador estén aislados.

1. **Límite del proyecto:**
   1. platform.openai.com → selecciona el proyecto → **Project settings → Limits**.
   2. Pulsa **Edit spend limit** y define el límite mensual.
2. **Límite de la organización** (red de seguridad):
   1. **Organization settings → Limits**.
   2. En **Spend**, pulsa **Edit spend limit**.
   3. Fija el **Monthly spend limit** y activa **Enforce a hard limit**. Sin el límite estricto, solo hay avisos.
3. **Al llegar al límite:** la API responde **HTTP 429** con `project_spend_limit_exceeded` u `organization_spend_limit_exceeded`. El publicador no reintenta, marca la pieza `failed` y no publica. Las siguientes ejecuciones fallan igual hasta el mes siguiente o hasta que subas el límite.
4. **Referencia:** con el director Lean, ~20–25 USD al mes con 3 piezas diarias (§13). La cifra real sale de `manifest.cost`.

La documentación de OpenAI no describe límites por API key ni restricción de modelos por proyecto, así que no se usan.

## 8. Modelos

| Variable | Valor | Verificación |
|---|---|---|
| `IMAGE_MODEL` | `gpt-image-2.6-sunburst` | Ficha oficial: `/v1/images/generations` y `/v1/images/edits`, tamaños libres múltiplos de 16 |
| `TEXT_MODEL` | `gpt-6.1-sol` | Ficha oficial: Responses, entrada de texto e imagen, salidas estructuradas |
| `VISION_MODEL` | `gpt-6.1-terra` | Ficha oficial: Responses, entrada de imagen, salidas estructuradas |

- Los tres identificadores salen de las fichas oficiales (2026-11-10).
- Como no hay `OPENAI_API_KEY` local, no se pudo consultar `/v1/models` con tu cuenta. Por eso **cada ejecución hace primero `GET /v1/models/{id}`** (gratis) para los tres. Si alguno no existe para la clave, la ejecución aborta antes de cualquier llamada de pago.

## 9. Configuración pendiente (tú)

1. **Google Cloud:**
   1. Crea un proyecto y activa la Drive API.
   2. Configura la pantalla de consentimiento como «External» y pásala a **In production**. En «Testing», el token caduca a los 7 días.
   3. Usa el cliente OAuth de tipo **Web application** del proyecto `verk-social`. En **Authorized redirect URIs** registra exactamente `http://localhost:8765/oauth2callback` (sin barra final; un cambio puede tardar unos minutos en aplicarse).
   4. En **Data Access**, añade solo el permiso `.../auth/drive.file`.
2. **Refresh token:**
   1. Pon `GOOGLE_OAUTH_CLIENT_ID` y `GOOGLE_OAUTH_CLIENT_SECRET` del cliente Web en `.env`.
   2. Ejecuta `node --env-file=.env scripts/social/auth-google.mjs`. El script abre el navegador (macOS), usa PKCE (S256) y `state`, y espera la autorización 5 minutos.
   3. Solo si Google concede exactamente `drive.file`, guarda el token en `.env` (permisos 0600) sin imprimirlo. Si algo falla, `.env` no se modifica.
   4. Otra URI: variable `GOOGLE_OAUTH_REDIRECT_URI` (debe ser `http://localhost` o `http://127.0.0.1` con puerto, y estar registrada en el cliente).
   5. Comprueba la conexión con `node --env-file=.env scripts/social/drive-check.mjs`, o en GitHub con el workflow manual `social-drive-check`, que solo recibe los tres secretos de Google.
3. **OpenAI:** crea el proyecto y la API key, y configura los límites del §7.
4. **GitHub (Settings → Secrets and variables → Actions):**
   - **Secrets:** `OPENAI_API_KEY`, `INSTAGRAM_ACCESS_TOKEN`, `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `GOOGLE_OAUTH_REFRESH_TOKEN`.
   - **Variables:**
     - `SOCIAL_ENABLED=false`
     - `INSTAGRAM_USER_ID=17841420522725752`
     - `INSTAGRAM_USERNAME=verk.digital`
     - `META_GRAPH_API_VERSION=v26.0`
     - `IMAGE_MODEL`, `TEXT_MODEL`, `VISION_MODEL`
     - `DRIVE_ROOT_FOLDER_ID` (opcional)
5. **Versionar en git:** `docs/creative-prompts/` (el pipeline lo lee en CI), `scripts/social/`, `.github/workflows/social.yml`, este documento y `.env.example`. El workflow solo aparece en GitHub después del push.

## 10. Etapas siguientes (cada una requiere autorización)

| Etapa | Contenido |
|---|---|
| **E2** ✅ | Drive con tu OAuth: carpeta, subida, MIME/tamaño/MD5, descarga idéntica, acceso anónimo privado → público (JPEG real, `image/jpeg`) → retirado. Verificado en local y en GitHub Actions (2026-11-11). |
| **E3** (sustituida) | Primer carrusel real: `social` con `dry_run` (una ejecución editorial, hasta 2 regeneraciones por slide) → revisión humana de las 5 imágenes, la hoja de contacto, el copy, el caption y el costo → `social-publish-ready` con confirmación. Requiere `OPENAI_API_KEY` e `INSTAGRAM_ACCESS_TOKEN` en GitHub. |
| **E4** ✅ | Operación automática: cron activo y `SOCIAL_ENABLED=true`, sin revisión humana (autorizado el 2026-11-11). La primera pieza es el carrusel de las 19:00 del 2026-11-11. |

## 11. Operación

**Horarios** (León, UTC−6 todo el año): 08:00 y 13:00, imagen individual; 19:00, carrusel de 5 slides. El cron arranca 90 min antes (12:30, 17:30 y 23:30 UTC), y la publicación espera a la hora exacta.

**Pieza revisada por una persona** (primer carrusel y cualquier pieza que quieras aprobar a mano):
1. Actions → `social` → slot `1900`, `dry_run` activado. Genera, valida y deja la pieza `ready` en `VERK Social/AAAA/MM/AAAA-MM-DD/1900-carrusel/`.
2. Revisa en Drive `final/`, `hoja-de-contacto.jpg` y `manifest.json` (`copy`, `caption`, `cost`, `validation`).
3. Actions → `social-publish-ready` → la misma fecha y horario, y en `confirm`: `PUBLICAR 2026-11-12 1900`.
4. El manifest queda `published`, con `mediaId`, `containerIds`, `permalink` y `verification`.

**Operación diaria (activa desde 2026-11-11):** cron en `social.yml` (`30 12`, `30 17` y `30 23` UTC, más los respaldos `0 13`, `0 18` y `0 0`) y variable `SOCIAL_ENABLED=true`.
- **Apagar todo al instante:** `gh variable set SOCIAL_ENABLED --body false`. Las ejecuciones programadas terminan sin hacer nada.
- **Comprobar credenciales gratis:** Actions → `social` → `check_only`. Valida la cuenta @verk.digital, los modelos de OpenAI y Drive; no genera ni publica.
- **Respaldo:** GitHub puede retrasar o descartar un cron. El 2026-11-11 no disparó el de las 17:30, así que no hubo ejecución ni publicación. Por eso cada horario tiene un segundo cron 30 min después del arranque:

  | Respaldo (UTC) | León | Horario |
  |---|---|---|
  | `0 13` | 07:00 | 08:00 |
  | `0 18` | 12:00 | 13:00 |
  | `0 0` | 18:00, mismo día en León | 19:00 |

  Corre con `--only-if-missing`: solo actúa si ese día y horario todavía no tienen `manifest.json`. Con cualquier manifest (`published`, `failed`, `generating`, `ready` o `publishing`) termina sin hacer nada. Nunca genera una segunda pieza ni reintenta una fallida. Los dos crons de un horario comparten grupo de concurrencia, así que nunca corren a la vez.
- **Sin retroactivos:** GitHub no ejecuta horarios que ya pasaron. Un horario ya `published` nunca se repite.
- **Retrasos:** si GitHub arranca tarde y la hora ya pasó, se publica en cuanto la pieza está validada.
- **Riesgo:** GitHub desactiva los cron de repositorios públicos tras 60 días sin actividad en el repositorio (avisa por correo). Un commit o reactivarlo en Actions los restablece.

## 12. Recuperación de errores

| Estado del manifest / síntoma | Qué pasó | Qué hacer |
|---|---|---|
| `failed`, `step: generate`, «calidad insuficiente» | La pieza no superó la puerta objetiva o la regla de calidad (`errors[].detail` lista los motivos; `validation` guarda puerta, crítico y refinamientos; las imágenes están en `final/`) | No se publica por diseño. Si quieres esa franja cubierta, genera una pieza nueva como se indica abajo; nunca se publica la rechazada |
| `failed`, `step: generate` (otro mensaje) | Copy o dirección de arte inválidos, o un error de OpenAI | Revisa `errors[]`. Para recuperar el horario: Actions → `social` con `date` y `slot` del horario, `dry_run` desactivado, `now` activado y, si quieres conservarlo, `objetivo`. Genera desde cero en el mismo manifest; los intentos anteriores y su costo quedan en `attempts[]`, y el total del horario en `cost.slotUsd` |
| `ready` con un error en `errors[]` (`step: publish`) | Meta rechazó la URL o un contenedor quedó en `ERROR`/`EXPIRED`; no se publicó nada; los permisos se retiraron | Corrige la causa y lanza `social-publish-ready`: solo publica, sin regenerar |
| `publishing` | La respuesta de `media_publish` fue incierta y la conciliación no encontró la publicación | No reintentes a mano. La siguiente ejecución del horario (o `social-publish-ready`) vuelve a conciliar. Si la encuentra, queda `published`; si no, `failed`, sin publicar de nuevo. Comprueba el perfil antes de volver a generar |
| `published`, `verification.ok = false` | Publicado, pero la consulta posterior no coincidió (tipo o número de hijos) o falló | Revisa el permalink en el perfil. Nunca se republica automáticamente |
| Workflow en rojo con «la cuenta de Instagram es @…» | El token apunta a otra cuenta | Corrige `INSTAGRAM_ACCESS_TOKEN` o `INSTAGRAM_USERNAME` |
| `organization_spend_limit_exceeded` / `project_spend_limit_exceeded` / `credit_balance_exhausted` | Límite de gasto alcanzado o créditos agotados (§7) | Sube el límite o añade créditos. Ningún error de API o infraestructura cuenta como rechazo ni provoca regeneraciones: la ejecución se detiene al instante |
| «no se pudo retirar el permiso público» en el log | Falló la retirada del enlace público | Retíralo a mano en Drive (Compartir → Restringido) |

## 13. Costo por pieza (medido)

Prueba integral Lean del 2026-11-13 (carrusel, 12 llamadas): **0.4357 USD** — editor 0.023, director de arte 0.045, 2 bocetos 0.047, selección 0.006, 5 imágenes finales 0.300, puerta 0.003, crítico 0.013. Imagen `high` 1088×1360 ≈ 0.060 USD; boceto `low` 768×960 ≈ 0.023 USD.

| Pieza | Típico | Máximo normal (planificador) | Tope duro por ejecución |
|---|---|---|---|
| Carrusel | ~0.45 USD (+0.08 por refinamiento) | 0.90 USD | 1.35 USD (`MAX_CAROUSEL_USD`) |
| Imagen individual | ~0.17 USD (+0.07 por refinamiento) | 0.25 USD | 0.40 USD (`MAX_INDIVIDUAL_USD`) |

Con 2 individuales y 1 carrusel al día: ~20–25 USD al mes. El sistema anterior medía ~0.13 por individual y ~0.65 por carrusel (~28–30 USD al mes).
