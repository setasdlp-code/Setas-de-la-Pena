# Relatos ilustrados de especies

Goal: ampliar las tres fichas e ilustrar su relación con nombres y ecología.
Scope: tres HTML, species-editorial.css, assets/species-stories y este documento; sin JS, recetas, KB ni Setas OS.
Baseline: main 3b78ddd8; rama codex/species-illustrated-stories inicialmente limpia.
Owner: Codex, un agente. Mode: implement + verify + deliver.
Authority: continuación del flujo commit/push/PR/deploy autorizado; merge requiere aprobación humana.
Acceptance: fuentes, procedencia visible, imágenes cargadas y lectura responsive/impresión, exportación íntegra.

## Procedencia y evidencia

Las tres imágenes son originales contemporáneos generados con IA el 18 de noviembre de 2026. No son reproducciones antiguas ni láminas de identificación. Se conservan originales en generated_images del entorno y copias en assets/species-stories. La imagen de eryngii se corrigió para situar el cuerpo fructífero sobre el suelo. Su corte es conceptual y sin escala; la rama de shiitake no identifica una especie precisa y el adorno de melena es una interpretación, no vestuario documentado.

- Shiitake: Cornell y Clark, ya citados en la ficha, apoyan shii + take y el cultivo en madera. Tier 1/2, confianza alta para esos textos. Se añade MK&G, Mizoguchi Gekkō, Shiitake: Eine Übersicht (1872), inventario IE1899.76: https://www.mkg-hamburg.de/sammlung/objekt/shiitake-eine-ubersicht/IE1899.76/mkg-e00136966. Tier 2, catálogo institucional, confianza alta para técnica, fecha y motivos (shiitake, troncos, hojas). La ficha no ofrece reproducción digital disponible; se enlaza, sin reutilizar su imagen.
- Se encontró también Hyuga shiitake, Kuniyoshi, 1852 (British Museum 2008,3037.02138): Commons marca dominio público, pero la procedencia declara CC BY-NC-SA. No se reutiliza esa reproducción en la web comercial. No es prueba de la especie de árbol shii.
- Melena: Kew, MAFF y Japan Tourism Agency, ya citados, apoyan morfología, nombres y comparación con adornos yamabushi. Tier 2, confianza alta para esos datos; la imagen no demuestra consumo histórico o efectos sobre la meditación.
- Eryngii: Dai y colaboradores (2019), ya citado, apoya asociación con Apiaceae, Eryngium/Ferula y variedades. La ilustración esquemática no representa mediciones ni un protocolo de cultivo.


Evidence: fichas y bibliografías actuales, MK&G IE1899.76, pruebas check_public_species.cjs y exportador público.
GitHub: PR nuevo; sin issue. Stop when: fichas ilustradas comprobadas, PR listo y publicación HTTPS verificada.

Verificación: fichas fuente y exportadas, 15 disposiciones y seis recorridos por ejecución, sin errores de navegador; exportación, 84 comprobaciones sin errores. Las tres figuras móviles se revisaron visualmente.
Entrega del paquete: 60 comprobaciones sin errores; diff --check correcto. Paquete completo de 352 archivos.


## Cambio del 30 nov 2026 · melena de león

En la tarjeta principal de «Del mundo micelar», la ilustración generada con IA se sustituye por un grabado histórico en el que los pompones de la *yuigesa* se ven en primer plano: Tsukioka Yoshitoshi, *Ichikawa Danjūrō IX como Musashibō Benkei en «Kanjinchō»* (1890), tríptico ōban, Art Institute of Chicago, n.º 1984.569, Frederick W. Gookin Collection. El museo lo marca como dominio público y publica la imagen con CC0 (API `api.artic.edu/api/v1/artworks/102620`, consultada el 30 nov 2026). Copia en `assets/species-stories/melena-de-leon-benkei-yoshitoshi.webp`: detalle de 1180 × 780 recortado de la imagen IIIF del museo a 1686 px de ancho. Se descartó antes *Kani Yamabushi* de Tsukioka Kōgyo (1898, AIC 154961) porque los pompones se ven pequeños. `melena-de-leon.png` se conserva en el repositorio, sin uso en la ficha.


