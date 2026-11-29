# Revisión de marca: kit, maquetas y piezas fuera del sitio, 29 nov 2026

Responsable: Claude · Rama: `claude/setas-de-la-pena-brand-review-7e6634` · Base: `main` en `1aa4bf40`.

**Por qué este alcance.** Desde la revisión del 23 nov (`f8cee43`) no ha cambiado ningún archivo del sitio público ni de `08_brand/`: los 59 commits posteriores son de la KB y de Setas OS. Repetir la revisión del sitio no aportaría nada. Esta revisión cubre lo que la del 23 nov dejó **sin probar** y que se puede inspeccionar en local.

**Autoridad.** Identidad comercial v1.2 (`docs/brand-guidelines.md`), sobre todo §3 (voz), §4 (firma: decisión del 31 oct) y §5 (tipos y color). Tokens DS-2026. Voz v2.6 del 23 nov (`.claude/brand-voice-guidelines.md`, §3: sin tuteo, infinitivo; con socios, registro técnico-financiero). AGENTS.md §1: «Never invent… product state».

**Resultado: no cumple** (antes de las reparaciones; ver al final qué queda abierto). El sitio público cumplía tras la segunda pasada del 23 nov, según aquella revisión. Hoy no se volvió a renderizar; se comprobó que esa pasada está en HEAD (p. ej. «Elegir qué cocinar» en `recipe-showcase.js`). En esta pasada cumplen la imagen social y el manual. Fallan el kit de maquetas de mercado, la presentación a socios y una línea del PDF de fichas. Aceptación: **pendiente de Sebastián.** La revisión no modificó recursos; las reparaciones de las maquetas se pidieron después y se recogen al final.

## Artefactos

| ID | Artefacto | Cómo se inspeccionó |
|---|---|---|
| A1 | Firma `brand-kit/assets/firma-setas-de-la-pena-original.png` | Imagen directa (1961 × 1015, RGBA) |
| A2 | Imagen social `assets/social/setas-de-la-pena.png` | Imagen directa |
| A3 | Manual `08_brand/ds-2026/brand-kit/index.html` (ed. 1.1) | Render local (`ds-2026`, :8746), DOM y texto |
| A4 | Maquetas de mercado: las 15 de `mockups/market/` (01–13, 17, 18) | Render local de 01, 06 y 17; código de las 15 |
| A5 | Renders `mockups/out/*.png` | Imagen directa de `01-packaging` y `04-brand-board` |
| A6 | Presentación `Setas-de-la-Pena-Presentacion-Socios-v1.pptx` | XML de las 10 diapositivas: texto, tipos y colores (no se renderizó) |
| A7 | PDF `outputs/fichas-lineas/fichas-lineas-setas.pdf` | Las 3 páginas renderizadas |

## Hallazgos

Severidad: **Alta**: puede exponer a la marca fuera del equipo. **Media**: contradice una regla o decisión confirmada. **Baja**: coherencia.

