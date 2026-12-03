# VERK — Propuestas de copy para la homepage

> **Qué es:** cuatro rutas de comunicación para la homepage, su comparativa y una dirección recomendada completa. Es material para discutir y elegir. **Ningún texto de este documento está aprobado ni publicado.**
>
> **Fecha:** 2026-11-06.
>
> **Fuentes leídas:**
> - `~/Downloads/deep-research-report.md` (investigación externa);
> - `docs/23-advertising-business-language.md` (lenguaje comercial) y `docs/24-advertising-visual-language.md` (lenguaje visual);
> - `docs/01-brand-strategy.md`, `docs/06-content-strategy.md` (oferta y auditoría), `docs/12-hero-copy-exploration.md`, `docs/16-systems-architecture.md`, `docs/project-content/*.md`;
> - código de la homepage: `src/components/site/{Hero,Services,Method,Systems,Contact}.astro`, `src/data/systems.js`, `src/data/contact.js`, `src/styles/site.css`.
>
> **Archivos que no existen:** ningún documento obligatorio falta. El único `docs/06-*` es `06-content-strategy.md`; contiene la oferta de auditoría.

---

## 1. Executive summary

- **Diagnóstico.** La homepage ya tiene la mejor frase del repositorio («Construimos sistemas. No sitios.») y las mejores preguntas de venta. Esas preguntas («¿Dónde se pierden los clientes? ¿Qué tarea se repite más?…») están **enterradas en el paso 01 del Método**. Al hero le falta decir *qué problema* resuelve el sistema antes de que el visitante tenga que interpretarlo.
- **Cuatro rutas desarrolladas, con argumentos distintos:**

  | Ruta | Argumento | Hero representativo |
  |---|---|---|
  | **A · Problema** | «Esto te pasa.» Escenas concretas del contacto perdido. | «Te escribieron. Nadie contestó.» |
  | **B · Problema → Sistema** | «Esto te pasa porque no hay sistema.» Tensión y respuesta en la misma frase. | «El problema no es el sitio. Es lo que pasa después.» |
  | **C · Sistema** | «Tu negocio ya funciona como sistema; lo construimos.» | «Tu negocio ya es un sistema. Falta construirlo.» |
  | **D · Resultado** | «Así se ve tu operación cuando funciona.» Resultados operativos, no de crecimiento. | «El seguimiento ocurre. Aunque nadie se acuerde.» |

- **Recomendación (§6–7):** una síntesis que **conserva «Construimos sistemas. No sitios.» como titular** y le da al subtítulo el trabajo del problema. El titular declara qué es VERK; el subtítulo nombra el dolor: «Los clientes no se pierden en tu página. Se pierden en el mensaje que nadie contestó y en el seguimiento que nadie hizo.»
  - Se añade una **sección de tensión nueva** entre el hero y Servicios, construida con las preguntas del Método.
  - Servicios pasa de describir disciplinas a explicar **qué tramo del recorrido** cubre cada una.
  - Sistemas recibe una entrada que explica **por qué** mostrar proyectos propios.
  - El cierre separa **diagnóstico** (el primer paso) de **WhatsApp** (el canal).
- **Ruta B** es la más fuerte comercialmente, **C** la de más personalidad y **A** la más clara. La síntesis toma la estructura de B, las escenas de A y el aplomo de C. La ruta D aporta los textos de beneficio.
- **Bloqueos antes de publicar (§8–9):**
  - si el diagnóstico es gratuito y qué incluye;
  - si se llama «auditoría» o «diagnóstico»;
  - el mensaje prellenado de WhatsApp;
  - el CTA primario del hero (P4 en doc 22);
  - la relación comercial real de cada proyecto, salvo WATERLÜ.

---

## 2. Lectura crítica de la investigación

El reporte es útil como **marco de arquitectura**. Como fuente de copy o de datos tiene problemas. Qué se toma y qué no:

### 2.1 Lo que se adopta

| Recomendación del reporte | Cómo se usa aquí |
|---|---|
| Problem-first + System-first en híbrido | Base de la ruta B y de la recomendación |
| Las tres preguntas del Método son el mejor gancho y «deben aparecer antes» | Se suben a una sección de tensión justo después del hero |
| Explicar beneficios antes que tecnologías | Cada disciplina abre con el tramo del recorrido que cubre, no con su nombre técnico |
| Explicar *por qué* importan los proyectos | Entrada nueva para Sistemas: qué capacidad prueba cada uno |
| CTA de menor compromiso, además del grande | Se distingue «diagnóstico» (compromiso bajo) de «conversar un proyecto» |
| El lenguaje del comprador: «clientes», «seguimiento», «herramientas que no se hablan», «información dispersa» | Vocabulario base de todas las rutas |
| Arquitectura Hero → Problema → Sistema → Método → Prueba → CTA | Se adopta. El sitio ya tiene todo menos la sección de Problema. |

### 2.2 Lo que se corrige o se descarta

| Problema del reporte | Por qué no se usa |
|---|---|
| **Diagnostica el sitio por documentos, no por el sitio publicado.** Dice que el hero tiene «lengthy explanations» y «walls of text». | El hero actual tiene un titular de 2 líneas y un subtítulo de 2 frases. El problema real no es la longitud: el titular es **abstracto** y el dolor llega tarde. |
| **Promesas que el reporte mismo desaconseja:** «We make sure no lead is left behind», «even when you sleep», «Soporte 24/7», «every hot lead is contacted instantly» | No verificables. CLAUDE.md, doc 21 §2 y la petición del usuario prohíben convertirlas en promesa. |
| **Datos inventados como ejemplo:** «Cut follow-up time 80%», «0 lost leads for X», «reduje 50% tareas manuales» y, sobre todo, «For PRISMA, we automated lead distribution across 3 brands» | **PRISMA es una plataforma de cine** (`src/data/systems.js`). El ejemplo es falso. Ninguna cifra se usa. |
| Estadística «~20% of time reconciling disconnected systems» | Sin fuente identificable en el reporte. No se usa. |
| «Consulta gratis» como palanca, por analogía con competidores | doc 06 dice «Gratuita para proyectos que califiquen»; el sitio dice «Sin compromiso». **Pendiente de validar.** |
| Clichés en sus propios ejemplos: «Work smarter, not harder», «Get Started Today», «Discover Your System», «Ready to fix your process?» | Exactamente el lenguaje intercambiable que doc 01 y doc 23 §11 prohíben |
| Escribir en inglés y traducir | Todo el copy de este documento se escribió en español |
| Competidores locales (GH Specialist, IONIAMEX) | No los verifiqué. Se toman como señal de mercado, no como hecho. |
| Considera «infraestructura digital» como jerga | Es parcialmente cierto para el titular. Como **etiqueta** (eyebrow) funciona y es la categoría de marca (doc 21 §2). Se conserva como etiqueta. |
| «Problem-first» como ganador por defecto | doc 12 ya advirtió el riesgo: «"you're losing leads right now!" is a classic anxious agency move». Un problem-first mal hecho convierte a VERK en una agencia ansiosa. Las rutas A y B lo resuelven con **escena y humor seco**, no con miedo. |

### 2.3 Lo que el reporte no ve

- **El tamaño del titular depende de su longitud.**
  - El H1 se dimensiona por ancho: `--km: 5.732` en `site.css:308` está calibrado para «Construimos sistemas.» (21 caracteres).
  - Un titular cuya línea más larga mida 27 caracteres se ve a ≈78% del tamaño actual.
  - **Cada línea de titular debería tener ≤ 21–24 caracteres** para conservar el impacto visual. Cambiar el titular exige recalibrar `--km`.
