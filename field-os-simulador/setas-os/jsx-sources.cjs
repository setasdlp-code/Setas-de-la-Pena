'use strict';
// Fuentes JSX de simulador-app.js, en orden de concatenación.
//
// build.js las une en un solo texto y lo transpila en un único paso; el
// resultado sigue siendo un solo bundle con un solo ámbito de módulo, igual que
// cuando todo vivía en simulador-app.jsx. No hay imports entre estos archivos:
// comparten ámbito, así que un nombre declarado en uno es visible en los demás.
//
// Reglas para un archivo de views/:
//   1. Solo declaraciones de nivel superior (componentes, hooks, helpers). Nada
//      que al evaluarse use un nombre declarado en un archivo posterior de esta
//      lista: sería un ReferenceError al cargar. Usarlo dentro de una función
//      o de un componente sí es válido, porque corre después de cargar todo.
//   2. Un nombre de nivel superior no puede repetirse entre archivos.
//   3. simulador-app.jsx va al final: registra window.SimuladorApp y ya
//      encuentra declarado todo lo anterior.
//
// Agregar un archivo aquí es todo lo que hace falta para que entre al build, al
// hash de build.test.js y a los hooks.
module.exports = [
  'views/catalog-review-panel.jsx',
  'culture-lineage.js',
  'views/culture-lineage.jsx',
  'views/app-icon.jsx',
  'views/lab.jsx',
  'views/public-traceability-modal.jsx',
  'views/iot-hub-modal.jsx',
  'views/field-action-modal.jsx',
  'views/node-automation-panels.jsx',
  'views/harvest-quality-fields.jsx',
  'lot-record.js',
  'harvest-quality-summary.js',
  'views/harvest-quality-panel.jsx',
  'autoclave-qualification.js',
  'views/autoclave-qualification-panel.jsx',
  'thermal-mapping.js',
  'views/incubation-thermal-panel.jsx',
  'views/bolsa-trace-panel.jsx',
  'perito-draft.js',
  'inventory-count.js',
  'views/perito-review.jsx',
  'views/icons.jsx',
  'views/modals.jsx',
  'views/production-panels.jsx',
  'views/colonization-scale.jsx',
  'views/recipe-charts.jsx',
  'views/recipe-gauges.jsx',
  'views/species-guide.jsx',
  'views/perito-score.jsx',
  'views/perito-advisor-panel.jsx',
  'views/perito-item.jsx',
  'views/proposal-analysis.jsx',
  'views/best-with-stock-panel.jsx',
  'views/thermal-label-card.jsx',
  'views/lot-measurement-panel.jsx',
  'views/live-telemetry.jsx',
  'views/operational-metrics.jsx',
  'views/thermal-label-modal.jsx',
  'views/production-launch-modal.jsx',
  'views/tasting-modal.jsx',
  'views/esp32-config-modal.jsx',
  'views/autoclave-modal.jsx',
  'views/co-cultivation-modal.jsx',
  'views/post-harvest-modal.jsx',
  'views/target-cn-panel.jsx',
  'views/recipe-generator-panel.jsx',
  'views/recipe-morph-panel.jsx',
  'views/schedule-panel.jsx',
  'views/catalog-panel.jsx',
  'views/production-sheet.jsx',
  'views/harvest-capture-modal.jsx',
  'views/biosecurity-triage-modal.jsx',
  'views/contamination-diagnosis-modal.jsx',
  'views/formulation-advisor-modal.jsx',
  'views/climate-dashboard.jsx',
  'views/bitacora-section.jsx',
  'views/batch-detail-desktop.jsx',
  'views/batch-detail-mobile.jsx',
  'views/perito-panel.jsx',
  'views/formulator-live-dashboard.jsx',
  'views/formulator-ingredients.jsx',
  'views/formulator-review.jsx',
  'simulador-app.jsx',
];
