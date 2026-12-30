'use strict';
(function () {
  // Misma resolución de objetivos por receta que runHybridRecipeSearch.
  // Perturbar también el catálogo recibido en cada muestra, sin cerrar sobre INGS.
  function evaluateSensitivity({recipe, sKey, ingredients, spp}) {
    if (!recipe?.length || !spp?.[sKey] || !recipe.every(r => ingredients?.some(g => g.id === r.id))) return null;
    const advisor = globalThis.SetasPeritoAdvisor || (typeof require === 'function' && require('./perito-advisor.js'));
    const targets = globalThis.SetasSpeciesTargets || (typeof require === 'function' && require('./species-targets.js'));
    const engine = globalThis.SetasSubstrateAnalysis || (typeof require === 'function' && require('./substrate-analysis.js'));
    if (!advisor || !targets || !engine) return null;
    const report = advisor.assessRobustness({
      recipe, sKey, ings:ingredients, spp, seed:1,
      analyze(rows,key,ings,base) {
        const resolved = base[key].targets ? targets.applyToSpp(base,key,rows,ings) : base;
        return engine.analyze(rows,key,ings,resolved);
      },
    });
    return report.status === 'ok' && report.samples > 0 ? report : null;
  }
  const api = { evaluateSensitivity };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  globalThis.SetasFormulationSensitivity = api;
})();
