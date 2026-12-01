# Ficha de melena de león rediseñada · Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** reescribir `especies/melena-de-leon.html` según el diseño aprobado. Shiitake y eryngii no cambian en esta fase.

**Arquitectura:** HTML estático escrito a mano. Los estilos nuevos van en un archivo propio, con selectores limitados a `.sheet-v2`, para que las otras dos fichas no cambien. La interacción se añade en `editorial.js` como mejora progresiva. Las pruebas existentes separan las fichas rediseñadas (`melena-de-leon`) de las antiguas.

**Tecnología:** HTML, CSS y JS sin dependencias; Playwright (de `field-os-simulador/setas-os/node_modules`) para las pruebas; Pillow para convertir la lámina.

**Spec:** `docs/superpowers/specs/2026-11-29-fichas-especie-design.md`. Vista previa aprobada: claude.ai/artifact/F5bieMmzVEJM3YPDWWbmjD, versión 4. Es la referencia visual y de textos; su HTML está en `scratchpad/lamina/index.html` de la sesión, no en el repositorio.

## Restricciones globales

- Voz: sin tuteo, acciones en infinitivo; sin «premium» ni «gourmet» (guía §3, voz v2.6).
- No afirmar cosecha, catas ni tiempos propios. Se conservan «Perfil general de referencia; no es una cata de nuestra cosecha» y «Receta en desarrollo; cantidades, tiempos y rendimiento pendientes de prueba».
- Cada dato nuevo lleva `<sup><a href="#fuente-n">`. Las fuentes 1–11 conservan su número y las nuevas empiezan en `fuente-12`.
- Anclajes que deben existir: `#cocina #cortes #cambios #receta #tradicion #conservacion #identidad #vida #historia #curiosidades #nutricion #fuentes #fuentes-title #preguntas #secciones #explore-title`, más todos los `#fuente-n` citados.
- Sin JS: todo se lee. Los `<details>` van abiertos en el HTML y `editorial.js` los cierra.
- Objetivos táctiles de al menos 44 × 44 px y foco visible.
- No cambia el aspecto de `especies/shiitake.html` ni de `especies/eryngii.html`.

## Foco de revisión

1. **Llegar por un enlace antiguo** (`#historia`, `#curiosidades`, `#vida`, `#cortes`): el destino es visible y no queda bajo la barra fija.
2. **Pulsar un rótulo de la lámina en móvil**: la fila correspondiente queda resaltada y visible, y no desborda a 320 px.
3. **Imprimir**: salen la lámina, los usos, las tarjetas y las fuentes, y no sale la barra de secciones.
4. **Las otras dos fichas**: siguen pasando las mismas pruebas que hoy.
5. **Enlace de cita dentro del plegado** (`#fuente-12` desde «En la sartén»): abre «Fuentes» y llega a la referencia.

---

### Tarea 1: Fuentes para la técnica y los errores

**Archivos:**
- Crear: `docs/public-species-melena-sources-2026-11.md`

**Interfaces:**
- Produce: la lista de fuentes 12+ (título, URL y qué respalda cada una), que usa la tarea 4.

- [ ] **Paso 1: Comprobar cada afirmación nueva de la vista previa contra una fuente**

  Afirmaciones que hay que respaldar:
  - (a) dorar en una sola capa, sin amontonar;
  - (b) la sartén llena cuece al vapor;
  - (c) prensar la melena mientras dora;
  - (d) terminar con salsa o enharinado tras el primer dorado (ya respaldado por `fuente-10`);
  - (e) cortarla fina hace que se pierda.

  Para (a) y (b), usar el PDF de USDA AMS «Simple Sautéed Mushrooms», que ya citan `especies/shiitake.html` y `especies/eryngii.html` (`fuente-11` en esas fichas). Para (c) y (e), buscar fuentes Tier 1–3 con el agente `web-fetch` y `WebSearch`. Se prefieren fuentes institucionales; un productor (Smallhold, por ejemplo) vale si se cita como receta de productor.

- [ ] **Paso 2: Escribir el registro**

  Tabla con columnas: afirmación · fuente · URL · cita breve o paso · decisión (usar / reformular / quitar). Lo que quede sin fuente se quita, o se reformula como propuesta del recetario con enlace a `/recetas-melena#melena-posta` y el aviso «pendiente de prueba».

