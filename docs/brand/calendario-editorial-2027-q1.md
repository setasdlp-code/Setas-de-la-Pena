# Calendario editorial · 1.er trimestre de 2027

> **Sustituido el 2 de diciembre de 2026.** Este calendario semanal no se ejecuta. Sebastián decidió que la cadencia es por hitos, no semanal (S-7), y que el cuaderno es una obra completa y navegable con capítulos estables, no una serie de entradas. Lo sustituye [`cuaderno-estructura-2027.md`](cuaderno-estructura-2027.md) (estructura, fuentes, reglas de actualización e imágenes por capítulo), con el texto de la primera versión en [`cuaderno-contenido-v1.md`](cuaderno-contenido-v1.md). Los hitos, fuentes y cuidados de redacción de abajo se reutilizan en esos documentos; las fechas semanales y la regla de sustitución quedan sin efecto. Se conserva como registro de la propuesta.

2 de diciembre de 2026 · Director creativo (Claude) · Tarea D2 del [plan de tres agentes](../superpowers/plans/2026-12-02-web-equipo-tres-agentes.md) · Ejecuta el [brief D1](brief-web-2027-q1.md) · **Estado: sustituido** (ver nota arriba).

**Resumen.** Son doce semanas, del lunes 4 de enero al domingo 28 de marzo de 2027. Cada semana se publica una entrada del cuaderno que une un hito del cultivo con una idea de cocina, y cada dos semanas, una pieza de «Del mundo micelar» (seis en total). Los hitos salen solo de `knowledge_base/CURRENT_OPERATIONS.md`, `LESSONS_LEARNED.md` y `DECISIONS.md`, con su estado al 1 de diciembre de 2026. Ninguna entrada da fecha de inoculación, de colonización ni de cosecha, porque ningún documento las fija.

## 1. Reglas del calendario

1. **Ningún hito se inventa.** Cada hito cita su documento de la KB. Hoy hay 0 lotes, sin spawn de shiitake recibido ni inoculación (`CURRENT_OPERATIONS.md`, «Fase actual», 1 dic 2026).
2. **Estado en palabra:** medido, observado, estimado o por confirmar. Una decisión aprobada sin ejecutar es «por confirmar» hasta que exista su registro. Lo no medido se escribe «por medir».
3. **Comprobar antes de publicar.** El lunes de cada semana, releer `CURRENT_OPERATIONS.md` y `DECISIONS.md`. Si el estado cambió, la entrada se publica con el estado nuevo.
4. **Regla de sustitución.** Si ocurre un hito real con registro en la KB (recepción de spawn, ciclo del 1941X con su ficha de cierre, inoculación, contaminación), ocupa la semana siguiente y la entrada prevista se corre. Un fallo se cuenta con el registro de crisis de la voz §4: causa, acción, prevención (decisión S-8 del brief).
5. **Las recetas no están probadas.** Cada idea de cocina enlaza una receta ya publicada, con el rótulo «Receta en desarrollo; pendiente de prueba».
6. **Fuentes.** Una URL ya presente en el repo se indica con la página que la cita. Una fuente nueva se marca «verificada el 2 dic 2026 (WebFetch)». Si no se pudo verificar, se marca «por verificar» y no se publica hasta verificarla.
7. **Imágenes.** Solo las de licencia confirmada (plan §1.4). Las gouaches distintas de arepa, sopa y patacones dependen de MD-3. Las láminas de `outputs/imagenes-alpha/` dependen de M1. La fotografía propia depende de S-6 y de MD-4.
8. **Página receptora.** «Cuaderno» significa el lugar que decida S-2: `/cuaderno` o `especies/shiitake.html#registro` vía `pilot-log.js`. Lo implementa UX-4.
9. **Voz.** Titular de 3 a 6 palabras, sin cifras técnicas en el titular, sin tuteo, sin «premium», «gourmet» ni superlativos.

## 2. Vista general

