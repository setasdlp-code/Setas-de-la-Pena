'use strict';
// ── perito-advisor.js — correcciones cuantificadas y sustitutos ──────────
//
// diagnose() (substrate-diagnosis.js) dice QUÉ está fuera de rango y da una
// instrucción genérica ("Agregar base carbono"). Este módulo responde a la
// pregunta siguiente del operario: CUÁNTO mover y DE QUÉ insumo, con los
// insumos que hay, y qué pasa si falta uno.
//
// Cada propuesta se verifica volviendo a correr analyze() sobre la receta
// modificada: no se afirma que una corrección resuelve un problema sin que el
// mismo modelo lo confirme. Las cifras (C:N, N, pH, EB, costo) son las del
// modelo heurístico de analyze(); no son medición de campo.
//
// Límites (ADR-0004): no puntúa Escenarios, no toca scoring.js ni
// perito-scenarios.js, no cambia ranking ni selección. Ordena correcciones
// para una receta que el operario ya eligió; nada más.
//
// Módulo puro, mismo patrón UMD que generator-presentation.js.
(function () {
  const round1 = (v) => Math.round(v * 10) / 10;
  const round2 = (v) => Math.round(v * 100) / 100;

  const MODEL_NOTE = 'Estimación del modelo heurístico (analyze), sin validación de campo. Costo: insumos de catálogo por kg seco, sin semilla, energía ni mano de obra. No cambia el orden de los Escenarios.';
  const SEVERITY_WEIGHT = { error: 3, warning: 1 };
  const DELTAS = [0.5, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15];
  // Tope de % por rol para una corrección: un aditivo mineral se dosifica en
  // pocos puntos (diagnose() pide 2–4 %); no se "corrige" el C:N con 15 % de
  // carbonato. Rol ausente del mapa: sin tope propio.
  const ROLE_MAX_PCT = { aditivo_ph: 5, aditivo_estructura: 5, aditivo_micronutriente: 3, aditivo_arrancador: 5 };
  // Dosis documentadas en knowledge_base/02_substrates/supplementation.md;
  // prevalecen sobre el tope de rol. Igual a KB_ADDITIVE_MAX_PCT del generador
  // (simulador-app.jsx, hybridIngredientCaps); test de paridad.
  const KB_ADDITIVE_MAX_PCT = { carbonato_calcio: 1, yeso: 2 };
  const MIN_MINERAL_PCT = 0.6;
  // Penalización por punto porcentual movido: entre dos correcciones que dejan
  // la receta igual de bien, gana la que menos altera lo que el operario armó.
  const MOVE_COST_PER_PP = 0.03;

  const fmt1 = (v) => (Number.isFinite(v) ? round1(v).toLocaleString('es-CO') : '—');
  const fmtPct = (v) => `${fmt1(v)} %`;

  // ── Problemas detectables, mismos umbrales que diagnose() ──
  // magnitude: distancia relativa fuera de rango, para preferir la corrección
  // que más se acerca aunque todavía no entre.
  const detectIssues = (an) => {
    if (!an) return [];
    const out = [];
    const push = (code, severity, magnitude, label) => out.push({ code, severity, magnitude: Math.max(0, magnitude), label });
    const sp = an.sp;
    if (an.tot < 95) push('total_low', 'error', (95 - an.tot) / 5, `Total ${fmtPct(an.tot)}: faltan ${fmt1(100 - an.tot)} puntos`);
    else if (an.tot > 105) push('total_high', 'error', (an.tot - 105) / 5, `Total ${fmtPct(an.tot)}: sobran ${fmt1(an.tot - 100)} puntos`);
    if (sp) {
      const cn = sp.cn_optimal || {};
      if (Number.isFinite(cn.min) && an.cn < cn.min) push('cn_low', 'warning', (cn.min - an.cn) / Math.max(1, cn.min), `C:N ${fmt1(an.cn)} bajo el rango ${cn.min}–${cn.max}`);
      else if (Number.isFinite(cn.max) && an.cn > cn.max) push('cn_high', 'warning', (an.cn - cn.max) / Math.max(1, cn.max), `C:N ${fmt1(an.cn)} sobre el rango ${cn.min}–${cn.max}`);
      const n = sp.n_optimal || {};
      if (an.trichoderma) push('trichoderma', 'error', (an.avgN - (n.max || an.avgN)) / Math.max(0.1, n.max || 1), `N ${fmt1(an.avgN)} % en zona de riesgo alto de contaminación sin autoclave`);
      else if (Number.isFinite(n.min) && an.avgN < n.min) push('n_low', 'warning', (n.min - an.avgN) / Math.max(0.1, n.min), `N ${round2(an.avgN)} % bajo el rango ${n.min}–${n.max} %`);
      else if (Number.isFinite(n.max) && an.avgN > n.max) push('n_high', 'warning', (an.avgN - n.max) / Math.max(0.1, n.max), `N ${round2(an.avgN)} % sobre el rango ${n.min}–${n.max} %`);
      const suppEff = Number.isFinite(an.suppEffectiveP) ? an.suppEffectiveP : an.suppP;
      // Umbral de autoclave (no el tope de ingredientes): sin autoclave_threshold coinciden.
      const autoclaveAt = Number.isFinite(sp.autoclave_threshold) ? sp.autoclave_threshold : sp.supplementation_max;
      if (Number.isFinite(autoclaveAt) && suppEff > autoclaveAt) push('supp_over', 'error', (suppEff - autoclaveAt) / Math.max(1, autoclaveAt), `Suplementación efectiva ${fmtPct(suppEff)} sobre ${Number.isFinite(sp.autoclave_threshold) ? 'el umbral de autoclave' : 'el tope'} ${autoclaveAt} % (exige autoclave)`);
      const ph = sp.ph_optimal;
      const phEst = an.phSource === 'estimated'; // sin pH medido de la mezcla: aviso, no error
      if (ph && an.avgPh < ph.min) push('ph_low', phEst ? 'warning' : 'error', ph.min - an.avgPh, `pH ${phEst ? 'estimado (sin medir)' : 'medido'} ${fmt1(an.avgPh)} bajo ${ph.min}`);
      else if (ph && an.avgPh > ph.max) push('ph_high', 'warning', an.avgPh - ph.max, `pH ${phEst ? 'estimado (sin medir)' : 'medido'} ${fmt1(an.avgPh)} sobre ${ph.max}`);
    }
    if (an.baseP < 50) push('base_low', 'warning', (50 - an.baseP) / 50, `Base de carbono ${fmtPct(an.baseP)}, mínimo 50 %`);
    if (an.addP < MIN_MINERAL_PCT) push('no_minerals', 'warning', (MIN_MINERAL_PCT - an.addP) / MIN_MINERAL_PCT, `Minerales ${fmtPct(an.addP)}: dosis de referencia 0,6 % (carbonato 0,5–1 % o yeso 1–2 %)`);
    if (an.cafeP > 30) push('cafe_over', 'error', (an.cafeP - 30) / 30, `Borra de café ${fmtPct(an.cafeP)}, máximo 30 %`);
    if (an.eucPct > 20 && an.sp?.name !== 'Shiitake') push('euc_over', 'warning', (an.eucPct - 20) / 20, `Aserrín de eucalipto ${fmtPct(an.eucPct)}, máximo 20 %`);
    if (an.pescPct > 3) push('pesc_over', 'error', (an.pescPct - 3) / 3, `Harina de pescado ${fmtPct(an.pescPct)}, máximo 3 %`);
    // Shiitake con solo madera como material denso: analyze() no castiga la aireación (H-A).
    if (an.woodOnlyDense) { /* sin aviso de aireación */ }
    else if (an.densaP > 60 && an.airP < 10) push('anaerobic', 'error', (10 - an.airP) / 10, `Riesgo de anaerobiosis: ${fmtPct(an.densaP)} denso con ${fmtPct(an.airP)} aireador`);
    else if (an.densaP > 40 && an.airP < 8) push('dense', 'warning', (8 - an.airP) / 8, `Estructura densa: ${fmtPct(an.densaP)} fino con ${fmtPct(an.airP)} aireador`);
    if ((an.incompat || []).length) push('incompat', 'warning', an.incompat.length, `No ideales para la especie: ${an.incompat.join(', ')}`);
    return out;
  };

  const penaltyOf = (issues) => issues.reduce((s, i) => s + (SEVERITY_WEIGHT[i.severity] || 1) * (1 + Math.min(3, i.magnitude)), 0);

  const snapshot = (an) => ({
    cn: round1(an.cn), avgN: round2(an.avgN), avgPh: round1(an.avgPh),
    eb: round1(an.eb), ebLow: an.ebLow, ebHigh: an.ebHigh, cost: Math.round(an.cost),
  });

  const cleanRecipe = (recipe) => (recipe || [])
    .map((r) => ({ id: r.id, p: Math.max(0, Number(r.p) || 0) }))
    .filter((r) => r.id && r.p > 0);

  const setPct = (recipe, id, p) => {
    const next = recipe.map((r) => ({ ...r }));
    const row = next.find((r) => r.id === id);
    if (row) row.p = p; else next.push({ id, p });
    return next.filter((r) => r.p > 0.0001).map((r) => ({ ...r, p: round2(r.p) }));
  };

  // Insumo que absorbe el cambio para que el total siga en 100: la base de
  // carbono más grande distinta del insumo movido; si no hay, el mayor insumo.
  // allowed (Set|null): si el donante tendría que SUBIR (delta < 0), solo puede
  // ser un insumo permitido; bajar un insumo sin existencias siempre se puede.
  const pickDonor = (recipe, movedId, roleOf, allowed = null, donorRises = false) => {
    const others = recipe.filter((r) => r.id !== movedId && (!allowed || !donorRises || allowed.has(r.id)));
    const bases = others.filter((r) => roleOf(r.id) === 'base_carbono');
    const pool = bases.length ? bases : others;
    return pool.slice().sort((a, b) => b.p - a.p || String(a.id).localeCompare(String(b.id)))[0] || null;
  };

  const candidateIds = ({ recipe, sKey, ings, allowedIds }) => {
    const inRecipe = new Set(recipe.map((r) => r.id));
    const allowed = allowedIds ? new Set(allowedIds) : null;
    return ings
      .filter((g) => inRecipe.has(g.id) || (
        (!allowed || allowed.has(g.id))
        && (!sKey || (g.cs || []).includes(sKey) || !(g.cn > 0))
      ))
      .map((g) => g.id);
  };

  const describeMove = (m, nameOf) => {
    const verb = m.from === 0 ? 'Agregar' : m.to === 0 ? 'Retirar' : m.to > m.from ? 'Subir' : 'Bajar';
    const main = m.from === 0
      ? `${verb} ${nameOf(m.id)} ${fmtPct(m.to)}`
      : m.to === 0 ? `${verb} ${nameOf(m.id)} (${fmtPct(m.from)})`
        : `${verb} ${nameOf(m.id)} de ${fmtPct(m.from)} a ${fmtPct(m.to)}`;
    const donor = m.donor ? `; ${nameOf(m.donor.id)} pasa de ${fmtPct(m.donor.from)} a ${fmtPct(m.donor.to)}` : '';
    return `${main}${donor}.`;
  };

  // Una corrección = mover un insumo y compensar con el donante.
  const enumerateMoves = (recipe, ids, roleOf, allowed = null) => {
    const moves = [];
    const total = recipe.reduce((s, r) => s + r.p, 0);
    const offBalance = Math.abs(total - 100) > 0.5;
    ids.forEach((id) => {
      const cur = recipe.find((r) => r.id === id)?.p || 0;
      const targets = new Set();
      DELTAS.forEach((d) => { targets.add(cur + d); if (cur - d >= 0) targets.add(cur - d); });
      if (cur > 0) targets.add(0);
      const cap = Number.isFinite(KB_ADDITIVE_MAX_PCT[id]) ? KB_ADDITIVE_MAX_PCT[id] : ROLE_MAX_PCT[roleOf(id)];
      targets.forEach((to) => {
        const delta = to - cur;
        if (!delta) return;
        if (Number.isFinite(cap) && delta > 0 && to > cap) return;
        // Insumo sin existencias: solo puede bajar o retirarse.
        if (allowed && !allowed.has(id) && delta > 0) return;
        const donor = pickDonor(recipe, id, roleOf, allowed, delta < 0);
        // Sin donante válido en una receta de varios insumos: el movimiento
        // desbalancearía el total, así que no se propone.
        if (!offBalance && !donor && recipe.length > 1) return;
        if (offBalance || !donor) {
          // Sin donante o con el total ya desbalanceado: mover solo el insumo.
          moves.push({ id, from: round2(cur), to: round2(to), donor: null, next: setPct(recipe, id, to) });
          return;
        }
        const donorTo = donor.p - delta;
        if (donorTo < 0) return;
        moves.push({
          id, from: round2(cur), to: round2(to),
          donor: { id: donor.id, from: round2(donor.p), to: round2(donorTo) },
          next: setPct(setPct(recipe, id, to), donor.id, donorTo),
        });
      });
    });
    return moves;
  };

  const resolveDeps = ({ ings, spp, analyze }) => {
    let catalog = null;
    if ((!ings || !spp) && typeof require !== 'undefined') catalog = require('./substrate-catalog.js');
    let an = analyze;
    if (!an) {
      const mod = (typeof globalThis !== 'undefined' && globalThis.SetasSubstrateAnalysis)
        || (typeof require !== 'undefined' ? require('./substrate-analysis.js') : null);
      an = mod.analyze;
    }
    const I = ings || catalog?.INGS || [];
    const S = spp || catalog?.SPP || {};
    return { ings: I, spp: S, raw: an, analyze: (rec, sKey) => an(rec, sKey, I, S) };
  };

  const compareCandidates = (a, b) => a.penalty - b.penalty
    || Math.abs(a.move.to - a.move.from) - Math.abs(b.move.to - b.move.from)
    || b.an.eb - a.an.eb
    || a.an.cost - b.an.cost
    || String(a.move.id).localeCompare(String(b.move.id));

  /**
   * planCorrections — plan de hasta maxSteps movimientos, cada uno verificado
   * con analyze(). Codicioso: en cada paso elige el movimiento que más reduce
   * la penalización de problemas sin introducir un problema crítico nuevo; a
   * igualdad, el de menor cambio en puntos porcentuales.
   */
  const planCorrections = ({ recipe, sKey, ings, spp, analyze, allowedIds = null, maxSteps = 4 } = {}) => {
    const deps = resolveDeps({ ings, spp, analyze });
    const byId = new Map(deps.ings.map((g) => [g.id, g]));
    const roleOf = (id) => byId.get(id)?.role;
    const nameOf = (id) => byId.get(id)?.name || id;
    let current = cleanRecipe(recipe);
    const start = current.length ? deps.analyze(current, sKey) : null;
    if (!start) return { status: 'empty', steps: [], issuesBefore: [], issuesAfter: [], recipe: current, note: MODEL_NOTE };
    const issuesBefore = detectIssues(start);
    let an = start;
    let issues = issuesBefore;
    const steps = [];
    for (let step = 0; step < maxSteps && issues.length; step += 1) {
      const pen = penaltyOf(issues);
      const errorCodes = new Set(issues.filter((i) => i.severity === 'error').map((i) => i.code));
      const ids = candidateIds({ recipe: current, sKey, ings: deps.ings, allowedIds });
      let best = null;
      enumerateMoves(current, ids, roleOf, allowedIds ? new Set(allowedIds) : null).forEach((move) => {
        const nextAn = deps.analyze(move.next, sKey);
        if (!nextAn) return;
        const nextIssues = detectIssues(nextAn);
        const newErrors = nextIssues.filter((i) => i.severity === 'error' && !errorCodes.has(i.code));
        if (newErrors.length) return;
        const issuePenalty = penaltyOf(nextIssues);
        if (issuePenalty >= pen - 1e-9) return;
        const penalty = issuePenalty + MOVE_COST_PER_PP * Math.abs(move.to - move.from);
        const cand = { move, an: nextAn, issues: nextIssues, penalty };
        if (!best || compareCandidates(cand, best) < 0) best = cand;
      });
      if (!best) break;
      const beforeCodes = new Set(issues.map((i) => i.code));
      const afterCodes = new Set(best.issues.map((i) => i.code));
      steps.push({
        id: best.move.id,
        name: nameOf(best.move.id),
        from: best.move.from,
        to: best.move.to,
        donor: best.move.donor ? { ...best.move.donor, name: nameOf(best.move.donor.id) } : null,
        text: describeMove(best.move, nameOf),
        resolves: [...beforeCodes].filter((c) => !afterCodes.has(c)),
        introduces: [...afterCodes].filter((c) => !beforeCodes.has(c)),
        before: snapshot(an),
        after: snapshot(best.an),
      });
      current = best.move.next;
      an = best.an;
      issues = best.issues;
    }
    const resolvedAll = issues.length === 0;
    return {
      status: !issuesBefore.length ? 'ok' : !steps.length ? 'no_fix' : resolvedAll ? 'resolved' : 'partial',
      issuesBefore,
      issuesAfter: issues,
      steps,
      recipe: current,
      before: snapshot(start),
      after: snapshot(an),
      ebDelta: round1(an.eb - start.eb),
      costDelta: Math.round(an.cost - start.cost),
      note: MODEL_NOTE,
    };
  };

  /**
   * suggestSubstitutes — si falta `removeId`, qué insumo puede ocupar su lugar.
   * Prueba cada insumo compatible del mismo rol (o cualquier rol si el mismo
   * rol no da opciones) en el mismo %, y luego una corrección de un paso.
   */
  const suggestSubstitutes = ({ recipe, sKey, removeId, ings, spp, analyze, allowedIds = null, limit = 5, fixSteps = 1 } = {}) => {
    const deps = resolveDeps({ ings, spp, analyze });
    const byId = new Map(deps.ings.map((g) => [g.id, g]));
    const base = cleanRecipe(recipe);
    const row = base.find((r) => r.id === removeId);
    if (!row) return { status: 'not_in_recipe', options: [], note: MODEL_NOTE };
    const role = byId.get(removeId)?.role;
    const ref = deps.analyze(base, sKey);
    const allowed = allowedIds ? new Set(allowedIds) : null;
    const pool = deps.ings.filter((g) => g.id !== removeId
      && (!allowed || allowed.has(g.id))
      && (!sKey || (g.cs || []).includes(sKey) || !(g.cn > 0)));
    const sameRole = pool.filter((g) => g.role === role);
    const tryPool = sameRole.length ? sameRole : pool;
    const restAllowed = allowedIds ? [...allowedIds].filter((id) => id !== removeId) : null;
    const options = tryPool.map((g) => {
      const swapped = cleanRecipe(base.filter((r) => r.id !== removeId)
        .concat([{ id: g.id, p: row.p }])
        .reduce((acc, r) => {
          const hit = acc.find((x) => x.id === r.id);
          if (hit) hit.p += r.p; else acc.push({ ...r });
          return acc;
        }, []));
      const plan = planCorrections({ recipe: swapped, sKey, ings: deps.ings, spp: deps.spp, analyze, allowedIds: restAllowed, maxSteps: fixSteps });
      const finalAn = deps.analyze(plan.recipe, sKey);
      if (!finalAn) return null;
      const issues = detectIssues(finalAn);
      return {
        id: g.id,
        name: g.name,
        recipe: plan.recipe,
        adjustments: plan.steps,
        issues,
        penalty: penaltyOf(issues),
        metrics: snapshot(finalAn),
        ebDelta: ref ? round1(finalAn.eb - ref.eb) : null,
        costDelta: ref ? Math.round(finalAn.cost - ref.cost) : null,
      };
    }).filter(Boolean)
      .filter((o) => !o.issues.some((i) => i.severity === 'error'))
      .sort((a, b) => a.penalty - b.penalty
        || a.adjustments.length - b.adjustments.length
        || b.metrics.eb - a.metrics.eb
        || a.metrics.cost - b.metrics.cost
        || a.id.localeCompare(b.id))
      .slice(0, limit);
    return { status: options.length ? 'ok' : 'none', removed: { id: removeId, name: byId.get(removeId)?.name || removeId, p: row.p }, sameRole: sameRole.length > 0, options, note: MODEL_NOTE };
  };

  /**
   * suggestPurchases — con solo insumos de Bodega, qué insumo que NO hay en
   * existencias conviene comprar porque cambia la receta de forma significativa.
   * Para cada candidato compatible corre planCorrections con Bodega + ese insumo
   * y lo compara con el plan de solo Bodega. Significativo: resuelve al menos un
   * problema más, o sube el centro de EB ≥ minEbGain puntos sin quedar peor.
   * batchDryKg (opcional) traduce el % a kg a comprar para el lote. Solo
   * inclusiones: el insumo nuevo ≤ maxPurchasePct y no se retira ninguno existente.
   */
  const suggestPurchases = ({ recipe, sKey, ings, spp, analyze, stockIds = [], batchDryKg = null, limit = 3, minEbGain = 3, maxSteps = 4, maxPurchasePct = 30 } = {}) => {
    const deps = resolveDeps({ ings, spp, analyze });
    const base = cleanRecipe(recipe);
    if (!base.length) return { status: 'empty', options: [], note: MODEL_NOTE };
    const stock = new Set(stockIds || []);
    const ref = planCorrections({ recipe: base, sKey, ings: deps.ings, spp: deps.spp, analyze, allowedIds: [...stock], maxSteps });
    const refPen = penaltyOf(ref.issuesAfter);
    const refAn = deps.analyze(ref.recipe, sKey);
    const inRecipe = new Set(base.map((r) => r.id));
    const kg = Number(batchDryKg) > 0 ? Number(batchDryKg) : null;
    const options = deps.ings
      .filter((g) => !stock.has(g.id) && !inRecipe.has(g.id) && (!sKey || (g.cs || []).includes(sKey)))
      .map((g) => {
        const plan = planCorrections({ recipe: base, sKey, ings: deps.ings, spp: deps.spp, analyze, allowedIds: [...stock, g.id], maxSteps });
        const row = plan.recipe.find((r) => r.id === g.id);
        if (!row || !plan.after) return null;
        // Inclusión, no reemplazo: el insumo comprado no pasa de maxPurchasePct y
        // la receta conserva todo lo que el operario ya tenía.
        if (row.p > maxPurchasePct) return null;
        if (base.some((b) => !plan.recipe.some((x) => x.id === b.id))) return null;
        const pen = penaltyOf(plan.issuesAfter);
        const ebGain = round1(plan.after.eb - (refAn ? refAn.eb : plan.before.eb));
        const resolvedMore = ref.issuesAfter.filter((i) => !plan.issuesAfter.some((x) => x.code === i.code)).map((i) => i.label);
        const significant = resolvedMore.length > 0 || (ebGain >= minEbGain && pen <= refPen + 1e-9);
        if (!significant) return null;
        return {
          id: g.id, name: g.name, pct: row.p, kg: kg ? round2(row.p * kg / 100) : null,
          recipe: plan.recipe, steps: plan.steps, resolves: resolvedMore,
          pending: plan.issuesAfter.map((i) => i.label), penalty: pen, ebGain,
          costDelta: refAn ? Math.round(plan.after.cost - refAn.cost) : null, metrics: plan.after,
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.penalty - b.penalty || b.ebGain - a.ebGain || (a.costDelta ?? 0) - (b.costDelta ?? 0) || a.id.localeCompare(b.id))
      .slice(0, limit);
    // Compra combinada: si a una opción le quedan problemas, se prueba un segundo
    // insumo fuera de Bodega y se ofrece el par solo si resuelve algo más.
    const candidatesFor = (firstId) => deps.ings.filter((g) => g.id !== firstId && !stock.has(g.id) && !inRecipe.has(g.id) && (!sKey || (g.cs || []).includes(sKey) || !(g.cn > 0)));
    options.forEach((o) => {
      if (!o.pending.length) return;
      let bestPair = null;
      candidatesFor(o.id).forEach((g2) => {
        const plan = planCorrections({ recipe: base, sKey, ings: deps.ings, spp: deps.spp, analyze, allowedIds: [...stock, o.id, g2.id], maxSteps: maxSteps + 1 });
        const r1 = plan.recipe.find((x) => x.id === o.id), r2 = plan.recipe.find((x) => x.id === g2.id);
        if (!r1 || !r2 || r1.p > maxPurchasePct || r2.p > maxPurchasePct || !plan.after) return;
        if (base.some((b) => !plan.recipe.some((x) => x.id === b.id))) return;
        if (plan.issuesAfter.length >= o.pending.length) return;
        const cand = { second: { id: g2.id, name: g2.name, pct: r2.p, kg: kg ? round2(r2.p * kg / 100) : null }, firstPct: r1.p, firstKg: kg ? round2(r1.p * kg / 100) : null,
          recipe: plan.recipe, steps: plan.steps, pending: plan.issuesAfter.map((i) => i.label), penalty: penaltyOf(plan.issuesAfter),
          ebGain: round1(plan.after.eb - (refAn ? refAn.eb : plan.before.eb)), costDelta: refAn ? Math.round(plan.after.cost - refAn.cost) : null };
        if (!bestPair || cand.penalty < bestPair.penalty || (cand.penalty === bestPair.penalty && cand.ebGain > bestPair.ebGain)) bestPair = cand;
      });
      if (bestPair) o.pair = bestPair;
    });
    return { status: options.length ? 'ok' : 'none', stockOnly: { recipe: ref.recipe, issues: ref.issuesAfter.map((i) => i.label), eb: refAn ? round1(refAn.eb) : null }, options, note: MODEL_NOTE };
  };

  // ── Robustez de la receta ────────────────────────────────────────────────
  // Pregunta: si los datos de entrada varían dentro de su incertidumbre real,
  // ¿cuánto cambian la EB estimada y los problemas detectados? Monte Carlo con
  // PRNG determinista sobre analyze(). No puntúa ni reordena nada (ADR-0004).
  //
  // Supuestos de incertidumbre (declarados, no medidos en la finca):
  //  - Pesaje: cada insumo ±5 % relativo (mínimo ±0,2 pp absolutos, para que
  //    un aditivo de 0,6 % no tenga un error de pesaje irreal), distribución
  //    uniforme; luego se renormaliza al total original de la receta.
  //  - C y N (%): uniforme dentro de ±tol según la procedencia del insumo,
  //    C y N independientes; el C:N del insumo se recalcula como C/N.
  //      'estimada'  ±30 %: compositionStatus 'estimated', claim de cn/n/c con
  //                  method 'estimated', o etiquetas/notas "Estimado",
  //                  "Valor sin diferenciar", "Experimental", "por confirmar".
  //      'medida'    ±10 %: claim de cn/n/c con method measured/reported/
  //                  literature/derived en ingredient-provenance, sin marca
  //                  de estimado.
  //      'catalogo'  ±20 %: sin provenance (valor de catálogo sin trazar). No
  //                  se presenta como medido: va entre las dos clases.
  //    Aditivos sin carbono (cn ≤ 0) no se perturban en C/N.
  //  - Humedad objetivo ±3 pp: analyze() solo la devuelve como moistureTarget y
  //    no la usa en EB ni en los problemas, así que perturbarla no cambiaría
  //    nada; no se simula (declarado en el resultado).
  const ROBUST_TOL = { medida: 0.10, catalogo: 0.20, estimada: 0.30 };
  const ROBUST_WEIGH_REL = 0.05;
  const ROBUST_WEIGH_MIN_PP = 0.2;
  // Veredicto. dispersion = (P90−P10)/P50 de EB (la banda propia de analyze() ronda 0,36 con CV 18 %); pError = % de muestras con
  // algún problema 'error'; pAny = % con cualquier problema. Umbrales de
  // criterio de ingeniería, sin calibrar con lotes reales.
  const ROBUST_THRESHOLDS = {
    fragil: { pError: 0.25, dispersion: 0.6 },
    sensible: { pError: 0.05, pAny: 0.25, dispersion: 0.35 },
  };
  const ROBUST_DEFAULT_SAMPLES = 200;
  const ROBUST_ONE_AT_A_TIME_SAMPLES = 30;
  const ROBUST_NOTE = 'Estimación heurística sin validar en campo: las tolerancias de pesaje y de composición son supuestos declarados, no mediciones de la finca, y los umbrales del veredicto son criterio de ingeniería. No cambia el orden de los Escenarios.';

  const mulberry32 = (seed) => {
    let a = (Number(seed) || 0) >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const percentile = (sorted, q) => {
    if (!sorted.length) return null;
    const pos = (sorted.length - 1) * q;
    const lo = Math.floor(pos), hi = Math.ceil(pos);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
  };

  // Procedencia de composición de un insumo: 'estimada' | 'catalogo' | 'medida'.
  const compositionProvenance = (g) => {
    if (!g) return 'catalogo';
    // Se miran TODOS los claims que tocan cn/n/c, no el primero: desde el 2026-12-22 hay
    // insumos con el %N derivado de una ficha publicada y el C:N todavía estimado, porque
    // depende de un %C sin fuente (kikuyo, cáscara de cacao, paja de soya). Con el `find`
    // anterior el resultado dependía del orden en que estuvieran escritos. Basta un claim
    // estimado para que la composición entera cuente como estimada.
    const claims = (g.provenance?.claims || []).filter((c) => (c.fields || []).some((f) => f === 'cn' || f === 'n' || f === 'c'));
    const flagged = /estimad|sin diferenciar|experimental|por confirmar|sin fuente|sin valor único/i;
    if (g.compositionStatus === 'estimated' || claims.some((c) => c.method === 'estimated')
      || (g.tags || []).some((t) => flagged.test(t))) return 'estimada';
    if (claims.some((c) => ['measured', 'reported', 'literature', 'derived'].includes(c.method))) return 'medida';
    return 'catalogo';
  };

  /**
   * assessRobustness — perturba pesaje y composición de cada insumo con un PRNG
   * determinista (seed) y corre analyze() en cada muestra.
   * Devuelve percentiles de EB, frecuencia de cada problema, % con problema
   * crítico, veredicto 'robusta' | 'sensible' | 'frágil' y el insumo cuya
   * incertidumbre más pesa (uno a la vez, mismo seed).
   */
  const assessRobustness = ({ recipe, sKey, ings, spp, analyze, samples = ROBUST_DEFAULT_SAMPLES, seed = 1, weighRel = ROBUST_WEIGH_REL, tol = ROBUST_TOL } = {}) => {
    const deps = resolveDeps({ ings, spp, analyze });
    const base = cleanRecipe(recipe);
    const n = Math.max(1, Math.floor(Number(samples)) || ROBUST_DEFAULT_SAMPLES);
    const assumptions = { weighRel, weighMinPp: ROBUST_WEIGH_MIN_PP, tol, moisture: 'no simulada: analyze() no la usa en EB ni en problemas' };
    const baseAn = base.length ? deps.analyze(base, sKey) : null;
    if (!baseAn) return { status: 'empty', samples: 0, seed, assumptions, note: ROBUST_NOTE };
    const byId = new Map(deps.ings.map((g) => [g.id, g]));
    const total = base.reduce((s, r) => s + r.p, 0);
    const provOf = (id) => compositionProvenance(byId.get(id));

    // Una corrida: perturba solo los insumos de `only` (null = todos).
    const run = (count, rnd, only) => {
      const ebs = [];
      const issueCount = new Map();
      let anyError = 0, anyIssue = 0;
      for (let k = 0; k < count; k += 1) {
        const over = new Map();
        let rec = base.map((r) => {
          const on = !only || r.id === only;
          const w = on ? Math.max(weighRel * r.p, ROBUST_WEIGH_MIN_PP) : 0;
          const g = byId.get(r.id);
          if (on && g && g.cn > 0 && g.c > 0 && g.n > 0) {
            const t = tol[provOf(r.id)] ?? tol.catalogo;
            const c = g.c * (1 + (rnd() * 2 - 1) * t);
            const nn = g.n * (1 + (rnd() * 2 - 1) * t);
            over.set(r.id, { ...g, c, n: nn, cn: c / nn });
          }
          return { id: r.id, p: Math.max(0.01, r.p + (on ? (rnd() * 2 - 1) * w : 0)) };
        });
        const sum = rec.reduce((s, r) => s + r.p, 0);
        rec = rec.map((r) => ({ id: r.id, p: r.p * total / sum }));
        const list = over.size ? deps.ings.map((g) => over.get(g.id) || g) : deps.ings;
        const an = deps.raw(rec, sKey, list, deps.spp);
        if (!an) continue;
        ebs.push(an.eb);
        const found = detectIssues(an);
        if (found.length) anyIssue += 1;
        if (found.some((i) => i.severity === 'error')) anyError += 1;
        found.forEach((i) => issueCount.set(i.code, { ...(issueCount.get(i.code) || { code: i.code, severity: i.severity, label: i.label, count: 0 }), count: (issueCount.get(i.code)?.count || 0) + 1 }));
      }
      return { ebs: ebs.sort((a, b) => a - b), issueCount, anyError, anyIssue, count: ebs.length };
    };
    const spread = (r) => (r.count ? percentile(r.ebs, 0.9) - percentile(r.ebs, 0.1) : 0);

    const all = run(n, mulberry32(seed), null);
    const p10 = percentile(all.ebs, 0.1), p50 = percentile(all.ebs, 0.5), p90 = percentile(all.ebs, 0.9);
    const pError = all.count ? all.anyError / all.count : 0;
    const pAny = all.count ? all.anyIssue / all.count : 0;
    const dispersion = p50 > 0 ? (p90 - p10) / p50 : 0;
    const T = ROBUST_THRESHOLDS;
    const verdict = (pError >= T.fragil.pError || dispersion >= T.fragil.dispersion) ? 'frágil'
      : (pError >= T.sensible.pError || pAny >= T.sensible.pAny || dispersion >= T.sensible.dispersion) ? 'sensible' : 'robusta';
    const problems = [...all.issueCount.values()]
      .map((i) => ({ code: i.code, severity: i.severity, label: i.label, pct: round1(100 * i.count / all.count) }))
      .sort((a, b) => b.pct - a.pct || a.code.localeCompare(b.code));

    // Uno a la vez: solo la incertidumbre de ese insumo, mismo seed.
    const oneN = Math.min(n, ROBUST_ONE_AT_A_TIME_SAMPLES);
    const influence = base.map((r) => {
      const one = run(oneN, mulberry32(seed + 7919), r.id);
      return { id: r.id, name: byId.get(r.id)?.name || r.id, provenance: provOf(r.id), ebSpread: round1(spread(one)), pError: one.count ? round2(one.anyError / one.count) : 0 };
    }).sort((a, b) => b.ebSpread - a.ebSpread || b.pError - a.pError || a.id.localeCompare(b.id));
    const top = influence[0] && influence[0].ebSpread > 0 ? influence[0] : null;

    return {
      status: 'ok', verdict, samples: all.count, seed,
      eb: { p10: round1(p10), p50: round1(p50), p90: round1(p90), base: round1(baseAn.eb) },
      dispersion: round2(dispersion), pError: round2(pError), pAny: round2(pAny),
      baselineIssues: detectIssues(baseAn).map((i) => i.code),
      problems, influence, mostInfluential: top,
      thresholds: ROBUST_THRESHOLDS, assumptions, note: ROBUST_NOTE,
    };
  };

  const api = { ROBUST_THRESHOLDS, ROBUST_TOL, assessRobustness, compositionProvenance, MODEL_NOTE, ROLE_MAX_PCT, KB_ADDITIVE_MAX_PCT, MIN_MINERAL_PCT, detectIssues, penaltyOf, planCorrections, suggestSubstitutes, suggestPurchases };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof globalThis !== 'undefined') globalThis.SetasPeritoAdvisor = api;
})();
