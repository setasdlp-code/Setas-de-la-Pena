# Web pública · Brief creativo antes de la primera cosecha (1.er trimestre de 2027)

2 de diciembre de 2026 · Director creativo (Claude) · Tarea D1 del [plan de tres agentes](../superpowers/plans/2026-12-02-web-equipo-tres-agentes.md) · **Estado: propuesto, pendiente de aprobación de Sebastián** (plan §7).

**Resumen.** La web ya tiene lo necesario para el cuaderno de cocina abierto: tres fichas v2, 25 preparaciones con fuente y estado de prueba, «El mundo micelar» y un registro del cultivo preparado pero vacío. Le faltan tres cosas: que la portada no afirme un cultivo que todavía no existe, que quien cocina para un servicio encuentre su página, y que el registro empiece a llenarse con hitos documentados. Este brief fija qué se lleva cada audiencia de cada página, tres mensajes por audiencia con su prueba, cómo medir sin afirmar producto y los encargos para el diseñador de marca y para UX.

Calendario que ejecuta este brief: [`calendario-editorial-2027-q1.md`](calendario-editorial-2027-q1.md).

## 0. Base y límites

- **Estado del cultivo a 1 dic 2026:** 0 lotes activos, sin spawn de shiitake recibido ni inoculación, según la confirmación del propietario ([`CURRENT_OPERATIONS.md`](../../knowledge_base/CURRENT_OPERATIONS.md), «Fase actual»). Nada en este brief sugiere cosecha, disponibilidad, clientes, precio ni catas propias.
- **Autoridad:** identidad comercial v1.2 ([`docs/brand-guidelines.md`](../brand-guidelines.md)) y voz v2.6 ([`.claude/brand-voice-guidelines.md`](../../.claude/brand-voice-guidelines.md)). Dirección D, el cuaderno de cocina abierto ([estrategia del 1 nov](brand-strategy-2026-11-01.md) §3). Referentes documentados en la [investigación de octubre](competitive-research-2026-10.md).
- **Estados del dato:** medido, observado, estimado o por confirmar (guía §1). Una decisión aprobada que aún no se ha ejecutado se escribe «por confirmar» hasta que exista el registro de su ejecución.
- **Páginas leídas el 2 dic 2026 en `main` (`9effabb`):** `index.html`, `setas.html`, `especies/shiitake.html`, `especies/melena-de-leon.html`, `especies/eryngii.html`, `cocina.html`, `recetas.html`, `recetas-melena.html`, `recetas-eryngii.html`, `recetas-encurtidos.html`, `restaurantes.html`, `mundo-micelar.html`, `cultivo.html`. También `shiitake.html` (aviso), `tecnicas.html` y `pilot-log.js`.

## 1. Lo que la web dice hoy: hallazgos del recorrido