| Sem. | Lunes | Especie | Hito (documento · estado) | Idea de cocina | Mundo micelar |
|---|---|---|---|---|---|
| 1 | 4 ene | Shiitake | Especie de arranque; 0 lotes (DEC-013 · CURRENT_OPERATIONS · por confirmar) | Arepa con maíz dorado y aguacate | — |
| 2 | 11 ene | Shiitake | Cepa sin identificar, a caracterizar en el piloto (DEC-019 · por confirmar) | Sopa de coco y jengibre | M-1 · 7.241 hongos registrados en Colombia |
| 3 | 18 ene | Shiitake | Receta del piloto aprobada: madera y salvado (DEC-033 · por confirmar) | Ajiaco con guascas | — |
| 4 | 25 ene | Shiitake | Autoclave: comisionamiento declarado, registros pendientes (CURRENT_OPERATIONS · por confirmar) | Cocción completa a unos 2.600 m; arroz atollado | M-2 · El shiitake en un grabado de 1872 |
| 5 | 1 feb | Melena de león | El display del humidificador marcaba 30–35 % de más (L-001 · medido) | Melena prensada: sacar el agua antes de dorar | — |
| 6 | 8 feb | Eryngii | Incubadora sin sondas de núcleo (DEC-023 · por confirmar) | Medallones dorados por tandas | M-3 · Descomponer madera o vivir junto a raíces |
| 7 | 15 feb | Shiitake | Spawn: cuestionario a tres productores nacionales (DEC-021 · por confirmar) | Encocado de shiitake, coco y cúrcuma | — |
| 8 | 22 feb | Shiitake | Criterio de cosecha aún sin fijar (CURRENT_OPERATIONS · por confirmar) | Sombrero en láminas, pie al caldo; patacones | M-4 · Los nombres que cambiaron |
| 9 | 1 mar | Shiitake | Primero fresco entero; seco solo con condiciones (DEC-022 · por confirmar) | Shiitake con kombu y mirin | — |
| 10 | 8 mar | Eryngii | Cada lote tendrá su registro (DEC-030 · por confirmar) | Eryngii a la plancha; guardar y leer la etiqueta | M-5 · El secado y el umami |
| 11 | 15 mar | Melena de león | Laboratorio limpio en la terraza de Bogotá (DEC-014 · por confirmar) | Láminas asadas con ají de aguacate | — |
| 12 | 22 mar | Melena de león | Melena en el cuaderno, sin cultivo previsto (DEC-013, enmienda · por confirmar) | Envuelto con pipián de maní | M-6 · Preparar, colonizar, fructificar |

## 3. Entradas del cuaderno

Nota de encargos: **MD-** son encargos al diseñador y **UX-** al especialista en UX, definidos en el brief §6. «Imagen existente» significa que el archivo ya está en el repo.

### Semana 1 · 4 ene · Shiitake · «Empieza por el shiitake»