| # | Sev. | Artefacto | Evidencia | Regla | Reparación mínima |
|---|---|---|---|---|---|
| 1 | Alta | A6 Presentación a socios | Fecha del 17 jul y anterior a toda la guía v1.2. Dice «Primeros clientes B2B confirmados» y «Cartera B2B activa en Bogotá». Da cifras de producción (40–60 kg/sem) y precio ($20–28k COP/kg), aunque hay 0 lotes. Usa «gourmet», «premium» y «Variedad gourmet»; da la altitud como «2.592 msnm» y presenta la marca como «Pleurotus de precisión». El nombre va en Gaya en mayúsculas, sin la firma. Usa Open Sans (240 apariciones), no IBM Plex, y colores fuera de los tokens (`#5A3725`, `#8C4026`, `#F2E8D6`). `fonts/INSTALAR.md` la presenta como pieza en uso | AGENTS.md §1 (no inventar estado de producto) y 0 lotes; voz v2.6 §3 (con socios, registro técnico-financiero). Guía §1 (2.600 m), §3 (evitar «premium»), §4 (firma) y §5 (Gaya + IBM, tokens), **si se aplica a piezas para socios**: la guía §8 se limita a aplicaciones comerciales y eso lo decide Sebastián | No enviarla tal como está. Mínimo: marcarla como histórica (nombre o nota en `fonts/INSTALAR.md`) o pasarla a `archive/`. Rehacerla con v1.2 solo cuando haga falta para socios |
| 2 | Media | A4 + A5 Maquetas de mercado | Ninguna de las 15 maquetas de `mockups/market/` usa la firma original (0 referencias a `firma-setas`). `01-packaging` usa los SVG Gaya de exploración (`wordmark-stacked-moss.svg`). `03-traceability`, `04-brand-board`, `05–13` y `17` componen «Setas de la Peña» en Gaya. El tablero de marca los rotula **«01 / Firma principal»** y **«03 / Firma compacta»**, y su pie dice «Firma Gaya en caja mixta». Los PNG de `mockups/out/` son del 27 oct, anteriores a la decisión | Guía §4 (31 oct): usar el PNG original y «no sustituirla… por las firmas Gaya de exploración» | Cambiar el nombre compuesto por `firma-setas-de-la-pena-original.png`, como ya hace el manual (A3). Si se quiere conservar el tablero 04 como antecedente, rotularlo «Exploración anterior a la firma (oct 2026)». Volver a renderizar `mockups/out/` |
| 3 | Media | A4 fichas 05–13 | «Conoce las demás setas.» en las 9 fichas; «Mira de cerca» en 05, 07, 09 y 11 | Guía §3 y voz §3: sin tuteo, acciones en infinitivo (la misma corrección se hizo en el sitio el 23 nov) | «Conocer las demás setas.» · «Mirar de cerca» |
| 4 | Media · decide Sebastián | A4 fichas 05–13 | Las fichas tratan cultivo (cepa, autoclave, temperatura del núcleo) y no tienen capa de cocina: 0 menciones de receta, plato o sabor en 8 de las 9 | Guía §3: la ficha de especie sigue la secuencia nombre → sabor y textura documentados → preparación → consulta. §1 sí admite el cuaderno antes de la primera cosecha | Añadir una nota de cocina con fuente, como en `17-culinary-market`; vale con cualquiera de los dos rótulos (§1: cada entrada del cuaderno une hito y cocina). Si pasan a ser **registros**, además reestructurarlas según §6: fecha → hito → estado (medido/observado/estimado/por confirmar) en Mono. Cambiar solo el rótulo no basta |
| 5 | Baja | A4 `01-packaging` (y A5) | «Aroma profundo a bosque húmedo, textura carnosa umami», sin fuente ni aviso. `17-culinary-market` lo hace bien: «según Smallhold. No es una cata de nuestro producto» | Guía §3: sabor y textura **documentados** | Añadir la fuente y «perfil de referencia», o dejar el campo para completar |
| 6 | Baja | A4 `06-ficha-shiitake` | «Tenjo está a 2.600 metros.» | Guía §1: «unos 2.600 m» (decisión del 8 nov) | «Tenjo está a unos 2.600 metros.» |
| 7 | Baja | A3 Manual | La cabecera dice «Identidad comercial · 1.1». La guía escrita va en v1.2 (voz del 30 oct, comportamiento antes de la cosecha del 1 nov) | Guía §8: el manual acompaña a la guía | Subir la edición a 1.2 al aplicar los n.º 2–3, o anotar que el manual sigue en 1.1 |
| 8 | Media | A7 p. 2 («Sazonadores») | Las hojas 1 y 3 hablan en propuesta («Proponemos…», «por medir»). La 2 afirma en presente: «Ingredientes: Setas de la finca y sal marina · nada más» y «el sabor es intenso», sin lote ni cata | Guía §3; AGENTS.md §1; es el mismo tipo de afirmación que el n.º 2 del 23 nov («secados en la finca») | «Ingredientes previstos: setas de nuestro cultivo y sal marina» · «intensidad por probar». Regenerar el PDF desde `fichas.html` |
| 9 | Media | A4 `03-traceability` (y A5) | Lo encontré al corregir el n.º 2: «Certificado de origen y cosecha», «LOTE 026-SHI», «Autenticidad verificada», fecha de cosecha «17 AGO 2026 · 06:30», sustrato «Roble Quercus 80%», «C:N 28.4 : 1 (Óptimo)», «Garantía de Criterio Agronómico… sin pesticidas» y un QR «VERIFY» | Guía §6 (sin sellos inventados) y §7 (sin lotes ni QR ficticios); AGENTS.md §1 | Dejar los campos de lote en blanco, como en `01-packaging`; indicar el estado del dato y que el QR no tiene URL pública |

## Comprobaciones

| Control | Estado | Evidencia |
|---|---|---|
| Firma original: forma, proporción, minúsculas, «de la» en cursiva | Pasa | A1 se inspeccionó directamente; se usa sin deformar en A2, A3 (7 apariciones, de 180 a 536 px) y en las 3 hojas de A7 |
| Firma en piezas de referencia | Falla | n.º 1 y 2 |
| Jerarquía de mensajes (frase, descriptor, territorio) | Pasa | A2, A3 y la portada de A4/17 llevan «Del micelio a la mesa.» → «Hongos para cocinar con criterio.» → «Tenjo · Cundinamarca · Colombia» |
| Color: papel y tinta dominan, musgo identifica, coral puntual | Pasa en A2, A3, A4 y A7; falla en A6 | Muestras del manual = tokens (`#FAF8F3`, `#1A1410`, `#2E3B2F`, `#B8614D`, `#4E6A7A`); A6 fuera de tokens |
| Tipografía Gaya + IBM Plex | Pasa en A2, A3, A4 y A7; falla en A6 | A6 usa Open Sans |
| Voz: sin tuteo; sin premium, gourmet ni superlativos | Pasa en A3 y A7; falla en A4 y A6 | n.º 3; A6 «gourmet» y «premium» |
| Estado del producto: nada sugiere cosecha o clientes | Pasa en A2, A3 y A4; falla en A6 y A7 p. 2 | A4 lleva «Prototipo · datos ilustrativos» y campos de lote vacíos; A7 p. 1 y 3 hablan en propuesta. A6: n.º 1; A7 p. 2: n.º 8 |
| Rotulado de imágenes | Pasa | «Ilustración de especie», «Ilustración · no es una cosecha», «Ilustración culinaria · Adaptación pendiente de prueba» |
| Composición: un protagonista, filetes finos, sin sombras ni sellos | Pasa | A2, A3, A4/01, A4/17 y A7 |
| Licencia de Gaya para impresión y distribución | Bloqueado (condición conocida) | `SOURCES.md` §Gaya: «Licencia comercial: en trámite». Ningún artefacto de esta revisión puede imprimirse ni distribuirse fuera del equipo hasta anotarla (guía §5) |