- [ ] **Paso 3: Commit**

```bash
git add docs/public-species-melena-sources-2026-11.md
git commit -m "docs: fuentes para técnica y errores de la ficha de melena"
```

### Tarea 2: Lámina en alta resolución

**Archivos:**
- Crear: `assets/species-plates/melena-de-leon.webp` (1122 × 1402, transparencia, calidad 82)
- Crear: `assets/species-plates/melena-de-leon-600.webp` (600 × 750)

**Interfaces:**
- Produce: `<img src="/assets/species-plates/melena-de-leon.webp" srcset="/assets/species-plates/melena-de-leon-600.webp 600w, /assets/species-plates/melena-de-leon.webp 1122w" sizes="(max-width: 820px) 92vw, 46vw" width="1122" height="1402">`

- [ ] **Paso 1: Convertir** `outputs/imagenes-alpha/melena-de-leon-alpha.png` con Pillow (`Image.LANCZOS`, WebP con alfa).
- [ ] **Paso 2: Verificar** con `python3 -c "from PIL import Image; print(Image.open('assets/species-plates/melena-de-leon.webp').size)"`. Resultado esperado: `(1122, 1402)`. Cada archivo debe pesar menos de 350 KB.
- [ ] **Paso 3: Commit** de los dos archivos.

### Tarea 3: Pruebas de la nueva estructura (deben fallar)

**Archivos:**
- Modificar: `scripts/quality/check_public_species.cjs`
- Modificar: `scripts/quality/check_species_ui.cjs`

**Interfaces:**
- Produce: `const redesigned = new Set(['melena-de-leon']);` al inicio de cada script. Las aserciones actuales de lámina, índice y `#historia` como `<details>` se ejecutan solo si `!redesigned.has(slug)`.
- Consume (marcado que define la tarea 4): `.sheet-v2`, `.plate-call[data-part]`, `.plate-tag[data-part]`, `#cortes .plate-use[data-part]` con id `uso-<part>`, `.micelar-cards > article`, `#preguntas details`.

- [ ] **Paso 1: Añadir a `check_public_species.cjs` las aserciones de la ficha rediseñada** (dentro del bucle de anchos):

```js
if (redesigned.has(slug)) {
  assert.equal(await page.locator('.sheet-v2').count(), 1);
  assert.equal(await page.locator('[data-point], .sheet-guide, .cuts').count(), 0, 'old plate, index and cut diagrams removed');
  assert.equal(await page.locator('.plate-call').count(), 3);
  assert.equal(await page.locator('.plate-tag').count(), 3);
  assert.equal(await page.locator('#cortes .plate-use').count(), 3);
  for (const target of await page.locator('.plate-call, .plate-tag').all()) {
    const box = await target.boundingBox();
    assert.ok(box.width >= 44 && box.height >= 44, `${slug} plate target under 44px at ${width}`);
  }
  await page.locator('.plate-call[data-part="dientes"]').click();
  assert.equal(await page.locator('#uso-dientes').evaluate(n => n.classList.contains('is-active')), true, 'callout highlights its row');
  assert.equal(await page.locator('.plate-call[data-part="dientes"]').evaluate(n => n.classList.contains('is-active')), true);
  assert.ok(await page.locator('.micelar-cards > article').count() >= 3);
  assert.equal(await page.locator('#identidad details').count(), 0, 'species stories are not folded');
  assert.deepEqual(await page.locator('.editorial-toc a').evaluateAll(a => a.map(n => n.getAttribute('href'))), ['#cocina', '#conservacion', '#identidad', '#fuentes']);
}
```

  En el bloque de impresión, cuando `redesigned.has(slug)`, se sustituye la aserción de `[data-plate-note]` por `assert.ok(await page.locator('#cortes .plate-use').first().isVisible())`. En el bloque sin JS, se sustituyen las aserciones de `[data-plate-note]` y `[data-point]` por `assert.equal(await staticPage.locator('#cortes .plate-use:visible').count(), 3)`, y la de `.taxonomy dd` por `#taxonomia dd`. Se añade `'historia', 'cortes'` a la lista de fragmentos antiguos.