- **La identidad ya es «problema → sistema».** El subtítulo actual («De la primera visita al cliente que paga: sin seguimiento manual, sin leads perdidos, sin plantillas.») ya es híbrido. Solo está escrito en negaciones abstractas, en lugar de escenas.
- **La prueba es mayoritariamente propia.** Solo WATERLÜ es cliente declarado. El reporte asume casos de clientes que no existen.

---

## 3. Principios de copy para VERK

1. **Escena antes que categoría.** «Te escribieron a las 11 de la noche» vende más que «gestión de leads». La categoría («infraestructura digital») va en la etiqueta, no en el titular.
2. **Mecanismo, no promesa.** Se describe qué hace el sistema («registra el contacto, le asigna un siguiente paso»), nunca un resultado garantizado («no perderás clientes»).
3. **Dos tiempos, punto final.** El formato de marca es `Frase. Frase.` (doc 21 §20; doc 23 §7.2). La segunda frase gira o resuelve la primera.
4. **Humor seco, cero ansiedad.** «Hoy alguien copió un dato a mano. Otra vez.» sí. «¡Estás perdiendo ventas!» no.
5. **Nombrar cosas reales:** WhatsApp, formulario, CRM, agenda, cotización, hoja de cálculo. El decisor reconoce objetos, no abstracciones.
6. **El sistema siempre aparece.** Incluso la ruta de problema puro termina en «sistema». Es lo que separa a VERK de un freelancer de automatizaciones.
7. **Corto para el layout:**
   - titular: ≤ 24 caracteres por línea;
   - subtítulo: dos frases, ≈ 120–160 caracteres;
   - servicio: ≤ 2 frases (doc 11 Rule 9).
8. **La prueba se presenta como prueba de capacidad**, no como cartera de clientes.
9. **Vocabulario prohibido** (doc 23 §7.3 y la petición):
   - soluciones;
   - innovación;
   - transformación digital;
   - siguiente nivel;
   - potenciar;
   - impulsar el crecimiento;
   - de vanguardia;
   - expertos en;
   - casos de éxito;
   - contáctanos.

**Sobre «Construimos sistemas. No sitios.»:**
- Es posicionamiento puro y está bien escrito.
- Su debilidad es que no dice *para qué* sirve el sistema.
- Tiene tres usos posibles, que cada ruta explora:
  - **titular**, con un subtítulo que cargue el problema (rutas B y C);
  - **sello de marca** en la etiqueta o en el cierre (ruta A);
  - **remate** en Servicios o en el footer (ruta D).

---

## 4. Las cuatro rutas de comunicación

> **Formato:**
> - La cifra `[n]` junto a cada titular es la longitud de su línea más larga en caracteres. Con ≤ 21 el titular se ve igual de grande que hoy; con 27, a ≈ 78%.
> - El hero tiene hoy dos CTA: uno primario (lima) y uno secundario (contorno).
> - Las etiquetas de sección siguen el patrón actual `0N · Nombre`.

---

### Ruta A · Problem-first

**Argumento:** el visitante debe pensar «eso me pasa» antes de saber qué vende VERK. El problema se cuenta como **escena**: un mensaje, una hora, una persona que olvidó algo. La palabra «sistema» aparece en el subtítulo, nunca antes.

**Para quién funciona:** dueños y directores que viven el problema a diario y no buscan «infraestructura».

**Riesgo:** sonar a automatizador de WhatsApp y reducir la percepción de lo que VERK construye (doc 12, finalista B). Por eso cada subtítulo cierra en «sistema».

#### A.1 Hero

**Etiqueta:** `Infraestructura Digital`, la actual. Alternativa: `Para negocios con más mensajes que manos`, más personal y menos sobria.

| # | Titular | Subtítulo |
|---|---|---|
| A1 | **Te escribieron. / Nadie contestó.** `[15]` | Pasa en WhatsApp, en el formulario y en la llamada que nadie anotó. Construimos el sistema que recibe cada contacto y le da seguimiento. |
| A2 | **El cliente llegó. / El seguimiento no.** `[18]` | Entre el primer mensaje y la venta hay pasos que dependen de que alguien se acuerde. Los convertimos en un sistema que no depende de nadie. |
| A3 | **¿Dónde se pierden / tus clientes?** `[17]` | En el mensaje sin respuesta, en la cotización que no salió, en el dato que se copió mal. Encontramos el hueco y construimos lo que lo cierra. |
| A4 | **Hoy alguien copió / un dato a mano. Otra vez.** `[25]` | Cada tarea repetida es un punto donde la operación puede fallar. Construimos los flujos que la hacen sola, conectados al resto de tu negocio. |
| A5 | **Tienes las herramientas. / No se hablan.** `[24]` | Sitio, WhatsApp, CRM, agenda y una hoja de cálculo en medio. Las conectamos en un solo sistema para que la información no viaje a mano. |

**CTA principal:** `Encontrar el hueco`. Es nuevo, directo y conecta con el diagnóstico. Si se prefiere un CTA más convencional: `Solicitar diagnóstico` ⏳.

**CTA secundario:** `Ver cómo funciona`, el actual.

**Por qué funciona:** reconocimiento inmediato. A1 y A2 son las frases más cortas y legibles del documento, y entran a mayor tamaño que el titular actual. A4 es la más provocadora: humor seco con reconocimiento instantáneo.

#### A.2 Problema / tensión (sección nueva entre Hero y Servicios)

**Titulares alternativos:**
1. **Ningún cliente se pierde de golpe.** Se pierde por partes.
2. **El problema casi nunca es la venta.** Es todo lo anterior.
3. **Tu operación tiene huecos.** Aquí están los más comunes.

**Textos de apoyo:**
1. Un mensaje que llega fuera de horario. Un formulario que nadie revisa. Un seguimiento que depende de la memoria de alguien. Ninguno parece grave hasta que se suman.
2. La mayoría de los negocios no necesita más herramientas. Necesita que las que ya tiene trabajen juntas.
3. Lo que se repite, se olvida. Lo que se copia, se equivoca. Lo que no está conectado, se pierde.

**Situaciones reconocibles** (formato de lista con etiqueta mono):
- `23:14 · WhatsApp`: Alguien pidió precio. La respuesta salió al día siguiente, a las 10.
- `Formulario del sitio`: Llegaron tres solicitudes esta semana. Están en un correo que nadie abre.
- `Hoja de cálculo`: El mismo cliente aparece tres veces, con tres teléfonos distintos.

> Las horas y cantidades son **escenas ilustrativas**, no datos. Si se publican con formato de dato (mono, hora), conviene que el diseño las lea como ejemplo, no como registro.

#### A.3 Servicios / sistema

**Titular de sección:** **Cuatro huecos. / Un sistema.** Es una variante del actual «Cuatro disciplinas. Un sistema.»

| Disciplina | Titular | Descripción | Beneficio operativo | Conexión con el sistema |
|---|---|---|---|---|
| **Sitios Web** | El que llega y no encuentra a quién hablarle. | Un sitio que lleva al visitante a una conversación, no a una página de contacto genérica. | Las visitas se convierten en contactos registrados. | Es la entrada: todo lo que capta llega directo al CRM. |
| **Automatizaciones** | El seguimiento que nadie programó. | Flujos que envían confirmaciones, recordatorios y seguimientos a tiempo, sin que alguien tenga que acordarse. | Lo repetitivo ocurre solo y a tiempo. | Se activan con lo que entra por el sitio y por WhatsApp. |
| **Integraciones CRM** | El dato que vive en tres lugares. | Conectamos CRM, WhatsApp, formularios y calendario para que cada cliente exista una sola vez. | Una sola versión de cada cliente. | Es el centro: todas las piezas leen y escriben aquí. |
| **Herramientas con IA** | La pregunta que se contesta igual cien veces. | Herramientas entrenadas en tu operación: responden, clasifican y preparan lo que hoy se hace a mano. | Menos trabajo repetitivo de criterio. | Trabajan sobre los datos que el sistema ya ordenó. |

