# Evaluar el lote

El análisis se abre en Formulador → Mejor receta con Bodega → Evaluar el lote. Permite explorar las propuestas de Bodega sin cambiar el borrador.

| Entrega | Evidencia de implementación |
| --- | --- |
| Pasaportes | formulation-passport.test.js verifica catálogo, precios, procedencia y lotes. |
| Sensibilidad | formulation-sensitivity.test.js comprueba repetibilidad y entradas incompletas. |
| Margen | formulation-margin.test.js cubre precios ausentes, pérdidas y bandas inválidas. |
| Prioridades | formulation-priorities.test.js separa las brechas de precio de la sensibilidad por insumo. |
| Historial | formulation-history.test.js distingue exclusiones, recetas diferentes y cosechas verificadas en cero. |
| Interfaz | e2e/formulador-mejor-bodega.browser.cjs recorre propuestas, márgenes y pasaportes en escritorio y móvil. |

La calibración de campo queda pendiente de un corpus de Bitácora verificable según [CAPTURA-CORPUS.md](CAPTURA-CORPUS.md). El plan no contempla activar ajustes automáticos con datos de demostración.

Ver [contratos](FORMULATOR_CONTRACTS.md) y [decisiones](FORMULATOR_DECISIONS.md).
