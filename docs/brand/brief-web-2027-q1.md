# Web pública · Brief creativo antes de la primera cosecha (1.er trimestre de 2027)

2 de diciembre de 2026, actualizado el 3 de diciembre · Director creativo (Claude) · Tarea D1 del [plan de tres agentes](../superpowers/plans/2026-12-02-web-equipo-tres-agentes.md) · **Estado: decisiones S-1 (en parte), S-2, S-3, S-4, S-7 y S-8 tomadas por Sebastián el 2 dic 2026 (§7); el resto, pendiente.**

**Resumen.** La web ya tiene lo necesario para el cuaderno de cocina abierto: tres fichas v2, 25 preparaciones con fuente y estado de prueba, «El mundo micelar» y un registro del cultivo preparado pero vacío. Le faltaban tres cosas: que la portada no afirme un cultivo que todavía no existe, que quien cocina para un servicio encuentre su página y un lugar donde contar el cultivo con sus estados. Con las decisiones del 2 dic, ese lugar es `/cuaderno`: una obra completa y navegable, con capítulos por etapa del cultivo y por especie, que se completa cuando hay hitos y no según un calendario. Este brief fija qué se lleva cada audiencia de cada página, tres mensajes por audiencia con su prueba, qué se puede medir con Cloudflare Web Analytics y los encargos para el diseñador de marca y para UX.

Documentos que ejecutan este brief: [`cuaderno-estructura-2027.md`](cuaderno-estructura-2027.md) (estructura, hitos y reglas) y [`cuaderno-contenido-v1.md`](cuaderno-contenido-v1.md) (texto de la v1). El [calendario editorial](calendario-editorial-2027-q1.md) queda sustituido.

## 0. Base y límites

- **Estado del cultivo a 1 dic 2026:** 0 lotes activos, sin spawn de shiitake recibido ni inoculación, según la confirmación del propietario ([`CURRENT_OPERATIONS.md`](../../knowledge_base/CURRENT_OPERATIONS.md), «Fase actual»). Nada en este brief sugiere cosecha, disponibilidad, clientes, precio ni catas propias.
- **Autoridad:** identidad comercial v1.2 ([`docs/brand-guidelines.md`](../brand-guidelines.md)) y voz v2.6 ([`.claude/brand-voice-guidelines.md`](../../.claude/brand-voice-guidelines.md)). Dirección D, el cuaderno de cocina abierto ([estrategia del 1 nov](brand-strategy-2026-11-01.md) §3). Referentes documentados en la [investigación de octubre](competitive-research-2026-10.md).
- **Estados del dato:** medido, observado, estimado o por confirmar (guía §1). Una decisión aprobada que aún no se ha ejecutado se escribe «por confirmar» hasta que exista el registro de su ejecución.
- **Qué se publica del estado interno (S-3):** el estado del proyecto (esterilizador, receta del piloto, cepa sin identificar, laboratorio, fallos), siempre con su estado. Quedan fuera precios, márgenes y proveedores por nombre.
- **Páginas leídas el 2 dic 2026 en `main` (`9effabb`):** `index.html`, `setas.html`, `especies/shiitake.html`, `especies/melena-de-leon.html`, `especies/eryngii.html`, `cocina.html`, `recetas.html`, `recetas-melena.html`, `recetas-eryngii.html`, `recetas-encurtidos.html`, `restaurantes.html`, `mundo-micelar.html`, `cultivo.html`. También `shiitake.html` (aviso), `tecnicas.html` y `pilot-log.js`.

## 1. Lo que la web dice hoy: hallazgos del recorrido