#### A.4 Método

- **Titular:** **Primero, el hueco. / Después, el sistema.**
- **Introducción:** No empezamos por la tecnología. Empezamos por encontrar dónde se pierde el cliente.

| Paso | Texto |
|---|---|
| 01 · Entendemos | Preguntamos dónde se pierden los clientes, qué tarea se repite más y qué herramientas no están conectadas. |
| 02 · Diseñamos | Dibujamos el sistema completo, con cada paso del cliente, antes de escribir código. |
| 03 · Construimos | Construimos el sitio y todo lo que lo conecta a tu operación. Sin piezas sueltas. |
| 04 · Verificamos | Probamos cada flujo y cada integración. El sistema funciona antes de que lo llamemos terminado. |

**Cierre:** Cada hueco cerrado es un cliente que ya no depende de la suerte.

#### A.5 Sistemas

- **Titular:** **Sistemas.**, el actual.
- **Entrada:** Cada sistema empezó con un problema concreto. Estos son los que construimos, en qué estado están y qué resuelven.

#### A.6 Contacto

| # | Titular | Texto de apoyo |
|---|---|---|
| 1 | **¿Dónde se pierden / los tuyos?** | Revisamos tu operación y te decimos dónde están los huecos y qué haría falta para cerrarlos. |
| 2 | **Encontremos el hueco. / Después hablamos.** | Primero entendemos cómo llegan y se pierden tus clientes. El plan viene después. |
| 3 | **Un mensaje sin respuesta / es un buen lugar para empezar.** | Escríbenos por WhatsApp. Empezamos por lo que hoy se te está escapando. |
| 4 | **Tu operación, / revisada.** | Analizamos tu presencia digital y tus procesos, y te entregamos un plan concreto. Sin compromiso. |
| 5 | **Antes de construir, / preguntamos.** | Cuéntanos cómo trabajas hoy. Te decimos qué conectaríamos primero. |

**CTA:** `Encontrar el hueco` · `Solicitar diagnóstico` ⏳ · `Escribir por WhatsApp`.

---

### Ruta B · Hybrid: Problem → System

**Argumento:** cada titular tiene dos tiempos. **El primero nombra la tensión y el segundo responde con el sistema.** El visitante entiende por qué le importa y qué hace distinto a VERK en la misma lectura. Es la forma natural de la marca, que ya escribe así: «X. No Y.»

**Para quién funciona:**
- el decisor que reconoce el problema pero desconfía de las agencias (doc 12: «specifically educated»);
- el que necesita entender por qué un sitio solo no basta.

**Riesgo:** que la segunda frase suene a eslogan si es demasiado abstracta. Regla: la respuesta tiene que nombrar algo concreto (seguimiento, CRM, flujo) o ser el contraste de marca.

#### B.1 Hero

**Etiqueta:** `Infraestructura Digital`.

| # | Titular | Subtítulo |
|---|---|---|
| B1 | **Construimos sistemas. / No sitios.** `[21]` | Porque los clientes no se pierden en tu página. Se pierden en el mensaje que nadie contestó y en el seguimiento que nadie hizo. |
| B2 | **El problema no es el sitio. / Es lo que pasa después.** `[27]` | El mensaje, el registro, el seguimiento, la cotización. Construimos el sistema que conecta cada paso, de la primera visita al cliente que paga. |
| B3 | **Tienes las herramientas. / Te falta el sistema.** `[24]` | Sitio, WhatsApp, CRM y agenda funcionando cada uno por su lado. Los conectamos para que cada contacto entre, se registre y avance. |
| B4 | **Los clientes no se pierden. / Se quedan esperando.** `[27]` | Una respuesta que no llegó, una cotización pendiente, un seguimiento sin dueño. Construimos el sistema que mueve cada caso al siguiente paso. |
| B5 | **Nada debería depender / de la memoria.** `[21]` | Ni el seguimiento, ni la confirmación, ni el dato del cliente. Construimos sistemas que conectan tu sitio con tu operación, de punta a punta. |

**CTA principal:** `Ver cómo funciona`, el actual y aprobado. El hero conserva su función de explicar. Alternativa ⏳: `Solicitar diagnóstico`, si P4 se decide hacia la conversión.

**CTA secundario:** `Ver sistemas`.

**Por qué funciona:**
- **B1** conserva la frase de marca y convierte el subtítulo en el argumento comercial. Es el cambio más pequeño con mayor efecto.
- **B2** es la más explicativa: desplaza el problema del sitio a la operación, que es justo el posicionamiento.
- **B4** tiene la mejor imagen («se quedan esperando»), pero es la más larga.

#### B.2 Problema / tensión

**Titulares alternativos:**
1. **Las preguntas / que nadie te hace.**
2. **Antes de diseñar, / preguntamos.** Reutiliza el texto del paso 01 y anticipa el Método.
3. **Tres preguntas. / Casi siempre, la misma respuesta.**

**Textos de apoyo:**
1. Antes de hablar de tecnología, hacemos tres preguntas. Las respuestas casi siempre señalan el mismo lugar: lo que pasa entre el primer contacto y la venta.
2. Si alguna te hizo pensar en un nombre, una hoja de cálculo o un chat pendiente, ahí empieza el sistema.
3. No son preguntas de diagnóstico técnico. Son las que cualquier dueño puede contestar en dos minutos.

> El texto 1 dice «casi siempre». Es una afirmación interpretativa, no un dato; si se considera demasiado fuerte, usar el texto 2.

**Situaciones**, formato de tres preguntas grandes con respuesta corta:
- **¿Dónde se pierden tus clientes?** En el mensaje de las 11 de la noche. En el formulario que llega a un correo que nadie abre.
- **¿Qué tarea se repite más?** Confirmar citas. Mandar la misma cotización. Pasar datos de WhatsApp a una hoja.
- **¿Qué herramientas no están conectadas?** El CRM no sabe lo que pasó en WhatsApp. La agenda no sabe lo que se cotizó.

#### B.3 Servicios / sistema

**Titular de sección:** **Cuatro disciplinas. / Un sistema.**, el actual. Ya cumple la función híbrida.

**Introducción** (nueva, una línea): Cada pieza cubre un tramo del recorrido del cliente. Juntas, lo cubren completo.

| Disciplina | Titular | Descripción | Beneficio operativo | Conexión con el sistema |
|---|---|---|---|---|
| **01 · Sitios Web** | La entrada. | Tu sitio no es una vitrina. Es el primer paso de un sistema que convierte visitas en conversaciones. | Cada visita interesada termina en un contacto registrado. | Entrega cada contacto al CRM y activa el primer seguimiento. |
| **02 · Automatizaciones** | La continuidad. | Seguimientos, confirmaciones y recordatorios que se ejecutan a tiempo, sin que alguien tenga que acordarse. | Lo que antes dependía de la memoria, ahora tiene fecha. | Reaccionan a lo que pasa en el sitio, en WhatsApp y en el CRM. |
| **03 · Integraciones CRM** | La conexión. | Conectamos CRM, WhatsApp, formularios y calendario para que cada cliente exista una sola vez. | Toda la historia de un cliente, en un lugar. | Es el centro del sistema: el resto lee y escribe aquí. |
| **04 · Herramientas con IA** | El criterio. | La IA genérica no conoce tu negocio. Construimos herramientas entrenadas en tu operación. | El trabajo repetitivo que requiere criterio se hace más rápido y consistente. | Trabajan con los datos que el sistema ya ordenó. |

