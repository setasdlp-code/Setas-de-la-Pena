# Láminas de proceso · Encargos por capítulo del cuaderno

3 de diciembre de 2026 · Diseñador de marca (Claude) · Ejecuta la decisión S-6 de Sebastián ([brief](brief-web-2027-q1.md) §7.3) · Reglas de estilo: [guía de marca](../brand-guidelines.md) §9, «Láminas de proceso» · Capítulos: [`cuaderno-estructura-2027.md`](cuaderno-estructura-2027.md) §3 · **Estado: propuesto; generar, aprobar y publicar lo decide Sebastián.**

Una lámina por capítulo del cuaderno, a tinta, en la familia de la lámina de especie. Cada encargo dice qué debe mostrar, en qué documento de `knowledge_base/` se apoya, qué no puede aparecer, el pie y un prompt en inglés listo para un modelo de imagen. Ninguna lámina muestra el cultivo propio: todas son «ilustración del proceso».

## Cómo usar estos encargos

1. **Prompt completo = bloque de estilo + escena del capítulo.** Pegar primero el bloque de estilo (abajo), sin cambiarlo, y después la escena. Formato 3:2 horizontal (1536 × 1024).
2. **Revisar antes de guardar:** que no haya letras, números, marcas, firmas ni marcos; que el objeto coincida con lo descrito (p. ej., el esterilizador cierra con tuercas de mariposa, no con una tapa de olla); que no haya setas donde el encargo dice que no. Si aparece texto en una pantalla o un dial, se regenera; no se retoca a mano encima.
3. **Guardar** en `assets/illustrations/proceso/<archivo>.png` y su `.webp` (calidad 85, mismo tamaño), sin retocar el dibujo.
4. **Registrar** en [`public-species-illustrations.md`](../public-species-illustrations.md): fecha, modelo, prompt completo, capítulo, archivo y quién la aprobó. Sin ese registro no se publica.
5. **Pie y texto alternativo:** el pie es el de cada encargo; el texto alternativo describe lo que se ve («Dibujo a tinta de una bolsa de grano cubierto de micelio blanco…»).
6. **Integración en la web:** es encargo de UX. La lámina abre el capítulo, en su propia `figure`. No comparte tarjeta con una gouache ni con una gráfica de registros.

## Bloque de estilo (fijo, en inglés)

```text
Fine pen-and-ink illustration in the style of a scientific field notebook, drawn on plain warm white paper. A single dark brown ink only: crisp contour lines, cross-hatching and stippling for shading, optionally one very light wash of the same brown ink to separate volumes. No other colours. One subject, centred, shown complete and uncropped, with generous empty margins all around. Frontal or three-quarter view at worktable height. No background scene: no room, no walls, no windows, no landscape, no floor line beyond a faint cast shadow. Landscape format, 3:2.
Strictly no text of any kind: no letters, no numbers, no labels, no leader lines, no captions, no signature, no monogram, no stamp, no seal, no logo, no brand names, no readable dials or screens. No frame, no border, no aged, stained or textured paper, no vignette. No faces; if hands are needed, show only hands and forearms.
```

## Encargos

Prioridad: **A** = capítulos de cultivo (1–9), primero; **B** = opcional, decide Sebastián (10–14). Los archivos son propuestas de nombre.

### 1 · Punto de partida · `punto-de-partida-tinta` · A

**Debe mostrar:** un cuaderno de campo abierto con páginas en blanco, un lápiz y una lupa de mano, junto a una bolsa de polipropileno con parche de filtro, cerrada y llena de sustrato sin colonizar (sin micelio blanco). Es el comienzo: materiales y registro, nada crecido.

**Base:** `CURRENT_OPERATIONS.md`, «Fase actual» (preproducción, 0 lotes, por confirmar); `02_substrates/shiitake_pellets_microlote_receta_v1.md` (bolsas de PP con filtro).

**No mostrar:** setas, micelio, escritura en el cuaderno, etiquetas o números de lote en la bolsa, paisaje de Tenjo o de la Peña de Juaica.

**Pie:** Ilustración del proceso, generada con IA. Un cuaderno y una bolsa de sustrato sin inocular; no muestra un lote ni el cultivo de Setas de la Peña.

