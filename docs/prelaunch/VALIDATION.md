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
