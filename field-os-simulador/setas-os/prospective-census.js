'use strict';
// Conciliación al corte de PERITO-VALIDACION.md § «Conciliación al corte»:
// asigna cada lote del censo a la primera categoría aplicable (A–E) y publica
// N = A + B + C + D + E, la disponibilidad del pronóstico (N − A)/N y la
// fracción evaluable E/N.
//
// Por qué existe aparte del corpus: `build-ground-truth-corpus.js` construye el
// corpus con el que se detecta si un cambio de software predice mejor o peor.
// Eso no es una afirmación prospectiva. Un lote cuyo resultado se conoce pero
// cuyo pronóstico nunca se congeló sirve para detectar derivas del modelo y NO
// sirve para decir «el Perito acertó», porque el número contra el que se
// compara se reconstruyó después de saber el resultado. El censo separa las dos
// cosas: dice cuántos lotes sostienen una afirmación prospectiva y cuántos no,
// y por qué.
//
// REGLA DE DISEÑO, la misma que el constructor del corpus: aquí no se decide
// nada. La elegibilidad del resultado final es de `historical-calibration.js`
// (HISTORY_ELIGIBILITY.md) y la del pronóstico congelado es de
// `eb-forecast-record.js` (evaluateForecast). Este módulo solo traduce los
// motivos que esos dos ya emiten a las cinco categorías del protocolo. Una
// tercera definición de «par prospectivo válido» sería exactamente el defecto
// que ambos módulos existen para evitar.
//
// El censo NO filtra el corpus: un lote de categoría A o D puede estar en el
// corpus y debe estarlo, porque la regresión de software lo aprovecha. Lo que
// el censo impide es contarlo como evidencia de acierto.
(function () {
  const forecastRecord = () => (typeof require === 'function'
    ? require('./eb-forecast-record.js')
    : globalThis.SetasEbForecast);
  const calibration = () => (typeof require === 'function'
    ? require('./historical-calibration.js')
    : globalThis.SetasHistoricalCalibration);

  const CATEGORIES = {
    A: 'Sin pronóstico original utilizable al corte',
    B: 'Sin cierre confirmado al corte',
    C: 'Cierre con registros contradictorios, incompletos o denominador inválido',
    D: 'Cronología o procedencia sin verificar',
    E: 'Par prospectivo válido',
  };

  // Motivo → categoría. Las claves son las que emiten los dos módulos
  // canónicos; no se inventa ninguna aquí.
  const REASON_CATEGORY = {
    // A — el pronóstico no existe o no es utilizable.
    'sin-pronostico': 'A',
    'invalid-forecast': 'A',
    'forecast-identity-mismatch': 'A',
    'missing-recipe-reference': 'A',
    // B — el ciclo no cerró, o cerró sin confirmación.
    'missing-or-invalid-eb': 'B',
    'incomplete-outcome': 'B',
    'unverified-outcome': 'B',
    // C — cerró, pero los registros no se sostienen.
    'invalid-dry-weight': 'C',
    'invalid-harvest': 'C',
    'outcome-value-mismatch': 'C',
    'duplicate-source-record': 'C',
    'conflicting-source-records': 'C',
    // D — el resultado puede ser cierto, pero la línea de tiempo o el origen no
    // están acreditados; incluye el caso de resultado conocido antes del
    // registro (invalid-chronology).
    'unknown-chronology': 'D',
    'invalid-chronology': 'D',
    'unverified-chronology': 'D',
    'future-forecast': 'D',
    'future-outcome': 'D',
    'future-record': 'D',
    'unknown-availability': 'D',
    'at-cutoff': 'D',
    'missing-source-identity': 'D',
    'target-batch': 'D',
  };

  // Un motivo que no esté en la tabla no se reparte a ojo: cae en C, que es la
  // categoría de «el registro no se sostiene», y se marca como desconocido para
  // que aparezca en el informe en vez de desaparecer dentro de un recuento.
  const categoryOf = (reason) => REASON_CATEGORY[reason] || (reason ? 'C' : 'E');

  const harvestsOf = (cosechas, loteId) => (cosechas || []).filter((c) => c && (c.loteId === loteId || c.lote === loteId));

  // Un lote del censo. `options` se pasa tal cual a evaluateForecast: `asOf`
  // (ms UTC) fija el corte, y sin él el corte es «ahora», que para un informe
  // fechado no sirve — el protocolo exige fijar el corte sin mirar los errores.
  const classifyLot = (lote, cosechas = [], options = {}) => {
    const fr = forecastRecord();
    // Las cosechas se filtran por lote ANTES de evaluar: evaluateForecast pasa
    // lo que reciba a batchOutcome, que suma todo lo que le den. Con el arreglo
    // completo la EB de cada lote saldría de la cosecha de todos.
    const own = harvestsOf(cosechas, lote?.id);
    const evaluation = fr.evaluateForecast(lote, own, options);
    const primaryReason = evaluation.status === 'sin-pronostico'
      ? 'sin-pronostico'
      : evaluation.reason || evaluation.chronologyReason || null;
    const category = evaluation.prospectiveEligible ? 'E' : categoryOf(primaryReason);

    // Motivos secundarios: el protocolo pide conservarlos como etiquetas. El
    // resultado final se clasifica aparte para que un lote de categoría A diga
    // también si su cierre era válido; sin eso, arreglar el pronóstico de los
    // lotes A parecería suficiente cuando además les falta el cierre.
    const out = calibration().batchOutcome(lote, own);
    const outcomeClass = calibration().classifyOutcome(
      { ...out, ebReal: out.be, loteId: lote?.id, recipe: lote?.[fr.FIELD]?.recipe || lote?.recipeRef?.recipe },
      'ebReal',
    );
    const secondary = [primaryReason, outcomeClass.reason]
      .filter((r, i, all) => r && all.indexOf(r) === i && r !== primaryReason);

    const forecast = evaluation.forecast;
    return {
      loteId: lote?.id || null,
      codigo: lote?.codigo || null,
      sKey: forecast?.sKey || lote?.recipeRef?.sKey || lote?.sKey || null,
      category,
      reason: primaryReason,
      unknownReason: Boolean(primaryReason) && !Object.prototype.hasOwnProperty.call(REASON_CATEGORY, primaryReason),
      secondaryReasons: secondary,
      modelVersion: forecast?.modelVersion || null,
      shown: forecast?.shown || null,
      actualEB: evaluation.actualEB ?? null,
      errorSigned: evaluation.status === 'evaluado' && forecast?.shown
        ? forecast.shown.central - evaluation.actualEB
        : null,
      errorAbs: evaluation.errorAbs ?? null,
      inBand: evaluation.inBand ?? null,
      // Un cero confirmado se queda en E si cumple lo demás, pero se informa
      // aparte: la ausencia de registros no acredita un cero.
      zeroYield: lote?.outcome?.status === 'completed-zero-yield' && lote.outcome.verified === true,
    };
  };

  const ratio = (num, den) => (den > 0 ? num / den : null);

  // No elegir arbitrariamente entre copias de dispositivos distintos.
  const validateIdentities = (lotes, cosechas) => {
    const ids = new Set();
    for (const lot of lotes) {
      const id = String(lot?.id ?? '').trim();
      if (!id || ids.has(id)) throw new Error('hay lotes sin identidad o duplicados; conciliar antes de medir');
      ids.add(id);
    }
    const owners = new Map();
    for (const row of cosechas) {
      if (!row?.id) continue;
      const owner = row.loteId ?? row.lote;
      if ((row.loteId != null && row.lote != null && row.loteId !== row.lote)
        || (owners.has(row.id) && owners.get(row.id) !== owner))
        throw new Error('cosecha vinculada a varios lotes; conciliar antes de medir');
      owners.set(row.id, owner);
    }
  };

  // El censo completo. `lotes` es la población inscrita consecutivamente: entran
  // todos los lotes del ámbito, con pronóstico o sin él, porque A solo significa
  // algo si el denominador los incluye.
  const census = (lotes = [], cosechas = [], options = {}) => {
    validateIdentities(lotes, cosechas);
    const rows = (Array.isArray(lotes) ? lotes : []).filter(Boolean).map((l) => classifyLot(l, cosechas, options));
    const counts = { A: 0, B: 0, C: 0, D: 0, E: 0 };
    const reasons = {};
    const versions = Object.create(null);
    rows.forEach((r) => {
      counts[r.category] += 1;
      if (r.reason) reasons[r.reason] = (reasons[r.reason] || 0) + 1;
      const v = r.modelVersion || '(sin versión)';
      if (!versions[v]) versions[v] = { A: 0, B: 0, C: 0, D: 0, E: 0 };
      versions[v][r.category] += 1;
    });
    const n = rows.length;
    const evaluable = rows.filter((r) => r.category === 'E');
    // Censo N = A + B + C + D + E, comprobado y no supuesto.
    const sum = counts.A + counts.B + counts.C + counts.D + counts.E;
    return {
      n,
      counts,
      balanced: sum === n,
      reasons,
      versions,
      forecastAvailability: ratio(n - counts.A, n),
      evaluableFraction: ratio(counts.E, n),
      zeroYieldInE: evaluable.filter((r) => r.zeroYield).length,
      unknownReasons: [...new Set(rows.filter((r) => r.unknownReason).map((r) => r.reason))],
      rows,
    };
  };

  // Resultado principal del protocolo sobre E: error absoluto medio en pp, cada
  // lote con el mismo peso. Con E vacío devuelve null y no cero, que se leería
  // como acierto perfecto.
  const primaryOutcome = (censusReport) => {
    const e = (censusReport?.rows || []).filter((r) => r.category === 'E' && Number.isFinite(r.errorAbs));
    if (!e.length) return { e: 0, meanAbsError: null, meanSignedError: null, medianAbsError: null, maxAbsError: null, band: null };
    const abs = e.map((r) => r.errorAbs).sort((a, b) => a - b);
    const mid = Math.floor(abs.length / 2);
    const withBand = e.filter((r) => r.shown && Number.isFinite(r.shown.low) && Number.isFinite(r.shown.high) && r.shown.low <= r.shown.high);
    return {
      e: e.length,
      meanAbsError: abs.reduce((a, b) => a + b, 0) / abs.length,
      meanSignedError: e.reduce((a, r) => a + r.errorSigned, 0) / e.length,
      medianAbsError: abs.length % 2 ? abs[mid] : (abs[mid - 1] + abs[mid]) / 2,
      maxAbsError: abs[abs.length - 1],
      band: {
        valid: withBand.length,
        withoutValidBand: e.length - withBand.length,
        hits: withBand.filter((r) => r.inBand === true).length,
        meanWidth: withBand.length
          ? withBand.reduce((a, r) => a + (r.shown.high - r.shown.low), 0) / withBand.length
          : null,
      },
    };
  };

  // Etiquetas de los motivos que solo emite eb-forecast-record; los de
  // historical-calibration ya tienen las suyas en EXCLUSION_LABELS.
  const REASON_LABELS = {
    'sin-pronostico': 'sin pronóstico congelado',
    'forecast-identity-mismatch': 'revisar versión, especie o receta del pronóstico',
    'invalid-forecast': 'pronóstico congelado inválido',
    'unknown-chronology': 'cronología incompleta',
    'invalid-chronology': 'cronología imposible o resultado conocido antes del registro',
    'unverified-chronology': 'cronología sin evidencia externa',
    'future-forecast': 'pronóstico posterior al corte',
    'future-outcome': 'resultado posterior al corte',
  };

  const api = { validateIdentities, CATEGORIES, REASON_CATEGORY, REASON_LABELS, categoryOf, classifyLot, census, primaryOutcome };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof globalThis !== 'undefined') globalThis.SetasProspectiveCensus = api;
})();
