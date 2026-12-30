---
title: Changelog — Knowledge Base Setas de la Peña
document_id: DOC-0047
category: meta
load_priority: selective
version_format: YYYY-MM-DD | TYPE | Description
last_reviewed: 2026-12-25
status: active
---

# CHANGELOG

Registro cronológico de cambios significativos a la knowledge base, equipos, SOPs, especies activas y arquitectura del sistema. No registra eventos de producción individuales (esos van en batch logs). Registra cambios que afectan cómo opera el proyecto.

**Tipos de entrada:**
- `[ARCH]` — Cambio de arquitectura o documento estructural
- `[EQUIP]` — Adición, retiro o reconfiguración de equipo
- `[SOP]` — Nuevo SOP o modificación de procedimiento existente
- `[SPECIES]` — Cambio de estado de especie (activar, retirar, agregar)
- `[DECISION]` — Decisión operacional mayor (ver también DECISIONS.md)
- `[KB]` — Adición o modificación de documento en knowledge base
- `[BIZ]` — Cambio de proveedor, precio, cliente, o condición de mercado

---

## 2026

### 2026-12-30

| Tipo | Descripción |
|---|---|
| [KB] | Renumerado a **DOC-0200** `09_research/clases_termicas_induccion_shiitake_2026-12-25.md`. Se fusionó con DOC-0179, que ya pertenecía desde el 2026-12-22 a `09_research/composicion_ingredientes_placeholder_2026-12-22.md`; este conserva su número. Se actualizaron las referencias. Sin cambios de contenido ni de parámetros. |

### 2026-12-25

| Tipo | Descripción |
|---|---|
| [KB] | **Cerrados los 18 avisos de cita.** Cada cifra atribuida a un artículo lleva ahora la página, tabla o sección donde se leyó, verificada abriendo la fuente (mantenimiento de evidencia, DEC-035). Ubicaciones nuevas en este lote: paper_022 (§2.1), paper_023 (resumen p. 467), paper_024 («Preparation of cultivation media» y tabla 1, p. 419), paper_006 (§3.4 p. 32, §3.5.1 pp. 34 y 37, §3.2 p. 23) y paper_007 («Condiciones de cultivo», p. 78). Ningún valor cambia. |
| [KB] | **Tres correcciones de fondo que obligó a hacer la lectura de las fuentes.** (a) `03_spawn/grain_spawn.md` daba la dosis de Cenicafé como un rango único de «3,6–7,5 %»; son **dos casos distintos**: 3,6 % con semilla comercial (36 g por kg de sustrato estéril) y 5–7,5 % para quien produce su propia semilla. El lote 1 compra semilla comercial, así que la cifra comparable es 3,6 %. `02_substrates/substrate_library.md` ya lo distinguía bien, de modo que los dos documentos se contradecían. (b) `02_substrates/supplementation.md` describía el 0,6 % de calcio de Cenicafé como «el porcentaje mínimo usado»; la fuente dice que con cantidades «superiores a 0,6% se estabiliza la producción» y recomienda añadir al menos esa cantidad, que es un piso recomendado, no un uso observado. Se conserva la advertencia de que no es un mínimo demostrado. (c) El 5 % de paper_023 es de **spawn suplementado** (fórmulas F1 y F2, con salvado o paja en polvo más turba y CaSO₄), no de spawn de grano simple, lo que cambia con qué se puede comparar. |
| [KB] | Resueltas dos dudas que la KB tenía marcadas como «confirmar» en la tabla de dosis: la base del 2 % de paper_022 **no la declara el propio artículo**, y el 3 % de paper_024 sí está declarado, en peso húmedo. Añadidas a la bibliografía las fichas de paper_023 y paper_024, que se citaban en cinco documentos canónicos cada una sin tener entrada, y completada la de paper_006 con sus secciones y la advertencia de que las páginas vienen de pies impresos que la extracción deja en parte ilegibles. |
| [ARCH] | Corregido un error de categoría de la comprobación de citas: exigía página o tabla también a los `ARK-NNN`, que son entradas del registro interno de investigación (`09_research/active_research_knowledge.md`) y no fuentes bibliográficas. Ahora solo mira `paper_NNN`. |
| [KB] | Se incorpora [DOC-0200](09_research/clases_termicas_induccion_shiitake_2026-12-25.md) para reunir las clases térmicas, las comparaciones de inducción y el registro de primordios y BE. Se enlaza desde la ficha de especie, las preguntas abiertas y el registro ARK para facilitar su recuperación. Se actualiza la evidencia de golpeo en la verificación de la guía. Cambio de interpretación de investigación, sin cambios de consignas, SOP ni decisiones. |
| [KB] | **Colisión de identificadores bibliográficos, error introducido el 2026-12-24 y corregido hoy.** Los cuatro `paper_NNN` asignados ese día chocaban con artículos que ya existían: `paper_030` (Xu et al. 2024), `paper_031` (Qiu et al. 2024), `paper_032` (Han et al. 2026) y `paper_033` (Dong et al. 2025), todos citados desde informes de agosto. Una cita a esos identificadores resolvía a dos artículos distintos. Renumerados **solo los cuatro intrusos**, a `paper_040` (Zhang et al. 2024), `paper_041` (Maki et al. 2001), `paper_042` (Zăgrean et al. 2017) y `paper_043` (Park et al. 2018), en sus 25 citas. Las citas de los artículos previos no se tocan. |
| [ARCH] | `scripts/quality/audit_kb.py` comprueba que ningún `paper_NNN` o `ARK-NNN` esté asignado a dos entradas de la bibliografía. Va a `errors`, así que **hace fallar la validación**: un identificador duplicado es un defecto, no un juicio. Sobre la bibliografía anterior detecta las cuatro colisiones. Dos pruebas nuevas, incluida una que confirma que repetir el id dentro de una misma entrada (`[paper_006 / paper_006]`) no es colisión. |
| [KB] | Ubicación registrada para los cuatro avisos de cita del grupo térmico del lote 1 (mantenimiento de evidencia, DEC-035). paper_040: §2.4.1 y ecuaciones (9)–(10). paper_041: resumen p. 170 y figuras 3 y 4. paper_042: resumen. paper_043: resumen en inglés p. 177. Ningún valor cambia. |
| [KB] | Dos matices que la lectura de las fuentes obligó a corregir. **paper_040:** el límite de ~2 °C sobre el aire no es un resultado medido sino una observación empírica que los autores imponen al modelo como penalización, así que pesa menos como evidencia contraria de lo que la KB daba a entender; corregido en `01_species/lentinula_edodes.md`, `01_species/pleurotus_ostreatus.md`, `04_facility/incubation.md`, `metadata/species.yaml` y DOC-0176. **paper_041:** la medida fue peso seco en cultivo líquido sumergido, y los pies de las figuras 3 y 4 dicen «in PDA», que contradice los métodos del propio artículo; registrado en DOC-0177. De paper_042 y paper_043 solo se consultó el resumen, y así queda dicho. |
| [ARCH] | La comprobación de citas acepta el resumen como ubicación, pero solo pegado a la cita. Una primera versión lo aceptaba suelto en la frase y silenció un aviso real: una línea de `hericium_erinaceus.md` dice justamente que el resumen **no** trae las condiciones ambientales y que vienen del texto completo, sin ubicación. Prueba nueva para ese caso. |
| [ARCH] | `scripts/quality/audit_kb.py` avisa de **cifras atribuidas a un artículo sin registrar dónde se leyeron** (página, tabla, figura o sección). Responde al error que este repositorio cometió tres veces sobre el mismo parámetro: una cifra atribuida a `paper_026` que ese artículo no contiene. No lee el PDF; exige que alguien anote la ubicación. Acotado para no hacer ruido: solo `01_species/` a `07_business/` y `metadata/`, solo cifras con unidad, cifra y cita en la misma frase (salvo cita en encabezado o entradilla, que cubre la línea), y no avisa de las frases que declaran que la cifra no está en el artículo. Un `§` que apunta a un documento del repositorio no cuenta como ubicación. Informativo, no bloquea la CI. 18 avisos sobre el árbol actual; sobre el árbol anterior al 2026-12-24 marca la atribución errónea del delta en los cinco sitios donde estaba. Seis pruebas nuevas, 14 en total. |
| [KB] | Corrección verificable (DEC-026) que la comprobación anterior detectó: `metadata/species.yaml`, ficha de *P. ostreatus*, seguía diciendo que el techo de núcleo de 28 °C sale del «delta mínimo documentado (4, paper_026)». La corrección del 2026-12-24 cubrió la ficha de *L. edodes* y los documentos en prosa, pero se saltó esta línea. **Ningún valor cambia:** 28, 24 y 4 siguen igual; se corrige la atribución y se anota que para esta especie no hay fuente propia. |
| [KB] | `06_operations/arranque_lote1_checklist.md` corregido en dos puntos. El spawn figuraba como «0» en Bodega, pero `metadata/consumables.yaml` no registra ninguna entrada de spawn: la ausencia no es un cero medido. Y se añade un hallazgo del barrido de inventario: los pellets, la cascarilla de arroz y el carbonato tenían **conteo verificado el 2026-08-14** y el 2026-11-02 una lista de compra sin verificar los sustituyó dejando vacío el campo de verificación (pellets de 3 paquetes a 1 kg, cascarilla de 15 a 5 kg, carbonato de 1 a 4 kg). El valor vigente es el de menor respaldo, lo que contradice la regla de `AGENTS.md` de no elegir un valor por recencia. El faltante de pellets de la hoja descansa sobre ese registro. |
| [ARCH] | `audit_kb.py`: un `.yaml` de `metadata/` con solo comentarios rompía la auditoría con `TypeError`. Corregido con un valor por defecto. Fallo anterior a este cambio. |

### 2026-12-24

| Tipo | Descripción |
|---|---|
| [KB] | Tercera colisión de `document_id` al fusionar `main`, y la primera que se resuelve con la reserva: `main` tomó DOC-0178 para `09_research/propuesta_lote1_escalonado_2026-12-24.md`, que esta rama ya usaba en la auditoría de vacíos de parámetros. La auditoría pasa a **DOC-0180**, el primer id de su bloque reservado, en vez de otro «máximo + 1» que volvería a chocar. Es la cuarta numeración del mismo documento (0171 → 0175 → 0178 → 0180) y, salvo que alguien escriba en su bloque, la última. La propuesta de `main` conserva DOC-0178. También corregida la entrada del 2026-12-24 sobre `06_operations/arranque_lote1_checklist.md`, que citaba DOC-0178 cuando el archivo lleva DOC-0175: una cita a un id que existe pero no es el suyo, que `check_kb_links.py` no puede detectar. |
| [ARCH] | `check_kb_links.py` saca del registro de bloques los identificadores que nombran un límite —el epoch, los extremos de cada bloque y el siguiente al final— en vez de llevarlos en una lista escrita a mano, para que reservar un bloque no obligue a editar el verificador. Citar «DOC-0180–DOC-0199» al explicar un rango dejó de contar como enlace roto; un id inexistente que no es límite se sigue reportando, y dos pruebas lo fijan. |
| [ARCH] | Primer bloque reservado bajo DEC-036: DOC-0180–DOC-0199 para `claude/youthful-einstein-9i7izn`. La rama no tiene documentos en ese rango todavía; la reserva existe para que cualquier otra que parta de este commit vea el bloque tomado y arranque en DOC-0200. |
| [ARCH] | DEC-036: los `document_id` se asignan desde un bloque reservado por rama. Hasta DOC-0179 el número salía de «máximo visible + 1», y como cada rama ve un máximo distinto, dos ramas que escriben a la vez eligen el mismo: en diciembre los mismos dos documentos chocaron dos veces y hubo que renumerarlos, con 35 referencias cada vez, contra §11.2 del estándar. Desde DOC-0180, `scripts/quality/reserve_id_block.py` reserva bloques de 20 en `00_project/id_blocks.yaml` (`--next` da el siguiente id libre, `--verify` compara los documentos nuevos de la rama contra su bloque, `--list` muestra las reservas) y `check_repository.py` rechaza cualquier id desde el epoch fuera de un bloque, los bloques solapados y los anteriores al epoch. Un bloque no se libera ni se reasigna nunca, ni agotado ni a medio usar (§11.3). Lo ya asignado no se toca: DOC-0179 y anteriores quedan como están. Excepción registrada en §11.8 y documentada en §11.9 del estándar (v1.5); `EDITORIAL_GUIDELINES.md` v1.5 dice de dónde sacar el número al crear un documento. 11 pruebas en `test_reserve_id_block.py`, en `run.sh`. Lo que no resuelve: dos ramas que reserven el mismo bloque desde el mismo commit chocan en el registro, pero eso es un conflicto de texto que se arregla moviendo una reserva, no renumerando documentos. Cierra F09. |
| [KB] | Barrido de consistencia numérica sobre la ruta de ejecución del lote 1 (DOC-0162, DOC-0127, DOC-0122, DOC-0128). Concuerdan: masa por bloque (2,0 kg de sustrato + 200 g de spawn = 2,2 kg), tasa de inóculo del 10 % en ambas escalas, relación de agua (0,5616 kg por kg de sustrato seco, idéntica en las dos recetas) y ciclo de esterilización (121 °C, 90–120 min, 15 psi). **Una divergencia real:** la ficha de ejecución daba la fructificación en 15–21 °C, por encima de la banda canónica de 12–18 °C para cepa de clase media (8–14 °C si es fría) de `01_species/lentinula_edodes.md` y `metadata/species.yaml`, sin declararlo; con la clase térmica de la cepa desconocida (DEC-019), 21 °C sería apostar a cepa de clase alta. La fila ahora nombra la banda canónica y remite la resolución a la especificación de etapa. La fila de colonización aclara que para este lote rige el piloto de 22 °C con banda 20–24 °C (DOC-0122), no los 20–25 °C del manual. Ningún valor canónico cambia. |
| [ARCH] | `scripts/quality/audit_kb.py` avisa cuando un documento de la ruta de ejecución (`06_operations/`, `04_facility/`) cita una banda por encima del techo canónico de su especie sin declarar la divergencia. Acotado a propósito: exige que el rango esté junto al nombre de la etapa, para no emparejarlo con la etapa equivocada en líneas que citan varias, y excluye `09_research/` y el CHANGELOG, que citan condiciones ajenas o historia. Informativo, no bloquea la CI. Tres pruebas nuevas, incluida la que reproduce la divergencia corregida arriba. |
| [KB] | Cerrada la procedencia del techo de núcleo de 28 °C, que figuraba como `heuristic_unsourced` en `metadata/species.yaml` (mantenimiento de evidencia, DEC-035). Nueva ficha `09_research/limites_termicos_micelio_shiitake_2026-12-24.md` (DOC-0177) con literatura primaria: Maki et al. 2001 (paper_031, 34 cepas) dan óptimo de 25–28 °C y 37 °C como extremadamente desfavorable; Zăgrean et al. 2017 (paper_032) dan 24–30 °C con las cepas más rápidas a 30 °C; Krishnen 2001, 25 °C en seis de siete cepas; la patente GNA01, óptimo de 17–23 °C; Park et al. 2018 (paper_033, 26 cepas silvestres) no hallan correlación significativa entre temperatura y crecimiento. **El valor no cambia:** 28 °C pasa de «heurística sin fuente» a «límite de control dentro del óptimo in vitro publicado». Queda explícito que esto **no** autoriza subir la consigna de aire, porque son medidas en agar y caldo, no de salud de un bloque de 2,0 kg. Registrado también en `01_species/lentinula_edodes.md` y en la ficha de verificación web del 2026-10-25, que solo había encontrado una patente. Tres fuentes añadidas a la bibliografía. |
| [KB] | SH20 recibe un anclaje de rendimiento: Park et al. 2018 reportan 3–446 g por 2 kg de medio en 26 cepas silvestres, con las tres mejores entre 421 y 446 g, así que los 800 g por bloque de `KPI.yieldPerBlock` serían casi el doble de la mejor de ellas. Anclaje, no refutación: cepas silvestres y base de masa sin especificar. |
| [KB] | Corrección verificable (DEC-026) sobre el delta núcleo–aire de incubación: la cifra de 4–8 °C **no está en paper_026**, que excluye el calor metabólico de su modelo y no da magnitud alguna (texto completo leído en dos tramos el 2026-12-24). Nueva ficha `09_research/verificacion_delta_nucleo_aire_2026-12-24.md` (DOC-0179). Localizadas fuentes que sí sostienen la magnitud, con sus límites: Cornell Small Farms da 5,6–8,3 °C en bolsas de aserrín suplementado de 5–10 lb y fija el máximo de incubación en 26,7 °C de aire; en contra, Zhang et al. 2024 (paper_030, revisado por pares) acotan la diferencia a ~2 °C en bloques pequeños de laboratorio. Corregida la atribución en `04_facility/incubation.md`, `01_species/lentinula_edodes.md`, `01_species/pleurotus_ostreatus.md` y `06_operations/lote1_shiitake_especificacion_ambiental.md`; retirada una calificación ★ más en `pleurotus_ostreatus.md`. **Ningún valor cambia:** `metadata/species.yaml` conserva [4, 8] y el techo de 28 °C, y solo recibe campos de procedencia. Ambas fuentes añadidas a la bibliografía. |
| [KB] | Anulada por tercera vez la afirmación del 2026-10-03 en `09_research/intake/app_kb_parameter_discrepancies_2026-09-28.md` de que el delta estaba cuantificado y revisado por pares: lo que leyó como confirmación era la cifra del KB citándose a sí misma. |
| [KB] | Dos tensiones quedan a la vista antes de inocular, sin resolver y sin autoridad para resolverlas aquí: el `aire_max_c` provisional del lote 1 (28,0 °C) queda por encima del máximo de incubación de aire que da Cornell (26,7 °C) porque hereda un techo pensado para el núcleo; y con ese delta, el `incubation_temp_optimal_c: 25` de la ficha de especie pondría el núcleo en 30,6–33,3 °C, por encima de su propio techo. |
| [KB] | `09_research/intake/app_kb_parameter_discrepancies_2026-09-28.md` conciliado con el estado real de Setas OS (mantenimiento de evidencia, DEC-035). Su matriz seguía mostrando como vigentes valores del app ya corregidos: EB 80/100, contaminación 15 %, fructificación de *P. ostreatus* 10–21 °C, incubación 22–27 °C, UAE de *H. erinaceus* al 70 % y decocción de reishi a 95 °C. Seis de las siete divergencias están cerradas, todas movidas hacia la KB sin editar la KB; la de CO₂ en *Ganoderma* sigue abierta porque un escalar no representa el régimen de tres estados. Añadida una divergencia nueva: `KPI.yieldPerBlock` fija 800 g por bloque sin contraparte en la KB. Ningún valor de la KB cambia. |
| [KB] | Nueva pregunta abierta SH20 en `09_research/unresolved_questions.md`: qué masa fresca por bloque esperar del lote 1 y de dónde sale, dado que los 800 g del app no tienen fuente y con 30 bloques implican 24 kg. Se resuelve midiendo, no eligiendo. |

