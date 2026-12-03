# 23 · Lenguaje comercial y publicitario de VERK

> **Para qué sirve.** Es la fuente de instrucciones para generar publicidad de VERK con modelos de lenguaje. **No propone
> un reposicionamiento:** reconstruye la estrategia que ya existe en el repositorio y la contrasta con el sitio publicado.
>
> **Fecha y alcance.** 2026-11-06. Lectura del repositorio en `main` (`adaec32`): sitio publicado (`src/components/site/*`,
> `src/data/*`), copy anterior al rediseño (`git show f8d12af:src/components/*`), y docs 01-brand-strategy, 03 (mercado),
> 04 y 05 (DENUE), 05-site-architecture, 06, 10, 11, 12, 16, 17, 21, 22, `VERK-REDESIGN-AUDIT.md`, `docs/project-content/*`
> y `src/pages/bot.astro`.
>
> **Numeración.** Ya existe `docs/23-f3-production-integration.md`. Este documento comparte el número 23 por petición
> expresa; conviene renumerarlo si se ordena la carpeta.

---

## 0. Cómo debe leer este documento un modelo

**Jerarquía de autoridad** (doc 21 §1):

`doc 21 > doc 16 (Sistemas) > doc 12 (copy del hero) > doc 11 > docs 01–10, 17–20`

Por encima de todos los documentos está el **copy publicado en el sitio**: es lo que el cliente ve hoy.

**Etiquetas de evidencia** (cada afirmación lleva una):

| Etiqueta | Significado | Cómo usarla en publicidad |
|---|---|---|
| **[SITIO]** | Está publicado en `src/components/site/*` | Tono y argumentos de máxima seguridad |
| **[DOC]** | Decisión documentada (aprobada o propuesta; se indica cuál) | Se puede usar respetando el estado de la decisión |
| **[INF]** | Inferencia de este análisis a partir de la estructura comercial | Úsala para orientar; no la conviertas en afirmación pública sin revisión |
| **[HIP]** | Hipótesis comercial sin validar (la mayoría de docs 03 y 04) | Nunca la presentes como hecho |

**Regla de oro** (doc 21 §2 [LOCK]):

> «Nunca se inventan clientes, métricas, testimonios, dominio, teléfono ni credenciales. Un dato sin fuente no se publica.»

---

## 1. Posicionamiento comercial real

### 1.1 Qué es VERK
- **[SITIO]** Etiqueta del hero: «Infraestructura Digital».
- **[SITIO]** Título de la página: «Verk — Infraestructura Digital».
- **[DOC · LOCK]** doc 21 §2: VERK es «un **estudio de infraestructura digital**, no una agencia ni un freelancer». Su oferta es «la reconstrucción de la infraestructura digital del negocio, no "una página web"».
- **[DOC]** doc 01-brand-strategy, posicionamiento: «Verk builds digital infrastructure for businesses that have outgrown manual processes but haven't yet built the systems to scale.»

### 1.2 Qué problema empresarial resuelve
- **[SITIO]** Hero:
  > «Construimos sistemas. No sitios.» / «De la primera visita al cliente que paga: sin seguimiento manual, sin leads perdidos, sin plantillas.»
- **[DOC]** doc 01, «Core Business Problem»:
  - leads que llegan por WhatsApp y se pierden en las conversaciones;
  - seguimiento manual e inconsistente;
  - ninguna conexión entre la presencia digital y la operación real;
  - agencias previas que entregaron «a beautiful PDF and a slow website that no one maintains».

  Su síntesis: «businesses that work hard offline but lose potential clients at every digital touchpoint».
- **[DOC]** doc 12, Part 1: «leads arriving via WhatsApp and dying there, a site that looks acceptable but generates nothing, follow-up that depends on whether someone remembered to do it today».

### 1.3 Qué vende realmente (más allá de los servicios)
- **[SITIO]** Una sola idea: **un sistema conectado de punta a punta**, no piezas sueltas.
  - Titular de Servicios: «Cuatro disciplinas. Un sistema.»
  - Paso 03 del Método: «No entregamos piezas sueltas, entregamos el sistema completo.»
- **[DOC]** doc 01: «a system that works while the client sleeps» y «Verk's output is not a deliverable handed over in a ZIP file».
- **[DOC]** doc 12, Part 1: «a business that runs on a digital layer that works without being watched».
- **[INF]** Lo que se compra es **continuidad operativa**: que ningún contacto dependa de la memoria de alguien. Los servicios son los medios.

### 1.4 Diferenciación
- **[SITIO]** Frente al sitio como entregable: «Tu sitio web no es una vitrina. Es el primer paso de un sistema que convierte visitas en conversaciones reales.»
- **[DOC]** Frente a las agencias (doc 01 y doc 06):
  - «Una agencia te vende una campaña. Verk te construye la infraestructura. Cuando la campaña termina, el sistema sigue trabajando.»
  - Tabla de doc 01: persistent systems vs. campaigns; conversion and time saved vs. likes; «Needs a conversation about your actual operation» vs. briefs y decks.
- **[DOC]** Frente a los freelancers (doc 06): «Un freelancer ejecuta lo que le pides. Verk diseña lo que realmente necesitas. Con metodología, documentación y responsabilidad sobre el resultado.»
- **[DOC]** Frente al SaaS (doc 01): «The system is built around your operation» y «You own what was built».
- **[SITIO + DOC]** El propio sitio como prueba.
  - doc 21 §2: «Verk vende rendimiento… así que el sitio debe ser la prueba».
  - doc 22 §1: «si es lento, invalida la oferta».
  - En el sitio, la cota del paso 04 del Método: «QA: Lighthouse · axe · Playwright».
- **[SITIO + DOC]** La sección Sistemas como evidencia de capacidad. doc 16 Part 1: «A visitor should leave remembering capabilities, not a list of nine names.»
- **[DOC · no aprobado]** No hay una frase de diferenciación aprobada frente a agencias y freelancers juntas. Las de doc 12 («Ni agencia, ni freelancer, ni plataforma…») son **candidatas**.

### 1.5 Tipo de cliente
Ver §2. Resumen:
- **[DOC · LOCK]** «La audiencia son decisores B2B: fundadores, directores y socios» (doc 21 §2).
- **[SITIO]** El sitio actual **no nombra** sector ni ciudad.