## Lámina completa de melena de león (30 nov 2026)

`assets/species-plates/melena-de-leon.webp` (1122 × 1402) y `melena-de-leon-600.webp` se convierten, sin retocar el dibujo, de `outputs/imagenes-alpha/melena-de-leon-alpha.png`, la lámina del proyecto ya presente en el repositorio (añadida en `03c567c`). Es la misma lámina de la que salen los recortes de 350 px de `08_brand/ds-2026/assets/img/species/`. Su origen y licencia no figuran en el repositorio: hay que confirmarlo antes de publicar la ficha fuera del equipo.


## Eryngii: lámina de Dumée (1 dic 2026)

En la tarjeta principal de «Del mundo micelar», la ilustración generada con IA (`eryngii.png`, que se conserva sin uso) se sustituye por la lámina 30, «Racines du chardon Roland · Pleurote de l'Eryngium — Pleurotus Eryngii», de Paul Dumée, *Nouvel atlas de poche des champignons comestibles et vénéneux*, vol. 1, París, Léon Lhomme, 1912. Fuente: escaneo de Internet Archive `nouvelatlasdepoc01dume` (PDF, p. 78), marcado `possible-copyright-status: NOT_IN_COPYRIGHT`; la copia de Wikimedia Commons (Pl. 30, BHL3894972) lleva la Public Domain Mark 1.0. Dumée murió en 1930; Project Gutenberg atribuye las láminas a Aimé Bessin (m. 1942). Copia en `assets/species-stories/eryngii-dumee-1912.webp`: recorte 3:2 de 1590 × 1060 px. No es de la época de De Candolle (1815) ni de Quélet (1872); el pie lo fecha en 1912.


## Shiitake: ilustración del viento (1 dic 2026)

No se encontró una estampa histórica de shiitake con reutilización verificada: el grabado de Mizoguchi Gekkō (1872, MK&G Hamburgo, IE1899.76 e IE1896.351) no está digitalizado para reutilizar, y la hoja de Shibata Zeshin del AIC (49328) no identifica la especie. La tarjeta principal usa una ilustración nueva generada con IA (GPT) a partir de un prompt del 1 dic 2026: shiitake sobre troncos caídos en un bosque de cedros, con el viento llevando esporas, en estilo de grabado japonés sin firma ni sello. Copia en `assets/species-stories/shiitake-viento.webp` (1536 × 1024). El pie la identifica como generada con IA. `shiitake.png` se conserva sin uso.


## Láminas completas de shiitake y eryngii (1 dic 2026)

`assets/species-plates/shiitake.webp` (1122 × 1402) y `eryngii.webp` (1254 × 1254), con sus versiones de 600 px, se convierten sin retocar de `outputs/imagenes-alpha/shiitake-alpha.png` y `outputs/imagenes-alpha/seta-de-cardo-alpha.png` (añadidas en `03c567c`). Como la de melena, su origen y licencia no figuran en el repositorio: hay que confirmarlos antes de publicar las fichas fuera del equipo.

## Maqueta de gráfica de registros (3 dic 2026)

`08_brand/ds-2026/brand-kit/assets/grafica-registro-ejemplo.svg` (960 × 660): SVG dibujado por código por el diseñador de marca (Claude) el 3 dic 2026, sin IA de imagen ni material de terceros. Los datos son inventados y la propia imagen lo rotula «Datos de ejemplo · no son registros del cultivo». Sirve solo como referencia de estilo en el manual (guía §9, «Gráficas de registros»); no se publica en la web. Las láminas de proceso que se generen a partir de [`brand/laminas-proceso-encargos.md`](brand/laminas-proceso-encargos.md) se registran aquí, una entrada por lámina, con modelo, prompt completo, fecha y aprobación.