### 2026-12-23

| Tipo | Descripción |
|---|---|
| [KB] | Nuevo `06_operations/arranque_lote1_checklist.md` (DOC-0175), hoja única de arranque del lote 1, pedida al confirmar el propietario que va a empezar el primero. Reúne lo que estaba repartido en siete documentos: materiales contra Bodega, instrumentos que las compuertas exigen, estado de G1–G5 y de las compuertas eléctricas, y orden de desbloqueo. No crea parámetros ni cierra compuertas. Dos hallazgos: (a) Bodega no registra la cal hidratada de DOC-0127 — lo registrado es cal viva (CaO), que no es intercambiable, y carbonato; (b) báscula, pH-metro, sonda de temperatura de producto, sonda de núcleo y termómetro infrarrojo los exigen DOC-0162, DOC-0128, DOC-0123 y la matriz G2, y ninguno figura en `metadata/equipment.yaml`. Faltan además ~19,7 kg de pellets y los 6 kg de spawn. Enlazado desde `FARM_BRAIN.md`, `CURRENT_OPERATIONS.md`, `quality_control.md`, `production_schedule.md`, `workflow.md` y DOC-0127. |
| [KB] | `04_facility/workflow.md` (DOC-0024) conciliado: el código de lote pasa de `YYYY-MM-LE-###` a `SDP-AAMMDD-SHI-Rnn` (DEC-030), la formulación deja de figurar como pendiente (DEC-033) y la compuerta de compra admite la excepción de cepa de DEC-019. |
| [KB] | Conciliación con DEC-033 (mantenimiento de evidencia, DEC-035): `FARM_BRAIN.md`, `CURRENT_OPERATIONS.md`, `substrate_library.md`, `supplementation.md`, `grain_spawn.md`, `batch_tracking.md` y `metadata/substrates.yaml` ya no dan la formulación o la escala del lote 1 por pendientes. En `metadata/`, `approved_formula` y `approved_percent` siguen en `null`: solo se añaden punteros a DOC-0127 y DOC-0122. `quality_control.md`: el ID de lote pasa de `YYYY-MM-LE-###` a `SDP-AAMMDD-SHI-Rnn` (DEC-030). `master_blueprint.md`: estado del 1941X igual al de `CURRENT_OPERATIONS.md`. Sin cambios de consignas, pasos ni compuertas. |
| [KB] | `CURRENT_OPERATIONS.md`: tareas pendientes conciliadas con los registros; cinco con fecha de septiembre quedan marcadas como vencidas. No hay dato nuevo de campo. `LESSONS_LEARNED.md`: I-001 e I-004 al día con DEC-013, DEC-019 y DEC-021. |
| [KB] | Retiradas cinco calificaciones ★ de evidencia sin respaldo (corrección verificable, DEC-026) y sustituidas por Tier: `pasteurization.md` (★5), `contamination.md` (★5), `grain_spawn.md` (★4) y `substrate_library.md` (★4 y ★3). Ningún valor cambia. `pasteurization.md` registra la evidencia contraria de paper_023 (65 °C, 1 h). `substrate_library.md` declara el conflicto abierto de Master's Mix en shiitake. |
| [KB] | DOC-0155 actualizado para la revisión del CANON del 2026-12-29: estado de DEC-034 por confirmar, tres parámetros piloto registrados, criterio de DEC-023 y vigencia del estado operacional. |
| [ARCH] | `scripts/quality/audit_kb.py` avisa de parámetros piloto con revisión vencida (DEC-026) y de tareas con fecha límite vencida. Es informativo y no bloquea la CI. |
| [ARCH] | Nueva compuerta `scripts/quality/check_kb_links.py` (con `test_check_kb_links.py`), incorporada a `scripts/quality/run.sh`: verifica destino y ancla de cada enlace Markdown interno de `knowledge_base/` y que todo `DOC-XXXX` citado exista. Cubre el hueco que dejaban `audit_kb.py` (solo `related_documents`) y `generate_index.py --check` (solo `INDEX.yaml`). Las anclas se resuelven con las reglas de slug de GitHub, que no colapsa guiones consecutivos: un encabezado con raya («DEC-019 — …») deja dos. |
| [KB] | `04_facility/comprehensive_guide.md`: dos entradas de la tabla de contenidos no resolvían. La 4 apuntaba a `#tratamiento-de-sustrato--pasteurización-y-esterilización` (doble guion; el encabezado lleva dos puntos, que dejan uno). La 5 apuntaba a una sección inexistente, «Adecuación por Tipo de Espacio»; el encabezado real es «Adecuación para Laboratorio de I+D». Sin cambios de contenido. |
| [KB] | `INDEX.yaml`: curadas las siete entradas que seguían en `# PENDING REVIEW` con `authority` y `canonical` en `null` (DOC-0166, DOC-0167, DOC-0168, DOC-0170, DOC-0171, DOC-0172, DOC-0173). Todas quedan `authority: research_library` (CANON §14.1, nivel 7) y `canonical: false`, igual que las otras 53 entradas de `09_research/` del mismo tipo: son registros de verificación, auditoría, investigación y protocolo de ensayo, no fuente de verdad de su categoría. `status` se conserva como lo declara cada frontmatter. |
| [KB] | `09_research/verificacion_cuaderno_shiitake_64_fuentes_2026-12-14.md` (DOC-0170): frontmatter alineado con la convención del directorio. Retirados `authority`, `canonical` y `review_status`, que `INDEX_GENERATION_SPEC.md` §5.4 sitúa en `INDEX.yaml` y no en el frontmatter; añadidos `load_priority`, `last_reviewed`, `confidence`, `primary_sources` y `related_documents` tomados del propio cuerpo del documento. Sin cambios de contenido. |
### 2026-12-22

