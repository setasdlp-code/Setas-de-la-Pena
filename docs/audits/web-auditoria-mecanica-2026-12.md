> **Revisión humana/Claude (2 dic 2026):** las 14 frases marcadas como «posible tuteo» son el sustantivo «prueba» («pendiente de prueba», «estado de prueba»): falsos positivos, no hay tuteo. Las 56 imágenes con `alt=""` están dentro de enlaces que ya tienen texto (tarjetas de recetas y «otras especies»): son decorativas y el `alt` vacío es correcto. Resultado: sin correcciones pendientes de esta auditoría.

# Auditoría mecánica A1 — web pública en producción

- Fecha de ejecución: 2026-12-02
- Base: https://setas-de-la-pena.pages.dev
- Viewports: 390 px y 1366 px
- Páginas: 15 rutas (/, /setas, /cocina, /tecnicas, /cultivo, /restaurantes, /mundo-micelar, /shiitake, /recetas, /recetas-eryngii, /recetas-melena, /recetas-encurtidos, /especies/shiitake, /especies/melena-de-leon, /especies/eryngii)
- Método: Playwright (Chromium /opt/pw-browsers/chromium-1243), carga + auto-scroll para imágenes lazy, comprobación HTTP de enlaces internos y anclas, texto visible, contraste por ratio WCAG sobre el primer fondo opaco.
- Solo lectura: no se corrigió nada ni se editó el repositorio.

## Gravedad

- **Alta**: enlace o ancla rota, imagen sin alt, desbordamiento horizontal, contraste < 3, página con error.
- **Media**: alt genérico, contraste entre 3 y 4.5 (texto normal), recurso de imagen > 400 KB, ID duplicado.
- **Baja**: texto con posible tuteo (revisión humana), «premium»/«gourmet», ancla `#` vacía.
- **Info**: textos sobre imagen de fondo no evaluados.
- Imágenes con `alt=""` se listan aparte (no son hallazgo salvo que sean informativas).

## Resumen

| Página | Alta | Media | Baja | Info | Total |
|---|---:|---:|---:|---:|---:|
| `/` | 0 | 0 | 0 | 0 | 0 |
| `/setas` | 0 | 0 | 0 | 0 | 0 |
| `/cocina` | 0 | 0 | 0 | 0 | 0 |
| `/tecnicas` | 0 | 0 | 0 | 0 | 0 |
| `/cultivo` | 0 | 0 | 0 | 0 | 0 |
| `/restaurantes` | 0 | 0 | 0 | 0 | 0 |
| `/mundo-micelar` | 0 | 0 | 0 | 0 | 0 |
| `/shiitake` | 0 | 0 | 0 | 0 | 0 |
| `/recetas` | 0 | 0 | 0 | 0 | 0 |
| `/recetas-eryngii` | 0 | 0 | 0 | 0 | 0 |
| `/recetas-melena` | 0 | 0 | 0 | 0 | 0 |
| `/recetas-encurtidos` | 0 | 0 | 0 | 0 | 0 |
| `/especies/shiitake` | 0 | 0 | 0 | 0 | 0 |
| `/especies/melena-de-leon` | 0 | 0 | 0 | 0 | 0 |
| `/especies/eryngii` | 0 | 0 | 0 | 0 | 0 |
| **Total** | **0** | **0** | **0** | **0** | **0** |

Por tipo: ninguno.

Filas de texto con posible tuteo: 14. Imágenes con `alt=""` a revisar: 56.

## Hallazgos por página (ordenados por gravedad)

### `/` — 390px: HTTP 200 · 1366px: HTTP 200

Sin hallazgos.

### `/setas` — 390px: HTTP 200 · 1366px: HTTP 200

Sin hallazgos.

### `/cocina` — 390px: HTTP 200 · 1366px: HTTP 200

Sin hallazgos.

### `/tecnicas` — 390px: HTTP 200 · 1366px: HTTP 200

Sin hallazgos.

### `/cultivo` — 390px: HTTP 200 · 1366px: HTTP 200

Sin hallazgos.

### `/restaurantes` — 390px: HTTP 200 · 1366px: HTTP 200

Sin hallazgos.

### `/mundo-micelar` — 390px: HTTP 200 · 1366px: HTTP 200

