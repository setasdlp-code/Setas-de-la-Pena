'use strict';
// Lógica pura de la Bitácora (registro de lotes experimentales) — extraída de
// simulador-app.jsx para que sea testeable con `node --test` sin depender del
// estado de React. Mismo patrón UMD que scoring.js / perito-evidence.js.
(function () {
  const DEFAULT_FRESH_PRICES = {
    p_ostreatus_gris: 20000,
    p_ostreatus_blanco: 22000,
    p_djamor_rosa: 25000,
    p_eryngii: 35000,
    shiitake: 38000,
    lions_mane: 55000,
    reishi: 60000,
    enoki: 28000,
    nameko: 32000
  };

  const knownNumber=v=>(typeof v==='number'||typeof v==='string'&&v.trim()!=='')&&Number.isFinite(Number(v))&&Number(v)>=0?Number(v):null;
  const economicEvidence=(lote,estimatedCost,harvestValue,totalFresh)=>{
    const components=['sustrato','spawn','energia','consumibles'].map(id=>{
      const row=lote.recordedCosts?.[id],amount=knownNumber(row?.amountCop);
      return {id,amountCop:amount,source:row?.source||null,recorded:amount!==null&&typeof row?.source==='string'&&row.source.trim()!==''};
    });
    const complete=components.every(c=>c.recorded);
    const partialTotal=components.filter(c=>c.recorded).reduce((n,c)=>n+c.amountCop,0);
    const sales=Array.isArray(lote.sales)?lote.sales:null;
    const validSales=sales&&sales.every(s=>s.id&&knownNumber(s.amountCop)!==null&&s.recordedAt)&&new Set(sales.map(s=>s.id)).size===sales.length;
    const revenue=validSales?sales.reduce((n,s)=>n+Number(s.amountCop),0):null;
    return {schema:'setas.batch-economics.v2',estimatedCostCop:estimatedCost,estimatedHarvestValueCop:harvestValue,components,recordedCostCop:complete?partialTotal:null,partialRecordedCostCop:partialTotal,costComplete:complete,recordedRevenueCop:revenue,recordedMarginCop:complete&&revenue!==null?revenue-partialTotal:null,totalCostPerFreshKgCop:complete&&totalFresh>0?partialTotal/totalFresh:null};
  };
  const calcLoteStats = (lote, bolsas = [], cosechas = []) => {
    if (!lote) return null;
    if (!bolsas.length) return null;
    const bolsasSanas = bolsas.filter(b => b.estado === 'sana').length;
    const bolsasContaminadas = bolsas.filter(b => b.estado === 'contaminada').length;
    const contPct = bolsas.length ? (bolsasContaminadas / bolsas.length) * 100 : 0;
    const totalFresco = cosechas.reduce((s, c) => s + (parseFloat(c.pesoFresco) || 0), 0) / 1000;
    const peseSeco = parseFloat(lote.peseSeco) || 0;
    // EB = fresco cosechado / sustrato SECO, con el spawn FUERA del denominador.
    // Es la convención mayoritaria de la literatura, así que la serie sigue
    // comparable con lo publicado; lo que cambia es que ya no es implícita. El
    // valor no se toca: `beBasis` sólo declara qué significa (ver ADR-0008).
    const be = peseSeco > 0 ? (totalFresco / peseSeco) * 100 : null;
    // Fechas de col100 corruptas o anteriores a la inoculación (typo de captura) se
    // descartan del promedio en vez de contaminarlo con un NaN o un negativo.
    const col100s = bolsas
      .filter(b => b.col100 && lote.fechaInoculacion)
      .map(b => Math.round((new Date(b.col100) - new Date(lote.fechaInoculacion)) / 86400000))
      .filter(d => Number.isFinite(d) && d >= 0);
    const diasCol = col100s.length ? col100s.reduce((s, d) => s + d, 0) / col100s.length : null;

    // Costeo económico e inversión real incurrida del lote
    const sustCost = lote.costoIngKg > 0 && peseSeco > 0 ? lote.costoIngKg * peseSeco : (peseSeco * 1200);
    const spawnKg = lote.spawnKg != null ? parseFloat(lote.spawnKg) : (peseSeco > 0 ? (peseSeco / (1 - 0.67)) * 0.08 : bolsas.length * 0.16);
    const spawnCostKg = knownNumber(lote.spawnCostKg) ?? 12000;
    const spawnCostTotal = spawnKg * spawnCostKg;
    const energyCopKg = knownNumber(lote.energyCopKg) ?? 350;
    const energyCostTotal = peseSeco * energyCopKg;
    const bagConsumableCostUnit = knownNumber(lote.bagConsumableCostUnit) ?? 300;
    const bagConsumableCostTotal = bolsas.length * bagConsumableCostUnit;
    const costoIncurridoTotal = sustCost + spawnCostTotal + energyCostTotal + bagConsumableCostTotal;
    const costoIncurridoPorBolsa = bolsas.length > 0 ? costoIncurridoTotal / bolsas.length : 0;

    // Ingresos de cosecha y margen real en COP
    // Los lotes creados desde el Formulador guardan la especie en recipeRef.
    const sKey = lote.sKey || lote.recipeRef?.sKey || 'p_ostreatus_gris';
    const precioVentaKg = knownNumber(lote.precioVentaKg) ?? DEFAULT_FRESH_PRICES[sKey] ?? 22000;
    const ingresoRealTotal = totalFresco * precioVentaKg;
    const margenRealTotal = totalFresco > 0 ? ingresoRealTotal - costoIncurridoTotal : 0;
    const margenRealPct = ingresoRealTotal > 0 ? (margenRealTotal / ingresoRealTotal) * 100 : 0;
    const costoRealPorKgCosechado = totalFresco > 0 ? costoIncurridoTotal / totalFresco : null;

    // Comparativa vs Estimación teórica de la receta
    const ebEstimada = parseFloat(lote.ebEstimada || lote.eb || lote.recipeRef?.eb) || null;
    // Sin cosecha registrada no hay rendimiento que comparar.
    const varianzaEB = (be != null && totalFresco > 0 && ebEstimada != null) ? be - ebEstimada : null;
    const kgEstimados = (peseSeco > 0 && ebEstimada != null) ? peseSeco * (ebEstimada / 100) : null;
    const varianzaKg = (totalFresco != null && kgEstimados != null) ? totalFresco - kgEstimados : null;

    // Desglose por oleadas (flushes)
    const flushMap = {};
    cosechas.forEach(c => {
      const fNum = c.flush || 1;
      const kgF = (parseFloat(c.pesoFresco) || 0) / 1000;
      if (!flushMap[fNum]) flushMap[fNum] = { flush: fNum, kg: 0, count: 0 };
      flushMap[fNum].kg += kgF;
      flushMap[fNum].count += 1;
    });
    const flushes = Object.values(flushMap).map(f => ({
      flush: f.flush,
      kg: f.kg,
      pctTotal: totalFresco > 0 ? (f.kg / totalFresco) * 100 : 0,
      ingreso: f.kg * precioVentaKg
    })).sort((a, b) => a.flush - b.flush);

    // Mantenemos costoKg por compatibilidad retroactiva con tests existentes
    const costoKg = totalFresco > 0 && lote.costoIngKg > 0 ? (lote.costoIngKg * peseSeco) / totalFresco : null;

    return {
      economics: economicEvidence(lote,costoIncurridoTotal,ingresoRealTotal,totalFresco),
      bolsasSanas, bolsasContaminadas, contPct,
      totalFresco, be, diasCol, costoKg,
      beBasis: 'fresh_over_dry_substrate',
      beSpawnIncludedInDenominator: false,
      numBolsas: bolsas.length,
      costoIncurridoTotal, costoIncurridoPorBolsa,
      costoDesglose: {
        sustrato: sustCost,
        spawn: spawnCostTotal,
        energia: energyCostTotal,
        consumibles: bagConsumableCostTotal
      },
      precioVentaKg, ingresoRealTotal, margenRealTotal, margenRealPct,
      costoRealPorKgCosechado,
      ebEstimada, varianzaEB, kgEstimados, varianzaKg,
      flushes
    };
  };

  const calcLoteScore = (stats) => {
    if (!stats || stats.totalFresco === 0) return null;
    let s = 0;
    if (stats.be != null) s += Math.min(40, (stats.be / 150) * 40);
    s += (1 - stats.contPct / 100) * 30;
    s += stats.diasCol != null ? (stats.diasCol <= 18 ? 15 : stats.diasCol <= 25 ? 10 : 5) : 7;
    s += stats.costoKg != null ? (stats.costoKg <= 2000 ? 15 : stats.costoKg <= 4000 ? 10 : 5) : 7;
    return Math.max(0, Math.min(100, Math.round(s)));
  };

  // Usado tanto para validar la entrada del operador (rechazar el guardado) como
  // para filtrar datos ya guardados antes de promediar en calcLoteStats.
  const isFechaColValida = (fechaCol, fechaInoculacion) => {
    if (!fechaCol || !fechaInoculacion) return true; // campo vacío: nada que validar aún
    const dCol = new Date(fechaCol);
    const dIno = new Date(fechaInoculacion);
    if (isNaN(dCol.getTime()) || isNaN(dIno.getTime())) return false;
    return dCol.getTime() >= dIno.getTime();
  };

  // Agrega una nota a las observaciones de una bolsa sin borrar las anteriores.
  const agregarObservacion = (bolsa, nota) => [bolsa?.observaciones, nota]
    .map(t => String(t || '').trim()).filter(Boolean).join(' · ');

  // Bolsas del lote: las registradas mandan sobre el número declarado.
  const totalBolsas = (lote, bolsas = []) => bolsas.filter(b => b.loteId === lote?.id).length || Number(lote?.numBolsas) || 0;

  const cosechable = b => !['contaminada', 'descartada', 'aislada'].includes(b.estado);
  // Bolsas en pie que no tienen ninguna cosecha registrada.
  const bolsasSinCosechar = (bolsas = [], cosechas = []) => {
    const con = new Set(cosechas.map(c => c.bolsaId));
    return bolsas.filter(b => cosechable(b) && !con.has(b.id));
  };
  // Bolsa que se propone al registrar: la que lleva menos cosechas, por número.
  const bolsaParaCosechar = (bolsas = [], cosechas = []) => {
    const n = b => cosechas.filter(c => c.bolsaId === b.id).length;
    return bolsas.filter(cosechable).sort((a, b) => n(a) - n(b) || (a.num || 0) - (b.num || 0))[0];
  };

  // Una cosecha no puede ser futura ni anterior a la inoculación. Devuelve ''
  // si la fecha es posible.
  const errorFechaCosecha = ({ fecha, fechaInoculacion = null, hoy }) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || '')) return 'Campo obligatorio.';
    if (hoy && fecha > hoy) return 'La fecha no puede ser posterior a hoy.';
    const inoc = String(fechaInoculacion || '').slice(0, 10);
    if (inoc && fecha < inoc) return `El lote se inoculó el ${inoc}; la cosecha no puede ser anterior.`;
    return '';
  };

  // Avance de colonización. Las bolsas contaminadas o descartadas no cuentan:
  // su micelio no va a fructificar y desplazarían el promedio del lote.
  const bolsasEnColonizacion = (bolsas = []) => bolsas.filter(b => b.estado !== 'contaminada' && b.estado !== 'descartada');
  const pctColonizacion = b => Math.max(Number(b.colonizationPct) || 0, b.col100 ? 100 : b.col50 ? 50 : b.col25 ? 25 : 0);
  const avanceColonizacion = (bolsas = []) => {
    const activas = bolsasEnColonizacion(bolsas);
    return activas.length ? Math.round(activas.reduce((s, b) => s + pctColonizacion(b), 0) / activas.length / 10) * 10 : 0;
  };
  // Una fecha ya registrada se conserva; bajar el avance es una corrección y
  // borra las fechas de los hitos que dejan de estar alcanzados.
  const camposColonizacion = (bolsa, pct, fecha) => {
    const campos = { colonizationPct: pct };
    [['col25', 25], ['col50', 50], ['col100', 100]].forEach(([k, min]) => {
      const valor = pct >= min ? (bolsa[k] || fecha) : null;
      if ((bolsa[k] || null) !== valor) campos[k] = valor;
    });
    return campos;
  };
  // Número de oleada que se propone para una cosecha nueva de la bolsa. Varias
  // cosechas en días seguidos son la misma oleada: solo cambia si el lote pasó
  // a descanso después de la última. `previa` permite mostrar en qué se basa.
  const oleadaPropuesta = ({ lote, cosechas = [], bolsaId, porLote = false } = {}) => {
    // Una canastilla junta varias bolsas: ahí la oleada sale de todo el lote.
    const previas = cosechas.filter(c => porLote ? c.loteId === lote?.id : bolsaId && c.bolsaId === bolsaId);
    if (!previas.length) return { flush: 1, previa: null };
    const ultima = Math.max(...previas.map(c => Number(c.flush) || 1));
    const fecha = previas.filter(c => (Number(c.flush) || 1) === ultima).map(c => String(c.fecha || '')).sort().pop();
    const descanso = (lote?.lifecycleEvents || []).some(e =>
      (e.payload?.to ?? e.to) === 'resting' && (bogotaDate(e.at) || '') >= fecha);
    return { flush: descanso ? ultima + 1 : ultima, previa: { flush: ultima, fecha } };
  };

  // Capture boundaries: legacy pesoFresco is grams; peseSeco/pesoHumedo are kg.
  // Empty input is unknown, never an observed zero. Bounds are physical/type
  // constraints, not recommended biological operating thresholds.
  const captureNumber = value => value == null || String(value).trim() === '' ? null : Number(value);
  const captureError = (value, {required=false,min=0,max=Infinity,integer=false}={}) => {
    const n=captureNumber(value);
    if(n===null) return required?'Campo obligatorio.':'';
    if(!Number.isFinite(n)) return 'Falta un número válido.';
    if(integer&&!Number.isInteger(n)) return 'Se requiere un número entero.';
    if(n<min||n>max) return `Valor fuera de rango (${min}–${max===Infinity?'∞':max}).`;
    return '';
  };
  const normalizeTrialCapture = form => ({...form,
    numBolsas:captureNumber(form.numBolsas),pesoHumedo:captureNumber(form.pesoHumedo),
    peseSeco:captureNumber(form.peseSeco),spawnPct:captureNumber(form.spawnPct),humedad:captureNumber(form.humedad),
    // Medidos por lote (2026-12-05): pH tras mezcla, densidad aparente y ciclo
    // térmico real. Vacío = no medido; nunca se rellenan con valores del modelo.
    phMedido:captureNumber(form.phMedido),densidadKgL:captureNumber(form.densidadKgL),
    esterilPsig:captureNumber(form.esterilPsig),esterilTempC:captureNumber(form.esterilTempC),
    esterilMin:captureNumber(form.esterilMin),
    fechaMezcla:form.fechaMezcla||null,fechaInoculacion:form.fechaInoculacion||null,
    tratamiento:form.tratamiento||null
  });
  // Calidad de cosecha: pesos por grado, firmeza ordinal y defectos de campo.
  // Los criterios de grado no tienen versión ni aprobación: se declaran como tales.
  const HARVEST_QUALITY = Object.freeze({
    CRITERIA: 'provisional_unversioned',
    FIRMNESS_METHOD: 'tacto_ordinal',
    FIRMNESS_SCALE: 'v0_texto',
    // Anclas de texto aprobadas por el usuario el 2026-11-16.
    FIRMNESS_ANCHORS: Object.freeze({
      1: 'Blando: cede con presión leve',
      3: 'Firme: resiste presión moderada',
      5: 'Muy firme: no cede al presionar',
    }),
    GRADE_FIELDS: Object.freeze(['pesoPrimera', 'pesoSegunda', 'pesoDescarte']),
    GAP_TOLERANCE_PCT: 0.01,
    GAP_TOLERANCE_G: 5,
    FIELD_DEFECTS: Object.freeze([
      Object.freeze({ key: 'bacterial_suspect', label: 'Manchas bacterianas', v01Code: 'bacterial_suspect' }),
      Object.freeze({ key: 'surface_dryness', label: 'Deshidratación', v01Code: 'surface_dryness' }),
      Object.freeze({ key: 'mechanical_damage', label: 'Daño mecánico', v01Code: 'mechanical_damage' }),
      Object.freeze({ key: 'sporulation', label: 'Esporulación', v01Code: null }),
      Object.freeze({ key: 'stipe_elongated', label: 'Estípite alargado', v01Code: null }),
      Object.freeze({ key: 'edge_curl_lost', label: 'Borde enrollado perdido', v01Code: null }),
    ]),
  });
  const fieldDefectsFor = speciesKey =>
    HARVEST_QUALITY.FIELD_DEFECTS.filter(d => d.v01Code !== null || (speciesKey !== 'lions_mane' && speciesKey !== 'reishi'));
  const harvestGradeGap = cosecha => {
    const c = cosecha || {};
    const factor = (c.unit || c.unidad) === 'kg' ? 1000 : 1;
    const toG = v => { const n = captureNumber(v); return n === null || !Number.isFinite(n) ? null : n * factor; };
    const grades = HARVEST_QUALITY.GRADE_FIELDS.map(f => toG(c[f]));
    const declared = grades.filter(g => g !== null);
    const netG = toG(c.pesoFrescoGramos ?? c.pesoFresco);
    const out = { status: null, sumG: null, netG, gapG: null, toleranceG: null };
    if (!declared.length) return { ...out, status: 'no_grades' };
    const sumG = declared.reduce((a, b) => a + b, 0);
    if (netG === null) return { ...out, sumG, status: 'no_net_weight' };
    if (declared.length < grades.length) return { ...out, sumG, status: 'incomplete' };
    const gapG = Math.abs(sumG - netG);
    const toleranceG = Math.max(HARVEST_QUALITY.GAP_TOLERANCE_PCT * netG, HARVEST_QUALITY.GAP_TOLERANCE_G);
    return { status: gapG <= toleranceG ? 'ok' : 'over_tolerance', sumG, netG, gapG, toleranceG };
  };
  // Valida los campos de calidad antes de guardar (la captura por canastilla no
  // pasa por captureFields). Devuelve '' o el primer error, en español.
  const harvestQualityError = q => {
    const v = q || {};
    const labels = { pesoPrimera: 'Primera', pesoSegunda: 'Segunda', pesoDescarte: 'Descarte' };
    for (const f of HARVEST_QUALITY.GRADE_FIELDS) {
      const e = captureError(v[f], { min: 0, integer: true });
      if (e) return `Peso ${labels[f]}: ${e}`;
    }
    const e = captureError(v.firmeza, { min: 1, max: 5, integer: true });
    return e ? `Firmeza: ${e}` : '';
  };
  const normalizeHarvestCapture = form => {
    const rawPesoFresco = captureNumber(form.pesoFresco ?? form.pesoFrescoGramos);
    const bruto = captureNumber(form.pesoBrutoGramos ?? form.pesoBruto);
    const tara = captureNumber(form.taraGramos ?? form.tara);
    const flush = captureNumber(form.flush);
    const calidad = captureNumber(form.calidad);

    let neto = rawPesoFresco;
    let netCalculationStatus = form.netCalculationStatus || (rawPesoFresco !== null ? 'verified' : 'blocked_missing_tare');

    if (bruto !== null) {
      if (tara !== null) {
        if (tara > bruto) {
          throw new Error('tara_exceeds_gross_weight');
        }
        neto = bruto - tara;
        netCalculationStatus = 'verified';
      } else {
        neto = null;
        netCalculationStatus = 'blocked_missing_tare';
      }
    } else if (rawPesoFresco !== null) {
      neto = rawPesoFresco;
      netCalculationStatus = 'verified';
    }

    const bagId = form.bagId || form.bolsaId || null;
    const pesoPrimera = captureNumber(form.pesoPrimera);
    const pesoSegunda = captureNumber(form.pesoSegunda);
    const pesoDescarte = captureNumber(form.pesoDescarte);
    const firmeza = captureNumber(form.firmeza);
    const defectCodes = Array.isArray(form.defectCodes)
      ? [...new Set(form.defectCodes.map(d => String(d || '').trim()).filter(Boolean))]
      : [];
    const defectosCampo = Array.isArray(form.defectosCampo)
      ? [...new Set(form.defectosCampo.map(d => String(d || '').trim()).filter(Boolean))]
      : [];
    // Solo coincidencias exactas con el vocabulario v0.1 pasan a defectCodes.
    const v01 = new Set(HARVEST_QUALITY.FIELD_DEFECTS.map(d => d.v01Code).filter(Boolean));
    defectosCampo.forEach(d => { if (v01.has(d) && !defectCodes.includes(d)) defectCodes.push(d); });
    // «Evaluado sin hallazgos» (lista vacía + marca) no es lo mismo que «no
    // evaluado» (lista vacía sin marca). La marca solo vale true; cualquier otra
    // cosa es null (no se sabe). No se deduce de la lista: una lista no vacía ya
    // se lee como evaluada en lot-record.js sin escribir nada que el operario no
    // haya hecho.
    const defectosEvaluados = form.defectosEvaluados === true ? true : null;
    const { colorOrdinal: _noColor, ...rest } = form;

    return {
      ...rest,
      bagId,
      bolsaId: bagId,
      crateId: form.crateId || null,
      crateCode: form.crateCode || null,
      pesoBrutoGramos: bruto,
      taraGramos: tara,
      // Inmersión previa a la oleada (2026-12-06), opcional: horas en agua, °C del
      // agua y masa de la bolsa antes/después en gramos. Vacío = no se hizo o no se midió.
      inmersionHoras: captureNumber(form.inmersionHoras),
      inmersionAguaC: captureNumber(form.inmersionAguaC),
      inmersionMasaAntesG: captureNumber(form.inmersionMasaAntesG),
      inmersionMasaDespuesG: captureNumber(form.inmersionMasaDespuesG),
      taraSource: form.taraSource || (tara !== null ? 'manual' : 'unverified'),
      pesoFresco: neto,
      pesoFrescoGramos: neto,
      netCalculationStatus,
      unit: form.unit || form.unidad || 'g',
      unidad: form.unit || form.unidad || 'g',
      flush,
      calidad,
      // Fenotipo: subconjunto de phenotype_dictionary_v0.1 capturable con
      // calibrador y sin protocolo de imagen. Es la variable de respuesta que
      // falta para relacionar exposición a CO₂ con morfología — la literatura no
      // trae curva dosis-respuesta, así que sólo se obtiene midiendo aquí.
      // Opcional por diseño: un campo obligatorio que estorba se llena con
      // cualquier cosa, y un dato inventado es peor que un hueco declarado.
      // El vocabulario se valida en lot-record.js, no aquí: esta función
      // normaliza la captura, no juzga el contenido.
      capDiameterMm: captureNumber(form.capDiameterMm),
      stipeLengthMm: captureNumber(form.stipeLengthMm),
      defectCodes,
      pesoPrimera,
      pesoSegunda,
      pesoDescarte,
      criterioGrado: [pesoPrimera, pesoSegunda, pesoDescarte].some(v => v !== null) ? HARVEST_QUALITY.CRITERIA : null,
      firmeza,
      firmezaMetodo: firmeza !== null ? HARVEST_QUALITY.FIRMNESS_METHOD : null,
      firmezaEscala: firmeza !== null ? HARVEST_QUALITY.FIRMNESS_SCALE : null,
      defectosCampo,
      defectosEvaluados,
      phenotypeStage: form.phenotypeStage || null,
      observerNotes: form.observerNotes || null,
    };
  };
  // Both local collections must persist before UI state changes. Roll back the
  // first key if the second write fails; callers keep their draft on failure.
  // Corrige una cosecha ya guardada sin perder lo anterior: conserva el id y
  // anota en `correcciones` los valores que cambian. Devuelve null si no cambia
  // nada. Un peso corregido a mano invalida la pesada bruto − tara de la que salía.
  const corregirCosecha = (original, form, at) => {
    const datos = { ...original, ...form, bagId: null };
    delete datos.correcciones;
    if (captureNumber(form.pesoFresco) !== captureNumber(original.pesoFresco)) {
      ['pesoBrutoGramos', 'pesoBruto', 'taraGramos', 'tara'].forEach(k => { if (datos[k] != null) datos[k] = null; });
      delete datos.taraSource;
      delete datos.netCalculationStatus;
    }
    const nueva = normalizeHarvestCapture(datos);
    // Los campos derivados que el registro antiguo no tenía no son correcciones.
    const base = normalizeHarvestCapture({ ...original });
    const vacio = v => v === undefined || v === '' ? null : v;
    const antes = {};
    Object.keys(nueva).filter(k => k !== 'correcciones').forEach(k => {
      if (JSON.stringify(vacio(base[k])) !== JSON.stringify(vacio(nueva[k]))) antes[k] = vacio(base[k]);
    });
    if (!Object.keys(antes).length) return null;
    // Lo que la captura no normaliza (fecha de alta, operador…) se conserva.
    const extras = Object.fromEntries(Object.entries(original).filter(([k]) => !(k in base)));
    return { ...extras, ...nueva, id: original.id, correcciones: [...(original.correcciones || []), { at, antes }] };
  };
  const persistCapture = (storage, entries) => {
    const before=entries.map(([key])=>[key,storage.getItem(key)]);
    try { entries.forEach(([key,value])=>storage.setItem(key,JSON.stringify(value))); }
    catch(error) { before.forEach(([key,value])=>{try{value===null?storage.removeItem(key):storage.setItem(key,value);}catch{}}); throw error; }
  };
  // Masa seca PESADA del lote: sustituye a la planeada como denominador de la
  // eficiencia biológica (sin agua ni semilla, ADR-0008). `dryWeightProvenance`
  // dice de dónde salió: basta una humedad supuesta para que no sea medida.
  // Una corrección conserva los registros anteriores en `previous`.
  const recordDryMass = (lote, { rows = [], at, hasHarvests = false } = {}) => {
    if (!lote || !rows.length) return { ok: false, error: 'El lote no tiene insumos para registrar.' };
    const clean = [];
    for (const r of rows) {
      const kgError = captureError(r.kg, { required: true });
      const moistureError = captureError(r.moisturePct, { required: true, max: 99 });
      if (kgError) return { ok: false, error: `${r.name || r.ingredientId}, peso: ${kgError}` };
      if (moistureError) return { ok: false, error: `${r.name || r.ingredientId}, humedad: ${moistureError}` };
      clean.push({ ingredientId: r.ingredientId, name: r.name || r.ingredientId, kg: Number(r.kg),
        moisturePct: Number(r.moisturePct), moistureMeasured: r.moistureMeasured === true });
    }
    const round = n => Math.round(n * 1000) / 1000;
    const dryKg = round(clean.reduce((n, r) => n + r.kg * (1 - r.moisturePct / 100), 0));
    if (!(dryKg > 0)) return { ok: false, error: 'La masa seca debe ser mayor que cero.' };
    const old = lote.masaSecaRegistro || null;
    const { previous = [], ...last } = old || {};
    return { ok: true, fields: {
      peseSeco: dryKg,
      dryWeightProvenance: clean.every(r => r.moistureMeasured) ? 'weighed-moisture-measured' : 'weighed-moisture-assumed',
      masaSecaRegistro: { schema: 'setas.dry-mass.v1', rows: clean, dryKg, at,
        plannedDryKg: old ? old.plannedDryKg : knownNumber(lote.peseSeco),
        afterFirstHarvest: hasHarvests === true,
        previous: old ? [...previous, last] : [] },
    } };
  };
  // Rendimiento cero: solo por confirmación explícita. La falta de cosechas no
  // prueba un cero (HISTORY_ELIGIBILITY.md).
  const confirmZeroYield = ({ motivo, at, hasHarvests = false } = {}) => {
    if (hasHarvests) return { ok: false, error: 'El lote tiene cosechas registradas.' };
    if (!String(motivo || '').trim()) return { ok: false, error: 'Indica el motivo.' };
    return { ok: true, fields: { outcome: { status: 'completed-zero-yield', verified: true, reason: String(motivo).trim(), at } } };
  };
  // Lectura manual de temperatura de SUPERFICIE de una bolsa (termómetro
  // infrarrojo). No es temperatura de núcleo: sirve para comparar bolsa contra
  // aire, bolsa contra bolsa y visita contra visita (DEC-023). Se agrega al
  // historial de la bolsa; nunca reemplaza una lectura anterior.
  const SURFACE_READING_LIMIT = 200;
  const appendSurfaceReading = (bolsa, { tempC, airC = null, at, operador } = {}) => {
    const surface = captureNumber(tempC);
    if (!Number.isFinite(surface) || surface < -10 || surface > 80) return { ok: false, error: 'Superficie: ingresar una temperatura entre -10 y 80 °C.' };
    const hasAir = airC !== null && airC !== undefined && String(airC).trim() !== '';
    const air = hasAir ? captureNumber(airC) : null;
    if (hasAir && (!Number.isFinite(air) || air < -10 || air > 60)) return { ok: false, error: 'Aire: ingresar una temperatura entre -10 y 60 °C o dejar vacío.' };
    const when = new Date(at || Date.now());
    if (isNaN(when.getTime())) return { ok: false, error: 'Fecha de lectura inválida.' };
    const reading = {
      tempC: surface, airC: air,
      deltaC: air === null ? null : Math.round((surface - air) * 10) / 10,
      at: when.toISOString(), operador: String(operador || 'operario_local'),
      metodo: 'infrarrojo_superficie',
    };
    const previous = Array.isArray(bolsa && bolsa.lecturasSuperficie) ? bolsa.lecturasSuperficie : [];
    return { ok: true, reading, lecturasSuperficie: [...previous, reading].slice(-SURFACE_READING_LIMIT) };
  };
  // ── Código de lote (DEC-030) ──────────────────────────────────────────────
  // `SDP-AAMMDD-ESP-Rnn`. Es la clave de `public_lotes/{codigo}` y lo que
  // resuelve el QR, así que tiene que ser único en toda la bitácora y nunca se
  // renombra. Reglas:
  //   · AAMMDD = fecha de inoculación en America/Bogota (UTC−5 fijo: Colombia
  //     no tiene horario de verano). Con `toISOString()` una inoculación
  //     después de las 19:00 quedaba con la fecha del día siguiente.
  //   · Rnn = secuencia global de la bitácora: max(Rnn conocidos)+1, contando
  //     también los códigos de lotes borrados (`retiredCodes`). Con
  //     `lotes.length+1` un borrado devolvía un código ya usado.
  //   · Dos equipos sin conexión pueden calcular el mismo Rnn: no hay contador
  //     compartido sin red. Eso se detecta al sincronizar
  //     (`findDuplicateLotCodes`): conserva el código el lote creado primero
  //     (createdAt, luego id) y los demás quedan marcados como duplicados.
  const BOGOTA_OFFSET_MS = -5 * 3600 * 1000;
  const LOT_CODE_RE = /^SDP-(\d{6})-([A-Z]{3})-R(\d{2,})$/;
  const normalizeLotCode = codigo => String(codigo == null ? '' : codigo).trim().toUpperCase();
  // 'AAAA-MM-DD' de una fecha de calendario (se devuelve tal cual) o de un
  // instante (Date, ms, ISO con hora), convertido a la fecha civil de Bogotá.
  const bogotaDate = input => {
    if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.trim())) return input.trim();
    const ms = input instanceof Date ? input.getTime() : (typeof input === 'number' ? input : Date.parse(input));
    if (!Number.isFinite(ms)) return null;
    return new Date(ms + BOGOTA_OFFSET_MS).toISOString().slice(0, 10);
  };
  // Para mostrar cuándo pasó algo: un instante sale como 'AAAA-MM-DD HH:mm' en
  // hora de Tenjo; una fecha de calendario, o un texto que no es fecha, igual.
  const bogotaMoment = input => {
    if (typeof input === 'string' && !/^\d{4}-\d{2}-\d{2}T/.test(input)) return input;
    const ms = input instanceof Date ? input.getTime() : (typeof input === 'number' ? input : Date.parse(input));
    if (!Number.isFinite(ms)) return input == null ? '' : String(input);
    return new Date(ms + BOGOTA_OFFSET_MS).toISOString().slice(0, 16).replace('T', ' ');
  };
  const parseLotCode = codigo => {
    const m = LOT_CODE_RE.exec(normalizeLotCode(codigo));
    return m ? { fecha: m[1], especie: m[2], seq: Number(m[3]) } : null;
  };
  const isLiveLot = l => l && !l.deleted;
  const knownCodes = (lots = [], retiredCodes = []) => [
    ...(Array.isArray(lots) ? lots : []).filter(isLiveLot).map(l => l.codigo),
    ...(Array.isArray(retiredCodes) ? retiredCodes : []),
  ];
  const nextLotSeq = (lots, retiredCodes) =>
    knownCodes(lots, retiredCodes).reduce((max, c) => { const p = parseLotCode(c); return p && p.seq > max ? p.seq : max; }, 0) + 1;
  const suggestLotCode = ({ speciesCode, fechaInoculacion, now = Date.now(), lots = [], retiredCodes = [] } = {}) => {
    const fecha = bogotaDate(fechaInoculacion) || bogotaDate(now);
    const esp = /^[A-Z]{3}$/.test(String(speciesCode || '')) ? speciesCode : 'EXP';
    return `SDP-${fecha.replace(/-/g, '').slice(2)}-${esp}-R${String(nextLotSeq(lots, retiredCodes)).padStart(2, '0')}`;
  };
  // Conflicto de un código contra la bitácora: otro lote vivo que ya lo usa, o
  // un lote borrado que lo usó (sus etiquetas impresas siguen en circulación).
  const lotCodeConflict = (codigo, lots = [], { excludeId = null, retiredCodes = [] } = {}) => {
    const c = normalizeLotCode(codigo);
    if (!c) return null;
    const lote = (Array.isArray(lots) ? lots : []).find(l => isLiveLot(l) && l.id !== excludeId && normalizeLotCode(l.codigo) === c);
    if (lote) return { kind: 'lote', lote };
    if ((Array.isArray(retiredCodes) ? retiredCodes : []).some(r => normalizeLotCode(r) === c)) return { kind: 'retirado' };
    return null;
  };
  const lotCodeConflictMessage = (codigo, conflict) => !conflict ? '' : conflict.kind === 'retirado'
    ? `El código ${codigo} perteneció a un lote eliminado y no se reutiliza (DEC-030). Usar el código sugerido.`
    : `El código ${codigo} ya pertenece a otro lote de la bitácora (DEC-030). Usar el código sugerido.`;
  const createdOrder = (a, b) => {
    const ta = Date.parse(a.createdAt), tb = Date.parse(b.createdAt);
    const fa = Number.isFinite(ta), fb = Number.isFinite(tb);
    if (fa && fb && ta !== tb) return ta - tb;
    if (fa !== fb) return fa ? -1 : 1;
    return String(a.id).localeCompare(String(b.id));
  };
  // Grupos de lotes vivos que comparten código. `keeper` conserva el código y
  // la ficha pública; `duplicates` son los que hay que resolver.
  const findDuplicateLotCodes = (lots = []) => {
    const groups = new Map();
    for (const l of (Array.isArray(lots) ? lots : []).filter(isLiveLot)) {
      const c = normalizeLotCode(l.codigo);
      if (!c) continue;
      if (!groups.has(c)) groups.set(c, []);
      groups.get(c).push(l);
    }
    return [...groups.entries()].filter(([, g]) => g.length > 1).map(([codigo, g]) => {
      const sorted = [...g].sort(createdOrder);
      return { codigo, keeper: sorted[0], duplicates: sorted.slice(1) };
    });
  };

  const api = { bogotaDate, bogotaMoment, bolsasEnColonizacion, pctColonizacion, avanceColonizacion, camposColonizacion, oleadaPropuesta, parseLotCode, normalizeLotCode, nextLotSeq, suggestLotCode, lotCodeConflict, lotCodeConflictMessage, findDuplicateLotCodes, recordDryMass, confirmZeroYield, appendSurfaceReading, economicEvidence, calcLoteStats, calcLoteScore, isFechaColValida, captureNumber, captureError, normalizeTrialCapture, normalizeHarvestCapture, corregirCosecha, errorFechaCosecha, agregarObservacion, totalBolsas, bolsasSinCosechar, bolsaParaCosechar, persistCapture, HARVEST_QUALITY, fieldDefectsFor, harvestGradeGap, harvestQualityError };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof globalThis !== 'undefined') globalThis.SetasBitacora = api;
})();