- **Hito:** el shiitake es la especie de arranque (DEC-013, 14 jul 2026). Hoy no hay lotes activos ni spawn de shiitake recibido (`CURRENT_OPERATIONS.md`, 1 dic 2026). **Estado:** por confirmar: declaración del propietario; se relee el 4 ene.
- **Idea de cocina:** el sombrero en láminas sobre una arepa con maíz dorado y aguacate. Para un servicio: rendimiento por kg «por medir».
- **Fuentes:** `recetas.html#receta-arepa` (receta en desarrollo); Smallhold, [Our Mushrooms](https://smallhold.com/pages/our-mushrooms), perfil de referencia (citada en `especies/shiitake.html` [2]).
- **Imagen (MD-2):** pareja editorial con la lámina de shiitake y la gouache existente `arepa-shiitake-gouache.webp` (aprobada, guía §6).
- **Página (UX-4):** cuaderno, primera entrada; enlace a `especies/shiitake.html#cocina`.

### Semana 2 · 11 ene · Shiitake · «Una cepa por conocer»

- **Hito:** el lote 1 usará spawn de Fungiilab con cepa no identificada; el piloto medirá días hasta la colonización, inicio del pardeamiento y respuesta a la inducción (DEC-019, 25 oct 2026). **Estado:** por confirmar; clase térmica «desconocida».
- **Idea de cocina:** el shiitake en piezas para caldo, como la sopa de coco y jengibre. Una idea de cocina no depende de la cepa; el calibre de las piezas, sí, y queda por medir.
- **Fuentes:** `recetas.html#receta-sopa`; Alabama Cooperative Extension, [Shiitake Mushroom Gardening](https://www.aces.edu/blog/topics/fruits-vegetables-urban/shiitake-mushroom-gardening/), sobre la variación entre cepas (citada en `cultivo.html` [3]).
- **Imagen:** gouache existente `sopa-shiitake-gouache.webp` (aprobada). Sin imagen nueva.
- **Página (UX-4):** cuaderno; enlace a `cultivo.html` («Seleccionar la cepa»).

### Semana 3 · 18 ene · Shiitake · «Madera para el micelio»

- **Hito:** el piloto aprobado es de 30 bloques de 2,0 kg, con pellets de madera dura y salvado de trigo (DEC-033, 1 dic 2026). **Estado:** por confirmar: aprobado, sin preparar. En el cuerpo, sin cifras de humedad ni de dosis de spawn, salvo que S-3 lo autorice.
- **Idea de cocina:** el shiitake se alimenta de madera, y en Bogotá se cocina con papa: ajiaco con shiitake, tres papas y guascas.
- **Fuentes:** `recetas.html#receta-ajiaco`; Cornell Small Farms, [Shiitake Mushroom Basics](https://smallfarms.cornell.edu/resources/methods-of-commercial-mushroom-cultivation-in-the-northeastern-united-states/1-shiitake-mushroom-basics/) (citada en `especies/shiitake.html` [1]).
- **Imagen (MD-3):** gouache existente `ajiaco-shiitake-gouache.webp`, pendiente de aprobación de marca. Si no pasa MD-3, se usa la lámina de shiitake sola.
- **Página (UX-4):** cuaderno; enlace a la tarjeta «Se alimenta de madera» de la ficha de shiitake.

### Semana 4 · 25 ene · Shiitake · «Cocinar a unos 2.600 m»

- **Hito:** el propietario declaró completo el comisionamiento del autoclave All American 1941X el 1 dic 2026; los registros de G1–G5 aún no están en el repositorio. A esta altitud, 15 psi no garantiza 121 °C (`CURRENT_OPERATIONS.md`, «Microlote shiitake», actualización del 1 dic). **Estado:** por confirmar.
- **Idea de cocina:** a unos 2.600 m el agua hierve por debajo de 100 °C, así que guisos y caldos tardan más. El arroz atollado (75–105 min) da tiempo. El shiitake se cocina por completo.
- **Fuentes:** NMSU, [High-Altitude Cooking, guía E-215](https://pubs.nmsu.edu/_e/E215/) (revisada en 2015): «each 500-ft increase in altitude causes a drop of about 1°F in the boiling point of water». **Fuente nueva, verificada el 2 dic 2026 (WebFetch).** El cálculo para unos 2.600 m, alrededor de 91 °C, es nuestro y se rotula «estimado». ANSES, [Cocinar completamente el shiitake](https://www.anses.fr/fr/system/files?file=PRES2021CPA03.pdf) (citada en `especies/shiitake.html` [3]); `recetas.html#receta-atollado`.
- **Imagen (MD-3):** gouache existente `atollado-shiitake-gouache.webp`, pendiente de MD-3. Opcional: ilustración del 1941X de la serie de equipos de `cultivo.html` («Ilustraciones del equipo, no fotografías de la finca»).
- **Página (UX-4):** cuaderno; nueva nota `<sup>` en `especies/shiitake.html` solo si se añade la frase de altitud a la ficha (aparte; lo decide UX con el director).

### Semana 5 · 1 feb · Melena de león · «No creerle al humidificador»

- **Hito:** en banco de pruebas, el sensor integrado del humidificador VIVOSUN H05 marcaba entre 30 y 35 % más de humedad relativa que el Inkbird en la misma posición: 90 % frente a 55–60 %. Se descartó (L-001, jun 2026; DEC-003). **Estado:** medido, por comparación con un segundo instrumento. Es el único hito medido del trimestre.
- **Idea de cocina:** la melena retiene agua. Prensarla antes de dorarla y limpiarla justo antes de cocinar, sin remojo. Melena prensada con salsa oscura.
- **Fuentes:** `LESSONS_LEARNED.md` L-001; `recetas-melena.html#melena-posta`; Mushroom Council, [Preparación y conservación](https://www.mushroomcouncil.org/all-about-mushrooms/tips-tricks/) (citada en `especies/melena-de-leon.html` [4]).
- **Imagen (MD-3):** gouache existente `posta-melena-gouache.webp`, pendiente de MD-3. Para el hito, sin imagen o con fotografía del Inkbird junto al H05 si S-6 la autoriza (MD-4).
- **Página (UX-4):** cuaderno; enlace a la sección «Prensada y dorada» de `especies/melena-de-leon.html`. No lleva aviso de cosecha propio de melena más allá del que ya tiene la ficha.

### Semana 6 · 8 feb · Eryngii · «Medir el aire, no el bloque»

- **Hito:** la incubadora piloto se instrumenta sin sondas de núcleo. Se mide el aire de forma continua y las superficies de cada bolsa con termómetro infrarrojo en cada visita, como lectura comparativa (DEC-023, 12 nov 2026). **Estado:** por confirmar: decisión aprobada; sensores sin conectar ni probar (`CURRENT_OPERATIONS.md`, hardware).
- **Idea de cocina:** en la sartén también importa dónde se mide el calor. Dorar los medallones de eryngii por tandas, sin llenar la sartén.
- **Fuentes:** `recetas-eryngii.html#eryngii-medallones`; USDA AMS / Mushroom Council, [Saltear setas (2020)](https://content.govdelivery.com/attachments/USDAAMS/2020/10/13/file_attachments/1569393/vegu-recipe-october-15-simple-sauteed-mushrooms.pdf) (citada en `especies/eryngii.html`).
- **Imagen (MD-3):** gouache existente `medallones-limon-eryngii-gouache.webp`, pendiente de MD-3.
- **Página (UX-4):** cuaderno; enlace a `tecnicas.html` («Dorar por tandas»). El eryngii no tiene cultivo previsto: la entrada lo dice y no lleva aviso.

### Semana 7 · 15 feb · Shiitake · «Preguntar antes de comprar»

- **Hito:** tres productores nacionales reciben un cuestionario (Q-01 a Q-06) antes de cualquier compra de spawn. Solo pasan a ensayo con respuesta escrita: spawn en grano estéril, código de cepa con lote y fecha, reposición por contaminación (DEC-021, 3 nov 2026). Spawn de shiitake aún no recibido (`CURRENT_OPERATIONS.md`, 1 dic). **Estado:** por confirmar. Los productores no se nombran en la web (S-3).
- **Idea de cocina:** el origen de un ingrediente se pregunta. El encocado de shiitake, coco y cúrcuma parte de un encocado documentado.
- **Fuentes:** `recetas.html#receta-encocado`; My Colombian Recipes, [Encocado de pescado y camarón](https://www.mycolombianrecipes.com/encocado-de-pescado-y-camaron-fish-and-shrimp-in-coconut-sauce/) (citada en `recetas.html`).
- **Imagen (MD-3):** gouache existente `encocado-shiitake-gouache.webp`, pendiente de MD-3.
- **Página (UX-4):** cuaderno.

### Semana 8 · 22 feb · Shiitake · «Cuándo se cosecha»

- **Hito:** el criterio de cosecha del lote 1 está «pendiente»: se define el estándar comercial y de calidad antes de la primera fructificación (`CURRENT_OPERATIONS.md`, «Especificación ambiental del lote 1»). **Estado:** por confirmar. No se da fecha.
- **Idea de cocina:** según Cornell, la apertura del sombrero indica la madurez; el tamaño, por sí solo, no. En cocina, el sombrero va en láminas y el pie, más fibroso, al caldo. Patacones al horno con shiitake.
- **Fuentes:** Cornell Small Farms, [Harvesting Shiitake](https://smallfarms.cornell.edu/resources/methods-of-commercial-mushroom-cultivation-in-the-northeastern-united-states/6-harvesting-shiitake/) (citada en `cultivo.html` [6]); `recetas.html#receta-patacones`.
- **Imagen:** gouache existente `patacones-shiitake-gouache.webp` (aprobada).
- **Página (UX-4):** cuaderno; enlace a `cultivo.html` («Elegir el momento de cosecha»).

### Semana 9 · 1 mar · Shiitake · «Fresco entero, primero»

- **Hito:** el producto del piloto será shiitake fresco entero, con el corte del pie como única intervención. El deshidratado entero queda condicionado a tres ciclos medidos, un comprador, un margen propio y la ruta sanitaria (DEC-022, 4 nov 2026). **Estado:** por confirmar; no hay producto. Esta semana coincide con la fecha límite de revisión del parámetro piloto de DEC-033 (2027-03-01): releer `DECISIONS.md` antes de publicar.
- **Idea de cocina:** el shiitake seco tiene su historia en el dashi japonés. En casa: shiitake con kombu y mirin, a partir de shiitake fresco.
- **Fuentes:** `recetas-encurtidos.html#soya-kombu`; MAFF, [The Washoku Way](https://www.maff.go.jp/j/shokusan/gaisyoku/pamphlet/pdf/washoku_english.pdf), p. 39 (citada en `especies/shiitake.html` [12]).
- **Imagen (MD-3):** gouache existente `tsukudani-kombu-gouache.webp`, pendiente de MD-3.
- **Página (UX-4):** cuaderno; enlace a `recetas-encurtidos.html`.
- **Cuidado de redacción:** no escribir «venderemos», «nuestro shiitake seco» ni nada que sugiera una línea de producto.

### Semana 10 · 8 mar · Eryngii · «Un registro por lote»

- **Hito:** el código de lote quedó fijado (DEC-030). No hay ningún lote registrado. **Estado:** por confirmar. El código no se muestra como texto en la web; la voz §3 lo reserva para el QR.
- **Idea de cocina:** guardar y limpiar. Refrigerar a 4 °C o menos, guardar sin lavar y seguir la etiqueta: la refrigeración no fija por sí sola la vida útil de un lote. Eryngii a la plancha con papas chorreadas.
- **Fuentes:** FDA, [Refrigeración de alimentos](https://www.fda.gov/food/buy-store-serve-safe-food/refrigerator-thermometers-cold-facts-about-food-safety) (citada en las tres fichas); [Revisión de conservación poscosecha de *Pleurotus eryngii* (2023)](https://pmc.ncbi.nlm.nih.gov/articles/PMC10000407/) (citada en `especies/eryngii.html`); `recetas-eryngii.html#eryngii-laminas`.
- **Imagen (MD-3):** gouache existente `laminas-chorreadas-eryngii-gouache.webp`, pendiente de MD-3.
- **Página (UX-4):** cuaderno; enlace a la franja «Guardar y limpiar» de `especies/eryngii.html`.

### Semana 11 · 15 mar · Melena de león · «Un laboratorio en la terraza»

- **Hito:** el laboratorio limpio de Bogotá irá en un recinto cerrado sobre la terraza; el pasillo queda como transición sanitaria. Las dimensiones son provisionales hasta el levantamiento (DEC-014, 24 jul 2026). **Estado:** por confirmar: diseño, sin construir. Requiere S-3, porque menciona la casa de Bogotá.
- **Idea de cocina:** la higiene en cocina también es separar: lavar bajo agua corriente justo antes de cocinar y secar. Láminas de melena asadas con papas y ají de aguacate.
- **Fuentes:** FDA, [Preparación segura de productos frescos](https://www.fda.gov/food/buy-store-serve-safe-food/selecting-and-serving-produce-safely) (citada en `especies/shiitake.html` [4]); `recetas-melena.html#melena-laminas`.
- **Imagen (MD-3):** gouache existente `laminas-melena-gouache.webp`, pendiente de MD-3. Sin plano de la casa.
- **Página (UX-4):** cuaderno.

### Semana 12 · 22 mar · Melena de león · «En el cuaderno, todavía»

- **Hito:** la melena va al frente de la presentación junto al shiitake, pero no hay cepa identificada, sustrato validado, ciclo ni fecha de producción. Cuándo se cultiva lo fija una decisión aparte (DEC-013, enmienda del 8 nov 2026). **Estado:** por confirmar. Es el cierre del trimestre: resumir qué hitos cambiaron de estado en las doce semanas, según la KB de ese día.
- **Idea de cocina:** envuelto de melena con pipián de maní, la receta más larga del recetario.
- **Fuentes:** `recetas-melena.html#melena-envuelto`; Kew, [Lion's mane mushroom](https://www.kew.org/read-and-watch/lions-mane-fungus) (citada en `especies/melena-de-leon.html` [1]).
- **Imagen (MD-3):** gouache existente `envuelto-melena-gouache.webp`, pendiente de MD-3.
- **Página (UX-4):** cuaderno; aviso de la ficha de melena sin fecha ni disponibilidad.

## 4. «Del mundo micelar»: seis entregas

Van en el bloque «Entregas» de `mundo-micelar.html` (UX-7). Las imágenes nuevas son encargo MD-5. Sin afirmaciones de salud: si un tema toca salud, se aplica el marco de «Leer también los límites» de la misma página.

| # | Semana | Titular de trabajo | Idea | Fuente | Imagen (MD-5) |
|---|---|---|---|---|---|
| M-1 | 2 · 11 ene | Siete mil hongos en Colombia | El catálogo de Kew y el Instituto Humboldt registra 7.241 especies de hongos en Colombia, de ellas 2.670 liquenizadas: cerca del 5 % de las conocidas en el mundo. La seta que se cocina es una mínima parte de ese mundo | Castaño-Zapata (2022), reseña del [*Catálogo de los hongos de Colombia*](https://doi.org/10.18257/raccefyn.1842), Rev. Acad. Colomb. Cienc. 46(181): 1050–1053. **Fuente nueva, verificada el 2 dic 2026 (WebFetch y texto del PDF).** Las cifras de prensa (7.273, 382 o 411 especies útiles) **no** se usan | Pieza tipográfica con la cifra y su fuente, sin fotografía de stock |
| M-2 | 4 · 25 ene | El shiitake en un grabado de 1872 | La xilografía *Shiitake: Eine Übersicht*, de Mizoguchi Gekkō, con setas, troncos y hojas | MK&G Hamburgo, [ficha del objeto](https://www.mkg-hamburg.de/sammlung/objekt/shiitake-eine-ubersicht/IE1899.76/mkg-e00136966) (citada en `especies/shiitake.html` [9]). La ficha no ofrece una reproducción reutilizable | Ilustración propia o de IA rotulada «inspirada en», nunca una copia |
| M-3 | 6 · 8 feb | Madera o raíces | Unos hongos descomponen madera y otros viven asociados a raíces. El shiitake y la melena se alimentan de madera; el eryngii crece junto a raíces de plantas | Kew, [La dimensión del micelio](https://www.kew.org/read-and-watch/fungi-hidden-dimension) (citada en `mundo-micelar.html` [2]); Dai et al. (2019), [Genomas de *Pleurotus eryngii*](https://www.frontiersin.org/journals/microbiology/articles/10.3389/fmicb.2019.02024/full) (citada en `especies/eryngii.html`) | Grabado de dominio público o lámina propia; pendiente de M1 y M2 |
| M-4 | 8 · 22 feb | Los nombres que cambiaron | El shiitake se llamó *Agaricus edodes* y el eryngii, *Agaricus eryngii* (descrito en 1815). Hoy son *Lentinula edodes* y *Pleurotus eryngii* | Index Fungorum: [*Lentinula edodes*](https://www.indexfungorum.org/names/NamesRecord.asp?RecordID=316467) y [*Agaricus eryngii*](https://www.indexfungorum.org/names/NamesRecord.asp?RecordID=468015) (citadas en las fichas) | Composición tipográfica de nombres en Gaya itálica, solo para la web mientras la licencia siga en trámite |
| M-5 | 10 · 8 mar | El secado y el umami | El guanilato (5′-GMP) contribuye al umami junto con el glutamato, y el secado puede aumentar su concentración según el método | [Estudio sobre métodos de secado y sabor del shiitake (2020)](https://pmc.ncbi.nlm.nih.gov/articles/PMC7230619/) (citado en `especies/shiitake.html` [6]) | Ilustración culinaria de shiitake seco, rotulada; sin sugerir un producto seco de la marca (DEC-022) |
| M-6 | 12 · 22 mar | Preparar, colonizar, fructificar | Las tres etapas del cultivo en interior, como lectura del proceso y no como receta de cultivo | Cornell Small Farms, [Cultivo de hongos en interior](https://smallfarms.cornell.edu/resources/indoor-production/) (citada en `mundo-micelar.html` [3]) | Reutilizar «Del sustrato a la seta · Ilustración interpretativa» de la misma página; sin imagen nueva |

## 5. Encargos que genera el calendario

| Para | Encargo (brief §6) | Lo necesita la semana |
|---|---|---|
| Diseñador | MD-1 componente de entrada | 1 |
| Diseñador | MD-2 pareja editorial shiitake y arepa | 1 |
| Diseñador | MD-3 aprobación de nueve gouaches: ajiaco, atollado de shiitake, encocado de shiitake, posta de melena, medallones de eryngii, tsukudani de kombu, láminas chorreadas de eryngii, láminas de melena y envuelto de melena | 3 (la primera que la necesita) |
| Diseñador | MD-4 guía de fotografía, solo si S-6 es «sí» | 5 (opcional) |
| Diseñador | MD-5 imágenes de M-1 a M-5 | 2, 4, 6, 8 y 10 |
| UX | UX-4 lugar de las entradas | 1 |
| UX | UX-7 bloque «Entregas» en `mundo-micelar.html` | 2 |
| UX | Publicar cada entrada en su rama, con verificación §6 en verde (plan, fase 3) | Todas |

## 6. Antes de publicar cada entrada

- [ ] `CURRENT_OPERATIONS.md` y `DECISIONS.md` releídos ese lunes; estado actualizado.
- [ ] Cada dato lleva estado y fuente; las notas nuevas no renumeran las existentes.
- [ ] Ninguna frase sugiere cosecha, disponibilidad, clientes, precio ni cata propia.
- [ ] Titular de 3 a 6 palabras, sin cifra técnica; sin tuteo; sin «premium», «gourmet» ni superlativos.
- [ ] Imagen con licencia registrada en `docs/public-species-illustrations.md`; si es de IA, lo dice el pie.
- [ ] Revisión de marca (M4) y revisión independiente antes de pedir la fusión; Sebastián fusiona y despliega.
