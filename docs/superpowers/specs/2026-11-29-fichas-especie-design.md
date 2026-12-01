# Fichas de especie: recortar, reordenar y ampliar lo esencial

Fecha: 29 nov 2026 · Rama: `claude/charming-brahmagupta-th5kl0` · Decide: Sebastián
Maquetas: claude.ai/artifact/F5bieMmzVEJM3YPDWWbmjD (versión 3, opción 2a; versiones 1–2 en el historial)

## Intención

Las fichas `especies/shiitake.html`, `especies/melena-de-leon.html` y `especies/eryngii.html` son demasiado largas: unos 5.400 px de alto en escritorio y 7.700 px en móvil. Lo valioso queda plegado o al final.

La ficha tiene dos objetivos:

1. **Cocinar la seta.** Qué sabor y textura tiene, cómo cortarla, cómo hacerla bien y qué receta probar.
2. **Interesar por el mundo de las setas.** La biología y la historia de cada especie importan tanto como la cocina, y no se pliegan.

## Metas, no metas y anti-metas

**Metas**
- Unos 3.000 px de alto en escritorio en la ficha de melena de león, y una reducción proporcional en móvil.
- Ver en el primer pantallazo el nombre, sabor y textura, el mejor uso y la lámina con los usos.
- Ampliar dos contenidos: la técnica del mejor uso en 3–4 pasos y 2–3 errores frecuentes.
- Las historias de cada especie, visibles y escritas para leerse en tarjetas que abren con el dato.

**No metas**
- Cambiar el recetario, `/setas`, la portada u otras páginas.
- Crear una plantilla o un generador. Se decidió editar a mano (ver Enfoques).
- Tocar la base de conocimiento o Setas OS.

**Anti-metas** (fracasan aunque funcionen)
- Afirmar estado de producto, cosecha, catas propias o tiempos de cocción propios. Hay 0 lotes y las recetas están pendientes de prueba (AGENTS.md §1; guía de marca §3).
- Añadir contenido sin fuente o con fuentes débiles. Cada dato nuevo lleva una cita.
- Volver a esconder contenido tras un clic. La interacción solo resalta, nunca oculta.
- Romper los enlaces existentes a anclajes de las fichas.

## Restricciones

- Guía de marca v1.2 (`docs/brand-guidelines.md`):
  - §3: orden nombre → sabor y textura documentados → preparación → consulta; sin tuteo, acciones en infinitivo; sin «premium» ni «gourmet».
  - §5: tokens DS-2026 y Gaya + IBM Plex.
- Fuentes: se mantiene el sistema actual de `<sup><a href="#fuente-n">` y la lista `#fuentes`. Las fuentes nuevas se añaden al final de la lista y nunca se renumeran las anteriores.
- Funciona sin JavaScript (mejora progresiva) y se imprime con todo el contenido.
- Accesibilidad: objetivos táctiles de 44 px, foco visible, contraste AA y `alt` en las láminas.
- Prueba: `scripts/quality/check_public_species.cjs` se actualiza a la nueva estructura sin rebajar lo que comprueba (desbordamiento, imágenes, IDs únicos, anclajes, `h1`, impresión, versión sin JS).

## Enfoques considerados

1. **Editar a mano, empezando por melena de león (elegido).** Es el patrón vigente. Se valida el diseño con una ficha antes de repetirlo en las otras dos. Riesgo: que las fichas diverjan con el tiempo.
2. **Plantilla + JSON por especie.** Uniformidad garantizada y alta fácil de nuevas especies, a cambio de una herramienta y un paso de compilación nuevos. Descartado por ahora.
3. **Las tres a la vez a mano.** Más rápido en total, pero cualquier ajuste del diseño se corrige tres veces. Descartado.

Para la lámina se valoraron tres usos (anotada, guía de cortes y portada con detalles), tres combinaciones y dos variantes de una capa. Sebastián eligió la **2a**.

## Diseño decidido

### Estructura de la ficha

1. **Cabecera, opción 2a**
   - Nombre, nombre latino y tres datos: sabor, textura y mejor uso. Se mantiene la nota «perfil de referencia; no es una cata de nuestra cosecha».
   - **Lámina completa.** Se usa la imagen de `outputs/imagenes-alpha/<especie>-alpha.png` (1122 × 1402) convertida a WebP en `assets/species-plates/`.
   - **Rótulos de cocina.** Las tres partes que se cocinan llevan sobre el dibujo un recuadro «Parte → uso» (melena: cuerpo → tajadas, dientes → hebras, corte → piezas).
   - **Números grises.** Las partes que no se cocinan (melena: primordio, cuerpo joven, bloque de cultivo) llevan un número gris.
   - **Columna de texto.** Primero la lista de usos con una frase cada uno. Debajo, una línea con «1 Primordio · 2 Cuerpo joven · 3 Bloque de cultivo».
   - **Interacción.** Al pulsar o pasar el ratón por un rótulo se resalta su fila, y al revés. Nada se oculta. Los números grises enlazan con la tarjeta de «Del mundo micelar» que trate esa parte, cuando exista.
   - **Se elimina:** los puntos de la lámina, las notas que se alternan y la sección «Elegir cómo prepararla» con sus tres esquemas SVG. Los usos de cada corte y sus enlaces al recetario pasan a la lista de usos.