| # | Página | Hallazgo | Por qué importa | Encargo |
|---|---|---|---|---|
| H1 | `index.html:45` | «Setas de origen cultivadas bajo la sombra de la montaña sagrada de Juaica.» | «Cultivadas» afirma un cultivo con producto cuando hay 0 lotes (guía §1, voz §3). «Sagrada» es lenguaje místico (voz §3, regla 2). Sebastián aprobó el 2 dic el texto «Shiitake, melena de león y eryngii, desde Tenjo, Cundinamarca.» (S-1), que ya se había decidido el 26 oct ([`docs/public-website.md`](../public-website.md):126) | UX-1 |
| H2 | `index.html` | La portada no tiene aviso de primera cosecha, aunque «Estamos preparando la primera cosecha.» sí está. Los enlaces internos usan ↗; las fichas reservan ↗ para referencias externas y usan → para los internos | Quien llega a la portada no tiene el único CTA de la marca. Dos convenciones de flecha | UX-1 |
| H3 | `restaurantes.html` | Ninguna página enlaza a `/restaurantes` y la navegación no la incluye. La página remite a Cultivo y Técnicas, pero no lleva la consulta para un servicio ni la pauta de cinco datos | El recorrido de chefs termina antes de la consulta. Con `shiitake.js:35` ya se puede preseleccionar «Para un servicio» con `?purpose=restaurante` | UX-2 (y D3 en la Fase 2) |
| H4 | Navegación de todas las páginas | «Recibir aviso de la primera cosecha» aparece solo en `especies/shiitake.html`. [`docs/public-website.md`](../public-website.md):30 dice que está en la navegación de 14 páginas | La documentación y la web no coinciden. O el CTA se retiró a propósito y falta anotarlo, o se perdió | UX-3 |
| H5 | `especies/shiitake.html#registro` | «Todavía no hay registros publicados del lote piloto.» `pilot-log.js` restringe el registro a «registros reales de Setas OS» | Resuelto por S-2: el cultivo se cuenta en `/cuaderno`; `#registro` queda para los registros de lote y enlaza al cuaderno | UX-4 |
| H6 | `cultivo.html` | «Estado operacional… revisados el 3 de noviembre de 2026». Desde entonces se declaró completo el comisionamiento del esterilizador y se aprobó el piloto de 30 bloques (DEC-033, 1 dic). «En cada cámara medimos la temperatura y la humedad» va en presente, pero la tabla de lecturas de `CURRENT_OPERATIONS.md` está vacía | La página de origen se queda atrás del estado real. El presente «medimos» necesita registro o pasar a «está previsto medir» | UX-6 |
| H7 | `cocina.html` | Anuncia 7 recetas de melena; [`docs/public-website.md`](../public-website.md):142 dice seis | Incoherencia menor de documentación | UX-3 |
| H8 | `mundo-micelar.html` | Bien resuelta: separa alimento, extracto y compuesto, y cita ocho fuentes. No tiene un lugar para piezas nuevas | Hay seis piezas preparadas (M-1 a M-6 del calendario sustituido) | UX-7 |
| H9 | Fichas v2 | Cumplen la secuencia de la guía §3. Eryngii no lleva aviso, como fija la enmienda de DEC-013 del 8 nov. La melena lleva el aviso hacia `/shiitake?especie=melena-de-leon` | Sin cambios de contenido en este brief; los detalles de interfaz van en U1 | — |

## 2. Audiencias y su recorrido

Una sola voz para quienes cocinan; cambia la profundidad, no la marca (guía §2). Los socios tienen otro registro, técnico-financiero (voz §1), y no tienen página propia.

### 2.1 Cocina doméstica curiosa

- **Quién:** personas que cocinan en casa, en Colombia, y quieren probar una seta distinta del champiñón.
- **Qué necesita:** reconocer la especie, saber cómo cortarla y cocinarla con ingredientes que ya conoce, y saber cuándo podrá conseguirla.
- **Qué no puede tener todavía:** producto, precio, fecha de cosecha ni una receta probada en nuestra cocina.
- **Recorrido actual:** portada → `/setas` (filtro por preparación) → ficha de especie (identidad → «En la sartén» → «Del recetario» → «Guardar y limpiar») → recetario de la especie → aviso (`/shiitake#producto`).
- **Recorrido nuevo:** desde la ficha o la portada, al capítulo de cocina de su especie en `/cuaderno`, y de ahí al recetario.
- **Fricción:** la portada no lleva el aviso (H2) y presenta la especie como ya cultivada (H1). El aviso solo existe para shiitake y melena, que es lo correcto.

### 2.2 Chefs y restaurantes

- **Quién:** cocinas profesionales de Bogotá y la Sabana. Ninguna está validada todavía: la prueba con 4 chefs y 2 personas que cocinan en casa no se ha hecho (guía §8).
- **Qué necesita:** comportamiento en cocción, formato y calibre, rendimiento y merma, constancia del proveedor y una consulta concreta (especie/plato, cantidad, presentación, ciudad, fecha).
- **Qué no puede tener todavía:** rendimiento, merma, vida útil, calibre ni regularidad de suministro. Todo eso queda «por medir» en el primer lote (DEC-022, «Medición»).
- **Recorrido actual:** portada → `/setas` → ficha → `/tecnicas` o `/cultivo`. `/restaurantes` existe, pero no se llega a ella (H3).
- **Recorrido nuevo:** el capítulo 7 del cuaderno («Cosechar y registrar») dice qué se medirá por lote; `/restaurantes` dice cómo preparar el aviso para un servicio.
- **Fricción:** no hay entrada «Para un servicio», y la consulta profesional no aparece en su página.

