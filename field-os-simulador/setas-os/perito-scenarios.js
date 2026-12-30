'use strict';
// Motor puro de escenarios para el Perito.
// Explora cambios de receta como estados completos y conserva alternativas
// multiobjetivo en vez de colapsarlas prematuramente a un único score.
(function () {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const round2 = (v) => Math.round(v * 100) / 100;
  const round1 = (v) => Math.round(v * 10) / 10;

  // Identidad estructural "real" de una receta para fines de diversidad:
  // solo cuenta como base un ingrediente base_carbono que aporte al menos
  // DOMINANT_BASE_MIN_PCT de la receta. Caso real encontrado con el
  // catálogo de producción: 8 de 12 recomendaciones para Orellana Gris
  // eran "kikuyo 30-35% + hojarasca 44-51%" con un relleno menor distinto
  // cada vez (5-12%: cáscara de plátano, sms, paja de soya...) — contar
  // cualquier base_carbono presente, sin importar su %, hacía que esas 8
  // variantes de la misma receta contaran como 4-8 "grupos diversos".
  const DOMINANT_BASE_MIN_PCT = 15;
  // Carbonato de calcio en las semillas: 1 % del peso seco, el máximo de la
  // dosis documentada (knowledge_base/02_substrates/supplementation.md, Tabla
  // de suplementos: CaCO₃ 0,5–1 %). Antes era 3 %, sin fuente (auditoría
  // docs/research/auditoria_kb_app_suplementos_2026-12-05.md; aprobado 2026-12-05).
  const SEED_CARBONATE_PCT = 1;
  const dominantBaseKey = (recipe, roleById, threshold = DOMINANT_BASE_MIN_PCT) => (recipe || [])
    .filter((r) => roleById.get(r.id) === 'base_carbono' && Number(r.p) >= threshold)
    .map((r) => r.id).sort().join('+') || 'sin_base';

  // Insumo dominante de un rol: el de mayor %, desempate por id ascendente.
  // A diferencia de dominantBaseKey —que concatena TODAS las bases sobre el
  // umbral y por eso produce claves compuestas— esto devuelve un solo id, de
  // modo que el número de claves queda acotado por el catálogo. Ver la
  // cabecera de cheapSeedRank: con claves compuestas el reparto en ronda del
  // cupo nunca llega a avanzar.
  const dominantIdOfRoles = (recipe, roleById, roles, fallback) => {
    const candidates = (recipe || [])
      .filter((r) => roles.includes(roleById.get(r.id)) && Number(r.p) > 0);
    if (!candidates.length) return fallback;
    return candidates.slice().sort((a, b) =>
      Number(b.p) - Number(a.p) || String(a.id).localeCompare(String(b.id))
    )[0].id;
  };
  const dominantBaseId = (recipe, roleById) =>
    dominantIdOfRoles(recipe, roleById, ['base_carbono'], 'sin_base');
  const dominantSuppId = (recipe, roleById) =>
    dominantIdOfRoles(recipe, roleById, ['suplemento_n', 'suplemento_medio'], 'sin_supp');

  const SCENARIO_PROFILES = {
    rescate: {
      maxSupp: 8,
      maxCafe: 8,
      forceLowRisk: true,
      spawnOverride: 20,
      preferTreatment: ['autoclave', 'thermal'],
    },
    produccion: {
      maxSupp: null,
      maxCafe: 15,
      forceLowRisk: true,
      spawnOverride: null,
      preferTreatment: ['thermal', 'autoclave'],
    },
    premium: {
      maxSupp: null,
      maxCafe: 20,
      forceLowRisk: false,
      spawnOverride: null,
      preferTreatment: ['autoclave'],
    },
  };

  // PARITY NOTE:
  // recipe-optimizer.js defines OPT_PROFILES.preferTreatment, but legacy
  // runAutoOptimizer never reads that field when filtering, scoring or ranking
  // candidates. It is intentionally retained as profile metadata and ignored
  // here until an explicit treatment-preference policy has tests. Do not add
  // treatment ranking from preferTreatment under the guise of legacy parity.

  const normalizeRecipe = (recipe = []) => {
    const clean = (Array.isArray(recipe) ? recipe : [])
      .map(r => ({ id: r?.id, p: Math.max(0, Number(r?.p ?? r?.pct) || 0) }))
      .filter(r => r.id && Number.isFinite(r.p) && r.p > 0);
    const total = clean.reduce((s, r) => s + r.p, 0);
    if (!total || !Number.isFinite(total)) return [];
    const rounded = clean.map(r => ({ ...r, p: round2(r.p / total * 100) }));
    const roundedTotal = rounded.reduce((s, r) => s + r.p, 0);
    const diff = round2(100 - roundedTotal);
    if (Math.abs(diff) >= 0.01 && rounded.length > 0) {
      let maxIdx = 0;
      for (let i = 1; i < rounded.length; i++) {
        if (rounded[i].p > rounded[maxIdx].p) maxIdx = i;
      }
      rounded[maxIdx].p = round2(rounded[maxIdx].p + diff);
    }
    return rounded;
  };

  const recipeMap = (recipe = []) => Object.fromEntries(
    normalizeRecipe(recipe).map(r => [r.id, r.p])
  );

  const canonicalRecipeKey = (recipe = [], precision = 2) => {
    const normalized = normalizeRecipe(recipe);
    const byId = new Map();
    normalized.forEach(r => byId.set(r.id, (byId.get(r.id) || 0) + r.p));
    return [...byId.entries()]
      .filter(([, p]) => p > 0)
      .sort(([a], [b]) => String(a).localeCompare(String(b)))
      .map(([id, p]) => `${id}:${Number(p).toFixed(precision)}`)
      .join('|');
  };

  const recipeDistance = (a = [], b = []) => {
    const aa = recipeMap(a);
    const bb = recipeMap(b);
    const ids = new Set([...Object.keys(aa), ...Object.keys(bb)]);
    let l1 = 0;
    ids.forEach(id => { l1 += Math.abs((aa[id] || 0) - (bb[id] || 0)); });
    return clamp(l1 / 200, 0, 1);
  };

  const noveltyScore = (recipe, history = []) => {
    if (!Array.isArray(history) || !history.length) return 100;
    const distances = history
      .map(h => {
        const target = (h && typeof h === 'object' && 'recipe' in h) ? h.recipe : h;
        if (!Array.isArray(target) || !target.length) return null;
        return recipeDistance(recipe, target);
      })
      .filter(d => Number.isFinite(d));
    if (!distances.length) return 100;
    const nearest = Math.min(...distances);
    return Math.round(clamp(nearest * 160, 0, 100));
  };

  const EPS = 1e-6;
  const round3 = (v) => Math.round(v * 1000) / 1000;
  const lotTime = (l) => new Date(l?.fechaIngreso || l?.fechaCompra || 0).getTime() || 0;
  const cantidadDisponible = (l) => Number(l?.cantidadKgDisponible) || 0;

  const precioPonderado = (ingredienteId, lotes = []) => {
    const active = (lotes || []).filter(l =>
      l &&
      l.activo !== false &&
      l.ingredienteId === ingredienteId &&
      cantidadDisponible(l) > EPS
    );
    if (!active.length) return null;
    // Un lote sin precio registrado no es gratis: no entra al promedio.
    const conPrecio = active.filter(l => Number(l.precioPorKgCOP) > 0);
    const totalKg = conPrecio.reduce((s, l) => s + cantidadDisponible(l), 0);
    return totalKg ? conPrecio.reduce(
      (s, l) => s + Number(l.precioPorKgCOP) * cantidadDisponible(l),
      0
    ) / totalKg : 0;
  };

  /**
   * Asignación FIFO estricta de inventario por ingrediente (lote más antiguo primero).
   * @param {Array} inventoryLots Lotes de inventario disponibles
   * @param {string} ingredientId ID del insumo
   * @param {number} neededKg Cantidad húmeda tal cual requerida (kg)
   * @returns {Object} { allocations: [{ lotId, quantity, unitPriceCOP, costCOP }], missingKg, physicalCostCOP }
   */
  const allocateFifo = (inventoryLots = [], ingredientId, neededKg = 0) => {
    const lots = (inventoryLots || [])
      .filter(l => l && l.activo !== false && l.ingredienteId === ingredientId && cantidadDisponible(l) > EPS)
      .sort((a, b) => lotTime(a) - lotTime(b));

    const allocations = [];
    let remaining = Math.max(0, Number(neededKg) || 0);
    let physicalCostCOP = 0;

    for (const l of lots) {
      if (remaining <= EPS) break;
      const avail = cantidadDisponible(l);
      const take = Math.min(avail, remaining);
      const unitPrice = Number(l.precioPorKgCOP || 0);
      const cost = take * unitPrice;
      allocations.push({
        lotId: l.id,
        quantity: round3(take),
        unitPriceCOP: unitPrice,
        costCOP: round2(cost),
      });
      physicalCostCOP += cost;
      remaining -= take;
    }
    const missingKg = remaining > EPS ? round3(remaining) : 0;
    return { allocations, missingKg, physicalCostCOP: round2(physicalCostCOP) };
  };

  /**
   * Costeo de receta con trazabilidad estricta de procedencia (FIFO y catálogo).
   * @param {Array} recipe Receta (% base seca)
   * @param {Array} ingredients Catálogo de ingredientes
   * @param {Array} invLotes Lotes de bodega
   * @param {Object} [options] { batchDryKg: 1 }
   * @returns {Object} { cost, physicalCost, procurementEstimate, costProvenance, stockCoveragePct, realCostKnown, realCost, details }
   */
  const calculateFifoRecipeCost = (recipe = [], ingredients = [], invLotes = [], options = {}) => {
    const batchDryKg = Number(options.batchDryKg) || 1.0;
    const normalized = normalizeRecipe(recipe);
    const ingById = new Map((ingredients || []).map(g => [g.id, g]));

    let totalPhysicalCost = 0;
    let totalProcurementEstimate = 0;
    let totalNeededWetKg = 0;
    let totalAllocatedWetKg = 0;
    const details = [];
    // Insumos cuyo costo depende de un precio de catálogo ausente o ≤ 0: sin
    // esto, un insumo sin precio cuenta como gratis y abarata la receta.
    const unpricedIds = [];
    const hasPrice = g => Number.isFinite(Number(g?.cost)) && Number(g?.cost) > 0;

    for (const r of normalized) {
      const g = ingById.get(r.id);
      const moisture = Math.min(0.92, Math.max(0, (Number(g?.moisture) || 0) / 100));
      // Base seca del insumo en el lote
      const itemDryKg = (Number(r.p) / 100) * batchDryKg;
      // Masa tal cual se recibe corregida por humedad
      const itemWetKg = itemDryKg / (1 - moisture);
      totalNeededWetKg += itemWetKg;

      const catalogPricePerKg = Number(g?.cost || 0);

      if (Array.isArray(invLotes) && invLotes.length > 0) {
        const { allocations, missingKg, physicalCostCOP } = allocateFifo(invLotes, r.id, itemWetKg);
        // Un lote de Bodega sin precio (ausente o ≤ 0) tampoco es gratis.
        const lotUnpriced = allocations.some(a => a.quantity > 0 && !(a.unitPriceCOP > 0));
        const allocatedKg = Math.max(0, itemWetKg - missingKg);
        totalAllocatedWetKg += allocatedKg;
        totalPhysicalCost += physicalCostCOP;

        const procurementCostCOP = round2(missingKg * catalogPricePerKg);
        totalProcurementEstimate += procurementCostCOP;
        if (lotUnpriced || (missingKg > 0 && !hasPrice(g))) unpricedIds.push(r.id);

        details.push({
          id: r.id,
          neededWetKg: round3(itemWetKg),
          allocatedWetKg: round3(allocatedKg),
          missingKg,
          physicalCostCOP,
          procurementCostCOP,
          allocations,
        });
      } else {
        const procurementCostCOP = round2(itemWetKg * catalogPricePerKg);
        totalProcurementEstimate += procurementCostCOP;
        if (itemWetKg > 0 && !hasPrice(g)) unpricedIds.push(r.id);
        details.push({
          id: r.id,
          neededWetKg: round3(itemWetKg),
          allocatedWetKg: 0,
          missingKg: round3(itemWetKg),
          physicalCostCOP: 0,
          procurementCostCOP,
          allocations: [],
        });
      }
    }

    const physicalCostPerDryKg = totalPhysicalCost / batchDryKg;
    const procurementPerDryKg = totalProcurementEstimate / batchDryKg;
    const totalCostPerDryKg = physicalCostPerDryKg + procurementPerDryKg;

    const stockCoveragePct = totalNeededWetKg > 0
      ? round2((totalAllocatedWetKg / totalNeededWetKg) * 100)
      : 0;

    let costProvenance = 'catalog';
    if (stockCoveragePct >= 99.99) {
      costProvenance = 'physical';
    } else if (stockCoveragePct > 0.01) {
      costProvenance = 'mixed';
    }

    const isPhysical = costProvenance === 'physical';

    return {
      cost: Math.round(totalCostPerDryKg),
      physicalCost: round2(physicalCostPerDryKg),
      procurementEstimate: round2(procurementPerDryKg),
      costProvenance,
      stockCoveragePct,
      realCostKnown: isPhysical,
      realCost: isPhysical ? Math.round(totalCostPerDryKg) : null,
      unpricedIds,
      details,
    };
  };

  const realCostFor = (recipe, ingredients = [], invLotes = [], options = {}) => {
    return calculateFifoRecipeCost(recipe, ingredients, invLotes, options);
  };

  const resolveProfile = ({
    profileKey = 'produccion',
    species = null,
    maxSupp = null,
    maxCafe = null,
    forceLowRisk = null,
    spawnOverride = undefined,
  } = {}) => {
    const base = SCENARIO_PROFILES[profileKey] || SCENARIO_PROFILES.produccion;
    const speciesSupp = Number(species?.supplementation_max || 20);
    const profileSupp = base.maxSupp == null ? speciesSupp : Math.min(speciesSupp, base.maxSupp);
    return {
      profileKey,
      maxSupp: maxSupp == null ? profileSupp : Math.min(speciesSupp, Number(maxSupp)),
      maxCafe: maxCafe == null ? Number(base.maxCafe ?? 30) : Number(maxCafe),
      forceLowRisk: forceLowRisk == null ? !!base.forceLowRisk : !!forceLowRisk,
      spawnOverride: spawnOverride === undefined ? base.spawnOverride : spawnOverride,
      preferTreatment: base.preferTreatment,
    };
  };

  const dryTerms = g => {
    const dry = 1 - Math.min(0.92, Math.max(0, Number(g?.moisture || 0) / 100));
    return {
      dry,
      c: Number(g?.c || 0) * dry,
      n: Number(g?.n || 0) * dry,
    };
  };

  const makeStructuralSeed = (recipe, structuralMode, label, metadata = {}) => ({
    recipe,
    structuralMode,
    path: [{
      type: 'structural',
      label,
      structuralMode,
    }],
    metadata,
  });

  // Deterministic port of the three structural spaces inside legacy
  // runAutoOptimizer. The formulas, moisture correction, fixed mineral/aerator
  // percentages, split order and feasibility bounds intentionally match the
  // legacy enumerator. Filtering/scoring happens later in searchScenarios().
  const generateStructuralSeeds = ({
    targetKey,
    ingredients = [],
    spp = {},
    useStock = false,
    stockIds = new Set(),
    profileKey = 'produccion',
    maxSupp = null,
  } = {}) => {
    const sp = spp?.[targetKey];
    if (!sp) return [];

    const stock = stockIds instanceof Set ? stockIds : new Set(stockIds || []);
    const pool = useStock
      ? ingredients.filter(g => stock.has(g.id))
      : ingredients.filter(g => !Array.isArray(g.cs) || g.cs.length === 0 || g.cs.includes(targetKey));

    const bases = pool.filter(g =>
      g.role === 'base_carbono' &&
      (!Array.isArray(g.cs) || g.cs.length === 0 || g.cs.includes(targetKey)) &&
      Number(g.cn) > 0 &&
      Number(g.n) > 0
    );
    const supps = pool.filter(g =>
      (g.role === 'suplemento_n' || g.role === 'suplemento_medio') &&
      (!Array.isArray(g.cs) || g.cs.length === 0 || g.cs.includes(targetKey)) &&
      Number(g.cn) > 0 &&
      Number(g.n) > 0
    );
    const aers = pool.filter(g => g.role === 'aireador');

    // Stock-aware mineral and aeration availability
    const calAvail = useStock ? stock.has('carbonato_calcio') : ingredients.some(g => g.id === 'carbonato_calcio');
    const yesoAvail = useStock ? stock.has('yeso') : ingredients.some(g => g.id === 'yeso');
    const profile = resolveProfile({ profileKey, species: sp, maxSupp });
    const suppLimit = profile.maxSupp;
    const aerOpts = [null, ...aers.slice(0, 2)];
    const calOpts = calAvail ? [0, SEED_CARBONATE_PCT] : [0];
    const yesoOpts = yesoAvail ? [0, 2] : [0];
    const tried = new Set();
    const seeds = [];
    const T_ideal = Number(sp.cn_optimal?.ideal);
    const T_max = Number(sp.cn_optimal?.max || T_ideal);
    const T_min = Number(sp.cn_optimal?.min || T_ideal);

    if (!Number.isFinite(T_ideal)) return [];

    const targetPoints = useStock
      ? [...new Set([
          T_ideal,
          T_max,
          Math.round((T_ideal + T_max) / 2),
          T_min,
          Math.round((T_ideal + T_min) / 2)
        ])].filter(t => Number.isFinite(t) && t > 0)
      : [T_ideal];

    const suppStepLevels = useStock
      ? [...new Set([5, 8, 12, 15, 20, suppLimit])].filter(v => v > 0 && v <= suppLimit)
      : [];

    // MODO 1: 1 base + 1 suplemento.
    bases.forEach(base => {
      supps.forEach(supp => {
        if (base.id === supp.id) return;
        aerOpts.forEach(aer => {
          calOpts.forEach(calP => {
            yesoOpts.forEach(yesoP => {
              const aerP = aer ? 10 : 0;
              const fixedPct = calP + yesoP + aerP;
              const remaining = 100 - fixedPct;
              if (remaining < (useStock ? 30 : 40)) return;

              const b = dryTerms(base);
              const s = dryTerms(supp);

              // 1a. Closed-form targets across optimal C:N window
              targetPoints.forEach(T => {
                const enumKey = `1b1s|${base.id}|${supp.id}|${aer?.id || ''}|${calP}|${yesoP}${useStock ? `|T${T}` : ''}`;
                if (tried.has(enumKey)) return;
                tried.add(enumKey);

                const denom = (b.c - s.c) - T * (b.n - s.n);
                if (Math.abs(denom) < 0.001) return;
                const ps = remaining * (b.c - T * b.n) / denom;
                const pb = remaining - ps;
                if (!Number.isFinite(ps) || !Number.isFinite(pb) || ps < 2 || pb < 15 || ps > suppLimit || pb > 95) return;

                const rec = [
                  { id: base.id, p: round1(pb) },
                  { id: supp.id, p: round1(ps) },
                ];
                if (calP > 0) rec.push({ id: 'carbonato_calcio', p: calP });
                if (yesoP > 0) rec.push({ id: 'yeso', p: yesoP });
                if (aer) rec.push({ id: aer.id, p: aerP });

                seeds.push(makeStructuralSeed(
                  rec,
                  '1b1s',
                  `Semilla 1b1s · ${base.id} + ${supp.id}${useStock ? ` (C:N ~${T})` : ''}`,
                  { enumKey, split: null, aeratorId: aer?.id || null, calP, yesoP, targetCN: T }
                ));
              });

              // 1b. Direct stepped supplementation (guarantees finding formula when exact ideal exceeds max supp)
              suppStepLevels.forEach(ps => {
                const enumKey = `1b1s_step|${base.id}|${supp.id}|${aer?.id || ''}|${calP}|${yesoP}|ps${ps}`;
                if (tried.has(enumKey)) return;
                tried.add(enumKey);

                const pb = remaining - ps;
                if (pb < 15 || pb > 95) return;

                const rec = [
                  { id: base.id, p: round1(pb) },
                  { id: supp.id, p: round1(ps) },
                ];
                if (calP > 0) rec.push({ id: 'carbonato_calcio', p: calP });
                if (yesoP > 0) rec.push({ id: 'yeso', p: yesoP });
                if (aer) rec.push({ id: aer.id, p: aerP });

                seeds.push(makeStructuralSeed(
                  rec,
                  '1b1s_step',
                  `Semilla 1b1s · ${base.id} + ${supp.id} (${ps}% supp)`,
                  { enumKey, split: null, aeratorId: aer?.id || null, calP, yesoP, suppPct: ps }
                ));
              });
            });
          });
        });
      });
    });

    // MODO 2: 2 bases + 1 suplemento.
    for (let bi = 0; bi < bases.length; bi++) {
      for (let bj = bi + 1; bj < bases.length; bj++) {
        const b1 = bases[bi];
        const b2 = bases[bj];
        supps.forEach(supp => {
          if (b1.id === supp.id || b2.id === supp.id) return;
          aerOpts.forEach(aer => {
            const aerP = aer ? 10 : 0;
            const calP = calAvail ? SEED_CARBONATE_PCT : 0;
            const yesoP = yesoAvail ? 2 : 0;
            const fixedPct = calP + yesoP + aerP;
            const remaining = 100 - fixedPct;
            if (remaining < 40) return;

            [[0.5, 0.5], [0.6, 0.4], [0.4, 0.6]].forEach(([f1, f2]) => {
              const d1 = dryTerms(b1);
              const d2 = dryTerms(b2);
              const ds = dryTerms(supp);
              const cBlend = d1.c * f1 + d2.c * f2;
              const nBlend = d1.n * f1 + d2.n * f2;

              targetPoints.forEach(T => {
                const enumKey = `2b1s|${b1.id}|${b2.id}|${supp.id}|${aer?.id || ''}|${f1}${useStock ? `|T${T}` : ''}`;
                if (tried.has(enumKey)) return;
                tried.add(enumKey);

                const denom = (cBlend - ds.c) - T * (nBlend - ds.n);
                if (Math.abs(denom) < 0.001) return;
                const ps = remaining * (cBlend - T * nBlend) / denom;
                const pb = remaining - ps;
                if (!Number.isFinite(ps) || !Number.isFinite(pb) || ps < 2 || pb < 15 || ps > suppLimit || pb > 95) return;

                const rec = [
                  { id: b1.id, p: round1(pb * f1) },
                  { id: b2.id, p: round1(pb * f2) },
                  { id: supp.id, p: round1(ps) },
                ];
                if (calP > 0) rec.push({ id: 'carbonato_calcio', p: calP });
                if (yesoP > 0) rec.push({ id: 'yeso', p: yesoP });
                if (aer) rec.push({ id: aer.id, p: aerP });

                seeds.push(makeStructuralSeed(
                  rec,
                  '2b1s',
                  `Semilla 2b1s · ${b1.id}/${b2.id} + ${supp.id}`,
                  { enumKey, split: [f1, f2], aeratorId: aer?.id || null, calP, yesoP }
                ));
              });

              suppStepLevels.forEach(ps => {
                const enumKey = `2b1s_step|${b1.id}|${b2.id}|${supp.id}|${aer?.id || ''}|${f1}|ps${ps}`;
                if (tried.has(enumKey)) return;
                tried.add(enumKey);

                const pb = remaining - ps;
                if (pb < 15 || pb > 95) return;

                const rec = [
                  { id: b1.id, p: round1(pb * f1) },
                  { id: b2.id, p: round1(pb * f2) },
                  { id: supp.id, p: round1(ps) },
                ];
                if (calP > 0) rec.push({ id: 'carbonato_calcio', p: calP });
                if (yesoP > 0) rec.push({ id: 'yeso', p: yesoP });
                if (aer) rec.push({ id: aer.id, p: aerP });

                seeds.push(makeStructuralSeed(
                  rec,
                  '2b1s_step',
                  `Semilla 2b1s · ${b1.id}/${b2.id} + ${supp.id} (${ps}% supp)`,
                  { enumKey, split: [f1, f2], aeratorId: aer?.id || null, calP, yesoP }
                ));
              });
            });
          });
        });
      }
    }

    // MODO 3: 1 base + 2 suplementos.
    const suppSplits = [[0.6, 0.4], [0.5, 0.5]];
    bases.forEach(base => {
      for (let i = 0; i < supps.length; i++) {
        for (let j = i + 1; j < supps.length; j++) {
          const s1 = supps[i];
          const s2 = supps[j];
          if (base.id === s1.id || base.id === s2.id) continue;

          aerOpts.forEach(aer => {
            const aerP = aer ? 10 : 0;
            const calP = calAvail ? SEED_CARBONATE_PCT : 0;
            const yesoP = yesoAvail ? 2 : 0;
            const fixedPct = calP + yesoP + aerP;
            const remaining = 100 - fixedPct;
            if (remaining < 35) return;

            suppSplits.forEach(([f1, f2]) => {
              const db = dryTerms(base);
              const d1 = dryTerms(s1);
              const d2 = dryTerms(s2);
              const cBlend = d1.c * f1 + d2.c * f2;
              const nBlend = d1.n * f1 + d2.n * f2;

              targetPoints.forEach(T => {
                const enumKey = `1b2s|${base.id}|${s1.id}|${s2.id}|${aer?.id || ''}|${f1}${useStock ? `|T${T}` : ''}`;
                if (tried.has(enumKey)) return;
                tried.add(enumKey);

                const denom = (db.c - cBlend) - T * (db.n - nBlend);
                if (Math.abs(denom) < 0.001) return;
                const psTotal = remaining * (db.c - T * db.n) / denom;
                const pb = remaining - psTotal;
                if (!Number.isFinite(psTotal) || !Number.isFinite(pb) || psTotal < 4 || psTotal > suppLimit || pb < 20 || pb > 85) return;

                const rec = [
                  { id: base.id, p: round1(pb) },
                  { id: s1.id, p: round1(psTotal * f1) },
                  { id: s2.id, p: round1(psTotal * f2) },
                ];
                if (calP > 0) rec.push({ id: 'carbonato_calcio', p: calP });
                if (yesoP > 0) rec.push({ id: 'yeso', p: yesoP });
                if (aer) rec.push({ id: aer.id, p: aerP });

                seeds.push(makeStructuralSeed(
                  rec,
                  '1b2s',
                  `Semilla 1b2s · ${base.id} + ${s1.id}/${s2.id}`,
                  { enumKey, split: [f1, f2], aeratorId: aer?.id || null, calP, yesoP }
                ));
              });

              suppStepLevels.forEach(psTotal => {
                const enumKey = `1b2s_step|${base.id}|${s1.id}|${s2.id}|${aer?.id || ''}|${f1}|ps${psTotal}`;
                if (tried.has(enumKey)) return;
                tried.add(enumKey);

                const pb = remaining - psTotal;
                if (pb < 20 || pb > 85) return;

                const rec = [
                  { id: base.id, p: round1(pb) },
                  { id: s1.id, p: round1(psTotal * f1) },
                  { id: s2.id, p: round1(psTotal * f2) },
                ];
                if (calP > 0) rec.push({ id: 'carbonato_calcio', p: calP });
                if (yesoP > 0) rec.push({ id: 'yeso', p: yesoP });
                if (aer) rec.push({ id: aer.id, p: aerP });

                seeds.push(makeStructuralSeed(
                  rec,
                  '1b2s_step',
                  `Semilla 1b2s · ${base.id} + ${s1.id}/${s2.id} (${psTotal}% supp)`,
                  { enumKey, split: [f1, f2], aeratorId: aer?.id || null, calP, yesoP }
                ));
              });
            });
          });
        }
      }
    });

    // MODO 4: Base sola (para especies con C:N alto o cuando no hay suplementos en bodega)
    if (useStock) {
      bases.forEach(base => {
        aerOpts.forEach(aer => {
          calOpts.forEach(calP => {
            yesoOpts.forEach(yesoP => {
              const aerP = aer ? 10 : 0;
              const fixedPct = calP + yesoP + aerP;
              const pb = 100 - fixedPct;
              if (pb < 50) return;
              const enumKey = `1b_only|${base.id}|${aer?.id || ''}|${calP}|${yesoP}`;
              if (tried.has(enumKey)) return;
              tried.add(enumKey);
              const rec = [{ id: base.id, p: round1(pb) }];
              if (calP > 0) rec.push({ id: 'carbonato_calcio', p: calP });
              if (yesoP > 0) rec.push({ id: 'yeso', p: yesoP });
              if (aer) rec.push({ id: aer.id, p: aerP });
              seeds.push(makeStructuralSeed(rec, '1b_only', `Semilla base pura · ${base.id}`, { enumKey, aeratorId: aer?.id || null, calP, yesoP }));
            });
          });
        });
      });
    }

    return seeds;
  };

  // Co-formulation solver: given a partial recipe (e.g. 40% oak sawdust), anchors
  // existing ingredients and generates closed-form completions for remaining %
  // using available stock or catalog ingredients to hit target C:N, aeration & pH.
  const generateCoformulationSeeds = ({
    targetKey,
    partialRecipe = [],
    ingredients = [],
    spp = {},
    useStock = false,
    stockIds = new Set(),
    profileKey = 'produccion',
    maxSupp = null,
  } = {}) => {
    const sp = spp?.[targetKey];
    if (!sp) return [];

    const stock = stockIds instanceof Set ? stockIds : new Set(stockIds || []);
    const cleanAnchor = (partialRecipe || [])
      .map(r => ({ id: r.id, p: Number(r.p ?? r.pct) || 0 }))
      .filter(r => r.id && r.p > 0);
    const anchorTotal = cleanAnchor.reduce((s, r) => s + r.p, 0);

    const ingById = new Map(ingredients.map(g => [g.id, g]));
    const anchorBaseIds = cleanAnchor
      .filter(r => ingById.get(r.id)?.role === 'base_carbono')
      .map(r => r.id);

    const pool = useStock
      ? ingredients.filter(g => stock.has(g.id))
      : ingredients.filter(g => !Array.isArray(g.cs) || g.cs.length === 0 || g.cs.includes(targetKey));

    // Prioritize bases according to affinity with anchored recipe:
    // 1) Same base already present in anchor (highest priority)
    // 2) Standard clean cereal straws/woods (paja_trigo, aserrin_roble, paja_arroz)
    // 3) Alternative / byproduct bases (bagazo_caña, rastrojo, etc.)
    const baseAffinityScore = b => {
      if (anchorBaseIds.includes(b.id)) return 0;
      if (['aserrin_roble', 'paja_trigo', 'paja_arroz', 'aserrin_alamo'].includes(b.id)) return 1;
      return 2;
    };
    const bases = pool.filter(g =>
      g.role === 'base_carbono' &&
      (!Array.isArray(g.cs) || g.cs.length === 0 || g.cs.includes(targetKey)) &&
      Number(g.cn) > 0 &&
      Number(g.n) > 0
    ).sort((a, b) => baseAffinityScore(a) - baseAffinityScore(b));

    // Prioritize diverse supplement families:
    // 1) Gold standard / high protein supplements (salvado_trigo, harina_soya, cascarilla_soya, salvado_arroz)
    // 2) Other nutritional supplements & byproducts
    const suppAffinityScore = s => {
      if (['salvado_trigo', 'harina_soya', 'cascarilla_soya', 'salvado_arroz'].includes(s.id)) return 0;
      if (['harina_maiz', 'pulpa_alfalfa', 'borra_cafe'].includes(s.id)) return 1;
      return 2;
    };
    const supps = pool.filter(g =>
      (g.role === 'suplemento_n' || g.role === 'suplemento_medio') &&
      (!Array.isArray(g.cs) || g.cs.length === 0 || g.cs.includes(targetKey)) &&
      Number(g.cn) > 0 &&
      Number(g.n) > 0
    ).sort((a, b) => suppAffinityScore(a) - suppAffinityScore(b));

    const aers = pool.filter(g => g.role === 'aireador');

    const calAvail = pool.some(g => g.id === 'carbonato_calcio') || (!useStock && ingredients.some(g => g.id === 'carbonato_calcio'));
    const yesoAvail = pool.some(g => g.id === 'yeso') || (!useStock && ingredients.some(g => g.id === 'yeso'));
    const profile = resolveProfile({ profileKey, species: sp, maxSupp });
    const suppLimit = profile.maxSupp;

    // Safe agronomic caps per supplement type (e.g. wet spent grain max 12% to prevent souring)
    const suppMaxFor = s => {
      if (s.id === 'afrecho_cerveceria') return Math.min(suppLimit, 12);
      return suppLimit;
    };

    const aerOpts = [null, ...aers.slice(0, 2)];
    const calOpts = calAvail ? [0, SEED_CARBONATE_PCT] : [0];
    const yesoOpts = yesoAvail ? [0, 2] : [0];
    const tried = new Set();
    const seeds = [];
    const T = Number(sp.cn_optimal?.ideal);

    if (!Number.isFinite(T)) return [];

    let anchorC = 0, anchorN = 0, anchorSuppP = 0, anchorHasAer = false, anchorHasCal = false, anchorHasYeso = false;
    cleanAnchor.forEach(r => {
      const g = ingById.get(r.id);
      if (!g) return;
      const esAditivoSeco = (g.role === 'aditivo_ph' || g.role === 'aditivo_estructura');
      // Los % de receta ya están en base seca: ponderar por p, igual que analyze() (D18).
      const dryFrac = Number(r.p) || 0;
      if (Number(g.cn) > 0 && !esAditivoSeco) {
        anchorC += Number(g.c || 0) * dryFrac;
        anchorN += Number(g.n || 0) * dryFrac;
      }
      if (g.role === 'suplemento_n' || g.role === 'suplemento_medio') anchorSuppP += r.p;
      if (g.role === 'aireador') anchorHasAer = true;
      if (r.id === 'carbonato_calcio') anchorHasCal = true;
      if (r.id === 'yeso') anchorHasYeso = true;
    });

    const remPct = Math.max(0, 100 - anchorTotal);
    if (remPct <= 2) return [];

    const tryAddSeed = (completions, mode, label, metadata = {}) => {
      const mergedMap = new Map();
      cleanAnchor.forEach(r => mergedMap.set(r.id, (mergedMap.get(r.id) || 0) + r.p));
      completions.forEach(r => mergedMap.set(r.id, (mergedMap.get(r.id) || 0) + r.p));
      const merged = [...mergedMap.entries()].map(([id, p]) => ({ id, p: round2(p) }));
      const tot = merged.reduce((s, r) => s + r.p, 0);
      if (!Number.isFinite(tot) || Math.abs(tot - 100) > 0.5) return;
      const norm = normalizeRecipe(merged);
      const key = canonicalRecipeKey(norm);
      if (tried.has(key)) return;
      tried.add(key);
      seeds.push(makeStructuralSeed(norm, mode, label, metadata));
    };

    // Strategy 1: Complete with Base + Supplement (closed form for target C:N)
    bases.forEach(base => {
      // If user anchored a specific base (e.g. aserrin_roble), don't introduce bagazo_caña
      // unless user anchored bagazo_caña or no other bases exist.
      if (anchorBaseIds.length > 0 && !anchorBaseIds.includes(base.id) && base.id === 'bagazo_caña' && bases.some(b => anchorBaseIds.includes(b.id))) {
        return;
      }
      supps.forEach(supp => {
        if (base.id === supp.id) return;
        const currentAerOpts = anchorHasAer ? [null] : aerOpts;
        const currentCalOpts = anchorHasCal ? [0] : calOpts;
        const currentYesoOpts = anchorHasYeso ? [0] : yesoOpts;

        currentAerOpts.forEach(aer => {
          currentCalOpts.forEach(calP => {
            currentYesoOpts.forEach(yesoP => {
              const aerP = aer ? 10 : 0;
              const fixedAddPct = calP + yesoP + aerP;
              const P_free = remPct - fixedAddPct;
              if (P_free < 5) return;

              const b = dryTerms(base);
              const s = dryTerms(supp);
              const denom = (b.c - s.c) - T * (b.n - s.n);
              if (Math.abs(denom) < 0.001) return;

              const ps = (anchorC - T * anchorN + P_free * (b.c - T * b.n)) / denom;
              const pb = P_free - ps;

              if (!Number.isFinite(ps) || !Number.isFinite(pb) || ps < 0 || pb < 0) return;
              if (anchorSuppP + ps > suppMaxFor(supp)) return;

              const comp = [];
              if (pb > 0.5) comp.push({ id: base.id, p: round1(pb) });
              if (ps > 0.5) comp.push({ id: supp.id, p: round1(ps) });
              if (calP > 0) comp.push({ id: 'carbonato_calcio', p: calP });
              if (yesoP > 0) comp.push({ id: 'yeso', p: yesoP });
              if (aer) comp.push({ id: aer.id, p: aerP });

              tryAddSeed(
                comp,
                'coform_1b1s',
                `Co-formulación · ${base.id} + ${supp.id}`,
                { baseId: base.id, suppId: supp.id, aeratorId: aer?.id || null, calP, yesoP }
              );
            });
          });
        });
      });
    });

    // Strategy 2: Complete with Base only (only if total C:N is within species acceptable max)
    bases.forEach(base => {
      if (anchorBaseIds.length > 0 && !anchorBaseIds.includes(base.id) && base.id === 'bagazo_caña' && bases.some(b => anchorBaseIds.includes(b.id))) {
        return;
      }
      const b = dryTerms(base);
      const currentAerOpts = anchorHasAer ? [null] : aerOpts;
      const currentCalOpts = anchorHasCal ? [0] : calOpts;
      const currentYesoOpts = anchorHasYeso ? [0] : yesoOpts;
      currentAerOpts.forEach(aer => {
        currentCalOpts.forEach(calP => {
          currentYesoOpts.forEach(yesoP => {
            const aerP = aer ? 10 : 0;
            const fixedAddPct = calP + yesoP + aerP;
            const P_free = remPct - fixedAddPct;
            if (P_free < 5) return;

            const totalC = anchorC + P_free * b.c;
            const totalN = anchorN + P_free * b.n;
            const estCN = totalN > 0 ? totalC / totalN : 999;
            const maxAllowedCN = (sp.cn_optimal?.max || 45) * 1.25;
            if (estCN > maxAllowedCN) return;

            const comp = [{ id: base.id, p: round1(P_free) }];
            if (calP > 0) comp.push({ id: 'carbonato_calcio', p: calP });
            if (yesoP > 0) comp.push({ id: 'yeso', p: yesoP });
            if (aer) comp.push({ id: aer.id, p: aerP });

            tryAddSeed(
              comp,
              'coform_base_only',
              `Co-formulación base · ${base.id}`,
              { baseId: base.id, aeratorId: aer?.id || null, calP, yesoP }
            );
          });
        });
      });
    });

    // Strategy 3: Complete with Supplement only
    supps.forEach(supp => {
      const currentAerOpts = anchorHasAer ? [null] : aerOpts;
      const currentCalOpts = anchorHasCal ? [0] : calOpts;
      const currentYesoOpts = anchorHasYeso ? [0] : yesoOpts;
      currentAerOpts.forEach(aer => {
        currentCalOpts.forEach(calP => {
          currentYesoOpts.forEach(yesoP => {
            const aerP = aer ? 10 : 0;
            const fixedAddPct = calP + yesoP + aerP;
            const P_free = remPct - fixedAddPct;
            if (P_free < 2 || anchorSuppP + P_free > suppLimit) return;
            const comp = [{ id: supp.id, p: round1(P_free) }];
            if (calP > 0) comp.push({ id: 'carbonato_calcio', p: calP });
            if (yesoP > 0) comp.push({ id: 'yeso', p: yesoP });
            if (aer) comp.push({ id: aer.id, p: aerP });

            tryAddSeed(
              comp,
              'coform_supp_only',
              `Co-formulación suplemento · ${supp.id}`,
              { suppId: supp.id, aeratorId: aer?.id || null, calP, yesoP }
            );
          });
        });
      });
    });

    // Strategy 4: Complete with Base + Stepped Safe Supplementation
    const suppStepLevels = [5, 8, 12, 15, suppLimit].filter(v => v > 0 && v <= suppLimit && v <= remPct);
    bases.forEach(base => {
      if (anchorBaseIds.length > 0 && !anchorBaseIds.includes(base.id) && base.id === 'bagazo_caña' && bases.some(b => anchorBaseIds.includes(b.id))) {
        return;
      }
      supps.forEach(supp => {
        if (base.id === supp.id) return;
        const currentAerOpts = anchorHasAer ? [null] : aerOpts;
        const currentCalOpts = anchorHasCal ? [0] : calOpts;
        const currentYesoOpts = anchorHasYeso ? [0] : yesoOpts;

        currentAerOpts.forEach(aer => {
          currentCalOpts.forEach(calP => {
            currentYesoOpts.forEach(yesoP => {
              const aerP = aer ? 10 : 0;
              const fixedAddPct = calP + yesoP + aerP;
              const P_free = remPct - fixedAddPct;
              if (P_free < 5) return;

              suppStepLevels.forEach(targetSuppPct => {
                const ps = Math.min(targetSuppPct, P_free - 2);
                if (ps < 2) return;
                const pb = P_free - ps;
                if (pb < 2) return;
                if (anchorSuppP + ps > suppMaxFor(supp)) return;

                const comp = [
                  { id: base.id, p: round1(pb) },
                  { id: supp.id, p: round1(ps) },
                ];
                if (calP > 0) comp.push({ id: 'carbonato_calcio', p: calP });
                if (yesoP > 0) comp.push({ id: 'yeso', p: yesoP });
                if (aer) comp.push({ id: aer.id, p: aerP });

                tryAddSeed(
                  comp,
                  'coform_stepped',
                  `Co-formulación balanceada · ${base.id} + ${supp.id}`,
                  { baseId: base.id, suppId: supp.id, aeratorId: aer?.id || null, calP, yesoP }
                );
              });
            });
          });
        });
      });
    });

    return seeds;
  };

  const applyMutation = (recipe, mutation, caps = {}) => {
    const map = recipeMap(recipe);
    const id = mutation.id;
    if (!id) return normalizeRecipe(recipe);
    const locked = new Set(mutation.lockedIds || []);
    if (locked.has(id)) return normalizeRecipe(recipe);

    const current = map[id] || 0;
    const requested = mutation.type === 'set'
      ? Number(mutation.value)
      : current + Number(mutation.delta || 0);
    const lockedTotal = Object.keys(map)
      .filter(k => k !== id && locked.has(k))
      .reduce((s, k) => s + map[k], 0);
    const cap = Number.isFinite(caps[id]) ? caps[id] : 100;
    const target = clamp(requested, 0, Math.min(cap, Math.max(0, 100 - lockedTotal)));
    map[id] = target;

    const otherIds = Object.keys(map).filter(k => k !== id);
    const adjustable = otherIds.filter(k => !locked.has(k));
    const room = Math.max(0, 100 - target - lockedTotal);
    const adjustableTotal = adjustable.reduce((s, k) => s + map[k], 0);

    if (!adjustable.length && room > 0.01) return normalizeRecipe(recipe);
    adjustable.forEach(k => {
      map[k] = adjustableTotal > 0
        ? map[k] / adjustableTotal * room
        : room / Math.max(1, adjustable.length);
    });

    if (locked.size > 0) {
      const norm = Object.entries(map).map(([rid, p]) => ({ id: rid, p: round2(p) }));
      const currentTot = norm.reduce((s, r) => s + r.p, 0);
      if (Math.abs(currentTot - 100) > 0.001 && adjustable.length > 0) {
        const diff = round2(100 - currentTot);
        const adj = norm.find(r => !locked.has(r.id) && r.id !== id);
        if (adj) adj.p = round2(adj.p + diff);
      }
      return norm.filter(r => r.p > 0);
    }

    return normalizeRecipe(Object.entries(map).map(([rid, p]) => ({ id: rid, p })));
  };

  const makeMutations = ({
    recipe = [],
    ingredients = [],
    stepPct = 4,
    useStock = false,
    stockIds = new Set(),
    roleCaps = {},
    lockedIds = new Set(),
    addIngredientCap = 20,
  } = {}) => {
    const current = recipeMap(recipe);
    const out = [];
    const deltas = [-stepPct, stepPct];
    const locked = lockedIds instanceof Set ? lockedIds : new Set(lockedIds || []);
    const stock = stockIds instanceof Set ? stockIds : new Set(stockIds || []);

    Object.keys(current).forEach(id => {
      if (locked.has(id)) return;
      deltas.forEach(delta => {
        if (current[id] + delta <= 0) return;
        out.push({
          type: 'delta',
          id,
          delta,
          lockedIds: [...locked],
          label: `${delta > 0 ? '+' : ''}${delta}% ${id}`,
        });
      });
    });

    // "Add a new ingredient" mutations scale with catalog size (one per
    // ingredient not already in the recipe), which is fine for a small palette
    // but explodes the beam's per-generation branching factor on the real
    // production catalog (89 ingredients). The cap bounds the branching factor
    // without depending on catalog size.
    //
    // How the cap is SPENT used to be a plain global cost sort, and on the real
    // catalog that decided the beam's reach by price: the 20 cheapest covered
    // only 5 of the 8 roles that have candidates, leaving out every structural
    // additive, every micronutrient and the starter. Cost belongs in the
    // ranking, where the person sees it declared, not in the generation, where
    // it is invisible.
    //
    // Now the cap is dealt round-robin across roles (roles in ascending name
    // order, cheapest-first within each, tie broken by id); a role with fewer
    // candidates than its share cedes the rest, so the total does not drop
    // while candidates remain. Deterministic and independent of catalog order.
    //
    // Two limits worth knowing before trusting this to widen reach:
    //
    // 1. Within a role the order is still cost, so an expensive ingredient in a
    //    crowded role stays out of mutation reach. salvado_trigo is 17th of 23
    //    in suplemento_n, which gets ~2 of the 20 slots, so it is NOT a
    //    candidate here and this change did not make it one. What puts it in
    //    front of the model is the seed path (cheapSeedRank), not this one.
    // 2. The role order is alphabetical, so the slots left over after one each
    //    land on the aditivo_* roles by name rather than by agronomic leverage:
    //    base_carbono drops from 8 candidates to 3 and suplemento_n from 6 to
    //    2, while every additive role gets 2-3. Role coverage is the goal that
    //    was set, and it is met; the tie-break is alphabet, not a judgment
    //    about which lever moves C:N.
    const addCandidates = ingredients.filter(g =>
      g?.id && !(current[g.id] > 0) && !locked.has(g.id) &&
      !(useStock && !stock.has(g.id))
    );
    const byRole = new Map();
    addCandidates.forEach(g => {
      const role = g.role || 'sin_rol';
      if (!byRole.has(role)) byRole.set(role, []);
      byRole.get(role).push(g);
    });
    const roleOrder = [...byRole.keys()].sort((a, b) => String(a).localeCompare(String(b)));
    roleOrder.forEach(role => byRole.get(role).sort((a, b) =>
      (Number(a.cost) || 0) - (Number(b.cost) || 0) || String(a.id).localeCompare(String(b.id))
    ));
    const dealt = [];
    const taken = new Map(roleOrder.map(role => [role, 0]));
    while (dealt.length < addIngredientCap) {
      let dealtThisRound = false;
      for (const role of roleOrder) {
        if (dealt.length >= addIngredientCap) break;
        const list = byRole.get(role);
        const i = taken.get(role);
        if (i < list.length) {
          dealt.push(list[i]);
          taken.set(role, i + 1);
          dealtThisRound = true;
        }
      }
      if (!dealtThisRound) break;
    }
    dealt.forEach(g => {
      const cap = Number.isFinite(roleCaps[g.role]) ? roleCaps[g.role] : 20;
      const value = Math.min(stepPct * 2, cap);
      if (value > 0) out.push({
        type: 'set',
        id: g.id,
        value,
        lockedIds: [...locked],
        label: `Añadir ${value}% ${g.name || g.id}`,
      });
    });
    return out;
  };

  const dimensionVector = (evaluation = {}) => {
    const d = evaluation.dimensions || {};
    return {
      safety: Number(d.safety?.score ?? evaluation.safety ?? 0),
      agronomy: Number(d.agronomy?.score ?? evaluation.agronomy ?? 0),
      economy: Number(d.economy?.score ?? evaluation.economy ?? 0),
      confidence: Number(evaluation.confidenceScore ?? 50),
      novelty: Number(evaluation.novelty ?? 0),
    };
  };

  // Explicit optimization objectives. Missing measurements remain neutral
  // instead of being silently treated as good (or bad) agronomy.
  const objectiveVector = (evaluation = {}) => {
    const an = evaluation.analysis || {};
    const sp = an.sp || {};
    const fallback = dimensionVector(evaluation);
    const closeness = (value, range) => {
      if (!Number.isFinite(value) || !Number.isFinite(range?.ideal)) return null;
      const side = value < range.ideal
        ? Math.max(1e-6, range.ideal - Number(range.min ?? range.ideal))
        : Math.max(1e-6, Number(range.max ?? range.ideal) - range.ideal);
      return round1(clamp(100 - (Math.abs(value - range.ideal) / side) * 10, 0, 100));
    };
    const cn = closeness(an.cn, sp.cn_optimal);
    const moistureValue = an.moisture ?? an.humidity;
    const moistureRange = sp.moisture && Number.isFinite(sp.moisture.ideal)
      ? { min: sp.moisture.min ?? sp.moisture.ideal - 5, max: sp.moisture.max ?? sp.moisture.ideal + 5, ideal: sp.moisture.ideal }
      : null;
    const moisture = closeness(moistureValue, moistureRange);
    const eb = Number.isFinite(an.eb) && Number.isFinite(sp.eb_optimal) && sp.eb_optimal > 0
      ? round1(clamp(an.eb / sp.eb_optimal * 100, 0, 100))
      : null;
    const cost = Number.isFinite(an.cost) && an.cost >= 0
      ? round1(clamp(100 / (1 + an.cost / 1000), 0, 100))
      : null;
    return {
      cn: cn ?? fallback.agronomy,
      moisture,
      eb: eb ?? fallback.agronomy,
      cost: cost ?? fallback.economy,
      safety: fallback.safety,
      moistureMeasured: moisture != null,
    };
  };

  const dominates = (a, b, objectives = ['safety', 'agronomy', 'economy']) => {
    const explicit = objectives.some(k => ['cn', 'moisture', 'eb', 'cost'].includes(k));
    const av = explicit ? objectiveVector(a) : dimensionVector(a);
    const bv = explicit ? objectiveVector(b) : dimensionVector(b);
    const comparable = objectives.filter(k => Number.isFinite(av[k]) && Number.isFinite(bv[k]));
    const neverWorse = comparable.every(k => av[k] >= bv[k]);
    const strictlyBetter = comparable.some(k => av[k] > bv[k]);
    return neverWorse && strictlyBetter;
  };

  // O(n²) por diseño: compara cada candidato contra todos los demás. Hoy es seguro porque
  // los llamadores acotan `candidates` con structuralSeedCap/RANKED_LIMIT/beamWidth antes
  // de invocarla — si alguno de esos límites sube, revisar el costo aquí primero.
  const paretoFront = (candidates = [], objectives) => {
    const resolvedObjectives = objectives || (candidates.some(c => c.evaluation?.analysis)
      ? ['safety', 'cn', 'moisture', 'eb', 'cost']
      : ['safety', 'agronomy', 'economy']);
    // Use a common set for the entire front so missing data cannot create
    // inconsistent pairwise comparisons. No moisture measurement is inferred.
    const commonObjectives = resolvedObjectives.filter(k => k !== 'moisture' ||
      candidates.every(c => objectiveVector(c.evaluation).moistureMeasured));
    return candidates.filter((c, i) =>
      !candidates.some((other, j) => j !== i && dominates(other.evaluation, c.evaluation, commonObjectives))
    );
  };

  const weightedUtility = (evaluation, weights = {}) => {
    const v = dimensionVector(evaluation);
    const w = {
      safety: 0.30,
      agronomy: 0.30,
      economy: 0.18,
      confidence: 0.12,
      novelty: 0.10,
      ...weights,
    };
    return Object.keys(w).reduce((s, k) => s + (v[k] || 0) * w[k], 0);
  };

  const classifyScenario = (candidate, baseline, isPartial = false) => {
    const c = dimensionVector(candidate.evaluation);
    const b = dimensionVector(baseline.evaluation);
    if (c.safety < 50) return 'descartar';
    if (isPartial) {
      const rec = candidate.recipe || [];
      const hasClassic = rec.some(r => ['salvado_trigo', 'salvado_arroz', 'harina_maiz'].includes(r.id));
      const hasYield = rec.some(r => ['harina_soya', 'cascarilla_soya', 'salvado_arroz'].includes(r.id));
      const hasEconomy = rec.some(r => ['afrecho_cerveceria', 'bagazo_caña', 'borra_cafe'].includes(r.id));
      if (hasClassic && c.safety >= 60) return 'conservadora';
      if (hasYield && c.agronomy >= 55) return 'rendimiento';
      if (hasEconomy && c.economy >= 75) return 'economia';
      if (c.novelty >= 40) return 'experimental';
      return 'alternativa';
    }
    if (c.safety < 60) return 'descartar';
    if (c.novelty >= 55 && c.agronomy >= b.agronomy - 8) return 'experimental';
    if (c.economy >= b.economy + 8 && c.agronomy >= b.agronomy - 5) return 'economia';
    if (c.agronomy >= b.agronomy + 5) return 'rendimiento';
    if (c.safety >= b.safety + 5) return 'conservadora';
    return 'alternativa';
  };

  const confidenceScoreFor = scored => {
    // Search compatibility coefficient is separate from the public EB band.
    // Custom/injected scorers without it retain the previous fallback.
    if (Number.isFinite(scored?.rankingConfidenceScore)) return scored.rankingConfidenceScore;
    const confidenceLevels = [
      scored?.uncertainty?.eb?.confidence,
      scored?.uncertainty?.risk?.confidence,
    ].filter(Boolean);
    if (!confidenceLevels.length) return 50;
    return Math.round(
      confidenceLevels.reduce(
        (s, x) => s + ({ low: 35, medium: 65, high: 90 }[x] || 50),
        0
      ) / confidenceLevels.length
    );
  };

  const classifyEvidence = (scored = {}) => {
    const provenance = scored.provenance || {};
    // Supporting evidence is scoped to the quantity it describes. Neither
    // catalog citations nor EB observations validate the whole recommendation.
    const supportingEvidence = [];
    if (provenance.eb?.type === 'model+field-data' &&
        Number.isFinite(provenance.eb.sampleSize) && provenance.eb.sampleSize > 0) {
      supportingEvidence.push({ tier: 'tier_2', fields: ['eb'], sampleSize: provenance.eb.sampleSize });
    }
    const catalog = provenance.catalog || {};
    for (const claim of Array.isArray(catalog.claims) ? catalog.claims : []) {
      const sourceIds = (Array.isArray(claim.sourceIds) ? claim.sourceIds : []).filter(id => {
        const source = catalog.sources?.[id];
        return source?.type === 'literature' &&
          (typeof source.url === 'string' && /^https?:\/\//.test(source.url) ||
           typeof source.doi === 'string' && /^10\.\d{4,9}\//.test(source.doi));
      });
      if (sourceIds.length && Array.isArray(claim.fields) && claim.fields.length) {
        supportingEvidence.push({ tier: 'tier_1', fields: [...claim.fields], sourceIds });
      }
    }
    return { tier: 'tier_3', label: 'Tier 3 · hipótesis/modelo',
      confidenceCeiling: 35, provenance, supportingEvidence };
  };

  const roleTotals = (recipe, ingredients) => {
    const byId = new Map((ingredients || []).map(g => [g.id, g]));
    const totals = {};
    recipe.forEach(r => {
      const role = byId.get(r.id)?.role;
      if (!role) return;
      totals[role] = (totals[role] || 0) + Number(r.p || 0);
    });
    return totals;
  };

  const lockedCompositionMatches = (candidate, baseline, lockedIds, isPartial = false, strictPartialLocks = false) => {
    const locked = lockedIds instanceof Set ? lockedIds : new Set(lockedIds || []);
    if (!locked.size) return true;
    const a = recipeMap(candidate);
    const b = isPartial
      ? Object.fromEntries((baseline || []).map(r => [r.id, Number(r.p ?? r.pct) || 0]))
      : recipeMap(baseline);
    if (isPartial && !strictPartialLocks) {
      return [...locked].every(id => (a[id] || 0) >= (b[id] || 0) - 0.011);
    }
    return [...locked].every(id => Math.abs((a[id] || 0) - (b[id] || 0)) < 0.011);
  };

  const constraintFailures = ({
    recipe,
    analysis,
    ingredients,
    targetKey = null,
    profile,
    maxCost,
    useStock,
    stockIds,
    roleCaps,
    ingredientCaps,
    lockedIds,
    baselineRecipe,
    isPartial = false,
    strictPartialLocks = false,
  }) => {
    const failures = [];
    const stock = stockIds instanceof Set ? stockIds : new Set(stockIds || []);
    const map = recipeMap(recipe);
    const ingredientById = new Map((ingredients || []).map(g => [g?.id, g]));
    const total = Object.values(map).reduce((sum, p) => sum + Number(p || 0), 0);
    if (!Number.isFinite(total) || total <= 0 || Math.abs(total - 100) > 0.05) failures.push('mass_balance');

    if (useStock && Object.keys(map).some(id => !stock.has(id))) failures.push('stock');

    // Compatibility is a hard feasibility rule. A stale recipe, stock-only
    // caller, or future integration must not rank unknown or incompatible
    // ingredients as viable merely because they were passed into the engine.
    Object.keys(map).forEach(id => {
      const ingredient = ingredientById.get(id);
      if (!ingredient) failures.push(`ingredient_unknown:${id}`);
      else if (targetKey && Array.isArray(ingredient.cs) && ingredient.cs.length && !ingredient.cs.includes(targetKey)) {
        failures.push(`species_incompatible:${id}`);
      }
      // C1: ingrediente inhibitorio (pino fresco): inviable para cualquier especie.
      if (ingredient && ingredient.inhibitory) failures.push(`ingredient_inhibitory:${id}`);
    });

    Object.entries(ingredientCaps || {}).forEach(([id, cap]) => {
      if (Number.isFinite(cap) && (map[id] || 0) > cap + 0.011) failures.push(`ingredient:${id}`);
    });

    const totals = roleTotals(recipe, ingredients);
    Object.entries(roleCaps || {}).forEach(([role, cap]) => {
      if (Number.isFinite(cap) && Number(totals[role] || 0) > cap + 0.011) failures.push(`role:${role}`);
    });

    // analyze() historically reports suppP from suplemento_n only. The unified
    // constraint must also count suplemento_medio or that role can bypass the
    // species/profile supplementation ceiling.
    const totalSupplementPct = Number(totals.suplemento_n || 0) + Number(totals.suplemento_medio || 0);
    if (totalSupplementPct > Number(profile.maxSupp) + 0.011) failures.push('maxSupp');
    if (Number(analysis?.cafeP || 0) > Number(profile.maxCafe) + 0.011) failures.push('maxCafe');
    if (Number(maxCost || 0) > 0 && Number(analysis?.cost || 0) > Number(maxCost)) failures.push('maxCost');

    if (!lockedCompositionMatches(recipe, baselineRecipe, lockedIds, isPartial, strictPartialLocks)) failures.push('locked');

    return [...new Set(failures)];
  };

  const evaluateScenario = ({
    recipe,
    context = {},
    analyze,
    score,
    history = [],
    ingredients = [],
    invLotes = [],
    profile,
    maxCost = 0,
    useStock = false,
    stockIds = new Set(),
    roleCaps = {},
    ingredientCaps = {},
    lockedIds = new Set(),
    baselineRecipe = [],
    isPartial = false,
    strictPartialLocks = false,
  }) => {
    if (typeof analyze !== 'function' || typeof score !== 'function') {
      throw new Error('evaluateScenario requiere analyze(recipe, context) y score(analysis, context).');
    }

    const normalized = normalizeRecipe(recipe);
    let analysis = analyze(normalized, context);
    if (!analysis) {
      return {
        score: 0,
        novelty: noveltyScore(normalized, history),
        confidenceScore: 0,
        analysis: null,
        provenance: {},
        constraintFailures: ['analysis'],
        allowed: false,
      };
    }

    if (useStock && invLotes && invLotes.length) {
      const real = realCostFor(normalized, ingredients, invLotes, { batchDryKg: context.batchDryKg });
      analysis = {
        ...analysis,
        cost: real.cost,
        physicalCost: real.physicalCost,
        procurementEstimate: real.procurementEstimate,
        costProvenance: real.costProvenance,
        stockCoveragePct: real.stockCoveragePct,
        realCostKnown: real.realCostKnown,
        realCost: real.realCost,
      };
    }
    if (profile.spawnOverride != null) analysis = { ...analysis, dynSpawn: profile.spawnOverride };

    const failures = constraintFailures({
      recipe: normalized,
      analysis,
      ingredients,
      targetKey: context.sKey || null,
      profile,
      maxCost,
      useStock,
      stockIds,
      roleCaps,
      ingredientCaps,
      lockedIds,
      baselineRecipe,
      isPartial,
      strictPartialLocks,
    });

    const scored = score(analysis, { ...context, recipe: normalized });
    const novelty = noveltyScore(normalized, history);
    const evidence = scored?.provenance || {};
    const evidenceClassification = classifyEvidence(scored);
    const rawConfidence = confidenceScoreFor(scored);
    evidenceClassification.assessedConfidenceScore = Math.min(rawConfidence, evidenceClassification.confidenceCeiling);
    return {
      ...scored,
      novelty,
      // Ranking confidence remains the canonical scoring-engine value. Evidence
      // tiers are explanatory context only (ADR-0004) and never rerank recipes.
      confidenceScore: rawConfidence,
      analysis,
      provenance: evidence,
      evidenceClassification,
      objectives: objectiveVector({ ...scored, analysis }),
      riskScore: Number(scored?.breakdown?.risk ?? scored?.dimensions?.safety?.score ?? 50),
      constraintFailures: failures,
      allowed: failures.length === 0,
    };
  };

  // Desempate (2026-12-05, aprobado): a igual score y utilidad gana la de menor
  // costo y, después, la de mayor EB estimada; el nombre de la receta queda solo
  // como último criterio determinista. Antes el empate exacto en el tope (18 de
  // 22 búsquedas medidas) se resolvía por orden alfabético.
  const tieBreak = (a, b) => {
    // Redondeo a cubetas (peso entero, 0,1 pt de EB) y comparación exacta: así la
    // relación es transitiva y el orden no depende del algoritmo de sort.
    const ca = Math.round(Number(a.evaluation?.analysis?.cost)), cb = Math.round(Number(b.evaluation?.analysis?.cost));
    if (Number.isFinite(ca) && Number.isFinite(cb) && ca !== cb) return ca - cb;
    const ea = Math.round(Number(a.evaluation?.analysis?.eb) * 10), eb = Math.round(Number(b.evaluation?.analysis?.eb) * 10);
    if (Number.isFinite(ea) && Number.isFinite(eb) && ea !== eb) return eb - ea;
    return canonicalRecipeKey(a.recipe).localeCompare(canonicalRecipeKey(b.recipe));
  };

  const candidateSort = (a, b) =>
    Number(b.evaluation?.score || 0) - Number(a.evaluation?.score || 0) ||
    b.utility - a.utility ||
    tieBreak(a, b);

  const utilitySort = (a, b) =>
    b.utility - a.utility ||
    Number(b.evaluation?.score || 0) - Number(a.evaluation?.score || 0) ||
    tieBreak(a, b);

  // Un Escenario que el propio scoring marca 'critical' no se recomienda.
  const isRecommendable = c => c?.evaluation?.status !== 'critical';

  const applyForceLowRisk = (candidates, forceLowRisk) => {
    if (!forceLowRisk) return candidates;
    const highEnough = candidates.filter(c => Number(c.evaluation?.riskScore ?? 50) >= 30);
    return highEnough.length ? highEnough : candidates;
  };

  const selectStructuralRoots = (candidates = [], limit = 4) => {
    const viable = candidates.filter(c => c.evaluation?.allowed);
    const selected = [];
    const seen = new Set();

    ['1b1s', '2b1s', '1b2s'].forEach(mode => {
      const best = viable.filter(c => c.structuralMode === mode).sort(utilitySort)[0];
      if (!best) return;
      const key = canonicalRecipeKey(best.recipe);
      if (!seen.has(key)) {
        seen.add(key);
        selected.push(best);
      }
    });

    viable.slice().sort(utilitySort).forEach(c => {
      if (selected.length >= limit) return;
      const key = canonicalRecipeKey(c.recipe);
      if (seen.has(key)) return;
      seen.add(key);
      selected.push(c);
    });

    return selected.slice(0, limit);
  };

  // Selecciona hasta `limit` candidatos de una lista ya ordenada por utilidad,
  // priorizando en dos niveles: 1) groupKeyFor no visto (diversidad primaria —
  // p.ej. combinación de ingredientes base), 2) entre lo que repite grupo,
  // c.type no visto todavía (diversidad secundaria de relleno) antes que orden
  // de utilidad puro. La diversidad de grupo nunca se sacrifica por type: type
  // solo decide el ORDEN de relleno una vez que el grupo ya se repitió.
  const selectRecommended = (candidates = [], { groupKeyFor, limit = 4, isPartial = false, roleById = new Map() } = {}) => {
    const seenGroups = new Set();
    const seenTypes = new Set();
    const seenSupps = new Set();
    const diverse = [];
    const leftovers = [];

    const getDominantAddedSupp = c => {
      const added = (c.addedIngredients || []).filter(x => {
        const role = roleById.get(x.id);
        return (role === 'suplemento_n' || role === 'suplemento_medio') && (x.isNew || x.delta > 0);
      });
      return added[0]?.id || null;
    };

    (candidates || []).forEach((c) => {
      const k = groupKeyFor(c);
      const suppId = isPartial ? getDominantAddedSupp(c) : null;
      if (!seenGroups.has(k)) {
        if (isPartial && suppId && seenSupps.has(suppId) && diverse.length > 0) {
          leftovers.push(c);
        } else {
          seenGroups.add(k);
          seenTypes.add(c.type);
          if (suppId) seenSupps.add(suppId);
          diverse.push(c);
        }
      } else {
        leftovers.push(c);
      }
    });
    const added = new Set(diverse);
    const newSuppOrTypeFill = leftovers.filter((c) => {
      if (added.has(c)) return false;
      const suppId = isPartial ? getDominantAddedSupp(c) : null;
      const isNewType = !seenTypes.has(c.type);
      const isNewSupp = isPartial && suppId ? !seenSupps.has(suppId) : false;
      if (isNewType || isNewSupp) {
        seenTypes.add(c.type);
        if (suppId) seenSupps.add(suppId);
        added.add(c);
        return true;
      }
      return false;
    });
    const repeatFill = leftovers.filter((c) => !added.has(c));
    return diverse.concat(newSuppOrTypeFill, repeatFill).slice(0, limit);
  };

  // Cheap pre-rank for structural seeds, used only to cap how many seeds
  // reach the expensive evaluate() call (analyze + SetasScoring). This is
  // NOT a quality judgment — every seed already hits the target C:N almost
  // exactly by construction (that's what the closed-form solver in
  // generateStructuralSeeds guarantees), so C:N proximity cannot discriminate
  // between them. Ranks by ingredient cost (cheaper mixes first) and recipe
  // simplicity (fewer distinct ingredients first), both readable straight off
  // the seed without touching the scoring engine.
  //
  // Cost-ranking alone is NOT enough once the catalog is large: on the real
  // production catalog (33+ compatible bases for a given species), a single
  // base costing a fraction of the others (e.g. hojarasca at $200/kg vs.
  // $400–$28.000/kg for the rest) makes almost every seed that uses it cheaper
  // than almost every seed that doesn't — so a pure global cost sort fills
  // the entire structuralSeedCap budget with variants of that one base before
  // evaluate() ever runs, and no downstream diversity logic (ranked/
  // recommended) can recover bases that were discarded here.
  //
  // Grouping by base alone was still not enough, and for a reason that only
  // shows up on the real catalog: the group key was dominantBaseKey, which
  // concatenates every base over the threshold, so the two-base modes produce
  // COMPOUND keys ('hemp_hurds+papel_periodico'). On Orellana gris that is 588
  // groups for a cap of 300 — the round-robin never reaches round 1, every
  // surviving group contributes exactly one seed, and what decides the cap is
  // the order BETWEEN groups, i.e. each group's cheapest member. The
  // "cheapest-within-group" half of the rank was never observed at all.
  // Measured consequence: 71 % of the cap carried estierc_gallina_deshid
  // ($300/kg), only 7 of 32 compatible supplements appeared, and salvado_trigo
  // ($5.000/kg) — the supplement El Sebaaly et al. 2024 uses at 20 %, i.e. the
  // reference substrate of this repository's own literature benchmark — never
  // survived, though it is in the seed pool.
  //
  // So the split is now two levels, both keyed on a SINGLE dominant id
  // (dominantBaseId / dominantSuppId), which bounds the key count by the
  // catalog instead of by the combinatorics: round-robin across bases, and on
  // each visit to a base, the next position of that base's own round-robin
  // across supplements, cheapest-first within each (base, supplement) pair.
  // Measured on Orellana gris: 34/34 bases, 24/32 supplements, no supplement
  // above 18 % of the cap, salvado_trigo present. A pool smaller than the cap
  // (reishi, 29 seeds) is returned whole, as before.
  //
  // This changes which seeds survive the cap, never which seeds are generated:
  // the parity with legacyStructuralReference is untouched.
  const cheapSeedRank = (seeds, ingredients) => {
    const costById = new Map((ingredients || []).map(g => [g.id, Number(g.cost) || 0]));
    const roleById = new Map((ingredients || []).map(g => [g.id, g.role]));
    const scored = seeds.map(seed => {
      const estimatedCost = seed.recipe.reduce(
        (sum, r) => sum + (costById.get(r.id) || 0) * (Number(r.p) || 0) / 100,
        0
      );
      return {
        seed,
        estimatedCost,
        complexity: seed.recipe.length,
        baseKey: dominantBaseId(seed.recipe, roleById),
        suppKey: dominantSuppId(seed.recipe, roleById),
      };
    });
    const byCostThenKey = (a, b) =>
      a.estimatedCost - b.estimatedCost ||
      a.complexity - b.complexity ||
      canonicalRecipeKey(a.seed.recipe).localeCompare(canonicalRecipeKey(b.seed.recipe));

    // Map<baseId, Map<suppId, scored[]>>, cheapest-first inside each pair.
    const tree = new Map();
    scored.forEach((s) => {
      if (!tree.has(s.baseKey)) tree.set(s.baseKey, new Map());
      const bySupp = tree.get(s.baseKey);
      if (!bySupp.has(s.suppKey)) bySupp.set(s.suppKey, []);
      bySupp.get(s.suppKey).push(s);
    });
    tree.forEach((bySupp) => bySupp.forEach((list) => list.sort(byCostThenKey)));

    // Both orders: by the group's cheapest seed, tie broken by key.
    const cheapestOf = (list) => list[0].estimatedCost;
    const orderOf = (bySupp) => [...bySupp.keys()].sort((a, b) =>
      cheapestOf(bySupp.get(a)) - cheapestOf(bySupp.get(b)) || a.localeCompare(b)
    );
    const baseOrder = [...tree.keys()].sort((a, b) => {
      const ca = Math.min(...[...tree.get(a).values()].map(cheapestOf));
      const cb = Math.min(...[...tree.get(b).values()].map(cheapestOf));
      return ca - cb || a.localeCompare(b);
    });
    const cursors = new Map(baseOrder.map((base) => [base, {
      order: orderOf(tree.get(base)),
      ptr: 0,
      depth: new Map(),
    }]));

    const out = [];
    while (out.length < scored.length) {
      let addedThisRound = false;
      for (const base of baseOrder) {
        if (out.length >= scored.length) break;
        const cursor = cursors.get(base);
        const bySupp = tree.get(base);
        // Advance this base's own round-robin until a supplement still has an
        // unspent seed at its current depth.
        for (let tries = 0; tries < cursor.order.length; tries += 1) {
          const suppKey = cursor.order[cursor.ptr % cursor.order.length];
          cursor.ptr += 1;
          const taken = cursor.depth.get(suppKey) || 0;
          const list = bySupp.get(suppKey);
          if (taken < list.length) {
            out.push(list[taken]);
            cursor.depth.set(suppKey, taken + 1);
            addedThisRound = true;
            break;
          }
        }
      }
      if (!addedThisRound) break;
    }
    return out.map((s) => s.seed);
  };

  const searchScenarios = ({
    recipe,
    context = {},
    ingredients = [],
    analyze,
    score,
    history = [],
    generations = 4,
    beamWidth = 18,
    stepPct = 4,
    useStock = false,
    stockIds = new Set(),
    roleCaps = {},
    ingredientCaps = {},
    lockedIds = new Set(),
    weights = {},
    searchMode = 'local',
    targetKey = context.sKey || null,
    spp = context.spp || {},
    invLotes = [],
    stockMap = {},
    profileKey = 'produccion',
    maxCost = 0,
    maxSupp = null,
    maxCafe = null,
    forceLowRisk = null,
    spawnOverride = undefined,
    structuralRootLimit = 4,
    structuralSeedCap = 300,
    // Opt-in: devuelve todas las candidatas permitidas (vista Mejor con Bodega).
    // No cambia ranked, pareto ni recommended.
    includePool = false,
  }) => {
    if (!['local', 'global', 'hybrid'].includes(searchMode)) {
      throw new Error(`searchMode inválido: ${searchMode}`);
    }

    const rawTotal = (recipe || []).reduce((sum, r) => sum + (Number(r.p ?? r.pct) || 0), 0);
    const isPartial = rawTotal < 99 || rawTotal > 101;
    const partialRecipe = isPartial ? (recipe || []).filter(r => (Number(r.p ?? r.pct) || 0) > 0) : [];

    const baseRecipe = isPartial && partialRecipe.length ? normalizeRecipe(partialRecipe) : normalizeRecipe(recipe);
    const hasExplicitLocks = lockedIds instanceof Set ? lockedIds.size > 0 : !!lockedIds?.length;
    const locked = lockedIds instanceof Set
      ? (lockedIds.size ? lockedIds : new Set(isPartial && partialRecipe.length ? partialRecipe.map(r => r.id) : []))
      : new Set(lockedIds?.length ? lockedIds : (isPartial && partialRecipe.length ? partialRecipe.map(r => r.id) : []));
    const stock = stockIds instanceof Set ? stockIds : new Set(stockIds || []);
    const species = spp?.[targetKey] || context.species || context.sp || null;
    const profile = resolveProfile({
      profileKey,
      species,
      maxSupp,
      maxCafe,
      forceLowRisk,
      spawnOverride,
    });

    const baselineAnchorRecipe = isPartial && partialRecipe.length ? partialRecipe : baseRecipe;
    let evaluationCount = 0;
    const rejectionCounts = new Map();
    const evaluate = candidateRecipe => {
      evaluationCount += 1;
      const result = evaluateScenario({
        recipe: candidateRecipe,
        context,
        analyze,
        score,
        history,
        ingredients,
        invLotes,
        profile,
        maxCost,
        useStock,
        stockIds: stock,
        roleCaps,
        ingredientCaps,
        lockedIds: locked,
        baselineRecipe: baselineAnchorRecipe,
        isPartial,
        strictPartialLocks: hasExplicitLocks,
      });
      // Count evaluated alternatives, never the baseline. A candidate may
      // violate several constraints; counts are not mutually exclusive.
      if (evaluationCount > 1) (result.constraintFailures || []).forEach(code => {
        rejectionCounts.set(code, (rejectionCounts.get(code) || 0) + 1);
      });
      return result;
    };

    const baseline = {
      id: 'baseline',
      recipe: baseRecipe,
      path: [],
      structuralMode: null,
      isPartial,
      partialTotal: round1(rawTotal),
      evaluation: evaluate(baseRecipe),
    };
    baseline.utility = weightedUtility(baseline.evaluation, weights);

    // Legacy parity + inventory safety: when the operator explicitly requests
    // stock-only search and there is no active stock, there is no candidate
    // universe to explore. Keep the baseline for diagnostics/UI, but return no
    // alternatives instead of silently falling back to catalog ingredients.
    if (useStock && stock.size === 0) {
      return {
        baseline,
        searchMode,
        isPartial,
        partialTotal: round1(rawTotal),
        noStock: true,
        explored: 0,
        evaluations: evaluationCount,
        structural: { generated: 0, evaluated: 0, capped: false, seedCap: structuralSeedCap, refinedRoots: [], rootLimit: structuralRootLimit },
        ranked: [],
        pareto: [],
        recommended: [],
        ...(includePool ? { pool: [] } : {}),
        best: baseline,
        lockedIds: [...locked],
        profile: {
          profileKey: profile.profileKey,
          maxSupp: profile.maxSupp,
          maxCafe: profile.maxCafe,
          forceLowRisk: profile.forceLowRisk,
          spawnOverride: profile.spawnOverride,
        },
        diagnostics: {
          stockCount: 0,
          useStock: true,
          maxCost,
          stockMapKeys: Object.keys(stockMap || {}).length,
          allowedCount: 0,
          rejectionReasons: [],
          baselineFailures: baseline.evaluation.constraintFailures || [],
        },
      };
    }

    const seen = new Set([canonicalRecipeKey(baseRecipe)]);
    const all = [baseline];
    let structuralCandidates = [];

    let structuralSeedsGenerated = 0;
    let structuralSeedsCapped = false;
    if (searchMode === 'global' || searchMode === 'hybrid') {
      let coformSeeds = [];
      if (isPartial && partialRecipe.length > 0) {
        coformSeeds = generateCoformulationSeeds({
          targetKey,
          partialRecipe,
          ingredients,
          spp,
          useStock,
          stockIds: stock,
          profileKey,
          maxSupp: profile.maxSupp,
        });
      }

      let structuralSeeds = (isPartial && partialRecipe.length > 0)
        ? []
        : generateStructuralSeeds({
            targetKey,
            ingredients,
            spp,
            useStock,
            stockIds: stock,
            profileKey,
            maxSupp: profile.maxSupp,
          });

      // Place co-formulation seeds first to prioritize completions anchored on user ingredients
      let combinedSeeds = [...coformSeeds, ...structuralSeeds];
      structuralSeedsGenerated = combinedSeeds.length;

      if (combinedSeeds.length > structuralSeedCap) {
        combinedSeeds = cheapSeedRank(combinedSeeds, ingredients).slice(0, structuralSeedCap);
        structuralSeedsCapped = true;
      }

      combinedSeeds.forEach((seed, i) => {
        const key = canonicalRecipeKey(seed.recipe);
        if (!key || seen.has(key)) return;
        seen.add(key);
        const candidate = {
          id: `s${i + 1}`,
          parentId: 'baseline',
          recipe: normalizeRecipe(seed.recipe),
          path: seed.path,
          structuralMode: seed.structuralMode,
          metadata: seed.metadata,
          evaluation: evaluate(seed.recipe),
        };
        candidate.utility = weightedUtility(candidate.evaluation, weights);
        candidate.type = classifyScenario(candidate, baseline, isPartial);
        structuralCandidates.push(candidate);
        all.push(candidate);
      });
    }

    if (searchMode !== 'global') {
      let beam = searchMode === 'hybrid'
        ? [baseline, ...selectStructuralRoots(structuralCandidates, structuralRootLimit)]
        : [baseline];

      for (let gen = 0; gen < generations; gen++) {
        const next = [];
        beam.forEach(parent => {
          const mutations = makeMutations({
            recipe: parent.recipe,
            ingredients,
            stepPct,
            useStock,
            stockIds: stock,
            roleCaps,
            lockedIds: locked,
          });

          mutations.forEach(mutation => {
            const candidateRecipe = applyMutation(parent.recipe, mutation, ingredientCaps);
            const key = canonicalRecipeKey(candidateRecipe);
            if (!key || seen.has(key)) return;
            seen.add(key);

            const evaluation = evaluate(candidateRecipe);
            const candidate = {
              id: `g${gen + 1}-${seen.size}`,
              parentId: parent.id,
              recipe: candidateRecipe,
              path: [...parent.path, mutation],
              structuralMode: parent.structuralMode || null,
              evaluation,
            };
            candidate.utility = weightedUtility(evaluation, weights);
            candidate.type = classifyScenario(candidate, baseline, isPartial);

            if (evaluation.allowed && dimensionVector(evaluation).safety >= 45) next.push(candidate);
            all.push(candidate);
          });
        });

        next.sort(utilitySort);
        beam = paretoFront(next).sort(utilitySort).slice(0, beamWidth);
        if (!beam.length) break;
      }
    }

    let allowed = all.filter(c => c.id !== 'baseline' && c.evaluation?.allowed);
    allowed = applyForceLowRisk(allowed, profile.forceLowRisk);

    const roleByIdForRanking = new Map(ingredients.map(g => [g.id, g.role]));
    const structKeyFor = c => {
      if (isPartial && partialRecipe.length > 0) {
        return c.type || 'alternativa';
      }
      return dominantBaseKey(c.recipe, roleByIdForRanking);
    };
    const RANKED_LIMIT = 12;
    const RANKED_PER_GROUP_CAP = 3;
    const rankedGroupCounts = new Map();
    const rankedDiverse = [];
    const rankedLeftovers = [];
    allowed.slice().sort(candidateSort).forEach(c => {
      const k = structKeyFor(c);
      const count = rankedGroupCounts.get(k) || 0;
      if (count < RANKED_PER_GROUP_CAP) { rankedGroupCounts.set(k, count + 1); rankedDiverse.push(c); }
      else rankedLeftovers.push(c);
    });
    // Tope estricto de RANKED_PER_GROUP_CAP por combinación de bases: rellenar con
    // los sobrantes dejaba pasar un cuarto resultado del mismo grupo cuando había
    // menos de RANKED_LIMIT grupos distintos. Solo si no hay ninguno diverso se
    // recurre a los sobrantes.
    // Excepción: si ninguno de los diversos es recomendable (todos 'critical'),
    // se agregan sobrantes para no dejar al operario sin una opción no crítica.
    const diverseUsable = rankedDiverse.some(c => c?.evaluation?.status !== 'critical');
    const ranked = (rankedDiverse.length
      ? (diverseUsable ? rankedDiverse : rankedDiverse.concat(rankedLeftovers))
      : rankedLeftovers).slice(0, RANKED_LIMIT).sort(candidateSort);
    const viable = allowed.filter(c => dimensionVector(c.evaluation).safety >= 60);
    const pareto = paretoFront(viable).sort(utilitySort);

    // Structured before/after explanation. Reason codes describe model
    // objectives and warnings; they are not claims of measured field effects.
    const baseMap = isPartial
      ? Object.fromEntries(partialRecipe.map(r => [r.id, Number(r.p ?? r.pct) || 0]))
      : recipeMap(baseRecipe);
    const attachDiff = c => {
      if (!c) return;
      const afterMap = recipeMap(c.recipe || []);
      const ids = [...new Set([...Object.keys(baseMap), ...Object.keys(afterMap)])].sort();
      c.addedIngredients = ids.map(id => {
        const baseP = baseMap[id] || 0;
        const afterP = afterMap[id] || 0;
        const delta = round1(afterP - baseP);
        const role = roleByIdForRanking.get(id);
        const reasonCodes = [];
        if (delta > 0 && role === 'aireador') reasonCodes.push('AERATION_SUPPORT');
        if (delta > 0 && (role === 'suplemento_n' || role === 'suplemento_medio')) reasonCodes.push('CN_NUTRITION_ADJUSTMENT');
        if (delta !== 0 && role === 'base_carbono') reasonCodes.push('CARBON_BASE_REBALANCE');
        return {
          id,
          beforeP: round1(baseP),
          afterP: round1(afterP),
          p: round1(afterP),
          delta,
          isNew: baseP === 0,
          change: afterP === 0 ? 'removed' : baseP === 0 ? 'added' : delta > 0 ? 'increased' : 'decreased',
          reasonCodes,
        };
      }).filter(x => Math.abs(x.delta) >= 0.5);
      const an = c.evaluation?.analysis || {};
      const before = baseline.evaluation?.analysis || {};
      const reasonCodes = [...new Set(c.addedIngredients.flatMap(x => x.reasonCodes))];
      if (Number.isFinite(an.cn) && Number.isFinite(before.cn) && Number.isFinite(an.sp?.cn_optimal?.ideal) &&
          Math.abs(an.cn - an.sp.cn_optimal.ideal) < Math.abs(before.cn - an.sp.cn_optimal.ideal)) reasonCodes.push('CN_CLOSER_TO_TARGET');
      if (an.trichoderma) reasonCodes.push('TRICHODERMA_RISK');
      if (Number(an.densaP) > 60 && Number(an.airP) < 10) reasonCodes.push('AERATION_REVIEW');
      c.reasonCodes = [...new Set(reasonCodes)];
      c.agronomicInsights = c.reasonCodes.map(code => ({
        code,
        message: ({
          AERATION_SUPPORT: 'Aporte estructural añadido; verificar porosidad y distribución de humedad antes de inocular.',
          CN_NUTRITION_ADJUSTMENT: 'Ajuste nutricional propuesto para acercar C:N; no exceder el límite de suplementación de la especie.',
          CARBON_BASE_REBALANCE: 'Base de carbono rebalanceada para conservar masa y diversificar la matriz.',
          CN_CLOSER_TO_TARGET: 'La C:N calculada queda más cerca del objetivo de la especie.',
          TRICHODERMA_RISK: 'Riesgo modelado de Trichoderma: revisar carga nitrogenada, higiene y tratamiento antes de producir.',
          AERATION_REVIEW: 'Matriz densa con poco aireador: revisar compactación y porosidad del bloque.',
        })[code],
        evidenceTier: 'tier_3',
      }));
    };
    all.forEach(attachDiff);
    attachDiff(baseline);

    const coformPool = structuralCandidates.filter(c => c.evaluation?.allowed);
    // Recomendados: nunca un Escenario 'critical' (antes 10 de 45 lo eran).
    const poolToRecommend = ((isPartial && coformPool.length >= 3)
      ? coformPool.sort(candidateSort)
      : pareto).filter(isRecommendable);

    const RECOMMENDED_LIMIT = 5;
    const recommended = selectRecommended(poolToRecommend, {
      groupKeyFor: structKeyFor,
      limit: RECOMMENDED_LIMIT,
      isPartial,
      roleById: roleByIdForRanking,
    });

    return {
      baseline,
      searchMode,
      isPartial,
      partialTotal: round1(rawTotal),
      noStock: false,
      explored: all.length - 1,
      evaluations: evaluationCount,
      structural: {
        generated: structuralSeedsGenerated,
        evaluated: structuralCandidates.length,
        capped: structuralSeedsCapped,
        seedCap: structuralSeedCap,
        refinedRoots: searchMode === 'hybrid'
          ? selectStructuralRoots(structuralCandidates, structuralRootLimit).map(c => c.id)
          : [],
        rootLimit: structuralRootLimit,
      },
      ranked,
      pareto,
      recommended,
      ...(includePool ? { pool: baseline.evaluation?.allowed ? [baseline, ...allowed] : allowed.slice() } : {}),
      best: pareto.find(isRecommendable) || ranked.find(isRecommendable) || pareto[0] || ranked[0] || baseline,
      lockedIds: [...locked],
      profile: {
        profileKey: profile.profileKey,
        maxSupp: profile.maxSupp,
        maxCafe: profile.maxCafe,
        forceLowRisk: profile.forceLowRisk,
        spawnOverride: profile.spawnOverride,
      },
      diagnostics: {
        stockCount: stock.size,
        useStock,
        maxCost,
        stockMapKeys: Object.keys(stockMap || {}).length,
        allowedCount: allowed.length,
        rejectionReasons: [...rejectionCounts].map(([code, count]) => ({ code, count }))
          .sort((a, b) => b.count - a.count || a.code.localeCompare(b.code)),
        baselineFailures: baseline.evaluation.constraintFailures || [],
      },
    };
  };

  const api = {
    SCENARIO_PROFILES,
    SEED_CARBONATE_PCT,
    normalizeRecipe,
    canonicalRecipeKey,
    recipeDistance,
    noveltyScore,
    precioPonderado,
    allocateFifo,
    calculateFifoRecipeCost,
    realCostFor,
    resolveProfile,
    generateStructuralSeeds,
    generateCoformulationSeeds,
    cheapSeedRank,
    dominantBaseId,
    dominantSuppId,
    applyMutation,
    makeMutations,
    dimensionVector,
    objectiveVector,
    dominates,
    paretoFront,
    weightedUtility,
    evaluateScenario,
    selectStructuralRoots,
    selectRecommended,
    dominantBaseKey,
    searchScenarios,
    classifyEvidence,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof globalThis !== 'undefined') globalThis.SetasPeritoScenarios = api;
})();
