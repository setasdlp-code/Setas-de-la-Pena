'use strict';
(function () {
  function evidence({sKey,recipe,rows}) {
    const history = globalThis.SetasHistoricalCalibration || require('./historical-calibration.js');
    const h = history.historicalEB(sKey,rows,recipe);
    const status = h.matched ? 'matched' : !h.eligibility.total ? 'empty' : h.n ? 'different' : 'excluded';
    return {
      status, matches:h.matched ? h.n : 0,
      mean:h.matched ? h.meanEB : null,
      similarity:h.matched ? h.similarity : null,
      summary:history.describeHistory(h.eligibility),
    };
  }
  const api = { evidence };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  globalThis.SetasFormulationHistory = api;
})();