### 2.3 Socios

- **Quién:** socios e inversionistas actuales o posibles.
- **Qué necesita:** ver que el proyecto avanza con método, qué riesgo se asume y qué decide cada compuerta.
- **Qué no puede tener todavía:** capacidad medida, costo por kg ni márgenes reales. El margen mínimo del 40 % (DEC-020) es una regla interna y S-3 lo deja fuera de la web.
- **Recorrido nuevo:** portada → `/cuaderno` (capítulos 1 a 10) → `/cultivo` → `/mundo-micelar`.
- **Fricción:** `/cultivo` está desactualizada (H6). La presentación a socios del 17 jul sigue con afirmaciones falsas ([revisión del 29 nov](brand-review-2026-11-29.md), n.º 1). El cuaderno pasa a ser la pieza más fiable que se les puede enseñar.

## 3. Qué se lleva cada audiencia de cada página

«—» significa que la página no está pensada para esa audiencia.

| Página | Cocina doméstica | Chefs y restaurantes | Socios |
|---|---|---|---|
| `index.html` | Qué tres especies hay, desde dónde y que aún no hay cosecha. Un camino a una receta y otro al cuaderno | Que existe una entrada «Para un servicio» | Que el proyecto está en preproducción, dicho sin rodeos |
| `setas.html` | Elegir la especie por preparación: sopa, saltear, asar, desmenuzar | Las tres especies en una vista, con su uso de referencia y fuente | — |
| `especies/shiitake.html` | Cortar el sombrero en láminas, el pie para caldo; cocinarlo por completo (ANSES); guardarlo sin lavar | Sombrero y pie, comportamiento en sartén; rendimiento «por medir» | El registro de lote, vacío hasta el lote 1, con enlace al cuaderno |
| `especies/melena-de-leon.html` | Prensar y dorar; desmenuzar; el nombre y su historia | Una textura que admite pieza, tajada o hebra; aviso de interés, sin fecha | — |
| `especies/eryngii.html` | Medallones dorados; pie y sombrero aprovechables | Pie grueso para medallón o lámina larga; especie sin cultivo previsto (DEC-013) | — |
| `cocina.html` | Un índice de 25 preparaciones por especie, con tiempos orientativos | Escala de las recetas (4/8/12 porciones en melena y eryngii) | — |
| `recetas*.html` | Ingredientes cercanos (maíz, coco, plátano, papa), cantidades ajustables y la fuente de cada adaptación | Cantidades escalables y el estado «pendiente de prueba» de cada receta | — |
| `restaurantes.html` | — | Qué preguntar y qué responderemos antes de la primera cosecha: los cinco datos, sin mínimos, muestras ni frecuencias (guía §2) | — |
| `cuaderno.html` (nueva) | Por qué tarda, cómo se cocina cada especie y por qué los caldos tardan más a unos 2.600 m | Qué se medirá por lote y qué sigue «por medir» | El estado de cada etapa, con su estado del dato, sus riesgos y sus fallos |
| `mundo-micelar.html` | Qué es el micelio y cómo leer un estudio sobre salud con sus límites | La misma lectura, útil para responder a comensales sin prometer beneficios | Seriedad de las fuentes: la política de afirmaciones vista desde fuera |
| `cultivo.html` | Qué cuidados pide el cultivo | Qué rasgos del producto (forma, calibre, momento de cosecha) se pueden ensayar desde el cultivo | Equipos y estado, con fecha de revisión actual y enlace a los capítulos del cuaderno |

## 4. Tres mensajes por audiencia, con su prueba

Cada mensaje es la idea que se quiere dejar, no un titular obligatorio. La prueba es lo que se puede señalar en el repo hoy.

### 4.1 Cocina doméstica

