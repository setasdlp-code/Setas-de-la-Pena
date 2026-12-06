// EB acumulada según el número de oleadas cosechadas (2026-12-05, sin validar).
// Modelo geométrico: la oleada k aporta r^(k-1) relativo a la primera. La EB que
// predice analyze() se interpreta como EB con REF_FLUSHES oleadas; con n oleadas se
// escala por (1-r^n)/(1-r^Nref). Parámetros de literatura, confianza baja–media:
//  - shiitake r=0,57: promedio de los 6 tratamientos de El Sebaaly 2024 (oleada 1 ≈ 63 % de 2).
//    Por tratamiento va de 46 % (roble: la 2.ª oleada fue mayor) a 80 %; confianza baja.
//    Roble contra roble, El Sebaaly 59,7 % (2) / Zhou 92,4 % (5) = 0,65 frente a 0,72
//    predicho. Ver knowledge_base/09_research/verificacion_parametros_shiitake_cn_eb_2026-12-06.md.
//  - Pleurotus r=0,6: Naim 2020 (0,54/0,29/0,17). djamor por analogía.
//  - eryngii y reishi r=0,45: supuesto (1–2 oleadas comerciales), sin tabla por oleada.
// Nref = oleadas comerciales típicas; supuesto declarado, no medido.
// Ver docs/research/investigacion_eb_shiitake_2026-12-05.md. No entra al scoring (ADR-0004).
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.SetasFlushModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const PARAMS = Object.freeze({
    shiitake: Object.freeze({ r: 0.57, refFlushes: 3, confidence: 'baja' }),
    p_ostreatus_gris: Object.freeze({ r: 0.6, refFlushes: 3, confidence: 'media' }),
    p_ostreatus_blanco: Object.freeze({ r: 0.6, refFlushes: 3, confidence: 'media' }),
    p_djamor_rosa: Object.freeze({ r: 0.6, refFlushes: 3, confidence: 'baja' }),
    p_eryngii: Object.freeze({ r: 0.45, refFlushes: 2, confidence: 'baja' }),
    reishi: Object.freeze({ r: 0.45, refFlushes: 2, confidence: 'baja' }),
  });
  const cumulative = (r, n) => (1 - Math.pow(r, n)) / (1 - r);
  // Factor para pasar de EB con Nref oleadas a EB con n oleadas; null si no aplica.
  const flushFactor = (sKey, flushes) => {
    const p = PARAMS[sKey];
    const n = Number(flushes);
    if (!p || !Number.isInteger(n) || n < 1) return null;
    return cumulative(p.r, n) / cumulative(p.r, p.refFlushes);
  };
  const ebForFlushes = (eb, sKey, flushes) => {
    const f = flushFactor(sKey, flushes);
    return f == null || !Number.isFinite(Number(eb)) ? Number(eb) : Number(eb) * f;
  };
  return { PARAMS, flushFactor, ebForFlushes };
});