```text
[STYLE BLOCK]
Scene: an open field notebook with blank pages lying flat, a pencil and a small hand magnifying lens resting on it. Beside it stands one sealed, upright polypropylene grow bag with a small square filter patch near the top, filled with a coarse mixture of broken wood pellets and bran. The substrate is plain and uncolonised: no white mycelium, no mushrooms. The notebook pages are completely empty.
```

### 2 · La cepa y el inóculo · `cepa-inoculo-tinta` · A

**Debe mostrar:** una bolsa cerrada de inóculo en grano: granos de cereal envueltos por micelio blanco y algodonoso, con parche de filtro. A un lado, un detalle ampliado (en círculo, sin marco grueso) de tres o cuatro granos con hifas finas.

**Base:** DEC-019 (cepa no identificada; trazabilidad del inóculo); `03_spawn/grain_spawn.md` («granos sueltos, cubiertos de micelio blanco»); protocolo DOC-0123, compuerta 13 (bolsa sellada hasta inocular).

**No mostrar:** etiquetas, nombre de cepa o de proveedor, frascos de laboratorio con rótulo, placas de Petri con texto, setas.

**Pie:** Ilustración del proceso, generada con IA. Inóculo de micelio en grano; no es el inóculo recibido por Setas de la Peña ni identifica una cepa.

```text
[STYLE BLOCK]
Scene: one sealed clear polypropylene bag of grain spawn, standing upright, with a small square filter patch near the top. Inside, loose cereal grains are evenly coated and knitted together by white, cottony fungal mycelium. To the right, a circular magnified detail (drawn as a simple circle, no heavy frame) shows three or four individual grains wrapped in fine branching hyphae. No mushrooms. The bag has no label and no writing.
```

### 3 · El sustrato · `sustrato-tinta` · A

**Debe mostrar:** los ingredientes de la receta piloto antes de mezclar: un montón de pellets de madera, un montón de salvado de trigo, un cuenco pequeño de cal hidratada (polvo blanco), una balanza de cocina con plato y la pantalla vacía, y una bolsa de PP con filtro ya llena de la mezcla húmeda.

**Base:** DEC-033 y DOC-0127 (pellets de madera dura 80 %, salvado 20 %, cal 1 %, 60 % de humedad; pesaje y humedad gravimétrica; bolsas de PP con filtro).

**No mostrar:** sacos con marca, cantidades escritas, cifras en la balanza, aserrín de troncos (es otra receta), micelio.

**Pie:** Ilustración del proceso, generada con IA. Pellets de madera, salvado y cal antes de mezclar; no muestra un sustrato preparado por Setas de la Peña.

```text
[STYLE BLOCK]
Scene: a still life of substrate ingredients before mixing, arranged in a shallow arc. A small heap of cylindrical hardwood pellets, a small heap of flaky wheat bran, a little bowl of fine white powder (hydrated lime), and a simple kitchen scale with a flat weighing plate and a blank, unlit display. At the right, one upright polypropylene grow bag with a square filter patch, filled with the damp, darker mixed substrate. No mycelium, no mushrooms, no sacks, no packaging, no writing.
```

### 4 · Esterilizar a unos 2.600 m · `esterilizar-tinta` · A

**Debe mostrar:** un esterilizador a presión de aluminio fundido, cilíndrico y pesado, con tapa sujeta por tuercas de mariposa alrededor del borde, un manómetro de aguja redondo y una válvula en la tapa, apoyado sobre uno de los dos quemadores de una estufa industrial a gas. A un lado, dos bolsas con filtro cerradas, listas para cargar.

**Base:** DOC-0100 (esterilizador a presión no eléctrico de 39 L, manómetro de aguja; observado 14 jul 2026); `CURRENT_OPERATIONS.md` y `05_equipment/autoclaves.md` (estufa industrial a propano de dos quemadores); matriz G1–G5 de `operational_commissioning.md`.

**No mostrar:** números en el dial, la placa del fabricante legible, vapor espectacular, termómetros o indicadores biológicos inventados, cocina doméstica de fondo.

**Pie:** Ilustración del proceso, generada con IA. Un esterilizador a presión sobre una estufa de gas; no es el equipo de la finca ni muestra un ciclo validado.