### 1.6 El papel de cada servicio
| Servicio [SITIO] | Papel en el sistema | Evidencia |
|---|---|---|
| Sitios Web | La entrada: «el primer paso de un sistema» | Servicios 01 |
| Automatizaciones | La continuidad: seguimientos, confirmaciones y recordatorios «sin intervención» | Servicios 02 |
| Integraciones CRM | La conexión: que «nada quede sin respuesta» | Servicios 03 |
| Herramientas con IA | Lo propio: «entrenadas en tu operación, útiles desde el primer día» | Servicios 04 |

**[INF]** El orden cuenta un recorrido completo: captar → dar seguimiento → conectar → potenciar. Es el mismo recorrido de la subheadline: «De la primera visita al cliente que paga».

### 1.7 El papel de la auditoría
- **[SITIO]**
  - Header: «Auditoría».
  - Contacto: «Solicitar auditoría». Abre WhatsApp con el mensaje «Hola, quiero conocer más sobre los sistemas digitales de Verk.» (`src/data/contact.js`).
  - Lead de Contacto: «Analizamos tu presencia digital y te entregamos un plan concreto. Sin compromiso.»
- **[DOC]** doc 06, «Audit Offer Copy»: «Revisamos tu presencia digital actual, identificamos exactamente qué está fallando… Si calificamos juntos para trabajar, te presentamos un plan concreto. Si no, te vas con un diagnóstico que vale por sí solo.» El mismo doc 06 dice «Gratuita para proyectos que califiquen».
- **[DOC]** doc 03 §10, supuesto A7: el pitch de «auditoría de velocidad» es una **hipótesis** («depends on the "auditoría de velocidad" pitch actually landing»).
- **[DOC]** Contradicción: doc 22 §22.4 P4 llama a «Solicitar auditoría» «una exploración no aprobada» como CTA del hero. En Contacto sí está publicado.
- **[INF]** La auditoría es el **mecanismo de entrada de bajo riesgo**: convierte «compra un sistema» en «deja que veamos tu operación». Es coherente con el diagnóstico interno de VerkProspectBot (`bot.astro`: si el sitio responde, HTTPS, móvil, forma de contacto).
- **Regla:** la publicidad no debe decir «gratuita» mientras el sitio no lo diga (ver §11 y §13).

### 1.8 Explícito frente a inferido
| Explícito en el sitio | Inferible de la estructura |
|---|---|
| Sistemas, no sitios | El cliente compra continuidad operativa, no tecnología |
| De la primera visita al cliente que paga | El dolor central es la pérdida invisible de oportunidades |
| Cuatro disciplinas, un sistema | Venta consultiva: diagnóstico → plan → construcción |
| Método en cuatro pasos con QA | El rigor (verificar) es diferenciador frente a «entregar y desaparecer» |
| 10 sistemas con estados reales | La autoridad se construye mostrando, no afirmando |
| Auditoría por WhatsApp | El primer paso es una conversación, no un formulario ni un presupuesto |

---

## 2. Público y necesidades

### 2.1 Lo que está fijado
**[DOC · LOCK]** doc 21 §2: decisores B2B (fundadores, directores y socios). Para el sector legal, el registro es un «memorándum de consultoría», nunca agresivo.

### 2.2 Los segmentos documentados (no todos validados)
| Fuente | Segmentos | Estado |
|---|---|---|
| doc 01-brand-strategy (V1, León/Bajío) | Clínicas y consultorios; despachos de arquitectura; inmobiliarias y constructoras; firmas de servicios profesionales; negocios locales con volumen de atención | [DOC] |
| doc 12 Part 7 (audiencias del hero) | Dueño de clínica, arquitecto, constructora, founder de startup, director creativo | [DOC] |
| doc 03 (investigación de mercado) | Médico de especialidad, logística B2B, bienes raíces de lujo, arquitectura y diseño, legal corporativo | **[HIP]** «draft, pending approval» |
| doc 04 (DENUE) | «Yes for `logistics_b2b`. No for `medical_specialty`» como piloto con esa fuente de datos | [DOC] Conclusión técnica, «does not disprove the commercial thesis» |

### 2.3 Necesidades con mayor correspondencia con la oferta
Ordenadas por respaldo en sitio + docs:
1. **Contactos que se pierden entre canales** (WhatsApp, formularios, llamadas).
   - [SITIO] «sin leads perdidos».
   - [DOC] doc 01, doc 12, doc 06: «el mensaje 47 de una conversación».
2. **Seguimiento que depende de la memoria de alguien.**
   - [SITIO] «sin seguimiento manual», y Automatizaciones: «seguimientos, confirmaciones y recordatorios».
3. **Herramientas que no se hablan.**
   - [SITIO] Integraciones CRM: «Cuando tus herramientas no hablan entre sí, los clientes potenciales se pierden».
4. **Un sitio que no produce nada o es lento.**
   - [SITIO] «Tu sitio web no es una vitrina».
   - [DOC · HIP] doc 03: `dated_platform`, `slow_response` y `heavy_page_weight` son las señales más fuertes entre mercados.
5. **IA genérica que no conoce el negocio.**
   - [SITIO] «Las herramientas de IA genéricas no conocen tu negocio».
   - [DOC] doc 03 §2: «AI… appear[s] in *no* market row. The research does not support them as entry problems.» Úsala como **diferencial de capacidad**, no como dolor de entrada.

### 2.4 El cliente según los docs
- **[DOC]** doc 12, Part 6 A: el cliente que ya contrató una agencia y no obtuvo nada medible. «They are not cynical — they are specifically educated.»
- **[DOC]** doc 12, Part 7: la pregunta clave de cada perfil:
  - clínica: «¿Esto me va a traer más pacientes?»;
  - arquitecto: «¿Van a entender lo que es mi despacho?»;
  - constructora: «¿Me va a traer más prospectos calificados?»;
  - founder: «¿Verk tiene el nivel para esto?».
- **[DOC]** doc 12, Part 8: los clientes V1 «are making a business decision», no buscan ambigüedad.