- [ ] **Paso 2: Adaptar `check_species_ui.cjs`.** Cuando `redesigned.has(slug)`:
  - se omiten el clic en `a[href="#preguntas"]` de la barra y en `.sheet-guide a[href="#receta"]`;
  - se comprueba en su lugar que `#preguntas` existe y que `#receta .editorial-recipe-entry` es visible tras ir a `#receta`;
  - en `#historia`, se comprueba `isVisible()` en lugar de `.open` y del conmutador por teclado;
  - `.quick-facts` debe seguir antes que `#identidad`.

- [ ] **Paso 3: Ejecutar y ver que fallan**

```bash
(cd field-os-simulador/setas-os && npm ci)
python3 scripts/serve_public_website.py --help   # confirmar los flags de puerto y origen
```

  Arrancar el servidor en el puerto 4187 en modo origen y ejecutar `CHROMIUM_EXECUTABLE_PATH=/opt/pw-browsers/chromium node scripts/quality/check_public_species.cjs`. Si esa ruta no existe, usar el ejecutable que indica el hook de inicio de la sesión. Resultado esperado: fallo en `melena-de-leon` con `.sheet-v2` count 0.

- [ ] **Paso 4: Commit** de los dos scripts: «test: pruebas de la ficha de melena rediseñada».

### Tarea 4: HTML de la ficha

**Archivos:**
- Modificar: `especies/melena-de-leon.html`. Se mantienen el `<head>`, el `masthead`, `.editorial-utility` (con `#print-editorial` y `.section-skip`) y el pie; se reescribe `<article>`.

**Interfaces:**
- Consume: lámina (tarea 2) y fuentes 12+ (tarea 1).
- Produce el marcado (los nombres los usan las tareas 3, 5 y 6):
  - `<article class="species-sheet editorial-sheet sheet-v2">`
  - `.editorial-toc#secciones`, con cuatro enlaces: Cocina `#cocina` · Guardar `#conservacion` · «Monje de montaña» `#identidad` · Fuentes `#fuentes`.
  - Cabecera `.v2-hero`:
    - `figure.v2-plate` con la imagen;
    - tres `a.plate-call[data-part][href="#uso-<part>"]`, con `--x`/`--y`, la clase `is-right` cuando se ancla a la izquierda, y dentro `<span>Parte → <b>uso</b></span>`;
    - tres `a.plate-tag[data-part]`, que enlazan a `#identidad` o `#vida`;
    - columna de texto: `h1#editorial-title`, `.editorial-latin`, `p.hero-lead` con `fuente-1`, `dl.quick-facts` (Sabor · Textura · Mejor uso), `dl#cortes > div.plate-use#uso-<part>[data-part]`, `p.plate-key` y los dos enlaces actuales.
  - Partes y posiciones (%, de la vista previa):
    - cocina: `cuerpo` 20/26 is-right (tajadas), `dientes` 50/64 is-right (hebras), `corte` 86/50 (piezas);
    - grises: `primordio` 21/6, `joven` 69/11, `bloque` 23/76.
  - `section#cocina`, con:
    - `h2` «Prensada y dorada» y `p#cambios`;
    - `ol.v2-steps` (técnica);
    - `aside.v2-errors`;
    - `div.recipe-feature#receta`, con el `.editorial-recipe-entry` actual y un enlace `a[href="/recetas-melena"]`;
    - `p#tradicion`;
    - `div.v2-keep#conservacion`.
  - `section#identidad`, con:
    - `p.label` «Del mundo micelar» y `h2` «Una seta con nombre de monje de montaña»;
    - `div.micelar-cards`, con `article#historia.is-main` (ilustración `/assets/species-stories/melena-de-leon.png`), `article#curiosidades` (erizo), `article#dientes` (sin láminas) y `article#vida` (madera);
    - enlace a `/mundo-micelar`.
  - `section#preguntas.v2-more`, con `details#taxonomia` (lleva `dl` y la clase `taxonomy`), `details#nutricion-detalle` con `section#nutricion` dentro (tabla actual sin cambios) y `details#fuentes.editorial-sources`, que contiene `#fuentes-title`.
  - `.sheet-footer` y `section.explore` sin cambios.

