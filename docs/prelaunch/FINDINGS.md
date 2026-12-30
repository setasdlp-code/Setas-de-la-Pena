# Hallazgos del primer ciclo

| Prioridad | Evidencia reproducible | Tratamiento |
|---|---|---|
| Alta | Con 10 kg físicos y 8 retenidos, el panel podía contar los 10 kg. El lanzamiento contaba 2. | Se usa la disponibilidad del libro de reservas antes de buscar y costear. Ver formulador-best.test.js. |
| Alta | Dos especies con la misma firma de receta podían compartir un pronóstico en el guardado remoto. | Ambos puentes exigen especie y firma. La reescritura local conserva el registro anterior por ID. Ver recetario-model-bridge.test.js. |
| Alta | Una etiqueta de pesaje podía marcar la medición como completa aunque faltara la masa. | La ficha exige un número positivo. Un dato crudo ausente se guarda como nulo. Ver eb-forecast-record.test.js. |
| Media | El generador interpretaba una lista de especies vacía como universal. | Se alineó con la interfaz. La segunda restricción del único ingrediente afectado ya impedía aceptarlo. Ver perito-scenarios.test.js. |
| Pendiente | De 89 identificadores únicos, 16 tienen provenance estructurada y 34 carecen de notas. El único costo cero tiene explicación. | Revisar primero las fuentes de los insumos del lote elegido. Ausencia de una nota no demuestra que un valor sea incorrecto. |

Las correcciones de guardado aplican a escrituras nuevas. No se reescribieron expedientes históricos. No se ha comprobado si existen registros afectados en la instalación real.

## Etapa 3 · Auditoría del 30 de diciembre de 2026

| Prioridad | Hallazgo y efecto | Resolución o pendiente |
|---|---|---|
| Alta | El verificador de build-ground-truth-corpus.js aceptaba filas sin resultado numérico o sin copia del pronóstico. El corte se aplicaba al censo y se omitía al exportar fixtures. | Comparación íntegra de la instantánea, cero explícito y disponibilidad anterior al corte para el corpus. Casos sintéticos en build-ground-truth-corpus.test.js. |
| Alta | El censo podía duplicar lotes o aceptar una receta distinta. Una cosecha podía apuntar a dos lotes. | Conciliar identidades antes de medir, comprobar composición y versión. Pruebas en prospective-census.test.js. |
| Alta | [Índice abreviado](../../knowledge_base/09_research/literature_index.md) líneas 49 y 54 frente a [base bibliográfica](../../knowledge_base/09_research/literature_database.md) y [bibliografía](../../knowledge_base/references/bibliography.md). paper_002 cambia entre 2008 y 2009. paper_007 figura como Mori 2009 y Salmones 2017. | Suspender la atribución por ID aislado. Contrastar título, autor y año con el original antes de corregir la referencia canónica. |
| Media | Royse y Bahler (1986) figura con distintas iniciales de Bahler en las líneas 49 y 165 de la bibliografía. | Cotejar la edición primaria. No fusionar automáticamente. |
| Media | Tres fuentes sin afirmación vinculada en aserrin_alamo, rastrojo_sorgo y cascarilla_girasol. Ninguno de los 16 campos vigentes identifica responsable en verifiedBy. | Revisar pertinencia y conservar referencias de contexto. No completar responsables por inferencia. |

El [índice](bibliography.json) conserva 227 apariciones entre manifiestos YAML, base de literatura, índice breve y bibliografía. Agrupa repeticiones por DOI (27 grupos), ID (44) y título normalizado (35). Se solapan y no equivalen a 106 publicaciones duplicadas. Faltan autores explícitos en 70 apariciones, año en 67, año exacto en otras 10, título en 5 y DOI o URL en 105. Algunos registros son punteros o abreviaturas.

Se buscaron marcadores en 116 Markdown de 01_species, 02_substrates, 03_spawn, 09_research y references. La lista withoutDetectedMarker señala 17 para inspección manual, incluidas posibles citas en prosa. catalogSources ubica 8 de 22 fuentes por localizador. fieldsWithLocatorMatch identifica 17 de 39 campos con referencia. Para los otros 22 no se encontró coincidencia por esa vía. withoutStructuredClaim enumera los 317 restantes. La coincidencia no prueba que el texto respalde el valor, su unidad o su aplicabilidad local. No se verificaron publicaciones externas ni mediciones.

El control remoto de #643 falló en formulator-action-hierarchy.browser.cjs (72 de 73 recorridos aprobados). Los paneles anteriores al editor dejaban el porcentaje editable fuera del primer pantallazo de 1366 × 768. Se trasladaron las consultas documentales debajo de la revisión. El porcentaje volvió a y=708. La prueba original pasó en los cuatro anchos, sin alterar límites ni aserciones.