### 2.5 Reglas para segmentar campañas
- Una campaña **puede** dirigirse a un segmento de §2.2. El copy debe hablar del **dolor operativo** del segmento, nunca de cifras del mercado.
- **No** atribuyas al segmento datos de doc 03 (volúmenes, porcentajes, ROI). El propio doc lo prohíbe: «Do not use as planning inputs».
- **No** prometas resultados del sector («más pacientes», «más ventas»). Habla del mecanismo: que el contacto no se pierda.
- **Médico:** doc 12 reserva «El prospecto de las 11pm también merece respuesta.» como «a great *conversion* headline… for clinics or for a specific campaign». Es el mejor gancho documentado para ese segmento.

---

## 3. Propuesta de valor

**Formulación canónica, publicada [SITIO]:**

> **Construimos sistemas. No sitios.**
> De la primera visita al cliente que paga: sin seguimiento manual, sin leads perdidos, sin plantillas.

**Desarrollo en una frase [DOC · doc 01, pitch]:**

> Construimos el sistema digital que convierte visitas en clientes y procesos manuales en flujos automatizados.

**Los tres pilares de la propuesta:**

| Pilar | Frase en el sitio | Lo que prueba |
|---|---|---|
| **Conectado** | «Cuatro disciplinas. Un sistema.» | Que no hay piezas sueltas |
| **Verificado** | «El sistema funciona antes de que lo llamemos terminado.» | El rigor; frente a «entregar y desaparecer» |
| **Construido a tu medida** | «Construimos las tuyas: entrenadas en tu operación» (IA) y «Antes de diseñar, preguntamos» (Método) | La personalización real; frente a la plantilla |

**[DOC]** El tagline histórico «Conectamos. Automatizamos. Construimos.» resume lo mismo. doc 01 dice «The tagline is the brand strategy in three words. Use it.», pero **ya no aparece en el sitio** (ver §13).

---

## 4. Arquitectura de servicios y beneficios

### 4.1 Las cuatro disciplinas [SITIO, doc 22 §9.2 APROBADO]
| Disciplina | Copy publicado | Beneficio comunicable | No prometer |
|---|---|---|---|
| **Sitios Web** | «Tu sitio web no es una vitrina. Es el primer paso de un sistema que convierte visitas en conversaciones reales.» | El sitio trabaja: lleva al visitante a una conversación | Tiempos de carga concretos, posiciones en Google, tráfico |
| **Automatizaciones** | «Cada tarea que se repite puede automatizarse. Construimos los flujos que ejecutan seguimientos, confirmaciones y recordatorios sin intervención.» | Lo repetitivo ocurre solo y a tiempo | Horas ahorradas, % de reducción |
| **Integraciones CRM** | «Cuando tus herramientas no hablan entre sí, los clientes potenciales se pierden. Conectamos CRM, WhatsApp, formularios y calendario para que nada quede sin respuesta.» | Un solo flujo; nada se cae entre herramientas | Compatibilidad con herramientas que no se han verificado |
| **Herramientas con IA** | «Las herramientas de IA genéricas no conocen tu negocio. Construimos las tuyas: entrenadas en tu operación, útiles desde el primer día.» | IA propia, útil en la operación concreta | Exactitud, sustitución de personal, «magia» |

doc 06 listaba seis servicios: sitio, captación, automatización, CRM/WhatsApp, IA y auditoría. **El sitio aprobó cuatro**; la captación vive dentro de Sitios Web e Integraciones, y la auditoría es la puerta de entrada (§1.7).

### 4.2 El método [SITIO, doc 22 §9.3 APROBADO]
| Paso | Cota | Texto publicado |
|---|---|---|
| 01 · Entendemos | alcance | «Antes de diseñar, preguntamos. ¿Dónde se pierden los clientes? ¿Qué tarea se repite más? ¿Qué herramientas ya tienes y cuáles no están conectadas?» |
| 02 · Diseñamos | prototipo | «Diseñamos el sistema completo antes de escribir código.» |
| 03 · Construimos | sistema en producción | «No entregamos piezas sueltas, entregamos el sistema completo.» |
| 04 · Verificamos | QA: Lighthouse · axe · Playwright | «El sistema funciona antes de que lo llamemos terminado.» |

**[INF]** Las tres preguntas del paso 01 son el **mejor material de hooks** del repositorio: son diagnósticas, concretas y en la voz del cliente.

### 4.3 La prueba: Sistemas [SITIO + doc 16]
**Las seis capacidades** (doc 16 Part 1):
1. Sistemas distribuidos.
2. IA en producción.
3. Arquitectura de conocimiento.
4. Plataforma.
5. Producto a largo plazo.
6. Ejecución real.

**Los cuatro estados** (doc 16 Part 4): Operativo, En Evolución, Investigación y Desarrollo Activo.

| Sistema | Problema (glosa publicada) | Estado [SITIO] | Uso publicitario permitido |
|---|---|---|---|
| Sonoro | «Convertir contenido extenso en audio no es narrar un texto. Es construir un pipeline que no falle.» | Operativo | Capacidad: sistemas que no fallan, IA en producción |
| DocLink | «Las clínicas tienen potencial de crecimiento digital que nadie identifica ni convierte en clientes.» | En Evolución | Capacidad de plataforma. Sin enlace (URL pendiente) |
| PRISMA | «El cine siempre se organiza por género, director o país. Nunca por cómo se siente.» | En Evolución | Pensamiento original |
| UX Analyzer | «Diseñar por inspiración es subjetivo. Antes de construir, hay que entender cómo funcionan los sitios premium.» | Investigación | Proceso: «estudiamos antes de construir» |
| CleanSolarAus | «Publicar suficiente contenido para ganar autoridad en un tema no es sostenible a mano.» | Operativo | Automatización con IA que funciona sola |
| Riot · Bufón · Bloom Undies | Producto, experiencia y privacidad | En Evolución / Desarrollo Activo | Producto a largo plazo. No presentar como lanzados |
| Los Fibos | Comercio propio para una banda | Operativo (contenido **pendiente de aprobación**) | **No usar** hasta aprobación |
| WATERLÜ | «Convencer a restaurantes de adoptar un sistema de filtración exige marca y conversión, para un negocio real.» | Operativo | Único **cliente real** declarado |

