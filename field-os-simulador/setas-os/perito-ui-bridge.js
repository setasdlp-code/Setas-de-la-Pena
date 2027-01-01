'use strict';
// Presentation consumes one explicit React snapshot; no domain inputs are
// reconstructed from DOM text, generated source or asynchronous storage reads.
(function () {
  // Cambios entre dos evaluaciones, por ID de comprobación. Pendiente es todo lo
  // que no está `ready`. Algo por verificar que deja de listarse no se da por
  // resuelto; un bloqueo que desaparece, sí.
  const compareChecks = (previous, next) => {
    const unresolved = list => new Map((list?.checks || []).filter(c => c.status !== 'ready').map(c => [c.id, c]));
    const before = unresolved(previous), after = unresolved(next);
    const listed = new Set((next?.checks || []).map(c => c.id));
    return {
      resolved: [...before.values()].filter(c => !after.has(c.id) && (listed.has(c.id) || c.status === 'blocked')).map(c => c.label),
      added: [...after.values()].filter(c => !before.has(c.id)).map(c => c.label),
      remaining: after.size,
    };
  };
  const describeChanges = ({ resolved, added, remaining }) => {
    if (!resolved.length && !added.length) return '';
    return [
      resolved.length && `Resuelto: ${resolved.join(', ')}.`,
      added.length && `Nuevo: ${added.join(', ')}.`,
      remaining === 0 ? 'No queda nada por resolver.' : `${remaining === 1 ? 'Queda' : 'Quedan'} ${remaining} por resolver.`,
    ].filter(Boolean).join(' ');
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = { compareChecks, describeChanges };
  if (typeof window === 'undefined') return;
  if (globalThis.__setasPeritoUiBridgeLoaded) return;
  globalThis.__setasPeritoUiBridgeLoaded = true;
  const CONFIDENCE_ES = { low: 'BAJA', medium: 'MEDIA', high: 'ALTA' };
  const VIABILITY_ES = { approved: 'SIN BLOQUEO DEL MODELO', review: 'REVISAR', hold: 'REQUIERE CORRECCIÓN' };
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  let lastEvent = null;
  let pendingFrame = null;
  const historyCalibrationFor = input => {
    const sKey = input.species?.key;
    const calib = globalThis.SetasHistoricalCalibration;
    const engine = globalThis.SetasPeritoScenarios;
    if (!sKey || !calib?.weightedCalibration || !engine?.recipeDistance) return null;
    // Source stores: setas_v6, sdp_bit_lotes, sdp_bit_cosechas. Their current
    // React values are supplied together, so history belongs to this snapshot.
    const data = input.historicalEvidence || {};
    const trialRows = (data.trials || []).filter(r => r && r.sKey === sKey);
    const rows = [...(calib.bitacoraAsTrialRows ? calib.bitacoraAsTrialRows(sKey, data.lotes || [], data.harvests || [], {includeIncomplete:true}) : []), ...trialRows];
    return {calibration:calib.weightedCalibration(input.recipe, rows, engine.recipeDistance), eligibility:calib.assessHistory(rows)};
  };
  const softenLegacyText = root => {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      let t = node.nodeValue || '';
      t = t.replace(/Autoclave 121°C × 90 min obligatorio/gi, 'Riesgo inferido alto · esterilización a presión recomendada; validar ciclo según carga/formato');
      t = t.replace(/Esterilizar en autoclave 121°C × 90 min/gi, 'Usar esterilización a presión; validar el ciclo según carga y formato');
      t = t.replace(/COLAPSO TRICHODERMA:/gi, 'RIESGO INFERIDO ALTO DE CONTAMINACIÓN:');
      t = t.replace(/EB cae ~85%/gi, 'el rendimiento esperado puede caer de forma marcada');
      t = t.replace(/Sin autoclave: pérdida del lote completo en 5–10 días de colonización\.?/gi, 'Sin un tratamiento compatible, el riesgo inferido de pérdida del lote aumenta.');
      node.nodeValue = t;
    });
  };

  const replaceLegacyMetric = (root, label, value, badge) => {
    root.querySelectorAll('.mc').forEach(card => {
      const lbl = card.querySelector('.mlbl');
      if (!lbl || lbl.textContent.trim() !== label) return;
      const val = card.querySelector('.mval');
      const b = card.querySelector('.mbadge');
      if (val) val.textContent = value;
      if (b) { b.textContent = badge; b.className = 'mbadge bwarn'; }
    });
    root.querySelectorAll('*').forEach(el => {
      if (el.children.length || el.textContent.trim() !== label) return;
      const parent = el.parentElement;
      if (!parent) return;
      const children = [...parent.children];
      const idx = children.indexOf(el);
      const candidate = children[idx + 1];
      if (candidate && candidate.children.length === 0) candidate.textContent = value;
    });
  };

  // Región viva única en <body>: fuera del bloque repintado y de la vista React,
  // para que exista antes de escribir en ella y nunca se duplique.
  const liveRegion = () => {
    if (!document.body) return null;
    let region = document.getElementById('perito-model-live');
    if (!region) {
      region = document.createElement('div');
      region.id = 'perito-model-live';
      region.setAttribute('aria-live', 'polite');
      region.setAttribute('aria-atomic', 'true');
      region.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
      document.body.appendChild(region);
    }
    return region;
  };
  // Se compara contra lo último anunciado, cuando la escritura se detiene.
  const ANNOUNCE_DELAY_MS = 800;
  let announced = null;
  let announceTimer = null;
  const resetAnnouncements = next => {
    const region = liveRegion();
    if (!region) return;
    clearTimeout(announceTimer);
    announced = next;
    region.textContent = '';
  };
  const announce = (speciesKey, assessment) => {
    const next = { speciesKey, checks: assessment.checks };
    const region = liveRegion();
    if (!region) return;
    if (announced?.speciesKey !== speciesKey) { resetAnnouncements(next); return; }
    clearTimeout(announceTimer);
    announceTimer = null;
    const changes = compareChecks(announced, next);
    // Sin nada que decir la base avanza: un bloqueo que aparece sin anuncio
    // tiene que poder anunciarse resuelto después.
    if (!describeChanges(changes)) { announced = next; return; }
    region.textContent = '';
    announceTimer = setTimeout(() => { announceTimer = null; region.textContent = describeChanges(changes); announced = next; }, ANNOUNCE_DELAY_MS);
  };
  // El control enfocado dentro del bloque, por comprobación y acción.
  const focusedControl = box => {
    const el = document.activeElement;
    if (!box || !el || !box.contains(el)) return null;
    return {
      action: el.dataset.peritoAction,
      check: el.closest('[data-readiness-check]')?.dataset.readinessCheck || el.closest('[data-readiness-next]')?.dataset.readinessNext,
      next: Boolean(el.closest('[data-readiness-next]')),
      summaryOf: el.tagName === 'SUMMARY' ? el.parentElement.dataset.peritoDetail : null,
    };
  };
  const restoreFocus = (box, focus) => {
    if (!focus) return;
    let target = null;
    if (focus.summaryOf) target = box.querySelector(`details[data-perito-detail="${focus.summaryOf}"] > summary`);
    else if (focus.action) {
      const control = `[data-perito-action="${focus.action}"]`;
      const inNext = box.querySelector(`[data-readiness-next="${focus.check}"] ${control}`);
      const listed = box.querySelector(`details[open] [data-readiness-check="${focus.check}"] ${control}`);
      target = focus.next ? inNext || listed : listed || inNext;
    }
    target = target || box.querySelector('h3');
    target.focus({ preventScroll: true });
  };

  const renderModel = detail => {
    const root = document.getElementById('bl-perito');
    if (!root) return false;
    if (!detail?.an || !detail?.recipe?.length) {
      document.getElementById('perito-model-v2')?.remove();
      globalThis.__setasPeritoAssessment = null;
      resetAnnouncements(null);
      return true;
    }
    if (!globalThis.SetasScoring || !globalThis.SetasPeritoReadiness) return false;
    const historyReport = historyCalibrationFor(detail);
    const history = historyReport?.calibration || null;
    const sev = globalThis.SetasScoring.assessSeverity(detail.an);
    // Unknown quantities stay unavailable in the readiness assessment. Only
    // pass the quantitative context to scoring when all its inputs are known.
    const preflight = globalThis.SetasPeritoReadiness.assessReadiness(detail, null, history);
    const ctx = {
      recipe: detail.recipe, treatment: detail.treatment,
      // React owns the active forecast. History from other stores remains
      // context; it must not silently replace the Formulador prediction.
      historyCalibration: detail.forecast ? detail.forecast.history : history,
      ...(detail.forecast?.history ? {blendedEB:detail.forecast.value} : {}),
      criticals: sev.criticals, warnings: sev.warnings, severity: sev.severity,
      __bridgeRecompute: true,
      ...(preflight.stock ? {
        stockKgById: detail.inventory.stockKgById,
        ingredientMoistureById: detail.ingredientMoistureById,
        batchWetKg: detail.batch.wetKg,
        targetMoisturePct: detail.batch.targetMoisturePct,
      } : {}),
    };
    const model = globalThis.SetasScoring.scoreRecipe(detail.an, ctx);
    const assessment = globalThis.SetasPeritoReadiness.assessReadiness(detail, model, history);
    const eb = model.uncertainty?.eb || {};
    const forecastHistory = detail.forecast ? detail.forecast.history : history;
    const ph = model.uncertainty?.ph || {};
    const labels = {ready:'Verificado',blocked:'Corregir',unknown:'Por verificar'};
    const title = {ready:'Comprobaciones completas',blocked:'Hay bloqueos por resolver',verify:'Faltan verificaciones'}[assessment.status];
    let box = document.getElementById('perito-model-v2');
    if (!box) {
      box = document.createElement('section');
      box.id = 'perito-model-v2';
      root.insertBefore(box, root.firstChild);
    }
    box.dataset.recipeRevision = String(detail.inputRevision);
    box.dataset.readiness = assessment.status;
    box.style.cssText = 'margin:0 0 16px;padding:16px;border:1px solid var(--border-soft);border-radius:var(--r-sm);background:var(--paper-100);font-family:var(--font-body);font-size:16px;line-height:1.5;overflow-wrap:anywhere';
    const rowHtml = assessment.checks.map(check => `<li data-readiness-check="${check.id}" data-status="${check.status}" style="padding:10px 0;border-bottom:1px solid var(--border-soft)">
      <strong>${escapeHtml(check.label)} · ${labels[check.status]}</strong><div>${escapeHtml(check.detail)}</div>
      ${check.status !== 'ready' ? `<button type="button" class="inv-btn inv-btn-sec" data-perito-action="${check.action}" style="min-height:48px;padding:8px 12px;margin-top:6px;font:inherit;cursor:pointer">${escapeHtml(check.actionLabel)}</button>` : ''}</li>`).join('');
    const shortages = assessment.stock?.limiting || [];
    const unresolved = assessment.checks.filter(check => check.status !== 'ready');
    const compositionBlocked = unresolved.some(check => check.id === 'composition');
    const next = unresolved.find(check => check.status === 'blocked') || unresolved[0];
    const expanded = new Set([...box.querySelectorAll('details[open][data-perito-detail]')].map(el => el.dataset.peritoDetail));
    const focus = focusedControl(box);
    box.innerHTML = `<h3 tabindex="-1" style="margin:0">Preparación para producir · ${title}</h3>
      <p style="margin:6px 0">${escapeHtml(detail.species?.name || detail.species?.key)} · revisión ${escapeHtml(detail.inputRevision)} · datos del Formulador actual.</p>
      <p>${compositionBlocked && model.dimensions?.safety?.status === 'approved'
        ? 'Corregir la composición antes de interpretar el índice del modelo.'
        : `Evaluación: <strong>${VIABILITY_ES[model.dimensions?.safety?.status] || 'REVISAR'}</strong>.`} La aprobación humana se verifica por separado.</p>
      ${next ? `<div data-readiness-next="${next.id}" style="margin:12px 0"><strong>Siguiente paso · ${escapeHtml(next.label)}</strong><div>${escapeHtml(next.detail)}</div><button type="button" class="inv-btn inv-btn-sec" data-perito-action="${next.action}" style="min-height:48px;font:inherit;margin-top:8px">${escapeHtml(next.actionLabel)}</button></div>` : ''}
      <details data-perito-detail="checks" ${expanded.has('checks') ? 'open' : ''}><summary style="cursor:pointer;min-height:48px">Ver ${assessment.checks.length} comprobaciones · ${unresolved.length} por resolver</summary><ul style="list-style:none;margin:0;padding:0">${rowHtml}</ul></details>
      ${shortages.length ? `<div style="margin-top:12px"><strong>Faltantes estimados según Bodega</strong><ul>${shortages.map(row=>`<li>${escapeHtml(row.name)}: requiere ${row.requiredWetKg.toFixed(2)} kg · registrado ${row.availableWetKg.toFixed(2)} kg · faltan ${row.missingWetKg.toFixed(2)} kg (peso del ingrediente con su humedad declarada).</li>`).join('')}</ul></div>` : ''}
      <details data-perito-detail="estimates" ${expanded.has('estimates') ? 'open' : ''} style="margin-top:12px"><summary style="cursor:pointer;min-height:48px">Estimaciones y evidencia del modelo</summary>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px">
          <div><b>EB estimada</b><br>${escapeHtml(eb.low ?? '—')}–${escapeHtml(eb.high ?? '—')}% · confianza ${CONFIDENCE_ES[eb.confidence] || 'BAJA'}<br>${forecastHistory ? `${forecastHistory.n} registro(s) · similitud ${Math.round(forecastHistory.similarity*100)}% · ${forecastHistory.matched ? 'seleccionados por receta' : 'extrapolación'}` : 'sin pruebas comparables con EB real · base teórica'}<br>${escapeHtml(eb.note || '')}</div>
          <div><b>pH</b><br>${escapeHtml(ph.trend || 'tendencia no disponible')}<br>medir mezcla hidratada; no es una medición calculada</div>
          <div><b>Riesgo</b><br>inferido, no observado<br>${escapeHtml(model.uncertainty?.risk?.note || '')}</div>
        </div>
        <p data-history-eligibility>${escapeHtml(globalThis.SetasHistoricalCalibration?.describeHistory(historyReport?.eligibility))}. Las observaciones excluidas se conservan como contexto.</p>
        <p>Consulta el desglose del índice en Receta. La disponibilidad del lote se revisa en Preparación.</p>
      </details>`;
    box.querySelectorAll('[data-perito-action]').forEach(button => button.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('setas-perito-navigate', {detail:{
        action:button.dataset.peritoAction,inputRevision:detail.inputRevision,
        ingredientId:assessment.checks.find(c=>c.id==='composition')?.ingredientId
      }}));
    }));
    restoreFocus(box, focus);
    announce(detail.species?.key, assessment);
    replaceLegacyMetric(root, 'EB esperada', `${eb.low ?? '—'}–${eb.high ?? '—'}%`, `Conf. ${CONFIDENCE_ES[eb.confidence] || 'BAJA'}`);
    replaceLegacyMetric(root, 'pH estimado', ph.trend || 'tendencia', 'Medir');
    softenLegacyText(root);
    globalThis.__setasPeritoAssessment = {inputRevision:detail.inputRevision,assessment,model,historyEligibility:historyReport?.eligibility};
    return true;
  };
  // Coalesce pending frames and always read the latest snapshot inside the
  // callback: an older recipe can never repaint after apply/undo or navigation.
  const scheduleRender = () => {
    if (pendingFrame !== null) return;
    pendingFrame = requestAnimationFrame(() => { pendingFrame = null; renderModel(lastEvent); });
  };
  window.addEventListener('setas-perito-input', event => {
    lastEvent = event.detail;
    scheduleRender();
  });
  const observer = new MutationObserver(() => {
    if (lastEvent?.recipe?.length && !document.getElementById('perito-model-v2')) scheduleRender();
  });
  observer.observe(document.documentElement, {childList:true,subtree:true});
  lastEvent = globalThis.__setasPeritoInput || null;
  if (lastEvent) scheduleRender();
})();