2. **En la sartén**
   - «Qué cambia al cocinarla», con el contenido actual condensado.
   - **Técnica del mejor uso**, en 3–4 pasos con fuente. Sin minutos ni temperaturas propias. Si la fuente da tiempos, se citan como suyos.
   - **Errores frecuentes**, 2–3 con fuente. Candidatos: llenar la sartén, que la cuece al vapor (USDA/Mushroom Council, ya citado en el repositorio); dejarla en remojo (Mushroom Council).
   - **Receta principal**, en tarjeta con su ilustración. Conserva el aviso «pendiente de prueba».
   - «De los caldos a la piccata», reducido a una línea con sus fuentes.
   - **Franja «Guardar y limpiar»**, con los tres pasos actuales en una línea cada uno y sus fuentes.
3. **Del mundo micelar: titular propio de cada especie**
   - Titulares: melena «Una seta con nombre de monje de montaña»; shiitake «La seta que se cultivaba esperando al viento»; eryngii «La seta que crecía bajo los cardos».
   - Tarjetas, de 3 a 4, siempre visibles. Cada una abre con el dato como titular, sigue con 2–3 frases y lleva su fuente. La historia principal lleva su ilustración (`assets/species-stories/`).
   - Contenido: el que ya existe (historia, nombre, ecología, nota de la lámina) reescrito en tarjetas, más 1–2 curiosidades nuevas por especie solo si hay fuente sólida.
   - Cierre con el enlace «Seguir explorando en El mundo micelar ↗».
4. **Para saber más** (plegado). Nombre y familia, composición USDA (tabla y método sin cambios) y fuentes. En shiitake, también el registro del cultivo.
5. **Otras setas.** Sin cambios.

**Se elimina:** el «Índice de la ficha» y la ilustración duplicada de «Nota de la lámina».

**Se mantiene:** la barra de secciones (`.editorial-toc`), apuntando a las cuatro secciones nuevas.

### Anclajes

Se conservan como IDs en el elemento más cercano de la nueva estructura: `#cocina`, `#cortes` (lista de usos), `#cambios`, `#receta`, `#tradicion`, `#conservacion`, `#identidad`, `#vida`, `#historia`, `#curiosidades`, `#nutricion`, `#fuentes`, `#preguntas` (barra de secciones) y todos los `#fuente-n`.

### Orden de trabajo

1. Melena de león completa, incluidos los recursos y la prueba actualizada. Se publica en la rama y se revisa con Sebastián.
2. Con su visto bueno, shiitake y eryngii siguiendo el mismo patrón.

## Cambio pedido por Sebastián en la implementación (30 nov)

«Del mundo micelar» va **antes** de «En la sartén», justo después de la cabecera. La barra queda: titular de la especie · Cocina · Guardar · Fuentes. Esto se aparta del orden de la guía §3 (sabor y textura → preparación) por decisión expresa; la cabecera sigue dando sabor, textura, mejor uso y los usos de la lámina.

## Decisiones tomadas tras la revisión del documento (propuesta de Claude)

Revisables por Sebastián:

1. **Meta de altura.** Los 3.000 px son una orientación medida a 1366 px, no una aserción de la prueba. Si el contenido nuevo la supera, primero se condensa «Qué cambia al cocinarla» y después se reduce a 3 el número de tarjetas.
2. **Barra de secciones.** Cuatro entradas: «Cocina» (`#cocina`), «Guardar» (`#conservacion`, la franja), el titular corto de la especie (`#identidad`) y «Fuentes» (`#fuentes`). La prueba conserva sus aserciones sobre `#conservacion` y `#fuentes`. `#preguntas` pasa a la sección «Para saber más».
3. **Anclajes de la especie.** `#identidad` va en la sección «Del mundo micelar», `#vida` en la tarjeta de ecología y `#curiosidades` en la tarjeta del nombre. Las tres siguen visibles al entrar por el fragmento. «Nombre y familia» recibe un ID nuevo (`#taxonomia`) dentro del plegado.
4. **Mejor uso.** Es la técnica de la receta principal que ya enlaza cada ficha, así que no hace falta dato nuevo:
   - Melena: «Prensada y dorada» (melena prensada con salsa oscura).
   - Shiitake: «En láminas, salteado» (arepa con shiitake).
   - Eryngii: «En medallones, dorados» (medallones con limón).
   La técnica de 3–4 pasos desarrolla ese uso con fuentes externas.
5. **Elementos de la cabecera.**
   - El lede con su cita se mantiene, con una sola frase (la prueba usa `.hero-lead a[href^="#fuente-"]`).
   - «Imaginar el plato ↓» se mantiene y apunta a `#cocina`.
   - «Aviso de primera cosecha» se mantiene. Ya está en producción y no afirma producto: lleva a apuntarse a un aviso.
6. **Lámina de eryngii.** `outputs/imagenes-alpha/seta-de-cardo-alpha.png`, porque «seta de cardo» es el nombre común de *P. eryngii*.

## Queda en manos de quien implemente

- Las posiciones exactas de los rótulos en cada lámina (en %) y la elección de las partes de shiitake (sombrero, láminas, pie) y de eryngii (pie, sombrero, láminas).
- Los textos finales, con la voz de marca v2.6 (`.claude/brand-voice-guidelines.md`).
- La selección de fuentes para la técnica, los errores y las curiosidades nuevas. Se prefieren fuentes institucionales (Tier 1–2), como en `docs/public-species-kitchen.md`.
- Los detalles de CSS en `species-editorial.css` y el comportamiento en `editorial.js`.