**Reglas de la prueba:**
- **[DOC]** doc 06, «Case Study Framing»: «Never present prototype work as a "cliente atendido".» Solo WATERLÜ (y Los Fibos, cuando se apruebe) son trabajo para clientes. El resto son sistemas propios.
- **Cifras sin fuente que no se publican:**
  - «más de 700 pruebas» de Sonoro (copy anterior y `sonoro.md`);
  - «10,000+ títulos» de PRISMA (doc 05);
  - en general, cualquier cifra de rendimiento.

  doc 21 §2 lo exige.
- **[DOC]** La fórmula editorial de la prueba (copy anterior a F3, `git show f8d12af:src/components/Systems.astro`): problema → sistema → cómo funciona → por qué importa. «Prueba que Verk construye infraestructura que sigue funcionando sin intervención.»

---

## 5. Territorios de comunicación (priorizados)

La prioridad combina **potencial comercial** (cercanía al dolor de compra) y **respaldo** (sitio + capacidad demostrada).

### T1 · El contacto que se pierde (prioridad 1)
| Campo | Contenido |
|---|---|
| Problema | Las oportunidades llegan y mueren en WhatsApp, en formularios o en la memoria de alguien |
| Público | Negocios con volumen de atención: clínicas, despachos, inmobiliarias, servicios profesionales [DOC 01] |
| Necesidad | Que cada contacto tenga respuesta y seguimiento |
| Solución | Sitio + integraciones + automatización conectados |
| Beneficio | «De la primera visita al cliente que paga», sin pasos manuales |
| Argumento | El problema no es atraer, es lo que pasa después del primer mensaje |
| Objeciones | «Ya tengo WhatsApp Business» · «Mi equipo contesta» · «Suena caro» |
| Ángulos | Pregunta diagnóstica · escena concreta (mensaje sin respuesta) · contraste sitio/sistema |

### T2 · El sitio que no trabaja (prioridad 2)
| Campo | Contenido |
|---|---|
| Problema | Un sitio que «se ve aceptable pero no hace nada» [DOC 06], lento o anticuado |
| Público | Quien ya tiene sitio y no obtiene nada de él; señales de doc 03 [HIP]: plataforma vieja, sitio pesado |
| Necesidad | Que el sitio sea el inicio de una conversación, no una vitrina |
| Solución | Sitios Web conectados al resto del sistema |
| Beneficio | El sitio deja de ser un gasto y pasa a formar parte de la venta |
| Argumento | «Tu sitio web no es una vitrina» [SITIO]; el propio sitio de VERK es la prueba (rendimiento verificado) |
| Objeciones | «Mi sitio está bien» · «Ya pagué uno hace poco» |
| Ángulos | Contraste vitrina/sistema · el sitio como primer empleado · autodiagnóstico |

### T3 · Herramientas que no se hablan (prioridad 3)
| Campo | Contenido |
|---|---|
| Problema | CRM, WhatsApp, formularios y calendario por separado; información copiada a mano |
| Público | Negocios que ya pagan herramientas y siguen con procesos manuales |
| Necesidad | Un solo flujo |
| Solución | Integraciones CRM |
| Beneficio | «Nada queda sin respuesta» [SITIO] |
| Argumento | Ya tienes las herramientas; falta conectarlas |
| Objeciones | «Cambiar de herramienta es un caos». Respuesta del doc: se conecta lo que ya usas [DOC 06] |
| Ángulos | Inventario de herramientas · «copiar y pegar entre pestañas» [DOC 06] |

### T4 · Lo que se repite (prioridad 4)
| Campo | Contenido |
|---|---|
| Problema | Seguimientos, confirmaciones y recordatorios que dependen de alguien |
| Público | Equipos pequeños con mucha atención al cliente |
| Necesidad | Constancia sin esfuerzo |
| Solución | Automatizaciones |
| Beneficio | Lo repetitivo ocurre a tiempo, sin intervención |
| Argumento | «Cada tarea que se repite puede automatizarse» [SITIO] |
| Objeciones | «Se va a sentir robótico» · «Mis clientes quieren trato humano» |
| Ángulos | La pregunta del Método: «¿Qué tarea se repite más?» · el antes y el después del proceso (sin cifras) |

### T5 · IA propia, no genérica (prioridad 5: diferenciador, no dolor de entrada)
| Campo | Contenido |
|---|---|
| Problema | Herramientas de IA que no conocen el negocio |
| Público | Decisores curiosos, founders [DOC 12] |
| Necesidad | Que la IA sirva en la operación concreta |
| Solución | Herramientas con IA |
| Beneficio | «Útiles desde el primer día» [SITIO] |
| Argumento | La IA como infraestructura que tiene que funcionar todos los días, no como demo [DOC 16 Part 1 · copy anterior] |
| Prueba | CleanSolarAus y Sonoro (Operativos) |
| Objeciones | «Es moda» · «No confío en la IA» |
| Ángulos | Genérica vs. propia · IA en producción |
| Restricción | doc 03 no respalda la IA como dolor de entrada: úsala para posicionamiento y demostración, no para captación en frío |

### T6 · Rigor: verificar antes de entregar (prioridad 6, transversal)
| Campo | Contenido |
|---|---|
| Problema | Agencias que entregan y desaparecen [DOC 01] |
| Público | El cliente «specifically educated» por malas experiencias [DOC 12] |
| Necesidad | Confianza en que funcione |
| Solución | El Método, en especial «Verificamos» |
| Beneficio | Se entrega algo probado |
| Argumento | «El sistema funciona antes de que lo llamemos terminado» [SITIO] |
| Objeciones | «Todos dicen eso». Respuesta: mostrar el proceso (cotas reales: Lighthouse, axe, Playwright) |
| Ángulos | Método numerado · contraste con la agencia |

### T7 · Prueba construida (prioridad 7: demostración)
| Campo | Contenido |
|---|---|
| Problema | «¿Tienen el nivel?» [DOC 12] |
| Público | Founders y decisores sofisticados |
| Necesidad | Evidencia antes de conversar |
| Solución | Sistemas: 10 sistemas, 6 capacidades, estados reales |
| Beneficio | Ver cómo piensa y construye VERK |
| Argumento | «El problema cambia. El método no.» [DOC 16, titular bloqueado; ver §13] |
| Objeciones | «Son proyectos propios». Respuesta: no ocultarlo; hablar de capacidad demostrada, no de clientes |
| Ángulos | Un sistema por pieza: problema → sistema → por qué importa |