> La palabra «criterio» de la disciplina 04 debe validarse con lo que VERK realmente entrega en IA. Ver §8.

#### B.4 Método

- **Titular:** **Cómo funciona.**, el actual. Alternativa: **Cuatro pasos. / Ninguno se salta.**
- **Introducción:** El orden importa. No escribimos código hasta entender la operación, y no entregamos nada que no hayamos probado.

| Paso | Texto |
|---|---|
| 01 · Entendemos | Antes de diseñar, preguntamos: dónde se pierden los clientes, qué se repite y qué no está conectado. |
| 02 · Diseñamos | Diseñamos el sistema completo antes de escribir código: sitio, automatizaciones e integraciones, conectados desde el principio. |
| 03 · Construimos | Construimos el sitio y todo lo que lo conecta a tu operación. No entregamos piezas sueltas. |
| 04 · Verificamos | Probamos cada flujo, cada integración y cada punto de contacto. El sistema funciona antes de que lo llamemos terminado. |

**Cierre:** Entendemos. Diseñamos. Construimos. Verificamos. En ese orden.

#### B.5 Sistemas

- **Titular:** **El problema cambia. / El método no.** Es el titular bloqueado en doc 16, hoy no publicado.
- **Entrada:** Diez sistemas, cada uno con un problema distinto. Algunos son para clientes y la mayoría son nuestros: así probamos lo que después construimos para otros.

#### B.6 Contacto

| # | Titular | Texto de apoyo |
|---|---|---|
| 1 | **Ya viste cómo pensamos. / Ahora construyamos el tuyo.** (actual) | Analizamos tu operación y te entregamos un plan concreto. Sin compromiso. |
| 2 | **Empecemos por / las tres preguntas.** | Te las hacemos en una conversación por WhatsApp. Las respuestas definen qué conviene construir primero. |
| 3 | **Tu sistema empieza / con un diagnóstico.** | Revisamos cómo llegan, se atienden y se siguen tus clientes hoy, y te decimos qué conectaríamos primero. |
| 4 | **Primero entendemos. / Después construimos.** | La primera conversación es para entender tu operación, no para vender un paquete. |
| 5 | **Ya sabes dónde se pierden. / Vamos a cerrarlo.** | Cuéntanos tu caso. Te respondemos con un plan, no con una cotización genérica. |

**CTA:** `Solicitar diagnóstico` ⏳ · `Solicitar auditoría` (actual) · `Empezar por WhatsApp`.

---

### Ruta C · System-first

**Argumento:** el concepto de sistema es la propuesta, y se vuelve tangible al nombrar las piezas que el cliente ya tiene. La clave para que no suene a consultora es **tratar el sistema como algo que el negocio ya hace, mal conectado**, no como una arquitectura abstracta.

**Para quién funciona:**
- founders y directores con sensibilidad de producto;
- quien ya contrató «un sitio» y entiende que no bastaba.

**Riesgo:** abstracción. Cada subtítulo debe aterrizar en piezas reales.

#### C.1 Hero

**Etiqueta:** `Infraestructura Digital`. Alternativa: `Estudio de infraestructura digital`, más explícita frente a «agencia».

| # | Titular | Subtítulo |
|---|---|---|
| C1 | **Tu negocio ya es un sistema. / Falta construirlo.** `[28]` | Ventas, atención y seguimiento ya siguen un orden. Lo convertimos en infraestructura: sitio, automatizaciones, CRM e IA, conectados. |
| C2 | **Sitio, WhatsApp, CRM. / Un solo flujo.** `[21]` | Cada contacto entra por un lado, se registra en otro y avanza solo hasta la venta. Diseñamos y construimos el flujo completo. |
| C3 | **No vendemos piezas. / Construimos el sistema.** `[23]` | Un sitio aislado es una pieza. Un sitio conectado a tu WhatsApp, tu CRM y tus procesos es infraestructura. Hacemos lo segundo. |
| C4 | **Construimos sistemas. / No sitios.** `[21]` | Sitios, automatizaciones, integraciones e IA, diseñados como una sola infraestructura para tu operación. De la primera visita al cliente que paga. |
| C5 | **Lo que pasa detrás del sitio. / Ahí trabajamos.** `[29]` | El registro, la respuesta, el seguimiento, el dato. La parte de tu negocio que nadie ve y de la que depende todo lo demás. |

**CTA principal:** `Ver cómo funciona`. **CTA secundario:** `Ver sistemas`.

**Por qué funciona:**
- **C1** es la frase más inteligente del documento: reencuadra al cliente («ya lo tienes, falta construirlo») sin decirle que lo hace mal. Es larga, pero tolera bien el 75% de tamaño si el diseño la acepta.
- **C2** hace tangible el sistema en cinco palabras y entra a tamaño completo.
- **C5** es la más editorial, aunque menos comercial.

#### C.2 Problema / tensión

**Titulares alternativos:**
1. **Piezas sueltas / no hacen un sistema.**
2. **Un sitio / es una pieza.**
3. **Lo que conecta / es lo que falta.**

**Textos de apoyo:**
1. La mayoría de los negocios ya pagó por un sitio, un CRM o una herramienta de mensajes. Lo que casi nadie construyó es lo que las une.
2. Una pieza resuelve una tarea. Un sistema resuelve el recorrido completo del cliente, de la primera visita a la venta.
3. Sin conexión, cada herramienta es un lugar más donde buscar al cliente.

**Situaciones**, formato «pieza → consecuencia»:
- `Sitio`: Se ve bien. No sabe qué pasó con quien llenó el formulario.
- `CRM`: Existe. Nadie lo actualiza porque los clientes están en WhatsApp.
- `WhatsApp`: Ahí está todo. Mezclado, sin seguimiento y en el teléfono de una sola persona.

#### C.3 Servicios / sistema

**Titular de sección:** **Cuatro capas. / Una infraestructura.** Alternativa: el actual.

| Disciplina | Titular | Descripción | Beneficio operativo | Conexión con el sistema |
|---|---|---|---|---|
| **Sitios Web** | Capa de entrada. | El punto donde el cliente llega, entiende y empieza una conversación. | Visitas que se convierten en contactos con contexto. | Alimenta al CRM y dispara las automatizaciones. |
| **Automatizaciones** | Capa de continuidad. | Los flujos que mueven cada contacto al siguiente paso sin intervención. | El proceso avanza aunque el equipo esté ocupado. | Conectan el sitio, la agenda y el CRM entre sí. |
| **Integraciones CRM** | Capa de datos. | Un solo registro de cada cliente, alimentado por todos los canales. | Información completa y en un lugar. | Es la memoria del sistema. |
| **Herramientas con IA** | Capa de inteligencia. | Herramientas propias, entrenadas en tu operación, que trabajan sobre tus datos. | Tareas de criterio que dejan de hacerse a mano. | Usan la memoria del sistema; no funcionan sin ella. |

#### C.4 Método

- **Titular:** **Un sistema / se diseña completo.**
- **Introducción:** No construimos por partes y después las unimos. Diseñamos el sistema entero y lo construimos en ese orden.

| Paso | Texto |
|---|---|
| 01 · Entendemos | Mapeamos tu operación: cómo llega el cliente, qué pasa después y dónde se rompe la cadena. |
| 02 · Diseñamos | Definimos el sistema completo, con cada pieza y cada conexión, antes de escribir código. |
| 03 · Construimos | Construimos todas las capas a la vez y conectadas. No hay entregas sueltas. |
| 04 · Verificamos | Probamos el sistema como sistema: cada flujo de punta a punta. |

**Cierre:** El sistema funciona antes de que lo llamemos terminado.

