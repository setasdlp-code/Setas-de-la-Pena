'use strict';
(function () {
  // Sensibilidad de un insumo a la vez, no ahorro esperado ni una
  // descomposición aditiva de la varianza.
  function priorities({ passport = [], report, margin }) {
    const names = new Map(passport.map(g => [g.id,g.name]));
    const composition = (report?.influence || [])
      .filter(i => names.has(i.id) && Number.isFinite(i.ebSpread) && i.ebSpread > 0)
      .map(i => ({name:names.get(i.id),spread:i.ebSpread}))
      .sort((a,b) => b.spread-a.spread);
    return {
      priceGaps:passport.filter(g => g.lotCount > 0 && g.missingPrice).map(g => g.name),
      composition,
      crossesZero:Number.isFinite(margin?.lowMargin) && Number.isFinite(margin?.highMargin)
        && margin.lowMargin < 0 && margin.highMargin > 0,
    };
  }
  const api = { priorities };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  globalThis.SetasFormulationPriorities = api;
})();