| # | Página | Hallazgo | Por qué importa | Encargo |
|---|---|---|---|---|
| H1 | `index.html:45` | «Setas de origen cultivadas bajo la sombra de la montaña sagrada de Juaica.» | «Cultivadas» afirma un cultivo con producto cuando hay 0 lotes (guía §1, voz §3). «Sagrada» es lenguaje místico (voz §3, regla 2). El 26 oct se había decidido otro texto: «Shiitake, melena de león y eryngii, desde Tenjo, Cundinamarca.» ([`docs/public-website.md`](../public-website.md):126) | UX-1 |
| H2 | `index.html` | La portada no tiene aviso de primera cosecha, aunque «Estamos preparando la primera cosecha.» sí está. Los enlaces internos usan ↗; las fichas reservan ↗ para referencias externas y usan → para los internos | Quien llega a la portada no tiene el único CTA de la marca. Dos convenciones de flecha | UX-1 |
| H3 | `restaurantes.html` | Ninguna página enlaza a `/restaurantes` y la navegación no la incluye. La página remite a Cultivo y Técnicas, pero no lleva la consulta para un servicio ni la pauta de cinco datos | El recorrido de chefs termina antes de la consulta. Con `shiitake.js:35` ya se puede preseleccionar «Para un servicio» con `?purpose=restaurante` | UX-2 (y D3 en la Fase 2) |
| H4 | Navegación de todas las páginas | «Recibir aviso de la primera cosecha» aparece solo en `especies/shiitake.html`. [`docs/public-website.md`](../public-website.md):30 dice que está en la navegación de 14 páginas | La documentación y la web no coinciden. O el CTA se retiró a propósito y falta anotarlo, o se perdió | UX-3 |
| H5 | `especies/shiitake.html#registro` | «Todavía no hay registros publicados del lote piloto.» `pilot-log.js` admite entradas con fecha, hito, estado y nota de cocina, pero su comentario restringe el registro a «registros reales de Setas OS» | Es el lugar natural del cuaderno. Hay que decidir si los hitos documentados en la KB, como las decisiones aprobadas, caben ahí o necesitan otra página (decisión S-2) | UX-4 |
| H6 | `cultivo.html` | «Estado operacional… revisados el 3 de noviembre de 2026». Desde entonces se declaró completo el comisionamiento del 1941X y se aprobó el piloto de 30 bloques (DEC-033, 1 dic). «En cada cámara medimos la temperatura y la humedad» va en presente, pero la tabla de lecturas de `CURRENT_OPERATIONS.md` está vacía | La página de origen se queda atrás del estado real. El presente «medimos» necesita registro o pasar a «mediremos» / «está previsto medir» | UX-6 |
| H7 | `cocina.html` | Anuncia 7 recetas de melena; [`docs/public-website.md`](../public-website.md):142 dice seis | Incoherencia menor de documentación | UX-3 |
| H8 | `mundo-micelar.html` | Bien resuelta: separa alimento, extracto y compuesto, y cita ocho fuentes. No tiene un lugar para entregas nuevas | El calendario prevé una pieza cada dos semanas | UX-7 |
| H9 | Fichas v2 | Cumplen la secuencia de la guía §3. Eryngii no lleva aviso, como fija la enmienda de DEC-013 del 8 nov. La melena lleva el aviso hacia `/shiitake?especie=melena-de-leon` | Sin cambios de contenido en este brief; los detalles de interfaz van en U1 | — |

## 2. Audiencias y su recorrido

Una sola voz para quienes cocinan; cambia la profundidad, no la marca (guía §2). Los socios tienen otro registro, técnico-financiero (voz §1), y no tienen página propia.

### 2.1 Cocina doméstica curiosa

- **Quién:** personas que cocinan en casa, en Colombia, y quieren probar una seta distinta del champiñón.
- **Qué necesita:** reconocer la especie, saber cómo cortarla y cocinarla con ingredientes que ya conoce, y saber cuándo podrá conseguirla.
- **Qué no puede tener todavía:** producto, precio, fecha de cosecha ni una receta probada en nuestra cocina.
- **Recorrido actual:** portada → `/setas` (filtro por preparación) → ficha de especie (identidad → «En la sartén» → «Del recetario» → «Guardar y limpiar») → recetario de la especie → aviso (`/shiitake#producto`).
- **Fricción:** la portada no lleva el aviso (H2) y presenta la especie como ya cultivada (H1). El aviso solo existe para shiitake y melena, que es lo correcto.

### 2.2 Chefs y restaurantes

- **Quién:** cocinas profesionales de Bogotá y la Sabana. Ninguna está validada todavía: la prueba con 4 chefs y 2 personas que cocinan en casa no se ha hecho (guía §8).
- **Qué necesita:** comportamiento en cocción, formato y calibre, rendimiento y merma, constancia del proveedor y una consulta concreta (especie/plato, cantidad, presentación, ciudad, fecha).
- **Qué no puede tener todavía:** rendimiento, merma, vida útil, calibre ni regularidad de suministro. Todo eso queda «por medir» en el primer lote (DEC-022, «Medición»).
- **Recorrido actual:** portada → `/setas` → ficha → `/tecnicas` o `/cultivo`. `/restaurantes` existe, pero no se llega a ella (H3).
- **Fricción:** no hay entrada «Para un servicio», y la consulta profesional no aparece en su página.