#### C.5 Sistemas

- **Titular:** **Sistemas.**
- **Entrada:** No es una cartera de clientes. Son los sistemas que construimos, con su arquitectura y su estado real, para que veas cómo pensamos antes de que pensemos el tuyo.

#### C.6 Contacto

| # | Titular | Texto de apoyo |
|---|---|---|
| 1 | **Ya viste cómo pensamos. / Ahora construyamos el tuyo.** | Analizamos tu operación y te entregamos un plan concreto. Sin compromiso. |
| 2 | **Tu sistema / empieza aquí.** | Una conversación para entender cómo funciona hoy tu negocio y cómo debería conectarse. |
| 3 | **Dibujemos / tu sistema.** | Te mostramos qué piezas tienes, cuáles faltan y cómo se conectarían. |
| 4 | **De piezas sueltas / a un sistema.** | Empezamos por un diagnóstico de lo que ya usas. |
| 5 | **Construyamos / la parte que no se ve.** | Cuéntanos qué herramientas usas hoy. Te decimos cómo las conectaríamos. |

**CTA:** `Conversar sobre un proyecto` · `Solicitar diagnóstico` ⏳.

---

### Ruta D · Outcome-first

**Argumento:** lo que el cliente quiere comprar no es tecnología, es **una operación en orden**. Los resultados se formulan como **estados operativos verificables**, no como crecimiento:
- cada contacto con respuesta;
- cada cliente en un solo lugar;
- el seguimiento con fecha.

**Para quién funciona:** directores operativos y dueños cansados de «apagar fuegos».

**Riesgo:** acercarse a una promesa. Regla: el resultado se describe como *lo que el sistema hace*, nunca como *lo que el cliente gana*. Sí: «el seguimiento tiene fecha». No: «vendes más».

#### D.1 Hero

**Etiqueta:** `Infraestructura Digital`.

| # | Titular | Subtítulo |
|---|---|---|
| D1 | **El seguimiento ocurre. / Aunque nadie se acuerde.** `[24]` | Confirmaciones, recordatorios y seguimientos que salen a tiempo, conectados a tu sitio, tu WhatsApp y tu CRM. Construimos sistemas, no sitios. |
| D2 | **Sabes dónde está / cada cliente.** `[16]` | Quién escribió, qué se le respondió y qué sigue. Un solo sistema que conecta tus canales, tu CRM y tu equipo. |
| D3 | **Cada contacto, / con siguiente paso.** `[19]` | Nada se queda en un chat o en un correo sin dueño. Diseñamos el sistema que registra, asigna y da seguimiento. |
| D4 | **Un dato se captura / una vez.** `[18]` | Y llega a donde tiene que llegar: CRM, agenda, cotización. Conectamos tus herramientas para que nadie copie entre pestañas. |
| D5 | **Tu operación, / a la vista.** `[13]` | De la primera visita al cliente que paga: cada paso registrado, conectado y visible. Construimos la infraestructura que lo hace posible. |

**CTA principal:** `Ver cómo funciona`. **CTA secundario:** `Ver sistemas`.

**Por qué funciona:**
- **D1** es concreta, tiene humor y describe un mecanismo, no una promesa. «Aunque nadie se acuerde» es exactamente lo que hace una automatización.
- **D2** y **D3** son cortas y entran a gran tamaño.
- **D5** es la más elegante y la más genérica.

> **Cuidado con D2.** «Sabes dónde está cada cliente» es verdad solo si el sistema construido incluye esa visibilidad. Es una promesa de alcance, no de resultado, pero debe confirmarse con lo que VERK entrega.

#### D.2 Problema / tensión

**Titulares alternativos:**
1. **Así se ve hoy. / Así se ve con sistema.**
2. **Lo que cambia / no es la herramienta.**
3. **Orden / no es lo mismo que esfuerzo.**

**Textos de apoyo:**
1. Hoy el seguimiento depende de quién esté disponible. Con un sistema, depende de una regla.
2. No se trata de trabajar más rápido. Se trata de que lo que ya haces no se pierda entre un paso y otro.
3. Tu equipo ya se esfuerza. El sistema hace que ese esfuerzo no se repita.

**Situaciones**, formato antes → después; el «después» describe el mecanismo, sin cifras:
- **Antes:** el mensaje de la noche se contesta al día siguiente. **Después:** recibe respuesta y queda registrado con su siguiente paso.
- **Antes:** el cliente está en WhatsApp, en el correo y en una hoja. **Después:** está en un lugar, con su historia completa.
- **Antes:** la confirmación de la cita depende de alguien. **Después:** sale sola, a la hora que definiste.

#### D.3 Servicios / sistema

**Titular de sección:** **Cuatro disciplinas. / Un sistema.**

| Disciplina | Titular | Descripción | Beneficio operativo | Conexión con el sistema |
|---|---|---|---|---|
| **Sitios Web** | Cada visita interesada, registrada. | Sitios diseñados para iniciar conversaciones, no para decorar. | Contactos con origen y contexto. | Entregan cada contacto al CRM. |
| **Automatizaciones** | Cada seguimiento, con fecha. | Flujos que confirman, recuerdan y dan seguimiento sin intervención. | Constancia sin depender de la memoria. | Se activan con cada contacto nuevo. |
| **Integraciones CRM** | Cada cliente, en un lugar. | CRM, WhatsApp, formularios y calendario conectados. | Una sola versión de la verdad. | Todo pasa por aquí. |
| **Herramientas con IA** | Cada respuesta repetida, resuelta. | Herramientas entrenadas en tu operación, útiles desde el primer día. | Menos trabajo manual repetitivo. | Usan los datos que el sistema ya ordenó. |

#### D.4 Método

- **Titular:** **Cómo se llega / ahí.**
- **Introducción:** Cuatro pasos entre la operación que tienes y la que quieres.

| Paso | Texto |
|---|---|
| 01 · Entendemos | Identificamos qué se pierde, qué se repite y qué no está conectado. |
| 02 · Diseñamos | Definimos cómo debería funcionar tu operación y qué sistema la sostiene. |
| 03 · Construimos | Construimos y conectamos cada pieza. |
| 04 · Verificamos | Probamos que cada flujo haga lo que diseñamos. Antes de entregarlo. |

**Cierre:** El sistema funciona antes de que lo llamemos terminado.

#### D.5 Sistemas

- **Titular:** **Sistemas en operación.** Ojo: solo 4 de 10 están en estado «Operativo».
- **Entrada:** Cada uno resuelve un problema distinto. Lo que tienen en común es que siguen funcionando después de entregados.

> **Riesgo.** «Siguen funcionando» es cierto solo para los sistemas en estado *Operativo*. Si se usa, limitar la frase a esos o reformular.

#### D.6 Contacto

| # | Titular | Texto de apoyo |
|---|---|---|
| 1 | **¿Cómo se vería / tu operación en orden?** | Te lo mostramos en un plan concreto, a partir de cómo trabajas hoy. |
| 2 | **Empieza por / saber qué se pierde.** | Revisamos tu operación y te decimos qué conectar primero. |
| 3 | **Menos pendientes. / Empecemos por uno.** | Cuéntanos la tarea que más se repite en tu negocio. |
| 4 | **Ya viste cómo pensamos. / Ahora construyamos el tuyo.** | Analizamos tu presencia digital y te entregamos un plan concreto. Sin compromiso. |
| 5 | **Pongamos orden. / Por partes.** | La primera conversación sirve para entender tu operación y definir el primer paso. |

**CTA:** `Solicitar diagnóstico` ⏳ · `Explorar mejoras` · `Escribir por WhatsApp`.

---

### 4.5 Contacto: auditoría, diagnóstico o conversación