| Tipo | Descripción |
|---|---|
| [KB] | Auditoría DOC-0180 (`09_research/auditoria_vacios_parametros_perito_2026-12-22.md`) de las marcas `paramProvenance` del catálogo de Setas OS contra las fichas que citan. Dos de nueve estaban mal puestas: el pH 7,0 de `pleurotus_djamor.md`:78 es el del medio de cultivo madre (PDA/MEA, guide_002) y no contradice el 5,5–6,5 de sustrato de la aplicación (no hay conflicto, falta el dato), y `hericium_erinaceus.md`:156 no omite la EB sino que niega los rangos universales de BE, de modo que el 50–160 heredado la contradice. Corrección verificable en la ficha de djamor: la fila pasa a «pH del medio de cultivo» y advierte que no es la del sustrato. Ningún valor de operación cambia (ADR-0016). |
| [KB] | Preguntas abiertas F05–F08 en `09_research/unresolved_questions.md`: identidad de la «Orellana Blanca» (*Pleurotus florida* Eger consta como sinónimo de *P. pulmonarius* en el backbone de GBIF, clave 7664784, consultada 2026-12-22, y la KB no tiene ficha para esa entrada); pH de sustrato de *P. djamor*; EB esperable de *H. erinaceus*; y si enoki y nameko siguen siendo líneas exploratorias (`multispecies_source_map_2026-08-03.md`:38,52 las clasifica como biblioteca exploratoria sin plan de producción, y la aplicación les asigna los cuatro rangos completos). |
| [KB] | Renumerados dos veces dos documentos por colisión de `document_id` al fusionar `main`. La auditoría de vacíos de parámetros fue DOC-0171, luego DOC-0175, luego DOC-0178 y ahora **DOC-0180**; la propuesta de composición de ingredientes fue DOC-0172, luego DOC-0176 y ahora **DOC-0179**. En la primera fusión los ids 0171 y 0172 ya los tenían dos auditorías del 2026-12-15; en la segunda, 0175, 0176 y 0177 los habían tomado `06_operations/arranque_lote1_checklist.md`, `09_research/verificacion_delta_nucleo_aire_2026-12-24.md` y `09_research/limites_termicos_micelio_shiitake_2026-12-24.md`. Ninguna de las dos fusiones dio conflicto de texto —los archivos son distintos— así que ambas colisiones solo aparecieron al correr `check_repository.py`. Se renumeran siempre los de esta rama, no los de `main`, que ya están publicados. La causa es estructural: el id se asigna como «máximo visible + 1» y cada rama ve un máximo distinto, así que dos ramas que escriben documentos a la vez colisionan siempre; la compuerta lo detecta al fusionar, pero no lo evita. Queda como pregunta abierta F09. Quien tenga anotado DOC-0171, 0172, 0175 o 0176 de estos días apunta ahora a otro documento. |
| [APP] | Captura del corpus de EB real conectada de punta a punta y conciliación al corte implementada (ADR-0017). `prospective-census.js` asigna cada lote inscrito a las categorías A–E de `PERITO-VALIDACION.md`, comprueba que N cuadre con A+B+C+D+E y publica la disponibilidad del pronóstico (N−A)/N y la fracción evaluable E/N; no define elegibilidad, solo traduce los motivos que ya emiten `historical-calibration.js` y `eb-forecast-record.js`. `build-ground-truth-corpus.js` acepta `--asof` (corte en UTC) y `--verificacion` (evidencia externa de la cronología, con `source` obligatorio): sin ese archivo ningún lote llega a E, porque la fecha que el lote declara de sí mismo no acredita nada. El corpus y el censo no se filtran entre sí: un lote sin pronóstico congelado entra al corpus, que sirve para detectar derivas de software, y cuenta como categoría A, que es lo que impide leerlo como acierto. Procedimiento operativo en `field-os-simulador/setas-os/CAPTURA-CORPUS.md`. Defecto corregido de paso: `evaluateForecast` recibía el arreglo completo de cosechas, así que la EB de cada lote salía de la cosecha de todos. Ninguna cifra del modelo cambia: `perito:drift` sin deriva. `perito:regression` sigue en `NO_CORPUS` — falta que haya lotes cerrados, no herramienta. |
| [APP] | Autorizada y aplicada la fila 9 de DOC-0179, la última: la cáscara de plátano pasa a N 1,38 % y C:N 29, de modo que los tres campos (C 40, N 1,38, C:N 29) salen de la misma fuente, PMC10681972, y el C:N declarado corresponde al cociente de sus propios C y N. La fila existió porque la 5 había cambiado solo el carbono y dejó el C:N 30 frente a un cociente de 26,7. Las dos casi se cancelan en `platano`, la única receta de referencia que usa el ingrediente: la fila 5 la bajaba de EB 38,71 a 37,62 y la 9 la devuelve a 38,71, con C:N 31,1 y score 66; menos carbono y menos nitrógeno se compensan. Es el segundo insumo del catálogo, tras el sustrato agotado, cuya composición entera lee «medida» en `compositionProvenance`. Con esto queda cerrada la hoja de aprobación de DOC-0179. |
| [APP] | Autorizadas y aplicadas las filas 5 a 8 de DOC-0179, que cierran la hoja de aprobación. Fila 5: la cáscara de plátano pasa a C 40 % (PMC10681972); el N 1,5 % y el C:N 30 se conservan porque la fila no los incluía, lo que deja el C:N declarado sin corresponder al cociente de sus propios C y N (26,7) — propuesto como fila 9, no aplicado. Fila 6: el estiércol equino conserva sus cifras y queda declarado sin valor único, porque el C:N depende de la cama y las guías publicadas no concuerdan (15:1 Maryland, 20:1 UF/IFAS, 30:1 Michigan State; Clemson da N 2,3–3,2 % para excreta sin cama). Fila 7: el kikuyo (ficha 12233, PB 11,3 % MS, n=11 → N 1,81) y la cáscara de cacao (ficha 15454, PB 7,7 % MS → N 1,23) conservan sus valores y ganan su fuente: compartir tripleta no los hacía erróneos, solo no verificados. Fila 8: los cinco sin fuente publicada (cascarilla de quinua, cáscara de aguacate, tallo de rosa, residuo de clavel y pulpa de cacao), más el estiércol equino, quedan excluidos de la formulación automática en `generateOptimizer` y en `recipe-recommender.js`; el recomendador, que proponía pulpa de cacao como suplemento de nitrógeno para las tres orellanas, ahora propone borra de café. Deriva: `platano` baja de EB 38,71 a 37,62 por el cambio de carbono. De paso se corrigió `compositionProvenance` (`perito-advisor.js`), que miraba solo el primer claim de C/N/C:N y podía leer como «medida» una composición con el C:N aún estimado. |
| [APP] | Autorizadas y aplicadas las filas 3 y 4 de DOC-0179: la paja de soya pasa a N 1,10 % y C:N 40,9 (Feedipedia/FAO, ficha 19916 «Soybean straw», proteína bruta 6,9 % MS, n=13) y el rastrojo de fríjol a N 1,14 % y C:N 39,5 (ficha 266 «Common bean straw/haulms», proteína bruta 7,1 % MS, n=13). Las dos tenían N 1,8 % y C:N 25, de la tripleta de plantilla compartida con el kikuyo y el estiércol equino; el 1,8 estaba en el decil alto de lo publicado. Ambas conservan `role: suplemento_medio` (quedan junto al capacho de uchuva, N 1,1 y C:N 40). El %C 45 de las dos sigue sin fuente y su `claim` de C:N queda con confianza baja. En el fríjol la ficha advierte que la fracción manda (tallos ≈ 8 % de PB, vainas ≈ 4 %, hojas ≈ 20 %): el valor adoptado es la media del rastrojo entero. Única deriva: `hojarasca` (10 % de rastrojo) sube de EB 102,40 a 109,27, C:N 30 a 31,5 y score 84 a 86, sin cambiar de estado. Las filas 5 a 8 siguen pendientes. |
| [APP] | Autorizada y aplicada la fila 2 de DOC-0179: la hoja de plátano seca pasa a N 2,34 % (Feedipedia/FAO, ficha 11813 «Banana leaves, dehydrated», proteína bruta 14,6 % MS, n=3, con factor 6,25), C:N 19,7, humedad 5,7 % (materia seca 94,3 % de la misma ficha) y `role: suplemento_medio` en lugar de `base_carbono`. Antes tenía N 1,3 % y C:N 35, copiados de la tripleta de la cáscara de cacao. El role no sube a `suplemento_n` porque la ficha da fibra bruta 27,9 % MS y FND 55,7 %: es un residuo fibroso, no un concentrado. El %C 46 sigue sin fuente y así queda declarado. Ninguna receta de referencia la usa (`perito:drift` sin deriva); en una mezcla nueva con 40 % de hoja, la suplementación efectiva pasa de 0 a 24 % y el diagnóstico exige autoclave. Las filas 3 a 8 siguen pendientes. |
| [APP] | Autorizada y aplicada la fila 1 de la hoja de aprobación de DOC-0179: el sustrato agotado (`sms`) pasa en el catálogo de Setas OS a N 0,60 %, C 45,7 %, C:N 76 y `role: base_carbono`, con la referencia de Vieira Junior et al. 2025 en `provenance` y `compositionStatus: 'measured_literature'`. Antes tenía N 2,5 % y C:N 18, heredados de una tripleta de plantilla y sin fuente, lo que lo hacía pasar por suplemento de nitrógeno gratuito. Ninguna receta de referencia lo usa: `perito:drift` sin deriva y benchmark de literatura sin cambio. Las filas 2 a 8 siguen pendientes de autorización. |
| [KB] | DOC-0179 (`09_research/composicion_ingredientes_placeholder_2026-12-22.md`): fuente por material para los trece ingredientes de plantilla, con hoja de aprobación. Dos se confirman (kikuyo, ficha Feedipedia 12233, y cáscara de cacao, ficha 15454); cinco se corrigen, el mayor el sustrato agotado (Vieira Junior et al. 2025, *AgriEngineering* 7, 342, Tabla 2: N 0,50–0,69 %, C 45,7 %, C/N 66,6–90,7 frente a N 2,5 % y C:N 18 del catálogo, además clasificado como suplemento y con costo $0); cinco siguen sin fuente publicada (cascarilla de quinua, cáscara de aguacate, tallo de rosa, residuo de clavel y pulpa de cacao). Ningún valor cambia: cada sustitución necesita autorización. |
| [KB] | Documentadas en conjunto las trece composiciones de ingrediente que parecen plantilla: cinco tripletas idénticas de C:N/%N/%C entre materiales sin relación botánica (kikuyo, paja de soya, estiércol equino y rastrojo de fríjol comparten 25/1,8/45). Las notas del catálogo ya lo decían una por una. Resolverlas exige análisis por material y autorización de cambio canónico. |

### 2026-12-14

| Tipo | Descripción |
|---|---|
| [KB] | Fichas actualizadas con texto completo de fuentes del cuaderno: `04_facility/incubation.md` (incubación en oscuridad a 20–25 °C en Xu 2025 y Rovalo Flores; sin cambio de requisito); `02_substrates/substrate_library.md` (Xu 2025: sustitutos KP/LBP/HRP rinden menos que el control; Desisa 2023: gallinaza de pollo 86,83 % EB con base mixta). |
| [KB] | `lentinula_edodes.md` (DOC-0007): añadidos datos de la tesis UNAM de Rovalo Flores (texto completo): EB con base explícita (g fresco/100 g sustrato seco; L9 109 %, L15 83 %, L5 61 %) y efecto de 6/8/10 semanas de incubación en aserrín comercial (EB 98 % a 10 semanas). Sin cambio de valores de referencia. |
| [KB] | DOC-0170 actualizado (2026-12-15): el KEGG Fe/K/Mn del informe queda respaldado por el preprint de Zhou et al. 2026 (corrige el juicio anterior). Añadida la tesis UNAM de Rovalo Flores con EB explícita (g fresco/100 g sustrato seco; 6/8/10 semanas de incubación). |
| [KB] | Aprobado por el propietario: `lentinula_edodes.md` (DOC-0007) suma la excepción de Xu et al. 2025 (sustitutos KP/LBP/HRP rinden menos que el control de encino) en la bullet de sustrato. El 74,1 % EB no está en fichas canónicas; la corrección de su atribución queda solo en DOC-0166, DOC-0167 y DOC-0170. |
| [KB] | Verificación del cuaderno shiitake de 64 entradas (DOC-0170): ~53 fuentes únicas en 6 clústeres, con tier por fuente. Sin cambios en fichas canónicas. Corrección propuesta: atribuir el 74,1 % EB (EUC-OS-WB) a El Sebaaly et al. 2024 (Líbano), no a Patagonia. |
| [KB] | Auditoría de correcciones (Opus, 2026-12-14). Canónico: `hericium_erinaceus.md` «Tabi et al. 2021» → «Atila et al. 2021» (Crossref); `lentinula_edodes.md` frase de luz azul: la comparación de 100 d con 120 d no mide acortamiento. Bibliografía de microclima y `source_manifest_microclimate` con la misma corrección. Investigación: Circular 37/2011 no vigente (sustituciones hasta la Circular 18/2020); CAR: Tenjo atendido por Dirección Regional Sabana Centro (Tier 2, nota de prensa); Kim 2024 verificado en texto completo; Li 2017: 11 rasgos examinados, 43 marcadores asociados a 4; *Acacia decurrens* sin respaldo y lenguaje retirado en la síntesis de investigación profunda. Corregidas dos afirmaciones de DOC-0167 (no hubo cita «J. Fungi 2025»; «placa» es correcto). Pendiente de decisión del propietario: CO₂ de fructificación (1.000 / 1.200 / 1.500 ppm en YAML, KB_SPP y ficha) y ciclo `[70,150]` en KB_SPP (`Setas OS v5.dc.html`, app; no se cambió). |
| [KB] | DOC-0167, investigación documental de 45 preguntas abiertas con cinco agentes. Ninguna se cierra; se registra el estado de cada una en `unresolved_questions.md`. Hallazgos: SH16 (Kim 2024 en texto completo: azul supera al blanco de igual duración en bolsa; sin días medidos ni datos a 10 °C); ALT04 (Jomura 2020 describe aserrín, no «placa»); HE02 (Tabi 2021 debe ser Atila 2021); AB11 sin respaldo público; CO₂ ≤1.200 ppm sin fuente. DOC-0166 corregido en la fila de Kim 2024. HE09 (retamo en *Hericium*): no respondible con literatura; diseño de placa en DOC-0167. Sin cambios canónicos. |

### 2026-12-12

| Tipo | Descripción |
|---|---|
| [KB] | DOC-0166, verificación del informe técnico integral sobre *Lentinula edodes* (genética, sustratos, fisiología, fitosanidad, nutrición y mercado). Confirmado: Li et al. 2017 (89 cultivares, 873 alelos, 43 marcadores; discrepancia en el número de rasgos MLM) y Kim et al. 2024 (luz azul: 1.090 y 555 g por 3 kg; ergotioneína 2,8 y 1,2 mg/g). Desactualizado: familia Tricholomataceae (la KB usa Omphalotaceae). No encontrado: el estudio de *Penicillium raciborskii* y la fuente del informe de mercado. Sin cambios en fichas canónicas, `metadata/`, `KB_SPP` ni app. Se mantienen SH16 y SH08 abiertas. |

### 2026-12-09

| Tipo | Descripción |
|---|---|
| [KB] | DOC-0164, verificación del informe de Gemini sobre BE por oleada en shiitake. `lentinula_edodes.md`: fuentes del rango típico 45–65 % y de Royse 75–125 %; datos de Ramírez-Carrillo & Leal-Lara 2002 (3 oleadas, 7 cepas) y Rocha 2025 (BE 41,55 % en bolsa de 2 kg); base incierta de la BE de El Sebaaly 2024; cita completa de Moonmoon 2010; «óptimo» → «máximo crecimiento». `production_schedule.md`: «BE de referencia 40–70 %» aclarada como referencia general de los KPI de Setas OS v5, distinta de las escalas por especie. DOC-0163: el C:N 109,8 del roble se explica por N 0,49 % en Sassine 2024. SH08 y SH19 ampliadas. |
| [KB] | DOC-0165, verificación del informe de Gemini sobre química del sustrato de shiitake. `lentinula_edodes.md`: el C:N 35–70 no es un óptimo (Yu 2022: C/N 67,21 con 80 % de BE; Chen 2022: ≈65 % en una cosecha con N 0,5–0,8 %) y depende del método de C; Moonmoon pasa a 2011. `supplementation.md`: evidencia de dosis de CaCO₃ (Furlan 2026), Ca(OH)₂ documentada (Li 2023), tabla de BE por suplementación marcada como no aplicable a shiitake, combinación «1 % CaCO₃ + 1 % CaSO₄» sin fuente. Receta piloto: cita completa del ensayo de cal hidratada. SH10 ampliada. |

### 2026-12-09

| Tipo | Descripción |
|---|---|
| [KB] | DOC-0007: evidencia consultiva sobre rehidratación culinaria de shiitake seco (40 °C/30 min; vacío; hipótesis de laminado), fuentes trazables y propuesta de ensayo condicionado a DEC-022. Sin cambios de SOP de cultivo, parámetros canónicos, Setas OS ni autorización comercial. |

### 2026-12-06

| Tipo | Descripción |
|---|---|
| [KB] | DOC-0163, verificación de parámetros de shiitake contra fuentes primarias, por instrucción del propietario. Roble de El Sebaaly 2024 bajado a confianza baja (C calculado como MO/1,72; 7,45 % de ceniza; 53,8/0,48 = 112, no 109,8). Nueva fila de C:N y N de mezcla en `lentinula_edodes.md` (C:N 35–70, ideal ≈50; N 0,6–1,2 %; Xu 2020; confianza baja) y aclaración de que el ≈40 de `substrate_library.md` es objetivo de formulación de Cenicafé con café. Relación entre la BE del Formulador (45–85) y los umbrales del indicador (40/55/75) documentada en `production_schedule.md`, sin cambio de valores; reparto de oleadas 46–80 % según tratamiento. Corregido «peso fresco» por base seca en Zhou 2025. Inmersión: fuentes de 7–15 °C citadas. `supplementation.md`: «mínimo funcional ≥0,6 %» pasa a dosis mínima reportada. `pleurotus_ostreatus.md`: BE de paja 80–130 % marcada sin cita (estudios revisados: 15–73 %). Nuevas preguntas SH18 (C y N medidos) y SH19 (reparto por oleada). |

### 2026-12-01