### 2.3 Socios

- **Quién:** socios e inversionistas actuales o posibles.
- **Qué necesita:** ver que el proyecto avanza con método, qué riesgo se asume y qué decide cada compuerta.
- **Qué no puede tener todavía:** capacidad medida, costo por kg ni márgenes reales. El margen mínimo del 40 % (DEC-020) es una regla interna, no un dato para la web.
- **Recorrido actual:** portada → `/cultivo` → registro del cultivo (vacío) → `/mundo-micelar`.
- **Fricción:** `/cultivo` está desactualizada (H6). La presentación a socios del 17 jul sigue con afirmaciones falsas ([revisión del 29 nov](brand-review-2026-11-29.md), n.º 1). La web es hoy la pieza más fiable que se les puede enseñar.

## 3. Qué se lleva cada audiencia de cada página

«—» significa que la página no está pensada para esa audiencia.

| Página | Cocina doméstica | Chefs y restaurantes | Socios |
|---|---|---|---|
| `index.html` | Qué tres especies hay, desde dónde y que aún no hay cosecha. Un camino a una receta | Que existe una entrada «Para un servicio» | Que el proyecto está en preproducción, dicho sin rodeos |
| `setas.html` | Elegir la especie por preparación: sopa, saltear, asar, desmenuzar | Las tres especies en una vista, con su uso de referencia y fuente | — |
| `especies/shiitake.html` | Cortar el sombrero en láminas, el pie para caldo; cocinarlo por completo (ANSES); guardarlo sin lavar | Sombrero y pie, comportamiento en sartén; rendimiento «por medir»; el registro del cultivo con su estado | El registro del cultivo, fechado y con estado |
| `especies/melena-de-leon.html` | Prensar y dorar; desmenuzar; el nombre y su historia | Una textura que admite pieza, tajada o hebra; aviso de interés, sin fecha | — |
| `especies/eryngii.html` | Medallones dorados; pie y sombrero aprovechables | Pie grueso para medallón o lámina larga; especie sin cultivo previsto (DEC-013) | — |
| `cocina.html` | Un índice de 25 preparaciones por especie, con tiempos orientativos | Escala de las recetas (4/8/12 porciones en melena y eryngii) | — |
| `recetas*.html` | Ingredientes cercanos (maíz, coco, plátano, papa), cantidades ajustables y la fuente de cada adaptación | Cantidades escalables y el estado «pendiente de prueba» de cada receta | — |
| `restaurantes.html` | — | Qué preguntar y qué responderemos antes de la primera cosecha: los cinco datos, sin mínimos, muestras ni frecuencias (guía §2) | — |
| `mundo-micelar.html` | Qué es el micelio y cómo leer un estudio sobre salud con sus límites | La misma lectura, útil para responder a comensales sin prometer beneficios | Seriedad de las fuentes: la política de afirmaciones vista desde fuera |
| `cultivo.html` | Por qué tarda y qué cuidados pide | Qué rasgos del producto (forma, calibre, momento de cosecha) se pueden ensayar desde el cultivo | Equipos, compuertas y estado, con fecha de revisión actual |

## 4. Tres mensajes por audiencia, con su prueba

Cada mensaje es la idea que se quiere dejar, no un titular obligatorio. La prueba es lo que se puede señalar en el repo hoy.

### 4.1 Cocina doméstica

