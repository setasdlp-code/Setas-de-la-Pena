# Auditoría móvil — `/home` (2026-12-15)

URL: https://setas-de-la-pena.pages.dev/home
Método: Playwright (Chromium) contra producción. iPhone 13 (390×844, DPR 3) y Android pequeño (360×740, DPR 1). Medidas tomadas en el navegador; sin throttling de red.

## Resultado general

| Área | Estado |
|---|---|
| Viewport / desbordamiento horizontal | OK (scrollWidth = ancho de pantalla en ambos) |
| CLS | 0.000 |
| Errores de consola | Ninguno |
| LCP | 0.48 s (360, DPR 1) · 1.93 s (iPhone, DPR 3) — elemento: `<img>` |
| Peso de imágenes en iPhone | ~1.0 MB (3 imágenes de 255–338 KB) |
| Objetivos táctiles < 44 px | Referencias `[1] [7] [16]` (26×16 px) |
| Texto < 14 px | 15+ elementos (11–13 px) |

## Hallazgos (por prioridad)

### P1 — Rendimiento en pantallas de alta densidad
1. **Imagen de historia oculta descargada en eager.** `assets/species-stories/shiitake-viento.webp` tiene `loading="eager"` pero está dentro de `figure.mundo-story[hidden]` (`display:none`). En iPhone descarga la variante 1280: **281 KB que no se ven**. `home-mundos.js:112` ya la precarga a propósito para el capítulo «historia»; debe pasar a precarga diferida (al interactuar o en `requestIdleCallback`), no en la carga inicial.
2. **`srcset`/`sizes` eligen variantes demasiado grandes con DPR 3.** La lámina de shiitake se muestra a 244 px CSS y baja la variante 1122 (338 KB); la ilustración de Juaica, a 342 px y baja la 1147 (255 KB). Limitar a ~2× con `sizes` realistas o con una variante intermedia (~720 px) reduciría ~50 % del peso.
3. **Sin `fetchpriority="high"` ni `preload` para el LCP.** El LCP en iPhone (1.9 s) es una imagen; no hay pista de prioridad en `index.html`.

### P2 — Legibilidad y tacto
4. **Referencias bibliográficas `[1] [7] [16]`**: 26×16 px, muy por debajo de 44×44 (WCAG 2.5.8 pide ≥ 24×24). Aumentar área táctil con padding/`::after` sin cambiar el aspecto.
5. **Texto pequeño** (11–13 px): «Saltar al contenido», antetítulo «Tenjo · Cundinamarca», «Cuaderno de expedición», numeración I/II/III, etiqueta «Bloque de cultivo» (11 px), pines de la lámina (12 px), `figcaption` (13 px), «Lámina I · …», `dt` «Sabor». En mono con mayúsculas espaciadas es aceptable a 12 px; la etiqueta de 11 px y las leyendas de 13 px en sans deberían subir a 13/14 px.
6. **Pestañas de capítulos a 360 px**: `.capitulos-nav button` usa `hyphens: auto` y 13 px → «La histo-ria», «El nom-bre» en tres líneas. Cambiar a scroll horizontal (`overflow-x:auto`, `scroll-snap`) o a dos filas de 3 sin partir palabras.
7. **Pestañas de especie (I/II/III)**: «Melena de león» ocupa dos líneas a 360 px mientras las otras ocupan una; la fila queda desalineada. Reducir a nombre corto o alinear al pie.

### P3 — Detalles
8. Miniaturas de especie en «Las setas» (`shiitake.png`, `lions-mane.png`, `cardo.png`): sirven 350 px para 56 px CSS. Añadir variante 168 px.
9. Firma del encabezado: variante 1280 en iPhone para 112 px CSS (76 KB). Una variante 336 px basta.
10. Se cargan 5 archivos de fuente (~270 KB). Revisar si `IBMPlexMono-Medium` y `GayaPatched-Italic` son necesarios en la primera vista; si no, quitar del `preload`/subset.

Sin incidencias: menú, ritmo vertical, contraste del encabezado, lámina con pines (se renderiza correctamente), paginación Anterior/Siguiente (≥ 44 px).

## Plan de implementación

Cada paso es un PR pequeño con su prueba en `scripts/quality` (Playwright), ejecutada a 360 y 390 px.

| # | Cambio | Archivos | Verificación |
|---|---|---|---|
| 1 | Imágenes de historia: quitar `loading="eager"` → `lazy`; precarga diferida en `home-mundos.js` (al primer `pointerdown`/`focus` sobre las pestañas de capítulo o en `requestIdleCallback`) | `index.html:104,165,217`, `home-mundos.js:112` | Test: en carga inicial no se pide ninguna `species-stories/*`; el capítulo «historia» sigue abriendo sin marco vacío |
| 2 | `sizes` correctos y tope ~2×: lámina `sizes="(max-width: 720px) calc(100vw - 80px), 560px"`; generar variante 720 en el pipeline de imágenes | `index.html`, generador de variantes (`scripts/` / `_assets`) | Test: con DPR 3 a 390 px el total de imágenes < 500 KB |
| 3 | `fetchpriority="high"` en la imagen LCP (Juaica o lámina, según viewport) y `loading="lazy"` en las de abajo del pliegue | `index.html:77,98` | LCP iPhone < 1.5 s en 3 mediciones |
| 4 | Área táctil de referencias: `padding` + `margin` negativo o `::after` de 24×24 mínimo | CSS de citas (`home-mundos.css`) | Test: todo `a` del cuerpo ≥ 24×24 |
| 5 | Tipografía mínima: etiqueta de pin 11→13 px, `figcaption` 13→14 px, revisar antetítulos | `home-mundos.css:38`, `home-hero.css` | Test: ningún texto en sans < 13 px |
| 6 | Pestañas de capítulos: quitar `hyphens:auto`, fila con scroll horizontal y `scroll-snap`, indicador activo visible | `home-mundos.css:141` | Captura a 360 px sin palabras partidas; navegación por teclado intacta |
| 7 | Miniaturas y firma: variantes 168 px / 336 px | `index.html:37,51,59,67` | Peso de miniaturas < 15 KB c/u |
| 8 | Fuentes: auditar uso en primera vista; diferir o subset | `fonts/`, CSS de `@font-face` | Bytes de fuente en primera vista < 180 KB |

Orden recomendado: 1 → 3 → 2 (mayor ahorro con menos riesgo), luego 6, 4, 5, 7, 8.