| Tipo | Descripción |
|---|---|
| [KB] | DOC-0162, ficha operativa de 30 bolsas con receta Monte Jongas y propuesta DEC-034: simplificación proporcional de calificación, registro y montaje; revisión térmica de literatura, correcciones F-01–04 en firmware de banco y pruebas estructurales; CQ07 contradicción retirada, C-02 observaciones agrupadas. Pendiente revisión y pruebas físicas; no hay liberación ni cambio de consignas. |
| [SOP] | Nuevo SOP piloto DOC-0161 (`06_operations/remojo_shiitake_sop_piloto_v1.md`), por instrucción del propietario: higiene del remojo de bloques de shiitake (calidad de agua, tanque, segregación, registro y destino del agua). Parámetros provisionales P1–P5, revisión el 2027-03-01. No fija duración ni temperatura de inducción. Enlazado desde `04_facility/fruiting.md`. |
| [KB] | `07_business/regulatory_framework.md` actualizado con DOC-0160, por instrucción del propietario: lectura textual del art. 37 (subpartida 0709.54), exclusión de IVA, exención de tabla nutricional, BPA ICA voluntaria, autoridades de inscripción, agua, vertimientos y sustrato agotado. Todo marcado sin concepto oficial. |
| [KB] | Investigación consultiva DOC-0160 (`09_research/investigacion_vacios_plagas_sustrato_agua_regulacion_2026-12-01.md`) sobre plagas y enfermedades del shiitake en bolsa, sustrato agotado, agua y ruta regulatoria de venta en fresco; entradas en `unresolved_questions.md` y `literature_index.md`. Ninguna pregunta se cierra. |
| [KB] | `INDEX.yaml`: curadas las seis entradas «PENDING REVIEW» de DOC-0151 a DOC-0158 (temas, palabras clave, relaciones). Los informes semanales de agosto siguen `active`: la síntesis del 2026-08-29 los consolida sin reemplazarlos. |
| [KB] | Microensayo con retamo reducido al material del propietario (2 bolsas de 2 kg de pellets de retamo): placas; 3 bolsas de 2,0 kg de T0, T1 y T2; T3 y T4 si salen bien; *H. erinaceus* solo en placas. Bolsas con la geometría del lote 1 y el mismo ciclo térmico validado, en cargas separadas. |
| [KB] | Microensayo con retamo espinoso (DOC-0129 §5 y ajustes del 2026-11-06) aprobado por el propietario. Condiciones: chip leñoso de origen legal (CERESA o CAR), sustrato agotado retenido en el predio, registro en `experiment-model`; bolsas solo con ciclo del 1941X validado. Separado del lote 1. |
| [DECISION] | DEC-025 aprobada (Activa) con las mejoras M1–M8; enmienda provisional de DEC-006; respaldo manual del Controller 69 Pro en borrador en `environmental_control.md`, pendiente de prueba en banco. |
| [DECISION] | DEC-033: el lote 1 es el piloto de 30 bloques de 2,0 kg con la receta DOC-0127 y 10 % de spawn. DOC-0122 v2 aprobada (aire 22 °C ± 0,5 °C, parámetro piloto hasta el 2027-03-01); DOC-0123, DOC-0127 y DOC-0128 aprobados con sus compuertas abiertas. |
| [KB] | DOC-0158: inventario de aprobaciones. Aprobados como plan la asignación de sensores y la base de diseño de la marranera. No se aprueba lo que requiere evidencia inexistente (G1–G5 del 1941X, gate de compra de incubación, umbrales de §13). |
| [DECISION] | DEC-025 revisada con las mejoras M1–M8 de DOC-0156: un controlador por cámara, registro de actuaciones (CSV semanal verificado o señal independiente en el ESP32), respaldo manual escrito para el cuidador, cuenta a nombre del propietario y cambios registrados, pruebas de banco con criterios de aceptación y revisión a 60 días con fecha. Nota recíproca en DEC-006. Sigue en estado propuesta. |
| [KB] | `CURRENT_OPERATIONS.md` y `FARM_BRAIN.md`: 0 lotes, confirmado por el propietario; comisionamiento del All American 1941X declarado completo por el propietario, con los registros de G1–G5 pendientes de incorporar. La restricción de producir bloques suplementados sigue vigente hasta adjuntarlos. |
| [KB] | DOC-0156: auditoría de DEC-025 (Controller 69 Pro). Choca con CANON §7 (registro de actuaciones) y §17 (respaldo manual), y no fija la segunda unidad; propone las mejoras M1–M8. DEC-025 sigue en estado propuesta. |
| [KB] | DOC-0157: texto propuesto de CANON v1.7 (C1–C10), registro de estándares de gobierno en `REPOSITORY_MAP.md` y `canonical` en el vocabulario de `status`, para la revisión del 2026-12-29. No se aplica antes. |

### 2026-11-30

| Tipo | Descripción |
|---|---|
| [KB] | DOC-0155: preparación de la revisión del CANON del 2026-12-29 (agenda A1–A8, desviaciones §16.1 activas, criterios de DEC-024 y DEC-026, datos a reunir). No cambia el CANON. Corregidas tres citas de DEC-025 como vigente en `SYSTEM_FLOW.md`, `KNOWLEDGE_ARCHITECTURE.md` y `ARCHITECTURE_STATUS.md` (sigue en estado propuesta). |
| [ARCH] | DEC-032: hallazgos pendientes de DOC-0152. El Sistema 2 de evidencia operativa es Setas OS (no se crea `operations/`); 34 `document_id` heredados registrados en `IDENTIFIER_STANDARD.md` §5.6 (v1.4) y prefijos `ARK`, `OAP`, `TMP`; `DEC-NNN` y `ARK-NNN` como excepciones de tres dígitos; `DOC-0153` y `DOC-0154` asignados a los dos documentos sin identificador. `ARCHITECTURE_STATUS.md` v1.3 sin porcentajes de madurez y con precedentes; `ROADMAP.md` v1.2; `CROSS_REFERENCE_STANDARD.md` v1.2 (enlaces Markdown relativos al documento, sin `[[...]]`); `EDITORIAL_GUIDELINES.md` v1.4 (`status` y `confidence` obligatorios, registro estructural en `CHANGELOG.md`, clases de cambio de `knowledge_base/AGENTS.md`, sin «BE <80 %»); `KNOWLEDGE_ARCHITECTURE.md` v1.2; `SYSTEM_FLOW.md` v1.2 (Setas OS y Home Assistant en el flujo; spawn adquirido como origen). |

### 2026-11-28

| Tipo | Descripción |
|---|---|
| [DECISION] | DEC-030: el código de lote es el que genera Setas OS, `SDP-AAMMDD-ESP-Rnn` (bolsa `-Bnn`), registrado como excepción en `IDENTIFIER_STANDARD.md` §11.8 (v1.3). Actualizados `batch_tracking.md`, `operational_commissioning.md`, `packaging.md`, `LESSONS_LEARNED.md` e `INDEX.yaml`. Unicidad y fecha de Bogotá ya implementadas en Setas OS; sus referencias a «DEC-028» pasan a DEC-030. |
| [ARCH] | DEC-031: CANON v1.6 añade `AGENTS.md` y `knowledge_base/AGENTS.md` al nivel 2 de §14.1 y marca `EDITORIAL_GUIDELINES.md` y `AI_AGENT_PROTOCOL.md` como referencia. `ARCHITECTURE_STATUS.md` v1.2, `ROADMAP.md` v1.1 y `CROSS_REFERENCE_STANDARD.md` v1.1 reflejan DEC-024/026/027/029; `SYSTEM_MAP.md` y `REPOSITORY_MAP.md` sin desfase. |
| [KB] | Revisión DOC-0152 de los siete estándares de `00_project/` frente a CANON v1.4 y DEC-011 a DEC-027: 27 hallazgos por documento y uno transversal de precedencia, sin editar los estándares (requieren autorización y entrada en `DECISIONS.md`). Corrige el criterio de 90 días de DOC-0151 §A2.7. |
| [ARCH] | DEC-029: los 50 IDs de equipo se migran una sola vez a `ENV-`/`SNS-`/`EQ-####` y el anterior queda en `legacy_id`. Se actualizan `hardware-design.json`, el apéndice de telemetría y dos fichas de `05_equipment/`. `IDENTIFIER_STANDARD.md` pasa a v1.2 (§11.2.1). `check_repository.py` bloquea IDs no canónicos. |
| [ARCH] | DEC-028: CANON v1.5. §13 deja pendientes los umbrales de EB, contaminación y grado A (como `quality_control.md` y `kpis.yaml`); §10 remite el estado dinámico a §14.2; `README_MCP.md` deja de definir precedencia y carga `AGENTS.md` primero. |
| [KB] | Auditoría del KB (`../docs/audits/kb_audit_2026-11-28.md`). Correcciones verificables: citas P0 (paper_022–025) según `p0_reprocessed_sources`; resumen de Holgado-Rojas; relación agua:paja; química del yeso frente al CaCO₃; etapa resistente de *Neurospora*; se retira la cifra sin fuente «>50 % de contaminación». |
| [KB] | Cambios canónicos autorizados: tasa de inoculación (`grain_spawn.md`) pasa a las tasas de las fuentes (2–7,5 %), sin valor aprobado; la esterilización del sustrato suplementado queda como regla del proyecto (DEC-013), no universal; excepción de conservación para *P. djamor* (15–18 °C) en `culture_storage.md`. |
| [KB] | `metadata/species.yaml`: Ganoderma CO₂ máx. 2000 → 1000, HR por etapa, EB [5, 20]; `fae_per_hour` sin fuente → null (Ganoderma, *P. ostreatus*). Copia de `room-cycle-targets.js` sincronizada. |
| [KB] | `FARM_BRAIN.md`: alerta sobre el spawn de *P. djamor* a 2–4 °C; DEC-014 figura como activa; se retira la nota obsoleta del PR #15. |
| [KB] | *H. erinaceus*: `species.yaml` toma `supplemented_sawdust` como sustrato principal, con `masters_mix` como alternativa, igual que la ficha. La nota CO₂ <1200 ppm queda como condición de estudio de Atila 2019, verificada en el texto completo. En la ficha se cierra el aviso de cita no verificada de paper_024. |
| [ARCH] | `mcp/setas_bridge_mcp.py`: `append_changelog` y `append_farm_brain_note` ya no escriben en el KB. Ahora registran propuestas en `mcp/inbox/propuestas_kb.md`, que se incorporan por PR revisado (`AGENTS.md`). Antes cualquier agente podía escribir directamente, sin revisión. El smoke de CI verifica que no tocan `CHANGELOG.md` ni `FARM_BRAIN.md`. |
| [ARCH] | `mcp/setas_mcp.py` lee `metadata/species.yaml`, `equipment.yaml` y `consumables.yaml` en vivo, en vez de su copia embebida. Antes servía djamor como especie prioritaria (DEC-004, superada por DEC-013), llamaba «validados» a valores sin aprobar y tenía el inventario de junio. El smoke de CI verifica la especie prioritaria y los valores contra el yaml. `chatgpt_system_prompt.md` corregido igual. |
| [ARCH] | `check_repository.py`: el chequeo de IDs de equipo lee `inventory:` (antes no iteraba nada) y avisa de 50 IDs fuera de `EQ-####`; `check_kb_sync.py` lee tablas de 3 o más columnas. |
| [KB] | Auditoría DOC-0151 (`09_research/auditoria_kb_y_vacios_2026-11-28.md`). Correcciones editoriales: 45 rutas de `related_documents` pasan a ser relativas al documento; eliminadas dos referencias a archivos inexistentes (`block1_energy_edge_ai_2026.md`); corregidos dos enlaces mal anidados y cinco enlaces del cuerpo de `08_brand/design-system-documentation.md`; nota de fuente faltante en la tabla de respiración poscosecha de `deep_research_synthesis_2026.md`. |
| [KB] | Investigación consultiva DOC-0151 sobre ALT04, ALT07, CQ01 y CQ04; entradas en `unresolved_questions.md` y `literature_index.md`. Ninguna pregunta se cierra. |
| [KB] | Correcciones de DOC-0151 §A2.6 y §A2.8: `status` añadido a 75 documentos y normalizado en 34 con el valor ya curado en `INDEX.yaml` (texto libre conservado en `status_note`); 15 reemplazos de redacción «óptimo/garantiza» en 10 documentos sin cambiar valores. Corregido el diagnóstico de `smoke_runtime.py` (fallo de entorno, no del repo). |

### 2026-11-20

| Tipo | Descripción |
|---|---|
| [KB] | Valores de frontmatter fuera del esquema de `INDEX.yaml`: `caseta_compacta_site_visit_checklist.md` sin `confidence` (lista de verificación; también retirado del índice); `autoclave_all_american_1941x_2026-07-14.md` pasa a `category: equipment`; `Mycelium_Running_ch5-14_claim_register.md` pasa a `confidence: medium` (la confianza por afirmación sigue en cada fila). |

### 2026-11-19

| Tipo | Descripción |
|---|---|
| [ARCH] | DEC-027: `INDEX.yaml` como artefacto híbrido; `generate_index.py` edita en sitio y conserva campos curados; `--check` en el gate de CI; `INDEX_GENERATION_SPEC.md` v1.2; DEC-011 pasa a «Revisada». |
| [KB] | `INDEX.yaml`: curadas las 15 entradas pendientes (authority, canonical, status); `generate_index.py` sincroniza `category` y `confidence` desde el frontmatter con normalización al esquema (27 entradas actualizadas, casi todas `high` → `medium`); `10_ai_workflows/toolchain_and_patterns.md` pasa a `category: meta`. |
| [KB] | Frontmatter añadido a `AGENTS.md` (DOC-0145) y a los cuatro documentos de `09_research/corroboracion_2026-10/` (DOC-0146–0149); `INDEX.yaml` pasa a 164 entradas, 15 pendientes de curación. |
| [ARCH] | DEC-026: reglas de agentes consolidadas en los dos `AGENTS.md`; `AI_AGENT_PROTOCOL.md` y `EDITORIAL_GUIDELINES.md` pasan a referencia; nuevas clases «corrección verificable» y «parámetro piloto»; `CLAUDE.md` reducido a lo específico de Claude Code. |
| [KB] | Corrección verificable (DEC-026): la cita «Shi et al. 2026, *Comput. Electron. Agric.* 218, 108722» (paper_026) corresponde a otro artículo; se reemplaza por *Agriculture* 16(13):1454 en `lentinula_edodes.md`, `pleurotus_ostreatus.md`, `04_facility/incubation.md` y `05_equipment/environmental_control.md`. La cifra núcleo–aire de 4–8 °C, no localizada en el artículo, pasa a hipótesis (★★☆☆☆) en esos documentos, `metadata/species.yaml` y la especificación del lote 1; la alarma de 28 °C no cambia. |
| [KB] | Fichas de *G. lucidum*, *P. ostreatus* y *L. edodes*: lenguaje de evidencia («óptimo», «altísimo valor», «múltiples RCT» sin cita) y confianza `medium`; valores sin cambios. |
| [KB] | `01_species/pleurotus_eryngii.md`: corrección verificable. Lenguaje de evidencia, confianza `medium`, ★★★☆☆ para CO₂ con Ryu et al. (2005), nota de presión en Tenjo; valores sin cambios. |

### 2026-11-13

| Tipo | Descripción |
|---|---|
| `[ARCH]` | CANON v1.4 (DEC-024): nueva §16.1 de desviación documentada; las reglas de secuencia de §4, §5, §6, §17 y §18 pasan a ser valores por defecto; las decisiones de sensores salen de §7 hacia DEC-002/DEC-003; el registro de decisiones es `DECISIONS.md` (§11, §16). Sin cambios en parámetros, SOP, consignas ni precedencia. |
| `[ARCH]` | `knowledge_base/AGENTS.md`: contexto a cargar según la tarea y matriz de autorización por clase de cambio. `AGENTS.md` raíz reescrito como contrato neutral de herramienta, con tabla de invariantes científicas. |
| `[KB]` | `ECC/` y `field_os/` movidos a `archive/`; dejan de ser fuente de verdad y de ejecutarse en la compuerta de calidad. |

### 2026-11-12

| Tipo | Descripción |
|---|---|
| `[DECISION]` | DEC-023: la incubadora piloto se instrumenta por ahora sin sondas de núcleo ni mapa DS18B20. Aire continuo con SHT45 breakout protegido, Inkbird como testigo y superficies con termómetro infrarrojo en cada visita. Riesgo aceptado para el microlote de cuatro bolsas; no cambia protecciones físicas, firmware ni consignas. Se revisa antes de la carga de 30 bloques. |

### 2026-11-08