| CTA | Qué promete | Compromiso percibido | A favor | En contra | Estado |
|---|---|---|---|---|---|
| **Solicitar auditoría** | Una revisión formal, con hallazgos | Medio-alto. Suena a evaluación y, a veces, a examen. | Publicado; coherente con el «QA» del Método | Suena a contabilidad o a cumplimiento. Algunos lo leen como «me van a señalar errores». | [SITIO] |
| **Solicitar diagnóstico** | Entender qué pasa y qué conviene hacer | Bajo-medio. Es lenguaje de consultoría. | Más cálido; el reporte nota que varias referencias lo usan; encaja con «Entendemos» | Cambia un término ya publicado en header y Contacto | ⏳ |
| **Conversar sobre un proyecto** | Una conversación | Bajo | Natural en WhatsApp | Vago. No dice qué recibe el cliente. Atrae curiosos. | ⏳ |
| **Explorar mejoras** | Ideas | Muy bajo | Para un visitante temprano | Suena a «presupuesto disfrazado». Es genérico. | ⏳ |

**Recomendación:**
- **«Diagnóstico» como nombre del primer paso.** Es un sustantivo que dice qué recibe el cliente y suena menos a examen que «auditoría».
- **WhatsApp como canal, no como CTA.** El CTA nombra el resultado (`Solicitar diagnóstico`) y el microcopy nombra el canal («por WhatsApp»).
- Si se quiere conservar «auditoría» por continuidad, el texto de apoyo debe decir qué incluye.