**Sin probar:** sitio público (sin cambios desde el 23 nov; no se volvió a renderizar), sitio publicado en `pages.dev`, trabajo sin commitear en otras ramas (el checkout principal está en `feat/web-mockups-derivados` con 34 archivos sin commitear; no se inspeccionó), render visual de A6 (solo se leyó su XML), maquetas operativas de `mockups/` (Setas OS, fuera del alcance comercial), impresión física, aprobación de las gouaches más allá de arepa, sopa y patacones (brief §10 #12).

En el servidor `ds-2026` las ilustraciones culinarias del manual no cargan porque sus rutas salen de esa carpeta. El README indica servir desde la raíz del repositorio, así que no es un hallazgo.

## Orden sugerido

1. n.º 1: retirar de circulación la presentación a socios. Es lo único que puede salir del equipo con afirmaciones falsas.
2. n.º 8: corregir la hoja 2 del PDF antes de usarlo en la prueba con chefs.
3. n.º 2, 3, 5 y 6: un solo cambio mecánico en `mockups/market/` y un nuevo render de `mockups/out/`.
4. n.º 4 y 7, y si la guía comercial se aplica a la presentación a socios (n.º 1): los decide Sebastián.

## Reparaciones aplicadas · 29 nov (a petición de Sebastián: «Fix mockups too»)

Solo en `08_brand/ds-2026/mockups/market/` y en tres renders de `mockups/out/`. Las maquetas no se distribuyen a Setas OS: `distribution-manifest.json` no las incluye.

| # | Cambio | Archivos |
|---|---|---|
| 2 | La firma original (PNG) sustituye al nombre compuesto en Gaya y a los SVG de exploración en las 13 maquetas con cabecera de marca. En el tablero 04, el panel «Firma principal» pasa de fondo musgo a papel, porque la variante inversa no está aprobada. «Firma compacta» pasa a «Firma en etiqueta», con la nota de que las variantes compactas, horizontales e inversas no están definidas. El pie dice «Firma original · titulares en Gaya…». El nombre en texto corrido (pies, *lede*) se mantiene, como indica §4 | `01`, `03`, `04`, `05–13`, `17`, `ficha-especie.css` |
| 3 | «Conocer las demás setas.» (9) y «Mirar de cerca» (4) | `05–13` |
| 5 | Notas culinarias: «Perfil de referencia: umami intenso y notas ligeramente ahumadas, según Smallhold; no es una cata de este lote.» Es la misma fuente que ya cita `17` | `01-packaging.html` |
| 6 | «Tenjo está a unos 2.600 metros.» | `06-ficha-shiitake.html` |
| 9 | Ficha de procedencia con campos en blanco: «LOTE ____ · Se completa desde el registro», cepa por registrar, estado del dato, «Sin lote, la ficha no se publica» y «QR · sin URL pública». Desaparecen el certificado, la garantía y las cifras | `03-traceability.html` |
| — | Nuevo render de `01-packaging`, `03-traceability` y `04-brand-board` (`node scripts/render.mjs`) | `mockups/out/` |

**Verificación.** Se revisaron visualmente los tres PNG nuevos. En el navegador se comprobaron `06` y `17`: las 4 firmas de `17` cargan, con 180–240 px. También pasan `validate.py` (11 comprobaciones), `contrast-audit.py` 34/34, `visual-contract.mjs` 17/17 y `git diff --check`.

**Siguen abiertos:** n.º 1 (presentación a socios), n.º 4 (capa de cocina en las fichas), n.º 7 (edición del manual) y n.º 8 (hoja 2 del PDF). Todos esperan una decisión de Sebastián o quedan fuera de las maquetas. Las fichas 05–13 y `17` están en `mockups/manifest.json`, pero sus PNG nunca se versionaron en `mockups/out/`. No se añadieron para no meter diez binarios nuevos; se pueden generar con `node scripts/render.mjs ficha`.