- [ ] **Paso 1: Escribir el `<article>`** con los textos de la vista previa v4, aplicando la tarea 1: quitar «Cortarla fina» si no tiene fuente y citar `fuente-12` y siguientes donde corresponda. Los textos de las tarjetas solo condensan lo que ya está en la ficha y conservan sus citas. Las fuentes 1–11 se copian sin cambios y las nuevas se añaden al final. «Fuentes y notas de lectura» actualiza el número de referencias.
- [ ] **Paso 2: Validar** con `python3 -c "import html.parser,sys; html.parser.HTMLParser().feed(open('especies/melena-de-leon.html').read())"` y comprobar que no hay IDs duplicados: `grep -o 'id="[^"]*"' especies/melena-de-leon.html | sort | uniq -d`. Resultado esperado: salida vacía.
- [ ] **Paso 3: Commit**: «feat(web): ficha de melena con lámina de usos, cocina y mundo micelar».

### Tarea 5: Estilos `.sheet-v2`

**Archivos:**
- Crear: `species-sheet-v2.css`
- Modificar: `commercial.css`, para añadir `@import "species-sheet-v2.css";` justo después de `@import "species-editorial.css";`

**Interfaces:**
- Consume: las clases de la tarea 4.
- Todos los selectores empiezan por `.editorial-page .sheet-v2`.

- [ ] **Paso 1: Escribir los estilos** a partir de la vista previa v4, con los tokens existentes (`--line`, `--moss`, `--surface`, `--ink`, `--mono`, `--sans`) y sin colores sueltos salvo el resaltado, que usa `color-mix(in srgb, var(--coral, #B8614D) 12%, transparent)`.
  - `.plate-call` y `.plate-tag`: el área táctil mide al menos 44 × 44 px; la caja visible es el `span` interior; `:focus-visible` con contorno musgo.
  - Puntos de corte: ≤ 820 px en una columna (título, lámina, usos); ≤ 480 px con rótulos a 11 px.
  - `@media print`: sin barra, lámina a 60 % de ancho y tarjetas en una columna.
- [ ] **Paso 2: Ejecutar** `node scripts/quality/check_public_species.cjs`. Resultado esperado: pasan las aserciones de desbordamiento, 44 px e impresión para melena. Las de resaltado siguen fallando hasta la tarea 6.
- [ ] **Paso 3: Commit**.

### Tarea 6: Resaltado entre lámina y usos

**Archivos:**
- Modificar: `editorial.js`

**Interfaces:**
- Produce: `linkPlateParts(sheet: Element): void`, que se llama una vez por cada `.sheet-v2`. Al hacer `click`, `mouseenter` o `focus` sobre cualquier `[data-part]`, pone `is-active` en todos los elementos de esa ficha con el mismo `data-part` y lo quita del resto. Al hacer `mouseleave` lo quita. El `click` sobre `.plate-call` no impide la navegación al ancla.

- [ ] **Paso 1: Implementar** `linkPlateParts` dentro del IIFE, después del bloque `.editorial-plate`. Sin `[data-part]` no hace nada.
- [ ] **Paso 2: Ejecutar ambas pruebas**

```bash
node scripts/quality/check_public_species.cjs
node scripts/quality/check_species_ui.cjs
node scripts/quality/check_public_website.cjs
```

  Resultado esperado: `"result":"passed"` en la primera, `PASS:` en la segunda y sin errores en la tercera, que exige `#cocina a[href="/recetas-melena"]`, al menos 6 `.editorial-sources li`, 2 `.editorial-other` y `#curiosidades` visible en impresión.

- [ ] **Paso 3: Commit**.

### Tarea 7: Verificación final y entrega

- [ ] **Paso 1: Capturas** a 1366 y 390 px de `/especies/melena-de-leon` y de las otras dos fichas, para confirmar que no cambiaron. Medir `document.body.scrollHeight`: en escritorio la meta orientativa es de unos 3.000 px.
- [ ] **Paso 2:** `git diff --check`, y `python3 scripts/export_public_website.py` con el comprobador `node scripts/quality/check_public_export.cjs` (o el que indique `docs/public-website.md`), para confirmar que la exportación incluye `species-sheet-v2.css` y la lámina.
- [ ] **Paso 3: Push** de la rama y resumen para Sebastián: altura antes y después, capturas, fuentes nuevas y lo que se quitó por falta de fuente.
