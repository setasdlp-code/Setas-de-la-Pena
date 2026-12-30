# Verificación local

Desde la [raíz de Setas OS](../../field-os-simulador/setas-os/), con dependencias del proyecto y Chromium instalados, ejecutar en orden

```sh
node build.js
npm test
npm run --silent test:prelaunch > /tmp/setas-prelaunch.json
```

El último comando escribe el avance en stderr y un informe JSON en stdout. Conserva el código de salida del proceso para distinguir resultados. Cada fallo incluye el comando individual y el final de su registro. El ensayo continúa si un control falla.

| Código del ensayo | Interpretación |
|---|---|
| 0 | Pasaron los controles seleccionados, incluida la comparación con los datos disponibles |
| 1 | Falló al menos un control. Revisar el diagnóstico individual incluso si también falta el corpus |
| 2 | Todos los controles técnicos pasaron y el verificador indicó que falta el archivo de datos de campo |

El código 2 pertenece al comando conjunto. El informe individual perito-regression-report.js usa su propia convención de salida. Consultar [CAPTURA-CORPUS.md](../../field-os-simulador/setas-os/CAPTURA-CORPUS.md) para los requisitos de un conjunto de datos verificable.

## Alcance

El ensayo combina pruebas de catálogo, búsqueda, guardado, pronósticos, asignación de inventario, preparación, recuperación, sincronización y comparación con referencias. Los seis recorridos en Chromium cubren Bodega, pronóstico del lote, mediciones, QR, sincronización entre clientes y ciclo del lote. Se usan datos sintéticos y servicios locales. No se escriben datos de clientes en la instalación de producción.

El comando no aprueba una intervención real. El estado de preparación específico se verifica en la aplicación y queda bajo responsabilidad humana.

## Repetir la auditoría del catálogo

Desde la misma raíz, usar la fecha de corte deseada en UTC. Para limitar la salida, añadir identificadores de ingredientes separados por espacios.

```sh
node scripts/catalog-review.cjs 2026-12-28
node scripts/catalog-review.cjs 2026-12-28 salvado_trigo
node --test ingredient-provenance.test.js launch-lote-records.test.js
node e2e/lot-eb-forecast.browser.cjs
node e2e/lot-measurement.browser.cjs
```

El informe comprueba los metadatos disponibles en la revisión local del código. No consulta proveedores ni confirma el contenido de las fuentes. Para reproducir el pasado hace falta la misma versión del catálogo o la copia guardada al planificar.

## Etapa 3 · Reproducción

Desde la raíz del repositorio, con PyYAML y Node disponibles, ejecutar en orden.

```sh
python3 scripts/quality/test_index_bibliography.py
python3 scripts/quality/index_bibliography.py --check
cd field-os-simulador/setas-os
node scripts/catalog-review.cjs 2026-12-30
node --test catalog-quality.test.js device-sync.test.js prospective-census.test.js build-ground-truth-corpus.test.js
npm run perito:drift -- --baseline=73580f7a --fail-on-drift
npm run perito:regression
```

Para regenerar el índice después de cambios documentales, ejecutar el generador sin --check. Revisar el diff y los localizadores. Para conciliar dos copias autorizadas en un entorno aislado, usar `node scripts/audit-import.cjs antes.json despues.json 2026-12-30`. Acepta respaldos descargados o cortes completos con catalog y/o lotes. El código 1 señala cambios, errores o alertas que requieren revisión. Las fuentes huérfanas por sí solas son avisos. No escribe datos.

Para el informe de resultados seguir [CAPTURA-CORPUS](../../field-os-simulador/setas-os/CAPTURA-CORPUS.md). Preservar por separado los originales y la revisión del software. Ningún resultado de simulación entra al corpus de campo.

Verificación local sobre fc33544f. Índice reproducible, cinco pruebas de extracción, compilación y control de deriva sin diferencias en 27 recetas contra la base del PR anterior. Chromium comprobó el panel a 1280 y 390 px y conservó el pronóstico al recargar. La regresión devolvió NO_CORPUS (1). Los resultados de la ejecución completa se registran en el PR de la etapa.

En la primera ejecución unitaria, la prueba del libro firmado aportó una receta vacía. Se completó el ejemplo sintético y se añadió una prueba negativa de receta vacía. En la repetición con npm test pasaron 2607 pruebas unitarias y 19 de interfaz. El ensayo dio 12 controles correctos y ausencia de corpus (salida 2). Tras la corrección de posición en 256193a4 pasó formulator-action-hierarchy.browser.cjs a 1366, 768, 390 y 320 px. Tras integrar main en e1025864 se comprobó de nuevo la deriva frente a cd16cc77, sin diferencias en las 27 recetas. Consultar en el PR la última ejecución de las suites.