```text
[STYLE BLOCK]
Scene: a heavy cylindrical cast-aluminium pressure sterilizer standing on one burner of a sturdy, plain two-burner industrial gas stove, drawn whole and simply. Its lid is held down by wing nuts evenly spaced around the rim, with a round dial pressure gauge with a needle and plain tick marks only (no numerals), and a small vent valve. Two sealed polypropylene grow bags with filter patches stand beside it, waiting to be loaded. A faint wisp of steam at the valve at most. No nameplate text, no kitchen, no other equipment.
```

### 5 · Incubar · `incubar-tinta` · A

**Debe mostrar:** dos o tres bolsas de sustrato en un estante de rejilla, con el micelio blanco avanzando de forma irregular desde arriba (colonización parcial). Una mano sostiene un termómetro infrarrojo de pistola apuntando a un pequeño parche cuadrado de cinta mate pegado en una bolsa. Cerca, un pequeño módulo de sensor de aire en un cable.

**Base:** DEC-023 y DOC-0123 (control por aire, sin sondas de núcleo; superficie medida con termómetro infrarrojo en cada visita sobre un parche de cinta mate; sensor de aire en la incubadora).

**No mostrar:** sondas clavadas en los bloques, pantallas con cifras, la caja de la incubadora con marca, setas, más bolsas de las que caben en un estante.

**Pie:** Ilustración del proceso, generada con IA. Bolsas en incubación y una lectura de superficie con termómetro infrarrojo; no son bloques de Setas de la Peña ni muestran una colonización registrada.

```text
[STYLE BLOCK]
Scene: two or three upright polypropylene grow bags with filter patches resting on a wire shelf. Inside each, white mycelium is spreading unevenly downward from the top through a darker wood-and-bran substrate, partly colonised. A gloved hand holds a pistol-grip infrared thermometer aimed at a small square patch of matte tape stuck on the side of one bag. A small bare circuit-board air sensor hangs from a thin cable at the edge of the shelf. The thermometer display is blank. No probes inserted into the bags, no mushrooms.
```

### 6 · Fructificar · `fructificar-tinta` · A

**Debe mostrar:** un bloque de shiitake ya sin bolsa, de superficie parda y rugosa (pardeado), sobre un estante de rejilla dentro de una carpa de cultivo abierta por delante; a un lado, la boquilla de un humidificador soltando niebla, y arriba un extractor en línea con conducto flexible.

**Base:** `CURRENT_OPERATIONS.md` (carpa de fructificación con humidificador principal y extracción); DEC-002 y DEC-025; capítulo 6 (condiciones aún sin fijar).

**No mostrar:** setas ni primordios, varios estantes llenos, marcas de la carpa o del humidificador, pantallas, una nave de cultivo.

**Pie:** Ilustración del proceso, generada con IA. Un bloque pardeado en una carpa con humedad y extracción; no muestra un bloque de Setas de la Peña ni condiciones fijadas.

```text
[STYLE BLOCK]
Scene: a single cylindrical shiitake substrate block, out of its bag, its surface brown, bumpy and leathery, resting on a wire shelf inside a fabric grow tent with the front zipper rolled open. To one side, the nozzle of a humidifier hose releases a soft plume of fine mist. Near the top of the tent, a compact inline extraction fan connected to a flexible ribbed duct. The block has no mushrooms and no pins. No logos, no screens, no other blocks.
```

### 7 · Cosechar y registrar · `cosechar-tinta` · A

**Debe mostrar:** una lámina didáctica de perfil: tres sombreros de shiitake en fila, de izquierda a derecha, con el borde muy enrollado hacia dentro, ligeramente abierto y casi plano. Explica que la apertura del sombrero, no el tamaño, indica la madurez. Mismo tamaño en los tres.

**Base:** capítulo 7 y fuente Cornell «Harvesting Shiitake» (apertura del sombrero); `CURRENT_OPERATIONS.md` (criterio de cosecha pendiente).

**No mostrar:** cuchillos, manos cosechando, cestas, cajas, balanzas con setas, bandejas, etiquetas o códigos. Ninguna escena de cosecha.

**Pie:** Ilustración del proceso, generada con IA. La apertura del sombrero como señal de madurez; no es una cosecha ni fija el criterio de Setas de la Peña.