Sin hallazgos.

### `/shiitake` — 390px: HTTP 200 · 1366px: HTTP 200

Sin hallazgos.

### `/recetas` — 390px: HTTP 200 · 1366px: HTTP 200

Sin hallazgos.

### `/recetas-eryngii` — 390px: HTTP 200 · 1366px: HTTP 200

Sin hallazgos.

### `/recetas-melena` — 390px: HTTP 200 · 1366px: HTTP 200

Sin hallazgos.

### `/recetas-encurtidos` — 390px: HTTP 200 · 1366px: HTTP 200

Sin hallazgos.

### `/especies/shiitake` — 390px: HTTP 200 · 1366px: HTTP 200

Sin hallazgos.

### `/especies/melena-de-leon` — 390px: HTTP 200 · 1366px: HTTP 200

Sin hallazgos.

### `/especies/eryngii` — 390px: HTTP 200 · 1366px: HTTP 200

Sin hallazgos.

## Texto con posible tuteo (revisión humana, no decidido)

| Página | Viewport | Término(s) | Frase exacta | Ubicación |
|---|---|---|---|---|
| `/setas` | 390 y 1366 | prueba | . Las fuentes y el estado de prueba de cada adaptación se encuentran en su receta. | li#source-recipes |
| `/mundo-micelar` | 390 y 1366 | prueba | Ideas culinarias de referencia. Las recetas son formulaciones pendientes de prueba en nuestra cocina. | section#cocina > div.micelar-prose > p.t-small:nth-of-type(2) |
| `/recetas` | 390 y 1366 | prueba | Arroz atollado, ajiaco, mote, encocado, sudado y maduro con queso: variaciones con shiitake fresco y caldos vegetales. Las referencias explican el plato de partida; la sustitución y las proporciones son formulaciones nuevas, pendientes de prueba. | section#cocina-colombiana > p:nth-of-type(1) |
| `/especies/shiitake` | 390 y 1366 | prueba | Receta en desarrollo; cantidades, tiempos y rendimiento pendientes de prueba. | div#receta > div > p.recipe-status:nth-of-type(3) |
| `/especies/melena-de-leon` | 390 y 1366 | prueba | Receta en desarrollo; cantidades, tiempos y rendimiento pendientes de prueba. | div#receta > div > p.recipe-status:nth-of-type(3) |
| `/especies/eryngii` | 390 y 1366 | prueba | , pendiente de prueba. | div.v2-technique:nth-of-type(2) > div > ol.v2-steps > li:nth-of-type(3) > span |
| `/especies/eryngii` | 390 y 1366 | prueba | Receta en desarrollo; cantidades, tiempos y rendimiento pendientes de prueba. | div#receta > div > p.recipe-status:nth-of-type(3) |

## Imágenes con alt="" (decorativas declaradas vs. a revisar)

Las que declaran `role="presentation"`/`aria-hidden="true"` son decorativas correctas y no se listan. Aquí van las de `alt=""` sin esa declaración:

| Página | Viewport | src | Nota | Ubicación |
|---|---|---|---|---|
| `/recetas` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/arepa-shiitake-gouache-640.a8f647fa9298.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(1) > img |
| `/recetas` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/sopa-shiitake-gouache-640.f5d114441109.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(2) > img |
| `/recetas` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/patacones-shiitake-gouache-640.5102577ff7ed.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(3) > img |
| `/recetas` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/atollado-shiitake-gouache-640.790adca9d794.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(4) > img |
| `/recetas` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/ajiaco-shiitake-gouache-640.313cc7c5f7c8.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(5) > img |
| `/recetas` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/mote-shiitake-gouache-640.ff39ce4838b3.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(6) > img |
| `/recetas` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/encocado-shiitake-gouache-640.85ff72cba3ae.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(7) > img |
| `/recetas` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/sudado-shiitake-gouache-640.461b64523c47.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(8) > img |
| `/recetas` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/maduro-shiitake-gouache-640.5c085433f30a.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(9) > img |
| `/recetas-eryngii` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/medallones-limon-eryngii-gouache-640.dda995744bed.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(1) > img |
| `/recetas-eryngii` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/laminas-chorreadas-eryngii-gouache-640.273ccf3644cb.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(2) > img |
| `/recetas-eryngii` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/cuartos-garbanzos-eryngii-gouache-640.b023b7137509.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(3) > img |
| `/recetas-eryngii` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/desmechado-lechuga-eryngii-gouache-640.7e55186fe151.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(4) > img |
| `/recetas-eryngii` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/chuzos-eryngii-gouache-640.063ba1a18b78.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(5) > img |
| `/recetas-eryngii` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/tartaletas-pipian-eryngii-gouache-640.794ec1823992.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(6) > img |
| `/recetas-melena` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/posta-melena-gouache-640.ee794d03da67.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(1) > img |
| `/recetas-melena` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/encocado-melena-gouache-640.cedb4cb32fdd.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(2) > img |
| `/recetas-melena` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/mote-melena-gouache-640.9dd4087c9ad9.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(3) > img |
| `/recetas-melena` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/atollado-melena-gouache-640.ac3d8ab5d613.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(4) > img |
| `/recetas-melena` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/laminas-melena-gouache-640.4e74a48414c3.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(5) > img |
| `/recetas-melena` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/envuelto-melena-gouache-640.d44bfc81b527.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(6) > img |
| `/recetas-melena` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/jerky-melena-gouache-640.419b67a6ec26.webp | alt vacío sin role/aria-hidden: revisar si es informativa | section#recetas > div.recipe-preview-grid:nth-of-type(2) > a.recipe-preview:nth-of-type(7) > img |
| `/especies/shiitake` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/lions-mane-350.3889c8fc2816.webp | alt vacío sin role/aria-hidden: revisar si es informativa | article#ficha-shiitake > section.explore:nth-of-type(4) > div.other-grid > a.other-species.editorial-other:nth-of-type(1) > img |
| `/especies/shiitake` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/cardo-350.c6ffce5edc65.webp | alt vacío sin role/aria-hidden: revisar si es informativa | article#ficha-shiitake > section.explore:nth-of-type(4) > div.other-grid > a.other-species.editorial-other:nth-of-type(2) > img |
| `/especies/melena-de-leon` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/shiitake-326.133e5a4a2361.webp | alt vacío sin role/aria-hidden: revisar si es informativa | article#ficha-melena-de-leon > section.explore:nth-of-type(4) > div.other-grid > a.other-species.editorial-other:nth-of-type(1) > img |
| `/especies/melena-de-leon` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/cardo-350.c6ffce5edc65.webp | alt vacío sin role/aria-hidden: revisar si es informativa | article#ficha-melena-de-leon > section.explore:nth-of-type(4) > div.other-grid > a.other-species.editorial-other:nth-of-type(2) > img |
| `/especies/eryngii` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/lions-mane-350.3889c8fc2816.webp | alt vacío sin role/aria-hidden: revisar si es informativa | article#ficha-eryngii > section.explore:nth-of-type(4) > div.other-grid > a.other-species.editorial-other:nth-of-type(1) > img |
| `/especies/eryngii` | 390 y 1366 | https://setas-de-la-pena.pages.dev/_assets/images/shiitake-326.133e5a4a2361.webp | alt vacío sin role/aria-hidden: revisar si es informativa | article#ficha-eryngii > section.explore:nth-of-type(4) > div.other-grid > a.other-species.editorial-other:nth-of-type(2) > img |

## Limitaciones

- Contraste: calculado sobre el primer fondo opaco de los ancestros; los textos sobre imagen de fondo no se evalúan. La opacidad se aplica de forma aproximada.
- Enlaces: solo mismo origen; anclas de otras páginas se comprueban contra el HTML estático servido (ids generados por JS en otras páginas pueden dar falso positivo).
- Peso de imagen: bytes del cuerpo de respuesta (descomprimido por el navegador), umbral 400 KiB.
- Tuteo: búsqueda léxica sobre texto visible; «prueba» es además sustantivo (p. ej. «estado de prueba», «pendiente de prueba») y los términos «tu», «te», «haz», «mira», «conoce» también aparecen en usos válidos. Requiere revisión humana.
- Solo se miden las dos anchuras indicadas y el estado tras carga y auto-scroll; estados interactivos (menús, modales) no se recorren.