| # | Mensaje | Prueba | Estado |
|---|---|---|---|
| C1 | Cada especie llega con una manera de cocinarla. | 25 preparaciones en `cocina.html`, cada una con su fuente al pie en `recetas*.html` | Recetas «en desarrollo; pendientes de prueba» (rótulo de cada recetario) |
| C2 | El shiitake se cocina por completo. | ANSES, [Cocinar completamente el shiitake](https://www.anses.fr/fr/system/files?file=PRES2021CPA03.pdf), ya citada en `especies/shiitake.html` [3] | Fuente externa publicada; no es un dato propio |
| C3 | Lo que sabemos del cultivo lleva su estado; hoy no hay cosecha. | `CURRENT_OPERATIONS.md`: 0 lotes activos, sin spawn de shiitake recibido (1 dic 2026); capítulo 1 del cuaderno | Por confirmar (declaración del propietario) |

### 4.2 Chefs y restaurantes

| # | Mensaje | Prueba | Estado |
|---|---|---|---|
| R1 | La conversación empieza en el plato: especie, cantidad, presentación, ciudad y fecha. | Guía §2 y el formulario de `/shiitake` con «Para un servicio» (`shiitake.js:35`) | Canal sin abrir: el botón dice «Preparar mensaje de aviso» y no envía nada |
| R2 | Rendimiento, merma y vida útil se miden en el primer lote; hasta entonces se escriben «por medir». | DEC-022, «Medición»: kg cosechados, kg vendibles, merma y vida útil por lote; capítulo 7 del cuaderno | Por medir |
| R3 | La forma y el calibre se pueden ensayar desde el cultivo, pero solo se ofrecen después de probarlos. | `cultivo.html` [3]–[6]: Alabama Extension, Ryu et al. (2005), Jung y Son (2021), Cornell | Posibilidad documentada en fuentes externas; ningún ensayo propio |

### 4.3 Socios

| # | Mensaje | Prueba | Estado |
|---|---|---|---|
| S1 | El primer lote es un piloto de 30 bloques con una sola receta, y cada compuerta tiene su criterio. | DEC-033 (1 dic 2026); matriz G1–G5 en `06_operations/operational_commissioning.md`; capítulos 3 y 4 del cuaderno | Decisión aprobada; ejecución por confirmar. G1–G5 sin registros en el repo |
| S2 | Primero fresco entero; un transformado, solo con comprador y economía demostrados. | DEC-022 (4 nov 2026) | Decisión aprobada; sin producto. Las cifras de precio de DEC-022 no se publican (S-3) |
| S3 | Los riesgos y los fallos están escritos: cepa no identificada, un ciclo de 90–150 días y un sensor descartado. | DEC-019 (25 oct 2026); DEC-013, «Riesgos conocidos»; L-001; capítulos 2 y 10 del cuaderno | El ciclo es un rango de literatura (estimado); la clase térmica, desconocida; L-001, medido |

## 5. Métricas sin afirmar producto

Ninguna métrica cuenta pedidos, clientes ni ventas, porque no existen.

**Herramienta (decisión del 3 dic 2026):** Cloudflare Web Analytics, que da visitas por página y su origen (referente), sin eventos. Por eso las métricas de este trimestre son de visitas a páginas. Una visita a `/shiitake` no es un aviso preparado ni una inscripción; una visita a un recetario no es una receta cocinada.

| Métrica | Qué cuenta | Qué no significa | Fuente | Frecuencia |
|---|---|---|---|---|
| Visitas a `/cuaderno` | Páginas vistas de `/cuaderno`, y su origen (buscador, enlace externo, página propia, si el panel lo distingue) | No mide lectura de capítulos: las anclas no cuentan como páginas | Cloudflare Web Analytics | Mensual |
| Visitas a las fichas | Páginas vistas de `especies/shiitake`, `especies/melena-de-leon` y `especies/eryngii`, por separado | No mide interés de compra ni lectura hasta «En la sartén» | Cloudflare Web Analytics | Mensual |
| Visitas a `/shiitake` | Páginas vistas de la página del aviso, con su origen | No son avisos preparados: el mensaje no se envía y la herramienta no ve el botón | Cloudflare Web Analytics | Mensual |
| Visitas a los recetarios | Páginas vistas de `recetas`, `recetas-melena`, `recetas-eryngii` y `recetas-encurtidos`, con su origen | No mide recetas cocinadas | Cloudflare Web Analytics | Mensual |
| Capítulos al día tras un hito | Días entre el registro del hito en la KB y la publicación del capítulo; meta de trabajo: 5 días hábiles para el borrador (estructura §5) | — | Conteo manual en el informe mensual | Por hito |
| Datos con estado y fuente | Proporción de datos del cuaderno con estado y fuente | — | Revisión independiente en cada PR | Por PR |

**Pendientes para más adelante (requieren eventos):** avisos preparados en `/shiitake` separados en «Para casa» y «Para un servicio» (`aviso_preparado` con `purpose`); fichas leídas hasta «En la sartén» (`ficha_cocina_visible` con `especie`); clics al recetario desde fichas, `/setas` y el cuaderno (`clic_recetario` con origen). Siempre sin datos personales ni contenido del mensaje. Se retoman cuando Sebastián decida una herramienta con eventos.

Umbral de trabajo: no se fija ninguno hasta tener un mes de línea base. Un número sin línea base no sirve para decidir.

## 6. Encargos priorizados

Formato de AGENTS.md §2. Prioridad: **P1**, antes de publicar la v1 del cuaderno; **P2**, durante el trimestre; **P3**, cuando se pueda. No sustituyen a las tareas del plan (M1–M4, U1–U4, A1); donde se cruzan, se indica.

### 6.1 Especialista UX/UI

**UX-1 · P1 · Portada sin afirmar cultivo y con el aviso**
- **Goal:** que la portada diga qué se ofrece y desde dónde sin afirmar un cultivo con producto, y que lleve el CTA de la marca.
- **Scope:** `index.html` (línea 45 y bloque de enlaces). Texto aprobado (S-1): «Shiitake, melena de león y eryngii, desde Tenjo, Cundinamarca.» Mantener «Estamos preparando la primera cosecha.» con el enlace «Recibir aviso de la primera cosecha →» a `/shiitake#producto`, y añadir un enlace «Leer el cuaderno →» a `/cuaderno`. Flechas: → para internos, ↗ solo para externos. Actualizar `check_public_pilot.cjs` (caso `cta-estaticos-piloto`) si cambian los textos fijos.
- **Owner:** especialista UX (integración); el texto es del director.
- **Acceptance checks:** desaparecen «cultivadas» y «sagrada» de `index.html` (`grep`); el enlace de aviso y el del cuaderno aparecen en la portada a 320, 390, 768 y 1440 px; verificación §6 del plan en verde, también sobre la exportación.
- **Requires human approval:** no para el texto (aprobado, S-1). La navegación principal se cambia según N-1 (aprobada el 3 dic).

**UX-2 · P1 · Llegar a `/restaurantes` y consultar desde allí**
- **Goal:** que quien cocina para un servicio encuentre su página y prepare un aviso con los cinco datos.
- **Scope:** enlace a `/restaurantes` desde la portada y desde `/setas`, fuera de la navegación principal. En `restaurantes.html`, CTA «Preparar aviso para un servicio» hacia `/shiitake?purpose=restaurante#producto` y la pauta de cinco datos de la guía §2. El texto completo de la página llega con D3 (Fase 2); aquí solo el acceso y el CTA.
- **Owner:** especialista UX.
- **Acceptance checks:** al menos una página indexable enlaza a `/restaurantes`; el CTA abre `/shiitake` con «Para un servicio» marcado; no aparecen mínimos, frecuencias, muestras ni tiempos de respuesta; `check_public_website.cjs` y `check_public_pilot.cjs` en verde.
- **Requires human approval:** no para el enlace y el CTA, que siguen la guía §2. `/restaurantes` se enlaza desde portada y `/setas`, no en la navegación (N-1, aprobada el 3 dic).

**UX-3 · P1 · Reconciliar el CTA de navegación con la documentación**
- **Goal:** que `docs/public-website.md` describa la web real.
- **Scope:** comprobar en `git log` si «Recibir aviso de la primera cosecha» se retiró de la navegación a propósito. Si fue así, corregir `docs/public-website.md`:30; si no, restaurarlo en la navegación. Corregir de paso el recuento de recetas de melena (línea 142: seis; `cocina.html`: siete).
- **Owner:** especialista UX.
- **Acceptance checks:** el texto del documento coincide con un `grep` sobre las páginas; el commit cita el commit de origen del cambio.
- **Requires human approval:** no.

**UX-4 · P1 · Crear `/cuaderno` como obra navegable**
- **Goal:** publicar el cuaderno completo en una página con índice y capítulos estables, que se pueda ampliar capítulo a capítulo sin rehacer la estructura.
- **Scope:** `cuaderno.html` con el texto de [`cuaderno-contenido-v1.md`](cuaderno-contenido-v1.md) y la forma de la [estructura](cuaderno-estructura-2027.md) §2: índice al principio; un ancla por capítulo (ids de la estructura §3); cabecera de capítulo con número, título, estado del capítulo («Abierto» / «En espera») y «revisado el»; hitos con fecha → hito → estado → pendiente → fuente; bloque «Por documentar cuando ocurra»; «Registro de cambios»; fuentes únicas al pie (`#fuente-n`). Alta en el servidor local, el exportador, el sitemap y los `check_*` que listan páginas. En `especies/shiitake.html#registro`, dejar el registro de lote vacío y añadir «Leer el cuaderno del cultivo →» a `/cuaderno#punto-de-partida`. Enlazar el cuaderno desde la portada (UX-1), `/cultivo` (UX-6) y las tres fichas (a su capítulo de cocina).
- **Owner:** especialista UX; componente visual del diseñador (MD-1).
- **Acceptance checks:** los 14 capítulos y sus anclas existen; el estado de cada dato se lee como palabra, no solo como color; sin JavaScript todo el texto se lee; se ve a 320 y 1440 px; ninguna fuente aparece dos veces con números distintos; `grep` sin «premium», «gourmet», tuteo ni «cosechad»; verificación §6 en verde, también sobre la exportación.
- **Requires human approval:** no para crear la página (S-2 aprobada). N-1, N-2 y N-3 aprobadas el 3 dic: «Cuaderno» entra en la navegación.

**UX-5 · P2 · Activar Cloudflare Web Analytics**
- **Goal:** contar las visitas de §5.
- **Scope:** comprobar si el proyecto de Pages lo activa desde el panel (lo hace Sebastián) o si necesita el fragmento del *beacon* en las páginas. Si hace falta fragmento, añadirlo en todas las páginas públicas, incluida `/cuaderno`, y ajustar `_headers` (CSP) si lo bloquea. Sin eventos personalizados: quedan pendientes (§5).
- **Owner:** especialista UX; activación en el panel, Sebastián.
- **Acceptance checks:** nota en `docs/public-website.md` con dónde se activa y qué mide; si hay fragmento, aparece una sola vez por página y la CSP no lo bloquea (comprobado con Playwright en local); verificación §6 en verde.
- **Requires human approval:** sí, la activación en el panel de Cloudflare (S-4).

**UX-6 · P2 · Poner `/cultivo` al día**
- **Goal:** que la página de origen refleje el estado del 1 dic 2026 sin afirmar nada que no esté registrado.
- **Scope:** `cultivo.html`: fecha de revisión; «medimos» pasa a «está previsto medir» mientras la tabla de lecturas de `CURRENT_OPERATIONS.md` siga vacía; una línea sobre el piloto aprobado (DEC-033) con estado «por confirmar»; enlace «Ver el estado de cada etapa en el cuaderno →» a `/cuaderno`. El texto lo entrega el director en la rama de UX.
- **Owner:** especialista UX; texto del director.
- **Acceptance checks:** cada afirmación nueva lleva `<sup>[n]</sup>` y la nota sin renumerar las existentes; sin cifras de capacidad ni de producción; verificación §6 en verde.
- **Requires human approval:** no: S-3 autoriza publicar el estado del esterilizador y del piloto.

**UX-7 · P3 · Lugar para «Del mundo micelar» en piezas**
- **Goal:** publicar piezas nuevas en `mundo-micelar.html` sin reescribir la página.
- **Scope:** un bloque «Piezas» antes de «Seguir leyendo», con fecha, titular, texto breve, imagen rotulada y fuentes añadidas al final de la lista (`fuente-9` en adelante). Sin cadencia fija: cada pieza se publica cuando ella y su imagen están listas (N-5). Las seis piezas preparadas están en el [calendario sustituido](calendario-editorial-2027-q1.md) §4.
- **Owner:** especialista UX.
- **Acceptance checks:** dos piezas de prueba se ven a 320 y 1440 px; las fuentes 1–8 conservan su número; verificación §6 en verde.
- **Requires human approval:** no.

### 6.2 Diseñador de marca

**MD-1 · P1 · Componentes del cuaderno**
- **Goal:** dos formas reconocibles: la cabecera de capítulo (número, título, estado del capítulo, «revisado el») y el hito (fecha → hito → estado → pendiente → fuente).
- **Scope:** especificación en la guía §6 («Registro») y en el manual `08_brand/ds-2026/brand-kit/`: tokens DS-2026, IBM Plex Mono para fecha y estado, filete fino, sin sellos ni iconos de estado que sustituyan la palabra. El bloque «Por documentar cuando ocurra» debe verse como parte del capítulo, no como error ni como «próximamente».
- **Owner:** diseñador de marca (Opus para la decisión; Sonnet para las variantes).
- **Acceptance checks:** se lee sin color (prueba en escala de grises); contraste AA; revisión con `brand-studio:brand-review` en el formato de la [revisión del 29 nov](brand-review-2026-11-29.md).
- **Requires human approval:** no para la especificación; sí para usarla fuera de la web (redes, S-6).

**MD-2 · P1 · Imágenes de la v1 del cuaderno**
- **Goal:** que cada capítulo lleve la imagen asignada en la [estructura](cuaderno-estructura-2027.md) §6, con su pie.
- **Scope:** solo imágenes ya publicadas: `registro-lote-gouache` para la apertura; láminas de especie; gouaches de `/cultivo` y grabados de `/mundo-micelar` para los capítulos de cultivo; `arepa-shiitake` y `sopa-shiitake` para cocina. Revisar que cada pie se mantiene («Ilustración del equipo, no fotografía de la finca»; «Ilustración interpretativa»). No se usan las láminas de `outputs/imagenes-alpha/`.
- **Owner:** diseñador de marca (Sonnet).
- **Acceptance checks:** tabla imagen → capítulo → pie; ninguna imagen sugiere cosecha propia; registro en `docs/public-species-illustrations.md` del nuevo uso.
- **Requires human approval:** no.

**MD-3 · P1 · Aprobar las gouaches que usa el cuaderno**
- **Goal:** que cada gouache del cuaderno tenga una aprobación de marca registrada.
- **Scope:** para la v1, `posta-melena-gouache.webp` y `medallones-limon-eryngii-gouache.webp` (capítulos 12 y 13). El resto de gouaches culinarias publicadas (`ajiaco-shiitake`, `atollado-shiitake`, `encocado-shiitake`, `laminas-melena`, `envuelto-melena`, `laminas-chorreadas-eryngii`, `tsukudani-kombu`) solo si un capítulo las pide más adelante. La guía §6 solo aprueba arepa, sopa y patacones; la [revisión del 29 nov](brand-review-2026-11-29.md) deja el resto sin probar.
- **Owner:** diseñador de marca (Opus).
- **Acceptance checks:** tabla «cumple / no cumple» por gouache, con la reparación mínima; si no cumple, el capítulo usa solo la lámina.
- **Requires human approval:** sí. Sebastián acepta la lista (S-5).

**MD-4 · P2 · Guía mínima de fotografía de proceso**
- **Goal:** poder publicar fotografía propia como evidencia fechada cuando haya proceso que mostrar.
- **Scope:** una página en la guía (§6): qué se fotografía (equipos, sustrato, bolsas, nunca una cosecha simulada), fecha y contexto en el pie, sin personas sin consentimiento, sin retoque que cambie el estado, sin el interior de la casa de Bogotá. Pendiente desde la voz v2.4 §8.
- **Owner:** diseñador de marca.
- **Acceptance checks:** la guía responde quién fotografía, qué se publica y cómo se rotula; un ejemplo de pie para cada estado.
- **Requires human approval:** sí. Sebastián decide si se fotografía el proceso (S-6).

**MD-5 · P3 · Piezas de «Del mundo micelar»**
- **Goal:** una imagen por pieza, con la familia de imagen correcta (M2).
- **Scope:** las seis piezas preparadas, sin calendario. Cuando la fuente no da una reproducción reutilizable (MK&G para Gekkō), usar una ilustración propia o una de IA rotulada como tal, nunca una copia.
- **Owner:** diseñador de marca (Sonnet).
- **Acceptance checks:** registro de origen y licencia en `docs/public-species-illustrations.md`; pie con la familia de imagen; nada de stock ni de imágenes de terceros sin licencia.
- **Requires human approval:** no, salvo licencias con coste.

**MD-6 · P2 · Dos gouaches nuevas para el cuaderno**
- **Goal:** imagen propia para los capítulos 5 («Incubar») y 9 («El laboratorio»), que hoy no tienen una adecuada.
- **Scope:** dos gouaches en la serie de equipos de `/cultivo` (`assets/illustrations/cultivo/`): una incubadora con bolsas de sustrato y un termohigrómetro; una mesa de trabajo limpio con cabina. Sin la casa, la terraza ni planos. Pie: «Ilustración del equipo, no fotografía de la finca».
- **Owner:** diseñador de marca (Sonnet para producir; Opus para aprobar).
- **Acceptance checks:** misma familia y encuadre que las siete gouaches de `/cultivo`; registro de origen en `docs/public-species-illustrations.md`; si es de IA, lo dice el pie.
- **Requires human approval:** no.

## 7. Decisiones de Sebastián

### 7.1 Tomadas el 2 de diciembre de 2026

| ID | Pregunta | Decisión | Efecto |
|---|---|---|---|
| S-1 | Texto de la portada y si `/restaurantes` entra en la navegación principal | **Aprobado el texto** «Shiitake, melena de león y eryngii, desde Tenjo, Cundinamarca.» La navegación con `/restaurantes` **queda abierta** | UX-1 sin aprobación pendiente; UX-2 enlaza `/restaurantes` fuera de la navegación; la navegación pasa a N-1 |
| S-2 | Dónde vive el cuaderno | **Aprobada una página nueva `/cuaderno`** | UX-4 crea la página; `#registro` queda para los lotes de Setas OS |
| S-3 | Qué estado interno se publica | **Se puede publicar el estado del proyecto** (esterilizador, receta del piloto, cepa sin identificar, laboratorio, fallos), siempre con su estado. **Fuera:** precios, márgenes y proveedores por nombre | Capítulos 2–4, 9 y 10 del cuaderno con cifras de proceso; UX-6 sin aprobación pendiente |
| S-4 | Herramienta de medición | **Investigación aparte, no del director.** Aclaración del 3 dic: **Cloudflare Web Analytics**, visitas por página y origen, sin eventos | §5 con métricas de visitas; eventos pendientes; UX-5 reescrito |
| S-7 | Cadencia | **Por hitos, no semanal** | Calendario sustituido por la [estructura del cuaderno](cuaderno-estructura-2027.md) §4–§5 |
| Nuevo | Forma del cuaderno | **«No dependamos tanto de entradas de cuaderno, armemos mejor un cuaderno completo»:** obra navegable con capítulos estables que se completa con los hitos | 14 capítulos por etapa del cultivo y por especie; textos v1 en [`cuaderno-contenido-v1.md`](cuaderno-contenido-v1.md) |
| S-8 | Disposición a publicar fallos del piloto | **Resuelta por S-3:** los fallos se publican con su estado | Capítulo 10, con causa, acción y prevención (voz §4) |

### 7.2 Abiertas

| ID | Decisión | Propuesta del director |
|---|---|---|
| S-5 | Aprobación de las gouaches fuera de arepa, sopa y patacones | Revisar con MD-3 solo `posta-melena` y `medallones-limon-eryngii` antes de publicar la v1 |
El detalle de N-1 a N-5 está en la [estructura del cuaderno](cuaderno-estructura-2027.md) §7.

### 7.3 Tomadas el 3 de diciembre de 2026

Sebastián aprobó N-1 a N-5 tal como los propuso el director:

| ID | Decisión | Aprobado | Efecto |
|---|---|---|---|
| N-1 | Navegación principal | «Cuaderno» como quinto elemento; `/restaurantes` enlazada desde portada y `/setas` | UX-2 y UX-4 sin aprobación pendiente |
| N-2 | Marcas de equipo | No se nombra a quien vende insumos; modelos de equipo solo en el cuerpo del texto | La v1 puede incluir modelos en el cuerpo |
| N-3 | Fuentes internas | Citar identificador y fecha, sin enlace | Como `cultivo.html` |
| N-4 | Revisión de vigencia | Cada 90 días; la primera el 2 mar 2027 | — |
| N-5 | «Del mundo micelar» | Publicar cuando estén listas, sin cadencia | UX-7 |
| S-6 | Documentar el proceso y redes | **Sin fotografía.** El proceso se documenta con (1) gráficas de los registros (sensores, línea de tiempo de hitos, y pesos cuando haya cosecha), cada dato con su estado, y (2) láminas de proceso a tinta en el estilo del cuaderno, una por capítulo; si son generadas con IA, el pie dice «ilustración del proceso», nunca que muestran el cultivo propio. **Redes, después de publicar la v1** | Diseñador: estilo de gráficas y láminas de proceso; UX: gráficas desde los registros |
| UX-1 | Aviso de primera cosecha en la portada | **Se mantiene** el enlace «Recibir aviso de la primera cosecha →» en la portada; sustituye la regla del 5 nov (#485) que lo excluía | — |