```text
[STYLE BLOCK]
Scene: a didactic side-view study of three shiitake mushroom caps of equal size in a row, left to right, each on a short stem with the cap cut in vertical half-section to show the margin. Left: cap margin tightly curled under. Middle: margin starting to uncurl. Right: cap nearly flat, gills exposed. Evenly spaced, no ground, no substrate block. No knife, no hands, no basket, no tray, no scale, no labels or numbers.
```

### 8 · Medir el ambiente · `medir-tinta` · A

**Debe mostrar:** tres instrumentos uno junto al otro, a la misma altura: un termohigrómetro digital de mesa (referencia), un pequeño módulo de sensor de temperatura y humedad en un cable y un módulo de CO₂ algo más grande. Pantallas en blanco.

**Base:** L-001 y DEC-003 (sensor descartado frente a termohigrómetro de referencia); DEC-002; `CURRENT_OPERATIONS.md`, «Reconciliación de sensores» (sensores sin conectar ni probar).

**No mostrar:** cifras, gráficas en pantallas, marcas, cables conectados a una placa que sugiera un sistema en funcionamiento.

**Pie:** Ilustración del proceso, generada con IA. Instrumentos de temperatura, humedad y CO₂; no son los sensores de Setas de la Peña ni muestran lecturas.

```text
[STYLE BLOCK]
Scene: three environmental measuring instruments placed side by side at the same height on a plain surface. Left: a small tabletop digital thermo-hygrometer with a blank display. Centre: a tiny bare circuit-board temperature and humidity sensor on a short cable. Right: a slightly larger rectangular gas sensor module with a small optical chamber, for carbon dioxide. All displays blank, no digits, no logos, no wiring to other devices.
```

### 9 · El laboratorio · `laboratorio-tinta` · A

**Debe mostrar:** una mesa de acero inoxidable larga y estrecha con una caja de aire quieto encima: un contenedor de plástico transparente volcado de lado, con dos orificios redondos para los brazos. Dos manos con guantes entran por los orificios. Sobre la mesa, un pulverizador de alcohol.

**Base:** DEC-014 y `04_facility/home_rnd_lab.md` (mesa de acero de 2,00 × 0,70 m; caja de aire quieto en la fase inicial; espacio reservado para cabina de flujo laminar, aún sin instalar).

**No mostrar:** la casa, la terraza, paredes o ventanas, cabina de flujo laminar, microscopios u otro equipo no documentado, rostros.

**Pie:** Ilustración del proceso, generada con IA. Una mesa de trabajo limpio con caja de aire quieto; el laboratorio de Setas de la Peña está en diseño y sin construir.

```text
[STYLE BLOCK]
Scene: a long narrow stainless-steel worktable. On it sits a still-air box: a large clear plastic storage tote turned on its side, with two round arm holes cut in the front. Two gloved hands and forearms reach in through the holes, working above a small sealed grow bag. A plain spray bottle stands on the table beside the box. No room, no walls, no laminar flow hood, no microscope, no faces.
```

### 10 · Fallos y lecciones · `fallos-tinta` · B

La estructura (§6) dejó este capítulo tipográfico a propósito. Si Sebastián prefiere lámina:

**Debe mostrar:** la causa probable de L-001: un humidificador pequeño con su boquilla soltando niebla y un sensor pegado junto a la salida; a cierta distancia, un termohigrómetro de referencia. Pantallas en blanco.

**Base:** L-001 y DEC-003 (sensor junto a la salida de la niebla; hipótesis, no causa demostrada).

**No mostrar:** cifras, gestos de alarma, cruces o símbolos de error, marcas.

**Pie:** Ilustración del proceso, generada con IA. Un sensor junto a la salida de la niebla, causa probable de una lectura errónea; no muestra el equipo de Setas de la Peña.

```text
[STYLE BLOCK]
Scene: a small tabletop ultrasonic humidifier releasing a plume of fine mist from its nozzle, with a tiny sensor mounted right next to the mist outlet. At a clear distance to the right, on the same surface, stands a small digital thermo-hygrometer. All displays blank. No warning symbols, no crosses, no numbers, no brand marks.
```

### 11 · Shiitake · `shiitake-corte-tinta` · B

Los capítulos de cocina ya tienen lámina de especie y gouache. Esta lámina, si se encarga, enseña el corte y va en una tarjeta propia.