| # | Mensaje | Prueba | Estado |
|---|---|---|---|
| C1 | Cada especie llega con una manera de cocinarla. | 25 preparaciones en `cocina.html`, cada una con su fuente al pie en `recetas*.html` | Recetas «en desarrollo; pendientes de prueba» (rótulo de cada recetario) |
| C2 | El shiitake se cocina por completo. | ANSES, [Cocinar completamente el shiitake](https://www.anses.fr/fr/system/files?file=PRES2021CPA03.pdf), ya citada en `especies/shiitake.html` [3] | Fuente externa publicada; no es un dato propio |
| C3 | Lo que sabemos del cultivo lleva su estado; hoy no hay cosecha. | `CURRENT_OPERATIONS.md`: 0 lotes activos, sin spawn de shiitake recibido (1 dic 2026) | Por confirmar en cada entrada (declaración del propietario) |

### 4.2 Chefs y restaurantes

| # | Mensaje | Prueba | Estado |
|---|---|---|---|
| R1 | La conversación empieza en el plato: especie, cantidad, presentación, ciudad y fecha. | Guía §2 y el formulario de `/shiitake` con «Para un servicio» (`shiitake.js:35`) | Canal sin abrir: el botón dice «Preparar mensaje de aviso» y no envía nada |
| R2 | Rendimiento, merma y vida útil se miden en el primer lote; hasta entonces se escriben «por medir». | DEC-022, «Medición»: kg cosechados, kg vendibles, merma y vida útil por lote | Por medir |
| R3 | La forma y el calibre se pueden ensayar desde el cultivo, pero solo se ofrecen después de probarlos. | `cultivo.html` [3]–[6]: Alabama Extension, Ryu et al. (2005), Jung y Son (2021), Cornell | Posibilidad documentada en fuentes externas; ningún ensayo propio |

### 4.3 Socios

| # | Mensaje | Prueba | Estado |
|---|---|---|---|
| S1 | El primer lote es un piloto de 30 bloques con una sola receta, y cada compuerta tiene su criterio. | DEC-033 (1 dic 2026); matriz G1–G5 en `06_operations/operational_commissioning.md` | Decisión aprobada; ejecución por confirmar. G1–G5 sin registros en el repo |
| S2 | Primero fresco entero; un transformado, solo con comprador y economía demostrados. | DEC-022 (4 nov 2026) | Decisión aprobada; sin producto |
| S3 | Los riesgos están escritos: cepa no identificada y un ciclo de 90–150 días. | DEC-019 (25 oct 2026); DEC-013, «Riesgos conocidos» | El ciclo es un rango de literatura (estimado); la clase térmica, desconocida |

## 5. Métricas sin afirmar producto

Ninguna métrica cuenta pedidos, clientes ni ventas, porque no existen. Hoy la web no tiene ninguna herramienta de medición: no aparece analítica en las páginas públicas. Antes de medir hay que elegir la herramienta (decisión S-4).

| Métrica | Qué cuenta | Qué no significa | Cómo medirla (propuesta) | Frecuencia |
|---|---|---|---|---|
| Avisos de primera cosecha preparados | Pulsaciones de «Preparar mensaje de aviso» en `/shiitake`, separadas en «Para casa» y «Para un servicio» | No son inscripciones ni pedidos: el mensaje no se envía | Evento sin datos personales, al pulsar | Mensual (informe del director, plan §4 fase 3) |
| Fichas leídas hasta «En la sartén» | Sesiones que llegan a `#cocina` en cada una de las tres fichas | No mide interés de compra | Evento de visibilidad de la sección `#cocina` | Mensual |
| Clics al recetario | Clics desde fichas, `/setas` y entradas del cuaderno hacia `recetas*.html` | No mide recetas cocinadas | Evento de clic en enlaces internos marcados | Mensual |
| Entradas del cuaderno publicadas a tiempo | Entradas publicadas frente a las previstas en el calendario | — | Conteo manual en el informe mensual | Mensual |
| Entradas con estado y fuente | Proporción de entradas con estado y fuente en cada dato | — | Revisión del revisor independiente en cada PR | Por PR |

Umbral de trabajo: no se fija ninguno hasta tener un mes de línea base. Un número sin línea base no sirve para decidir.

## 6. Encargos priorizados

Formato de AGENTS.md §2. Prioridad: **P1**, antes de la primera entrada del calendario (semana del 4 ene 2027); **P2**, durante el trimestre; **P3**, cuando se pueda. No sustituyen a las tareas del plan (M1–M4, U1–U4, A1); donde se cruzan, se indica.

### 6.1 Especialista UX/UI

**UX-1 · P1 · Portada sin afirmar cultivo y con el aviso**
- **Goal:** que la portada diga qué se ofrece y desde dónde sin afirmar un cultivo con producto, y que lleve el CTA de la marca.
- **Scope:** `index.html` (línea 45 y bloque de enlaces). Texto propuesto: «Shiitake, melena de león y eryngii, desde Tenjo, Cundinamarca.» (decisión del 26 oct, `docs/public-website.md`:126) y «Estamos preparando la primera cosecha.» con el enlace «Recibir aviso de la primera cosecha →» a `/shiitake#producto`. Flechas: → para internos, ↗ solo para externos. Actualizar `check_public_pilot.cjs` (caso `cta-estaticos-piloto`) si cambian los textos fijos.
- **Owner:** especialista UX (integración); el texto es del director.
- **Acceptance checks:** desaparecen «cultivadas» y «sagrada» de `index.html` (`grep`); el enlace de aviso aparece en la portada a 320, 390, 768 y 1440 px; verificación §6 del plan en verde, también sobre la exportación.
- **Requires human approval:** sí. Sebastián aprueba el texto de la portada (decisión S-1).

**UX-2 · P1 · Llegar a `/restaurantes` y consultar desde allí**
- **Goal:** que quien cocina para un servicio encuentre su página y prepare un aviso con los cinco datos.
- **Scope:** enlace a `/restaurantes` desde la navegación o desde la portada (lo decide UX con el diseñador). En `restaurantes.html`, CTA «Preparar aviso para un servicio» hacia `/shiitake?purpose=restaurante#producto` y la pauta de cinco datos de la guía §2. El texto completo de la página llega con D3 (Fase 2); aquí solo el acceso y el CTA.
- **Owner:** especialista UX.
- **Acceptance checks:** al menos una página indexable enlaza a `/restaurantes`; el CTA abre `/shiitake` con «Para un servicio» marcado; no aparecen mínimos, frecuencias, muestras ni tiempos de respuesta; `check_public_website.cjs` y `check_public_pilot.cjs` en verde.
- **Requires human approval:** no para el enlace y el CTA, que siguen la guía §2. Sí para mostrar `/restaurantes` en la navegación principal (S-1).

**UX-3 · P1 · Reconciliar el CTA de navegación con la documentación**
- **Goal:** que `docs/public-website.md` describa la web real.
- **Scope:** comprobar en `git log` si «Recibir aviso de la primera cosecha» se retiró de la navegación a propósito. Si fue así, corregir `docs/public-website.md`:30; si no, restaurarlo en la navegación. Corregir de paso el recuento de recetas de melena (línea 142: seis; `cocina.html`: siete).
- **Owner:** especialista UX.
- **Acceptance checks:** el texto del documento coincide con un `grep` sobre las páginas; el commit cita el commit de origen del cambio.
- **Requires human approval:** no.

**UX-4 · P1 · Recibir las entradas del cuaderno**
- **Goal:** publicar una entrada semanal del calendario sin tocar la estructura cada vez.
- **Scope:** según la decisión S-2: (a) ampliar `pilot-log.js` y su render para entradas de tipo «hito documentado», distintas de los «registros de Setas OS»; o (b) crear `cuaderno.html` (índice de entradas, la más reciente primero) y dejar en `#registro` solo los registros de lote. Cada entrada muestra fecha → hito → estado en palabra (IBM Plex Mono) → nota de cocina → fuente (guía §6, «Registro»).
- **Owner:** especialista UX; componente visual del diseñador (MD-1).
- **Acceptance checks:** una entrada de prueba con los cinco campos se ve a 320 y 1440 px; el estado se lee como palabra, no solo como color; sin JavaScript la entrada se puede leer; la nueva página, si se crea, entra en el servidor, el exportador y el sitemap; verificación §6 en verde.
- **Requires human approval:** sí, la elección entre (a) y (b) (S-2).

**UX-5 · P2 · Medición sin datos personales**
- **Goal:** contar las tres métricas de §5.
- **Scope:** proponer la herramienta y los eventos (`aviso_preparado` con `purpose`, `ficha_cocina_visible` con `especie`, `clic_recetario` con origen). Sin cookies de terceros ni contenido del mensaje. Redactar el cambio de `_headers` o del panel si hiciera falta; no tocar el panel de Cloudflare.
- **Owner:** especialista UX.
- **Acceptance checks:** documento de propuesta con la herramienta elegida y su política de datos; en una rama, los eventos se disparan en local sin enviar datos personales (comprobado con Playwright).
- **Requires human approval:** sí, la herramienta y su activación (S-4).

**UX-6 · P2 · Poner `/cultivo` al día**
- **Goal:** que la página de origen refleje el estado del 1 dic 2026 sin afirmar nada que no esté registrado.
- **Scope:** `cultivo.html`: fecha de revisión; «medimos» pasa a «está previsto medir» mientras la tabla de lecturas de `CURRENT_OPERATIONS.md` siga vacía; una línea sobre el piloto aprobado (DEC-033) con estado «por confirmar». El texto lo entrega el director en la rama de UX.
- **Owner:** especialista UX; texto del director.
- **Acceptance checks:** cada afirmación nueva lleva `<sup>[n]</sup>` y la nota sin renumerar las existentes; sin cifras de capacidad ni de producción; verificación §6 en verde.
- **Requires human approval:** sí. Sebastián confirma que se puede publicar el estado del autoclave y del piloto (S-3).

**UX-7 · P2 · Lugar para «Del mundo micelar» en entregas**
- **Goal:** publicar una pieza cada dos semanas en `mundo-micelar.html` sin reescribir la página.
- **Scope:** un bloque «Entregas» antes de «Seguir leyendo», con fecha, titular, texto breve, imagen rotulada y fuentes añadidas al final de la lista (`fuente-9` en adelante).
- **Owner:** especialista UX.
- **Acceptance checks:** dos entregas de prueba se ven a 320 y 1440 px; las fuentes 1–8 conservan su número; verificación §6 en verde.
- **Requires human approval:** no.

### 6.2 Diseñador de marca

**MD-1 · P1 · Componente visual de la entrada del cuaderno**
- **Goal:** una sola forma reconocible para cada entrada: fecha → hito → estado → nota de cocina.
- **Scope:** especificación en la guía §6 («Registro») y en el manual `08_brand/ds-2026/brand-kit/`: tokens DS-2026, IBM Plex Mono para fecha y estado, filete fino, sin sellos ni iconos de estado que sustituyan la palabra. Variante para pieza social de 1200 × 630, a la espera de la decisión S-6.
- **Owner:** diseñador de marca (Opus para la decisión; Sonnet para las variantes).
- **Acceptance checks:** se lee sin color (prueba en escala de grises); contraste AA; revisión con `brand-studio:brand-review` en el formato de la [revisión del 29 nov](brand-review-2026-11-29.md).
- **Requires human approval:** no para la especificación; sí para usarla fuera de la web (redes).

**MD-2 · P1 · Pareja editorial de la semana 1**
- **Goal:** primera entrada con lámina de shiitake + gouache de la arepa, que son piezas ya aprobadas.
- **Scope:** composición para la web y la variante social con `assets/illustrations/culinary/arepa-shiitake-gouache.webp` y la lámina de shiitake. No se usan las láminas de `outputs/imagenes-alpha/` mientras M1 no confirme su licencia.
- **Owner:** diseñador de marca (Sonnet).
- **Acceptance checks:** pie «Ilustración culinaria · Receta en adaptación»; registro en `docs/public-species-illustrations.md`; sin firma Gaya fuera de la web mientras la licencia siga en trámite (guía §5).
- **Requires human approval:** no para la web; sí para publicarla en redes.

**MD-3 · P1 · Aprobar las gouaches que usa el calendario**
- **Goal:** que cada gouache del calendario tenga una aprobación de marca registrada.
- **Scope:** las gouaches ya publicadas que usa el calendario, aparte de arepa, sopa y patacones: `ajiaco-shiitake`, `atollado-shiitake`, `encocado-shiitake`, `posta-melena`, `laminas-melena`, `envuelto-melena`, `medallones-limon-eryngii`, `laminas-chorreadas-eryngii` y `tsukudani-kombu` (todas con sufijo `-gouache.webp` en `assets/illustrations/culinary/`). La guía §6 solo aprueba arepa, sopa y patacones; la [revisión del 29 nov](brand-review-2026-11-29.md) deja el resto sin probar.
- **Owner:** diseñador de marca (Opus).
- **Acceptance checks:** tabla «cumple / no cumple» por gouache, con la reparación mínima; las que no cumplan salen del calendario.
- **Requires human approval:** sí. Sebastián acepta la lista (S-5).

**MD-4 · P2 · Guía mínima de fotografía de proceso**
- **Goal:** poder publicar fotografía propia como evidencia fechada cuando haya proceso que mostrar.
- **Scope:** una página en la guía (§6): qué se fotografía (equipos, sustrato, bolsas, nunca una cosecha simulada), fecha y contexto en el pie, sin personas sin consentimiento, sin retoque que cambie el estado. Pendiente desde la voz v2.4 §8.
- **Owner:** diseñador de marca.
- **Acceptance checks:** la guía responde quién fotografía, qué se publica y cómo se rotula; un ejemplo de pie para cada estado.
- **Requires human approval:** sí. Sebastián decide si se fotografía el proceso (S-6).

**MD-5 · P2 · Piezas de «Del mundo micelar»**
- **Goal:** una imagen por entrega quincenal, con la familia de imagen correcta (M2).
- **Scope:** las seis entregas del calendario. Cuando la fuente no da una reproducción reutilizable (MK&G para Gekkō), usar una ilustración propia o una de IA rotulada como tal, nunca una copia.
- **Owner:** diseñador de marca (Sonnet).
- **Acceptance checks:** registro de origen y licencia en `docs/public-species-illustrations.md`; pie con la familia de imagen; nada de stock ni de imágenes de terceros sin licencia.
- **Requires human approval:** no, salvo licencias con coste.

## 7. Decisiones que necesitan a Sebastián

| ID | Decisión | Propuesta del director |
|---|---|---|
| S-1 | Texto de la portada y si `/restaurantes` entra en la navegación principal | Recuperar el texto del 26 oct y añadir «Para un servicio» como quinto elemento de la navegación |
| S-2 | Dónde viven las entradas del cuaderno: en `pilot-log.js`, junto a los registros de lote, o en una página `/cuaderno` aparte | Página `/cuaderno` para hitos documentados; `#registro` solo con registros de lote de Setas OS, como dice el comentario de `pilot-log.js` |
| S-3 | Qué estado interno se puede publicar: comisionamiento del 1941X declarado sin registros, receta del piloto (pellets y salvado), cepa no identificada, laboratorio en Bogotá | Publicar los hitos con su estado y sin cifras de proceso en titulares. Dejar fuera el margen del 40 %, los proveedores por nombre y los precios |
| S-4 | Herramienta de medición y su activación | Una herramienta sin cookies ni datos personales; propuesta en UX-5 |
| S-5 | Aprobación de las gouaches fuera de arepa, sopa y patacones | Revisar con MD-3 antes de la semana 2 |
| S-6 | Si se fotografía el proceso y si las entradas salen también a redes | Fotografía sí, como evidencia fechada; redes solo después de cuatro entradas publicadas en la web |
| S-7 | Cadencia: semanal fija o por hito (pregunta abierta n.º 1 de la estrategia del 1 nov) | Semanal en la web, con la regla de sustitución del calendario: si no hay hito nuevo, se publica un hito documentado con su estado actual |
| S-8 | Disposición a publicar fallos del piloto (pregunta n.º 2 de la estrategia) | Sí, con el registro de crisis de la voz §4: causa, acción, prevención |