### T8 · Empezar por un diagnóstico (prioridad transversal: conversión)
| Campo | Contenido |
|---|---|
| Problema | No saber qué falta ni por dónde empezar |
| Público | Todos los anteriores, en el último paso |
| Necesidad | Un primer paso sin riesgo |
| Solución | La auditoría |
| Beneficio | «Analizamos tu presencia digital y te entregamos un plan concreto. Sin compromiso.» [SITIO] |
| Argumento | Antes de construir, entender (paso 01 del Método) |
| Objeciones | «Me van a vender algo» · «No tengo tiempo» |
| Ángulos | Plan concreto · el diagnóstico vale por sí solo [DOC 06] |

---

## 6. Biblioteca de ángulos publicitarios

| # | Ángulo | Mecánica | Territorio | Ejemplo de dirección |
|---|---|---|---|---|
| A1 | **Sistema vs. sitio** | Contraste categórico (el ADN del hero) | T1, T2 | «X. No Y.» |
| A2 | **La escena concreta** | Un momento real del dolor, sin dramatizar | T1, T4 | El mensaje que llegó de noche y nadie contestó |
| A3 | **La pregunta del método** | Usar las preguntas de «Entendemos» | T1, T3, T4 | «¿Dónde se pierden tus clientes?» |
| A4 | **El recorrido** | De la primera visita al cliente que paga, paso a paso | T1 | Carrusel de etapas |
| A5 | **Inventario** | Ya tienes las piezas; falta el sistema | T3 | «Tienes un sitio. Tienes WhatsApp. Tienes un CRM.» |
| A6 | **Lo repetido** | La tarea que alguien hace cada día | T4 | «¿Qué tarea se repite más?» |
| A7 | **Genérico vs. propio** | IA o plantilla frente a algo construido para tu operación | T5, T2 | «Las herramientas genéricas no conocen tu negocio.» |
| A8 | **Verificado** | El rigor como diferencia | T6 | «Funciona antes de llamarlo terminado.» |
| A9 | **Prueba** | Un sistema real: problema → sistema → por qué importa | T7 | Sonoro, CleanSolarAus, WATERLÜ |
| A10 | **Primer paso** | Diagnóstico sin compromiso | T8 | «Te entregamos un plan concreto.» |
| A11 | **Anti-plantilla** | Contra el sitio de plantilla y la agencia | T2, T6 | «sin plantillas» [SITIO] |
| A12 | **Dueño de lo construido** | Frente a la dependencia del SaaS | T5, T3 | «You own what was built» [DOC 01]; usar con cuidado, sin promesas contractuales |

**Rotación:** no repitas el mismo ángulo más de dos piezas seguidas en una campaña. Alterna dolor (A2, A3, A6) con prueba (A8, A9) y con contraste (A1, A7, A11).

---

## 7. Reglas de copywriting

### 7.1 Voz [DOC 01, 06, 10, 11, 12, 21]
- **Directa.** El problema va antes que la solución (doc 01: «State the problem before offering the solution»).
- **Concreta.** Nombra cosas reales: WhatsApp, formularios, seguimiento, CRM, calendario.
  - doc 12: «leads, operations, systems, flows. Not metaphors of transformation. Not promises of growth.»
- **Segura sin arrogancia.** doc 21 §10: «Humor seco y precisión: microcopy honesto, sin hype.»
- **Técnica pero humana.** Usa el lenguaje de sistema sin alienar.
  - doc 12: «"Sistema" is not a frightening technical word in Spanish».
  - Para públicos no técnicos, «CRM» puede suavizarse («tu sistema de clientes», doc 12 Part 7).
- **Concisa.**
  - doc 10 #20: «The copy is the shortest version that says the true thing… If four words are enough, four words appear.»
  - doc 11 Rule 9: un servicio nunca en más de dos frases.
- **Filtra, no persigue.** doc 12 Part 6: «The copy is filtering, not excluding.» Evita el registro ansioso: «"you're losing leads right now!" is a classic anxious agency move».

### 7.2 Forma
- **Tuteo.** Todo el copy aprobado tutea («tu sitio», «construyamos el tuyo»). Para el sector legal, registro de memorándum (doc 21 §2).
- **Titulares de dos tiempos con punto final:** «Construimos sistemas. No sitios.» · «Cuatro disciplinas. Un sistema.» · «Ya viste cómo pensamos. Ahora construyamos el tuyo.»
  - doc 12: «The period communicates: this is not a tagline. This is a fact.»
  - doc 21 §20 marca como obsoleta la regla «sin punto».
- **Pocas cifras.** Solo cifras con fuente (en la práctica, casi ninguna hoy).
- **Anglicismos.** «Leads» está aprobado en el hero. No añadas más anglicismos de los necesarios.
- **Nombre de la marca.** En el copy publicado aparece «Verk» (título y meta) y el wordmark gráfico es «verk». doc 11 Rule 7 pide minúscula siempre (ver §13). En anuncios, usa «Verk» en el texto, como en el sitio, hasta que se decida.