| Tipo | Descripción |
|---|---|
| `[DECISION]` | Enmienda a DEC-013: melena de león queda al frente de la presentación comercial junto al shiitake. La producción no cambia: shiitake sigue siendo la única especie con lote previsto y la melena no tiene fecha de cultivo. Altitud en piezas comerciales: «unos 2.600 m». Gaya Patched confirmada como tipografía de titulares, ya cableada en el sitio; licencia comercial en trámite (`docs/brand-guidelines.md` §5, `08_brand/ds-2026/SOURCES.md`). |
| `[KB]` | Incorporado DOC-0144 (`09_research/tendencias_cultivo_shiitake_2026-11-08.md`): investigación verificada de tendencias de cultivo de shiitake (10 hallazgos, 7 refutados, fuentes R1–R12). Novedad: luz LED azul tenue tras incubación oscura. Abre SH16–SH17; resumen consultivo en la ficha de *L. edodes*; indexado en INDEX y literature_index. Sin cambios en SOP, receta, setpoints, tablas sincronizadas ni Setas OS. |
| `[KB]` | Integrada la revisión de evidencia sobre acacia y nogal para shiitake (`docs/research/acacia_nogal_shiitake_research_2026-11-07.md`). No hay ensayos publicados de *L. edodes* en *A. mangium*, *A. decurrens*, *A. melanoxylon*, *A. mearnsii*, *Juglans* (incl. *J. neotropica*) ni *Cordia alliodora*; el 22,4 % de BE en «acacia» de Chang 2016 no se puede atribuir a shiitake, y la advertencia de extensión contra el nogal es para troncos y sin datos. Actualizadas AB10 y AB11 (siguen abiertas); nueva AB20 (nogal); notas en substrate_library y en la receta del microlote. Sin cambios en catálogo, piloto, SOP ni decisiones. |

### 2026-11-07

| Tipo | Descripción |
|---|---|
| `[BIZ]` | Actualizada la oferta de pellet LINUXPBX (MCO4419677338 / MCO2123989000) en `07_business/procurement_cost_registry.md`: $9.000/1 kg observado, acacia/cerezo predeterminados y retamo bajo solicitud. Precio `observed_market`; composición, fabricante, aditivos y desempeño biológico pendientes. Registradas preguntas de validación; sin compra, contacto al vendedor ni cambios de receta, SOP o Setas OS. |

### 2026-11-06

| Tipo | Descripción |
|---|---|
| `[KB]` | Actualizado DOC-0129 (retamo espinoso) con una segunda pasada de investigación, ahora también sobre melena de león. Añade: tesis de la Universidad Distrital (2016) con *P. pulmonarius* al 30 % de retamo sin inhibición; perfil UHPLC-MS de biomasa procesada (SDA 2020: fenólicos, flavonoides y saponinas, sin alcaloides); flujo legal de chip leñoso sin semilla (CERESA). Corrige las cifras de Pesenti 2017 (celulosa 47,5 %, hemicelulosa 22,2 %, extractivos 6,7 %) y añade la germinación de Tighe-Neira 2014. Marca como no confirmada la Res. CAR 469 de 2009 y como no aplicable en Tenjo la Res. SDA 7615 de 2009. Nueva pregunta HE09; SH11 ajustada; fila de retamo en la ficha de *H. erinaceus*; nota en substrate_library. Detalle en `docs/research/retamo_hericium_shiitake_deep_research_2026-11-06.md`. Sin cambios en catálogo, piloto, SOP ni decisiones. |

### 2026-11-05

| Tipo | Descripción |
|---|---|
| [BIZ] | Retamo en pellets: referencia LINUXPBX 9.000 COP/kg recibido, variante retamo pendiente; actualizados catálogo y DOC-PRC-001 sin alterar Bodega. |
| [KB] | DOC-0129: evidencia directa externa de P. pulmonarius, análisis de pellet británico y límites de transferencia; corrige ausencia general de estudios sin autorizar uso para shiitake. |
| `[KB]` | Incorporado el dossier consultivo `09_research/microclima_operacion_remota_2026-11-04/`: informe DOC-0142 y bibliografía DOC-0143, con procedencia SHA-256, corte 2026-11-04 y 26 fuentes. Campaña de medición y recuperación; evidencia local pendiente. Enlazado en literatura e INDEX. Sin cambios en SOP, decisiones, umbrales, protecciones, firmware, ARK ni estado productivo. |
| `[KB]` | Incorporados el informe consultivo de genética/sustratos de shiitake y bibliografía del 2026-11-04 en `09_research/genetica_sustratos_shiitake_2026-11-04/` (DOC-0140/0141), con SHA-256 originales, alcance de lectura, línea base histórica y nota de incorporación. Indexados y enlazados desde síntesis y preguntas SH01–SH04/SH07/SH08; conciliadas implicaciones en ARK-006/026. Aclarada en la síntesis de investigación la atribución de Cenicafé por cepa/proceso y sus denominadores. Sin aprobación de ensayos, proveedores, receta, setpoints ni cambios de SOP/Setas OS. |
| `[KB]` | Incorporado DOC-0138: investigación consultiva de jerky vegano de shiitake, melena de león y orellana (variables de proceso, rangos Tier 3, conservación refrigerada 1–2 semanas, diagnóstico de fallas, fuentes por verificar). Punteros en fichas de *L. edodes*, *H. erinaceus* y *P. ostreatus*; nuevas AB17–AB19; literature_index. Conserva DEC-022; sin cambios de SOP, cifras operativas ni Setas OS. Uso público: receta casera en la web. |

### 2026-11-04

| Tipo | Descripción |
|---|---|
| `[KB]` | Incorporado DOC-0136: investigación consultiva de calidad, poscosecha, trazabilidad/retiro y economía de shiitake; bibliografía DOC-0137 con 17 fuentes y acceso declarado, modelo Python y CSV con diez escenarios de supuestos. Actualizados INDEX, literature_index, ARK-028/030, nueva ARK-031 y pendientes AB05/06/12. Conserva DEC-022; sin cambios de SOP, cifras operativas, estado productivo ni Setas OS. |
| `[DECISION]` | DEC-022: shiitake fresco entero como producto del piloto; deshidratado entero de un ingrediente como única línea transformada candidata, condicionada a tres ciclos cerrados, comprador con especificación, margen propio y ruta NSA. Fuera: polvos, extractos, snacks y conservas. |
| `[BIZ]` | Punteros a DEC-022 en `07_business/pricing.md`, `07_business/regulatory_framework.md`, `08_brand/identity.md` y `08_brand/packaging.md` (la bolsa de deshidratado queda condicionada). Sin cambios en precios, SOPs, setpoints ni Setas OS. |

### 2026-11-03

| Tipo | Descripción |
|---|---|
| `[KB]` | Añadido `09_research/auditoria_seleccion_inoculo_shiitake_2026-11-03.md` (`DOC-0135`): audita un reporte externo sobre selección de inóculo de shiitake. Registro de hechos con nivel de evidencia, cuestionario a proveedores Q-01 a Q-06 y ocho observaciones (entre ellas: el ensayo propuesto excede el lote de 30 bloques, los umbrales son hipótesis y una cifra de EB mezcla unidades). El texto original del reporte no se archivó. |
| `[DECISION]` | DEC-021: Siecha, Nutrisetas y Los Fungis quedan como candidatos de spawn condicionados al cuestionario. DEC-019 sigue vigente. |
| `[BIZ]` | `07_business/suppliers.md`: tabla de candidatos adicionales de spawn, todos sin cotización. |
| `[KB]` | Pendientes SH12–SH15 en `09_research/unresolved_questions.md` y puntero en `01_species/lentinula_edodes.md`. Sin cambios en Setas OS ni en la ficha de especie. |
| `[SOP]` | Integrados los cinco hallazgos del propietario como matriz de demostración G1–G5 en `06_operations/operational_commissioning.md`: seguridad/manometría, penetración/letalidad, PQ-2 A/B/C y capacidad/rol del 1941X. Metas numéricas sin evidencia local permanecen no verificadas; todos los requisitos pendientes/No-Go. Añadidos registros de cierre, controles de validez y enlaces desde calidad, equipo y estado operativo. Se conserva DEC-019; no se autoriza presurización, compra, inoculación productiva ni escala comercial. |
| `[SOP]` | Añadida ficha candidata PQ-1 para tres corridas, DL-1/2/3, nueve integradores Clase 5 y nueve IB procesados con tres controles positivos. La segunda tabla del propietario eleva la meta candidata F₀ de 12 a 15,0 min; se sincroniza G2. Explicitadas ambigüedades de signo del diferencial térmico, ±10 min (propuesta conservadora: rango entre corridas ≤10 min) y cálculo del primer cruce de F₀ en ambas sondas. Incubación/lectura de IB condicionada a IFU del producto real. Sin corridas ejecutadas ni aprobación física/microbiológica. |
| `[KB]` | Incorporada `09_research/colombia_mushroom_market_synthesis_2026-11-03.md` (DOC-0132): síntesis consultiva de competencia, compradores, precios publicados, comercio 2025 y límites clínico-regulatorios; 39 fuentes enlazadas y sin mediciones de campo. Registro comercial observado no equivale a evidencia científica Tier 2 ni a autorización sanitaria verificada. |
| `[BIZ]` | `07_business/colombian_market.md`: cualificadas las afirmaciones de crecimiento, ausencia de oferta local y debilidades no verificadas de competidores; cifras históricas por canal marcadas como estimaciones. Evidencia completa en DOC-0132. |
| `[KB]` | ARK-030 y AB12 capturan medición de demanda y contribución entregada; AB04 mantiene pendiente la recompra. Referencias y entrada de `INDEX.yaml` añadidas. Cambio editorial/de investigación interpretativa: no altera DEC-013, DEC-020, precios activos, SOPs, recetas ni Setas OS. |
| `[KB]` | Incorporado íntegro y con SHA-256 el reporte externo de factibilidad de shiitake en Tenjo (DOC-0134); evaluación trazable DOC-0133 con corrección de 15 psig/121 °C, costos de rehidratación y alcance de evidencias. Fuente original no verificada. |
| `[BIZ]` | Corregido el alcance ICA/INVIMA en regulatory_framework.md con fuentes oficiales; ampliadas fichas de economics.md y pricing.md para energía, alternativas de suministro y entrevista comercial; AB13–AB16 en preguntas abiertas. Sin nuevas compras, trámites, ensayos, ventas o cambios de SOP/setpoints/Setas OS acreditados. |

### 2026-11-02

| Tipo | Descripción |
|---|---|
| `[BIZ]` | Registradas las compras de 9 ingredientes de sustrato (40 kg, mayo–julio 2026, Mercado Libre) en `07_business/procurement_cost_registry.md` con guía de carga en Bodega por pedido, y sincronizadas en `metadata/consumables.yaml` (`REC-CON-2026-11-02-001`). Precios pagados: salvado de trigo $4.650/kg, carbonato de calcio $18.810/kg, sulfato de magnesio $26.000/kg, cascarilla Bioespacio $10.000/kg. Cascarilla (15 → 6 kg) y pellets (3 paquetes → 1 kg) cambian frente al registro anterior; gallinaza (2 kg) y yeso (1 kg) usan el empaque menor. Pendiente pesarlos. |

### 2026-11-01

| Tipo | Descripción |
|---|---|
| `[KB]` | Añadido `09_research/auditoria_termica_incubadora_placas_2026-11-01.md` (`DOC-0131`) con modelo Python reproducible y cuatro figuras, que audita `guia_prototipo_incubadora_placas_borrador.md`. A 120 V, el cable de 168 Ω disipa ~86 W (686 W/m²). Con aire quieto la placa alcanza ~90–118 °C, por encima del límite de servicio de las espumas, de modo que el ventilador pasa a ser un componente de seguridad y se proponen dos cortes térmicos, uno de aire y otro de placa. C2 aporta poco frente a C1. El Thermolon de 15 mm queda por debajo de la norma de 25–50 mm de `incubation.md`. En 360 L, 10 CFM equivalen a ~47 renovaciones por hora. `INDEX.yaml`: 134 entradas. **Predicciones de ensayo; sin cambios en el borrador, en la potencia ni en la consigna.** |

### 2026-10-31

| Tipo | Descripción |
|---|---|
| `[KB]` | Añadido `09_research/retamo_espinoso_shiitake_2026-10-31.md` (`DOC-0129`): no se halló evidencia publicada de shiitake en *Ulex europaeus*. El único análogo verificado (*Caragana*, Xu et al. 2025) llega al 30 % con pérdida de rendimiento y retraso. La ficha de N del catálogo corresponde a brote joven. Retamo fuera del piloto de shiitake; se propone un microensayo exploratorio aparte. |
| `[KB]` | Conservado el reporte externo de pellets y maderas para shiitake en `09_research/intake/pellets_maderas_shiitake_colombia_reporte_externo_2026-10-28.md` y auditado en `09_research/auditoria_pellets_maderas_shiitake_2026-10-31.md` (`DOC-0130`). Candidato: pélet de *A. mangium* de Mandra, con compatibilidad no verificada. Conflictos registrados: Ca(OH)₂ frente a CaCO₃, tiempo de purga del 1941X y *A. decurrens*. |
| `[BIZ]` | `07_business/procurement_cost_registry.md`: nueva sección de pellets y maderas para shiitake (Mandra, Mercado Libre, Homecenter, aserrín de Chía), todas con estado `unverified`. Corregida la nota de `retamo_espinoso`: existe pélet comercial reportado. |
| `[KB]` | Punteros y pendientes añadidos en `02_substrates/substrate_library.md`, `02_substrates/shiitake_pellets_microlote_receta_v1.md` (sin cambiar cantidades) y `09_research/unresolved_questions.md` (SH10, SH11, AB10, AB11). `INDEX.yaml`: 133 entradas. **Sin cambios en el catálogo de Setas OS, DECISIONS.md ni CURRENT_OPERATIONS.md.** |

### 2026-10-30

| Tipo | Descripción |
|---|---|
| `[KB]` | Reescrito `08_brand/identity.md` (`DOC-0038`) como resumen de la Identidad comercial v1.1 (`docs/brand-guidelines.md`). Sustituye la paleta, las tipografías (Playfair/Inter), el tagline y el reparto de herramientas de julio de 2026. Entrada de `INDEX.yaml` actualizada. Origen: auditoría de marca `docs/brand/brand-audit-2026-10.md`, P2-2. |

### 2026-10-28

| Tipo | Descripción |
|---|---|
| `[KB]` | Receta candidata del primer microlote de shiitake con pellets de madera dura registrada en `02_substrates/shiitake_pellets_microlote_receta_v1.md` (`DOC-0127`): 80% pellets + 20% salvado en base seca, Ca(OH)₂ al 1% de esa base, humedad 60% (base húmeda), cuatro bolsas de 2,5 kg de sustrato + 250 g spawn cada una; supuesto de 8% humedad pellets y 12% salvado. Referencia: manual externo Monte Jongas (DOC-0125), auditado (DOC-0126). **Receta documentada, sin validación local ni liberación.** |
| `[SOP]` | Añadido `06_operations/shiitake_microlote_pellets_sop_v1.md` (`DOC-0128`): recepción y cálculo, hidratación, pH, bolsas y etiquetado, compuertas térmicas/asépticas, inoculación y registros por bolsa. La referencia externa de 121 °C/15 psi/90–120 min **no se considera ciclo aprobado** a la altitud de Tenjo; se exige `thermal_cycle_id` validado. |
| `[KB]` | Actualizados `02_substrates/substrate_library.md`, `02_substrates/sterilization.md`, `06_operations/quality_control.md`, `06_operations/batch_tracking.md`, `06_operations/piloto_shiitake_incubacion_protocolo.md` y `CURRENT_OPERATIONS.md` para distinguir el primer microlote de 4 bolsas del banco de incubación de 30 bloques, y para corregir la plantilla que asumía 121 °C = 15 psi y una única base de cálculo del spawn. `INDEX.yaml` registra 130 entradas, incluidas DOC-0127/0128. **Sin cambiar firmware, setpoints ni el borrador versionado DOC-0122.** |

