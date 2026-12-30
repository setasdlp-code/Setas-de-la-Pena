'use strict';
(function () {
  const economy = () => typeof module !== 'undefined' && module.exports
    ? require('./perito-economy.js') : globalThis.SetasEconomy;

  function nonnegative(value) {
    if (typeof value === 'string' && value.trim()) value = Number(value);
    return Number.isFinite(value) && value >= 0 ? value : null;
  }

  function cop(value) {
    return Number.isFinite(value) ? Math.round(value) || 0 : null;
  }

  // COP por lote. Una partida declarada sin valor deja el costo desconocido.
  function lotCost(base, extras) {
    let total = nonnegative(base);
    if (total === null || !extras || typeof extras !== 'object' || Array.isArray(extras)) return null;
    for (const amount of Object.values(extras)) {
      const cost = nonnegative(amount);
      if (cost === null) return null;
      total += cost;
    }
    return nonnegative(total);
  }

  // Escenario de venta de toda la cosecha fresca. EB en %, precio en COP/kg.
  function evaluateMargin(input) {
    const { batchCost, dryKg, eb, band, salePrice, extraCosts = {} } = input ?? {};
    const total = lotCost(batchCost, extraCosts);
    const dry = nonnegative(dryKg);
    const price = nonnegative(salePrice);
    const center = nonnegative(eb);
    const low = nonnegative(band?.low);
    const high = nonnegative(band?.high);
    const validBand = low !== null && high !== null && low <= high
      && (center === null || (low <= center && center <= high));
    const costKnown = total !== null && dry > 0;
    const marginAt = pct => costKnown && price !== null && pct !== null
      ? cop(dry * pct / 100 * price - total) : null;

    return {
      totalCost: cop(total),
      breakEven: costKnown ? nonnegative(economy().costPerKgFreshMushroom(total / dry, center)) : null,
      margin: marginAt(center),
      lowMargin: validBand ? marginAt(low) : null,
      highMargin: validBand ? marginAt(high) : null,
    };
  }

  const api = { evaluateMargin };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  globalThis.SetasFormulationMargin = api;
})();
