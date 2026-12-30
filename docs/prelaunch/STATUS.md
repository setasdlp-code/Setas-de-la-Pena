# Estado del primer ciclo · 28 de diciembre de 2026

Base de Git verificada contra origin/main en c45d7c57. Punto de recuperación local de las mejoras previas de Bodega en c5341391. Rama codex/formulador-cobertura.

| Área | Estado y evidencia |
|---|---|
| Diagnóstico | Tres auditorías en copias aisladas. Revisión independiente del parche sin defectos graves observados |
| Recomendaciones | La ruta activa pasa de runHybridRecipeSearch a perito-scenarios.js. El panel Mejor con Bodega limita las cantidades disponibles antes de buscar y comparar costos |
| Registro | Verificada la separación de especies y la conservación local al reescribir la lista. Pendiente comprobar expedientes reales con autorización |
| Preparación | Se reutiliza el control existente de diez requisitos. Ninguna verificación física se ha marcado como cumplida |
| Ensayo | Ciclo completo local con aceptación de eventos en memoria, QR, mediciones y pronóstico probados con datos ficticios |
| Aprendizaje | El control de deriva pasó. Falta ground-truth-fixtures.json para la regresión de campo |

## Resultados

- node build.js y git diff --check pasaron.
- npm test registró 2.516 pruebas unitarias aprobadas y 18 de 19 controles de interfaz. El control móvil 01 agotó el tiempo al ejecutar varios navegadores. Pasó en solitario en 30,6 s con el límite original de 45 s.
- Las dos pruebas adicionales de prelaunch.test.js y las siete de recetario-model-bridge.test.js pasaron por separado.
- El recorrido ampliado de Bodega agotó la carga en paralelo y pasó sus siete comprobaciones en solitario, incluida la exclusión de existencias totalmente reservadas.
- En la primera ejecución conjunta, scripts/prelaunch.cjs informó 11 grupos correctos, un tiempo agotado en multi-device-sync y ausencia de corpus. Al repetir por separado, la prueba de sincronización pasó, incluidos los ajustes simultáneos. Ejecutar las suites en serie en máquinas con CPU limitada.

## Próxima verificación

Revisar la procedencia de los insumos elegidos y completar la [lista del responsable](READINESS.md) en la instalación prevista. Conservar por separado la autorización de lanzamiento y la validación posterior de resultados.

## Segundo ciclo · Procedencia del catálogo

El [informe por insumo](CATALOG.md) revisa cuatro campos de cada uno de los 89 ingredientes al 28 de diciembre de 2026. Hay 16 campos con fecha vigente, 23 con fuente sin fecha de verificación y 317 sin referencia estructurada. Los 16 campos vigentes no equivalen a 16 ingredientes con todos los datos verificados.

En el Formulador y Producción, abrir **Fuentes de la receta**. Al planificar desde cualquiera de las dos rutas se guarda una copia de los valores de catálogo, sus referencias disponibles, método y estado en recipeRef.catalogReview. En Bitácora se consulta esa copia al abrir el lote en computador o teléfono. Para un lote anterior sin copia no se reconstruye el pasado con el catálogo actual.

El panel usa el catálogo base. Mantiene separados precios de inventario, ajustes manuales y costos de referencia. No acredita el precio pagado ni la composición medida del lote. El estado documental no modifica el orden de las recomendaciones ni la autorización de lanzamiento.

La [lista de preparación](READINESS.md) incluye el resultado del ejemplo sintético del ensayo. Confirmar la receta prevista antes de usar esa lista para una operación real.

Validación del segundo ciclo. Pasaron 2.522 pruebas unitarias y 19 controles de interfaz en npm test, sin cancelaciones ni omisiones. También pasaron lot-eb-forecast y lot-measurement en Chromium con registros sintéticos. La revisión de fuentes no se contrastó con documentos externos ni con datos de producción.

## Etapa 3 · 30 de diciembre de 2026

Base de trabajo 73580f7a del [PR #643](https://github.com/setasdlp-code/Setas-de-la-Pena/pull/643), abierto al iniciar y cuatro commits por delante de main e3dcae3c. La rama codex/etapa3 depende de ese PR. Revisar la base y las diferencias al integrarse el anterior. Inventario, reservas, FIFO, captura de pronósticos, fichas históricas y ensayo ya estaban en esa rama.

La cobertura permanece en 16 vigentes, 23 sin fecha y 317 sin referencia sobre 356 campos. El nuevo [índice bibliográfico](bibliography.json) permite rastrear 17 campos hasta localizadores en la base de conocimiento. Revisar [discrepancias y límites](FINDINGS.md) antes de atribuir resultados. Las alertas no cambian el ranking.

El operador puede consultar el panel en Receta, el origen del precio en Fuentes de la receta y la versión congelada en la ficha del lote cuando existe. El control de importación es local y explícito. Ningún expediente se migró. Siguiente paso humano pendiente en [READINESS](READINESS.md). La exactitud de campo sigue indeterminada.

Actualización de integración. main avanzó a cd16cc77 y #643 quedó en conflicto. Se integró main en la rama de trabajo en e1025864 con reconstrucción de los generados. El PR de esta etapa se dirige a main e incluye los commits de #643 sin modificar su rama. Evitar integrar el mismo trabajo dos veces. Para revisar exclusivamente la etapa 3, comparar 73580f7a con 256193a4 y consultar también las actualizaciones de esta bitácora.