### 2026-10-27

| Tipo | Descripción |
|---|---|
| `[KB]` | Incorporada la transcripción íntegra en texto (13 páginas; sin ilustraciones) del manual externo **Monte Jongas**, sustrato de shiitake con pellets, como `02_substrates/manual_monte_jongas_shiitake_pellets_transcripcion_2026-10-27.md` (`DOC-0125`). El PDF original se conserva en el archivo entregado, no está incrustado en el repositorio. |
| `[KB]` | Registrada la auditoría `09_research/auditoria_manual_shiitake_pellets_monte_jongas_2026-10-27.md` (`DOC-0126`): cálculos consistentes, pH/Ca(OH)₂ a validar, **15 psi no implica 121 °C a ~2.600 m**, ciclo térmico pendiente de comisionamiento y conflicto de escala (4 × 2,75 kg vs. lote 1 de 30 × 2,0 kg). Ambos documentos indexados en `INDEX.yaml` como fuente/estudio no normativos; **sin modificar recetas aprobadas ni compuertas de inoculación**. |

### 2026-10-25

| Tipo | Descripción |
|---|---|
| `[DECISION]` | `DEC-019`: el lote 1 de shiitake usa spawn de Fungiilab con cepa **no identificada** (riesgo aceptado por el propietario). La trazabilidad del spawn (lote, fecha de elaboración, condición de recepción) sigue bloqueando la inoculación; la clase térmica se caracteriza en el piloto. Excepción registrada en `06_operations/quality_control.md`. |
| `[KB]` | Añadida `09_research/shiitake_verificacion_web_2026-10-25.md` (`DOC-0124`): contraste web de hechos de shiitake (clases térmicas, crecimiento del micelio, calor, inducción, spawn). Sin texto completo leído; deja un conflicto abierto sobre los límites numéricos de las clases térmicas. La especificación del lote 1 pasa a borrador v1 sin aprobar y el protocolo añade la caracterización de la cepa y la recepción del spawn. Incluye una sección de dosis de inoculación: las fuentes dan 2–5 % para spawn de grano y 5–10 % para aserrín, sin estudio que mida el efecto en la eficiencia biológica; el lote 1 propone una sola dosis según la matriz de la bolsa. |

### 2026-10-17

| Tipo | Descripción |
|---|---|
| `[KB]` | Reconciliadas dos implementaciones del plan del piloto de incubación (`esphome/`, `DOC-0122`, `DOC-0123`) en una sola. Se conserva la compuerta de la especificación del lote (`setpoint_c` e `histeresis_c` como marcadores que impiden compilar) y se incorporan las correcciones de la revisión final: sin reinicio por pérdida de red (`reboot_timeout: 0s`), reanudación tras un corte de energía (spec §7), alarma de aire sobre el límite, indicador local de alarma, y un analizador que mide la cobertura en el tiempo, exige 30 intervalos válidos e invalida filas con columnas desplazadas. |

### 2026-10-13

| Tipo | Descripción |
|---|---|
| `[EQUIP]` | Añadidos 2 cables calefactores de silicona con núcleo de fibra de carbono de 5,2 m (`EQ-HEATER-SILICONE-CABLE-001`, comprados en Mercado Libre) para la incubadora nueva de 80 × 60 × 100 cm. Datos tomados del anuncio y no verificados: 33 Ω/m, red de 110/220 V, 74 W a 110 V y 296 W a 220 V según el vendedor. El cálculo con 33 Ω/m da ~70 W a 110 V y ~84 W a 120 V, y ~42 W con dos cables en serie a 120 V. Pendiente: medir la resistencia con multímetro y registrar su `last_physical_verification`. |
| `[KB]` | Añadidos la plantilla de especificación ambiental del lote 1 de shiitake (`06_operations/lote1_shiitake_especificacion_ambiental.md`, `DOC-0122`, estado `PENDIENTE`, sin valores) y el protocolo del piloto de incubación (`06_operations/piloto_shiitake_incubacion_protocolo.md`, `DOC-0123`: compuertas físicas, fases 0–4, ensayos de fallo, evaluación del registro y hoja de lote). Acompañan al firmware ESPHome `esphome/incubadora_piloto.yaml` (banco de pruebas, no comisionado, que no compila hasta que la especificación aporte `setpoint_c` e `histeresis_c`) y a `esphome/analyze_incubation_log.py`. Sin setpoints aprobados ni cambios a SOPs. |

### 2026-09-13

| Tipo | Descripción |
|---|---|
| `[KB]` | Corregidos los objetivos de C:N/N en `01_species/pleurotus_eryngii.md` y `01_species/pleurotus_ostreatus.md` para igualar `field-os-simulador/setas-os/species-targets.js`. *P. eryngii* bolsa suplementada: C:N de mezcla 25–40:1 (ideal 28:1), N 1.2–1.8%, suplementación hasta 55% (Li et al. 2024, PMC11123215) — reemplaza la cifra previa de 20:1–25:1. *P. ostreatus* diferenciado por clase de sustrato (Bellettini et al. 2019): paja sin suplementar C:N 50–100:1 / N 0.4–1.5%; bolsa suplementada C:N 25–50:1 / N 0.8–1.5%. Se aclara que 70–90:1 corresponde a paja sin suplementar como base, no a un requisito de formulación de bolsa. |

### 2026-08-29

