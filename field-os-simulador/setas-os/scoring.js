'use strict';
// ── scoring.js — matriz de puntajes única para el simulador de sustrato ──
// Módulo puro: sin dependencias del DOM, de React ni de INGS/SPP globales.
// Además del score histórico, expone dimensiones operativas, incertidumbre,
// procedencia y calibración para que el Perito no confunda heurística con medición.
(function () {

const clamp01to100 = (v) => Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : 0;
const clamp01 = (v) => Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0;

const nearIdeal = (value, opt) => {
  if (!opt || !Number.isFinite(value) || !Number.isFinite(opt.ideal)) return 0;
  const min = Number.isFinite(opt.min) ? opt.min : opt.ideal;
  const max = Number.isFinite(opt.max) ? opt.max : opt.ideal;
  const side = value < opt.ideal ? Math.max(1e-6, opt.ideal - min) : Math.max(1e-6, max - opt.ideal);
  const ratio = Math.abs(value - opt.ideal) / side;
  if (ratio <= 1) return 100 - ratio * 10;
  return clamp01to100(90 - (ratio - 1) * 90);
};

// Digestibilidad ponderada de la mezcla (an.avgDig, escala 0-10). A diferencia
// de C:N/N — que runAutoOptimizer resuelve algebraicamente al valor ideal para
// CUALQUIER combinación de ingredientes, saturando esos dos componentes a
// ~100 y dejando que el costo decida el desempate por descarte — la
// digestibilidad varía de verdad entre combinaciones y no se auto-satura.
// Sin dato (fixtures/llamadores que no la calculan) es neutral: no penaliza.
const scoreDigestibility = (an) => {
  if (!an || !Number.isFinite(an.avgDig)) return 100;
  return clamp01to100((an.avgDig / 10) * 100);
};

const scoreNutrition = (an) => {
  const sp = an?.sp;
  if (!sp) return 0;
  const cnScore = nearIdeal(an.cn, sp.cn_optimal);
  const nScore = nearIdeal(an.avgN, sp.n_optimal);
  // pH sigue siendo una estimación de mezcla; pesa poco y su confianza se
  // declara explícitamente en buildUncertainty().
  const phScore = sp.ph_optimal
    ? nearIdeal(an.avgPh, { ...sp.ph_optimal, ideal: (sp.ph_optimal.min + sp.ph_optimal.max) / 2 })
    : 50;
  const digScore = scoreDigestibility(an);
  return clamp01to100(cnScore * 0.45 + nScore * 0.30 + phScore * 0.15 + digScore * 0.10);
};

const COST_BREAKPOINTS = [
  { below: 800, score: 100 },
  { below: 1500, score: 85 },
  { below: 2500, score: 65 },
  { below: 3500, score: 45 },
  { below: 5500, score: 25 },
];
const resolveCost = (an, ctx = {}) => {
  if (Number.isFinite(ctx.realCost) && ctx.realCost >= 0) {
    return { value: ctx.realCost, source: 'inventory' };
  }
  const catalogCost = Number.isFinite(an.cost) && an.cost >= 0 ? an.cost : 0;
  return { value: catalogCost, source: 'catalog' };
};
const scoreCost = (costDetail) => {
  const cost = costDetail.value;
  const hit = COST_BREAKPOINTS.find((b) => cost < b.below);
  return hit ? hit.score : 10;
};

const scoreRisk = (an, treatment) => {
  const sp = an?.sp;
  if (!sp) return 50;
  let pen = 0;
  if (an.trichoderma) pen += 35;
  const suppP = Number.isFinite(an.suppEffectiveP) ? an.suppEffectiveP : (Number.isFinite(an.suppP) ? an.suppP : 0);
  const suppLimit = Number.isFinite(sp.autoclave_threshold) ? sp.autoclave_threshold : (Number.isFinite(sp.supplementation_max) ? sp.supplementation_max : 20);
  const suppOver = Math.max(0, suppP - suppLimit);
  if (suppOver > 0 && treatment && treatment.col !== 'autoclave') pen += 20 + suppOver * 3;
  else if (suppOver > 0) pen += 8 + suppOver * 1.5;
  const cafeP = Number.isFinite(an.cafeP) ? an.cafeP : 0;
  if (cafeP > 25) pen += 12;
  else if (cafeP > 20) pen += 5;
  const densaP = Number.isFinite(an.densaP) ? an.densaP : 0;
  const airP = Number.isFinite(an.airP) ? an.airP : 0;
  if (densaP > 60 && airP < 10) pen += 15;
  else if (densaP > 40 && airP < 8) pen += 8;
  // C5: un pH estimado (promedio lineal de los insumos) es informativo: no penaliza el riesgo.
  // Solo un pH medido de la mezcla (phSource 'measured') o un análisis sin phSource lo hace.
  if (sp.ph_optimal && Number.isFinite(an.avgPh) && an.phSource !== 'estimated') {
    if (an.avgPh < sp.ph_optimal.min - 0.5 || an.avgPh > sp.ph_optimal.max + 0.5) pen += 12;
    else if (an.avgPh < sp.ph_optimal.min || an.avgPh > sp.ph_optimal.max) pen += 5;
  }
  if (Array.isArray(an.incompat) && an.incompat.length > 0) pen += an.incompat.length * 5;
  if (treatment && treatment.col === 'cwlp' && suppP > 12) pen += 10;
  if (Number.isFinite(an.tot) && (an.tot < 97 || an.tot > 103)) pen += 5;
  return clamp01to100(100 - pen);
};

const scoreTreatment = (an, treatment) => {
  if (!treatment) return 50;
  if (an?.trichoderma) return treatment.col === 'autoclave' ? 100 : 10;
  const sp = an?.sp;
  const suppP = Number.isFinite(an?.suppEffectiveP) ? an.suppEffectiveP : (Number.isFinite(an?.suppP) ? an.suppP : 0);
  const suppMax = Number.isFinite(sp?.autoclave_threshold) ? sp.autoclave_threshold : (Number.isFinite(sp?.supplementation_max) ? sp.supplementation_max : 20);
  if (sp && suppP >= suppMax && treatment.col === 'autoclave') return 95;
  if (suppP > 12 && treatment.col === 'cwlp') return 40;
  return 65;
};

const scoreMassBalance = (an) => {
  const tot = an?.tot;
  if (tot == null || !Number.isFinite(tot)) return 100;
  if (tot >= 99 && tot <= 101) return 100;
  if (tot >= 97 && tot <= 103) return 70;
  return 40;
};

// Cobertura cuantitativa opcional de bodega. Si el llamador pasa cantidades,
// el score mide kg disponibles / kg requeridos; si no, conserva el fallback
// histórico por presencia de IDs para compatibilidad.
const getBatchDryKg = (ctx) => {
  if (Number.isFinite(ctx.batchDryKg) && ctx.batchDryKg > 0) return ctx.batchDryKg;
  if (Number.isFinite(ctx.batchWetKg) && ctx.batchWetKg > 0 && Number.isFinite(ctx.targetMoisturePct)) {
    return ctx.batchWetKg * (1 - Math.max(0, Math.min(92, ctx.targetMoisturePct)) / 100);
  }
  return null;
};

const getStockDetail = (ctx) => {
  const recipe = ctx.recipe || [];
  if (!recipe.length) return { score: 100, mode: 'none', limiting: [] };

  if (ctx.stockCoverageById && typeof ctx.stockCoverageById === 'object') {
    let weighted = 0;
    let weightSum = 0;
    const limiting = [];
    recipe.forEach((r) => {
      const w = Math.max(0, Number(r.p) || 0);
      const cov = clamp01(Number(ctx.stockCoverageById[r.id] ?? 0));
      weighted += cov * w;
      weightSum += w;
      if (cov < 0.999) limiting.push({ id: r.id, coverage: cov });
    });
    const score = weightSum > 0 ? Math.round((weighted / weightSum) * 100) : 100;
    return { score, mode: 'coverage', limiting };
  }

  const batchDryKg = getBatchDryKg(ctx);
  if (batchDryKg && ctx.stockKgById && typeof ctx.stockKgById === 'object') {
    let weighted = 0;
    let weightSum = 0;
    const limiting = [];
    recipe.forEach((r) => {
      const pct = Math.max(0, Number(r.p) || 0);
      const requiredDryKg = batchDryKg * pct / 100;
      const moisture = Math.max(0, Math.min(92, Number(ctx.ingredientMoistureById?.[r.id]) || 0));
      const availableWetKg = Math.max(0, Number(ctx.stockKgById[r.id]) || 0);
      const availableDryKg = availableWetKg * (1 - moisture / 100);
      const coverage = requiredDryKg > 0 ? clamp01(availableDryKg / requiredDryKg) : 1;
      weighted += coverage * pct;
      weightSum += pct;
      if (coverage < 0.999) limiting.push({ id: r.id, coverage, requiredDryKg, availableDryKg });
    });
    const score = weightSum > 0 ? Math.round((weighted / weightSum) * 100) : 100;
    return { score, mode: 'quantity', limiting, batchDryKg };
  }

  const stockIds = ctx.stockIds;
  if (!stockIds || stockIds.size === 0) return { score: 100, mode: 'unconstrained', limiting: [] };
  const inStock = recipe.filter((r) => stockIds.has(r.id)).length;
  return {
    score: Math.round((inStock / recipe.length) * 100),
    mode: 'presence',
    limiting: recipe.filter((r) => !stockIds.has(r.id)).map((r) => ({ id: r.id, coverage: 0 })),
  };
};
const scoreStock = (ctx) => getStockDetail(ctx).score;

const resolveCalibration = (an, ctx = {}) => {
  const baseEB = Number.isFinite(an?.eb) ? an.eb : (Number.isFinite(an?.sp?.eb_baseline) ? an.sp.eb_baseline : 60);
  if (ctx.blendedEB != null) {
    const b = Number(ctx.blendedEB);
    return {
      eb: Number.isFinite(b) ? b : baseEB,
      source: 'preblended',
      weight: null,
      history: ctx.historyCalibration || null,
    };
  }
  const h = ctx.historyCalibration;
  if (!h || !Number.isFinite(h.meanEB) || !Number.isFinite(h.n) || h.n <= 0) {
    return { eb: baseEB, source: 'theoretical', weight: 0, history: null };
  }
  const similarity = clamp01(Number.isFinite(h.similarity) ? h.similarity : 0.5);
  const sampleWeight = h.n / (h.n + 5);
  const weight = Math.min(0.65, similarity * sampleWeight);
  return {
    eb: baseEB * (1 - weight) + h.meanEB * weight,
    source: 'history-blend',
    weight,
    history: h,
  };
};

const scoreYield = (an, ctx = {}) => {
  const sp = an?.sp;
  if (!sp) return 0;
  const baseline = Number.isFinite(sp.eb_baseline) ? sp.eb_baseline : 60;
  const optimal = Number.isFinite(sp.eb_optimal) ? sp.eb_optimal : 95;
  const range = Math.max(1, optimal - baseline);
  const ebUsed = resolveCalibration(an, ctx).eb;
  if (!Number.isFinite(ebUsed)) return 0;
  const norm = (ebUsed - baseline) / range;
  return clamp01to100(norm * 100);
};

const DEFAULT_WEIGHTS = {
  nutrition: 0.18,
  yield: 0.15,
  cost: 0.12,
  risk: 0.25,
  treatment: 0.12,
  massBalance: 0.08,
  stock: 0.1,
};
const SEVERITY_CAPS = { critical: 55, warning: 88 };

const confidenceRank = { low: 0, medium: 1, high: 2 };
const minConfidence = (...levels) => levels.reduce((a, b) => confidenceRank[b] < confidenceRank[a] ? b : a, 'high');

// ADR-0007: sample count and similarity alone cannot certify a validated
// prediction band. Category/process stability and held-out coverage/error are
// not available in this path yet, so confidence is capped at medium.
// Legacy ranking compatibility coefficient, NOT a probability or confidence
// on the evidence/prediction scales. Preserve the pre-ADR-0007 search utility
// while correcting the public prediction band independently.
// Piso de la banda visible como fracción del rango de EB de la especie (C10). Con una EB
// predicha muy baja el CV solo daría unos pocos puntos; el piso evita una banda angosta
// donde el modelo no tiene por qué ser preciso.
const EB_BAND_RANGE_FLOOR = 0.08;

const rankingConfidenceScore = calibration => {
  const h = calibration?.history;
  let ebCoefficient = 35;
  if (h && Number.isFinite(h.n)) {
    const sim = clamp01(Number.isFinite(h.similarity) ? h.similarity : 0.5);
    const recentN = Number.isFinite(h.recentN) ? h.recentN : 0;
    if (recentN >= 20 && sim >= 0.8) ebCoefficient = 90;
    else if (h.n >= 3 && sim >= 0.6) ebCoefficient = 65;
  }
  return Math.round((ebCoefficient + 65) / 2); // existing risk coefficient
};

const buildUncertainty = (an, ctx, calibration) => {
  const sp = an?.sp;
  const h = calibration?.history;
  const calEb = Number.isFinite(calibration?.eb) ? calibration.eb : 0;
  let ebConfidence = 'low';
  // C10: una sola fuente de incertidumbre. La banda visible usaba ±max(15 pp; 20 %) y
  // descartaba el CV que `analyze()` ya calcula, de modo que una receta con el pH, la
  // aireación y la digestibilidad castigados mostraba la misma anchura relativa que una
  // en óptimo, y el piso de 15 pp valía ±100 % en reishi (rango 5–20) y ±15 % en orellana.
  // Ahora el ancho sale del CV del modelo y el piso es proporcional al rango de la especie.
  const ebCv = Number.isFinite(an?.ebCv) ? an.ebCv : 0.20;
  const sppRange = Number.isFinite(sp?.eb_optimal) && Number.isFinite(sp?.eb_baseline)
    ? Math.max(0, sp.eb_optimal - sp.eb_baseline) : 0;
  let halfWidth = Math.max(Math.abs(calEb) * ebCv, sppRange * EB_BAND_RANGE_FLOOR);
  if (h && Number.isFinite(h.n)) {
    const sim = clamp01(Number.isFinite(h.similarity) ? h.similarity : 0.5);
    if (h.n >= 3 && sim >= 0.6) ebConfidence = 'medium';
    const historicalWidth = Number.isFinite(h.sd) && h.sd > 0
      ? Math.max(h.sd * 1.5, Math.abs(calEb) * 0.12)
      : Math.abs(calEb) * (ebConfidence === 'medium' ? 0.15 : 0.20);
    // Weak evidence may widen uncertainty, never remove the heuristic floor.
    halfWidth = ebConfidence === 'low' ? Math.max(halfWidth, historicalWidth) : historicalWidth;
  }
  const eb = {
    central: Math.round(calEb),
    low: Math.max(0, Math.round(calEb - halfWidth)),
    high: Math.max(0, Math.round(calEb + halfWidth)),
    confidence: ebConfidence,
    source: calibration?.source || 'theoretical',
    validation: 'unvalidated',
    note: ebConfidence === 'low'
      ? 'Estimación heurística; usar como rango comparativo, no como rendimiento garantizado.'
      : 'Rango ajustado con resultados históricos comparables; sin validación independiente de cobertura o error.',
  };

  let phTrend = 'sin referencia';
  if (sp?.ph_optimal && Number.isFinite(an?.avgPh)) {
    phTrend = an.avgPh < sp.ph_optimal.min ? 'tendencia ácida'
      : an.avgPh > sp.ph_optimal.max ? 'tendencia alcalina'
      : 'tendencia dentro del rango';
  }
  const ph = {
    trend: phTrend,
    confidence: 'low',
    note: 'El pH de mezcla no se promedia linealmente con precisión. Confirmar en sustrato hidratado y, si aplica, después del tratamiento.',
  };

  const risk = {
    confidence: 'medium',
    observed: false,
    note: 'Riesgo inferido por reglas de composición y tratamiento; no equivale a contaminación observada.',
  };

  return { eb, ph, risk };
};

const buildDimensions = (breakdown, ctx, an) => {
  const safetyScore = Math.round(clamp01to100(
    breakdown.risk * 0.55 + breakdown.treatment * 0.30 + breakdown.massBalance * 0.15
  ));
  const agronomyScore = Math.round(clamp01to100(
    breakdown.nutrition * 0.55 + breakdown.yield * 0.45
  ));
  const economyScore = Math.round(clamp01to100(
    breakdown.cost * 0.60 + breakdown.stock * 0.40
  ));
  const suppP = Number.isFinite(an?.suppEffectiveP) ? an.suppEffectiveP : (Number.isFinite(an?.suppP) ? an.suppP : 0);
  const suppMax = Number.isFinite(an?.sp?.autoclave_threshold) ? an.sp.autoclave_threshold : (Number.isFinite(an?.sp?.supplementation_max) ? an.sp.supplementation_max : 20);
  const suppUnsafe = !!(an?.sp && suppP > suppMax && ctx.treatment?.col !== 'autoclave');
  const sterilizationUnsafe = !!(an?.requiresSterilization && ctx.treatment?.col !== 'autoclave');
  const nMin = an?.sp?.n_optimal?.min;
  const nLiebigStarvation = Number.isFinite(an?.avgN) && Number.isFinite(nMin) && an.avgN < nMin * 0.4;
  const blocked = !!an?.trichoderma || suppUnsafe || sterilizationUnsafe || breakdown.massBalance < 70 || nLiebigStarvation;
  const viability = blocked ? 'hold' : safetyScore >= 80 ? 'approved' : safetyScore >= 60 ? 'review' : 'hold';
  return {
    safety: { score: safetyScore, status: viability },
    agronomy: { score: agronomyScore, status: agronomyScore >= 85 ? 'strong' : agronomyScore >= 65 ? 'acceptable' : 'weak' },
    economy: { score: economyScore, status: economyScore >= 80 ? 'efficient' : economyScore >= 55 ? 'acceptable' : 'expensive_or_unavailable' },
  };
};

// ADR-0007 (Escala C): la confianza de `stock` califica CÓMO se derivó el puntaje
// —el método— no cuánta evidencia lo respalda. Por eso 'high' aquí es legítimo con
// una sola lectura: dice "el llamador dio cantidades reales", no "esto está probado".
//
// Mapa explícito en vez del ternario anterior (`mode === 'presence' ? 'low' : 'high'`),
// que trataba todo lo que no fuera 'presence' como máxima confianza — de modo que
// 'unconstrained' (no hay ningún dato de stock) y 'none' (receta vacía) reportaban
// 'high'. La ausencia de datos se leía como certeza máxima, justo la sustitución que
// el ADR-0006 prohíbe. Modo desconocido cae a no-stock-data/low: falla cerrado.
//
// El `score: 100` que getStockDetail() devuelve para 'unconstrained' NO se toca aquí:
// ese puntaje sí alimenta el ranking, y cambiarlo cruzaría el límite del ADR-0004.
// Esto corrige lo que el sistema DICE sobre su propia derivación, no lo que calcula.
const STOCK_PROVENANCE = {
  coverage: { type: 'quantity-aware', confidence: 'high' },
  quantity: { type: 'quantity-aware', confidence: 'high' },
  presence: { type: 'presence-only', confidence: 'low' },
  unconstrained: { type: 'no-stock-data', confidence: 'low' },
  none: { type: 'no-stock-data', confidence: 'low' },
};

const stockProvenance = (mode) => STOCK_PROVENANCE[mode] || STOCK_PROVENANCE.none;

const buildProvenance = (ctx, uncertainty, calibration, stockDetail) => ({
  score: { type: 'heuristic-model', confidence: 'medium', source: 'SetasScoring rules + species/ingredient catalog' },
  eb: {
    type: calibration.source === 'history-blend' || calibration.source === 'preblended' ? 'model+field-data' : 'heuristic-model',
    confidence: uncertainty.eb.confidence,
    sampleSize: calibration.history?.n || null,
    similarity: calibration.history?.similarity ?? null,
  },
  ph: { type: 'directional-estimate', confidence: 'low', requiresMeasurement: true },
  risk: { type: 'rule-inference', confidence: 'medium', observed: false },
  stock: stockProvenance(stockDetail.mode),
  catalog: ctx.provenance || null,
});

const scoreRecipe = (an, ctx = {}) => {
  if (!an || typeof an !== 'object' || !an.sp) {
    return {
      score: 0,
      status: 'critical',
      breakdown: { nutrition: 0, yield: 0, cost: 0, risk: 0, treatment: 0, massBalance: 0, stock: 0 },
      weights: { ...DEFAULT_WEIGHTS, ...(ctx.weights || {}) },
      caps: SEVERITY_CAPS,
      dimensions: {
        safety: { score: 0, status: 'hold' },
        agronomy: { score: 0, status: 'weak' },
        economy: { score: 0, status: 'expensive_or_unavailable' },
      },
      confidence: 'low',
      uncertainty: {
        eb: { central: 0, low: 0, high: 0, confidence: 'low', source: 'theoretical', note: 'Sin análisis de receta o especie válida.' },
        ph: { trend: 'sin referencia', confidence: 'low', note: 'Sin análisis.' },
        risk: { confidence: 'low', observed: false, note: 'Sin análisis.' },
      },
      provenance: buildProvenance(ctx, { eb: { confidence: 'low' } }, { eb: 0, source: 'theoretical' }, { score: 0, mode: 'none' }),
      stockDetail: { score: 0, mode: 'none', limiting: [] },
      costDetail: { value: 0, source: 'catalog' },
      calibration: { eb: 0, source: 'theoretical', weight: 0, history: null },
    };
  }
  const stockDetail = getStockDetail(ctx);
  const calibration = resolveCalibration(an, ctx);
  const costDetail = resolveCost(an, ctx);
  const breakdown = {
    nutrition: scoreNutrition(an),
    yield: scoreYield(an, ctx),
    cost: scoreCost(costDetail),
    risk: scoreRisk(an, ctx.treatment),
    treatment: scoreTreatment(an, ctx.treatment),
    massBalance: scoreMassBalance(an),
    stock: stockDetail.score,
  };
  const weights = { ...DEFAULT_WEIGHTS, ...(ctx.weights || {}) };
  const raw = Object.keys(breakdown).reduce((sum, key) => sum + breakdown[key] * (weights[key] || 0), 0);
  const criticals = ctx.criticals || 0;
  const warnings = ctx.warnings || 0;
  const severity = clamp01to100((ctx.severity || 0) * 100) / 100;
  let score = Math.round(clamp01to100(raw));
  if (criticals > 0) {
    const cap = Math.round(SEVERITY_CAPS.critical - severity * 30);
    score = Math.min(score, Math.max(10, cap));
  } else if (warnings > 0) {
    const cap = Math.round(SEVERITY_CAPS.warning - severity * 15);
    score = Math.min(score, cap);
  }
  const status = criticals > 0 ? 'critical'
    : score >= 85 && warnings === 0 ? 'excellent'
    : score >= 65 ? 'good'
    : score >= 40 ? 'needs_work' : 'critical';

  const dimensions = buildDimensions(breakdown, ctx, an);
  const uncertainty = buildUncertainty(an, ctx, calibration);
  const provenance = buildProvenance(ctx, uncertainty, calibration, stockDetail);
  const confidence = minConfidence(uncertainty.eb.confidence, uncertainty.ph.confidence, uncertainty.risk.confidence);

  return {
    score, status, breakdown, weights, caps: SEVERITY_CAPS,
    rankingConfidenceScore: rankingConfidenceScore(calibration),
    dimensions,
    confidence,
    uncertainty,
    provenance,
    stockDetail,
    costDetail,
    calibration,
  };
};

const detectSeverity = (an) => {
  const sp = an && an.sp;
  if (!sp) return null;
  const cnHigh = an.cn > sp.cn_optimal.max;
  const cnLow = an.cn < sp.cn_optimal.min;
  const nLow = an.avgN < sp.n_optimal.min;
  const nHigh = an.avgN > sp.n_optimal.max && !an.trichoderma;
  const trichoderma = !!an.trichoderma;
  const phLow = !!(sp.ph_optimal && an.avgPh < sp.ph_optimal.min);
  const phHigh = !!(sp.ph_optimal && an.avgPh > sp.ph_optimal.max);
  const cnInRange = an.cn >= sp.cn_optimal.min && an.cn <= sp.cn_optimal.max;
  const cnDist = Math.abs(an.cn - sp.cn_optimal.ideal) / Math.max(0.01, sp.cn_optimal.max - sp.cn_optimal.min);
  const cnWarn = cnInRange && cnDist > 0.05;
  const nInRange = an.avgN >= sp.n_optimal.min && an.avgN <= sp.n_optimal.max;
  const nDist = Math.abs(an.avgN - sp.n_optimal.ideal) / Math.max(0.01, sp.n_optimal.max - sp.n_optimal.min);
  const nWarn = nInRange && nDist > 0.06;
  // C0b: suplementación EFECTIVA (suplemento_n + 0,6·suplemento_medio) frente al umbral de
  // autoclave, no solo suplemento_n frente al tope de ingredientes.
  const suppEff = Number.isFinite(an.suppEffectiveP) ? an.suppEffectiveP : an.suppP;
  const autoclaveAt = Number.isFinite(sp.autoclave_threshold) ? sp.autoclave_threshold : sp.supplementation_max;
  const ebWarn = an.eb < sp.eb_optimal * 0.95 && suppEff < autoclaveAt - 3;
  const cnWidth = Math.max(0.01, sp.cn_optimal.max - sp.cn_optimal.min);
  const cnOverDist = cnHigh ? (an.cn - sp.cn_optimal.max) / cnWidth : cnLow ? (sp.cn_optimal.min - an.cn) / cnWidth : 0;
  const nWidth = Math.max(0.01, sp.n_optimal.max - sp.n_optimal.min);
  const nOverDist = nHigh ? (an.avgN - sp.n_optimal.max) / nWidth : nLow ? (sp.n_optimal.min - an.avgN) / nWidth : 0;
  const phWidth = sp.ph_optimal ? Math.max(0.01, sp.ph_optimal.max - sp.ph_optimal.min) : 1;
  const phOverDist = phHigh ? (an.avgPh - sp.ph_optimal.max) / phWidth : phLow ? (sp.ph_optimal.min - an.avgPh) / phWidth : 0;
  // C5: con pH estimado la distancia de pH no entra en la severidad.
  const phEstimated = an.phSource === 'estimated';
  const overDist = Math.max(cnOverDist, nOverDist, phEstimated ? 0 : phOverDist);
  return { cnHigh, cnLow, nLow, nHigh, trichoderma, phLow, phHigh, phEstimated, cnWarn, nWarn, ebWarn, cnDist, nDist, cnOverDist, nOverDist, phOverDist, overDist };
};

const assessSeverity = (an) => {
  const f = detectSeverity(an);
  if (!f) return { criticals: 0, warnings: 0, severity: 0 };
  let criticals = 0;
  let warnings = 0;
  if (f.cnHigh) criticals++;
  if (f.cnLow) criticals++;
  if (f.nLow) criticals++;
  if (f.nHigh) criticals++;
  if (f.trichoderma) criticals++;
  // C5: las marcas phLow/phHigh se conservan (alimentan las sugerencias de minerales del
  // Perito); con pH estimado cuentan como aviso, no como crítico.
  if (f.phLow) { if (f.phEstimated) warnings++; else criticals++; }
  if (f.phHigh) { if (f.phEstimated) warnings++; else criticals++; }
  if (f.cnWarn) warnings++;
  if (f.nWarn) warnings++;
  if (f.ebWarn) warnings++;
  const severity = f.trichoderma ? 1 : Math.min(1, f.overDist || 0);
  return { criticals, warnings, severity };
};

const api = { scoreRecipe, assessSeverity, detectSeverity };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
if (typeof globalThis !== 'undefined') globalThis.SetasScoring = api;

})();