**Debe mostrar:** sobre una tabla, un sombrero de shiitake cortado en láminas y el pie separado junto a un cazo pequeño, para el caldo.

**Base:** capítulo 11 (sombrero en láminas; pie al caldo), fuente Smallhold.

**No mostrar:** platos servidos, empaques, más de dos o tres setas, color.

**Pie:** Ilustración del proceso, generada con IA. El corte del shiitake: sombrero en láminas, pie para caldo. No muestra setas de Setas de la Peña.

```text
[STYLE BLOCK]
Scene: on a plain wooden cutting board, one shiitake mushroom cap sliced into even strips, fanned out, and its fibrous stem cut off and set aside next to a small saucepan. A chef's knife lies flat beside the board. No plate, no packaging, no other food.
```

### 12 · Melena de león · `melena-prensar-tinta` · B

**Debe mostrar:** tajadas gruesas de melena de león en una sartén, en una sola capa, presionadas por una espátula ancha.

**Base:** capítulo 12 (tajadas de unos 2,5 cm; dorar en una sola capa y presionar), fuentes Smallhold y Chowhound.

**No mostrar:** platos servidos, salsas, empaques, color.

**Pie:** Ilustración del proceso, generada con IA. Melena de león prensada en la sartén; no muestra setas de Setas de la Peña.

```text
[STYLE BLOCK]
Scene: two thick slabs of lion's mane mushroom, their shaggy cascading spines visible at the edges, lying in a single layer in a heavy frying pan. A wide flat spatula presses one slab down. A few lines suggest gentle steam. No plate, no sauce, no other food.
```

### 13 · Eryngii · `eryngii-medallones-tinta` · B

**Debe mostrar:** el pie grueso de un eryngii cortado en medallones redondos, y los medallones dorándose en una sartén en una sola capa, con espacio entre ellos.

**Base:** capítulo 13 (medallones; dorar por tandas en una sola capa), fuente USDA AMS / Mushroom Council.

**No mostrar:** sartén llena, platos servidos, empaques, color.

**Pie:** Ilustración del proceso, generada con IA. Medallones de eryngii en una sola capa; no muestra setas de Setas de la Peña.

```text
[STYLE BLOCK]
Scene: on the left, one king oyster mushroom with its thick stem partly cut into round medallions. On the right, a frying pan with six medallions in a single layer, evenly spaced with room between them. No plate, no sauce, no other food.
```

### 14 · Cocinar a unos 2.600 m · `altitud-tinta` · B

**Debe mostrar:** una olla con caldo hirviendo suave, con un termómetro de cocina de varilla dentro del líquido (sin cifras), y una cuchara de madera apoyada en el borde.

**Base:** capítulo 14 (el agua hierve cerca de 90 °C en Tenjo, estimado sobre NMSU E-215).

**No mostrar:** cifras en el termómetro, montañas o paisaje, ingredientes reconocibles que parezcan una receta concreta.

**Pie:** Ilustración del proceso, generada con IA. Un caldo hirviendo con termómetro; la temperatura de ebullición en Tenjo es un cálculo estimado, no una medición.

```text
[STYLE BLOCK]
Scene: a medium cooking pot of broth at a gentle boil, with small bubbles at the surface, a slender dial kitchen thermometer standing in the liquid (plain dial, no numerals), and a wooden spoon resting across the rim. No landscape, no mountains, no other food.
```

## Comprobaciones del diseñador

| Comprobación | Resultado |
|---|---|
| Equipos y escenas solo de `knowledge_base/` | Sí. Cada encargo cita su documento. No aparecen cabina de flujo laminar, sondas de núcleo, nave de cultivo ni rack de bloques fructificando |
| Cosecha, lotes, sellos, certificados | Ninguno. El capítulo 7 es una lámina didáctica de perfil, sin cuchillo, cesta ni balanza |
| Marcas y proveedores (S-3, N-2) | Ningún nombre en prompts ni pies; el prompt pide diales y pantallas sin cifras |
| Texto en la imagen | Prohibido en el bloque de estilo; se regenera si aparece |
| Pie | Todos empiezan por «Ilustración del proceso» y dicen qué no muestran |
| Voz | Sin tuteo; sin «premium» ni «gourmet» |