| Tipo | Descripción |
|---|---|
| `[KB]` | Añadida la auditoría de validación de investigación pendiente (`09_research/research_validation_audit_2026-08-29.md`, `DOC-0107`). La revisión documental confirma que las fichas pueden orientar investigación, pero no cerrar transferencia operacional: con 0 lotes activos siguen bloqueantes spawn trazable, formulación control, comisionamiento térmico y datos de cámara. Se señala además la contradicción entre la clasificación comercial que pone orellana primero y la prioridad vigente de arranque en shiitake; sin cambios a DEC-013, SOPs, CANON o setpoints. |
| `[KB]` | Consolidado el conocimiento de los informes semanales del 31 de julio y 3, 14 y 28 de agosto en `09_research/weekly_reports_knowledge_synthesis_2026-08-29.md` (`DOC-0105`) y promovidas cuatro entradas de investigación asesora (`ARK-026`–`ARK-029`) sobre formulación contextual, sustitución local de sustrato, línea base poscosecha y separación entre secado/polvo/extracto. Sin cambios a SOPs, CANON ni parámetros operativos. |
| `[KB]` | Añadido `04_facility/caseta_compacta_structural_handoff.md` (`DOC-0104`), ficha de entrega para evaluación estructural de la placa de terraza bajo la caseta compacta (DOC-0103). Consolida carga muerta (paneles recuperados, techo, forro) y carga viva (2× CLOUDLAB 844, humidificador T7, ocupación) en un rango estimado de ~750–1,150 kg (~95–150 kg/m² sobre ~7.9 m²), con el peso de bloques de sustrato marcado explícitamente como supuesto no validado (`FARM_BRAIN.md` registra 0 kg/mes de capacidad validada). No determina capacidad de la losa — es insumo para el ingeniero, no un cálculo estructural. Confianza `LOW`. |
| `[DECISION]` | Visita estructural realizada: **aprobada** la placa de terraza para la huella propuesta de la caseta compacta (~1.86 × 4.24 m). Resultado registrado como pass/fail en `DOC-0104` — carga admisible en kg/m², líneas estructurales preferentes y puntos de anclaje exactos aún no se registraron como cifras numéricas; queda como seguimiento en DOC-0104 §7. Ya no es un bloqueante para el checklist de construcción (`DOC-0103`). |
| `[KB]` | Confirmadas dimensiones de las mantas isotérmicas doradas/plateadas (`MAT-INS-THERMAL-BLANKET-001`, `metadata/materials.yaml`): 210×160 cm, 67 g, poliéster aluminizado, según ficha de producto. Con esta medida, las 6 unidades cubren exactamente las 3 posiciones de muro restantes tras Mylar en el plan de aislamiento de la caseta compacta (2 mantas por posición, orientadas 1.60 m vertical / 2.10 m horizontal, traslape ~40 cm). Las 6 posiciones de muro quedan cubiertas con material 100% en inventario, sin necesidad de comprar más lámina reflectiva. Actualizado `caseta_compacta_build_checklist.md` (DOC-0103) y el canvas de diseño (`ZoneCrossSection.dc.html`). |
| `[KB]` | Corregida la cantidad de rollos de manta EVA a comprar para la caseta compacta: **4 rollos, no 3**. El cálculo original solo consideraba área plana (~26.8 m² / 9.3 m²/rollo ≈ 3); el rollo de 110 cm de ancho no cubre el ancho de 1.86 m de una posición de muro en una sola tira, así que el corte real (tira completa + tira angosta + traslape de costura) consume ≈27.8 m², dejando 3 rollos sin margen para cortes, desperdicio de esquina o recorte alrededor de los listones de bloqueo. 4 rollos dan ~34% de margen. Actualizado `caseta_compacta_build_checklist.md` (DOC-0103) y `ZoneCrossSection.dc.html`. |
| `[KB]` | Especificadas las dos aberturas del buffer de la caseta compacta, antes un único ítem sin decidir. **Puerta exterior** (terraza → buffer): abre hacia afuera (el buffer solo tiene 0.8 m de fondo), ~0.80×2.00 m, marco de listón 38×63 mm + cara de tablero PVC 5–6 mm, bisagras exteriores, burlete, pestillo con llave/candado, umbral sellado — construida con material nuevo, no con la pieza de repuesto del panel 7. **Abertura interior** (buffer → cámara): cortina de tiras de PVC (no puerta con bisagra) — sin necesidad de espacio de giro, se pasa con las manos ocupadas, lavable, barrera parcial de aire/humedad. Actualizado `caseta_compacta_build_checklist.md` (DOC-0103) y `Main.dc.html`. |
| `[KB]` | Especificado el sistema de techo de la caseta compacta y su unión con el muro, corrigiendo un vacío de diseño: la descripción previa ("marco liviano + lona") omitía la cubierta rígida que `home_rnd_lab.md` (DOC-0020) exige explícitamente — la lona es piel secundaria, nunca la cubierta estructural. Añadida teja de PVC ondulada sobre cabios 38×89 mm como cubierta rígida real; la lona Toolcraft queda como piel secundaria sobre la teja, con cámara ventilada natural por el perfil ondulado. Especificado el tapajuntas en el borde superior del muro (bajo el borde de la teja) para el punto de falla ya advertido en DOC-0020 (agua escurriendo por la cara del panel). Nota de carga menor (~50–100 kg, cabios + teja) registrada para trazabilidad en `caseta_compacta_structural_handoff.md` (DOC-0104) — dentro del margen ya aprobado, no reabre la evaluación estructural. Actualizado `caseta_compacta_build_checklist.md` (DOC-0103) y `ZoneCrossSection.dc.html`. |
| `[KB]` | Confirmados proveedores en Bogotá para el tablero PVC espumado del forro interior de la caseta compacta (búsqueda web, 2026-08-29): Línea Gráfica SA (PVC Board 1.22×2.44 m, calibres 3/5/10 mm, entrega 24 h hábiles), Acento Suministros & Proyectos (Av Rojas Cra 70 #79a-19), Portelli SAS, y listados equivalentes en MercadoLibre (mismo canal ya usado para Thermolon/Mylar/mantas). El tamaño de hoja 1.22×2.44 m usado en el cálculo de ~10 hojas queda **confirmado**, no supuesto. Precio final por hoja sigue sin cotizar (una referencia sin proveedor específico menciona ~$90.000 COP para calibre 6mm, sin verificar). Confianza subida de MEDIA-BAJA a MEDIA-ALTA para disponibilidad. Actualizado `caseta_compacta_build_checklist.md` (DOC-0103). |
| `[KB]` | Avanzados los últimos cinco ítems pendientes del checklist de la caseta compacta (DOC-0103). **Drenaje de condensado:** el condensado del techo ya queda resuelto por el diseño de cubierta (cae dentro de la cámara ventilada); el condensado del piso de la cámara sigue sin resolver — solo 2 tapetes de caucho (0.5 m²) en inventario frente a ~7.9 m² de huella, y bloqueado por la ubicación aún no confirmada del desagüe existente de la terraza. **Ruta eléctrica:** un solo circuito con RCD/GFCI, cableado por el encuentro muro-piso evitando la capa reflectiva y los listones de bloqueo, caja de conexión y ESP32 en el buffer (menor HR). **Ruta de transferencia:** mapeada como secuencia única (garaje → escalera → puerta exterior → EPP → cortina PVC → cámara), sin decisiones nuevas — encadena especificaciones ya hechas. **Holgura de puerta CLOUDLAB:** la puerta es cremallera de tela, sin holgura frontal publicada por el fabricante; el pasillo de 1.0 m supera la guía general de la comunidad de cultivo pero queda como prueba física pendiente, no cifra verificada. **Ubicación exacta en la terraza:** marcada explícitamente como medición física pendiente, no especificación — la orientación de la caseta depende de la posición de la chimenea (aún sin medir), que también determina el sentido de la pendiente del techo. Actualizado `caseta_compacta_build_checklist.md` (DOC-0103). |
| `[KB]` | Añadido `04_facility/caseta_compacta_site_visit_checklist.md` (`DOC-0105`), consolidando en un solo documento de campo todas las mediciones físicas, pesajes y llamadas de seguimiento pendientes reunidos desde `DOC-0103` y `DOC-0104`: geometría de chimenea y retícula de piso, despeje de baranda, ubicación del desagüe existente, peso real de una pieza de panel y de cada CLOUDLAB 844, dimensión real de largueros para el listón de bloqueo, prueba física de holgura de puerta CLOUDLAB, seguimiento con el ingeniero estructural por las cinco cifras específicas aún pendientes, y cotización final del tablero PVC. Organizado por qué llevar, qué medir y qué documento actualiza cada resultado — no registra datos medidos, solo referencia el destino de cada uno. Referenciado desde `caseta_compacta_build_checklist.md` (DOC-0103). |
| `[DECISION]` | Seguimiento con el ingeniero estructural: **resuelta** una de las cinco cifras pendientes de `DOC-0104` §7 — no hay líneas estructurales específicas (vigas/muros/columnas) requeridas para alinear el perímetro de la caseta compacta; toda el área de la huella (~1.66×4.24 m) está adecuadamente soportada. Esto resuelve uno de los cuatro criterios de ubicación en `DOC-0103` (el criterio estructural); el criterio de la chimenea sigue pendiente de medición en sitio (`DOC-0105`), quedando como el único criterio abierto para fijar la ubicación exacta. Las otras cuatro cifras de DOC-0104 §7 (carga admisible en kg/m², base de reparto, puntos de anclaje, confirmación del rango estimado) siguen sin registrar. |
| `[KB]` | Especificado el tratamiento de la cara exterior del panel para la caseta compacta, cerrando un vacío de diseño: se había especificado el forro interior (PVC/epóxico) pero nunca el lado expuesto al clima. Cara exterior: barniz exterior/marino o sellador impermeabilizante para madera exterior, no barniz de interior (no resiste UV/lluvia de Bogotá a largo plazo). Bordes de corte (las 14 líneas de empalme): sellar la veta expuesta y el interior de la cavidad con el mismo barniz exterior **antes** de instalar el herraje de bloqueo, no después — la veta de corte absorbe humedad más rápido que el resto del panel y es justo donde va el herraje que después no se puede inspeccionar; incorporado a la secuencia de la especificación de bloqueo en `DOC-0103`. Cara interior no requiere barniz, ya cubierta por el forro. |
| `[KB]` | Añadida imprimación previa al tratamiento de la cara exterior del panel (`DOC-0103`): sellador tapaporos, o el mismo barniz exterior diluido ~10–20%, antes de las manos a fuerza completa, con lijado suave entre capas. El MDF/OSB del panel absorbe de forma despareja sin esto — la veta de corte en particular puede hincharse o "afelpar" al primer contacto con líquido. Prioridad más alta en los 14 bordes de corte (misma secuencia ya especificada, ahora con el paso de imprimación explícito); recomendado también, con menor urgencia, en las caras planas exteriores.  |
| `[KB]` | Añadido `04_facility/caseta_compacta_shopping_list.md` (`DOC-0106`), consolidando en una sola lista de compras todo lo que hay que comprar para la caseta compacta — nada de lo listado está en inventario. Organizado por tipo de proveedor (ferretería, PVC/plásticos, pinturas/sellantes, techo, piso/drenaje, eléctrico), con cantidades estimadas y un resumen de prioridad de compra: lo que se puede comprar ya sin bloqueo, lo que falta cotizar (tablero PVC), lo que falta confirmar en cantidad exacta (teja de techo, forro de piso — dependen de resultados de `DOC-0105`), y lo que falta verificar en especificación (listón de bloqueo, 38×63 mm es el mínimo asumido). Referenciado desde `caseta_compacta_build_checklist.md` (DOC-0103). |
| `[DECISION]` | **Desviación documentada de `home_rnd_lab.md` (DOC-0020)**, decisión del propietario 2026-08-29: la caseta compacta usará **lona uso rudo como cobertura exterior única de techo y muros**, retirando la teja de PVC ondulada especificada anteriormente como cubierta rígida. DOC-0020 establece explícitamente que una lona nunca debe ser la cubierta estructural/única — esta desviación se documenta aquí en vez de aplicarse en silencio; DOC-0020 no se modifica y sigue rigiendo la caseta completa de tres zonas, esta decisión aplica solo a la caseta compacta (`DOC-0103`). La lona uso rudo no está registrada en `metadata/materials.yaml` ni `consumables.yaml` — es compra pendiente, no un material ya adquirido pese a la consulta inicial. Consecuencias registradas: (1) riesgo de encharcamiento sube sin cubierta rígida, requiere tensión adecuada; (2) ya no hay cámara de aire para condensación de techo — nuevo punto abierto, vigilar goteo en cara inferior de la lona; (3) peso de techo baja (~15–30 kg vs. ~50–100 kg estimado antes), muros suben levemente (~9–15 kg) — ambos dentro del margen ya aprobado en `DOC-0104`, sin ameritar nueva visita. El barniz exterior de los paneles se mantiene sin cambios — la lona es capa adicional, no sustituto del sellado de madera. Actualizados `DOC-0103`, `DOC-0104`, `DOC-0106` y el canvas de diseño (`ZoneCrossSection.dc.html`). |
| `[KB]` | **Corrección de identidad de material y refuerzo de cita de autoridad, 2026-08-29.** "Lona uso rudo" no era un material nuevo distinto — es la misma **Lona Impermeable Gris Reforzada Toolcraft 5×7m** ya referenciada en DOC-0020 y en `DECISIONS.md` línea 434 (*"La lona Toolcraft 5×7m es una segunda piel de cubierta; no reemplaza la envolvente rígida"* — cita de autoridad más fuerte que la usada en la entrada anterior, una decisión formal registrada, no solo un principio de diseño). El propietario confirmó tenerla en propiedad; **añadida a `metadata/materials.yaml`** como `MAT-TARP-TOOLCRAFT-001` (180 g/m², HDPE, tejido 14×14 hilos/pulgada², ojillos de aluminio, refuerzos remachados, doble costura — especificaciones de ficha de producto). También corregido `MAT-PANEL-RECOVERED-SET-001` (cantidad y dimensiones de los 14 paneles, antes sin confirmar pese a estar establecidas en el diseño desde hace varios turnos). Con el peso real (180 g/m², no el ~300–500 g/m² genérico asumido antes), la lámina completa de 35 m² pesa solo ~6.3 kg — mucho más liviana de lo estimado, reduce aún más la nota de carga de `DOC-0104`. **Cobertura parcial confirmada:** una sola lámina (35 m²) cubre techo (~7.9 m²) + los 6 muros de la cámara principal (~26.78 m²) ≈ 34.68 m², dejando solo ~0.3 m² de margen — el muro del lado de la puerta del buffer queda excluido por decisión del propietario, cubierto con un material aún sin definir. Actualizados `DOC-0103`, `DOC-0104`, `DOC-0106`, `metadata/materials.yaml` y el canvas de diseño. |
| `[KB]` | Resuelto el material de cobertura del muro del lado de la puerta (buffer), único punto pendiente tras la exclusión de la lona: **retal del tablero PVC espumado ya comprado para el forro interior**, no material nuevo. Mylar y mantas isotérmicas descartados para este uso — ambos ya están comprometidos por completo en la barrera radiante interior (`materials.yaml`) y ninguno está pensado para exposición exterior permanente (se rasgan con facilidad, sin clasificación UV/lluvia, ya documentado antes en esta misma sesión). La superficie real a cubrir es pequeña (~0.6 m²) porque la puerta exterior ya lleva su propia cara de tablero PVC — solo el panel alrededor del marco queda expuesto. Secuencia: imprimación → lijado → barniz (igual que el resto del panel) → retal de PVC atornillado encima. Actualizados `DOC-0103` y `DOC-0106`; ítem cerrado, sin compra adicional. |
| `[KB]` | Añadido `04_facility/caseta_compacta_build_checklist.md` (`DOC-0103`) consolidando la sesión de diseño de una caseta compacta en la terraza de Bogotá, dimensionada solo para las dos tiendas CLOUDLAB 844 (subconjunto de la huella descrita en `home_rnd_lab.md`, DOC-0020). Incluye presupuesto de 7 paneles de set recuperados (corregido a corte por mitad exacta, 1.20+1.20 m, sin travesaño en el borde), plan de aislamiento de barrera radiante con materiales existentes (Mylar, mantas isotérmicas, manta EVA — sin EPS), y checklist priorizado de bloqueantes vs. pendientes vs. diferibles. Confianza `LOW`, estado `draft`; ninguna construcción ha iniciado. Diseño visual complementario en `Main.dc.html` / `ZoneCrossSection.dc.html` / `canvas.json` del mismo directorio. |

### 2026-08-28

| Tipo | Descripción |
|---|---|
| `[KB]` | Añadido `09_research/weekly_brief_2026-08-28.md` (`DOC-0102`) con literatura sobre sustratos alternativos, producción circular, poscosecha, deshidratación, beta-glucanos y extracción verde. Registradas las fuentes `paper_033`–`paper_039` en la base de literatura, índice y bibliografía. Todo permanece `PENDIENTE DE VALIDACIÓN`; no se modificaron SOPs, CANON ni setpoints. |


### 2026-08-23

| Tipo | Descripción |
|---|---|
| `[KB]` | Añadido `09_research/incubation_fruiting_chambers_state_of_knowledge_2026.md` (`DOC-0101`) con commissioning multipunto, calor de bloque, CO₂/flujo, punto de rocío/VPD diagnóstico, sensores, control local, IoT, visión, CFD, MPC/PINN y bioaerosoles. Nuevas fuentes `facility_023`–`facility_026` y `safety_003`–`safety_004`; ARK-013–ARK-019. Sin setpoints ni cambios automáticos de SOP. |
| `[DECISION]` | Integrada DEC-014: el pasillo de Bogotá queda como transición sanitaria y el laboratorio limpio se ubica en un recinto separado sobre la terraza; se preserva la arquitectura posterior de Tenjo y DEC-015. |
| `[EQUIP]` | Integrado el registro visual del All American 1941X: modelo y serial C0046139 observados; capacidad canónica 41 qt / 39 L según fabricante; commissioning y validación siguen pendientes. |
| `[KB]` | Aclarada la transcripción de ICAR-DMR: el diagrama imprime `>1500 ppm`; la lectura tipográfica es clara, pero su validez fisiológica/editorial no está demostrada. Permanece fuera de setpoints. |


### 2026-08-15

| Tipo | Descripción |
|---|---|
| [KB] | Pasada profunda de literatura: moho verde en shiitake (paper_029), edad de materia prima antes de deshidratación (paper_030), identidad/fracción de bioactivos de *H. erinaceus* (paper_031) y UV-C poscosecha de shiitake (paper_032). Añadido \`09_research/deep_literature_pass_2026-08-15.md\`; sin cambios a SOPs, CANON ni parámetros activos. |

### 2026-08-14

| Tipo | Descripción |
|---|---|
| [KB] | Curadas cuatro fuentes del briefing: calcio por cepa en shiitake (paper_027), inducción por masa/método (paper_022), sustitución parcial por podas agroforestales (paper_028) y sustrato paja–tuza para *H. erinaceus* (paper_019). Añadido \`09_research/weekly_brief_2026-08-14.md\`; todas permanecen PENDIENTE DE VALIDACIÓN y no modifican SOPs ni el CANON. |

### 2026-08-03

| Tipo | Descripción |
|---|---|
| [KB] | Añadido `09_research/intake/shiitake_lot1_preproduction_validation.md`: ficha de distribución térmica, diseño de formulación control/comparación de contaminación y registro de comisionamiento del autoclave. Estado PENDIENTE DE VALIDACIÓN; no modifica SOPs ni parámetros activos. |

| [KB] | Curadas cuatro fuentes primarias para el primer lote de shiitake: interacción genotipo–formulación–spawn run (paper_013), humedad–masa–filtro de bloque (paper_014), incubación y pardeamiento (paper_015), y empaque activo en frío (paper_016). Añadido `09_research/weekly_brief_2026-08-03.md`; la evidencia no modifica SOPs ni parámetros activos. |

### 2026-08-01

| Tipo | Descripción |
|---|---|
| [KB] | Incorporadas cinco fuentes revisadas en el informe semanal del 2026-07-31: sustrato y suplementación de shiitake (paper_008), shiitake en sustrato compostado (paper_009), preservación poscosecha (paper_010), temperatura de almacenamiento de shiitake (paper_011) y secado/extracción de P. ostreatus (paper_012). Añadido 09_research/weekly_brief_2026-07-31.md. La curaduría no modifica SOPs ni parámetros activos. |

### 2026-07-24

| Tipo | Descripción |
|---|---|
| `[DECISION]` | El propietario autorizó explícitamente implementar el cambio de especie en SOPs y documentos dependientes. La decisión de shiitake queda identificada como **DEC-013**; *P. djamor* permanece como candidato futuro. |
| `[ARCH]` | Resuelta la colisión de IDs: DEC-011 conserva la decisión de arquitectura de `INDEX.yaml`, DEC-012 la línea base de recuperación y DEC-013 la prioridad de shiitake. |
| `[SOP]` | `06_operations/quality_control.md` reescrito para el piloto de shiitake: compuertas de spawn, formulación, ciclo térmico, instrumentación y especificación por cepa; retirados setpoints y criterios heredados de *P. djamor*. |
| `[KB]` | `README_MCP.md`, `INDEX.yaml`, `FARM_BRAIN.md`, `CURRENT_OPERATIONS.md` y el snapshot histórico alineados con DEC-013 y 0 lotes activos. |
| `[KB]` | KPIs, sustratos y síntesis de investigación distinguen literatura de parámetros aprobados; BE, contaminación, vida útil y bandas ambientales quedan pendientes del piloto. |
| `[EQUIP]` | `fruiting.md`, `workflow.md`, `environmental_control.md`, `martha.md` y `mixers.md` pasan a comisionamiento de shiitake sin ciclos ON/OFF universales ni ACH inferido. |
| `[BIZ]` | Economía, proveedores, precios y empaque dejan de modelar *P. djamor* como producto principal; el modelo comercial de shiitake queda pendiente de costo, compradores, vida útil y rendimiento reales. |
| `[SPECIES]` | *H. erinaceus* y *P. ostreatus* quedan explícitamente fuera del arranque; corregida la atribución del ensayo Mori et al. (2009). |
| `[KB]` | `literature_audit_2026-07-23.md` registra como resuelto el hallazgo diferido del SOP de control de calidad. |

### 2026-07-23

| Tipo | Descripción |
|---|---|
| `[KB]` | Auditoría profunda de cinco fuentes adjuntas; nuevo `09_research/literature_audit_2026-07-23.md` con método, localizadores y hallazgos diferidos. |
| `[KB]` | Corregida `paper_001`: Zurbano, Bellere & Savilla (2017), DOI 10.22137/ijst.2017.v2n1.03, máximo 31,10% BE; retirados autores, revista, BE 112% y parámetros no medidos. |
| `[KB]` | Corregida `paper_002`: Mori et al. (2009) es un ensayo clínico pequeño sobre deterioro cognitivo leve, no un estudio celular de NGF. |
| `[KB]` | Incorporada Salmones (2017), DOI 10.33885/sf.2017.46.1177, y ampliadas las fichas de Mycelium Running, ICAR-DMR, UNAPCAEM y Chang & Miles. |
| `[SPECIES]` | Shiitake: temperatura e inducción quedan dependientes de la clase de cepa; se retira la afirmación universal de 10–16°C/no tropical. |
| `[SPECIES]` | P. djamor se mantiene como candidato futuro; retirados setpoints universales de FAE/CO₂/BE, equivalencias timer→ACH e incompatibilidad absoluta con eucalipto. |
| `[KB]` | `metadata/species.yaml`, índice, bibliografía y preguntas abiertas distinguen evidencia de literatura, parámetros operacionales y bloqueadores de preproducción. |
| `[KB]` | La auditoría inicial no modificó SOPs y señaló `06_operations/quality_control.md`; el hallazgo fue autorizado y resuelto el 2026-07-24 bajo DEC-013. |

### 2026-07-14

| Tipo | Descripción |
|---|---|
| `[DECISION]` | **DEC-013:** *Lentinula edodes* (shiitake) pasa a ser la especie prioritaria de arranque. DEC-004 queda supersedida; *Pleurotus djamor* queda como candidato futuro y fuera del foco inicial. |
| `[SPECIES]` | `FARM_BRAIN.md`, `CURRENT_OPERATIONS.md`, `01_species/lentinula_edodes.md` y `metadata/species.yaml` alineados con shiitake como prioridad 1 y estado de pre-producción con 0 lotes activos. |
| `[SOP]` | `06_operations/production_schedule.md` reemplaza el ciclo corto y la proyección semanal de *P. djamor* por un marco shiitake de 90–150 días, sin proyección de rendimiento hasta validación local. |
| `[SOP]` | `06_operations/batch_tracking.md` presenta `LE` como código de ejemplo primario. El primer lote queda condicionado a spawn trazable, formulación aprobada y ciclo de autoclave comisionado y validado. |

### 2026-07-10

| Tipo | Descripción |
|---|---|
| `[EQUIP]` | **Operational Consistency Pass 1 (C2), reconciliado:** `04_facility/home_rnd_lab.md`, `05_equipment/autoclaves.md`, `metadata/equipment.yaml` — autoclave All American presente físicamente en sitio (garaje; confirmado por el propietario, 2026-07-10); capacidad de 44 L atribuida al propietario, modelo y capacidad nominal oficial pendientes de confirmar contra la placa del equipo; puesta en marcha (banco de pruebas) pendiente; validación de ciclos de esterilización pendiente; no utilizado todavía en producción. |
| `[SOP]` | **C3/C5:** `CURRENT_OPERATIONS.md` — CO₂ de colonización ya no se presenta como objetivo de control <2000 ppm (bolsa sellada es tolerante, no controlada); HR de fructificación corregida de 90–95% a 85–90% (canónico en `01_species/pleurotus_djamor.md`). |
| `[SPECIES]` | **C5/M2/M3:** `metadata/species.yaml` alineado con sus documentos canónicos — `pleurotus_djamor.humidity_percent` a [85,90]; `hericium_erinaceus.be_range_percent` a [80,120] (sustrato primario Master's Mix); `pleurotus_ostreatus.co2_ppm_max` a 1000. |
| `[SOP]` | **H2:** `CURRENT_OPERATIONS.md` — plantilla de lote activo corregida de código de especie "SP" a "DJ" para P. djamor, conforme a `06_operations/batch_tracking.md` (fuente canónica de numeración de lotes). |
| `[SOP]` | **H7:** `03_spawn/grain_spawn.md` — disparador de inicio de Fase 2 corregido de tres a un ciclo de producción documentado, conforme a `03_spawn/laboratory_roadmap.md` §9. |
| `[SOP]` | **M4:** `03_spawn/lc.md` — reconciliada contradicción interna entre "usar en 30 días o descartar" y "vida útil de 2–3 meses"; 30 días queda como recomendación operacional de vigor, 2–3 meses como techo de vida útil refrigerada (conforme a `culture_storage.md`). |
| `[SOP]` | **M5:** `06_operations/batch_tracking.md` — añadidos campos de tipo/apariencia de contaminante y día de detección a la plantilla de bitácora de lote, referenciando `02_substrates/contamination.md`. |
| `[KB]` | **M6, reconciliado:** `08_brand/packaging.md` — eliminada distinción de política no sustentada entre un límite "conservador" de 5 días y una observación interna de 5–7 días; la etiqueta remite ahora directamente a la duración de refrigeración de `06_operations/quality_control.md` (5–7 días), con el valor final de etiqueta marcado como pendiente de validación (ver también la verificación INVIMA pendiente en el mismo documento). |

### 2026-07-08

| Tipo | Descripción |
|---|---|
| `[DECISION]` | **DEC-008** — Reconciliación de arquitectura (Opción B): los documentos de gobernanza/navegación deben reflejar el filesystem real, no una estructura aspiracional. Descarta las carpetas idealizadas `05_laboratory/`, `10_living/` y el árbol `operations/` de nivel superior. |
| `[ARCH]` | `00_project/REPOSITORY_MAP.md` — corregidas todas las rutas fantasma: `05_laboratory/`→`05_equipment/`; documentos vivos (`CURRENT_OPERATIONS`, `DECISIONS`, `LESSONS_LEARNED`) a la raíz de `knowledge_base/`; añadidos `10_ai_workflows/` y ubicación de docs vivos/metadata/references. |
| `[ARCH]` | `00_project/KNOWLEDGE_ARCHITECTURE.md` — la sección "Operations Directory" (System 2) marcada como *PLANNED — not yet instantiated*; se enruta a plantillas de `06_operations/` y a `CURRENT_OPERATIONS.md` hasta el primer lote. |
| `[ARCH]` | `00_project/EDITORIAL_GUIDELINES.md` — corregida referencia rota `02_substrates/masters_mix.md` → `substrate_library.md`. |
| `[KB]` | **Cierre de DEC-007:** eliminada la carpeta `knowledge_base/11_sources/` (tombstone `SRC-0004.md`) con `git rm`; contenido recuperable en historia de git. Retirada su línea de `REPOSITORY_MAP.md`. Los alias `SRC-####` en documentos de dominio se difieren a la unificación de identificadores (Fase 2). |
| `[DECISION]` | **Tarea 1.7 completada — DEC-009:** jerarquía de precedencia canónica reconciliada. Adoptado modelo de dos ejes: **Autoridad Normativa** (qué documento prevalece en un conflicto) vs. **Estado Operacional** (qué está pasando ahora; nunca anula la autoridad normativa). Sin cambios a parámetros de cultivo, convenciones de identificadores ni estructura de carpetas. |
| `[ARCH]` | `SETAS_DE_LA_PENA_CANON.md` §14 — reescrita como única fuente de verdad de precedencia: §14.1 Autoridad Normativa (9 niveles, incluye `DECISIONS.md` y Estándares de Gobernanza), §14.2 Estado Operacional (5 niveles), §14.3 Interacción entre los dos ejes. |
| `[ARCH]` | `00_project/AI_AGENT_PROTOCOL.md` §6 — reemplazada tabla de jerarquía propia por referencia a CANON §14. |
| `[ARCH]` | `00_project/EDITORIAL_GUIDELINES.md` §4 — reemplazado diagrama de jerarquía propio por referencia a CANON §14. |
| `[ARCH]` | `00_project/SYSTEM_FLOW.md` §11 — aclarado que el diagrama describe el gobierno por subsistema, no precedencia; referencia CANON §14 como fuente exclusiva de precedencia. |

### 2026-06-29

| Tipo | Descripción |
|---|---|
| `[ARCH]` | Creación inicial de la knowledge base completa — 50 documentos |
| `[ARCH]` | Creación de `SETAS_DE_LA_PENA_CANON.md` — documento arquitectural máximo |
| `[ARCH]` | Creación de `README_MCP.md` — reglas de recuperación para modelos de lenguaje |
| `[ARCH]` | Creación de `FARM_BRAIN.md` — snapshot operacional, carga siempre |
| `[ARCH]` | Adición de `load_priority` en frontmatter de todos los documentos |
| `[KB]` | Creación de `metadata/species.yaml`, `equipment.yaml`, `substrates.yaml`, `kpis.yaml` |
| `[KB]` | Creación de `09_research/literature_database.md` — 5 papers, 4 libros, 4 recursos web |
| `[KB]` | Creación de `references/bibliography.md` — bibliografía completa APA |
| `[EQUIP]` | Pedidos Amazon confirmados: CLOUDLAB 844, T7, SHT3x ×2, ESP32 ×3, SCD30 ×2, TICONN ×2, H4 ×2 |
| `[DECISION]` | ESP32 + ESPHome seleccionado sobre soluciones comerciales cerradas |
| `[DECISION]` | SHT3x (Sensirion) seleccionado como sensor T/HR principal |
| `[DECISION]` | VIVOSUN H05 sensor HR descartado — sesgo confirmado +30–35% |
| `[DECISION]` | P. djamor seleccionado como especie prioritaria Fase 1 |
| `[DECISION]` | Paja de trigo pasteurizada seleccionada como sustrato inicial |
| `[DECISION]` | Timer mecánico descartado como mecanismo de control FAE |
| `[ARCH]` | Creación de `CHANGELOG.md`, `DECISIONS.md`, `CURRENT_OPERATIONS.md`, `LESSONS_LEARNED.md` |

### 2026-07-04

| Tipo | Descripción |
|---|---|
| `[KB]` | **(Reconstrucción de rastro)** Registro de fuente SRC-0004 / `guide_001` (Grassi et al. 2019, IMiBio) — guía de extensión; valor en diseño de planta e IPM, no en parámetros biológicos. Curaduría: incorporación acotada. |
| `[KB]` | **(Reconstrucción de rastro)** Registro de fuente paper_006 / `paper_006` (Rodríguez Valencia & Jaramillo López 2005, Cenicafé/FNC) en índice, base de literatura y bibliografía. Fuente Tier 2 colombiana, ★★★★★ para *L. edodes* y *G. lucidum*. |
| `[KB]` | **(Reconstrucción de rastro)** `02_substrates/substrate_library.md` — nueva sección "Subproductos de Café (Colombia)": C/N de materias primas (pulpa 31, borra 33, aserrín tallo 47, salvado trigo 21, maíz 34), formulaciones T2 (shiitake, 57,6%) y T12/T13/T14 (ganoderma), humedad 62,5%, partícula 0,5–2 cm. Fuente: paper_006. |
| `[KB]` | **(Reconstrucción de rastro)** `01_species/ganoderma_lucidum.md` — parámetros por etapa precisados (pH 4,2–5,3, primordios 30°C, HR escalonada 90→70–80→30–40%, CO₂ ~350 ppm disparador de píleo, luz 50–450 lux, fruiting óptimo 27–32°C); open question de temperatura en Tenjo resuelta (requiere calefacción → Fase 2). `confidence` a `high`. Fuente: paper_006. |
| `[KB]` | Registro de fuente ref_alt_001 / `book_005` (Piepenbring 2015, *Introducción a la Micología en los Trópicos*, APS Press) como referencia académica `on_request` en `bibliography.md`, `literature_index.md` y `literature_database.md`. Curaduría: reference-tier, sin impacto operacional. |
| `[KB]` | `01_species/ganoderma_lucidum.md` — nota nomenclatural *G. lingzhi* (Cao et al. 2012) sin. *G. lucidum*; relevante para etiquetado/claims INVIMA. Fuente: ref_alt_001. |
| `[SOP]` | `02_substrates/sterilization.md` — añadida ruta artesanal de vapor a presión atmosférica (5 h desde ebullición local, ~91°C a 2.600 m) marcada como *pasteurización intensa*, NO esterilización; estado *Supported Hypothesis*, requiere banco de pruebas en Tenjo. Fuente: paper_006 (Cenicafé, paper_006). |
| `[KB]` | `01_species/lentinula_edodes.md` (U-3) — incubación 20–25°C (óptimo 25°C, rango 21–27°C); tasa de inoculación 3,6% comercial / 5–7,5% propia; sustrato de café (formulación T2, ~57%); nota de cepas tolerantes a calor L54/L4055 como *conflicting evidence* al rango 10–16°C; variante corta de choque térmico (12°C, 2–4 h). Fuente: paper_006. |
| `[KB]` | `02_substrates/contamination.md` (U-5) — causa específica de *Neurospora* (sustrato dejado en el esterilizador); baja capacidad antagónica del shiitake → esterilización obligatoria. Fuente: paper_006. |
| `[KB]` | `04_facility/incubation.md` + `fruiting.md` (U-6) — dimensionamiento 1 m³/3,7 kg de sustrato; desinfección de cuarto (formol 0,3% + CaCO₃); cobertura de plástico por clima (negro incubación / transparente fructificación, clima frío). Fuente: paper_006. |
| `[KB]` | `02_substrates/supplementation.md` (U-7) — compuestos de calcio (CaCO₃/CaSO₄) mínimo funcional ≥0,6% para estabilizar producción y estimular crecimiento hifal. Fuente: paper_006 (Royse & Sánchez vía Cenicafé). |
| `[KB]` | `metadata/substrates.yaml` — nuevas entradas `coffee_substrate_shiitake_t2` y `coffee_substrate_ganoderma_t12` (composición, C/N, BE, `validation_status: needs_field_validation_tenjo`); bloque `calcium_compounds` (mín. 0,6%). Sync cross-reference paper_006. |
| `[KB]` | `metadata/species.yaml` — `ganoderma_lucidum` actualizado (fruiting 27–32°C, incubación 25–32°C, pH 4,2–5,3, HR escalonada, CO₂ trigger 350 ppm, luz 50–450 lux, `requires_active_heating_tenjo: true`); `lentinula_edodes` (incubación óptima 25°C, tasa inoculación 3,6–7,5%, cepas L54/L4055, sustrato café). Sync cross-reference paper_006. |
| `[KB]` | Incorporados 5 PDFs subidos por el usuario a `09_research/literature_database.md`, `literature_index.md` y `references/bibliography.md`: `book_006` (Chang, Buswell & Miles 1993, *Genetics and Breeding of Edible Mushrooms* — genética/mating types, hibridación Pleurotus, mejoramiento Lentinula; referencia de fondo para spawn propio Fase 3), `book_007` (Chang & Miles 2004, *Mushrooms: Cultivation, Nutritional Value, Medicinal Effect and Environmental Impact* 2ª ed. — antes en "literatura pendiente"; capítulos dedicados Pleurotus/Lentinula/Ganoderma), `guide_002` (ICAR-DMR 2020, *Growing Oyster Mushroom* — protocolo cuantificado P. djamor: spawn 3%/10%, cultivo madre 25±2°C/pH 7, BE 80–100%), `guide_003` (MushWorld 2004, *Mushroom Growers' Handbook 1* — spawn de grano, sala limpia, growing houses, plagas, poscosecha), `guide_004` (Chang ca. 2010, UNAPCAEM Training Manual — plantilla pedagógica). PDFs originales archivados en `09_research/source_pdfs/`. |
| `[KB]` | `01_species/pleurotus_djamor.md` — nueva sección "Cultivo Madre y Spawn" con datos de guide_002 (PDA/MEA 25±2°C pH 7, spawn 15–20 días, tasa inoculación 3%/10%); nota de precaución sobre cifra "CO₂ >1,500 ppm" de guide_002 (interpretada como techo de tolerancia, no objetivo — mantener 500–1,500 ppm como rango operacional). |

---

## Plantilla de entrada

```
### YYYY-MM-DD

| Tipo | Descripción |
|---|---|
| `[TIPO]` | Descripción concisa del cambio. Referencia a documento afectado si aplica. |
```

---

*Este archivo se actualiza cada vez que un cambio significativo ocurre en el proyecto.*
*Eventos de producción van en `06_operations/batch_tracking.md`.*
