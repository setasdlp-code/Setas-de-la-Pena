# Hallazgos del primer ciclo

| Prioridad | Evidencia reproducible | Tratamiento |
|---|---|---|
| Alta | Con 10 kg físicos y 8 retenidos, el panel podía contar los 10 kg. El lanzamiento contaba 2. | Se usa la disponibilidad del libro de reservas antes de buscar y costear. Ver formulador-best.test.js. |
| Alta | Dos especies con la misma firma de receta podían compartir un pronóstico en el guardado remoto. | Ambos puentes exigen especie y firma. La reescritura local conserva el registro anterior por ID. Ver recetario-model-bridge.test.js. |
| Alta | Una etiqueta de pesaje podía marcar la medición como completa aunque faltara la masa. | La ficha exige un número positivo. Un dato crudo ausente se guarda como nulo. Ver eb-forecast-record.test.js. |
| Media | El generador interpretaba una lista de especies vacía como universal. | Se alineó con la interfaz. La segunda restricción del único ingrediente afectado ya impedía aceptarlo. Ver perito-scenarios.test.js. |
| Pendiente | De 89 identificadores únicos, 16 tienen provenance estructurada y 34 carecen de notas. El único costo cero tiene explicación. | Revisar primero las fuentes de los insumos del lote elegido. Ausencia de una nota no demuestra que un valor sea incorrecto. |

Las correcciones de guardado aplican a escrituras nuevas. No se reescribieron expedientes históricos. No se ha comprobado si existen registros afectados en la instalación real.