### 7.3 Palabras [DOC 01]
| Usar | Evitar |
|---|---|
| sistema | innovación |
| infraestructura | soluciones |
| captación | integral |
| automatización | estrategia digital |
| conectar | presencia online |
| flujo | creativo |
| operación | apasionado |
| construir | diseño web |
| funciona | premium (se demuestra, no se dice) |
| integrar | transformar |
| proceso | siguiente nivel |
| verificar | 360 |
| | contenido de calidad |
| | casos de éxito (doc 12: «belongs to the agency world») |
| | contáctanos (doc 10 #15) |

### 7.4 Beneficios sin exagerar
- Describe el **mecanismo**, no el resultado prometido. Sí: «para que nada quede sin respuesta». No: «duplica tus clientes».
- Atribuye el beneficio al **sistema**, no a la suerte ni a la IA.
- Si una frase sirve igual para un competidor, reescríbela (doc 06: «Anything that could describe a competitor without changing a word»).

---

## 8. Frameworks de titulares y hooks

| Framework | Estructura | Base real | Uso |
|---|---|---|---|
| **F1 · Contraste categórico** | `[Lo que hacemos]. No [lo que se espera].` | «Construimos sistemas. No sitios.» | Posicionamiento, reconocimiento |
| **F2 · Uno y cuatro** | `[Número de partes]. [Una sola cosa].` | «Cuatro disciplinas. Un sistema.» | Servicios, carrusel |
| **F3 · Escena** | Un momento concreto del dolor, en presente | «El prospecto de las 11pm también merece respuesta.» (doc 12, reservado para campañas) | Captación por segmento |
| **F4 · Pregunta de diagnóstico** | Una pregunta del paso «Entendemos» | «¿Dónde se pierden los clientes?» | Reconocimiento del problema |
| **F5 · Inventario** | `Tienes X. Tienes Y. Pero…` | doc 06, «Problem Section» | Educativa, reconocimiento |
| **F6 · Redefinición** | `Tu [cosa] no es [creencia]. Es [rol en el sistema].` | «Tu sitio web no es una vitrina. Es el primer paso de un sistema…» | Educativa |
| **F7 · Dos actos** | `[Prueba vista]. [Invitación].` | «Ya viste cómo pensamos. Ahora construyamos el tuyo.» | Retargeting, cierre |
| **F8 · Método** | `[Verbo]. [Verbo]. [Verbo]. [Verbo].` | Entendemos. Diseñamos. Construimos. Verificamos. | Posicionamiento, confianza |
| **F9 · Problema / Sistema** | `[Glosa del problema]` → `[Qué construimos]` | Glosas de Sistemas | Demostración |
| **F10 · Recorrido** | `De [punto A] a [punto B]: sin [fricción], sin [fricción].` | Subheadline del hero | Captación |

**Hooks (primera línea) y su origen:**
- Pregunta de diagnóstico (F4).
- Contradicción de una creencia («Tu sitio web no es una vitrina.»).
- Escena (F3).
- Inventario (F5).

Evita los hooks de miedo, de urgencia falsa y de cifras.

---

## 9. Reglas para CTAs

### 9.1 Los CTAs que existen
| CTA | Dónde | Estado |
|---|---|---|
| «Solicitar auditoría» | Contacto (WhatsApp) | [SITIO] Publicado; como CTA del hero, «exploración no aprobada» (doc 22 P4) |
| «Auditoría» | Header | [SITIO] |
| «Ver cómo funciona» | Hero | [SITIO] [DOC 21 §11 APROBADO]. «deliberately curious rather than transactional» (doc 12) |
| «Ver sistemas» | Hero | [SITIO]. Pendiente frente a «Ver proyectos» (doc 21 §15, P4) |
| «Escribir por WhatsApp» | doc 05 y doc 06 | [DOC] |
| Mensaje de WhatsApp | `src/data/contact.js` | «Hola, quiero conocer más sobre los sistemas digitales de Verk.» |

### 9.2 Elegir según el objetivo
| Objetivo de la pieza | CTA | Por qué |
|---|---|---|
| Captación directa | «Solicitar auditoría» | Es la conversión real del sitio |
| Reconocimiento del problema | «Ver cómo funciona» | Curiosidad, no cierre (doc 12) |
| Posicionamiento | «Ver sistemas» | Ruta de confianza (doc 12: «trust-building path») |
| Educativa | «Ver cómo funciona» / «Conocer el método» [DOC 06] | Continúa la explicación |
| Demostración de capacidad | «Ver sistemas» o «Ver el sistema» [DOC 06] | Lleva a la prueba |

### 9.3 Reglas
- **Uno por pieza.** doc 22 §9.5: «Un solo CTA primario».
- **Verbo + objeto concreto.** Nada de «¡Contáctanos hoy!» (doc 12).
- **No digas «gratuita»** hasta que el sitio lo diga. doc 06 la define «para proyectos que califiquen», que es una condición.
- **Coherencia con el mensaje de WhatsApp.** Hoy el CTA dice «Solicitar auditoría» y el mensaje prellenado habla de «sistemas digitales» (ver §13).

---

## 10. Estructuras narrativas para carruseles

### 10.1 Las categorías
| Categoría | Objetivo | Tono | Información | CTA |
|---|---|---|---|---|
| **A · Captación directa** | Conversación / auditoría | Directo, concreto, sin presión | Baja: un dolor, un mecanismo, un paso | «Solicitar auditoría» |
| **B · Reconocimiento del problema** | Que el cliente se vea en la escena | Observador, seco | Media: escena + pregunta | «Ver cómo funciona» |
| **C · Posicionamiento** | Fijar «sistemas, no sitios» | Declarativo, con aplomo | Baja: una idea por pieza | «Ver sistemas» |
| **D · Educativa** | Explicar el mecanismo | Claro, didáctico, sin jerga | Alta: paso a paso | «Ver cómo funciona» |
| **E · Demostración de capacidades** | Probar con un sistema real | Editorial, técnico y humano | Media-alta: problema → sistema → por qué importa | «Ver sistemas» |

### 10.2 Plantillas (5–7 láminas)
**A · Captación («El recorrido»)**
1. Hook: escena o recorrido (F3/F10).
2. El dolor concreto: dónde se pierde el contacto.
3. El mecanismo: sitio → registro → respuesta → seguimiento.
4. Las cuatro disciplinas como un sistema (F2).
5. El primer paso: diagnóstico y plan concreto.
6. CTA: «Solicitar auditoría».

**B · Reconocimiento («Las preguntas»)**
1. «¿Dónde se pierden los clientes?»
2. «¿Qué tarea se repite más?»
3. «¿Qué herramientas ya tienes y cuáles no están conectadas?»
4. Cierre: «Antes de diseñar, preguntamos.»
5. CTA: «Ver cómo funciona».

**C · Posicionamiento («Sistema, no sitio»)**
1. «Construimos sistemas. No sitios.»
2. Lo que es un sitio-vitrina.
3. Lo que es un sistema.
4. «Cuatro disciplinas. Un sistema.»
5. CTA: «Ver sistemas».

**D · Educativa («El método»)**
1. Una lámina por paso: Entendemos · Diseñamos · Construimos · Verificamos, cada una con su cota real (alcance · prototipo · sistema en producción · QA).
2. Cierre: «El sistema funciona antes de que lo llamemos terminado.»
3. CTA: «Ver cómo funciona».

**E · Demostración («Un sistema»)**
1. Glosa del problema (texto real de Sistemas).
2. Qué se construyó (campo `system`).
3. La arquitectura en capas (campo `layers`).
4. Estado real (Operativo / En Evolución…).
5. Por qué importa: la capacidad que prueba (doc 16).
6. CTA: «Ver sistemas».

Usa solo capturas reales de `public/systems/`, nunca maquetas inventadas.

---

## 11. Restricciones de comunicación

1. **Sin datos inventados.** Ni clientes, métricas, testimonios, porcentajes, tiempos de carga, horas ahorradas ni ROI (doc 21 §2; doc 03 §1 sobre el ROI de cold email: «Do not use as a planning input»).
2. **No presentes prototipos como clientes** (doc 06). Solo WATERLÜ es cliente declarado; Los Fibos no se usa hasta su aprobación.
3. **No publiques las cifras sin fuente** del repositorio: «700 pruebas» (Sonoro), «10,000+ títulos» (PRISMA), «menos de 2 segundos» y «menos de 24 horas» (doc 06, no verificados).
4. **Sin lenguaje de agencia:** «Soluciones digitales integrales», «Lleva tu negocio al siguiente nivel», «Transformamos tu presencia digital», «Marketing digital 360», «Equipo apasionado» (doc 01, «Never write like this»).
5. **Sin urgencia falsa ni miedo:** nada de «estás perdiendo clientes ahora mismo» (doc 12 Part 6).
6. **Sin titulares intercambiables:** si sirve para cualquier competidor, no sirve (doc 06).
7. **Sin tecnicismos gratuitos:** stack y nombres de tecnologías solo en piezas de demostración (E), nunca en la de captación (A).
8. **No repitas el mismo argumento:** rota territorios (§5) y ángulos (§6). En una campaña, como máximo el 40 % de las piezas con «sistema, no sitio».
9. **No prometas plazos** («sitios en semanas»): pertenece a un territorio descartado (doc 10, Artesanía).
10. **No digas «gratuita» ni «sin costo»** mientras el sitio no lo diga.
11. **Sin emojis como recurso gráfico** (doc 21 §10).
12. **No inventes canales:** el único contacto es WhatsApp (`src/data/contact.js`). Instagram y LinkedIn no tienen perfiles todavía.
13. **Cada segmento con su registro:** legal en memorándum, nunca agresivo (doc 21 §2).

---

## 12. Ejemplos alineados con VERK

> Son **ejemplos de aplicación de las reglas**, no copy aprobado para publicar. Cada uno indica su base real.

### A · Captación directa
**Ejemplo A1** (T1 · F10 · base: subheadline del hero)
- **Hook:** De la primera visita al cliente que paga.
- **Texto:** Sitio, WhatsApp, CRM y seguimiento, conectados en un solo sistema. Sin seguimiento manual. Sin leads perdidos.
- **CTA:** Solicitar auditoría

**Ejemplo A2** (T1 · F3 · base: doc 12, headline B reservada para campañas; segmento clínicas)
- **Titular:** El prospecto de las 11pm también merece respuesta.
- **Texto:** Conectamos tu sitio, tu WhatsApp y tu agenda para que nada quede sin respuesta.
- **CTA:** Solicitar auditoría

### B · Reconocimiento del problema
**Ejemplo B1** (T3 · F5 · base: doc 06, «Problem Section», y Servicios 03)
- **Titular:** Tienes las herramientas. No tienes el sistema.
- **Texto:** Cuando tus herramientas no hablan entre sí, los clientes potenciales se pierden.
- **CTA:** Ver cómo funciona

**Ejemplo B2** (T4 · F4 · base: paso 01 del Método)
- **Titular:** ¿Qué tarea se repite más en tu negocio?
- **Texto:** Seguimientos, confirmaciones, recordatorios. Cada tarea que se repite puede automatizarse.
- **CTA:** Ver cómo funciona

### C · Posicionamiento
**Ejemplo C1** (F1 · base: hero)
- **Titular:** Construimos sistemas. No sitios.
- **Texto:** Infraestructura digital para negocios que ya superaron los procesos manuales.
  - Basado en el posicionamiento de doc 01: «businesses that have outgrown manual processes».
- **CTA:** Ver sistemas

**Ejemplo C2** (F2 · base: titular de Servicios)
- **Titular:** Cuatro disciplinas. Un sistema.
- **Texto:** Sitios web, automatizaciones, integraciones CRM y herramientas con IA, diseñados para funcionar juntos.
- **CTA:** Ver sistemas

### D · Educativa
**Ejemplo D1** (T2 · F6 · base: Servicios 01)
- **Titular:** Tu sitio web no es una vitrina.
- **Texto:** Es el primer paso de un sistema que convierte visitas en conversaciones reales.
- **CTA:** Ver cómo funciona

**Ejemplo D2** (T6 · F8 · base: Método)
- **Titular:** Entendemos. Diseñamos. Construimos. Verificamos.
- **Texto:** El sistema funciona antes de que lo llamemos terminado.
- **CTA:** Ver cómo funciona

### E · Demostración de capacidades
**Ejemplo E1** (T5/T7 · F9 · base: glosa y sistema de CleanSolarAus, estado Operativo)
- **Titular:** Publicar suficiente contenido para ganar autoridad no es sostenible a mano.
- **Texto:** Construimos una operación de contenido que investiga, escribe, revisa y publica sola, todos los días.
- **CTA:** Ver sistemas

**Ejemplo E2** (T7 · F9 · base: glosa de Sonoro, estado Operativo)
- **Titular:** Convertir contenido extenso en audio no es narrar un texto.
- **Texto:** Es construir un pipeline que no falle.
- **CTA:** Ver sistemas

**Ejemplo E3** (T7 · base: WATERLÜ, cliente real)
- **Titular:** Marca y conversión, para un negocio real.
- **Texto:** Un sitio de adquisición B2B con identidad de marca completa, refinado en varias iteraciones.
- **CTA:** Ver sistemas

### Contraejemplos (no generar)
| Contraejemplo | Por qué no |
|---|---|
| «Transformamos tu presencia digital con soluciones integrales.» | Lenguaje de agencia (doc 01) |
| «Duplica tus clientes en 30 días.» | Métrica inventada |
| «Más de 100 negocios confían en nosotros.» | Clientes inventados |
| «¡Estás perdiendo ventas ahora mismo! Contáctanos hoy.» | Urgencia falsa + CTA prohibido (doc 12) |
| «Auditoría gratis para todos.» | No sustentado (§9.3) |
| «Sitios en 7 días.» | Plazo sin respaldo; territorio descartado |

---

## 13. Contradicciones entre documentación y sitio

| # | Tema | Documentación | Sitio publicado | Implicación para publicidad |
|---|---|---|---|---|
| 1 | Tagline | doc 01: «Use it»; doc 17: vive en el footer | «Conectamos. Automatizamos. Construimos.» ya no aparece | Úsalo con moderación hasta decidir si sigue vigente |
| 2 | Audiencia en el hero | doc 12: microcopy «Para clínicas, despachos y negocios que han superado las plantillas.» (opcional) | Retirado | No hay audiencia nombrada; las campañas eligen segmento |
| 3 | Mercado y geografía | doc 01: León/Bajío, clínicas primero. doc 03 [HIP]: CDMX/MTY/frontera. doc 04: médico no viable por DENUE, logística sí | Sin ciudad ni sector | No uses ubicación ni sector como hecho de marca |
| 4 | CTA primario | doc 05/06: «Solicitar auditoría gratuita». doc 22 P4: auditoría «no aprobada» como CTA del hero | Header «Auditoría» y Contacto «Solicitar auditoría» (sin «gratuita») | «Solicitar auditoría» sí; «gratuita» no |
| 5 | Mensaje de WhatsApp | doc 06: prellenado específico para la auditoría | «Hola, quiero conocer más sobre los sistemas digitales de Verk.» aunque el CTA diga auditoría | Pieza de auditoría → la conversación empieza hablando de sistemas |
| 6 | Titular de Sistemas | doc 16: bloqueado «El problema cambia. El método no.» | «Sistemas.» | Ambos sirven; el de doc 16 es mejor gancho de demostración |
| 7 | Servicios | doc 01: 8; doc 06: 6 | 4 disciplinas | Comunica solo las cuatro |
| 8 | Método | doc 05/06: Diagnóstico · Arquitectura · Construcción · Activación («Claro. Rápido. Sin sorpresas.») | Entendemos · Diseñamos · Construimos · Verificamos | Usa solo los del sitio. La «Activación» (acompañamiento posterior) no está publicada: no la prometas |
| 9 | «Presencia» | doc 01 evita «presencia online» | Meta description: «presencia online»; Contacto: «presencia digital» | Prefiere «operación», «sistema» y «sitio» |
| 10 | Mayúsculas de la marca | doc 11 Rule 7: siempre «verk» | Título y meta: «Verk» | Sigue el sitio hasta que se decida |
| 11 | «Proyectos» vs. «Sistemas» | doc 12: «Ver proyectos»; doc 21: «Sistemas» | «Ver sistemas» y sección «Sistemas» | Siempre «Sistemas» |
| 12 | Estados de los proyectos | doc 05: «Prototipo/Experimento» | Operativo / En Evolución / Investigación / Desarrollo Activo | Usa los cuatro del sitio |
| 13 | Cifras | `sonoro.md`: 700 tests; doc 05: 10,000+ títulos; doc 06: <2 s, <24 h | Retiradas del sitio | No publicar |
| 14 | IA como venta | El sitio la incluye como disciplina | doc 03: no es un dolor de entrada investigado | Posicionamiento y demostración sí; captación en frío no |
| 15 | WATERLÜ | Su ficha dice a la vez «AI-generated photography» y «real photography integration» | — | No menciones la fotografía |

---

## 14. Fuentes

**Sitio publicado**
- `src/components/site/Hero.astro`, `Services.astro`, `Method.astro`, `Systems.astro`, `Contact.astro`, `Header.astro` y `Footer.astro`.
- `src/data/systems.js` (glosas, sistemas, capas y estados) y `src/data/contact.js` (WhatsApp y redes).
- `src/pages/index.astro` (título y descripción) y `src/pages/bot.astro` (diagnóstico interno de VerkProspectBot).

**Copy anterior al rediseño**
- `git show f8d12af:src/components/{Systems,Services,Method,Hero,CTA,Footer}.astro`.

**Estrategia**
- `docs/01-brand-strategy.md`: qué es / qué no es, problema, posicionamiento, pitch, voz, palabras, diferencias.
- `docs/06-content-strategy.md`: titulares, servicios, auditoría, posicionamiento y marco de casos.
- `docs/10-creative-direction.md`, `docs/11-visual-identity-lock.md` y `docs/12-hero-copy-exploration.md`: voz, audiencias, titulares y CTAs.
- `docs/16-systems-architecture.md`: capacidades, ranking, título y estados.
- `docs/17-creative-evolution.md`.
- `docs/21-brand-lock-v2.md`: autoridad, posicionamiento, límite comercial, contenido y CTAs.
- `docs/22-creative-technical-direction.md`: servicios y método aprobados, CTA y decisiones pendientes P3, P4 y P14.
- `VERK-REDESIGN-AUDIT.md`: incoherencias de vocabulario, audiencia y conversión.

**Mercado**
- `docs/03-verk-target-market.md`: cinco mercados, señales, supuestos A5–A7, contradicciones C1–C7; estado «draft, pending approval».
- `docs/04-denue-findings.md` y `docs/05-denue-api-spike.md`: viabilidad por fuente de datos.
- `docs/01-prospect-engine-architecture.md` y `docs/02-prospect-engine-roadmap.md`: scoring y motor outbound.

**Proyectos**
- `docs/project-content/*.md`: fichas por sistema, en inglés; cifras sin fuente.