**Propuesta de conexión con WhatsApp** (pendiente de validar todo lo marcado ⏳):
- **Botón:** `Solicitar diagnóstico`. Microcopy debajo, en mono: `POR WHATSAPP · RESPUESTA DE UNA PERSONA` ⏳ (solo si es cierto).
- **Mensaje prellenado:** «Hola, quiero solicitar un diagnóstico de mi operación. Mi negocio es: ».
  - Termina en un campo abierto para que el cliente complete el giro.
  - Hoy el mensaje dice «quiero conocer más sobre los sistemas digitales de Verk» aunque el botón dice auditoría (doc 23 §13 #5).
- **Primera respuesta sugerida** (operación, no sitio): las tres preguntas del Método, una por mensaje. Esto hace que el diagnóstico empiece con la misma voz del sitio.

---

## 5. Comparativa estratégica

### 5.1 Matriz (1–10)

| Criterio | A · Problema | B · Híbrido | C · Sistema | D · Resultado |
|---|---|---|---|---|
| Claridad inmediata | **9** | 8 | 6 | 8 |
| Relevancia para decisor B2B | 8 | **9** | 7 | 8 |
| Diferenciación | 6 | 8 | **9** | 6 |
| Coherencia con VERK | 7 | **9** | **9** | 7 |
| Credibilidad | 8 | **9** | 8 | 6 |
| Potencial de conversión | 8 | **9** | 6 | 7 |
| Personalidad de marca | 7 | 8 | **9** | 6 |
| Funciona visualmente en el hero | **9** | 7 | 7 | 8 |
| **Total (80)** | **62** | **67** | **61** | **56** |

### 5.2 Por qué

- **A · Problema:**
  - Es la más clara: «Te escribieron. Nadie contestó.» se entiende en un segundo y entra a mayor tamaño que el titular actual.
  - Diferencia poco: cualquier automatizador de WhatsApp puede decirlo. Pierde coherencia porque la marca es un estudio de infraestructura, no un servicio de respuesta.
- **B · Híbrido:**
  - Gana en relevancia, credibilidad y conversión porque nombra el dolor y la categoría en la misma lectura. Sus titulares describen mecanismos sin prometer resultados.
  - Pierde en lo visual: B2 y B4 miden 27 caracteres y obligan a reducir el display. B1 y B5 no tienen ese problema.
- **C · Sistema:**
  - Es la que más separa a VERK de una agencia («Tu negocio ya es un sistema. Falta construirlo.» no lo puede decir una agencia de marketing), y la que más suena a estudio con pensamiento propio.
  - Es la menos clara para quien llega sin contexto, y la que menos empuja a escribir.
- **D · Resultado:**
  - Clara y amable, con buenas frases cortas (D2, D3).
  - Es la menos creíble: describe un estado ideal sin mostrar el problema, y el lector no tiene por qué creerla todavía. También es la que más se parece al copy de un software SaaS.

### 5.3 Preguntas

1. **¿La más clara comercialmente?** **A.** El titular es el problema, sin traducción.
2. **¿La de más personalidad?** **C.** Reencuadra en lugar de describir. «Lo que pasa detrás del sitio. Ahí trabajamos.» y «Tu negocio ya es un sistema. Falta construirlo.» suenan a VERK y a nadie más.
3. **¿La que mejor diferencia de una agencia convencional?** **C**, seguida de **B1**: conservar «Construimos sistemas. No sitios.» con un subtítulo de problema diferencia y explica a la vez.
4. **¿La de más potencial de conversación comercial?** **B**, por las tres preguntas. Son lo único de la homepage que el visitante puede *contestar* mentalmente, y quien se contestó una ya tiene tema para escribir por WhatsApp.
5. **¿Qué combinar?**
   - **Hero:** el titular de marca (B1/C4) más un subtítulo de escena (A).
   - **Tensión:** las tres preguntas (B.2) con las respuestas en escena (A.2).
   - **Servicios:** «la entrada, la continuidad, la conexión, el criterio» (B.3). Es la explicación más clara de que es *un* sistema.
   - **Método:** el actual, con la intro de B.
   - **Sistemas:** el titular de doc 16 (B.5) y la honestidad de C.5 («no es una cartera de clientes»).
   - **Cierre:** el titular actual o B.6-2 («Empecemos por las tres preguntas»).
   - **Remate:** D1 («El seguimiento ocurre. Aunque nadie se acuerde.») como frase de beneficio dentro de Automatizaciones o en campañas, no en el hero.

---

## 6. Dirección recomendada: VERK — Recommended Homepage Direction

**Idea rectora:** *el titular dice qué es VERK; todo lo demás dice por qué importa.*

**Qué cambia frente al sitio actual:**

| Sección | Hoy | Recomendado | Tipo de cambio |
|---|---|---|---|
| Hero · titular | Construimos sistemas. No sitios. | **Igual** | Ninguno; no requiere recalibrar `--km` |
| Hero · subtítulo | Negaciones abstractas («sin seguimiento manual, sin leads perdidos, sin plantillas») | Escena concreta + mecanismo | Texto |
| Hero · CTA | Ver cómo funciona · Ver sistemas | Igual (P4 sigue pendiente) | Ninguno |
| **Tensión** | No existe | **Sección nueva** con las tres preguntas | Estructural: requiere diseño y aprobación |
| Servicios | Nombre + descripción | Nombre + **tramo del recorrido** + descripción | Texto (+ una línea por disciplina) |
| Método | 4 pasos | 4 pasos, con introducción y textos más cortos; el paso 01 ya no repite las preguntas | Texto |
| Sistemas | «Sistemas.» | «El problema cambia. El método no.» + entrada honesta | Texto |
| Contacto | Auditoría | Diagnóstico ⏳, con qué incluye y por qué canal | Texto + decisión comercial |

**Por qué no cambiar el titular:**
1. Es el activo verbal más fuerte y más propio de la marca.
2. El problema del hero no está en el titular sino en el subtítulo, que es abstracto.
3. Conserva el tamaño del display.
4. Si una prueba A/B demuestra que un titular de problema convierte mejor (§10), la estructura recomendada lo admite sin rehacer nada más.

---

## 7. Homepage completa (dirección recomendada)

> Se lee de arriba abajo, como si se navegara el sitio. Entre corchetes van notas de diseño. Lo marcado ⏳ depende de §8.

---

### 01 · Hero (superficie cream)

`INFRAESTRUCTURA DIGITAL`

# Construimos sistemas.
# No sitios.

Los clientes no se pierden en tu página.
Se pierden en el mensaje que nadie contestó y en el seguimiento que nadie hizo.

`[ Ver cómo funciona ]` `[ Ver sistemas ]`

> El subtítulo conserva la estructura de dos niveles del diseño: primera línea en 500 y segunda en 400. Tiene 120 caracteres; el actual tiene 101.
>
> **Alternativa del subtítulo**, más cercana al actual: «De la primera visita al cliente que paga, cada paso conectado. Para que ningún contacto dependa de la memoria de alguien.»

---

### Tensión (sección nueva · superficie a definir: cream-warm o ink)

`ANTES DE HABLAR DE TECNOLOGÍA`

## Tres preguntas.
## Casi siempre, la misma respuesta.

**¿Dónde se pierden tus clientes?**
En el mensaje de las 11 de la noche. En el formulario que llega a un correo que nadie abre.

**¿Qué tarea se repite más?**
Confirmar citas. Mandar la misma cotización. Pasar datos de WhatsApp a una hoja.

**¿Qué herramientas no están conectadas?**
El CRM no sabe lo que pasó en WhatsApp. La agenda no sabe lo que se cotizó.

La respuesta casi siempre está entre el primer contacto y la venta. Ahí construimos.

> **Diseño:**
> - Las preguntas en display mediano, las respuestas en texto y una etiqueta mono por pregunta (`01`, `02`, `03`).
> - Insertar una sección cambia la secuencia cromática A de doc 22 §5.3 (Hero cream → Servicios violet…). Requiere decidir su superficie para que no coincida con las vecinas.
> - **Alternativa sin sección nueva:** poner las tres preguntas en el hero, debajo del subtítulo, como lista mono. Es menos impacto y cero cambios de estructura.

---

### 02 · Servicios (superficie violet)

`02 · SERVICIOS` · `/ 04`

## Cuatro disciplinas.
## Un sistema.

Cada pieza cubre un tramo del recorrido del cliente. Juntas, lo cubren completo.

**01 · Sitios Web** · `LA ENTRADA`
Tu sitio no es una vitrina. Es el primer paso de un sistema que convierte visitas en conversaciones.

**02 · Automatizaciones** · `LA CONTINUIDAD`
Seguimientos, confirmaciones y recordatorios que salen a tiempo. Aunque nadie se acuerde.

**03 · Integraciones CRM** · `LA CONEXIÓN`
CRM, WhatsApp, formularios y calendario conectados, para que cada cliente exista una sola vez y nada quede sin respuesta.

**04 · Herramientas con IA** · `EL CRITERIO` ⏳
La IA genérica no conoce tu negocio. Construimos la tuya: entrenada en tu operación, trabajando sobre los datos que el sistema ya ordenó.

> **Diseño:**
> - La etiqueta mono del tramo es nueva y cabe junto al número.
> - Las descripciones mantienen ≤ 2 frases. «Entrenada en tu operación» y «útil desde el primer día» vienen del sitio actual. Se quitó «útil desde el primer día»: es una promesa de plazo.

---

### 03 · Método (superficie cream-warm)

`03 · MÉTODO`

## Cómo funciona.

El orden importa. No escribimos código hasta entender la operación, y no entregamos nada que no hayamos probado.

**01 · Entendemos** · `ALCANCE`
Empezamos por las tres preguntas. Las respuestas definen qué se construye primero.

**02 · Diseñamos** · `PROTOTIPO`
Diseñamos el sistema completo antes de escribir código: sitio, automatizaciones e integraciones, conectados desde el principio.

**03 · Construimos** · `SISTEMA EN PRODUCCIÓN`
Construimos el sitio y todo lo que lo conecta a tu operación. No entregamos piezas sueltas.

**04 · Verificamos** · `QA: LIGHTHOUSE · AXE · PLAYWRIGHT`
Probamos cada flujo, cada integración y cada punto de contacto. El sistema funciona antes de que lo llamemos terminado.

> **Diseño:** el paso 01 ya no repite las preguntas, porque ahora viven en la sección de tensión. Si esa sección no se aprueba, el paso 01 conserva su texto actual.

---

### 04 · Sistemas (superficie ink)

`04 · SISTEMAS` · `10 SISTEMAS · 4 OPERATIVOS · …` (contador actual)

## El problema cambia.
## El método no.

Diez sistemas, diez problemas distintos. Uno es para un cliente; los demás son nuestros: plataformas, productos y herramientas con los que probamos lo que después construimos para otros.

> **Diseño:**
> - El índice y el panel no cambian. Cada sistema conserva su glosa actual (problema) y su sistema (qué se construyó).
> - El texto de entrada es nuevo y **depende de confirmar la clasificación de §8.2**. Si Los Fibos se aprueba como cliente, decir «Dos son para clientes».

---

### 05 · Contacto (superficie lime)

`05 · CONTACTO`

## Ya viste cómo pensamos.
## Ahora construyamos el tuyo.

Empezamos con un diagnóstico: revisamos cómo llegan, se atienden y se siguen tus clientes hoy, y te entregamos un plan concreto. Sin compromiso.

`[ Solicitar diagnóstico ]` ⏳
`POR WHATSAPP`

> **Decisión:**
> - Se conserva el titular actual: cierra el arco «viste → construyamos» y es la mejor frase de cierre del repositorio.
> - Cambia el texto: dice *qué se revisa* y conserva «plan concreto» y «sin compromiso» del sitio.
> - **No dice «gratuito».**
> - Si no se aprueba «diagnóstico», el botón queda `Solicitar auditoría` y el texto empieza «Empezamos con una auditoría: …».

**Mensaje prellenado de WhatsApp** ⏳: «Hola, quiero solicitar un diagnóstico de mi operación. Mi negocio es: »

---

### Footer (bloqueado, sin cambios)

## Seguimos construyendo.

---

## 8. Claims y condiciones pendientes de validación

### 8.1 Claims

| # | Claim o elemento | Dónde aparece | Qué validar | Si no se valida |
|---|---|---|---|---|
| 1 | «Sin compromiso» | Contacto (ya publicado) | Que el diagnóstico no obliga a contratar | Quitarlo |
| 2 | Diagnóstico **gratuito** | No se usa en este documento | doc 06 dice «Gratuita para proyectos que califiquen». ¿Es gratis siempre, solo a veces, nunca? ¿Quién califica? | No decir «gratis» ni «sin costo» |
| 3 | Qué incluye el diagnóstico: «cómo llegan, se atienden y se siguen tus clientes» y «plan concreto» | Contacto recomendado | ¿Qué entrega VERK realmente? doc 06 listaba velocidad del sitio, captación, mapa de procesos y recomendaciones priorizadas | Usar el texto actual: «Analizamos tu presencia digital y te entregamos un plan concreto» |
| 4 | «Respuesta de una persona» | Microcopy de WhatsApp (opcional) | ¿Quién contesta y cuándo? | No usarlo |
| 5 | «Herramientas con IA… entrenadas en tu operación» / «el criterio» | Servicios | ¿Qué tipo de IA entrega VERK (asistentes, clasificación, generación)? ¿«Entrenar» es literal o significa configurar con contexto? | Cambiar «entrenada» por «configurada con tu operación» |
| 6 | «Para que cada cliente exista una sola vez» | Servicios 03 | Depende del alcance de cada integración | Decir «en un solo lugar» |
| 7 | «Aunque nadie se acuerde» | Servicios 02 | Es un mecanismo de automatización, pero no cubre fallos de herramientas de terceros | Aceptable como descripción; no convertirlo en garantía |
| 8 | Escenas («11 de la noche», «la misma cotización», «tres teléfonos») | Tensión | Son ilustrativas. Que no se lean como datos de un cliente. | Mantener sin cifras de negocio |
| 9 | «Casi siempre, la misma respuesta» | Tensión | Es una afirmación interpretativa, no estadística. ¿VERK la sostiene por experiencia? | «Las respuestas suelen señalar el mismo lugar» o retirarla |
| 10 | «QA: Lighthouse · axe · Playwright» | Método (publicado) | Que se aplique a los sistemas de clientes, no solo al sitio propio | Mantener como en el sitio |

### 8.2 Clasificación de proyectos

Base: `src/data/systems.js` y `docs/project-content/*`. Confirmar antes de publicar §7 «Sistemas».

| Sistema | Estado publicado | Clasificación | Fuente | Nivel de certeza |
|---|---|---|---|---|
| WATERLÜ | Operativo | **Cliente real** | `waterlu.md`: «for a real client» | Alto |
| Los Fibos | Operativo ⏳ | **Trabajo a medida para un tercero** (una banda) | `systems.js` | Medio. **Contenido pendiente de aprobación: no usar.** |
| DocLink | En Evolución | **Producto propio / plataforma** («convierte clínicas en suscriptores») | `doclink.md` | Medio. ¿Es producto de VERK o de un socio? |
| Sonoro | Operativo | **Producto propio** | `sonoro.md` | Medio |
| CleanSolarAus | Operativo | **Sistema propio en un vertical comercial** | `cleansolaraus.md` | **Bajo. ¿De quién es el negocio?** |
| PRISMA | En Evolución | **Producto propio / exploración** | `prisma.md` | Medio |
| Riot | En Evolución | **Producto propio** («not a client deliverable») | `riot.md` | Alto |
| Bufón | En Evolución | **Producto propio / experimento** | `bufon.md` | Medio |
| Bloom Undies | Desarrollo Activo | **Producto propio** | `systems.js` | Medio |
| UX Analyzer | Investigación | **Herramienta interna** | `ux-analyzer.md`: «internal tool» | Alto |

**Reglas para el copy de Sistemas:**
- solo WATERLÜ se llama «cliente»;
- nada se llama «caso de éxito»;
- ninguna cifra de los `project-content` se publica: «700 pruebas» y similares no tienen fuente (doc 23 §11).

---

## 9. Preguntas comerciales que VERK debe resolver antes de publicar

1. **El primer paso.** ¿Se llama «auditoría» o «diagnóstico»? ¿Es gratuito, gratuito con condiciones o pagado? ¿Qué recibe el cliente exactamente: documento, llamada, lista priorizada? ¿En cuánto tiempo?
2. **El CTA primario del hero (P4, doc 22).** ¿El hero explica («Ver cómo funciona») o convierte («Solicitar diagnóstico»)? Esta propuesta mantiene «explica» hasta que se decida.
3. **WhatsApp.** ¿Quién contesta, en qué horario y con qué guion? ¿Se cambia el mensaje prellenado?
4. **Sección de tensión.** ¿Se aprueba una sección nueva (cambia la secuencia cromática y la numeración `0N · …`) o las preguntas van dentro del hero o del Método?
5. **Audiencia.** ¿La homepage nombra un tipo de negocio o una ciudad? Hoy no lo hace; doc 12 propuso «Para clínicas, despachos y negocios que han superado las plantillas.» y se retiró. Nombrarlo aumenta la relevancia y reduce el alcance.
6. **IA.** ¿Qué se entrega bajo «Herramientas con IA»? Sin un ejemplo concreto, la disciplina sigue sonando a promesa.
7. **Proyectos.** Confirmar §8.2, sobre todo CleanSolarAus, DocLink y Los Fibos.
8. **Tagline.** ¿«Conectamos. Automatizamos. Construimos.» sigue vigente? Esta propuesta no lo usa.
9. **Prueba de clientes.** ¿Hay algún cliente, además de WATERLÜ, que autorice ser mencionado? Una sola cita real valdría más que cualquier cambio de titular.
10. **Rango de precio o tamaño de proyecto.** ¿Conviene filtrar desde la homepage («proyectos desde…») o dejarlo para la conversación? No se propone nada sin dato.

---

## 10. Recomendaciones de pruebas A/B

**Condición previa:** el sitio no tiene analítica instalada (`netlify.toml` solo la menciona como integración futura). Sin medir clics a WhatsApp (por ejemplo, un evento en el enlace `wa.me`) no hay prueba posible. Con poco tráfico, una prueba A/B tarda semanas en ser concluyente. Preferir **pruebas secuenciales de 2–4 semanas** y leer también la **calidad** de las conversaciones.

| # | Hipótesis | Variante A (control) | Variante B | Métrica primaria | Métrica de calidad |
|---|---|---|---|---|---|
| 1 | Un subtítulo de escena mejora la comprensión sin perder posicionamiento | Subtítulo actual | Subtítulo recomendado (§7) | Clic en «Ver cómo funciona» y scroll hasta Servicios | Clics a WhatsApp |
| 2 | Un titular de problema convierte más que el de marca | «Construimos sistemas. No sitios.» | A1 «Te escribieron. Nadie contestó.» o B5 «Nada debería depender de la memoria.» | Clics a WhatsApp | % de conversaciones que describen un problema operativo real |
| 3 | «Diagnóstico» genera más conversaciones que «auditoría» | Solicitar auditoría | Solicitar diagnóstico | Clics en el CTA de Contacto | Conversaciones que llegan a una segunda respuesta |
| 4 | Las tres preguntas aumentan las conversaciones calificadas | Sin sección de tensión | Con sección de tensión | Clics a WhatsApp | Mensajes que mencionan uno de los tres problemas |
| 5 | Un CTA de conversión en el hero adelanta el contacto | Ver cómo funciona | Solicitar diagnóstico | Clics a WhatsApp desde el hero | Tasa de abandono de la conversación |
| 6 | Un mensaje prellenado con campo abierto mejora la primera respuesta | Mensaje actual | «…Mi negocio es: » | % de mensajes enviados con información del negocio | Tiempo hasta calificar al prospecto |

**Orden sugerido:**
1. Prueba 1: bajo riesgo, solo texto.
2. Prueba 6: solo datos.
3. Prueba 3.
4. Pruebas 4, 2 y 5, que requieren decisiones de diseño o de P4.

**Qué no probar:** variantes con promesas no validadas («gratis», «24/7», cifras). Una que gane estaría ganando con un claim que VERK no puede sostener.

---

## Referencias

- Copy publicado: `src/components/site/Hero.astro`, `Services.astro`, `Method.astro`, `Systems.astro`, `Contact.astro`; `src/data/systems.js`; `src/data/contact.js`.
- Restricción de longitud del titular: `src/styles/site.css` (líneas 308 y 322: `--km` y `.h1`).
- Estrategia: `docs/23-advertising-business-language.md` (territorios §5, frameworks §8, CTA §9, restricciones §11, contradicciones §13).
- Identidad: `docs/24-advertising-visual-language.md` (tipografía §6, composición §8).
- Historia del hero: `docs/12-hero-copy-exploration.md` (finalistas A/B/C, «El prospecto de las 11pm»).
- Titular de Sistemas: `docs/16-systems-architecture.md` («El problema cambia. El método no.»).
- Oferta de auditoría: `docs/06-content-strategy.md` («Audit Offer Copy», «Gratuita para proyectos que califiquen»).
