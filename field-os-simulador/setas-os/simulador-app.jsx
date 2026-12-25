


// Every local write reports failure even when a legacy caller catches it.
// Rethrow so persist-first and rollback paths retain their failure semantics.
let lastLocalWriteFailure = null;
function reportLocalWriteFailure(key) {
  lastLocalWriteFailure = {key, at: Date.now()};
  window.dispatchEvent(new CustomEvent('setas-local-write-failed', {detail:lastLocalWriteFailure}));
}
function writeLocal(key, value) {
  try { localStorage.setItem(key, value); }
  catch (error) { reportLocalWriteFailure(key); throw error; }
}
function removeLocal(key) {
  try { localStorage.removeItem(key); }
  catch (error) { reportLocalWriteFailure(key); throw error; }
}

const {useState,useMemo,useEffect,useRef,useCallback}=React;

// --- Bio-Check & Lab Extraction storage helpers ---
// lab.jsx: vive en views/lab.jsx (ver jsx-sources.cjs).

const IMG={
  p_ostreatus_gris:(window.__resources&&window.__resources.img_p_ostreatus_gris)||'_standalone_imgs/grey-mushroom.png',
  p_ostreatus_blanco:(window.__resources&&window.__resources.img_p_ostreatus_blanco)||'_standalone_imgs/orellana-blanca.png',
  p_djamor_rosa:(window.__resources&&window.__resources.img_p_djamor_rosa)||'_standalone_imgs/orellana-rosa.png',
  p_eryngii:(window.__resources&&window.__resources.img_p_eryngii)||'_standalone_imgs/cardo.png',
  shiitake:(window.__resources&&window.__resources.img_shiitake)||'_standalone_imgs/shiitake.png',
  lions_mane:(window.__resources&&window.__resources.img_lions_mane)||'_standalone_imgs/lions-mane.png',
  reishi:(window.__resources&&window.__resources.img_reishi)||'_standalone_imgs/reishi.png',
  enoki:(window.__resources&&window.__resources.img_enoki)||'_standalone_imgs/enoki.png',
  nameko:(window.__resources&&window.__resources.img_nameko)||'_standalone_imgs/nameko.png',
};

const resolveLogo = (path = '_standalone_imgs/logo-sdlp.png') => {
  if (typeof window !== 'undefined' && typeof window.resolveImg === 'function') {
    return window.resolveImg(path);
  }
  if (typeof window !== 'undefined' && window.__resources) {
    if (window.__resources.imgLogoSdlp) return window.__resources.imgLogoSdlp;
    if (window.__resources.img_logo_sdlp) return window.__resources.img_logo_sdlp;
  }
  return path;
};

// Vive en species-editorial.js: fichas editoriales por especie (dificultad,
// detalle, gastronomía, guía de formulación, familia, HR de referencia, código).
// Son datos de presentación; los parámetros del modelo siguen en
// substrate-catalog.js.
const SetasSpeciesEditorialApi=(typeof SetasSpeciesEditorial!=='undefined'?SetasSpeciesEditorial:(typeof require!=='undefined'?require('./species-editorial.js'):null));
const {SPP_DIFFICULTY,SPP_DETAILS,SPECIES_GASTRONOMY,SPP_SUBSTRATE_GUIDE,SPP_FAMILY,SPP_HR,SPP_CODE}=SetasSpeciesEditorialApi;
// Ficha pública de trazabilidad — servida como sitio estático en GitHub Pages
// (ver .github/workflows/deploy.yml, que publica esta misma carpeta setas-os
// como raíz del sitio). GitHub Pages no soporta rewrites de servidor, así que
// el código de lote va como query string en vez de como ruta bonita (/l/...).
const PUBLIC_TRACE_BASE_URL='https://setasdlp-code.github.io/Setas-de-la-Pena/public/trace.html';
const BANDS={p_ostreatus_gris:'oklch(50% 0.12 25)',p_ostreatus_blanco:'oklch(55% 0.10 28)',p_djamor_rosa:'oklch(48% 0.13 20)',p_eryngii:'oklch(45% 0.09 265)',shiitake:'var(--accent-olive)',lions_mane:'oklch(52% 0.11 35)',reishi:'oklch(42% 0.10 10)',enoki:'oklch(43% 0.08 260)',nameko:'oklch(46% 0.09 95)'};

// ── Catálogo agronómico: SPP, INGS, CATS, PRESETS ────────────────────
// Vive en substrate-catalog.js. Se extrajo de aquí para que la base científica
// del producto (especies, insumos, recetas de referencia) pueda leerse y
// auditarse sin cargar las ~18 000 líneas de UI de este archivo. Los nombres
// siguen en scope, así que el resto del archivo no cambia.
const SetasSubstrateCatalogApi=(typeof SetasSubstrateCatalog!=='undefined'?SetasSubstrateCatalog:(typeof require!=='undefined'?require('./substrate-catalog.js'):null));
const SPP=SetasSubstrateCatalogApi.SPP;
const INGS=SetasSubstrateCatalogApi.INGS;
const CATS=SetasSubstrateCatalogApi.CATS;
const PRESETS=SetasSubstrateCatalogApi.PRESETS;

// ── TIPOS DE CONTENEDOR / BOLSA ─────────────────────────────────────────────
// kgHumedo: carga típica en kg húmedo por unidad
// vol_L: volumen útil aproximado en litros
// stockId: id del insumo en invLotes (Bodega) que rastrea las unidades físicas
//   disponibles de este tipo de bolsa (se registran como compras reales en Bodega).
//   Un tipo sin stockId (o sin lotes activos) no tiene unidades en existencia:
//   la UI lo debe mostrar deshabilitado, no ocultarlo, para que quede claro que
//   es una técnica documentada pero sin insumo comprado todavía.
// El simulador usa kgHumedo como valor por defecto de prodKg al seleccionar el tipo
const BAG_TYPES=[
  {id:'bolsa_20x50',icon:'',
   name:'Unicorn Bag microfiltro 8×5×20"',
   stockId:'bolsa_unicorn_microfiltro',
   kgHumedo:1.8,vol_L:3.6,
   tratamiento:'autoclave',
   color:'var(--moss-500,var(--accent-olive))',
   dim:'8×5×20" (≈20×13×51 cm)',
   notas:'Polipropileno autoclavable con microfiltro 0.315 mm. Formato en existencia (ver Bodega). Inocular mezclando en capas o por la boca superior antes de cerrar con filtro.',
   produccion:'Colgar o apoyar verticalmente. Sin orificios adicionales — el filtro maneja el intercambio gaseoso.',
  },
  {id:'bolsa_18x35',icon:'',
   name:'Bolsa PP plana 50×20×12 cm',
   stockId:'bolsa_pp_plana',
   kgHumedo:1.0,vol_L:2.0,
   tratamiento:'autoclave',
   color:'var(--ochre-600)',
   dim:'50×20×12 cm',
   notas:'Polipropileno plano sin microfiltro integrado — requiere filtro o algodón + papel kraft al cerrar. Formato en existencia (ver Bodega), útil para pruebas de receta o especies exigentes (P. eryngii, Lions Mane).',
   produccion:'Apilar en estantería o colgar. Bajo peso = fácil manejo.',
  },
  {id:'punch_bag_martha',icon:'',
   name:'Bolsa colgante (punch bag · Martha tent)',
   stockId:null,
   kgHumedo:3.5,vol_L:7.0,
   tratamiento:'thermal',
   color:'var(--coral-700)',
   dim:'~22×70 cm relleno',
   notas:'Versión escalada para Martha tent (1 bolsa de polipropileno 22×80cm aprox.). Llenar 3.5–4 kg. Colgar del centro del tent con cuerda o gancho. Cortar 6–8 orificios Ø2–2.5cm en espiral cada ~10 cm desde la base. Ideal Pleurotus — alta densidad de fructificación por m². Sin stock en Bodega — técnica documentada, insumo aún no comprado.',
   produccion:'Un solo punch bag ocupa el espacio central del tent y deja espacio alrededor para humidificación uniforme. Escalar a 2 bolsas para un tent 120×60cm. Pinchar con cuchillo o sacabocado caliente, no con tijeras.',
  },
];
const Bag=()=><><rect x="5" y="48" width="60" height="40" rx="2" fill="var(--ink-900)"/><rect x="5" y="48" width="60" height="7" rx="2" fill="var(--ink-900)"/></>;
const IcoTherm=()=><svg width="8" height="13" viewBox="0 0 8 13" fill="currentColor"><path d="M3 7.8V2.5a1.5 1.5 0 013 0v5.3a3 3 0 11-3 0z" opacity=".6"/></svg>;
const IcoDrop=()=><svg width="9" height="12" viewBox="0 0 9 12" fill="currentColor"><path d="M4.5.5S1 5.5 1 8a3.5 3.5 0 007 0c0-2.5-3.5-7.5-3.5-7.5z" opacity=".6"/></svg>;
const IcoLayers=()=><svg width="12" height="9" viewBox="0 0 12 9" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" opacity=".6"><path d="M1 2.5l5 2.5 5-2.5M1 5.5l5 2.5 5-2.5"/></svg>;
const IcoArrow=()=><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.2" opacity=".4"/><path d="M5.5 8h5M8.5 5.5L11 8l-2.5 2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const SppSvg=({sKey,c})=>{
  const lt='rgba(255,255,255,0.15)';
  const m={
    p_ostreatus_gris:(<><line x1="26" y1="38" x2="25" y2="52" stroke={c} strokeWidth="4.5" strokeLinecap="round"/><line x1="40" y1="34" x2="39" y2="52" stroke={c} strokeWidth="4" strokeLinecap="round"/><line x1="53" y1="39" x2="52" y2="52" stroke={c} strokeWidth="3.5" strokeLinecap="round"/><Bag/><path d="M4,30 Q14,12 32,16 Q22,28 20,38Z" fill={c} opacity=".9"/><path d="M14,24 Q28,6 48,10 Q38,24 36,38Z" fill={c}/><path d="M34,28 Q46,12 62,18 Q56,30 52,40Z" fill={c} opacity=".88"/></>),
    p_ostreatus_blanco:(<><line x1="26" y1="38" x2="25" y2="52" stroke={c} strokeWidth="4.5" strokeLinecap="round"/><line x1="40" y1="34" x2="39" y2="52" stroke={c} strokeWidth="4" strokeLinecap="round"/><Bag/><path d="M6,32 Q16,14 34,18 Q24,30 22,40Z" fill={c} opacity=".88"/><path d="M22,26 Q36,8 54,14 Q44,26 42,40Z" fill={c}/></>),
    p_djamor_rosa:(<><line x1="24" y1="38" x2="23" y2="52" stroke={c} strokeWidth="4" strokeLinecap="round"/><line x1="40" y1="35" x2="39" y2="52" stroke={c} strokeWidth="3.5" strokeLinecap="round"/><line x1="54" y1="40" x2="53" y2="52" stroke={c} strokeWidth="3" strokeLinecap="round"/><Bag/><path d="M6,33 Q16,15 32,18 Q22,30 20,40Z" fill={c} opacity=".86"/><path d="M18,26 Q32,8 50,12 Q40,26 38,40Z" fill={c}/><path d="M36,30 Q48,16 62,22 Q56,32 54,42Z" fill={c} opacity=".83"/></>),
    p_eryngii:(<><rect x="26" y="28" width="18" height="24" rx="7" fill={c} opacity=".88"/><Bag/><ellipse cx="35" cy="20" rx="29" ry="13" fill={c}/><ellipse cx="35" cy="24" rx="29" ry="9" fill={c} opacity=".4"/></>),
    shiitake:(<><rect x="28" y="32" width="14" height="20" rx="6" fill={c} opacity=".82"/><Bag/><path d="M7,27 Q22,4 35,5 Q48,4 63,27 Q56,42 35,44 Q14,42 7,27Z" fill={c}/>{[[22,15],[30,10],[40,11],[50,16],[44,22],[24,22]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="2.5" fill={lt}/>)}</>),
    lions_mane:(<><Bag/><circle cx="44" cy="22" r="18" fill={c} opacity=".65"/><circle cx="28" cy="26" r="21" fill={c} opacity=".88"/>{[-16,-10,-4,2,8,14,20].map((dx,i)=><line key={i} x1={28+dx} y1={42+i%2*3} x2={27+dx} y2={56+i%3*4+i} stroke={c} strokeWidth="1.6" strokeLinecap="round" opacity=".82"/>)}</>),
    reishi:(<><rect x="8" y="14" width="10" height="38" rx="4" fill={c} opacity=".88"/><Bag/><path d="M14,16 Q14,6 44,8 Q66,8 66,22 Q66,34 44,36 Q16,36 14,28Z" fill={c}/><path d="M14,28 Q14,18 44,20 Q66,20 66,34 Q66,46 44,48 Q16,48 14,40Z" fill={c} opacity=".85"/><path d="M14,40 Q14,30 44,32 Q64,32 64,46 Q64,56 44,58 Q16,58 14,50Z" fill={c} opacity=".72"/></>),
    enoki:(<>{[12,19,26,33,40,48,56].map((x,i)=><line key={i} x1={x} y1={16+i%3*4} x2={x} y2={52} stroke={c} strokeWidth="2.2" strokeLinecap="round"/>)}<Bag/>{[12,19,26,33,40,48,56].map((x,i)=><ellipse key={i} cx={x} cy={13+i%3*4} rx="7" ry="5" fill={c}/>)}</>),
    nameko:(<><line x1="24" y1="35" x2="23" y2="52" stroke={c} strokeWidth="4" strokeLinecap="round"/><line x1="38" y1="31" x2="37" y2="52" stroke={c} strokeWidth="3.5" strokeLinecap="round"/><line x1="50" y1="35" x2="49" y2="52" stroke={c} strokeWidth="3" strokeLinecap="round"/><Bag/><path d="M6,35 Q16,22 28,24 Q22,33 22,40Z" fill={c} opacity=".83"/><path d="M20,30 Q30,16 44,18 Q38,30 36,40Z" fill={c} opacity=".9"/><path d="M38,33 Q48,20 60,24 Q54,34 52,42Z" fill={c} opacity=".86"/><path d="M16,20 Q24,10 34,12 Q29,20 28,28Z" fill={c} opacity=".78"/><path d="M34,17 Q42,7 52,10 Q46,19 44,26Z" fill={c} opacity=".76"/></>),
  };
  return <svg viewBox="0 0 70 90" width="66" height="79" style={{display:'block',overflow:'visible'}}>{m[sKey]||m.p_ostreatus_gris}</svg>;
};

// ── Modelo agronómico: analyze() ─────────────────────────────────────
// Vive en substrate-analysis.js. Es el motor que convierte una receta en la
// predicción de EB que consume todo lo demás. Cualquier cambio a ese archivo
// exige `npm run perito:regression` con el delta de meanAbsErrorEB adjunto al
// PR — ver docs/agents/ground-truth-corpus.md.
const SetasSubstrateAnalysisApi=(typeof SetasSubstrateAnalysis!=='undefined'?SetasSubstrateAnalysis:(typeof require!=='undefined'?require('./substrate-analysis.js'):null));
const EB_PENALTY_BALANCE_BAND=SetasSubstrateAnalysisApi.EB_PENALTY_BALANCE_BAND;
const analyze=SetasSubstrateAnalysisApi.analyze;
const CompositionScenarios=typeof SetasCompositionScenarios!=='undefined'?SetasCompositionScenarios:require('./perito-composition-scenarios.js');
if (typeof window !== 'undefined') { window.INGS = INGS; window.SPP = SPP; window.analyze = analyze; }
if (typeof globalThis !== 'undefined') { globalThis.INGS = INGS; globalThis.SPP = SPP; globalThis.analyze = analyze; }

// ── Balance de masa: única fuente de verdad usada por Formulador, Ficha,
//    Comparador, Dashboard y Bitácora. Tolerancia explícita: ±0.5 pp,
//    definida una sola vez en mass-balance.js (declarado antes de usarse
//    aquí; el resto de los puentes UMD vive más abajo, junto a los módulos
//    que importan).
const SetasMassBalanceApi=(typeof SetasMassBalance!=='undefined'?SetasMassBalance:(typeof require!=='undefined'?require('./mass-balance.js'):null));
const isMassBalanced=a=>!!a&&SetasMassBalanceApi.isMassBalancedTotal(a.tot);
const massBalanceMsg=a=>a?SetasMassBalanceApi.describeBalance(a.tot):'';

// ── Lectura clínica: diagnose() ──────────────────────────────────────
// Vive en substrate-diagnosis.js. Traduce la salida de analyze() a la
// explicación que el Perito le muestra al operario.
const SetasSubstrateDiagnosisApi=(typeof SetasSubstrateDiagnosis!=='undefined'?SetasSubstrateDiagnosis:(typeof require!=='undefined'?require('./substrate-diagnosis.js'):null));
const diagnose=SetasSubstrateDiagnosisApi.diagnose;

// ── Módulo de Optimización de Recetas (recipe-optimizer.js) ──
const {
  setPctProportional,
  solveTargetPct,
  normalizeRecipe,
  capFreeIngredient,
  ROLE_CAP_ADD,
  ROLE_CAP_INCREASE,
  capForRole,
  applyOptToRecipe,
  calcMaxBatchFromStock,
  quantifyItem,
  generateOptimizer,
  createRecipeEvaluator,
  ENERGY_COST,
  energyCostPerKgSeco,
  calcTreatment,
  OPT_PROFILES,
} = (typeof SetasRecipeOptimizer !== 'undefined'
  ? SetasRecipeOptimizer
  : (typeof require !== 'undefined' ? require('./recipe-optimizer.js') : {}));

// ── Objetivos de formulación sourced por especie × sustrato — puente hacia
//    species-targets.js. Solo se lee dentro del componente (effectiveSPP), en
//    tiempo de render — no en la inicialización de este módulo — así que da
//    igual que este bloque quede antes o después de que species-targets.js
//    registre su global.
const SetasSpeciesTargetsApi=(typeof SetasSpeciesTargets!=='undefined'?SetasSpeciesTargets:(typeof require!=='undefined'?require('./species-targets.js'):null));
// Presentación de Escenarios del generador (duplicados, «No ejecutar», búsquedas
// vacías, insumos sin precio). No puntúa ni reordena: eso es del Perito.
const SetasGeneratorPresentationApi=(typeof SetasGeneratorPresentation!=='undefined'?SetasGeneratorPresentation:(typeof require!=='undefined'?require('./generator-presentation.js'):null));
// Correcciones cuantificadas y sustitutos del Perito (perito-advisor.js). Cada
// propuesta está verificada con analyze(); no puntúa ni reordena Escenarios.
const SetasPeritoAdvisorApi=(typeof SetasPeritoAdvisor!=='undefined'?SetasPeritoAdvisor:(typeof require!=='undefined'?require('./perito-advisor.js'):null));

// ── Metas de BE por especie y semaforo de contaminacion (propuesta KB 2026-10).
//    El modulo registra globalThis.SetasKpiThresholds, que tambien lee el shell .dc.html.
//    En el navegador lo cargan auth-gate.js y __harness.html como script clasico (igual que
//    species-targets.js); require solo existe en Node (tests).
const SetasKpiThresholdsApi=(typeof SetasKpiThresholds!=='undefined'?SetasKpiThresholds:(typeof require!=='undefined'?require('./kpi-thresholds.js'):null));
// Semaforo de contaminacion en toda la app. Sin el modulo devuelve null (sin color):
// nunca un corte propio, que se desalinea de la KB.
const contamLevelOf=pct=>SetasKpiThresholdsApi?SetasKpiThresholdsApi.contamLevel(pct):null;
const CONTAM_LEVEL_COLOR={amber:'var(--ochre-600)',red:'var(--coral-700)',stop:'var(--coral-700)'};
const contamColor=(pct,fallback='inherit')=>CONTAM_LEVEL_COLOR[contamLevelOf(pct)]||fallback;
// Color de EB por especie (umbrales de la KB 2026-10: referencia de literatura, no medida en
// la finca). Especie sin fila en la KB -> umbrales genericos 40/55/70. Grupos de varias
// especies: cada una contra sus umbrales y se muestra la peor.
const BE_LIT_NOTE='Color de EB: meta por especie según literatura (KB 2026-10), no medida en la finca.';
const BE_STATUS_COLOR={optimal:'var(--moss-700)',ok:'var(--moss-500)',warn:'var(--ochre-600)',alert:'var(--coral-700)'};
// Clave SPP del lote: sKey/speciesKey/recipeRef y, si no hay, el nombre (lotes manuales).
const loteSppKeyOf=lote=>{
  if(!lote)return undefined;
  const key=[lote.sKey,lote.speciesKey,lote.recipeRef?.sKey].find(k=>k&&SPP[k]);
  return key||Object.keys(SPP).find(k=>SPP[k].name===lote.especie);
};
const beSpeciesKeyOf=lote=>{
  if(!SetasKpiThresholdsApi||!lote)return null;
  // Lanzados desde Formulador guardan la clave en recipeRef.sKey; los creados a mano solo el nombre.
  const sp=SPP[loteSppKeyOf(lote)];
  return SetasKpiThresholdsApi.beKeyFromScientific(sp?.scientific);
};
const beWorstOf=entries=>SetasKpiThresholdsApi?SetasKpiThresholdsApi.worstBeStatus(entries):null;
const beColorFor=(lote,be)=>BE_STATUS_COLOR[beWorstOf([{speciesKey:beSpeciesKeyOf(lote),be}])?.status]||'inherit';

// ── Plan de lanzamiento de lote y consumo de inventario — puente hacia
//    launch-plan.js / inventory-consumption.js. BAG_TYPES ya está definido
//    (línea ~1199), así que UNIT_INGREDIENT_IDS puede construirse aquí.
const SetasLaunchPlanApi=(typeof SetasLaunchPlan!=='undefined'?SetasLaunchPlan:(typeof require!=='undefined'?require('./launch-plan.js'):null));
const SetasInventoryConsumptionApi=(typeof SetasInventoryConsumption!=='undefined'?SetasInventoryConsumption:(typeof require!=='undefined'?require('./inventory-consumption.js'):null));
const UNIT_INGREDIENT_IDS=BAG_TYPES.map(b=>b.stockId).filter(Boolean);

// ── Calibración histórica — puente hacia historical-calibration.js ──
// Deriva la eficiencia biológica de lotes REALES de Bitácora. Antes esto se
// alimentaba del array `yields` del shell, que son 5 filas de demo inventadas.
const { bitacoraObservations, historicalEB, assessHistory, finiteEB, confirmedOutcome, describeHistory } = (typeof SetasHistoricalCalibration !== 'undefined'
  ? SetasHistoricalCalibration
  : (typeof require !== 'undefined' ? require('./historical-calibration.js') : {}));

// ── Pronóstico biológico de cosechas y oleadas — puente hacia flush-forecast-engine.js ──
const {
  SPECIES_FLUSH_PROFILES,
  calcThermalDelayFactor,
  calculateLotYieldAndFlushes,
  calculateRemainingFlushes,
  calculateSowingRequirement,
  sowingRecommendation: engineSowingRecommendation,
  matchWeeklyCoverage: engineMatchWeeklyCoverage,
  calibrateFlushProfileFromHarvests,
  predictSubstrateCostPerFreshKg,
  getSpeciesFlushProfile,
} = (typeof SetasFlushForecast !== 'undefined'
  ? SetasFlushForecast
  : (typeof require !== 'undefined' ? require('./flush-forecast-engine.js') : {}));

// ── Cinética de Esterilización Térmica en Altitud — puente hacia sterilization-kinetics.js ──
const {
  validateAutoclaveCycle: engineValidateAutoclaveCycle,
  calcRequiredGaugePressurePsi: engineCalcRequiredGaugePressurePsi,
  calcTimeCompFactorAt15Psi: engineCalcTimeCompFactorAt15Psi,
  simulateCorePenetration: engineSimulateCorePenetration,
  calcOptimalHoldTime: engineCalcOptimalHoldTime,
} = (typeof SetasSterilization !== 'undefined'
  ? SetasSterilization
  : (typeof require !== 'undefined' ? require('./sterilization-kinetics.js') : {}));

// ── Matriz de Co-Cultivo e Intersección Climática — puente hacia co-cultivation-matrix.js ──
const {
  calcPairwiseCompatibility: engineCalcPairwiseCompatibility,
  optimizeChamberSetpoints: engineOptimizeChamberSetpoints,
  SPECIES_CLIMATE_PROFILES,
} = (typeof SetasCoCultivation !== 'undefined'
  ? SetasCoCultivation
  : (typeof require !== 'undefined' ? require('./co-cultivation-matrix.js') : {}));

// ── Fisiología Poscosecha y Cadena de Frío — puente hacia post-harvest-engine.js ──
const {
  predictShelfLife: enginePredictShelfLife,
  assessCondensationRiskOnUnpack: engineAssessCondensationRiskOnUnpack,
  calcPostHarvestRespiration: engineCalcPostHarvestRespiration,
  calcTranspirationLoss: engineCalcTranspirationLoss,
  SPECIES_POSTHARVEST_PROFILES,
} = (typeof SetasPostHarvest !== 'undefined'
  ? SetasPostHarvest
  : (typeof require !== 'undefined' ? require('./post-harvest-engine.js') : {}));

// ── Perito Workbench Core — puente hacia perito-workbench-core.js ──
const {
  TENJO_PHYSICAL_CONTEXT: engineTenjoPhysicalContext,
  calcRestrictiveFactor: engineCalcRestrictiveFactor,
  calcLiebigBottleneck: engineCalcLiebigBottleneck,
  simulateSuggestionDelta: engineSimulateSuggestionDelta,
  morphRecipes: engineMorphRecipes,
  analyzeMorphTrajectory: engineAnalyzeMorphTrajectory,
  filterParetoFrontier: engineFilterParetoFrontier,
} = (typeof SetasPeritoWorkbench !== 'undefined'
  ? SetasPeritoWorkbench
  : (typeof require !== 'undefined' ? require('./perito-workbench-core.js') : {}));

const METRIC_LABEL = { cn: 'C:N', n: 'N', ph: 'pH' };
const fmtMetric = (metric, v) => metric === 'cn' ? `${v.toFixed(1)}:1` : metric === 'n' ? `${v.toFixed(2)}%` : v.toFixed(1);

// ── scoreAn — puente hacia scoring.js (SetasScoring), fuente única del score ──
const scoreAn = (an, extraCtx = {}) => {
  if (!an || !an.sp) return { score: 0, status: 'sin_receta', breakdown: null, weights: null, caps: null };
  const sev = SetasScoring.assessSeverity(an);
  return SetasScoring.scoreRecipe(an, { ...extraCtx, criticals: sev.criticals, warnings: sev.warnings, severity: sev.severity });
};


// B · Balance de masas húmedas industrial y costeo económico por bolsa.
// Convierte la receta teórica (% base seca) en órdenes de pesado reales en báscula,
// derivando la masa seca del objetivo de humedad del lote y la humedad intrínseca de
// cada insumo comercial. Cierra el balance al peso húmedo objetivo exacto y
// calcula el costo total (sustrato + micelio + energía térmica + bolsa PP) y margen.
const DEFAULT_FRESH_PRICES={
  p_ostreatus_gris:20000,
  p_ostreatus_blanco:22000,
  p_djamor_rosa:25000,
  p_eryngii:35000,
  shiitake:38000,
  lions_mane:55000,
  reishi:60000,
  enoki:28000,
  nameko:32000
};

const calcBatch=(recipe,n,kg,hObj=67,spawnCostKg=12000,ings=INGS,dynSpawn=8,tr=null,eb=null,sKey='p_ostreatus_gris',customFreshPrice=null,customBagConsumable=300,preparation=null)=>{
  if(!Array.isArray(recipe)||!recipe.length||!Number.isFinite(Number(n))||Number(n)<=0||!Number.isFinite(Number(kg))||Number(kg)<=0) return null;
  const wet=n*kg;                                   // sustrato húmedo final objetivo (kg)
  const hF=Math.min(0.85,Math.max(0.40,(Number(hObj)||67)/100));  // fracción de humedad objetivo
  const dry=preparation?preparation.totals.dryKg:wet*(1-hF);                             // masa seca total requerida (kg)
  const spawnRate=Math.min(0.15,Math.max(0.05,(Number(dynSpawn)||8)/100));
  const effectiveIngs=Array.isArray(ings)&&ings.length?ings:INGS;
  const items=recipe.map(r=>{
    const g=effectiveIngs.find(i=>i.id===r.id);if(!g) return null;
    const spec=preparation?.items.find(i=>i.ingredientId===r.id);
    const masaSeca=spec?spec.dryKg:dry*(parseFloat(r.p||r.pct||0)/100);       // aporte seco del insumo
    const m=Math.min(0.92,Math.max(0,(Number(g.moisture)||0)/100)); // humedad intrínseca
    const kr=spec?spec.asReceivedKg:masaSeca/(1-m);                         // kg comerciales reales a pesar en báscula
    const aguaOculta=kr*m;                           // agua que ya trae el insumo
    return{name:g.name,kr,masaSeca,aguaOculta,cost:kr*(Number(g.cost)||0),unit:kr<.5?`${Math.round(kr*1000)} g`:`${kr.toFixed(2)} kg`};
  }).filter(Boolean);
  if(!items.length) return null;
  const aguaTot=dry*(hF/(1-hF));                     // agua total que debe contener la mezcla
  const aguaInh=items.reduce((s,i)=>s+i.aguaOculta,0); // agua aportada por los insumos
  const agua=Math.max(0,aguaTot-aguaInh);            // agua neta a inyectar (L ≈ kg)
  const waterExcessKg=Math.max(0,aguaInh-aguaTot);
  const actualWetTotal=dry+aguaInh+agua;
  const resultingMoisturePct=actualWetTotal>0?Math.round(((aguaInh+agua)/actualWetTotal)*1000)/10:Math.round(hF*1000)/10;
  const isOverhydrated=waterExcessKg>0.05;
  const kgComercialTotal=items.reduce((s,i)=>s+i.kr,0); // peso total a pesar (base húmeda comercial)
  const sustCost=items.reduce((s,i)=>s+i.cost,0);
  const spawnKg=wet*spawnRate;
  const spawnCostTotal=spawnKg*(Number(spawnCostKg)||12000);
  const energyCostKgSeco=Number.isFinite(Number(tr?.energy?.cop_per_kg_seco))?Number(tr.energy.cop_per_kg_seco):0;
  const energyCostTotal=dry*energyCostKgSeco;
  const bagConsumableCostUnit=customBagConsumable!=null?Number(customBagConsumable):300;
  const bagConsumableCostTotal=n*bagConsumableCostUnit;
  const totalCost=sustCost+spawnCostTotal+energyCostTotal+bagConsumableCostTotal;
  const costPerBag=n>0?totalCost/n:0;

  // Proyección de cosecha en fresco y margen comercial
  const dryPerBag=n>0?dry/n:0;
  const ebRate=Math.max(0,(eb!=null?Number(eb):85)/100);
  const projectedFreshKgPerBag=dryPerBag*ebRate;
  const projectedFreshKgTotal=dry*ebRate;
  const freshPriceKg=(customFreshPrice!=null&&Number.isFinite(Number(customFreshPrice))&&Number(customFreshPrice)>=0)?Number(customFreshPrice):(DEFAULT_FRESH_PRICES[sKey]??22000);
  const projectedRevenuePerBag=projectedFreshKgPerBag*freshPriceKg;
  const projectedGrossMarginPerBag=projectedRevenuePerBag-costPerBag;
  const projectedMarginPct=projectedRevenuePerBag>0?(projectedGrossMarginPerBag/projectedRevenuePerBag)*100:0;
  const productionCostPerKgFresh=projectedFreshKgPerBag>0?costPerBag/projectedFreshKgPerBag:0;

  return{
    items,wet,dry,kgComercialTotal,aguaTot,aguaInh,
    cost:sustCost,spawn:spawnKg,spawnCostTotal,
    energyCostTotal,energyCostKgSeco,
    bagConsumableCostUnit,bagConsumableCostTotal,
    totalCost,costPerBag,agua,hObj,
    waterExcessKg,resultingMoisturePct,isOverhydrated,
    dryPerBag,ebRate,
    projectedFreshKgPerBag,projectedFreshKgTotal,
    freshPriceKg,projectedRevenuePerBag,
    projectedGrossMarginPerBag,projectedMarginPct,
    productionCostPerKgFresh,
    costBreakdown:{
      sustrato:sustCost,
      spawn:spawnCostTotal,
      energia:energyCostTotal,
      consumibles:bagConsumableCostTotal
    },
    costBreakdownPerBag:{
      sustrato:n>0?sustCost/n:0,
      spawn:n>0?spawnCostTotal/n:0,
      energia:n>0?energyCostTotal/n:0,
      consumibles:bagConsumableCostUnit
    }
  };
};

const calcSchedule=(sKey,dateStr,eb,ambientTemp=16)=>{
  const sp=SPP[sKey];if(!sp||!dateStr) return null;
  const base=new Date(dateStr+'T12:00:00');
  if(isNaN(base.getTime())) return null;
  const add=(d,n)=>{const r=new Date(d);r.setDate(r.getDate()+n);return r;};
  const fmt=d=>d.toLocaleDateString('es-CO',{weekday:'short',day:'numeric',month:'short'});
  const T={p_ostreatus_gris:{c50:12,c100:22,pr:28,f1:35,f2:52,f3:68},p_ostreatus_blanco:{c50:14,c100:26,pr:32,f1:40,f2:57,f3:74},p_djamor_rosa:{c50:14,c100:28,pr:34,f1:42,f2:59,f3:76},p_eryngii:{c50:18,c100:32,pr:40,f1:48,f2:66,f3:84},shiitake:{c50:30,c100:55,pr:75,f1:90,f2:115,f3:140},lions_mane:{c50:20,c100:35,pr:42,f1:50,f2:68,f3:86},reishi:{c50:25,c100:50,pr:80,f1:120,f2:160,f3:200},enoki:{c50:15,c100:28,pr:35,f1:42,f2:58,f3:74},nameko:{c50:20,c100:38,pr:48,f1:60,f2:80,f3:100}};
  const d=T[sKey]||T.p_ostreatus_gris;

  // Cinética térmica Q10 = 2.0 (Efecto Tenjo 2.600 msnm vs cámara térmica controlada)
  const thermal=(typeof calcThermalDelayFactor==='function')
    ? calcThermalDelayFactor(ambientTemp,sKey,'colonization')
    : {factor:1.0,isDelayed:false,delayPercent:0,coldWarning:null};
  const tF=thermal.factor||1.0;

  const adj=n=>Math.round((n*tF)/Math.max(.85,Math.min(1.2,(eb||100)/100)));

  // Especies sensibles a bajas temperaturas: fructifican mal o no fructifican bajo el
  // clima ambiente de la Sabana/Tenjo (~14–18°C) y requieren cámara con control térmico activo.
  const COLD_SENSITIVE={p_djamor_rosa:'28–30°C'};
  const coldWarn=COLD_SENSITIVE[sKey]
    ? ` Especie sensible al frío: requiere ${COLD_SENSITIVE[sKey]}. El clima ambiente de la Sabana/Tenjo (~14–18°C) no alcanza este rango — usa cámara de fructificación con control térmico activo (>22°C), no fructificación pasiva a temperatura ambiente.`
    : (thermal.coldWarning ? ` ${thermal.coldWarning}` : '');

  // Matriz biológica diferencial de oleadas por especie
  const profile=(typeof getSpeciesFlushProfile==='function'&&getSpeciesFlushProfile(sKey))
    ||(typeof SPECIES_FLUSH_PROFILES!=='undefined'&&SPECIES_FLUSH_PROFILES[sKey]);
  const f1Pct=Math.round((profile?.flushes[0]?.pct??0.55)*100);
  const f2Pct=Math.round((profile?.flushes[1]?.pct??0.30)*100);
  const f3Pct=Math.round((profile?.flushes[2]?.pct??0.15)*100);

  const evts=[
    {key:'in',type:'inoculation',day:0,title:'Inoculación',detail:`Empacar bolsas. Spawn ${sp.spawn_rate}%. Temp: ${ambientTemp}°C.`},
    {key:'c5',type:'normal',day:adj(d.c50),title:'Colonización 50%',detail:'Micelio blanco visible en la bolsa.'},
    {key:'c1',type:coldWarn?'warning':'normal',day:adj(d.c100),title:'Colonización completa',detail:`Pasar a cámara de fructificación. ${sp.temp_fruit}.${coldWarn}`},
    {key:'pr',type:'normal',day:adj(d.pr),title:'Primordios',detail:'HR 90–95%. Abrir bolsa o cortar.'},
    {key:'f1',type:'harvest',day:adj(d.f1),title:'Primera cosecha',detail:(eb?`~${(eb*(f1Pct/100)).toFixed(0)}% EB (${f1Pct}% del total).`:`${f1Pct}% de la cosecha total; EB sin estimar.`)},
    {key:'f2',type:'harvest',day:adj(d.f2),title:'Segunda cosecha',detail:(eb?`~${(eb*(f2Pct/100)).toFixed(0)}% EB (${f2Pct}% del total).`:`${f2Pct}% de la cosecha total; EB sin estimar.`)},
    {key:'f3',type:'harvest',day:adj(d.f3),title:'Tercera cosecha',detail:(eb?`~${(eb*(f3Pct/100)).toFixed(0)}% EB (${f3Pct}% del total).`:`${f3Pct}% de la cosecha total; EB sin estimar.`)+` Evaluar si compostar el bloque.`}
  ];
  return{
    evts:evts.map(e=>({...e,ds:fmt(add(base,e.day))})),
    tot:adj(d.f3),
    first:fmt(add(base,adj(d.f1))),
    inc:adj(d.c100),
    thermalFactor:tF,
    thermalDelayPct:thermal.delayPercent||0,
    ambientTemp,
    coldWarn,
    f1Pct,f2Pct,f3Pct
  };
};

// Color del estado del CICLO DE VIDA de la receta (recipe-lifecycle.js), no
// confundir con PERITO_STATUS de arriba: eso es viabilidad técnica, esto es
// autorización de producción. Una receta en ensayo nunca debe leerse igual
// que una aprobada (SETAS_OS_UX_ARCHITECTURE_V2.md §9) — de ahí que cada
// estado tenga su propio color, tomado de la paleta de tokens existente.
const RECIPE_LIFECYCLE_COLOR={
  draft:'var(--ink-500)',
  trial:'var(--ochre-500)',
  approved:'var(--moss-700)',
  retired:'var(--coral-700)',
  legacy:'var(--ink-400)',
};
const FORM_ROLE_LABELS={base_carbono:'Base C',suplemento_n:'Supl. N',suplemento_medio:'Supl. Medio',aireador:'Aireador',aditivo_ph:'pH',aditivo_estructura:'Estructura',aditivo_micronutriente:'Micronut.',aditivo_arrancador:'Arrancador'};


// app-icon.jsx: vive en views/app-icon.jsx (ver jsx-sources.cjs).


// public-traceability-modal.jsx: vive en views/public-traceability-modal.jsx (ver jsx-sources.cjs).

// ── IOT INTEGRATION HUB & FIRMWARE GENERATOR ──────────────────────────────────────────
// Vive en iot-firmware.js: generadores de firmware/payload
// (ESPHome, Arduino, curl). Son texto puro, sin React; se extrajeron para poder
// probarlos por comportamiento en vez de por regex sobre este archivo.
const SetasIotFirmwareApi=(typeof SetasIotFirmware!=='undefined'?SetasIotFirmware:(typeof require!=='undefined'?require('./iot-firmware.js'):null));
const {generateESPHomeYaml,generateArduinoIno,generateCurlPayload}=SetasIotFirmwareApi;

// iot-hub-modal.jsx: vive en views/iot-hub-modal.jsx (ver jsx-sources.cjs).

// Drafts live in this tab's session namespace, separate from operational collections.
const useCaptureDraft=(key,initial)=>{
  const [value,setValue]=useState(()=>{try{const d=JSON.parse(sessionStorage.getItem('setas_capture_v1:'+key));if(d?.version===1)return d.value;}catch{}return typeof initial==='function'?initial():initial;});
  useEffect(()=>{try{sessionStorage.setItem('setas_capture_v1:'+key,JSON.stringify({version:1,value}));}catch{}},[key,value]);
  return [value,setValue];
};
const CaptureInput=({rules={},style,...props})=>{
  const [touched,setTouched]=useState(false);
  const error=touched?SetasBitacora.captureError(props.value,rules):'';
  return <><input {...props} data-capture="true" onBlur={()=>setTouched(true)} aria-invalid={!!error} aria-describedby={error?props.id+'-error':undefined} style={{...style,minHeight:44,fontSize:16}}/>{error&&<span id={props.id+'-error'} role="alert" style={{display:'block',color:'var(--coral-700)',fontSize:14}}>{error}</span>}</>;
};


// field-action-modal.jsx: vive en views/field-action-modal.jsx (ver jsx-sources.cjs).

// ── COLOR MAP for ingredient category badges ──
const CAT_COLORS={
  base:'var(--cat-base)',       // moss (base carbons)
  sup:'var(--cat-sup)',        // ochre (supplements)
  est:'var(--status-warn-text)',        // bark (manure)
  cafe:'var(--bark-700)',       // dark brown (coffee)
  trop:'var(--cat-trop)',       // warm brown (tropical)
  circ:'var(--cat-circ)',       // sage (circular)
  local:'var(--cat-local)',      // tan (local),
  default:'var(--text-metadata)'
};

// ── MICRO SVG ICONS (sin emojis) ──────────────────────────────
const IcoBlock=()=>(<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--accent-terracotta)" strokeWidth="2" strokeLinecap="round" style={{display:'inline-block',verticalAlign:'middle',marginRight:4,flexShrink:0}}><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>);
const IcoWarn=()=>(<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--status-attention)" strokeWidth="2" strokeLinecap="round" style={{display:'inline-block',verticalAlign:'middle',marginRight:4,flexShrink:0}}><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>);
const IcoBox=({color='currentColor',size=13})=>(<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" style={{display:'inline-block',verticalAlign:'middle',flexShrink:0}}><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>);
const parseIngName=(name)=>{const hasBlock=name.includes('⛔');const hasWarn=name.includes('⚠️')||name.includes('⚠');const clean=name.replace(/⛔\s*/g,'').replace(/⚠️\s*/g,'').replace(/⚠\s*/g,'').trim();return{hasBlock,hasWarn,clean};};

// ── INGREDIENT ITEM with expandable profile ──
const IngredientItem=({ing,onAdd,stockKg=0})=>{
  const [expanded,setExpanded]=React.useState(false);
  const cat=CAT_COLORS[ing.cat]||CAT_COLORS.default;
  const costStr=ing.cost===0?'Gratis':`$${ing.cost}`;
  // Normalize scales for visual bars (0–1)
  const cnPct=Math.min(100,Math.max(0,(ing.cn/600)*100))/100; // 0–600 → 0–1
  const nPct=Math.min(100,ing.n*15)/100;                     // 0–7% → 0–1
  const craPct=ing.cra/5;                                     // 0–5 → 0–1
  const digPct=ing.dig/10;                                    // 0–10 → 0–1
  return (
    <div className={'ing-item '+(expanded?'expanded':'')}>
      <div className="ing-badge" style={{background:cat, color:(ing.cat==='sup'?'var(--ink-900)':'var(--paper-50)')}} title={ing.cat} aria-hidden="true">{ing.cat.substring(0,2).toUpperCase()}</div>
      <div className="ing-info">
        <div className="ing-name">{(()=>{const{hasBlock,hasWarn,clean}=parseIngName(ing.name);return(<>{stockKg>0&&<span className="ing-stock-dot" style={{background:stockKg>5?'var(--accent-olive)':'var(--ochre-500)'}}></span>}{hasBlock&&<IcoBlock/>}{hasWarn&&<IcoWarn/>}{clean}</>);})()}</div>
        <div className="ing-meta">
          <span>C:N {ing.compositionStatus==='estimated'?'≈'+Math.round(ing.cn):ing.cn}</span>
          <span>N {ing.compositionStatus==='estimated'?'≈'+ing.n.toFixed(2):ing.n.toFixed(1)}%</span>
          <span>{costStr}</span>
          {stockKg>0&&<span className="ing-stock-kg">{stockKg.toFixed(1)} kg</span>}
        </div>
        {expanded&&(
          <div className="ing-profile">
            <div className="ing-profile-row">
              <span className="k">Carbono</span>
              <div className="ing-profile-bar"><div className="ing-profile-bar-fill" style={{width:(ing.c/50)*100+'%',background:'var(--cat-base)'}}></div></div>
              <span className="v">{ing.c}<span className="unit">%</span></span>
            </div>
            <div className="ing-profile-row">
              <span className="k">Humedad</span>
              <div className="ing-profile-bar"><div className="ing-profile-bar-fill" style={{width:Math.min(100,ing.moisture)+'%',background:'var(--accent-blue-grey)'}}></div></div>
              <span className="v">{ing.moisture}<span className="unit">%</span></span>
            </div>
            <div className="ing-profile-row">
              <span className="k">Ret. agua</span>
              <div className="ing-profile-bar"><div className="ing-profile-bar-fill" style={{width:(ing.cra/5)*100+'%',background:'var(--accent-blue-grey)'}}></div></div>
              <span className="v">{ing.cra}<span className="unit">/5</span></span>
            </div>
            <div className="ing-profile-row">
              <span className="k">pH</span>
              <div className="ing-profile-bar"><div className="ing-profile-bar-fill" style={{width:((ing.ph-4)/3)*100+'%',background:'var(--cat-sup)'}}></div></div>
              <span className="v">{ing.ph}</span>
            </div>
            <div className="ing-profile-row">
              <span className="k">Dig.</span>
              <div className="ing-profile-bar"><div className="ing-profile-bar-fill" style={{width:(ing.dig/10)*100+'%',background:'var(--brand-accent-text)'}}></div></div>
              <span className="v">{ing.dig}<span className="unit">/10</span></span>
            </div>
            <div style={{marginTop:12,paddingTop:12,borderTop:'1px solid var(--paper-300)'}}>
              <button className="add-btn" onClick={e=>{e.stopPropagation();onAdd(ing);}}>Agregar a receta</button>
            </div>
          </div>

        )}
      </div>
      <button type="button" className="ing-expand-btn" aria-expanded={expanded} aria-label={`${expanded?'Ocultar':'Mostrar'} perfil de ${ing.name}`} onClick={()=>setExpanded(!expanded)}>
        <span aria-hidden="true">{expanded?'−':'+'}</span>
      </button>
    </div>
  );
};

// Mezcla el EB teórico de an.eb con el EB real promedio de lotes históricos
// de la misma especie (historicalEBFor), ponderado por cuántos lotes reales
// hay (historical.weight, hasta 70%). Antes esta fórmula solo vivía inline
// en RecipeGauges y solo pintaba el gauge — el score del Perito (scoreAn)
// seguía usando an.eb puro, ignorando por completo los lotes reales que el
// usuario ya tenía registrados. Se extrajo aquí para reusarla también como
// override de scoreYield (ver ctx.blendedEB en scoring.js).
const blendEBWithHistory=(an,historical)=>{
  const hasHist=historical&&historical.n>0&&historical.avg!=null;
  return hasHist?(an.eb*(1-historical.weight)+historical.avg*historical.weight):an.eb;
};

// One forecast for Formulador, Perito and the presentation bridge. Preserve
// the existing central EB and carry the exact historical pool with its band.
const recipeEBForecast=(an,historical)=>{
  if(!an) return null;
  const value=blendEBWithHistory(an,historical);
  const history=historical?.n>0&&historical.weight>0?historical:null;
  const model=globalThis.SetasScoring.scoreRecipe(an,{...(history?{blendedEB:value}:{}),historyCalibration:history,__bridgeRecompute:true});
  return {...model.uncertainty.eb,value,history};
};

// Banda de EB que muestran todas las vistas: la de Escala B del pronóstico
// (scoring.js). analyze() calcula otra (ebLow/ebHigh por CV); no se muestra.
const ebBandFor=(an,forecast)=>{
  if(!an) return null;
  const f=forecast||recipeEBForecast(an,null);
  return f?{low:f.low,high:f.high}:{low:Math.round(an.eb),high:Math.round(an.eb)};
};

const storedPredictionError=rows=>{
  const comparable=rows.filter(t=>finiteEB(t.eb)!=null);
  if(!comparable.length) return null;
  const mae=comparable.reduce((sum,t)=>sum+Math.abs(t.ebReal-finiteEB(t.eb)),0)/comparable.length;
  return {mae:Math.round(mae*10)/10,n:comparable.length};
};

// ── Procedencia de las métricas de nutrientes (C:N, N, pH, digestibilidad) ──
// Las cuatro salen de analyze() en substrate-analysis.js: promedios ponderados
// de constantes del catálogo de insumos, nunca de un análisis del lote real.
// provenance.js ya declara ese vocabulario ('nutrient'); aquí solo se traduce
// la métrica a su valor del vocabulario y se pinta lo que describe() devuelve
// — nunca un nivel de confianza (estas métricas no tienen escala asociada) ni
// una palabra como "óptimo" inventada aquí. Mismo patrón de guardado que
// prov-eb/prov-costo (form-summary-strip, ~línea 13588/13610).
const NUTRIENT_METRIC_VOCAB=Object.freeze({cn:'catalog-lignocellulosic',n:'catalog-lignocellulosic',dig:'catalog-whole-mix',ph:'catalog-whole-mix-unbuffered'});
// La línea de procedencia se pinta con .os-provenance-line, que el DS compone
// en mayúsculas y ~11 px: es un pie de dato, no un párrafo. Medido en
// navegador, meter aquí el `detail` completo (109 caracteres en caps) hacía
// que la celda C:N de la franja midiera 141 px de alto en una columna de 144
// px de ancho. Así que la línea lleva el `label` y el `detail` va en el
// title; el texto largo se lee, al tamaño del resto, en la nota
// os-provenance-notice de abajo.
const procedenciaNutriente=(metrica)=>{
  const prov=typeof window!=='undefined'?window.SetasProvenance:null;
  const value=NUTRIENT_METRIC_VOCAB[metrica];
  const d=prov&&value?prov.describe({vocabulary:'nutrient',value}):null;
  if(!d) return {texto:'Calculado',title:null};
  return {texto:d.label,title:`${d.detail}. ${d.caveat}`};
};
// Sin fracción lignocelulósica (receta de puros aditivos), C:N y N salen en 0
// del motor — y 0 no es un valor, es la ausencia de uno (ver 'no-nutritive-matrix'
// en provenance.js, que devuelve null a propósito: falla cerrado). describe()
// no tiene detail/caveat que dar aquí, así que esta es la única línea de este
// módulo que compone un texto a mano en vez de citar describe() — porque no hay
// nada que citar, y decirlo es preferible a pintar "Calculado" sobre la nada.
const procedenciaSinMatrizNutritiva=()=>({texto:'Sin matriz nutritiva',title:'Esta receta no tiene fracción lignocelulósica: no hay carbono ni nitrógeno que ponderar, así que C:N y Nitrógeno no son 0, simplemente no existen para esta mezcla'});
// Nota compuesta para debajo de la rejilla .mgrid (data-testid="prov-nutrientes"):
// arma el texto a partir de detail/caveat de describe(), no de cadenas escritas
// a mano, para que si el vocabulario cambia la pantalla cambie con él.
const cap=(s)=>s?s.charAt(0).toUpperCase()+s.slice(1):s;
// ── Procedencia del costo y ausencia de objetivo ──
// El costo que muestran el Perito y el resumen es an.cost: SIEMPRE el precio de
// catálogo por kg seco. No hay objetivo de costo con fuente (knowledge_base/
// 07_business/pricing.md: costo por kg aún desconocido; la comparación válida
// es COP/kg vendible con lotes reales), así que la métrica no lleva calificación
// Óptimo/Ajustar — antes se juzgaba contra $800/$2.000, umbrales sin fuente que
// marcaban "Ajustar" en dos de cada tres recetas del catálogo.
const COST_NO_TARGET_TITLE='Sin objetivo de costo con fuente: la base de conocimiento aún no tiene costo por kg vendible de lotes reales. El valor sirve para comparar recetas entre sí.';
const procedenciaCosto=(cost,realCostPerKg)=>{
  const prov=typeof window!=='undefined'?window.SetasProvenance:null;
  const d=prov?prov.describe({vocabulary:'cost',value:'catalog'}):null;
  const base=d?`${d.label} · ${d.detail}`:'Precio de catálogo';
  const hayReal=realCostPerKg!=null&&Math.abs(realCostPerKg-Math.round(cost||0))>=20;
  return{texto:hayReal?`${base} · bodega: $${realCostPerKg.toLocaleString('es-CO')}/kg seco`:base,title:COST_NO_TARGET_TITLE};
};
const procedenciaNutrientesResumen=()=>{
  const prov=typeof window!=='undefined'?window.SetasProvenance:null;
  const ligno=prov?prov.describe({vocabulary:'nutrient',value:'catalog-lignocellulosic'}):null;
  const whole=prov?prov.describe({vocabulary:'nutrient',value:'catalog-whole-mix'}):null;
  const ph=prov?prov.describe({vocabulary:'nutrient',value:'catalog-whole-mix-unbuffered'}):null;
  if(!ligno||!whole||!ph) return 'Las cuatro métricas (C:N, Nitrógeno, pH, Digestibilidad) son calculadas.';
  return `${cap(ligno.caveat)}. C:N y Nitrógeno: ${ligno.detail}. pH y Digestibilidad: ${whole.detail}. pH: ${ph.caveat}.`;
};


// EB acumulada según oleadas a cosechar (flush-model.js, 2026-12-05, sin validar).
const SetasFlushModelApi=(typeof SetasFlushModel!=='undefined'?SetasFlushModel:(typeof require!=='undefined'?require('./flush-model.js'):null));

// MobileQuickJump se retiró — los chips de .builder-subnav (Ingredientes/Receta/
// Score·Perito/Batch/Tratamiento) ya cubren la misma navegación con destinos
// explícitos, sin duplicar el patrón con un botón flotante ambiguo.


// ── v4: INVENTARIO helpers ──
// Lecturas de bodega (stock y precio ponderado) duplicadas a propósito respecto a
// inventario.js (mismo patrón que MASS_BALANCE_TOL en firebase/db.js): el bundler de
// este .dc.html (dc-runtime, ver support.js) ejecuta este archivo dentro de un
// `new Function(...)` propio y no engancha de forma confiable los globals de un
// <script src> añadido a mano. inventario.js + inventario.test.js solo prueban estas
// dos lecturas — si cambias una, cambia la otra. No son la fuente de verdad del
// consumo: el plan y la asignación FIFO viven en launch-plan.js y el descuento
// idempotente por lote en inventory-consumption.js; la bodega de registro es
// localStorage sdp_lotes.
const stockActual=(ingredienteId,lotes)=>
  lotes.filter(l=>l.activo&&l.ingredienteId===ingredienteId)
       .reduce((s,l)=>s+(l.cantidadKgDisponible||0),0);

const precioPonderado=(ingredienteId,lotes)=>{
  const active=lotes.filter(l=>l.activo&&l.ingredienteId===ingredienteId&&l.cantidadKgDisponible>0);
  const totalKg=active.reduce((s,l)=>s+l.cantidadKgDisponible,0);
  if(!totalKg) return null;
  return active.reduce((s,l)=>s+l.precioPorKgCOP*l.cantidadKgDisponible,0)/totalKg;
};
// inventory-ledger.js (SetasInventoryLedger.availability) necesita
// SetasInventario.stockActual para calcular el físico — no se carga
// inventario.js por script aparte (colisionaría con el stockActual/
// precioPonderado de arriba, ya duplicados a propósito por la nota de
// arriba), así que este mismo bundle expone el global que ese módulo
// externo espera, con el mismo cálculo. Se hace aquí (escribiendo hacia
// afuera desde dentro de este runtime) y no al revés — el problema que
// describe la nota de arriba es leer un global ajeno desde acá, no
// publicar uno propio.
if(typeof globalThis!=='undefined'&&!globalThis.SetasInventario){
  globalThis.SetasInventario={stockActual,precioPonderado};
}

// Costo real de bodega en COP/kg de mezcla SECA (I6): los precios de lote son
// por kg tal cual se recibe, así que se pasan a base seca con la misma cuenta y
// el mismo tope de humedad que analyze() usa para an.cost — solo así las dos
// cifras se pueden comparar. null si ningún ingrediente tiene lote con precio.
const realCostPerKgSeco=(recipe,invLotes,ings)=>{
  if(!recipe||!recipe.length) return null;
  let known=false;
  const total=recipe.reduce((s,r)=>{
    const pp=precioPonderado(r.id,invLotes||[]);
    const g=(ings||[]).find(i=>i.id===r.id);
    if(pp!=null) known=true;
    const price=pp!=null?pp:(g?g.cost:0);
    const m=Math.min(0.92,Math.max(0,(Number(g?.moisture)||0)/100));
    return s+(price/(1-m))*(parseFloat(r.p)||0)/100;
  },0);
  return known?Math.round(total):null;
};

// Alias de claves del shell (species.yaml / KB) -> claves internas del SPP del simulador.
const SPP_KEY_ALIAS={
  pleurotus_ostreatus:'p_ostreatus_gris',
  pleurotus_djamor:'p_djamor_rosa',
  pleurotus_eryngii:'p_eryngii',
  hericium_erinaceus:'lions_mane',
  lentinula_edodes:'shiitake',
  ganoderma_lucidum:'reishi',
  flammulina_velutipes:'enoki',
  pholiota_nameko:'nameko',
};
const normSpp=k=>{ if(!k) return k; if(SPP[k]) return k; return SPP_KEY_ALIAS[k]||k; };

// HIST_SUB_NAME / HIST_SUB_TO_ING / historicalEBFor se eliminaron en 2026-08:
// calibraban contra el array `yields` del shell, que son 5 filas de demo
// inventadas (Setas OS v5.dc.html), presentadas en la UI como "lotes reales".
// La calibración vive ahora en historical-calibration.js y se alimenta de
// lotes de Bitácora con peso seco y cosechas registradas.

// ── Hybrid recipe-search adapter for the React simulator ───────────────────
// Keep the React call sites small while the legacy optimizer remains available
// only as a parity oracle in recipe-optimizer.test.js / parity tests.
const hybridRoleCaps=sp=>({
  base_carbono:100,
  suplemento_n:Number(sp?.supplementation_max)||20,
  suplemento_medio:Number(sp?.supplementation_max)||20,
  aditivo_ph:8,
  aditivo_estructura:15,
  aditivo_micronutriente:5,
  aireador:30,
});
const hybridIngredientCaps=(ings,sp)=>{
  // Dosis máximas documentadas en knowledge_base/02_substrates/supplementation.md
  // (CaCO₃ 0,5–1 %, yeso 1–2 % del peso seco); prevalecen sobre el tope de rol.
  // Aprobado 2026-12-05. Mismo mapa que KB_ADDITIVE_MAX_PCT en perito-advisor.js.
  const KB_ADDITIVE_MAX_PCT={carbonato_calcio:1,yeso:2};
  const caps={};const suppMax=Number(sp?.supplementation_max)||20;
  (ings||[]).forEach(g=>{
    if(g.role==='suplemento_n'||g.role==='suplemento_medio') caps[g.id]=suppMax;
    else if(g.role==='aditivo_ph') caps[g.id]=8;
    else if(g.role==='aditivo_estructura') caps[g.id]=15;
    else if(g.role==='aditivo_micronutriente') caps[g.id]=5;
    else if(g.role==='aireador') caps[g.id]=30;
    if(Number.isFinite(KB_ADDITIVE_MAX_PCT[g.id])) caps[g.id]=KB_ADDITIVE_MAX_PCT[g.id];
  });
  return caps;
};
const hybridSupplementPct=(rec,ings)=>{
  const byId=new Map((ings||[]).map(g=>[g.id,g]));
  return (rec||[]).reduce((sum,r)=>{
    const role=byId.get(r.id)?.role;
    return sum+((role==='suplemento_n'||role==='suplemento_medio')?(Number(r.p)||0):0);
  },0);
};
const runHybridRecipeSearch=({
  targetKey,
  recipe=[],
  invLotes=[],
  maxCost=0,
  ingredients=[],
  useStock=false,
  profileKey='produccion',
  stockMap={},
  lockedIds=[],
  // Objetivos por especie ya resueltos (SetasSpeciesTargets.applyToSpp). Sin
  // spp explícito se conserva el catálogo heredado para los llamadores viejos.
  spp=SPP,
  // Todas las candidatas permitidas (vista Mejor con Bodega); no altera ranked.
  includePool=false,
  // Kg secos del lote real: el costo FIFO se asigna sobre esta masa. Sin dato,
  // perito-scenarios usa 1 kg (comportamiento anterior).
  batchDryKg=null,
})=>{
  const engine=globalThis.SetasPeritoScenarios;
  if(!engine?.searchScenarios) throw new Error('SetasPeritoScenarios no disponible');
  const target=spp[targetKey];
  if(!target) return{ranked:[],pareto:[],recommended:[],noStock:false,diagnostics:{error:'Especie no encontrada'}};
  const stockIds = new Set([
    ...Object.keys(stockMap || {}).filter(k => Number(stockMap[k]) > 0),
    ...(invLotes || []).filter(l => l?.activo !== false && Number(l?.cantidadKgDisponible) > 0).map(l => l.ingredienteId)
  ]);
  const compatible = (ingredients || []).filter(g =>
    (!useStock || stockIds.has(g.id)) &&
    (!Array.isArray(g.cs) || g.cs.length === 0 || g.cs.includes(targetKey))
  );
  // Resolver la clase de cada candidato; no heredar la de la receta inicial.
  const analyzeAdapter=rec=>{
    const targets=globalThis.SetasSpeciesTargets||globalThis.SetasSpeciesTargetsApi;
    const candidateSpp=targets?.applyToSpp&&spp[targetKey]?.targets?targets.applyToSpp(spp,targetKey,rec,ingredients):spp;
    return analyze(rec,targetKey,ingredients,candidateSpp);
  };
  const scoreAdapter=(analysis,ctx)=>{
    const treatment=calcTreatment(analysis,targetKey,{...spp,[targetKey]:analysis.sp});
    return scoreAn(analysis,{
      treatment,
      recipe:ctx.recipe,
      stockIds:useStock?stockIds:undefined,
    });
  };
  return engine.searchScenarios({
    recipe,
    context:{sKey:targetKey,spp,stockIds,...(Number(batchDryKg)>0?{batchDryKg:Number(batchDryKg)}:{})},
    searchMode:'hybrid',
    targetKey,
    spp,
    ingredients:compatible,
    analyze:analyzeAdapter,
    score:scoreAdapter,
    history:[],
    generations:3,
    beamWidth:14,
    stepPct:4,
    useStock,
    stockIds,
    invLotes,
    stockMap,
    profileKey,
    maxCost,
    roleCaps:hybridRoleCaps(target),
    ingredientCaps:hybridIngredientCaps(compatible,target),
    lockedIds:new Set(lockedIds||[]),
    includePool,
  });
};
// ── Auto-mejorar: aplica en cadena (hasta maxIter pasos) el ajuste crítico o
//    de advertencia que más avanza — evalúa todos los ajustes accionables y
//    sus correcciones combinadas, y si ninguno avanza solo, pares de ajustes.
//    `spp` son los objetivos resueltos del Formulador: el
//    análisis y las cantidades de cada paso usan los mismos rangos que la UI
//    (sin él, analyze caería al SPP heredado y empujaría hacia su C:N ideal).
// `resolveSpp` (receta → objetivos) hace que cada paso use los objetivos de la
// receta en ese momento: aplicar un ajuste puede cambiar la clase de sustrato,
// y puntuar el paso siguiente con los rangos de la receta inicial lo aceptaría
// o rechazaría con el contexto equivocado. Sin él, `spp` fijo como antes.
// Progreso de Auto-mejorar: primero menos críticos, después más score. Con
// varios críticos, el tope de severidad deja el score igual al corregir solo
// uno, y la regla anterior ("solo si sube el score") se detenía ahí con la
// receta en "No ejecutar". Ahora un paso que quita un crítico sin bajar el
// score es progreso; uno que no quita críticos tiene que subir el score; uno
// que agrega críticos nunca se acepta.
const autoImproveIsBetter=(next,cur)=>(next.criticals<cur.criticals&&next.score>=cur.score)||(next.criticals===cur.criticals&&next.score>cur.score);
const AUTO_IMPROVE_PAIR_POOL=8;
const autoImproveOps=apply=>Array.isArray(apply)?apply:(apply?[apply]:[]);
const autoImproveRecipeDetailed=({recipe,sKey,ings,optimizerINGS,spp,resolveSpp=null,stockIds,lockedIds,useStock,usageCounts,histStats,maxIter=6})=>{
  const evaluate=createRecipeEvaluator({sKey,ings,spp,resolveSpp,stockIds,blendEB:a=>blendEBWithHistory(a,histStats),analyzeFn:analyze});
  const sppFor=r=>(typeof resolveSpp==='function'&&resolveSpp(r))||spp;
  // Mismo evaluador que el veredicto: el score de cada candidato es el que el
  // Perito mostrará después de aplicarlo.
  const progressOf=r=>{
    const e=evaluate(r);
    if(!e) return null;
    return{score:e.score,status:e.status,criticals:SetasScoring.assessSeverity(e.an).criticals};
  };
  let cur=recipe;
  let curP=progressOf(cur);
  const before=curP;
  const steps=[];
  if(!curP) return{recipe,steps,before:null,after:null};
  for(let i=0;i<maxIter;i++){
    const curSpp=sppFor(cur);
    const a=analyze(cur,sKey,ings,curSpp);
    if(!a) break;
    const o=generateOptimizer(a,sKey,stockIds,cur,optimizerINGS,lockedIds,blendEBWithHistory(a,histStats),useStock,undefined,curSpp,usageCounts,evaluate);
    const moves=[];
    o.items.filter(it=>it.priority==='critical'||it.priority==='warning').forEach(it=>{
      if(it.apply) moves.push({apply:it.apply,icons:[it.icon],labels:[it.label]});
      if(it.comboApply) moves.push({apply:it.comboApply,icons:[it.icon],labels:[it.comboLabel||it.label]});
    });
    if(!moves.length) break;
    let best=null;
    const tryMove=(apply,meta)=>{
      const next=applyOptToRecipe(cur,apply,lockedIds,optimizerINGS);
      const p=progressOf(next);
      if(p&&autoImproveIsBetter(p,curP)&&(!best||autoImproveIsBetter(p,best.after))) best={recipe:next,apply,after:p,...meta};
    };
    moves.forEach(m=>tryMove(m.apply,{icons:m.icons,labels:m.labels}));
    // Ningún ajuste suelto avanza: probar dos a la vez (p. ej. N y pH), que es
    // lo que hace falta cuando cada crítico por separado no cambia el score.
    if(!best){
      const pool=moves.slice(0,AUTO_IMPROVE_PAIR_POOL);
      for(let x=0;x<pool.length;x++) for(let y=0;y<pool.length;y++){
        if(x===y) continue;
        tryMove([...autoImproveOps(pool[x].apply),...autoImproveOps(pool[y].apply)],{icons:[...pool[x].icons,...pool[y].icons],labels:[...pool[x].labels,...pool[y].labels]});
      }
    }
    if(!best) break;
    steps.push({labels:best.labels,icons:best.icons,ingredientIds:[...new Set(autoImproveOps(best.apply).map(op=>op&&op.id).filter(Boolean))],before:curP,after:best.after});
    cur=best.recipe;
    curP=best.after;
  }
  return{recipe:cur,steps,before,after:curP};
};
const autoImproveRecipe=args=>autoImproveRecipeDetailed(args).recipe;
// ── Entradas del plan de lanzamiento compartidas por "Lanzar Lote" y
//    "Ejecutar Lote" (I4/I5). La humedad que el operador editó a mano manda;
//    si no la tocó, el objetivo resuelto de la especie. El spawn es grano
//    tal cual se recibe: bolsas × kg/bolsa × tasa dinámica de spawn.
const launchMoisture=({touched,manual,target})=>touched?manual:(target??manual??65);
const launchSpawn=(bags,kgPerBag,dynSpawn)=>dynSpawn?{ingredientId:'spawn_grano',kg:bags*kgPerBag*(dynSpawn/100)}:null;
// Resumen del descuento para el aviso de éxito (m2): con faltantes no se afirma
// que todo salió de bodega — solo se descontó lo disponible.
// Humedad dentro del objetivo (m3): rango resuelto de la especie cuando trae
// min y max; si no (heredado solo con ideal), el umbral histórico ≥67%.
const moistureInTargetRange=(h,m)=>(m?.min!=null&&m?.max!=null)?(h>=m.min&&h<=m.max):h>=67;
// Planificar RESERVA; el descuento ocurre al registrar "Preparar mezcla". Este
// resumen decía "fueron descontadas de Bodega", que ya no es verdad en este
// punto del flujo: el stock sigue entero y los kilos sólo están comprometidos.
const launchDiscountSummary=(plan,ings=[])=>{
  const sf=plan?.shortfalls||[];
  if(!sf.length) return 'Las materias primas quedaron reservadas en Bodega; se descontarán al registrar la mezcla.';
  const nameOf=id=>(ings||[]).find(g=>g.id===id)?.name||id;
  return `Se reservó lo disponible; faltaron: ${sf.map(x=>`${nameOf(x.ingredientId)} (${x.missing} ${x.unidad})`).join(', ')}.`;
};
const hybridOptimizerRow=(candidate,targetKey,ingredients,stockMap,profileKey,invLotes=[])=>{
  const an=candidate?.evaluation?.analysis;
  // an.sp trae los objetivos con los que se evaluó el candidato (spp de la búsqueda).
  const sp=an?.sp||SPP[targetKey];
  const profile=OPT_PROFILES[profileKey]||OPT_PROFILES.produccion;
  const speciesSupp=Number(sp?.supplementation_max)||20;
  const suppLimit=profile.maxSupp!=null?Math.min(speciesSupp,profile.maxSupp):speciesSupp;
  const suppPct=hybridSupplementPct(candidate?.recipe||[],ingredients);
  const maxKgWet=Object.keys(stockMap||{}).length&&candidate?.recipe?.length
    ?calcMaxBatchFromStock(candidate.recipe,stockMap,10,sp?.moisture?.ideal||65,ingredients)
    :null;
  return{
    recipe:candidate.recipe,
    an,
    score:Number(candidate.evaluation?.score)||0,
    status:candidate?.evaluation?.status||null,
    safetyStatus:candidate?.evaluation?.dimensions?.safety?.status||null,
    unpricedIds:SetasGeneratorPresentationApi.unpricedIds(candidate?.recipe||[],invLotes),
    riskScore:Number(candidate.evaluation?.riskScore??candidate.evaluation?.breakdown?.risk??50),
    maxKgWet,
    suppPct,
    suppOverLimit:suppPct>suppLimit,
    realCostKnown:!!an?.realCostKnown,
    evidenceClassification:candidate?.evaluation?.evidenceClassification||null,
    agronomicInsights:candidate?.agronomicInsights||[],
    scenario:candidate,
  };
};
const hybridOptimizerDiag=(out,targetKey,ingredients,useStock,invLotes,profileKey,spp=SPP)=>{
  const stockIds=new Set((invLotes||[]).filter(l=>l?.activo&&Number(l.cantidadKgDisponible)>0).map(l=>l.ingredienteId));
  const pool=useStock
    ?(ingredients||[]).filter(g=>stockIds.has(g.id))
    :(ingredients||[]).filter(g=>!Array.isArray(g.cs)||g.cs.length===0||g.cs.includes(targetKey));
  const compatible=g=>!Array.isArray(g.cs)||g.cs.length===0||g.cs.includes(targetKey);
  const bases=pool.filter(g=>g.role==='base_carbono'&&compatible(g)&&Number(g.cn)>0&&Number(g.n)>0);
  const supps=pool.filter(g=>(g.role==='suplemento_n'||g.role==='suplemento_medio')&&compatible(g)&&Number(g.cn)>0&&Number(g.n)>0);
  const aers=pool.filter(g=>g.role==='aireador');
  return{
    stockIds:stockIds.size,
    poolSize:pool.length,
    bases:bases.length,
    supps:supps.length,
    aers:aers.length,
    tried:Number(out?.explored)||0,
    structuralGenerated:Number(out?.structural?.generated??-1),
    resultsRaw:Number(out?.diagnostics?.allowedCount??out?.ranked?.length??0),
    suppLimit:Number(out?.profile?.maxSupp??spp[targetKey]?.supplementation_max??20),
    profileKey,
    targetKey,
    baseNames:bases.map(g=>g.name),
    suppNames:supps.map(g=>g.name),
    rejectionReasons:out?.diagnostics?.rejectionReasons||[],
    baselineFailures:out?.diagnostics?.baselineFailures||[],
  };
};
const describeSearchRejection=(code,ingredients=INGS)=>{
  const [kind,id]=String(code).split(':');
  const name=ingredients.find(g=>g.id===id)?.name||id;
  return ({
    maxCost:'Supera el costo máximo de insumos por kg seco. Aumentar el límite o buscar insumos de menor costo.',
    maxSupp:'Supera la suplementación permitida por especie y perfil. Revisar las bases o reducir el suplemento.',
    maxCafe:'Supera el límite de café del perfil. Reducir su proporción.',
    locked:'No conserva los porcentajes fijados. Revisar los bloqueos de la receta activa.',
    stock:'Incluye ingredientes sin existencias. Revisar Bodega o cambiar el origen a Catálogo.',
    mass_balance:'No cierra el balance de masa. Revisar la composición.',
    analysis:'No se pudo analizar la composición. Revisar los datos de los ingredientes.',
    ingredient:`${name}: supera el máximo permitido para este ingrediente.`,
    role:`Supera el máximo del rol ${id}. Revisar la distribución de ingredientes.`,
    ingredient_unknown:`${name}: no está disponible en el catálogo de búsqueda.`,
    species_incompatible:`${name}: no es compatible con la especie seleccionada.`,
  })[kind]||`Restricción de búsqueda: ${code}.`;
};

// Traduce setas.historical-evidence.v1 (production-learning-bridge.js) a texto
// para el Perito. No deriva ni recalcula evidencia — solo lee lo que el bridge
// ya adjuntó al resultado de searchScenarios(). La confianza nunca se redondea
// hacia arriba: cycle-evidence.js buildHistoricalEvidence() topa esta escala en
// 'medium' (ver ADR-0004) — un solo ciclo observacional jamás se muestra como
// hecho establecido.
const PERITO_EVIDENCE_CONFIDENCE_LABEL={low:'baja',medium:'media'};
const describePeritoEvidence=(evidence)=>{
  const sampleSize=evidence?.summary?.sampleSize||0;
  const exclusions=evidence?.summary?.excludedRecords>0 ? describeHistory({eligibleN:sampleSize,excludedN:evidence.summary.excludedRecords,exclusionReasons:evidence.summary.exclusionReasons}) : null;
  if(!evidence||sampleSize===0) return{hasEvidence:false,sampleSize:0,exclusions};
  return{
    hasEvidence:true,
    exclusions,
    sampleSize,
    recordsWithEnvironment:evidence.summary?.recordsWithEnvironment||0,
    confidenceLabel:PERITO_EVIDENCE_CONFIDENCE_LABEL[evidence.confidence]||evidence.confidence,
  };
};

// Vive en thermal-label.js: QR en SVG, especificaciones por tamaño de etiqueta
// y dibujo en canvas para compartir. El componente React está en views/thermal-label-card.jsx.
const SetasThermalLabelApi=(typeof SetasThermalLabel!=='undefined'?SetasThermalLabel:(typeof require!=='undefined'?require('./thermal-label.js'):null));
const {generateQrSvgDataUrl,THERMAL_WORDMARK_URL,loadThermalWordmark,formatThermalDate,thermalVerticalText,thermalCardTypeVars,buildThermalShareCanvas}=SetasThermalLabelApi;


const FORM_DRAFT_KEY='setas_formulator_draft_v1';
const readFormDraft=()=>{
  try{
    const raw=localStorage.getItem(FORM_DRAFT_KEY);
    if(!raw) return null;
    const draft=JSON.parse(raw);
    if(!draft||draft.version!==1||!Array.isArray(draft.recipe)) return null;
    const validIds=new Set(INGS.map(g=>g.id));
    const seenIds=new Set();
    const recipe=draft.recipe
      .filter(r=>{
        if(!r||!validIds.has(r.id)||seenIds.has(r.id)||!Number.isFinite(Number(r.p))) return false;
        seenIds.add(r.id);
        return true;
      })
      .map(r=>({id:r.id,p:Math.max(0,Math.min(100,Number(r.p)))}));
    if(!recipe.length) return null;
    const sKey=SPP[draft.sKey]?draft.sKey:'p_ostreatus_gris';
    const recipeIds=new Set(recipe.map(r=>r.id));
    return{
      recipe,
      sKey,
      hasPickedSpecies:draft.hasPickedSpecies===true&&!!SPP[draft.sKey],
      lockedIds:Array.isArray(draft.lockedIds)?draft.lockedIds.filter(id=>recipeIds.has(id)):[],
      saveName:typeof draft.saveName==='string'?draft.saveName.slice(0,60):'',
    };
  }catch(e){return null;}
};

/**
 * Suscribe la app al puente de telemetría y al motor de anomalías, y devuelve
 * un estado listo para render: métricas por sala, series para las curvas,
 * alertas activas y estado de conexión.
 *
 * El refresco es por tick de 2 s y no por lectura: con tres salas publicando
 * cuatro métricas cada 5 s, renderizar en cada lectura repinta el cockpit ~144
 * veces por minuto para mover una curva dos píxeles. El tick agrupa, y la firma
 * evita incluso ese render cuando de verdad no cambió nada.
 */

let _fieldDbPromise = null;
const getFieldDb = () => {
  if (_fieldDbPromise) return _fieldDbPromise;
  const queue = typeof window !== 'undefined' ? window.SetasFieldEventQueue : null;
  if (!queue || typeof queue.initializeQueue !== 'function') {
    return Promise.reject(new Error('field_event_queue_unavailable: SetasFieldEventQueue no cargado'));
  }
  _fieldDbPromise = queue.initializeQueue().catch(err => {
    _fieldDbPromise = null;
    throw err;
  });
  return _fieldDbPromise;
};

// Servidor de aceptación simulado. acceptFieldEvent exige el plan Blaze y el
// proyecto sigue en Spark, así que el prototipo ejercita el ciclo completo
// contra un simulacro que respeta el mismo contrato de idempotencia. Los
// recibos que emite llevan `simulated`, y la hoja de acción los rotula como
// tales: el operario nunca debe leer un simulacro como confirmación real.
// El rol que gobierna las transiciones sale de `usuarios/{uid}.rol` del usuario
// autenticado, traducido con la tabla compartida — la misma que aplica
// acceptFieldEvent. Antes se derivaba de props.isAdmin, que viene del selector
// de operario del encabezado y no de la sesión de Firebase: un operario veía
// ofrecidas acciones de cuarentena que el servidor rechazaba.
let _fieldRolePromise = null;
let _fieldRoleUid = null;
const getFieldOperatorRole = () => {
  const fb = typeof window !== 'undefined' ? window.SetasFirebase : null;
  const contracts = typeof window !== 'undefined' ? window.SetasFieldEventContracts : null;
  const uid = fb && fb.auth && fb.auth.currentUser ? fb.auth.currentUser.uid : null;
  if (!fb || !contracts || !uid) { _fieldRolePromise=null; _fieldRoleUid=null; return Promise.resolve('operario'); }
  if (_fieldRolePromise && _fieldRoleUid===uid) return _fieldRolePromise;
  _fieldRoleUid=uid;

  _fieldRolePromise = (async () => {
    try {
      const { doc, getDoc } = await import('./vendor/firebase/firebase-firestore.js');
      const snap = await getDoc(doc(fb.db, 'usuarios', uid));
      return contracts.mapWorkflowRole(snap.exists() ? snap.data().rol : null);
    } catch (e) {
      // Mínimo privilegio si no se puede leer: mejor ofrecer de menos que
      // ofrecer acciones que el servidor va a rechazar.
      return 'operario';
    }
  })();
  return _fieldRolePromise;
};

let _fieldMock = null;
const getFieldMockTransport = () => {
  if (_fieldMock) return _fieldMock;
  const mod = typeof window !== 'undefined' ? window.SetasFieldEventMockTransport : null;
  if (!mod || typeof mod.createMockTransport !== 'function') return null;
  _fieldMock = mod.createMockTransport();
  return _fieldMock;
};

// El simulacro sólo se usa si alguien lo pide explícitamente (banco de pruebas,
// demo sin sesión). Nunca como respaldo silencioso: si el transporte real
// fallara y el simulacro lo tapara, la hoja diría "confirmado" sin que el
// servidor tenga nada, que es exactamente la mentira que este cuaderno existe
// para evitar.
const fieldMockRequested = () =>
  typeof window !== 'undefined' && window.__setasFieldMockSync === true;

let _fieldCallable = null;
const getFieldCallableTransport = () => {
  if (_fieldCallable) return _fieldCallable;
  const mod = typeof window !== 'undefined' ? window.SetasFieldEventCallableTransport : null;
  const fb = typeof window !== 'undefined' ? window.SetasFirebase : null;
  const projectId = fb && fb.app && fb.app.options && fb.app.options.projectId;
  if (!mod || typeof mod.createCallableTransport !== 'function' || !fb || !fb.auth || !projectId) return null;

  _fieldCallable = mod.createCallableTransport({
    projectId,
    getIdToken: () => {
      const user = fb.auth.currentUser;
      if (!user) return Promise.reject(new Error('sin sesión activa'));
      return user.getIdToken();
    },
  });
  return _fieldCallable;
};

// Devuelve { transport, simulated }. `simulated` gobierna el rótulo de la hoja.
const getFieldSyncTransport = () => {
  if (fieldMockRequested()) {
    const mock = getFieldMockTransport();
    return mock ? { transport: mock.transport, simulated: true } : null;
  }
  const real = getFieldCallableTransport();
  return real ? { transport: real, simulated: false } : null;
};

const readQueueEntry = (db, eventId) => new Promise((resolve) => {
  try {
    const req = db.transaction('queue_entries', 'readonly').objectStore('queue_entries').get(eventId);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => resolve(null);
  } catch (e) { resolve(null); }
});

/**
 * Empuja los eventos pendientes de la cuenta y refresca la entrada de cola.
 * Un fallo aquí no es un error del operario: el evento ya está guardado en el
 * equipo y el motor lo reintentará, así que se refleja el estado y no se lanza.
 */
const runFieldSync = async (db, accountId, eventId, setQueueEntry) => {
  try {
    const sync = typeof window !== 'undefined' ? window.SetasFieldEventSync : null;
    const chosen = getFieldSyncTransport();
    if (!db || !sync || !chosen || typeof sync.createSyncEngine !== 'function') return;

    const engine = sync.createSyncEngine({ db, accountId, transport: chosen.transport });
    await engine.syncOnce();
  } catch (e) {
    // Silencio deliberado: el estado real lo cuenta la entrada de cola.
  }
  if (typeof setQueueEntry === 'function' && db && eventId) {
    setQueueEntry(await readQueueEntry(db, eventId));
  }
};


function SimuladorShell(props){
  const [localWriteFailure,setLocalWriteFailure]=useState(lastLocalWriteFailure);
  useEffect(()=>{
    const onFailure=e=>setLocalWriteFailure(e.detail);
    window.addEventListener('setas-local-write-failed',onFailure);
    setLocalWriteFailure(lastLocalWriteFailure);
    return()=>window.removeEventListener('setas-local-write-failed',onFailure);
  },[]);
  const initialFormDraft=useMemo(()=>readFormDraft(),[]);
  const [serverClimateFeed,setServerClimateFeed]=useState({records:[],loading:true,error:'',fromCache:true});
  const [serverClimateRetry,setServerClimateRetry]=useState(0);
  useEffect(()=>{
    let unsubscribe=null;
    const start=()=>{
      if(unsubscribe||!window.SetasDB?.subscribeClimateAlerts) return;
      setServerClimateFeed({records:[],loading:true,error:'',fromCache:true});
      unsubscribe=window.SetasDB.subscribeClimateAlerts(
        result=>setServerClimateFeed({...result,loading:false,error:''}),
        error=>setServerClimateFeed({records:[],loading:false,error:error?.code||'unavailable',fromCache:true}));
    };
    window.addEventListener('setas-db-ready',start);start();
    return()=>{window.removeEventListener('setas-db-ready',start);if(unsubscribe)unsubscribe();};
  },[serverClimateRetry]);
  const [bridgeOpen,setBridgeOpen]=useState(true);
  // Oculta la barra fija de especie al bajar (deja más alto útil en mobile, donde
  // ya compite con el rail inferior) y la reaparece al subir o cerca del tope.
  const [bridgeHidden,setBridgeHidden]=useState(false);
  useEffect(()=>{
    const scroller=document.querySelector('.app-main')||window;
    let lastY=scroller===window?window.scrollY:scroller.scrollTop;
    let raf=null;
    const onScroll=()=>{
      if(raf) return;
      raf=requestAnimationFrame(()=>{
        raf=null;
        const y=scroller===window?window.scrollY:scroller.scrollTop;
        const delta=y-lastY;
        if(y<80) setBridgeHidden(false);
        else if(delta>16) setBridgeHidden(true);
        else if(delta<-8) setBridgeHidden(false);
        lastY=y;
      });
    };
    scroller.addEventListener('scroll',onScroll,{passive:true});
    return ()=>{scroller.removeEventListener('scroll',onScroll);if(raf) cancelAnimationFrame(raf);};
  },[]);
  // Mismo breakpoint que el rail mobile del shell (.dc.html, 859px). Decide si
  // Batch Detail monta la superficie mobile canónica (una columna, progressive
  // disclosure) o la vista de escritorio existente — nunca ambas a la vez.
  const [isMobileViewport,setIsMobileViewport]=useState(()=>typeof window!=='undefined'&&window.innerWidth<=859);
  useEffect(()=>{
    if(typeof window==='undefined'||typeof window.matchMedia!=='function') return;
    const mq=window.matchMedia('(max-width:859px)');
    const handler=e=>setIsMobileViewport(e.matches);
    if(mq.addEventListener) mq.addEventListener('change',handler); else mq.addListener(handler);
    return ()=>{ if(mq.removeEventListener) mq.removeEventListener('change',handler); else mq.removeListener(handler); };
  },[]);
  const [hasPickedSpecies,setHasPickedSpecies]=useState(()=>{
    try{
      const p=normSpp(props.preselectSpecies);
      if(p&&SPP[p]) return true;
      const pre=normSpp(localStorage.getItem('sim_preselect_spp'));
      if(pre&&SPP[pre]) return true;
    }catch(e){}
    return initialFormDraft?.hasPickedSpecies||false;
  });
  const [sKey,setSKeyRaw]=useState(()=>{
    try{
      const p=normSpp(props.preselectSpecies);
      if(p&&SPP[p]) return p;
      const pre=normSpp(localStorage.getItem('sim_preselect_spp'));
      if(pre&&SPP[pre]){removeLocal('sim_preselect_spp');return pre;}
    }catch(e){}
    return initialFormDraft?.sKey||'p_ostreatus_gris';
  });
  const setSKey=(k)=>{setHasPickedSpecies(true);setSKeyRaw(k);};
  const [catalogModalOpen,setCatalogModalOpen]=useState(false);
  const [sppPickerOpen,setSppPickerOpen]=useState(true); // legacy — kept for compat
  const [recipe,setRecipe]=useState(()=>initialFormDraft?.recipe||[]);
  const [search,setSearch]=useState('');
  const [cat,setCat]=useState('all');
  const [numBags,setNumBags]=useCaptureDraft('prodBags',6);
  const [kgBag,setKgBag]=useCaptureDraft('prodKg',1.5);
  const [spawnCost,setSpawnCost]=useState(12000);
  const [showOpt,setShowOpt]=useState(false);
  const [hObj,setHObj]=useCaptureDraft('prodH',67);
  const [showGuide,setShowGuide]=useState(false);
  const [showBatch,setShowBatch]=useState(false);
  const [saved,setSaved]=useState([]);
  const [saveName,setSaveName]=useState(()=>initialFormDraft?.saveName||'');
  const [showSaved,setShowSaved]=useState(false);
  const [flash,setFlash]=useState(false);
  const [saveSyncErr,setSaveSyncErr]=useState('');
  const [loteSyncErr,setLoteSyncErr]=useState('');
  const [cmpRecipe,setCmpRecipe]=useState([]);
  const [cmpKey,setCmpKey]=useState('p_ostreatus_gris');
  const [tab,setTab]=useState(()=>{
    try{
      const navigation=window.SetasOSNavigation;
      const requested=new URLSearchParams(window.location.search).get('view');
      return navigation?navigation.normalizeView(requested,'home'):(requested||'home');
    }catch(e){return'home';}
  });
  const TAB_LABELS={home:'Hoy',inicio:'Inicio',catalogo:'Catálogo & Recetario',formular:'Formular',inventario:'Bodega',produccion:'Preparar mezcla',schedule:'Cronograma',clima:'Cámaras & IoT',bitacora:'Bitácora',metricas:'Métricas',bioCheck:'Bio-Check',labExtraction:'Laboratorio'};
  const NAV_GROUPS=[
    {key:'inicio',label:'Inicio',tabs:['home','inicio'],icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M3 11l9-7 9 7M5 10v10h14V10"/></svg>},
    {key:'recetas',label:'Formular',tabs:['catalogo','formular'],icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 15h9"/></svg>},
    {key:'produccion',label:'Producción',tabs:['produccion','inventario','schedule'],icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M3 21V9l9-6 9 6v12M3 21h18M9 21v-6h6v6"/></svg>},
    {key:'clima',label:'Cámaras & IoT',tabs:['clima'],icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="3" y="6" width="14" height="12" rx="2"/><path d="m17 10 4-2v8l-4-2M7 10h6M7 14h4"/></svg>},
    {key:'registro',label:'Bitácora',tabs:['bitacora','metricas'],icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M5 4h14v16H5zM9 4V2h6v2M8 10h8M8 14h8M8 18h5"/></svg>},
    {key:'lab',label:'Laboratorio',tabs:['labExtraction','bioCheck'],icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M6 2v6l-4 8a2 2 0 0 0 2 3h16a2 2 0 0 0 2-3l-4-8V2M6 2h12M9 14h6"/></svg>}
  ];
  const TAB_PAGE_TITLES={home:'Hoy',inicio:'Inicio',catalogo:'Catálogo de especies & Recetario',formular:'Formulador de receta',inventario:'Bodega',produccion:'Preparar mezcla',schedule:'Cronograma de cultivo',clima:'Cámaras & Telemetría IoT',bitacora:'Bitácora de pruebas',metricas:'Métricas de cultivo',bioCheck:'Checklist Digital de Bioseguridad',labExtraction:'Laboratorio de Extracciones & Tinturas'};
  const [homeDashboard,setHomeDashboard]=useState('today');
  const [mode,setMode]=useState('receta');
  const RECETA_TABS=['catalogo','formular'];
  // Etiqueta sobre el título de página: nombra el área de trabajo, no un genérico.
  const PAGE_EYEBROWS={catalogo:'Especies',formular:'Receta',inventario:'Bodega',produccion:'Producción',schedule:'Planificación',clima:'Salas',bitacora:'Registro',metricas:'Registro',bioCheck:'Bioseguridad',labExtraction:'Laboratorio'};
  const CULTIVO_TABS=['inventario','produccion','schedule','clima','bitacora','metricas','labExtraction','bioCheck'];
  const TAB_ALIASES={optimizar:'formular',dashboard:'catalogo'};
  const applyTab=t=>{
    t=TAB_ALIASES[t]||t;
    try{t=window.SetasOSNavigation?.normalizeView(t,'home')||'home';}catch(e){}
    setTab(t);
    setMode(RECETA_TABS.includes(t)?'receta':'cultivo');
    return t;
  };
  const goTab=t=>{
    const next=applyTab(t);
    try{
      const navigation=window.SetasOSNavigation;
      if(navigation) navigation.navigate(window,next);
      else {const url=new URL(window.location.href);url.searchParams.set('view',next);window.history.pushState(null,'',url);}
    }catch(e){}
    if(typeof props.onTabChange==='function')props.onTabChange(next);
  };
  useEffect(()=>{
    const onPop=()=>{
      try{
        const navigation=window.SetasOSNavigation;
        applyTab(navigation?navigation.readLocation(window.location).view:(new URLSearchParams(window.location.search).get('view')||'home'));
      }catch(e){}
    };
    window.addEventListener('popstate',onPop);
    return()=>window.removeEventListener('popstate',onPop);
  },[]);
  useEffect(()=>{ if(props.tab) applyTab(props.tab); },[props.tab, props.tabNonce]);
  const _preInit=useRef(true);
  useEffect(()=>{
    if(_preInit.current){ _preInit.current=false; return; }
    const k=normSpp(props.preselectSpecies);
    if(k&&SPP[k]){ setSKey(k); goTab('formular'); }
  },[props.preselectSpecies, props.preselectNonce]);
  const [schDate,setSchDate]=useState((()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;})());
  const [schKey,setSchKey]=useState('p_ostreatus_gris');
  const [normMode,setNormMode]=useState(false);
  const [coFormMode,setCoFormMode]=useState(false);
  const [coSpecConfig,setCoSpecConfig]=useState({p_ostreatus_gris:60,p_djamor_rosa:40});
  const [vegPrice,setVegPrice]=useState(null);
  const [priceOverrides,setPriceOverrides]=useState({});
  const [showPrices,setShowPrices]=useState(false);
  const [invBase,setInvBase]=useState('');
  const [invSupp,setInvSupp]=useState('');
  const [invAer,setInvAer]=useState('');
  const [invMin,setInvMin]=useState(3);
  const [invAerPct,setInvAerPct]=useState(10);
  const [invTargetCN,setInvTargetCN]=useState(35);
  const [invResult,setInvResult]=useState(null);
  const [dashFilter,setDashFilter]=useState('all');

// --------------------------------------------------------------------------
// Flush Forecast & B2B Sales Forecast Engine Integration
// --------------------------------------------------------------------------
// Identifier used by UI to reference the schedule tab.
const schTab = 'schedule';

// Default / fallback flush percentages (0.6, 0.3, 0.1)
const flush1 = 0.6;
const flush2 = 0.3;
const flush3 = 0.1;

// Badges for UI coverage status
const superavitBadge = 'ok';
const deficitBadge = 'error';
const coberturaBadge = 'warn';

  const [schSubTab,setSchSubTab]=useState('cronograma');
  const [schTemp,setSchTemp]=useState(16);
  const [fcBags,setFcBags]=useState(100);
  const [fcKgBag,setFcKgBag]=useState(1.5);
  const [fcMoisture,setFcMoisture]=useState(65);
  const [fcDeficitTarget,setFcDeficitTarget]=useState(25);

  const [lockedIds,setLockedIds]=useState(()=>initialFormDraft?.lockedIds||[]);
  const [balanceMode,setBalanceMode]=useState('proportional');
  // v3 new state
  const [pantryIds,setPantryIds]=useState([]);
  const [showCompatOnly,setShowCompatOnly]=useState(false);
  const [disabledIngIds,setDisabledIngIds]=useState([]);
  const toggleDisabledIng=(id)=>setDisabledIngIds(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id]);
  const [justAddedIds,setJustAddedIds]=useState([]);
  const flashAdded=(id)=>{setJustAddedIds(p=>[...p,id]);setTimeout(()=>setJustAddedIds(p=>p.filter(x=>x!==id)),650);};
  const [optTarget,setOptTarget]=useState(sKey||'p_ostreatus_gris');
  React.useEffect(()=>{setOptTarget(sKey);setOptResults(null);},[sKey]);
  const [optMaxCost,setOptMaxCost]=useState(0);
  const [optResults,setOptResults]=useState(null);
  const [optRunning,setOptRunning]=useState(false);
  const [generatorStatus,setGeneratorStatus]=useState('');
  const [generatorFocusTarget,setGeneratorFocusTarget]=useState(null);
  const [optProfile,setOptProfile]=useState('produccion');
  const activeGeneratorResults=optResults?.[optProfile]||[];
  const activeGeneratorError=optResults?.[`_diag_${optProfile}`]?.diag?.error;
  const generatorDisplayStatus=!optResults?generatorStatus:activeGeneratorError
    ?'No se pudieron calcular escenarios. Revisar el diagnóstico del Generador.'
    :optResults.noStock?'No hay ingredientes en stock registrados. Agregarlos en Bodega.'
    :activeGeneratorResults.length?(()=>{const p=SetasGeneratorPresentationApi.partitionRows(activeGeneratorResults);return SetasGeneratorPresentationApi.generatorHeadline({viable:p.viable.length,blocked:p.blocked.length,profileLabel:OPT_PROFILES[optProfile]?.label||optProfile});})()
    :`No hay combinaciones válidas para ${OPT_PROFILES[optProfile]?.label||optProfile}. Revisar el diagnóstico del Generador.`;
  const [showQrSheet,setShowQrSheet]=useState(false);
  const [qrSelectedLoteId,setQrSelectedLoteId]=useState('');
  const [showFieldActionModal,setShowFieldActionModal]=useState(false);
  const [fieldDb,setFieldDb]=useState(null);
  useEffect(()=>{
    let active=true;
    getFieldDb().then(d=>{if(active)setFieldDb(d);}).catch(()=>{});
    if (typeof window !== 'undefined' && !('BarcodeDetector' in window)) {
      const prewarm = () => { loadJsQR().catch(() => {}); };
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(prewarm, { timeout: 3000 });
      } else {
        setTimeout(prewarm, 1500);
      }
    }
    return ()=>{active=false;};
  },[]);
  // Bolsa concreta leída del QR, cuando la etiqueta escaneada es de bolsa y no de lote.
  const [qrScannedBagId,setQrScannedBagId]=useState('');
  const [isCameraActive,setIsCameraActive]=useState(false);
  // El render de la captura rápida lee cameraError; sin este estado el modal
  // entero reventaba con ReferenceError al abrirse y no se escaneaba nada.
  const [cameraError,setCameraError]=useState('');
  const [manualScanCode,setManualScanCode]=useState('');
  const [showEsp32ConfigModal,setShowEsp32ConfigModal]=useState(false);
  const [showAutoclaveModal, setShowAutoclaveModal] = useState(false);
  const [autoclaveHoldMin, setAutoclaveHoldMin] = useState(90);
  const [autoclaveGaugePsi, setAutoclaveGaugePsi] = useState(19.04);
  const [autoclaveBagKg, setAutoclaveBagKg] = useState(2.0);
  const [autoclaveMoisturePct, setAutoclaveMoisturePct] = useState(65);

  const [showCoCultivationModal, setShowCoCultivationModal] = useState(false);
  const [coCultSelectedSpecies, setCoCultSelectedSpecies] = useState(['orellana_gris', 'seta_cardo']);

  const [showPostHarvestModal, setShowPostHarvestModal] = useState(false);
  const [postHarvestSelectedSpecies, setPostHarvestSelectedSpecies] = useState('orellana_gris');
  const [postHarvestTemp, setPostHarvestTemp] = useState(4.0);
  const [postHarvestRh, setPostHarvestRh] = useState(92);
  const [postHarvestBatchKg, setPostHarvestBatchKg] = useState(15.0);
  const [postHarvestPackaged, setPostHarvestPackaged] = useState(true);
  const videoRef = React.useRef(null);
  const scannerIntervalRef = React.useRef(null);
  // Canvas fuera de pantalla para el respaldo jsQR — nunca se monta en el DOM,
  // solo sirve para volcar cada fotograma del <video> y leer sus píxeles.
  const qrCanvasRef = React.useRef(null);
  // El stream vive en su propia ref y no colgado del <video>: al cerrar la hoja
  // React ya desmontó el elemento, y sin esta ref la cámara del teléfono se
  // quedaba encendida con el modal cerrado.
  const cameraStreamRef = React.useRef(null);
  // Invariante de seguridad contra carreras asíncronas de la cámara:
  // A lo sumo un payload decodificado puede transicionar la UI de activa a resuelta.
  const scanResolvingRef = React.useRef(false);
  const isDecodingPausedRef = React.useRef(false);
  const isSavingHarvestRef = React.useRef(false);
  const [qrScanMode, setQrScanMode] = useState('round'); // 'round' | 'harvest' | 'sweep'
  const [harvestActiveCrate, setHarvestActiveCrate] = useState(null);
  const [harvestGrossInput, setHarvestGrossInput] = useState('');
  const [harvestTareInput, setHarvestTareInput] = useState('');
  const [harvestTareSource, setHarvestTareSource] = useState('unverified');
  const [harvestFlush, setHarvestFlush] = useState(1);
  const EMPTY_HARVEST_QUALITY = { pesoPrimera: '', pesoSegunda: '', pesoDescarte: '', firmeza: '', defectosCampo: [], defectosEvaluados: null };
  const [harvestQuality, setHarvestQuality] = useState(EMPTY_HARVEST_QUALITY);
  const [harvestError, setHarvestError] = useState('');
  const [harvestSessionStats, setHarvestSessionStats] = useState({ count: 0, totalNetGrams: 0, totalGrossGrams: 0 });
  const [sweepQueue, setSweepQueue] = useState([]);
  const [sweepRiskModalOpen, setSweepRiskModalOpen] = useState(false);
  const [sweepRiskType, setSweepRiskType] = useState('micelio_debil');
  const [sweepRiskNota, setSweepRiskNota] = useState('');
  const [sweepStatusBanner, setSweepStatusBanner] = useState('');

  const playSweepBeep = (freq = 880, durationMs = 100) => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!window.__setasAudioCtx) window.__setasAudioCtx = new AudioCtx();
      const ctx = window.__setasAudioCtx;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (durationMs / 1000));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (durationMs / 1000));
    } catch (e) {}
  };
  const triggerHaptic = (pattern = [50]) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(pattern);
      }
    } catch (e) {}
  };

  const stopCameraScanner = () => {
    setIsCameraActive(false);
    isDecodingPausedRef.current = false;
    if (scannerIntervalRef.current) {
      clearInterval(scannerIntervalRef.current);
      scannerIntervalRef.current = null;
    }
    const stream = cameraStreamRef.current;
    if (stream && typeof stream.getTracks === 'function') {
      stream.getTracks().forEach(t => t.stop());
    }
    cameraStreamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  // Apagar la cámara si el componente se va sin pasar por el botón de cerrar.
  useEffect(() => () => {
    if (scannerIntervalRef.current) clearInterval(scannerIntervalRef.current);
    const stream = cameraStreamRef.current;
    if (stream && typeof stream.getTracks === 'function') stream.getTracks().forEach(t => t.stop());
    cameraStreamRef.current = null;
  }, []);

  // Formatos que el navegador sabe decodificar de verdad. Chrome expone
  // BarcodeDetector con la lista vacía en algunos escritorios: comprobar sólo
  // que el constructor existe deja la cámara encendida sin leer nunca nada.
  // Si getSupportedFormats() falla, NO asumir que sí hay soporte (eso dejaba
  // la cámara "escaneando" para siempre sin detectar nada ni avisar) — caer
  // al respaldo jsQR es la opción segura.
  const detectQrSupport = async () => {
    // En WebKit/Safari (iOS/iPadOS y Safari macOS), BarcodeDetector es experimental
    // y falla al procesar HTMLVideoElement (lanza excepciones o devuelve vacío).
    // jsQR sobre canvas es el motor probado y 100% fiable en WebKit.
    if (typeof navigator !== 'undefined') {
      const isWebKit = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ||
        (/Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent));
      if (isWebKit) return false;
    }
    if (typeof window === 'undefined' || !('BarcodeDetector' in window)) return false;
    try {
      const formats = await window.BarcodeDetector.getSupportedFormats();
      return Array.isArray(formats) ? formats.includes('qr_code') : true;
    } catch (e) {
      return false;
    }
  };

  // setIsCameraActive(true) sólo pide el render; el <video> aparece un tick
  // después. Esperar a la ref evita el fotograma en negro cuando el permiso ya
  // estaba concedido y getUserMedia resuelve de inmediato.
  const attachCameraStream = async (stream) => {
    for (let i = 0; i < 40 && !videoRef.current; i++) {
      await new Promise(resolve => setTimeout(resolve, 25));
    }
    if (!videoRef.current) return false;
    const v = videoRef.current;
    v.srcObject = stream;
    // Atributos DOM críticos para iOS Safari / WebKit PWA inline playback:
    v.setAttribute('playsinline', 'true');
    v.setAttribute('webkit-playsinline', 'true');
    v.muted = true;
    const playing = v.play();
    if (playing && typeof playing.catch === 'function') playing.catch(() => {});
    return true;
  };

  // Bucle de decodificación con jsQR sobre un <canvas> fuera de pantalla —
  // el respaldo para iOS (y cualquier otro navegador sin BarcodeDetector).
  // Más lento que la API nativa (dibuja + decodifica cada fotograma en JS
  // puro), pero es justamente lo que hace que funcione en Safari/WebKit.
  const startJsQRLoop = (jsQR) => {
    if (!qrCanvasRef.current) qrCanvasRef.current = document.createElement('canvas');
    const canvas = qrCanvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (scannerIntervalRef.current) clearInterval(scannerIntervalRef.current);
    // Si dibujar/leer el fotograma falla de verdad (no "no hay QR en cuadro",
    // sino una excepción real: canvas contaminado, decodificador roto, etc.)
    // no hay que quedarse escaneando en silencio para siempre — tras unos
    // intentos seguidos fallidos se corta el bucle y se avisa.
    let consecutiveErrors = 0;
    scannerIntervalRef.current = setInterval(() => {
      const video = videoRef.current;
      if (!video || video.readyState < 2 || !video.videoWidth) return;
      try {
        // El stream de cámara pide 1080p como ideal (ver getUserMedia) para
        // que el QR denso e impreso en 17-22mm tenga detalle suficiente —
        // pero decodificar esa resolución completa con jsQR (JS puro) cada
        // 300ms es pesado. Se topa el lado mayor del canvas: conserva casi
        // todo el detalle que importa y evita que el teléfono se quede sin
        // aire a mitad de escaneo.
        const MAX_DECODE_SIDE = 1280;
        const scale = Math.min(1, MAX_DECODE_SIDE / Math.max(video.videoWidth, video.videoHeight));
        canvas.width = Math.round(video.videoWidth * scale);
        canvas.height = Math.round(video.videoHeight * scale);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, { inversionAttempts: 'attemptBoth' });
        consecutiveErrors = 0;
        if (code && code.data && !isDecodingPausedRef.current) handleScannedValue(code.data);
      } catch (e) {
        consecutiveErrors += 1;
        if (consecutiveErrors >= 10) {
          stopCameraScanner();
          setCameraError('El escáner dejó de poder leer la cámara (' + (e && e.message ? e.message : 'error desconocido') + ') — escribe abajo el código impreso en la etiqueta.');
        }
      }
    }, 300);
  };

  const startCameraScanner = async () => {
    scanResolvingRef.current = false;
    isDecodingPausedRef.current = false;
    setCameraError('');
    setScanMiss('');

    // Desbloqueo proactivo de AudioContext en respuesta directa al tap del usuario (requerido por iOS Safari)
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        if (!window.__setasAudioCtx) window.__setasAudioCtx = new AudioCtx();
        if (window.__setasAudioCtx.state === 'suspended') {
          window.__setasAudioCtx.resume().catch(() => {});
        }
      }
    } catch (e) {}

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Cámara no disponible o no compatible en este navegador');
      }
      // BarcodeDetector nativo es la vía rápida cuando existe (Chrome/Android); si no, se
      // intenta el respaldo jsQR antes de rendirse. En WebKit/iOS detectQrSupport devuelve false
      // para ir directo a jsQR y evitar cuelgues con BarcodeDetector experimental.
      const nativeOk = await detectQrSupport();
      let jsQR = null;
      if (!nativeOk) {
        try {
          jsQR = await loadJsQR();
        } catch (e) {
          setCameraError('No se pudo cargar el decodificador de QR (el primer uso del escáner requiere conexión). Escribir abajo el código impreso en la etiqueta.');
          return;
        }
      }
      setIsCameraActive(true);

      // Cadena de fallback escalonada para máxima compatibilidad con iPads, iPhones y Android
      // (evita OverconstrainedError en iPads con cámara única o en Desktop Mode)
      let stream = null;
      const constraintsTiers = [
        { video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } },
        { video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } },
        { video: { facingMode: { ideal: 'environment' } } },
        { video: true }
      ];
      let lastMediaErr = null;
      for (const c of constraintsTiers) {
        try {
          stream = await navigator.mediaDevices.getUserMedia(c);
          if (stream) break;
        } catch (err) {
          lastMediaErr = err;
        }
      }
      if (!stream) {
        throw (lastMediaErr || new Error('No se pudo acceder al hardware de cámara'));
      }
      cameraStreamRef.current = stream;
      await attachCameraStream(stream);

      if (jsQR) {
        startJsQRLoop(jsQR);
        return;
      }

      const detector = new window.BarcodeDetector({ formats: ['qr_code', 'code_128', 'ean_13'] });
      if (scannerIntervalRef.current) clearInterval(scannerIntervalRef.current);
      let nativeFailures = 0;
      scannerIntervalRef.current = setInterval(async () => {
        if (!videoRef.current || videoRef.current.readyState < 2) return;
        try {
          const barcodes = await detector.detect(videoRef.current);
          nativeFailures = 0;
          if (barcodes && barcodes.length > 0) {
            const rawVal = barcodes[0].rawValue;
            if (!isDecodingPausedRef.current) handleScannedValue(rawVal);
          }
        } catch (e) {
          nativeFailures++;
          // Si el detector nativo falla repetidamente (e.g. bug de WebKit en video), caer a jsQR dinámicamente
          if (nativeFailures >= 3) {
            try {
              const fallbackJsQR = await loadJsQR();
              if (fallbackJsQR) {
                startJsQRLoop(fallbackJsQR);
                return;
              }
            } catch (err) {}
          }
        }
      }, 300);
    } catch (err) {
      setCameraError(err && err.message ? err.message : 'No se pudo acceder al hardware de cámara');
      stopCameraScanner();
    }
  };

  // Escanear resuelve el objeto, no abre un menú genérico: batch-sheet.js
  // interpreta código de lote, id, etiqueta de bolsa, URL de trazabilidad y
  // payload JSON, y devuelve un motivo explícito cuando no resuelve.
  const [scanMiss, setScanMiss] = useState('');
  // "Reportar evento" del action sheet móvil: Observación pide texto antes de
  // registrar, por eso vive en su propio estado en vez de resolverse en un
  // solo clic como Riego, Contaminación y Cosecha parcial.
  const [qrEventoObsAbierta, setQrEventoObsAbierta] = useState(false);
  const [qrEventoObsNota, setQrEventoObsNota] = useState('');
  const [qrEventoStatuses, setQrEventoStatuses] = useState([]);
  const qrSavingRef=useRef(new Set());
  const handleScannedValue = (raw) => {
    if (!raw || scanResolvingRef.current) return;
    if (isDecodingPausedRef.current) return;
    const sheetApi = typeof window !== 'undefined' ? window.SetasBatchSheet : null;

    // --- MODO BÁSCULA COSECHA ---
    if (qrScanMode === 'harvest') {
      let resolved = null;
      if (sheetApi) {
        resolved = sheetApi.resolveScan(raw, { lotes: bitLotes, bolsas: bitBolsas, crates: sheetApi.CONFIG_CRATES || [] });
      } else {
        resolved = { kind: 'unknown', reason: 'no_match' };
      }

      if (resolved.kind === 'crate' || resolved.kind === 'crate_unregistered') {
        if (resolved.reason === 'inactive_crate') {
          setScanMiss(`La canastilla ${resolved.crateCode || raw} está marcada como inactiva.`);
          return;
        }
        isDecodingPausedRef.current = true;
        playSweepBeep(980, 100);
        triggerHaptic([40, 50]);
        setHarvestActiveCrate({
          crateId: resolved.crateId || ('crate_' + resolved.crateCode),
          crateCode: resolved.crateCode,
          taraGramos: resolved.taraGramos,
          taraSource: resolved.taraSource || (resolved.taraGramos !== null ? 'catalog_default' : 'unverified'),
          harvestId: 'COS_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
        });
        setHarvestGrossInput('');
        setHarvestQuality(EMPTY_HARVEST_QUALITY);
        setHarvestTareInput(resolved.taraGramos !== null ? String(resolved.taraGramos) : '');
        setHarvestTareSource(resolved.taraSource || (resolved.taraGramos !== null ? 'catalog_default' : 'unverified'));
        setHarvestError('');
        setScanMiss('');
        return;
      }

      if (resolved.kind === 'batch' && resolved.batchId) {
        setQrSelectedLoteId(resolved.batchId);
        playSweepBeep(700, 80);
        setScanMiss(`Lote activo para cosecha cambiado a ${resolved.batchCode || resolved.batchId}. Ahora escanea una canastilla.`);
        return;
      }

      setScanMiss(`Código "${String(raw).slice(0, 30)}" no es una canastilla registrada. Escanear una canastilla (CAN-01) o ingresar el peso.`);
      return;
    }

    // --- MODO BARRIDO SALA (AUDIT SWEEP) ---
    if (qrScanMode === 'sweep') {
      let resolved = null;
      if (sheetApi) {
        resolved = sheetApi.resolveScan(raw, { lotes: bitLotes, bolsas: bitBolsas });
      } else {
        resolved = { kind: 'unknown', reason: 'no_match' };
      }

      let targetBag = null;
      if (resolved.kind === 'bag' && resolved.bagId) {
        targetBag = bitBolsas.find(b => b.id === resolved.bagId || b.codigo === resolved.bagId);
      }
      if (!targetBag) {
        const rawStr = String(raw).trim();
        targetBag = bitBolsas.find(b => b.codigo === rawStr || b.id === rawStr);
        if (!targetBag) {
          const bagMatch = rawStr.match(/(?:-|_)(B\d+)(?:&|\/|\?|$)/i);
          if (bagMatch) {
            const suffix = bagMatch[1].toUpperCase();
            targetBag = bitBolsas.find(b => (b.codigo?.endsWith(suffix) || b.id?.endsWith(suffix)) && (!qrSelectedLoteId || b.loteId === qrSelectedLoteId));
          }
        }
      }

      if (targetBag) {
        if (sweepQueue.some(item => item.bagId === targetBag.id)) {
          triggerHaptic([20]);
          return;
        }

        playSweepBeep(880, 80);
        triggerHaptic([40]);
        const entry = window.SetasSweepJournal
          ? window.SetasSweepJournal.createSweepEntry(targetBag)
          : {
              bagId: targetBag.id,
              codigo: targetBag.codigo || targetBag.id,
              loteId: targetBag.loteId,
              estado: targetBag.estado || 'sana',
              colonizacion: targetBag.colonizacion || 0,
              col100: targetBag.col100 || null,
              expectedRevision: targetBag.revision || 0,
              scannedAt: Date.now(),
            };
        setSweepQueue(prev => [entry, ...prev]);
        setScanMiss('');
        if (targetBag.loteId && targetBag.loteId !== qrSelectedLoteId) {
          setQrSelectedLoteId(targetBag.loteId);
        }
        return;
      }

      if (resolved.kind === 'batch' && resolved.batchId) {
        setQrSelectedLoteId(resolved.batchId);
        playSweepBeep(700, 80);
        setScanMiss(`Lote fijado a ${resolved.batchCode || resolved.batchId}. Seguir escaneando las bolsas de la hilera.`);
        return;
      }

      setScanMiss(`Etiqueta "${String(raw).slice(0, 30)}" no encontrada entre las bolsas.`);
      return;
    }

    // --- MODO RONDA TRADICIONAL (DEFAULT) ---
    let resolved = null;
    if (sheetApi) {
      resolved = sheetApi.resolveScan(raw, { lotes: bitLotes, bolsas: bitBolsas });
    } else {
      const match = raw.match(/(?:(?:trace|c|l)\/|CAN-)?([A-Za-z0-9_-]+)/);
      const code = match ? match[1] : raw;
      const foundLote = bitLotes.find(l => l.codigo === code || l.id === code || raw.includes(l.codigo) || (code && code.startsWith(l.codigo)));
      resolved = foundLote ? { kind: 'batch', batchId: foundLote.id, bagId: null } : { kind: 'unknown', batchId: null, reason: 'no_match' };
    }
    if (resolved.batchId) {
      scanResolvingRef.current = true; // Invariante: a lo sumo un payload decodificado transiciona la UI de activa a resuelta
      setScanMiss('');
      setQrSelectedLoteId(resolved.batchId);
      const bagSuffix = String(raw).match(/(?:-|_)(B\d+)(?:&|\/|\?|$)/i);
      const matchedBagId = resolved.bagId || (bagSuffix ? bagSuffix[1].toUpperCase() : '');
      setQrScannedBagId(matchedBagId);
      setQrEventoObsAbierta(false);
      setQrEventoObsNota('');
      stopCameraScanner();
      setShowQrSheet(false);
      setShowFieldActionModal(true);
      try { if (navigator.vibrate) navigator.vibrate([40, 60, 40]); } catch(e) {}
    } else {
      setScanMiss(`La etiqueta "${String(raw).slice(0, 40)}" no corresponde a ningún lote ni bolsa registrada.`);
    }
  };

  // Único punto de entrada al escáner real. La hoja resuelve la etiqueta contra
  // los lotes de la bitácora; el escáner del shell (openScan en el .dc) trabaja
  // sobre contenedores de demostración y no sabe nada de estos lotes.
  const openFieldScanSheet = (initialMode = 'round') => {
    scanResolvingRef.current = false;
    isDecodingPausedRef.current = false;
    isSavingHarvestRef.current = false;
    setQrScanMode(initialMode);
    setHarvestActiveCrate(null);
    setSweepQueue([]);
    setSweepStatusBanner('');
    const firstActive = bitLotes.find(l => !['completado','descartado'].includes(l.estado));
    setQrSelectedLoteId(bitActiveLoteId || firstActive?.id || bitLotes[0]?.id || '');
    setQrScannedBagId('');
    setScanMiss('');
    setCameraError('');
    setManualScanCode('');
    setShowQrSheet(true);
  };

  const handleSaveHarvestCrate = () => {
    if (isSavingHarvestRef.current) return;
    if (!harvestActiveCrate || !harvestGrossInput) return;
    const gross = parseFloat(harvestGrossInput);
    if (!gross || gross <= 0) {
      setHarvestError('Falta un peso bruto válido.');
      return;
    }
    const tare = harvestTareInput ? parseFloat(harvestTareInput) : null;
    if (tare !== null && tare > gross) {
      setHarvestError(`La tara (${tare}g) no puede exceder el peso bruto (${gross}g).`);
      return;
    }
    const qualityError = window.SetasBitacora.harvestQualityError(harvestQuality);
    if (qualityError) {
      setHarvestError(qualityError);
      return;
    }
    const activeLot = bitLotes.find(l => l.id === (qrSelectedLoteId || bitActiveLoteId)) || bitLotes[0];
    if (!activeLot) {
      setHarvestError('No hay un lote seleccionado para registrar la cosecha.');
      return;
    }

    isSavingHarvestRef.current = true;
    try {
      const uid = window.SetasFirebase?.auth?.currentUser?.uid || activeLot.operador || 'operario_local';
      const harvestRecord = {
        id: harvestActiveCrate.harvestId,
        loteId: activeLot.id,
        crateId: harvestActiveCrate.crateId,
        crateCode: harvestActiveCrate.crateCode,
        pesoBrutoGramos: gross,
        taraGramos: tare,
        taraSource: tare !== null ? harvestTareSource : 'unverified',
        flush: harvestFlush,
        ...harvestQuality,
        fecha: new Date().toISOString().slice(0, 10),
        createdAt: new Date().toISOString(),
        operador: uid,
      };

      const normalized = window.SetasBitacora.normalizeHarvestCapture(harvestRecord);
      const ok = addBitCosecha(normalized);
      if (ok) {
        setHarvestSessionStats(prev => ({
          count: prev.count + 1,
          totalNetGrams: prev.totalNetGrams + (normalized.pesoFrescoGramos || 0),
          totalGrossGrams: prev.totalGrossGrams + normalized.pesoBrutoGramos,
        }));
        playSweepBeep(1200, 80);
        triggerHaptic([30, 40]);
        setHarvestActiveCrate(null);
        setHarvestQuality(EMPTY_HARVEST_QUALITY);
        isDecodingPausedRef.current = false;
      }
    } catch (err) {
      setHarvestError(err.message || 'Error al guardar la cosecha');
    } finally {
      isSavingHarvestRef.current = false;
    }
  };

  const handleApplySweepColonizacion = (targetPct) => {
    if (!sweepQueue.length) return;
    const activeLot = bitLotes.find(l => l.id === (qrSelectedLoteId || bitActiveLoteId)) || bitLotes[0];
    const uid = window.SetasFirebase?.auth?.currentUser?.uid || activeLot?.operador || 'operario_local';
    const journalApi = window.SetasSweepJournal;
    if (!journalApi) {
      setScanMiss('Módulo SetasSweepJournal no disponible.');
      return;
    }

    const opResult = journalApi.applySweepOperation({
      allBolsas: bitBolsas,
      sweepQueue,
      targetColonizacion: targetPct,
      operator: uid,
      now: Date.now(),
    });

    if (opResult.status !== 'failed') {
      setBitBolsas(opResult.updatedBolsas);
      try {
        writeLocal('sdp_bit_bolsas', JSON.stringify(opResult.updatedBolsas));
      } catch (e) {
        bitQuotaWarn();
      }

      for (const [bId, updatedBag] of opResult.appliedMap.entries()) {
        encolarSync({type:'actualizarBolsa',key:'bolsa:'+bId,args:[bId,updatedBag]});
      }

      const sheetApi = window.SetasBatchSheet;
      if (sheetApi && activeLot) {
        const prevLog = activeLot.lifecycleEvents || [];
        const nextLog = sheetApi.appendBatchEvent(prevLog, {
          id: opResult.operationId,
          batchId: activeLot.id,
          action: 'note',
          operatorId: uid,
          at: new Date().toISOString(),
          payload: {
            nota: `Barrido de sala: ${opResult.totalUpdated} de ${opResult.totalScanned} bolsas actualizadas al ${targetPct}%.`,
            operationId: opResult.operationId,
          },
        });
        const updLotes = bitLotes.map(l => l.id === activeLot.id ? { ...l, lifecycleEvents: nextLog } : l);
        setBitLotes(updLotes);
        try {
          writeLocal('sdp_bit_lotes', JSON.stringify(updLotes));
        } catch (e) {}
        encolarSync({type:'actualizarLote',key:'lote:'+activeLot.id,args:[activeLot.id,{lifecycleEvents:nextLog}]});
      }

      playSweepBeep(1040, 120);
      triggerHaptic([50, 60]);
      setSweepStatusBanner(`Barrido aplicado: ${opResult.totalUpdated} bolsas actualizadas al ${targetPct}%${opResult.totalScanned > opResult.totalUpdated ? ` (${opResult.totalScanned - opResult.totalUpdated} protegidas)` : ''}.`);
      setSweepQueue([]);
    } else {
      setSweepStatusBanner('No se pudo aplicar el barrido a las bolsas seleccionadas.');
    }
  };

  const handleApplySweepRisk = (riskType, riskNota) => {
    if (!sweepQueue.length) return;
    const activeLot = bitLotes.find(l => l.id === (qrSelectedLoteId || bitActiveLoteId)) || bitLotes[0];
    const uid = window.SetasFirebase?.auth?.currentUser?.uid || activeLot?.operador || 'operario_local';
    const journalApi = window.SetasSweepJournal;
    if (!journalApi) return;

    const opResult = journalApi.applySweepOperation({
      allBolsas: bitBolsas,
      sweepQueue,
      isRiskObservation: true,
      riskType,
      riskNota,
      operator: uid,
      now: Date.now(),
    });

    if (opResult.status !== 'failed') {
      setBitBolsas(opResult.updatedBolsas);
      try {
        writeLocal('sdp_bit_bolsas', JSON.stringify(opResult.updatedBolsas));
      } catch (e) {
        bitQuotaWarn();
      }

      const sheetApi = window.SetasBatchSheet;
      if (sheetApi && activeLot) {
        const prevLog = activeLot.lifecycleEvents || [];
        const nextLog = sheetApi.appendBatchEvent(prevLog, {
          id: opResult.operationId,
          batchId: activeLot.id,
          action: 'note',
          operatorId: uid,
          at: new Date().toISOString(),
          payload: {
            nota: `Observación de riesgo en barrido (${riskType}): ${riskNota || 'sin nota adicional'} en ${opResult.totalUpdated} bolsas.`,
            operationId: opResult.operationId,
          },
        });
        const updLotes = bitLotes.map(l => l.id === activeLot.id ? { ...l, lifecycleEvents: nextLog } : l);
        setBitLotes(updLotes);
        try {
          writeLocal('sdp_bit_lotes', JSON.stringify(updLotes));
        } catch (e) {}
      }

      playSweepBeep(660, 150);
      triggerHaptic([60, 40]);
      setSweepStatusBanner(`Observación de riesgo registrada para ${opResult.totalUpdated} bolsas.`);
      setSweepQueue([]);
      setSweepRiskModalOpen(false);
      setSweepRiskNota('');
    }
  };

  // El botón «Escanear» del shell no abre su propio escáner: sube el nonce y
  // esta hoja se abre aquí, donde están los lotes de verdad.
  useEffect(()=>{
    if(!Number(props.scanNonce)) return;
    openFieldScanSheet();
  },[props.scanNonce]);

  const [showThermalModal,setShowThermalModal]=useState(false);
  const [thermalLote,setThermalLote]=useState(null);
  const [thermalSize,setThermalSize]=useState('50x30');
  const [thermalScope,setThermalScope]=useState('all');
  const [thermalBagStart,setThermalBagStart]=useState(1);
  const [thermalBagEnd,setThermalBagEnd]=useState(20);
  const [thermalCosechaItem,setThermalCosechaItem]=useState(null);
  const [showTastingModal,setShowTastingModal]=useState(false);
  const [tastingSpeciesKey,setTastingSpeciesKey]=useState('p_ostreatus_gris');
  const [showDiagModal,setShowDiagModal]=useState(false);
  const [diagLoteId,setDiagLoteId]=useState('');
  const [diagBolsaId,setDiagBolsaId]=useState('');
  const [diagImageBase64,setDiagImageBase64]=useState('');
  const [diagImageMime,setDiagImageMime]=useState('image/jpeg');
  const [diagRunning,setDiagRunning]=useState(false);
  const [diagResult,setDiagResult]=useState(null);
  const [diagNotes,setDiagNotes]=useState('');
  const [diagError,setDiagError]=useState('');
  const [showDiagNotes,setShowDiagNotes]=useState('');
  const [showTriageModal,setShowTriageModal]=useState(false);
  const [triageLoteId,setTriageLoteId]=useState('');
  const [triagePathogenKey,setTriagePathogenKey]=useState('trichoderma');
  const [triageAffectedBags,setTriageAffectedBags]=useState(1);
  const [triageLocation,setTriageLocation]=useState('');
  const [triageDecision,setTriageDecision]=useState('isolate_bags');
  const [triageNotes,setTriageNotes]=useState('');
  const [showAIFormModal,setShowAIFormModal]=useState(false);
  const [aiFormGoal,setAiFormGoal]=useState('');
  const [aiFormLoading,setAiFormLoading]=useState(false);
  const [aiFormResult,setAiFormResult]=useState(null);
  const [aiFormError,setAiFormError]=useState('');
  const ROOMS_CONFIG = {
    martha_01: {
      id: 'martha_01',
      cameraId: 'martha',
      name: 'Martha Tent 01',
      volumeM3: 1.65 * 0.70 * 0.51, // volumen nominal de las dimensiones declaradas
      fanRatedCfm: null, // pendiente de configurar con datos del extractor
      spec: 'Terra Fungus 63" (165 × 70 × 51 cm)',
      device: 'ESP32-WROOM-32 (setas-martha-01)',
      sensors: 'Sensirion SHT3x + Sensirion SCD30 (NDIR)',
      altitude: '2.600 msnm (Tenjo)'
    },
    cloudlab_844: {
      id: 'cloudlab_844',
      cameraId: 'cloudlab',
      name: 'Cloudlab 844',
      volumeM3: 1.22 * 1.22 * 2.03,
      fanRatedCfm: null,
      spec: 'AC Infinity 48×48×80" (122 × 122 × 203 cm · 3.02 m³)',
      device: 'ESP32-WROOM-32 (setas-cloudlab-01)',
      sensors: 'Sensirion SHT45 + Sensirion SCD30 (NDIR)',
      altitude: '2.600 msnm (Tenjo)'
    },
    incubacion_01: {
      id: 'incubacion_01',
      cameraId: 'incub',
      name: 'Cuarto de Incubación',
      volumeM3: null,
      fanRatedCfm: null,
      spec: 'Zona 3 · estantería de incubación',
      device: 'Inkbird + nodo ambiental (setas-incubacion-01)',
      sensors: 'Temperatura y humedad · CO₂ estimado por nodo',
      altitude: '2.600 msnm (Tenjo)'
    }
  };
  const [selectedClimateRoom,setSelectedClimateRoom]=useState('martha_01');
  const [productionEvidence,setProductionEvidence]=useState(()=>{
    try{SetasPrototype.recover(localStorage);return {records:SetasProductionReadiness.readRecords(localStorage),error:''};}
    catch(e){return {records:[],error:e.message};}
  });
  useEffect(()=>{
    const refresh=event=>{if(event.key!==SetasProductionReadiness.KEY&&event.key!==SetasPrototype.PENDING&&event.key!==null)return;
      try{SetasPrototype.recover(localStorage);setProductionEvidence({records:SetasProductionReadiness.readRecords(localStorage),error:''});}
      catch(e){setProductionEvidence({records:[],error:e.message});}
    };
    window.addEventListener('storage',refresh);return()=>window.removeEventListener('storage',refresh);
  },[]);
  // Calificación del autoclave (G1–G5, PQ-1): registro sólo-anexar local.
  const readAutoclaveQualification=()=>{try{SetasPrototype.recover(localStorage);return {events:SetasAutoclaveQualification.readEvents(localStorage),error:''};}catch(e){return {events:[],error:e.message};}};
  const [autoclaveQual,setAutoclaveQual]=useState(readAutoclaveQualification);
  useEffect(()=>{
    const refresh=event=>{if(event.key!==SetasAutoclaveQualification.KEY&&event.key!==SetasPrototype.PENDING&&event.key!==null)return;setAutoclaveQual(readAutoclaveQualification());};
    window.addEventListener('storage',refresh);return()=>window.removeEventListener('storage',refresh);
  },[]);
  const appendAutoclaveEvents=drafts=>{
    if(autoclaveQual.error)throw Error(autoclaveQual.error);
    let events=SetasAutoclaveQualification.readEvents(localStorage);
    const before=events.length;
    // Otro equipo con el reloj adelantado pudo dejar el último evento en el
    // futuro de este: el registro sigue siendo sólo-anexar desde ese instante.
    const lastMs=Math.max(0,...events.map(e=>Date.parse(e.at)).filter(Number.isFinite));
    for(const d of drafts){const nowMs=Math.max(Date.now(),lastMs);events=[...events,SetasAutoclaveQualification.createEvent(events,d.type,d.payload,{by:d.by,id:crypto.randomUUID(),at:new Date(nowMs).toISOString(),nowMs})];}
    SetasPrototype.persist(localStorage,[[SetasAutoclaveQualification.KEY,events]]);
    setAutoclaveQual({events,error:''});
    // Cada evento es un documento inmutable: sube una vez y llega a los demás equipos (ADR-0009).
    events.slice(before).forEach(ev=>encolarSync({type:'crearDocumento',key:'autoclave_qualification:'+ev.id,args:['autoclave_qualification/'+ev.id,ev]}));
    // El reloj de ciclo avanza por minuto; un registro recién hecho debe contar ya.
    setCycleClock(Date.now());
  };
  // Mapa térmico de incubación (OAP-0001): registros locales inmutables.
  const readThermalMapping=()=>{try{SetasPrototype.recover(localStorage);return {records:SetasThermalMapping.readRecords(localStorage),error:''};}catch(e){return {records:[],error:e.message};}};
  const [thermalMapping,setThermalMapping]=useState(readThermalMapping);
  useEffect(()=>{
    const refresh=event=>{if(event.key!==SetasThermalMapping.KEY&&event.key!==SetasPrototype.PENDING&&event.key!==null)return;setThermalMapping(readThermalMapping());};
    window.addEventListener('storage',refresh);return()=>window.removeEventListener('storage',refresh);
  },[]);
  const saveThermalRecord=build=>{
    if(thermalMapping.error)throw Error(thermalMapping.error);
    const current=SetasThermalMapping.readRecords(localStorage);
    const record=build(current);
    const records=[...current,record];
    SetasPrototype.persist(localStorage,[[SetasThermalMapping.KEY,records]]);
    setThermalMapping({records,error:''});
    encolarSync({type:'crearDocumento',key:'thermal_mapping:'+record.id,args:['thermal_mapping/'+record.id,record]});
  };
  // Estado del panel "Copiloto de cultivo" del Tablero de Control (Hoy). Vive
  // aquí (no dentro del IIFE condicional de la pestaña Home) porque los Hooks
  // de React no pueden llamarse condicionalmente — ese bloque solo se ejecuta
  // cuando tab==='home'/'inicio'.
  const [copilotVisionResult,setCopilotVisionResult]=useState(null);
  const [copilotVisionError,setCopilotVisionError]=useState(null);
  const [copilotVisionBusy,setCopilotVisionBusy]=useState(false);
  const [climateTimeRange,setClimateTimeRange]=useState('24h');
  const [showProdLaunchModal,setShowProdLaunchModal]=useState(false);
  const [selectedTrial,setSelectedTrial]=useState(null);
  const [releaseBatchId,setReleaseBatchId]=useState(null);
  const [prodLaunchForm,setProdLaunchForm]=useState(null);
  const [showIoTHub,setShowIoTHub]=useState(false);
  const iotHubTriggerRef=useRef(null);
  const [injectedClimateReadings,setInjectedClimateReadings]=useState({});
  // Puente de telemetría en vivo (WebSocket / MQTT / Firestore) + motor de
  // umbrales. Se monta una sola vez en el shell y alimenta a la vez el strip de
  // Hoy, el bloque de alertas y las curvas del dashboard de Cámaras — antes cada
  // uno inventaba sus propios números por su lado.
  const liveTelemetry = useLiveTelemetry({ bands: ROOM_TARGET_BANDS });




  // Modo de trabajo del Formulador: bodega (solo stock real) vs. catálogo
  // completo. Antes solo alimentaba el Generador automático — ahora también
  // controla las sugerencias individuales del Perito (bestStock en
  // generateOptimizer), para que ambos exploren siempre el mismo universo de
  // ingredientes y no queden desincronizados. Persistido: es una preferencia
  // de cómo el usuario quiere trabajar, no un dato de la receta activa.
  // Modo de trabajo global del Formulador: 'produccion' (Bodega, stock real, lotes) vs. 'investigacion' (Catálogo completo, I+D)
  const [globalMode, setGlobalMode] = useState(() => {
    try {
      const v = localStorage.getItem('setas_global_workmode');
      if (v === 'investigacion' || v === 'catalogo') return 'investigacion';
      const w = localStorage.getItem('setas_workmode');
      if (w === 'catalogo') return 'investigacion';
    } catch(e) {}
    return 'produccion';
  });
  const [usePantry,setUsePantry]=useState(globalMode === 'produccion');
  const recipeRef=React.useRef(recipe);
  const replaceDraftRef=React.useRef(null);
  React.useEffect(()=>{recipeRef.current=recipe;},[recipe]);
  const lockedIdsRef=React.useRef(lockedIds);
  React.useEffect(()=>{lockedIdsRef.current=lockedIds;},[lockedIds]);
  const speciesRef=React.useRef(sKey);
  React.useEffect(()=>{speciesRef.current=sKey;},[sKey]);
  const batchRef=React.useRef({numBags,kgBag});
  React.useEffect(()=>{batchRef.current={numBags,kgBag};},[numBags,kgBag]);
  React.useEffect(()=>{
    const api=globalThis.SetasFormulatorAPI;
    if(!api||typeof api.registerNativeAdapter!=='function') return;
    const adapter={
      getRecipe:()=>recipeRef.current,
      getSpecies:()=>speciesRef.current,
      getLockedIds:()=>new Set(lockedIdsRef.current),
      getBatchWetKg:()=>batchRef.current.numBags*batchRef.current.kgBag,
      applyRecipe:async(targetRecipe)=>{
        replaceDraftRef.current(targetRecipe);
        return{ok:true,recipe:targetRecipe,adapter:'native'};
      },
    };
    const unregister=api.registerNativeAdapter(adapter);
    return()=>{if(typeof unregister==='function')unregister();};
  },[]);
  const [optUseStock, setOptUseStock] = useState(globalMode === 'produccion');
  const setGlobalWorkMode = (mode) => {
    setGlobalMode(mode);
    const stockOnly=mode === 'produccion';
    setOptUseStock(stockOnly);
    setUsePantry(stockOnly);
    try {
      writeLocal('setas_global_workmode', mode);
      writeLocal('setas_workmode', mode === 'produccion' ? 'bodega' : 'catalogo');
    } catch(e) {}
  };
  useEffect(()=>{
    try{
      if(!recipe.length){removeLocal(FORM_DRAFT_KEY);return;}
      writeLocal(FORM_DRAFT_KEY,JSON.stringify({
        version:1,
        savedAt:new Date().toISOString(),
        recipe:recipe.map(r=>({id:r.id,p:Number(r.p)||0})),
        sKey,
        hasPickedSpecies,
        lockedIds:lockedIds.filter(id=>recipe.some(r=>r.id===id)),
        saveName:saveName.slice(0,60),
      }));
    }catch(e){}
  },[recipe,sKey,hasPickedSpecies,lockedIds,saveName]);
  const [isOnline, setIsOnline] = useState(() => typeof navigator !== 'undefined' ? navigator.onLine : true);
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  const [showLiveChips,setShowLiveChips]=useState(true);
  const [groupByRole,setGroupByRole]=useState(true);
  // Teléfono: el Formulador arranca compacto (catálogo y paneles técnicos del Perito
  // plegados). Se evalúa una sola vez al montar, igual que isMobileViewport.
  const [phoneCompact]=useState(()=>typeof window!=='undefined'&&window.innerWidth<=700);
  const [collapsedRoles,setCollapsedRoles]=useState(()=>({base_carbono:phoneCompact,suplemento_n:phoneCompact,aditivo:phoneCompact,aireador:phoneCompact,otro:phoneCompact}));
  const toggleRoleCollapse=(roleKey)=>setCollapsedRoles(prev=>({...prev,[roleKey]:!prev[roleKey]}));
  const setAllRoleGroups=(collapsed)=>setCollapsedRoles({base_carbono:collapsed,suplemento_n:collapsed,aditivo:collapsed,aireador:collapsed,otro:collapsed});
  // ── Producción: lote propio de la hoja imprimible ──
  const [prodBags,setProdBags]=[numBags,setNumBags];
  const [prodKg,setProdKg]=[kgBag,setKgBag];
  const [prodH,setProdH]=[hObj,setHObj];
  const [prodDate,setProdDate]=useCaptureDraft('prodDate',SetasBitacora.bogotaDate(Date.now()));
  const [prodScaleG,setProdScaleG]=useCaptureDraft('prodScaleG',0.1); // resolución de báscula en gramos (0.1 g = 100 mg)
  const [prodMoist,setProdMoist]=useCaptureDraft('prodMoist',{});    // override de humedad real por insumo {id: %} para el lote del día
  const [prodLoteNum,setProdLoteNum]=useCaptureDraft('prodLoteNum','');  // número de lote imprimible
  // These checks are operator progress during preparation, so keep them with
  // the tab-scoped preparation draft instead of losing them on navigation.
  const [checkedSteps,setCheckedSteps]=useCaptureDraft('checkedSteps',{});
  const [loteBatchConfirm,setLoteBatchConfirm]=useState(null); // modal confirmar descuento de inventario
  const [confirmDlg,setConfirmDlg]=useState(null); // {title,msg,onConfirm,danger,confirmLabel} — reemplaza window.confirm
  const [moveDlg,setMoveDlg]=useState(null); // {loteCodigo,currentRoomId,currentRoomName,rooms,onSelect} — destino de un traslado de sala
  const [promptDlg,setPromptDlg]=useState(null); // {title,label,placeholder,onSubmit} — reemplaza window.prompt
  const [versionDlg,setVersionDlg]=useState(null); // {recipe} — recetario: receta 'approved'/'retired' cargada, ofrece crear versión nueva en vez de editar
  const [noticeDlg,setNoticeDlg]=useState(null); // {title,msg} — reemplaza alert()
  // ── Bitácora de pruebas ──
  const [bitLotes,setBitLotes]=useState([]);
  const [bitLotesLoaded,setBitLotesLoaded]=useState(false);
  const [metricsLoadError,setMetricsLoadError]=useState(false);
  const initialDeepLinkHandled=useRef(false);
  const [publicSyncStatus,setPublicSyncStatus]=useState(null);
  const qrLotesRef=useRef(bitLotes);
  qrLotesRef.current=bitLotes;
  const [bitBolsas,setBitBolsas]=useState([]);
  const bitBolsasEditRef=useRef(bitBolsas);
  useEffect(()=>{bitBolsasEditRef.current=bitBolsas;},[bitBolsas]);
  // Fotos de bolsas: viven en IndexedDB (bag-photo-store.js), fuera de la cuota
  // de ~5 MB de localStorage que comparten lotes, bolsas y la cola de sync.
  // bagPhotos es { bolsaId: dataUrl }. Sin IndexedDB (modo privado) se conserva
  // el comportamiento anterior: la foto queda en línea en la bolsa.
  const bagPhotoStoreRef=useRef(null);
  if(bagPhotoStoreRef.current===null) bagPhotoStoreRef.current=(typeof window!=='undefined'&&window.SetasBagPhotos)?window.SetasBagPhotos.createStore():false;
  const [bagPhotos,setBagPhotos]=useState({});
  useEffect(()=>{
    const store=bagPhotoStoreRef.current;if(!store||!store.available) return;
    let alive=true;
    store.getAll().then(saved=>{if(alive) setBagPhotos(prev=>({...saved,...prev}));}).catch(()=>{});
    return ()=>{alive=false;};
  },[]);
  // Migración: toda foto que llegue en línea (datos previos, un respaldo
  // restaurado) pasa a IndexedDB y solo después de guardarla se quita de la
  // bolsa. Si el guardado falla, la foto sigue en línea: nunca se pierde.
  useEffect(()=>{
    const store=bagPhotoStoreRef.current;if(!store||!store.available) return;
    const {inline}=window.SetasBagPhotos.splitInlinePhotos(bitBolsas);
    if(!Object.keys(inline).length) return;
    let alive=true;
    store.putMany(inline).then(()=>{
      if(!alive) return;
      setBagPhotos(prev=>({...prev,...inline}));
      const upd=bitBolsasEditRef.current.map(b=>{
        if(!b||!inline[b.id]||b.foto!==inline[b.id]) return b;
        const {foto,...rest}=b;return rest;
      });
      try{writeLocal('sdp_bit_bolsas',JSON.stringify(upd));}catch(e){return;}
      bitBolsasEditRef.current=upd;
      setBitBolsas(upd);
    }).catch(()=>{});
    return ()=>{alive=false;};
  },[bitBolsas]);
  const saveBagPhoto=(bolsaId,dataUrl)=>{
    const store=bagPhotoStoreRef.current;
    if(!store||!store.available) return Promise.resolve(updateBitBolsa(bolsaId,{foto:dataUrl}));
    return store.putMany({[bolsaId]:dataUrl}).then(()=>{setBagPhotos(prev=>({...prev,[bolsaId]:dataUrl}));return true;});
  };
  const removeBagPhoto=bolsa=>{
    const store=bagPhotoStoreRef.current;
    const drop=()=>setBagPhotos(prev=>{if(!(bolsa.id in prev)) return prev;const next={...prev};delete next[bolsa.id];return next;});
    if(bolsa.foto) updateBitBolsa(bolsa.id,{foto:null});
    if(!store||!store.available){drop();return Promise.resolve();}
    return store.removeMany([bolsa.id]).then(drop);
  };
  const [bitCosechas,setBitCosechas]=useState([]);
  // Tareas del motor SetasTaskEngine (SOP + follow-ups + siembra inicial de
  // TodayV2). Misma mecánica de persistencia que bitLotes/bitBolsas.
  const [bitTasks,setBitTasks]=useState([]);
  // Eventos de sala (sanitizar/vaciar/ocupar) para SetasRoomState.buildRoomBoard.
  // Misma mecánica de persistencia que bitTasks: localStorage bajo
  // 'sdp_room_events', carga en el mismo try/catch de la Bitácora, guarda con
  // el mismo patrón try/catch + bitQuotaWarn.
  const [roomEvents,setRoomEvents]=useState([]);
  // Cola de sincronización de la Bitácora (SetasSyncQueue): persiste en
  // localStorage bajo 'sdp_sync_queue' via serialize/deserialize para que
  // sobreviva a un recargue del navegador — una cola que no sobrevive a eso
  // no sirve para el caso (sala sin señal) que este módulo existe para cubrir.
  const [syncQueue,setSyncQueue]=React.useState([]);
  const [showDayClose,setShowDayClose]=useState(false);
  const [dayCloseNote,setDayCloseNote]=useState(null);
  const [bitTab,setBitTab]=useState('bit_dash');
  const [bitActiveLoteId,setBitActiveLoteId]=useState(null);
  const [traceInoculationRequest,setTraceInoculationRequest]=useState(null);
  const applyBitTab=(raw,hasActiveLote=!!bitActiveLoteId)=>{
    const allowed=['bit_dash','bit_bolsas','bit_cosechas','bit_comparador','bit_ficha'];
    const requested=allowed.includes(raw)?raw:'bit_dash';
    const needsLote=['bit_bolsas','bit_cosechas','bit_ficha'].includes(requested);
    const next=needsLote&&!hasActiveLote?'bit_dash':requested;
    setBitTab(next);
    return next;
  };
  const goBitTab=(raw,hasActiveLote)=>{
    const next=applyBitTab(raw,hasActiveLote);
    try{
      const navigation=window.SetasOSNavigation;
      if(navigation) navigation.navigate(window,'bitacora');
      else {const url=new URL(window.location.href);url.searchParams.set('view','bitacora');window.history.pushState(null,'',url);}
    }catch(e){}
    if(typeof props.onBitSubtabChange==='function')props.onBitSubtabChange(next);
  };
  useEffect(()=>{
    if(!props.bitSubtab)return;
    const next=applyBitTab(props.bitSubtab);
    if(next!==props.bitSubtab&&typeof props.onBitSubtabChange==='function')props.onBitSubtabChange(next);
  },[props.bitSubtab,props.bitSubtabNonce,bitActiveLoteId]);
  const [bitDashView,setBitDashView]=useState('grid');
  const [showBitNuevo,setShowBitNuevo]=useState(false);
  const [bitNuevoForm,setBitNuevoForm]=useCaptureDraft('bitNuevoForm',{});
  const [showBitCosecha,setShowBitCosecha]=useState(false);
  const [bitCosechaForm,setBitCosechaForm]=useCaptureDraft('bitCosechaForm',{});
  const [captureErrors,setCaptureErrors]=useState({});
  const [captureSaveError,setCaptureSaveError]=useState('');
  const captureFields={
    'bit-codigo':[bitNuevoForm.codigo,{required:true},'text'], 'bit-especie':[bitNuevoForm.especie,{required:true},'text'],
    'bit-bags':[bitNuevoForm.numBolsas,{required:true,min:1,integer:true}],
    'bit-wet-kg':[bitNuevoForm.pesoHumedo,{min:0}], 'bit-spawn':[bitNuevoForm.spawnPct,{min:0,max:100}],
    'bit-moisture':[bitNuevoForm.humedad,{min:0,max:100}],
    'bit-ph':[bitNuevoForm.phMedido,{min:0,max:14}], 'bit-density':[bitNuevoForm.densidadKgL,{min:0,max:2}],
    'bit-steril-psig':[bitNuevoForm.esterilPsig,{min:0,max:30}], 'bit-steril-temp':[bitNuevoForm.esterilTempC,{min:0,max:135}],
    'bit-steril-min':[bitNuevoForm.esterilMin,{min:0,max:600,integer:true}], 'bit-dry-weight':[bitNuevoForm.peseSeco,{min:0}],
    'harvest-bag':[bitBolsas.some(b=>b.id===bitCosechaForm.bolsaId&&b.loteId===bitCosechaForm.loteId)?bitCosechaForm.bolsaId:'',{required:true},'text'],
    'harvest-flush':[bitCosechaForm.flush,{required:true,min:1,integer:true}],
    'harvest-date':[bitCosechaForm.fecha,{required:true},'text'],
    'harvest-weight':[bitCosechaForm.pesoFresco,{required:true,min:0}],
    'harvest-peso-primera':[bitCosechaForm.pesoPrimera,{min:0,integer:true}],
    'harvest-peso-segunda':[bitCosechaForm.pesoSegunda,{min:0,integer:true}],
    'harvest-peso-descarte':[bitCosechaForm.pesoDescarte,{min:0,integer:true}],
    'harvest-firmeza':[bitCosechaForm.firmeza,{min:1,max:5,integer:true}],
    'harvest-imm-h':[bitCosechaForm.inmersionHoras,{min:0,max:72}],
    'harvest-imm-water':[bitCosechaForm.inmersionAguaC,{min:0,max:40}],
    'harvest-imm-before':[bitCosechaForm.inmersionMasaAntesG,{min:0,integer:true}],
    'harvest-imm-after':[bitCosechaForm.inmersionMasaDespuesG,{min:0,integer:true}]
  };
  const captureFieldError=id=>{const f=captureFields[id];return !f?'':f[2]==='text'?(!String(f[0]??'').trim()?'Campo obligatorio.':''):SetasBitacora.captureError(f[0],f[1]);};
  const validateCaptureField=id=>setCaptureErrors(p=>({...p,[id]:captureFieldError(id)}));
  const captureErrorNode=id=>captureErrors[id]?<span id={id+'-error'} role="alert" style={{display:'block',color:'var(--coral-700)',fontSize:14}}>{captureErrors[id]}</span>:null;
  const validateCapture=kind=>{
    setCaptureSaveError('');
    const errors=Object.fromEntries(Object.keys(captureFields).filter(id=>id.startsWith(kind==='trial'?'bit-':'harvest-')).map(id=>[id,captureFieldError(id)]));
    setCaptureErrors(errors);const first=Object.keys(errors).find(id=>errors[id]);
    if(first){document.getElementById(first)?.focus();return false;}return true;
  };
  const harvestDraftKey=form=>'setas_capture_v1:harvest:'+form.loteId+':'+(form.bolsaId||'batch');
  useEffect(()=>{if(bitCosechaForm.loteId){try{sessionStorage.setItem(harvestDraftKey(bitCosechaForm),JSON.stringify(bitCosechaForm));}catch{}}},[bitCosechaForm]);
  const openHarvestCapture=form=>{
    setCaptureErrors({});
    try{const saved=JSON.parse(sessionStorage.getItem(harvestDraftKey(form)));if(saved?.loteId===form.loteId){setBitCosechaForm(saved);return;}}catch{}
    setBitCosechaForm(form);
  };
  const clearHarvestCapture=()=>{try{sessionStorage.removeItem(harvestDraftKey(bitCosechaForm));}catch{}setBitCosechaForm({});};
  const [showBatchSheetModal,setShowBatchSheetModal]=useState(false);
  const [batchSheetModalLote,setBatchSheetModalLote]=useState(null);
  const [prodBagType,setProdBagType]=useCaptureDraft('prodBagType','bolsa_20x50'); // tipo de contenedor activo
  const [showFlush,setShowFlush]=useState(false);
  const [showCompChart,setShowCompChart]=useState(false);
  const [showSpeciesRec,setShowSpeciesRec]=useState(false);

  // ── v4: estado inventario
  const [invProveedores,setInvProveedores]=useState([]);
  const [invCompras,setInvCompras]=useState([]);
  const [invLotes,setInvLotes]=useState([]);
  // Espejo síncrono de invLotes para registrarConsumo: el updater funcional de
  // setInvLotes se ejecuta en el siguiente render, no en el momento de la
  // llamada, así que dos confirmaciones de consumo en el mismo tick (dos
  // lotes de producción lanzados casi simultáneamente) verían ambas el mismo
  // invLotes "prev" si dependieran de eso. Este ref se actualiza de forma
  // síncrona en cada llamada a registrarConsumo, así que la segunda siempre
  // aplica sobre el stock que dejó la primera, no sobre una foto stale.
  const invLotesRef=useRef([]);
  useEffect(()=>{invLotesRef.current=invLotes;},[invLotes]);
  const [peritoInventoryLoaded,setPeritoInventoryLoaded]=useState(false);
  const [invMovimientos,setInvMovimientos]=useState([]);
  // Libro de reservas de inventario (inventory-ledger.js): compromisos de
  // kilos por lote de producción, aparte de invLotes (lo físico). Ver
  // mergeReservas más abajo para la única forma de escribir aquí.
  const [invReservas,setInvReservas]=useState([]);
  const [invTab,setInvTab]=useState('stock');
  const [stockAlertsExpanded,setStockAlertsExpanded]=useState(false);
  const [formularMode,setFormularMode]=useState('auto');
  const [showOptimizer,setShowOptimizer]=useState(true);
  const [builderSubTab,setBuilderSubTab]=useState('formular');
  const [workbenchMode,setWorkbenchMode]=useState('optimizador');
  const [morphTargetRecipe,setMorphTargetRecipe]=useState(null);
  const [morphAlpha,setMorphAlpha]=useState(0.5);
  const peritoWorkerRef=useRef(null);
  const peritoRequestIdRef=useRef(0);
  const focusFormTop=()=>requestAnimationFrame(()=>{
    const main=document.getElementById('setas-main');
    if(main) main.scrollTo({top:0,left:0});
  });
  const focusIngredientCatalog=()=>{
    document.getElementById('bl-ingredientes')?.scrollIntoView({behavior:'smooth',block:'start'});
    setTimeout(()=>document.querySelector('#bl-ingredientes .search')?.focus(),250);
  };
  const focusActiveRecipe=()=>{
    setShowLiveChips(true);
    setTimeout(()=>{
      document.getElementById('bl-receta')?.scrollIntoView({behavior:'smooth',block:'start'});
      setTimeout(()=>document.querySelector('#bl-receta .rec-pct-input')?.focus(),250);
    },0);
  };
  const openBuilderSubTab=(next,{focusTab=false,mode='optimizador'}={})=>{
    setBuilderSubTab(next);
    if(next==='generador'){setWorkbenchMode(mode);setShowOptimizer(true);}
    focusFormTop();
    if(focusTab){
      requestAnimationFrame(()=>document.getElementById(next==='formular'?'formular-tab-mesa':mode==='morphing'?'formular-tab-comparar':'formular-tab-generador')?.focus());
    }
  };
  useEffect(()=>{
    if(!generatorFocusTarget) return;
    document.getElementById(generatorFocusTarget)?.focus();
    setGeneratorFocusTarget(null);
  },[generatorFocusTarget]);
  const onBuilderTabKeyDown=e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault();
    const tabs=['formular-tab-mesa','formular-tab-generador','formular-tab-comparar'];
    const index=tabs.indexOf(e.currentTarget.id);
    const next=e.key==='Home'?0:e.key==='End'?2:(index+(e.key==='ArrowRight'?1:2))%3;
    openBuilderSubTab(next===0?'formular':'generador',{focusTab:true,mode:next===2?'morphing':'optimizador'});
  };
  const [loadedFlash,setLoadedFlash]=useState(false);
  const [cmpFecha,setCmpFecha]=useState((()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;})());
  const [cmpProvId,setCmpProvId]=useState('');
  const [cmpFuente,setCmpFuente]=useState('manual');
  const [cmpRecibida,setCmpRecibida]=useState(true); // true='Ya la recibí', false='Por recibir' (no crea lote hasta recibirCompra)
  const [cmpItems,setCmpItems]=useState([{uid:1,ingId:'',kg:'',precio:''}]);
  const [cmpMode,setCmpMode]=useState('manual');
  const [cmpPasteText,setCmpPasteText]=useState('');
  const [cmpParsing,setCmpParsing]=useState(false);
  const [cmpParseErr,setCmpParseErr]=useState('');
  const [huboParseIA,setHuboParseIA]=useState(false); // true tras interpretar foto/texto — el resumen se deriva de cmpItems en cada render, no se guarda como snapshot
  const [cmpLastFoto,setCmpLastFoto]=useState(null); // {fileBlock,esPDF,name} — para reintentar sin resubir
  const [cmpConfirm,setCmpConfirm]=useState(null);
  const cmpFileRef=useRef(null);
  // Bandeja de correos de compra (purchase-email-inbox.js). Los correos llegan
  // de la función programada (Firestore correos_compra) o de un archivo de
  // fetch_gmail.py; se guardan aquí para que la bandeja funcione sin red.
  const [invCorreos,setInvCorreos]=useState(()=>{try{return JSON.parse(localStorage.getItem('sdp_correos_compra')||'[]');}catch(e){return [];}});
  const [correosRemoto,setCorreosRemoto]=useState(false);
  const [cmpOrigenCorreo,setCmpOrigenCorreo]=useState(null); // id del correo que se está revisando en el formulario
  const correosFileRef=useRef(null);
  // Turno de lectura del lector de facturas: una respuesta que llega después
  // de "Cancelar revisión" (o de otra lectura) se descarta en vez de llenar
  // el formulario sin el enlace al correo — eso permitiría registrarlo dos veces.
  const cmpParseTokenRef=useRef(0);
  const [showProvModal,setShowProvModal]=useState(false);
  const [newProv,setNewProv]=useState({nombre:'',tipo:'plaza',municipio:'',remitenteCorreo:''});
  const [publicTraceModalLoteId,setPublicTraceModalLoteId]=useState(()=>{
    try{
      const p=new URLSearchParams(window.location.search);
      return p.get('trace')||p.get('c')||null;
    }catch(e){return null;}
  });

  // Bloquea el scroll del body mientras cualquier modal esté abierto — en iOS Safari
  // el fondo puede seguir haciendo rubber-band scroll detrás de un overlay fixed.
  React.useEffect(()=>{
    const anyModalOpen=!!(confirmDlg||moveDlg||promptDlg||versionDlg||noticeDlg||loteBatchConfirm||showBitNuevo||showBitCosecha||showQrSheet||showThermalModal||showDiagModal||showTriageModal||showAIFormModal||showProvModal||catalogModalOpen||showProdLaunchModal||publicTraceModalLoteId||showIoTHub);
    if(!anyModalOpen) return;
    const prevOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return ()=>{document.body.style.overflow=prevOverflow;};
  },[confirmDlg,moveDlg,promptDlg,versionDlg,noticeDlg,loteBatchConfirm,showBitNuevo,showBitCosecha,showQrSheet,showThermalModal,showDiagModal,showTriageModal,showAIFormModal,showProvModal,catalogModalOpen,showProdLaunchModal,publicTraceModalLoteId,showIoTHub]);
  const [collapsedMonths,setCollapsedMonths]=useState({});
  const [editingRowId,setEditingRowId]=useState(null);
  const [editingRowData,setEditingRowData]=useState({stock:'',precio:'',proveedorId:'',alertaMin:'',ingredienteNuevoId:''});
  const [showAddStockForm,setShowAddStockForm]=useState(false);
  const [addStockId,setAddStockId]=useState('');
  const [addStockKg,setAddStockKg]=useState('');
  const [alertaConfig,setAlertaConfig]=useState({});
  const [provOverride,setProvOverride]=useState({});
  const saveRowEdit=(ingredienteId)=>{
    const {stock,precio,proveedorId,alertaMin,ingredienteNuevoId}=editingRowData;
    const kg=Math.max(0,parseFloat(stock)||0);
    const pr=Math.max(0,parseFloat(precio)||0);
    const nuevoId=(ingredienteNuevoId&&ingredienteNuevoId!==ingredienteId)?ingredienteNuevoId:null;
    const targetId=nuevoId||ingredienteId;
    // Reasignar ingredienteId en lotes si cambió
    setInvLotes(prev=>{
      let updated=nuevoId?prev.map(l=>l.ingredienteId===ingredienteId?{...l,ingredienteId:nuevoId}:l):[...prev];
      const activos=updated.filter(l=>l.activo&&l.ingredienteId===targetId);
      if(activos.length===0){
        const loteId='lote_manual_'+Date.now();
        updated=[...updated,{id:loteId,compraId:'ajuste_manual',ingredienteId:targetId,cantidadKgTotal:kg,precioPorKgCOP:pr,fechaIngreso:new Date().toISOString().split('T')[0],cantidadKgDisponible:kg,activo:true}];
      } else if(activos.length===1){
        updated=updated.map(l=>l.id===activos[0].id?{...l,cantidadKgDisponible:kg,cantidadKgTotal:Math.max(l.cantidadKgTotal,kg),precioPorKgCOP:pr}:l);
      } else {
        const totalActual=activos.reduce((s,l)=>s+l.cantidadKgDisponible,0);
        updated=updated.map(l=>{
          if(!l.activo||l.ingredienteId!==targetId) return l;
          const fraccion=totalActual>0?l.cantidadKgDisponible/totalActual:1/activos.length;
          const nuevoDisponible=Math.round(kg*fraccion*1000)/1000;
          // Igual que la rama de un solo lote (arriba): cantidadKgTotal nunca
          // puede quedar por debajo de lo disponible, o el invariante
          // disponible<=total se rompe silenciosamente para este lote FIFO.
          return{...l,cantidadKgDisponible:nuevoDisponible,cantidadKgTotal:Math.max(l.cantidadKgTotal,nuevoDisponible),precioPorKgCOP:pr};
        });
      }
      try{writeLocal('sdp_lotes',JSON.stringify(updated));}catch(e){}
      return updated;
    });
    // Reasignar en compras si cambió el tipo
    if(nuevoId){
      setInvCompras(prev=>{
        const upd=prev.map(c=>({...c,items:c.items.map(it=>it.ingredienteId===ingredienteId?{...it,ingredienteId:nuevoId}:it)}));
        try{writeLocal('sdp_compras',JSON.stringify(upd));}catch(e){}
        return upd;
      });
    }
    // Proveedor override
    if(proveedorId){
      const upd={...provOverride,[targetId]:proveedorId};
      setProvOverride(upd);try{writeLocal('sdp_prov_override',JSON.stringify(upd));}catch(e){}
    }
    // Alerta mínima
    const am=parseFloat(alertaMin);
    if(!isNaN(am)&&am>=0){
      const upd={...alertaConfig,[targetId]:am};
      setAlertaConfig(upd);try{writeLocal('sdp_alertas',JSON.stringify(upd));}catch(e){}
    }
    setEditingRowId(null);
  };

  const eliminarIngrediente=(ingredienteId,nombre)=>{
    const doDelete=()=>{
      setInvLotes(prev=>{
        const upd=prev.map(l=>l.ingredienteId===ingredienteId?{...l,activo:false}:l);
        try{writeLocal('sdp_lotes',JSON.stringify(upd));}catch(e){}
        return upd;
      });
      // Limpiar pantry
      try{
        const pantry=JSON.parse(localStorage.getItem('sdp_pantry')||'{}');
        delete pantry[ingredienteId];
        writeLocal('sdp_pantry',JSON.stringify(pantry));
      }catch(e){}
    };
    setConfirmDlg({title:'Eliminar stock',msg:`¿Eliminar todo el stock de "${nombre}"? Esto marcará los lotes como inactivos. Los movimientos e historial de compras se conservan.`,danger:true,confirmLabel:'Eliminar',onConfirm:doDelete});
  };
  // Compatibilidad legacy (usada en botón "Agregar ingrediente al stock")
  const saveStockEdit=(ingredienteId,nuevoKg)=>{
    const kg=Math.max(0,parseFloat(nuevoKg)||0);
    setInvLotes(prev=>{
      let updated=[...prev];
      const activos=updated.filter(l=>l.activo&&l.ingredienteId===ingredienteId);
      if(activos.length===0){
        const loteId='lote_manual_'+Date.now();
        updated=[...updated,{id:loteId,compraId:'ajuste_manual',ingredienteId,cantidadKgTotal:kg,precioPorKgCOP:0,fechaIngreso:new Date().toISOString().split('T')[0],cantidadKgDisponible:kg,activo:true}];
      } else if(activos.length===1){
        updated=updated.map(l=>l.id===activos[0].id?{...l,cantidadKgDisponible:kg,cantidadKgTotal:Math.max(l.cantidadKgTotal,kg)}:l);
      } else {
        const totalActual=activos.reduce((s,l)=>s+l.cantidadKgDisponible,0);
        updated=updated.map(l=>{
          if(!l.activo||l.ingredienteId!==ingredienteId) return l;
          const fraccion=totalActual>0?l.cantidadKgDisponible/totalActual:1/activos.length;
          return{...l,cantidadKgDisponible:Math.round(kg*fraccion*100)/100};
        });
      }
      try{writeLocal('sdp_lotes',JSON.stringify(updated));}catch(e){}
      return updated;
    });
  };



  // ── v4: cargar / seed inventario
  useEffect(()=>{
    try{
      SetasPrototype.recover(localStorage);
      setInvProveedores(SetasPrototype.read(localStorage,'sdp_proveedores'));
      setInvCompras(SetasPrototype.read(localStorage,'sdp_compras'));
      setInvLotes(SetasPrototype.read(localStorage,'sdp_lotes'));
      setInvMovimientos(SetasPrototype.read(localStorage,'sdp_movimientos'));
      setPeritoInventoryLoaded(true);
    }catch(e){setNoticeDlg({title:"Revisar almacenamiento",msg:e.message});}
    // Bitácora en su propio try/catch: un JSON dañado en las claves de Bodega
    // no debe impedir cargar (ni ocultar) los lotes experimentales guardados.
    try{
      const bl=SetasPrototype.read(localStorage,'sdp_bit_lotes'),bb=SetasPrototype.read(localStorage,'sdp_bit_bolsas'),bc=SetasPrototype.read(localStorage,'sdp_bit_cosechas');const bt=localStorage.getItem('sdp_bit_tasks');
      setBitLotes(bl);setBitBolsas(bb);setBitCosechas(bc);if(bt) setBitTasks(JSON.parse(bt));
      const bre=localStorage.getItem('sdp_room_events');
      if(bre) setRoomEvents(JSON.parse(bre));
      const ir=localStorage.getItem('sdp_inv_reservas');
      if(ir){
        const parsedReservas=JSON.parse(ir);
        // Una reserva vencida no puede seguir bloqueando kilos: se limpia
        // ya al rehidratar, no solo cuando alguien vuelve a evaluar un plan.
        const ledgerApi=typeof window!=='undefined'?window.SetasInventoryLedger:null;
        const vigentes=ledgerApi?ledgerApi.expireDue(parsedReservas,Date.now()):parsedReservas;
        setInvReservas(vigentes);
        if(ledgerApi&&JSON.stringify(vigentes)!==JSON.stringify(parsedReservas)){
          try{writeLocal('sdp_inv_reservas',JSON.stringify(vigentes));}catch(e){}
        }
      }
      const sq=localStorage.getItem('sdp_sync_queue');
      const syncQueueApi=typeof window!=='undefined'?window.SetasSyncQueue:null;
      if(sq&&syncQueueApi) setSyncQueue(syncQueueApi.deserialize(sq));
    }catch(e){
      setMetricsLoadError(true);
      setNoticeDlg({title:'No se pudo cargar la Bitácora',msg:'Los datos guardados de lotes experimentales no se pudieron leer (formato dañado). No se sobrescribieron: revisar el almacenamiento del navegador antes de crear nuevos lotes.'});
    }finally{
      setBitLotesLoaded(true);
    }
  },[]);

  // Ref con el valor más reciente de syncQueue para que el drenador (abajo)
  // pueda leerlo dentro de un bucle async sin esperar a que React vuelva a
  // renderizar entre una operación y la siguiente.
  const syncQueueRef=React.useRef(syncQueue);
  useEffect(()=>{ syncQueueRef.current=syncQueue; },[syncQueue]);

  // ── Drenador de la cola de sincronización de Bitácora (SetasSyncQueue).
  // Hook de nivel superior: se llama siempre, en el mismo orden, nunca desde
  // dentro de una IIFE de render ni detrás de un return condicional.
  useEffect(()=>{
    let cancelled=false; // ignora resultados tardíos si el efecto se desmonta
    // Una sola pasada en vuelo (mismo patrón que invSyncRef/runInventorySync):
    // si una operación tarda más que el intervalo de 15s, el montaje, el
    // setInterval y el evento 'online' pueden llamar a drainAll casi a la
    // vez; sin este guard, dos pasadas ven la misma op como 'pending' y la
    // mandan dos veces a Firestore.
    const drainRef={inFlight:null,again:false};

    const drainOnce=async()=>{
      const syncQueueApi=typeof window!=='undefined'?window.SetasSyncQueue:null;
      // Bitácora y, desde ADR-0009, los documentos de Bodega y el libro de
      // asientos (firebase/remote-sync.js) salen por la misma cola.
      const remoteDb=typeof window!=='undefined'?window.SetasRemoteSyncDB:null;
      const bitacoraDb=typeof window!=='undefined'&&window.SetasBitacoraDB?{...window.SetasBitacoraDB,...(remoteDb||{})}:null;
      // Sin el módulo de cola, sin el backend de Firestore, o sin red: la
      // cola simplemente espera — es justo lo que debe pasar.
      if(!syncQueueApi||!bitacoraDb) return;
      if(typeof navigator!=='undefined'&&navigator.onLine===false) return;
      // Se procesa de a una operación por vez, siempre esperando (await) el
      // resultado antes de tomar la siguiente: el orden de la cola importa
      // (FIFO), y mandar varias en paralelo podría hacer que la llamada de
      // un cambio viejo llegue a Firestore después que la de uno más nuevo
      // sobre el mismo lote/bolsa/cosecha, pisándolo.
      while(!cancelled){
        const op=syncQueueApi.nextPending(syncQueueRef.current,Date.now());
        if(!op) break;
        const fn=bitacoraDb[op.type];
        // Operación de remote-sync.js con el módulo todavía cargando: se
        // espera a la próxima pasada en vez de gastar un intento.
        if(typeof fn!=='function'&&!remoteDb) break;
        let updatedQueue;
        try{
          if(typeof fn!=='function') throw new Error('Operación desconocida para SetasBitacoraDB: '+op.type);
          await fn(...op.args);
          updatedQueue=syncQueueApi.markSynced(syncQueueRef.current,op);
        }catch(err){
          updatedQueue=syncQueueApi.markFailed(syncQueueRef.current,op,err,Date.now());
        }
        if(cancelled) return;
        syncQueueRef.current=updatedQueue;
        setSyncQueue(updatedQueue);
        try{writeLocal('sdp_sync_queue',syncQueueApi.serialize(updatedQueue));}catch(e){}
      }
    };

    const drainAll=()=>{
      if(drainRef.inFlight){drainRef.again=true;return drainRef.inFlight;}
      drainRef.inFlight=drainOnce().finally(()=>{
        drainRef.inFlight=null;
        if(drainRef.again){drainRef.again=false;drainAll();}
      });
      return drainRef.inFlight;
    };

    drainAll();
    const intervalId=setInterval(drainAll,15000);
    const onOnline=()=>drainAll();
    window.addEventListener('online',onOnline);

    return ()=>{
      cancelled=true;
      clearInterval(intervalId);
      window.removeEventListener('online',onOnline);
    };
  },[]);

  // ── Sincronización entre dispositivos (ADR-0009, device-sync.js).
  // Cada colección compartida se lee en vivo de Firestore y se fusiona con la
  // copia local a tres bandas; lo que el servidor no tiene sale por la misma
  // cola que Bitácora. Bodega se sincroniza como libro de asientos y la lista
  // de lotes (sdp_lotes) se recalcula desde él.
  const deviceSyncCtxRef=useRef({deviceId:null,n:0});
  const nextDeviceSyncCtx=()=>{
    const r=deviceSyncCtxRef.current;
    if(!r.deviceId){
      try{
        r.deviceId=localStorage.getItem('sdp_device_id');
        if(!r.deviceId){
          r.deviceId='dev_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8);
          writeLocal('sdp_device_id',r.deviceId);
        }
      }catch(e){r.deviceId=r.deviceId||'dev_'+Math.random().toString(36).slice(2,10);}
    }
    r.n+=1;
    return {deviceId:r.deviceId,at:new Date().toISOString(),nonce:String(r.n)};
  };
  const serverSeenRef=useRef(new Set());
  // Ciclos de sala (ver el bloque "Ciclos de sala" más abajo). Se declaran
  // aquí porque también los sincroniza este bloque.
  const [roomCycles,setRoomCycles]=useState(()=>{try{return SetasPrototype.read(localStorage,'sdp_room_cycles');}catch(e){return [];}});
  const [remoteSync,setRemoteSync]=useState({status:'offline',lastServerAt:null,overdrawn:[],error:null});
  const [deviceOnline,setDeviceOnline]=useState(typeof navigator==='undefined'||navigator.onLine!==false);
  useEffect(()=>{
    const on=()=>setDeviceOnline(true);const off=()=>setDeviceOnline(false);
    window.addEventListener('online',on);window.addEventListener('offline',off);
    return ()=>{window.removeEventListener('online',on);window.removeEventListener('offline',off);};
  },[]);
  const remoteSyncLabel=()=>{
    const planner=typeof window!=='undefined'?window.SetasDeviceSync:null;
    return planner?planner.describeRemote({...remoteSync,online:deviceOnline}):'';
  };
  // Junto al estado de la cola: solo aparece cuando lo que se ve puede no ser
  // lo que tienen los demás equipos.
  const remoteSyncNote=()=>{
    const text=remoteSyncLabel();
    if(!text||text==='Al día con el servidor') return null;
    return <span data-testid="remote-sync-state" style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:remoteSync.status==='error'?'var(--coral-700)':'var(--ink-2)'}}>· {text}</span>;
  };
  // Escribe en un solo paso atómico lo que decidió el planificador, refleja
  // cada clave en su estado de React y encola los envíos.
  const applyDeviceSyncPlan=plan=>{
    if(!plan) return;
    if(plan.entries&&plan.entries.length){
      try{SetasPrototype.persist(localStorage,plan.entries);}
      catch(e){
        // Nada cambió (persist es atómico); la próxima lectura lo reintenta.
        setRemoteSync(st=>({...st,status:'error',error:e.message}));
        if(e&&e.name==='QuotaExceededError') bitQuotaWarn();
        return;
      }
      const setters={sdp_bit_lotes:setBitLotes,sdp_bit_bolsas:setBitBolsas,sdp_bit_cosechas:setBitCosechas,sdp_movimientos:setInvMovimientos,sdp_compras:setInvCompras,sdp_proveedores:setInvProveedores,sdp_inv_reservas:setInvReservas,sdp_room_cycles:setRoomCycles,
        // Las revisiones se releen con readRecords: un registro inválido llegado
        // de otro equipo se muestra como error, igual que uno dañado en local.
        [SetasProductionReadiness.KEY]:()=>{try{setProductionEvidence({records:SetasProductionReadiness.readRecords(localStorage),error:''});}catch(e){setProductionEvidence({records:[],error:e.message});}},
        [SetasAutoclaveQualification.KEY]:()=>setAutoclaveQual(readAutoclaveQualification()),
        [SetasThermalMapping.KEY]:()=>setThermalMapping(readThermalMapping())};
      for(const [key,value] of plan.entries){
        if(key==='sdp_lotes'){invLotesRef.current=value;setInvLotes(value);}
        else if(setters[key]) setters[key](value);
      }
    }
    if(plan.ops&&plan.ops.length){
      const planner=window.SetasDeviceSync;
      setSyncQueue(prev=>{
        const {queue,dropped}=planner.enqueueAll(prev,plan.ops,Date.now());
        if(dropped) console.warn('[SetasDeviceSync] cola llena: '+dropped+' envío(s) quedan para la próxima pasada');
        syncQueueRef.current=queue;
        try{writeLocal('sdp_sync_queue',window.SetasSyncQueue.serialize(queue));}catch(e){bitQuotaWarn();}
        return queue;
      });
    }
    if(Array.isArray(plan.overdrawn)){
      setRemoteSync(st=>JSON.stringify(st.overdrawn)===JSON.stringify(plan.overdrawn)?st:{...st,overdrawn:plan.overdrawn});
    }
  };
  const onRemoteSnapshotRef=useRef(null);
  onRemoteSnapshotRef.current=({coleccion,docs,fromCache})=>{
    const planner=typeof window!=='undefined'?window.SetasDeviceSync:null;
    if(!planner) return;
    let plan;
    try{
      plan=planner.planSnapshot({collection:coleccion,docs,fromCache,read:k=>SetasPrototype.read(localStorage,k),queue:syncQueueRef.current,ctx:nextDeviceSyncCtx()});
    }catch(err){
      setRemoteSync(st=>({...st,status:'error',error:err.message}));
      return;
    }
    applyDeviceSyncPlan(plan);
    if(fromCache) return;
    serverSeenRef.current.add(coleccion);
    const allSeen=planner.ALL_COLLECTIONS.every(c=>serverSeenRef.current.has(c));
    setRemoteSync(st=>({...st,status:'live',error:null,lastServerAt:allSeen?Date.now():st.lastServerAt}));
  };
  useEffect(()=>{
    if(!bitLotesLoaded||!peritoInventoryLoaded) return;
    let unsubs=[];
    let cancelled=false;
    const start=()=>{
      const remote=typeof window!=='undefined'?window.SetasRemoteSyncDB:null;
      const planner=typeof window!=='undefined'?window.SetasDeviceSync:null;
      if(cancelled||!remote||!planner||unsubs.length) return;
      unsubs=planner.ALL_COLLECTIONS.map(c=>remote.suscribirColeccion(c,
        snap=>{if(!cancelled&&onRemoteSnapshotRef.current) onRemoteSnapshotRef.current(snap);},
        ({error})=>{if(!cancelled) setRemoteSync(st=>({...st,status:'error',error:String(error&&(error.code||error.message)||error)}));}));
    };
    start();
    window.addEventListener('setas-remote-sync-ready',start);
    return ()=>{
      cancelled=true;
      window.removeEventListener('setas-remote-sync-ready',start);
      unsubs.forEach(u=>{try{u();}catch(e){}});
    };
  },[bitLotesLoaded,peritoInventoryLoaded]);
  // Cambios de Bodega hechos en este equipo entre dos lecturas del servidor:
  // cualquier camino que escriba sdp_lotes (compra, consumo, ajuste,
  // preparación, respaldo) termina aquí convertido en asientos.
  useEffect(()=>{
    if(!bitLotesLoaded||!peritoInventoryLoaded) return;
    const planner=typeof window!=='undefined'?window.SetasDeviceSync:null;
    if(!planner) return;
    const t=setTimeout(()=>{
      let plan;
      try{
        plan=planner.planLocal({read:k=>SetasPrototype.read(localStorage,k),queue:syncQueueRef.current,ctx:nextDeviceSyncCtx(),seen:[...serverSeenRef.current]});
      }catch(err){console.warn('[SetasDeviceSync] no se pudo registrar el cambio de Bodega',err);return;}
      applyDeviceSyncPlan(plan);
    },400);
    return ()=>clearTimeout(t);
  },[invLotes,invCompras,invProveedores,invReservas,invMovimientos,roomCycles,bitLotesLoaded,peritoInventoryLoaded]);

  // ── Excepciones de Hoy que no salen del motor de clima (today-exceptions.js):
  // sincronización, sobregiro de Bodega, lecturas en cuarentena e incubación
  // más larga que la referencia. Se calculan aquí, fuera del render de Hoy,
  // porque también alimentan las notificaciones.
  // Nodos de control (solo lectura): el último node_status de cada sala con
  // perfil, comparado con su ciclo activo. Sin estado recibido no hay fila.
  const nodeAutomationApi=typeof window!=='undefined'?window.SetasNodeAutomation:null;
  const buildRoomNodeAutomation=(roomId,nowMs=Date.now())=>{
    if(!nodeAutomationApi) return null;
    try{
      return nodeAutomationApi.buildRoomAutomation({
        roomId,
        roomName:(ROOMS_CONFIG[roomId]&&ROOMS_CONFIG[roomId].name)||null,
        statusRows:liveTelemetry.nodeStatusRows(roomId),
        cycles:roomCycles,
        now:nowMs,
      });
    }catch(e){console.warn('[Nodos] no se pudo armar la automatización de la sala',roomId,e);return null;}
  };
  const nodeAutomationRooms=nodeAutomationApi
    ?Object.keys(nodeAutomationApi.PROFILES).map(roomId=>buildRoomNodeAutomation(roomId)).filter(Boolean)
    :[];
  const todayExceptions=(()=>{
    const api=typeof window!=='undefined'?window.SetasTodayExceptions:null;
    const queueApi=typeof window!=='undefined'?window.SetasSyncQueue:null;
    if(!api) return [];
    try{
      return api.buildTodayExceptions({
        nodeRooms:nodeAutomationRooms,
        alerts:liveTelemetry.alerts||[],
        now:Date.now(),
        lotes:bitLotes,
        bolsas:bitBolsas,
        syncStats:queueApi?queueApi.stats(syncQueue,Date.now()):null,
        remoteSync:{...remoteSync,online:deviceOnline},
        overdrawnLots:invLotes.filter(l=>(Number(l.sobregiroKg)||0)>0).map(l=>({...l,name:(INGS.find(g=>g.id===l.ingredienteId)||{}).name})),
        rejected:liveTelemetry.rejected||[],
      });
    }catch(e){console.warn('[Hoy] no se pudieron calcular las excepciones',e);return [];}
  })();
  const runTodayExceptionAction=item=>{
    const a=item&&item.action;
    if(!a) return;
    if(a.type==='retrySync'){
      const queueApi=window.SetasSyncQueue;
      const next=queueApi.retryStuck(syncQueueRef.current,Date.now());
      syncQueueRef.current=next;
      setSyncQueue(next);
      try{writeLocal('sdp_sync_queue',queueApi.serialize(next));}catch(e){}
    }else if(a.type==='goBodega'){setInvTab('stock');goTab('inventario');}
    else if(a.type==='goIoT'){setShowIoTHub(true);}
    else if(a.type==='openRoom'&&a.roomId){setSelectedClimateRoom(a.roomId);goTab('clima');}
    else if(a.type==='openLote'&&a.loteId){openBatchDetail(a.loteId);}
  };

  // Notificaciones del sistema para alarmas nuevas (Banda 1 y clima crítico).
  // Solo mientras la app está abierta, aunque esté en segundo plano: el
  // proyecto no tiene servidor de envío (Firebase Spark), así que con la app
  // cerrada no llegan. Con la pestaña visible no se notifica: ya está en
  // pantalla.
  const [notifyPermission,setNotifyPermission]=useState(()=>{
    try{return typeof Notification!=='undefined'?Notification.permission:'unsupported';}catch(e){return 'unsupported';}
  });
  const requestNotifyPermission=()=>{
    try{
      if(typeof Notification==='undefined') return;
      Promise.resolve(Notification.requestPermission()).then(p=>setNotifyPermission(p)).catch(()=>{});
    }catch(e){}
  };
  const notifiedRef=useRef(new Set());
  const notifyItems=[
    ...todayExceptions,
    ...(liveTelemetry.alerts||[]).filter(a=>a.severity==='critico'||a.severity==='alarma')
      .map(a=>({id:'clima:'+a.key,severity:'alarma',title:`${a.roomId||'Sala'}: ${a.msg||a.metricLabel||'alerta de clima'}`,detail:a.action||''})),
  ];
  const notifyKey=notifyItems.filter(i=>i.severity==='alarma').map(i=>i.id).sort().join('|');
  useEffect(()=>{
    const api=typeof window!=='undefined'?window.SetasTodayExceptions:null;
    if(!api) return;
    const {send,notified}=api.notificationsToSend(notifyItems,notifiedRef.current);
    notifiedRef.current=notified;
    if(!send.length||notifyPermission!=='granted') return;
    if(typeof document!=='undefined'&&document.visibilityState==='visible') return;
    const show=item=>{
      const opts={body:item.detail||'',tag:'setas-'+item.id,icon:'favicon.svg'};
      // serviceWorker.ready no se resuelve nunca si no hay service worker
      // registrado: sin el límite de tiempo la notificación no saldría.
      const swReady=typeof navigator!=='undefined'&&navigator.serviceWorker&&navigator.serviceWorker.ready
        ?Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(new Error('sin service worker')),3000))])
        :Promise.reject(new Error('sin service worker'));
      const viaSw=swReady.then(reg=>reg.showNotification('Setas OS · '+item.title,opts));
      viaSw.catch(()=>{try{new Notification('Setas OS · '+item.title,opts);}catch(e){}});
    };
    send.slice(0,3).forEach(show);
  },[notifyKey,notifyPermission]);

  // ── Ciclos de sala (room-cycle.js + room-cycle-targets.js). Un ciclo une
  // sala, especie, etapa y lotes; mientras está activo, sus bandas reemplazan
  // las fijas de la sala (ROOM_TARGET_BANDS) para las alertas. Se guardan en
  // sdp_room_cycles y se sincronizan entre equipos (ADR-0009).
  useEffect(()=>{
    // El puente de aprendizaje (production-learning-bridge.js) también escribe
    // ciclos; avisa con este evento.
    const reload=()=>{try{setRoomCycles(SetasPrototype.read(localStorage,'sdp_room_cycles'));}catch(e){}};
    window.addEventListener('setas-room-cycle-updated',reload);
    return ()=>window.removeEventListener('setas-room-cycle-updated',reload);
  },[]);
  // Un ciclo puede empezar o terminar sin que nadie toque nada (startAt en el
  // futuro, endAt en el pasado): se reevalúa cada minuto.
  const [cycleClock,setCycleClock]=useState(()=>Date.now());
  // Una edición o sincronización puede cruzar un minuto antes del próximo tick.
  useEffect(()=>setCycleClock(Date.now()),[roomCycles]);
  useEffect(()=>{const t=setInterval(()=>setCycleClock(Date.now()),60000);return ()=>clearInterval(t);},[]);
  const cycleTargetsApi=typeof window!=='undefined'?window.SetasRoomCycleTargets:null;
  const effectiveRoomBands=cycleTargetsApi?cycleTargetsApi.effectiveBands(ROOM_TARGET_BANDS,roomCycles,cycleClock):ROOM_TARGET_BANDS;
  const activeRoomCycles=cycleTargetsApi?cycleTargetsApi.activeCycles(roomCycles,cycleClock):[];
  const effectiveBandsKey=JSON.stringify(effectiveRoomBands);
  useEffect(()=>{
    liveTelemetry.applyBands(effectiveRoomBands);
    liveTelemetry.applyCycles(activeRoomCycles);
  },[effectiveBandsKey,activeRoomCycles.map(c=>c.id).join('|')]);

  const persistRoomCycles=next=>{
    try{SetasPrototype.persist(localStorage,[['sdp_room_cycles',next]]);}
    catch(e){setNoticeDlg({title:'No se pudo guardar el ciclo',msg:e.message});return false;}
    setRoomCycles(next);
    return true;
  };
  const closeRoomCycle=(cycle,{at=new Date().toISOString(),list=roomCycles}={})=>{
    const closed={...cycle,state:'closed',endAt:at};
    const next=list.map(c=>c.id===cycle.id?closed:c);
    if(!persistRoomCycles(next)) return null;
    // Al cerrar, el puente materializa la evidencia de cada lote del ciclo.
    try{window.SetasProductionLearning&&window.SetasProductionLearning.onCycleClosed({cycleId:cycle.id});}catch(e){}
    return next;
  };

  const CYCLE_METRICS=[
    {key:'temperature_c',label:'Temperatura aire',unit:'°C'},
    {key:'rh_pct',label:'Humedad relativa',unit:'%'},
    {key:'co2_ppm',label:'CO₂',unit:'ppm'},
    {key:'substrate_temperature_c',label:'Temperatura núcleo',unit:'°C'},
  ];
  const [cycleForm,setCycleForm]=useState(null);
  const [cycleFormError,setCycleFormError]=useState('');
  const toLocalInput=iso=>{const d=new Date(iso);if(!Number.isFinite(d.getTime()))return '';const p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;};
  // Bandas del formulario: lo sugerido por species.yaml para especie × etapa,
  // salvo las métricas que el operario ya editó (source 'manual').
  const suggestedCycleBands=(speciesId,stage,current={})=>{
    const sug=cycleTargetsApi?cycleTargetsApi.suggestTargets(speciesId,stage).targets:{};
    const out={};
    for(const m of CYCLE_METRICS){
      if(current[m.key]&&current[m.key].source==='manual'){out[m.key]=current[m.key];continue;}
      const b=sug[m.key];
      out[m.key]=b?{min:b.min??'',max:b.max??'',target:b.target??'',source:b.source}:{min:'',max:'',target:'',source:null};
    }
    return out;
  };
  const openCycleForm=({roomId,stage='incubation',batchIds=null,speciesId=null,previous=null}={})=>{
    const room=roomId||selectedClimateRoom||Object.keys(ROOMS_CONFIG)[0];
    const activos=bitLotes.filter(l=>!['completado','descartado'].includes(l.estado));
    const ids=batchIds||activos.filter(l=>l.sala===room||l.ubicacion===room).map(l=>l.id);
    const lote=bitLotes.find(l=>ids.includes(l.id));
    const sp=speciesId||(lote&&(lote.sKey||lote.especie))||'';
    setCycleFormError('');
    setCycleForm({roomId:room,stage,batchIds:ids,speciesId:sp,startAt:toLocalInput(new Date().toISOString()),notes:'',previousId:previous?previous.id:null,bands:suggestedCycleBands(sp,stage)});
  };
  const submitCycleForm=()=>{
    const f=cycleForm;
    const rcApi=window.SetasRoomCycle;
    if(!f||!rcApi) return;
    const startIso=f.startAt?new Date(f.startAt).toISOString():null;
    const num=v=>v===''||v==null?null:Number(v);
    const targets={};
    for(const m of CYCLE_METRICS){
      const b=f.bands[m.key]||{};
      if(num(b.min)==null&&num(b.max)==null) continue;
      targets[m.key]={min:num(b.min),max:num(b.max),target:num(b.target),source:b.source||'manual'};
    }
    const cycle={id:'RC_'+f.roomId+'_'+Date.now(),roomId:f.roomId,speciesId:f.speciesId,batchIds:f.batchIds,stage:f.stage,state:'active',startAt:startIso,endAt:null,targets,notes:f.notes||null,provenance:{type:'manual'}};
    const errors=rcApi.validateRoomCycle(cycle);
    if(errors.length){
      const msg={
        'missing speciesId':'elige la especie','at least one batchId is required':'selecciona al menos un lote','invalid startAt':'indica la fecha de inicio',
      };
      setCycleFormError('Revisar el ciclo: '+errors.map(e=>msg[e]||(/min exceeds max/.test(e)?`${e.split(':')[0]}: el mínimo supera el máximo`:e)).join('; ')+'.');
      return;
    }
    let list=roomCycles;
    // Avanzar etapa = cerrar el ciclo anterior en el instante en que empieza
    // el nuevo: la evidencia queda separada por etapa.
    const previous=f.previousId?list.find(c=>c.id===f.previousId):null;
    if(previous&&previous.state==='active'){
      const closedList=closeRoomCycle(previous,{at:startIso,list});
      if(!closedList) return;
      list=closedList;
    }
    if(persistRoomCycles([...list,rcApi.normalizeRoomCycle(cycle)])) setCycleForm(null);
  };

  const speciesLabel=key=>(SPP&&SPP[key]&&SPP[key].name)||key||'sin especie';
  const bandText=b=>{
    if(!b) return '—';
    const parts=[];
    if(b.min!=null&&b.max!=null) parts.push(`${b.min}–${b.max}`);
    else if(b.max!=null) parts.push(`≤ ${b.max}`);
    else if(b.min!=null) parts.push(`≥ ${b.min}`);
    if(b.target!=null) parts.push(`objetivo ${b.target}`);
    return parts.join(' · ')||'—';
  };
  const renderRoomCyclePanel=()=>{
    const api=cycleTargetsApi;
    if(!api) return null;
    const roomId=selectedClimateRoom;
    const room=ROOMS_CONFIG[roomId]||{name:roomId};
    const active=api.activeCycleForRoom(roomCycles,roomId,cycleClock);
    const history=roomCycles.filter(c=>c.roomId===roomId&&c.state==='closed').sort((a,b)=>String(b.endAt).localeCompare(String(a.endAt))).slice(0,3);
    const stageLabel=st=>api.STAGE_LABELS[st]||st;
    const next=active?api.NEXT_STAGE[active.stage]:null;
    const days=active?Math.max(0,Math.floor((cycleClock-Date.parse(active.startAt))/86400000)):null;
    return <section className="climate-overview" data-testid="room-cycle-panel" aria-labelledby="room-cycle-title">
      <div className="climate-section-head">
        <div>
          <span className="climate-eyebrow">Ciclo de sala · {room.name}</span>
          <h2 id="room-cycle-title">{active?`${stageLabel(active.stage)} · ${speciesLabel(active.speciesId)}`:'Sin ciclo activo'}</h2>
        </div>
      </div>
      {active?(
        <div data-testid="room-cycle-active" data-stage={active.stage}>
          <div style={{fontFamily:'var(--font-sans)',fontSize:'var(--text-sm)',color:'var(--ink-1)',marginBottom:10}}>
            Día {days} · desde {new Date(active.startAt).toLocaleDateString('es-CO')} · {active.batchIds.length} lote{active.batchIds.length===1?'':'s'}: {active.batchIds.map(id=>(bitLotes.find(l=>l.id===id)||{}).codigo||id).join(', ')}
          </div>
          <table className="inventory-stock-table" data-testid="room-cycle-bands" style={{width:'100%',marginBottom:12}}>
            <thead><tr><th>Métrica</th><th>Banda del ciclo</th><th>Origen</th></tr></thead>
            <tbody>
              {CYCLE_METRICS.map(m=>{
                const b=active.targets&&active.targets[m.key];
                const has=b&&(b.min!=null||b.max!=null);
                return <tr key={m.key} data-metric={m.key}>
                  <td>{m.label}</td>
                  <td>{has?`${bandText(b)} ${m.unit}`:'Banda fija de la sala'}</td>
                  <td><span className="sdp-provenance">{has?(api.SOURCE_LABELS[b.source]||b.source):'—'}</span></td>
                </tr>;
              })}
            </tbody>
          </table>
          <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
            {next&&<button type="button" className="inv-btn inv-btn-pri" onClick={()=>openCycleForm({roomId,stage:next,batchIds:active.batchIds,speciesId:active.speciesId,previous:active})}>Avanzar a {stageLabel(next)}</button>}
            <button type="button" className="inv-btn inv-btn-sec" onClick={()=>setConfirmDlg({title:'Cerrar ciclo de sala',msg:`¿Cerrar el ciclo de ${stageLabel(active.stage)} en ${room.name}? La sala vuelve a sus bandas fijas y se registra la evidencia de cada lote.`,confirmLabel:'Cerrar ciclo',onConfirm:()=>closeRoomCycle(active)})}>Cerrar ciclo</button>
          </div>
        </div>
      ):(
        <div>
          <p style={{fontFamily:'var(--font-sans)',fontSize:'var(--text-sm)',color:'var(--ink-1)',margin:'0 0 10px'}}>Las alertas usan las bandas fijas de la sala. Iniciar un ciclo para usar las de la especie y etapa que hay dentro.</p>
          <button type="button" className="inv-btn inv-btn-pri" data-testid="room-cycle-start" onClick={()=>openCycleForm({roomId})}>Iniciar ciclo</button>
        </div>
      )}
      {history.length>0&&<details style={{marginTop:12}}>
        <summary style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',cursor:'pointer'}}>Ciclos anteriores ({history.length})</summary>
        <ul style={{margin:'6px 0 0',paddingLeft:18,fontFamily:'var(--font-sans)',fontSize:'var(--text-xs)'}}>
          {history.map(c=><li key={c.id}>{stageLabel(c.stage)} · {speciesLabel(c.speciesId)} · {new Date(c.startAt).toLocaleDateString('es-CO')} – {new Date(c.endAt).toLocaleDateString('es-CO')}</li>)}
        </ul>
      </details>}
      {cycleForm&&renderCycleForm()}
    </section>;
  };
  const renderCycleForm=()=>{
    const api=cycleTargetsApi;
    const f=cycleForm;
    const set=patch=>setCycleForm(prev=>({...prev,...patch}));
    const activos=bitLotes.filter(l=>!['completado','descartado'].includes(l.estado));
    const speciesOptions=[...new Set([f.speciesId,...activos.filter(l=>f.batchIds.includes(l.id)).map(l=>l.sKey||l.especie)].filter(Boolean))];
    const setBand=(key,field,value)=>setCycleForm(prev=>({...prev,bands:{...prev.bands,[key]:{...prev.bands[key],[field]:value,source:'manual'}}}));
    const CYCLE_INP={fontFamily:'var(--font-mono)',fontSize:'var(--text-sm)',border:'1px solid var(--border-hairline)',borderRadius:0,padding:'8px 10px',minHeight:44,background:'var(--paper-0)',color:'var(--ink-0)',width:'100%',boxSizing:'border-box'};
    const lbl={display:'block',fontFamily:'var(--font-mono)',fontSize:'var(--text-2xs)',fontWeight:700,textTransform:'uppercase',color:'var(--ink-2)',marginBottom:4};
    return <AccessibleModal onClose={()=>setCycleForm(null)} label={f.previousId?'Avanzar ciclo de sala':'Iniciar ciclo de sala'} dialogStyle={{width:640,maxWidth:'calc(100vw - 32px)',maxHeight:'calc(100vh - 80px)',overflowY:'auto'}}>
      <h2 style={{fontFamily:'var(--font-serif)',fontWeight:700,fontSize:'var(--sim-text-xl)',margin:'0 0 12px'}}>{f.previousId?'Avanzar ciclo de sala':'Iniciar ciclo de sala'}</h2>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:12,marginBottom:12}}>
        <label><span style={lbl}>Sala</span>
          <select aria-label="Sala del ciclo" style={CYCLE_INP} value={f.roomId} disabled={!!f.previousId} onChange={e=>set({roomId:e.target.value})}>
            {Object.values(ROOMS_CONFIG).map(r=><option key={r.id} value={r.id}>{r.name}</option>)}
          </select></label>
        <label><span style={lbl}>Etapa</span>
          <select aria-label="Etapa del ciclo" style={CYCLE_INP} value={f.stage} onChange={e=>set({stage:e.target.value,bands:suggestedCycleBands(f.speciesId,e.target.value,f.bands)})}>
            {Object.entries(api.STAGE_LABELS).map(([k,v])=><option key={k} value={k}>{v}</option>)}
          </select></label>
        <label><span style={lbl}>Especie</span>
          <select aria-label="Especie del ciclo" style={CYCLE_INP} value={f.speciesId} onChange={e=>set({speciesId:e.target.value,bands:suggestedCycleBands(e.target.value,f.stage,f.bands)})}>
            {!f.speciesId&&<option value="">Elegir especie</option>}
            {(speciesOptions.length?speciesOptions:Object.keys(SPP||{})).map(k=><option key={k} value={k}>{speciesLabel(k)}</option>)}
          </select></label>
        <label><span style={lbl}>Inicio</span>
          <input aria-label="Inicio del ciclo" type="datetime-local" style={CYCLE_INP} value={f.startAt} onChange={e=>set({startAt:e.target.value})}/></label>
      </div>
      <fieldset style={{border:'1px solid var(--border-hairline)',padding:10,marginBottom:12}}>
        <legend style={lbl}>Lotes en la sala</legend>
        {activos.length===0&&<div style={{fontFamily:'var(--font-sans)',fontSize:'var(--text-xs)'}}>No hay lotes activos en Bitácora.</div>}
        {activos.map(l=><label key={l.id} style={{display:'flex',alignItems:'center',gap:8,minHeight:44,fontFamily:'var(--font-sans)',fontSize:'var(--text-sm)'}}>
          <input type="checkbox" checked={f.batchIds.includes(l.id)} onChange={e=>set({batchIds:e.target.checked?[...f.batchIds,l.id]:f.batchIds.filter(x=>x!==l.id)})}/>
          {l.codigo||l.id} · {speciesLabel(l.sKey||l.especie)}{l.sala?` · ${(ROOMS_CONFIG[l.sala]||{}).name||l.sala}`:''}
        </label>)}
      </fieldset>
      <fieldset style={{border:'1px solid var(--border-hairline)',padding:10,marginBottom:12}}>
        <legend style={lbl}>Bandas de clima</legend>
        <div style={{fontFamily:'var(--font-sans)',fontSize:'var(--text-xs)',color:'var(--ink-1)',marginBottom:8}}>Sugeridas desde {api.KB_SOURCE}. Un valor que cambies queda como consigna de la granja. Una métrica vacía usa la banda fija de la sala.</div>
        {CYCLE_METRICS.map(m=>{
          const b=f.bands[m.key]||{};
          return <div key={m.key} data-band={m.key} style={{display:'grid',gridTemplateColumns:'minmax(120px,1.4fr) 1fr 1fr minmax(120px,1.2fr)',gap:8,alignItems:'center',marginBottom:6}}>
            <span style={{fontFamily:'var(--font-sans)',fontSize:'var(--text-sm)'}}>{m.label} ({m.unit})</span>
            <input aria-label={`${m.label} mínimo`} type="number" inputMode="decimal" style={CYCLE_INP} value={b.min??''} onChange={e=>setBand(m.key,'min',e.target.value)} placeholder="mín"/>
            <input aria-label={`${m.label} máximo`} type="number" inputMode="decimal" style={CYCLE_INP} value={b.max??''} onChange={e=>setBand(m.key,'max',e.target.value)} placeholder="máx"/>
            <span className="sdp-provenance" data-band-source={b.source||'none'}>{b.source?(api.SOURCE_LABELS[b.source]||b.source):'Sin valor en la KB'}</span>
          </div>;
        })}
      </fieldset>
      <label><span style={lbl}>Notas</span>
        <textarea aria-label="Notas del ciclo" style={{...CYCLE_INP,width:'100%',minHeight:60}} value={f.notes} onChange={e=>set({notes:e.target.value})}/></label>
      {cycleFormError&&<div role="alert" style={{color:'var(--coral-700)',fontFamily:'var(--font-sans)',fontSize:'var(--text-sm)',marginTop:8}}>{cycleFormError}</div>}
      <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:14}}>
        <button type="button" className="inv-btn inv-btn-sec" onClick={()=>setCycleForm(null)}>Cancelar</button>
        <button type="button" className="inv-btn inv-btn-pri" onClick={submitCycleForm}>{f.previousId?'Cerrar etapa y avanzar':'Iniciar ciclo'}</button>
      </div>
    </AccessibleModal>;
  };

  // ── Deep-Linking canónico: resolver lote / bolsa / canastilla tras confirmar carga de datos locales (v5.1)
  useEffect(()=>{
    if(!bitLotesLoaded||initialDeepLinkHandled.current) return;
    initialDeepLinkHandled.current=true;
    try{
      const navigation=typeof window!=='undefined'?window.SetasOSNavigation:null;
      const target=navigation?.resolveOperationalTarget
        ?navigation.resolveOperationalTarget(window.location)
        :null;
      if(!target) return;

      if(target.kind==='crate'&&target.crateCode){
        goTab('bitacora');
        openFieldScanSheet('harvest');
        const sheetApi=typeof window!=='undefined'?window.SetasBatchSheet:null;
        const resolved=sheetApi?sheetApi.resolveScan(target.crateCode,{crates:sheetApi.CONFIG_CRATES||[]}):null;
        if(resolved&&(resolved.kind==='crate'||resolved.kind==='crate_unregistered')){
          setHarvestActiveCrate({
            crateId:resolved.crateId||('crate_'+resolved.crateCode),
            crateCode:resolved.crateCode,
            taraGramos:resolved.taraGramos,
            taraSource:resolved.taraSource||(resolved.taraGramos!==null?'catalog_default':'unverified'),
            harvestId:'COS_'+Date.now()+'_'+Math.random().toString(36).slice(2,8),
          });
          setHarvestGrossInput('');
          setHarvestQuality(EMPTY_HARVEST_QUALITY);
          setHarvestTareInput(resolved.taraGramos!==null?String(resolved.taraGramos):'');
          setHarvestTareSource(resolved.taraSource||(resolved.taraGramos!==null?'catalog_default':'unverified'));
        }
        return;
      }

      if(target.batchCode){
        const found=bitLotes.find(l=>
          l.codigo===target.batchCode||
          l.id===target.batchCode||
          (l.codigo&&target.batchCode&&l.codigo.toUpperCase()===target.batchCode.toUpperCase())
        );
        if(found){
          setBitActiveLoteId(found.id);
          goTab('bitacora');
          goBitTab('bit_ficha',true);
          if(target.kind==='bag'&&target.bagCode){
            setQrScannedBagId(target.bagCode);
          }
        }else{
          goTab('bitacora');
          setNoticeDlg({
            title:'Lote no encontrado localmente',
            msg:`Se intentó abrir el lote o bolsa "${target.bagCode||target.batchCode}", pero no está registrado en los datos locales de este dispositivo. Si fue registrado recientemente en otro equipo, sincroniza la bitácora desde la nube.`
          });
        }
      }
    }catch(err){
      console.warn('Error resolviendo target operativo de navegación:', err);
    }
  },[bitLotesLoaded,bitLotes]);

  // ── v4: sincronizar pantry con stock
  useEffect(()=>{
    if(!invLotes.length) return;
    const inStockIds=[...new Set(invLotes.filter(l=>l.activo&&l.cantidadKgDisponible>0).map(l=>l.ingredienteId))];
    // Reemplazar (no acumular) para que ítems con stock=0 queden fuera
    setPantryIds(inStockIds);
  },[invLotes]);

  // Las recetas guardadas nacieron sin estado ni versión. `migrateLegacyRecipe`
  // las marca `legacy` ("Sin versionar") en vez de inventarles un `draft` —que
  // diría que no se han usado, y se usan— o un `approved` —que fabricaría una
  // autorización que nadie dio—. Es idempotente y se persiste una sola vez.
  useEffect(()=>{
    try{
      const s=localStorage.getItem('setas_v6');
      if(!s) return;
      const crudas=JSON.parse(s);
      const lifecycle=typeof window!=='undefined'?window.SetasRecipeLifecycle:null;
      if(!lifecycle){ setSaved(crudas); return; }
      const migradas=crudas.map(r=>lifecycle.migrateLegacyRecipe(r));
      setSaved(migradas);
      const cambio=migradas.some((r,i)=>r!==crudas[i]);
      if(cambio){ try{writeLocal('setas_v6',JSON.stringify(migradas));}catch(e2){} }
    }catch(e){}
  },[]);
  useEffect(()=>{ if(props.onSavedChange) props.onSavedChange(saved); },[saved]);
  useEffect(()=>{try{const s=localStorage.getItem('setas_prices_v1');if(s) setPriceOverrides(JSON.parse(s));}catch(e){};},[]);
  useEffect(()=>{try{const s=localStorage.getItem('sdp_alertas');if(s) setAlertaConfig(JSON.parse(s));}catch(e){};},[]);
  useEffect(()=>{try{const s=localStorage.getItem('sdp_prov_override');if(s) setProvOverride(JSON.parse(s));}catch(e){};},[]);

  // ── Cola de trabajo del turno, derivada del motor de tareas ───────────────
  // Vive aquí y no dentro del cockpit porque el cockpit se pinta desde una IIFE
  // dentro del render: un hook ahí violaría las reglas de React. Lo que el
  // operario ve al entrar es el cockpit, así que la cola tiene que llegarle a él.
  const taskEngine=typeof window!=='undefined'?window.SetasTaskEngine:null;

  // Siembra única: la cola sale de bitTasks, pero todo usuario actual tiene
  // lotes sin ninguna tarea persistida todavía. Si bitTasks está vacío y hay
  // lotes activos, se derivan tareas SOP del estado vigente de cada uno y se
  // persisten una sola vez — después de eso manda el motor.
  React.useEffect(()=>{
    if(bitTasks.length>0) return;
    if(!taskEngine) return;
    const activos=bitLotes.filter(l=>!['completado','descartado'].includes(l.estado));
    if(!activos.length) return;
    const ahora=Date.now();
    const seeded=activos.flatMap(lote=>{
      const toState=lote.lifecycleState||loteLifecycleState(lote);
      try{
        return taskEngine.tasksFromTransition({batchId:lote.id,toState,at:lote.createdAt||new Date(ahora).toISOString(),nowMs:ahora});
      }catch(e){ return []; }
    });
    if(seeded.length) mergeIntoTasks(seeded);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[bitTasks.length,bitLotes.length]);

  /** Índice de objetos para que la cola resuelva código de lote y sala, no ids crudos. */
  const buildTaskIndex=(activeLotes)=>{
    const index={batches:{},rooms:ROOMS_CONFIG};
    activeLotes.forEach(lote=>{
      // Un lote en cuarentena es un caso de bioseguridad, no un paso más del
      // ciclo: su stateLabel lo dice explícito para que cualquier tarea que lo
      // señale (por objectId) se lea como alerta de bioseguridad y no como una
      // transición de rutina más.
      const isQuarantine=lote.estado==='cuarentena'||lote.lifecycleState==='quarantine';
      index.batches[lote.id]={
        code:lote.codigo,
        species:lote.especie,
        stateLabel:isQuarantine?'Lote en Cuarentena · Revisión Fitosanitaria':(lifecycleLabel[loteLifecycleState(lote)]||lote.estado),
        room:lote.sala||lote.ubicacion||null,
      };
    });
    return index;
  };

  const saveR=()=>{
    const nm=saveName.trim();if(!nm||!recipe.length||!balanced||!hasPickedSpecies) return;
    const trSave=an?calcTreatment(an, sKey, effectiveSPP):null;
    const e={id:Date.now(),name:nm,sKey,recipe:[...recipe],date:new Date().toLocaleDateString('es-CO'),eb:an?(compositionComparison?ebForecast.value:an.eb).toFixed(0):'—',cn:an?an.cn.toFixed(1):'—',score:opt.score,cost:an?Math.round(an.cost):0,treatCol:trSave?.col||null,energyCopKg:trSave?.energy?.cop_per_kg_seco||0,...(compositionComparison?{predictionSnapshot:captureCompositionPrediction()}:{} )};
    const u=[e,...saved];setSaved(u);try{writeLocal('setas_v6',JSON.stringify(u));}catch(e2){}
    setSaveName('');setFlash(true);setSaveSyncErr('');setTimeout(()=>setFlash(false),1500);
    // Escritura en Firestore en segundo plano — localStorage ya guardó al instante,
    // así que un fallo de red no bloquea al operador; solo se avisa si no sincronizó.
    // El docRef.id que devuelve Firestore se guarda en el registro local (firestoreId):
    // sin esto, delR no tiene forma de saber qué documento borrar en recetas/ y el
    // registro queda huérfano ahí para siempre.
    if(window.SetasDB){
      window.SetasDB.saveReceta({
        nombre:nm, sKey, ingredientes:recipe.map(r=>({id:r.id,pct:parseFloat(r.p)||0})),
        cn:an?an.cn:null, eb:an?(e.predictionSnapshot?.workingPrediction?.eb??an.eb):null, cost:an?Math.round(an.cost):null, score:opt.score,
        ...(e.predictionSnapshot?{predictionSnapshot:e.predictionSnapshot}:{}),
      }).then(docRef=>{
        setSaved(prev=>{
          const upd=prev.map(r=>r.id===e.id?{...r,firestoreId:docRef.id}:r);
          try{writeLocal('setas_v6',JSON.stringify(upd));}catch(e3){}
          return upd;
        });
      }).catch(err=>setSaveSyncErr('No se sincronizó con el servidor: '+(err.message||err.code||'error desconocido')));
    }
  };
  const promoverReceta=(recetaObj)=>{
    const targetRecipe=recetaObj?.recipe||recipe;
    const targetSKey=recetaObj?.sKey||sKey;
    const targetName=recetaObj?.name||'Receta activa';

    if(!targetRecipe.length){
      setNoticeDlg({title:'Sin receta',msg:'No hay ingredientes en la receta para promover a producción.'});
      return;
    }

    const missingStock=[];
    targetRecipe.forEach(r=>{
      const g=effectiveINGS.find(x=>x.id===r.id);
      const inStockKg=stockMap[r.id]||0;
      if(inStockKg<=0||!stockIds.has(r.id)){
        missingStock.push({name:g?.name||r.id,pct:r.p,inStockKg});
      }
    });

    const executePromotion=()=>{
      setGlobalWorkMode('produccion');
      if(recetaObj&&recetaObj.id){
        const u=saved.map(s=>s.id===recetaObj.id?{...s,esProduccion:true,fechaPromocion:new Date().toLocaleDateString('es-CO')}:s);
        setSaved(u);
        try{writeLocal('setas_v6',JSON.stringify(u));}catch(e){}
      }
      replaceDraft(targetRecipe,{sKey:targetSKey});
      goTab('produccion');
      setNoticeDlg({
        title:'Receta promovida a Producción',
        msg:`La receta "${targetName}" ha sido promovida a Producción oficial. Se han cargado los parámetros en la Hoja de Producción lista para lote.`
      });
    };

    if(missingStock.length>0){
      setConfirmDlg({
        title:'Promover a Producción — Insumos Faltantes',
        msg:`La receta "${targetName}" incluye ingredientes sin stock suficiente en Bodega Tenjo:\n\n• ${missingStock.map(m=>`${m.name} (${m.pct}%) — Stock actual: ${m.inStockKg.toFixed(1)} kg`).join('\n• ')}\n\n¿Deseas promoverla para planificar la producción y compra de insumos?`,
        confirmLabel:'Promover y planificar',
        onConfirm:executePromotion,
      });
    }else{
      executePromotion();
    }
  };
  const loadR=e=>{
    const apply=(receta=e)=>{replaceDraft(receta.recipe,{sKey:receta.sKey,lockedIds:[]});openBuilderSubTab('formular');goTab('formular');setLoadedFlash(true);setTimeout(()=>setLoadedFlash(false),2200);};
    // Una receta aprobada (o retirada) no se edita en sitio: editarla dejaría a
    // los lotes ya producidos con ella sin poder compararse honestamente. El
    // diálogo ofrece el único camino válido, crear la versión siguiente.
    const lifecycle=typeof window!=='undefined'?window.SetasRecipeLifecycle:null;
    if(lifecycle){
      try{ lifecycle.assertEditable(e); }
      catch(err){ setNewVersionFor(e); return; }
    }
    confirmReplaceDraft(e.recipe,{sKey:e.sKey,intro:`Cargar «${e.name}».`},()=>apply());
  };
  // Crea la versión siguiente de una receta aprobada, la guarda en borrador y la
  // carga para editar. La aprobada queda intacta para los lotes que ya la usan.
  const [newVersionFor,setNewVersionFor]=useState(null);
  const confirmNewRecipeVersion=()=>{
    const lifecycle=typeof window!=='undefined'?window.SetasRecipeLifecycle:null;
    if(!lifecycle||!newVersionFor) return;
    try{
      const nueva=lifecycle.newVersionFrom(newVersionFor,{},{actor:fieldOperatorRole,at:new Date().toISOString()});
      const u=[{...nueva,id:Date.now()},...saved];
      setSaved(u);
      try{writeLocal('setas_v6',JSON.stringify(u));}catch(e){}
      setNewVersionFor(null);
      replaceDraft(nueva.recipe,{sKey:nueva.sKey,lockedIds:[]});
      openBuilderSubTab('formular');goTab('formular');
      setNoticeDlg({title:`Versión ${nueva.version} creada`,msg:`«${nueva.name}» v${nueva.version} nace en borrador y ya está cargada para editar. La versión aprobada anterior queda intacta.`});
    }catch(err){ setNewVersionFor(null); setNoticeDlg({title:'No se pudo crear la versión',msg:err.message}); }
  };
  // Promueve una receta por el ciclo de vida. `promote` valida transición y rol:
  // aprobar y retirar exigen dirección, y su error se muestra en vez de tragarse.
  const promoteRecipe=(receta,toState)=>{
    const lifecycle=typeof window!=='undefined'?window.SetasRecipeLifecycle:null;
    if(!lifecycle) return;
    try{
      const actualizada=lifecycle.promote(receta,toState,{
        actor:props.operatorName||'operador-local',
        // El rol tiene una sola procedencia: getFieldOperatorRole(), que lee
        // usuarios/{uid}.rol de la sesión. props.isAdmin es el selector del
        // encabezado y no es autorización (client-invariants.test.js lo exige).
        role:fieldOperatorRole,
        at:new Date().toISOString(),
      });
      const u=saved.map(s=>s.id===receta.id?{...actualizada,id:receta.id}:s);
      setSaved(u);
      try{writeLocal('setas_v6',JSON.stringify(u));}catch(e){}
    }catch(err){ setNoticeDlg({title:'No se pudo cambiar el estado',msg:err.message}); }
  };
  // Protección de UI: solo evita el clic accidental de un operador de campo en
  // una acción destructiva e irreversible — no es seguridad real (toda la app
  // comparte una sola cuenta de Firebase; ver nota junto a OPERATORS en
  // "Setas OS v5.dc.html"). props.isAdmin viene del operador elegido en el
  // picker del encabezado.
  const requireAdmin=fn=>(...args)=>{
    if(!props.isAdmin){ setNoticeDlg({title:'Acción restringida',msg:'Acción reservada a administración. Para continuar, cambiar de operador en el encabezado (ícono de usuario).'}); return; }
    fn(...args);
  };
  const delR=id=>{
    setConfirmDlg({title:'Eliminar receta',msg:'¿Eliminar esta receta guardada? Esta acción no se puede deshacer.',danger:true,confirmLabel:'Eliminar',onConfirm:()=>{
      const receta=saved.find(r=>r.id===id);
      const u=saved.filter(r=>r.id!==id);setSaved(u);try{writeLocal('setas_v6',JSON.stringify(u));}catch(e){}
      // Sin esto el documento en recetas/ (Firestore) queda huérfano para
      // siempre: no hay UI ni proceso que lo purgue — igual que el bug de
      // Bitácora con public_lotes/. Si la receta se guardó antes de este fix
      // (sin firestoreId todavía), no hay nada que borrar del lado remoto.
      if(receta?.firestoreId&&window.SetasDB?.deleteReceta){
        window.SetasDB.deleteReceta(receta.firestoreId).catch(err=>console.warn('No se pudo borrar la receta en Firestore:',err));
      }
    }});
  };
  // Registra el EB real observado tras cosechar un lote de una prueba guardada.
  // Antes cada análisis del Perito/Formulador era puramente teórico (fórmulas
  // fijas) sin retroalimentación de qué pasó realmente en producción — esto
  // no cambia el score todavía, pero deja el dato (eb estimado vs ebReal)
  // visible en el Recetario para que el usuario vea qué tan bien predice el
  // modelo en su bodega concreta, y es la base para calibrar la matriz más
  // adelante con datos reales en vez de solo teoría.
  const setEbRealFor=id=>{
    const entry=saved.find(s=>s.id===id);
    if(!entry) return;
    setPromptDlg({title:'Registrar EB real',label:`EB real obtenida al final del ciclo (%) · estimado: ${entry.eb}%`,placeholder:String(entry.eb),confirmLabel:'Confirmar resultado final',onSubmit:val=>{
      const n=finiteEB(val);
      if(n==null) return;
      const ebReal=Math.round(n*10)/10;
      const u=saved.map(s=>s.id===id?{...s,ebReal,outcome:confirmedOutcome(ebReal)}:s);
      setSaved(u);
      try{writeLocal('setas_v6',JSON.stringify(u));}catch(e){}
    }});
  };

  const effectiveINGS=useMemo(()=>INGS.map(ing=>{
    const invPr=precioPonderado(ing.id,invLotes);
    if(invPr!==null) return{...ing,cost:Math.round(invPr)};
    if(priceOverrides[ing.id]!==undefined) return{...ing,cost:priceOverrides[ing.id]};
    return ing;
  }),[priceOverrides,invLotes]);
  const optimizerINGS=useMemo(()=>effectiveINGS.filter(g=>!disabledIngIds.includes(g.id)),[effectiveINGS,disabledIngIds]);
  const fings=useMemo(()=>{
    const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const terms=normalize(search).trim().split(/\s+/).filter(Boolean);
    return effectiveINGS.filter(g=>{
    const text=normalize([g.name,...(g.tags||[])].join(' '));
    const ms=terms.every(term=>text.includes(term));
    const roleMatch=cat==='all'||(cat==='aditivo'?['aditivo_ph','aditivo_estructura','aditivo_micronutriente','aditivo_arrancador'].includes(g.role):g.role===cat);
    return ms&&roleMatch;
  }).sort((a,b)=>a.name.localeCompare(b.name));
  },[search,cat,effectiveINGS]);
  const visibleIngredients=useMemo(()=>{
    let rows=usePantry?fings.filter(g=>pantryIds.includes(g.id)):fings;
    if(showCompatOnly){
      const compatibleIds=new Set(INGS.filter(i=>i.cs&&i.cs.includes(sKey)).map(i=>i.id));
      rows=rows.filter(g=>compatibleIds.has(g.id));
    }
    return rows;
  },[usePantry,fings,pantryIds,showCompatOnly,sKey]);
  const showRoleGroups=groupByRole&&cat==='all'&&search.trim().length===0;
  const hasIngredientViewFilters=cat!=='all'||search.trim().length>0||showCompatOnly;
  const resetIngredientView=()=>{
    setSearch('');
    setCat('all');
    setShowCompatOnly(false);
    setGroupByRole(true);
    setAllRoleGroups(false);
  };

  // Calibración por evidencia real: lotes de Bitácora con peso seco y cosechas
  // registradas. Sin lotes reales n=0 y weight=0 — el score cae limpio al EB
  // teórico en vez de mezclarse con las filas de demo del shell.
  const histRows=useMemo(()=>bitacoraObservations(bitLotes,bitCosechas),[bitLotes,bitCosechas]);
  const histStats=useMemo(()=>historicalEB(sKey,histRows,recipe),[sKey,histRows,recipe]);
  const effectiveSPP=useMemo(()=>SetasSpeciesTargetsApi.applyToSpp(SPP,sKey,recipe,effectiveINGS),[sKey,recipe,effectiveINGS]);
  // Búsquedas híbridas desde receta vacía: objetivos de la clase por defecto de
  // la especie (sin receta no hay sustrato que clasificar). No depende de
  // `recipe`, así que no relanza la búsqueda en cada edición de la receta.
  const searchSPP=useMemo(()=>SetasSpeciesTargetsApi.applyToSpp(SPP,sKey,[],optimizerINGS),[sKey,optimizerINGS]);
  // Especie activa con targets resueltos (D5/D8) — todo el render de este
  // componente lee `sp` de aquí, no del catálogo legado SPP[sKey].
  const sp=effectiveSPP[sKey];
  const an=useMemo(()=>analyze(recipe,sKey,effectiveINGS,effectiveSPP),[recipe,sKey,effectiveINGS,effectiveSPP]);
  // Los inputs de humedad del batch siguen el objetivo resuelto (D5) al cambiar
  // de especie o de clase de sustrato, salvo que el operador ya los haya editado
  // a mano — en cuyo caso su valor manual no se pisa.
  const moistureTouched=useRef({hObj:sessionStorage.getItem('setas_capture_v1:prodH')!=null});
  useEffect(()=>{
    const t=an?.moistureTarget; if(t==null) return;
    if(!moistureTouched.current.hObj) setHObj(t);
  },[sKey,an?.targets?.resolvedClass,an?.moistureTarget]);
  const coAnalysis=useMemo(()=>{
    if(!coFormMode||!recipe.length||!window.SetasRecipeOptimizer?.analyzeCoFormulation) return null;
    return window.SetasRecipeOptimizer.analyzeCoFormulation(recipe,coSpecConfig,effectiveINGS,effectiveSPP);
  },[coFormMode,recipe,coSpecConfig,effectiveINGS,effectiveSPP]);
  const compositionComparison=useMemo(()=>CompositionScenarios.compare({recipe,sKey,ings:effectiveINGS,spp:effectiveSPP}),[recipe,sKey,effectiveINGS,effectiveSPP]);
  const hasCompositionEstimate=CompositionScenarios.hasEstimatedComposition(recipe,effectiveINGS);
  const captureCompositionPrediction=()=>CompositionScenarios.snapshot({recipe,sKey,ings:effectiveINGS,spp:effectiveSPP,at:new Date().toISOString(),forecast:ebForecast,modelVersion:typeof __SETAS_BUILD__!=='undefined'?__SETAS_BUILD__:'development'});
  // Pronóstico visible congelado al crear el lote (eb-forecast-record.js). Usa
  // el mismo ebForecast que muestran Formulador y Perito.
  const captureForecastSnapshot=()=>{
    const api=typeof window!=='undefined'?window.SetasEbForecast:null;
    if(!api||!an||!ebForecast) return null;
    try{return api.captureForecast({forecast:ebForecast,analysis:an,recipe,sKey,ings:effectiveINGS,sp:effectiveSPP[sKey],at:new Date().toISOString(),modelVersion:SetasSubstrateAnalysisApi.EB_MODEL_VERSION||'eb-heuristic-unknown',build:typeof __SETAS_BUILD__!=='undefined'?__SETAS_BUILD__:'development'});}
    catch(e){return null;}
  };
  const balanced=isMassBalanced(an);
  const balMsg=balanced?'':massBalanceMsg(an);
  const optimalAn=useMemo(()=>{try{
    const r=runHybridRecipeSearch({
      targetKey:sKey,
      recipe:[],
      invLotes,
      maxCost:0,
      ingredients:optimizerINGS,
      useStock:false,
      profileKey:'produccion',
      stockMap:{},
      spp:searchSPP,
    });
    return r.ranked?.[0]?.evaluation?.analysis||null;
  }catch(e){return null;}},[sKey,invLotes,optimizerINGS,searchSPP]);
  const dg=useMemo(()=>diagnose(an,sKey),[an,sKey]);
  const tr=useMemo(()=>calcTreatment(an, sKey, effectiveSPP),[an,sKey,effectiveSPP]);
  const preparationResult=useMemo(()=>{
    try{return {snapshot:SetasLaunchPlanApi.buildPreparationSnapshot({recipe,ingredients:effectiveINGS,moistureOverrides:prodMoist,lockedIds:[...lockedIds],speciesKey:sKey,bags:numBags,kgPerBag:kgBag,moistureTarget:hObj,scaleG:prodScaleG,spawnPct:an?.dynSpawn}),error:''};}
    catch(e){return {snapshot:null,error:e.message};}
  },[recipe,effectiveINGS,prodMoist,lockedIds,sKey,numBags,kgBag,hObj,prodScaleG,an?.dynSpawn]);
  const preparation=preparationResult.snapshot;
  const prepValid=!!preparation;
  const bagTreatmentCol=BAG_TYPES.find(b=>b.id===prodBagType)?.tratamiento;
  const prodTreatment=tr?.col&&tr.col!=='autoclave'?tr:(bagTreatmentCol&&bagTreatmentCol!=='autoclave'?{...tr,col:bagTreatmentCol}:tr);
  const safetyHold=Boolean(an&&scoreAn(an,{treatment:prodTreatment,recipe}).dimensions?.safety?.status==='hold');
  const safetyBlockMsg=safetyHold?(an?.requiresSterilization?'Especie con esterilización obligatoria: solo autoclave. Pasteurización y cal no son aceptables para este lote.':'Receta retenida por seguridad sanitaria (requiere autoclave o ajuste de formulación).'):'';
  const readyForProduction=balanced&&hasPickedSpecies&&prepValid&&!safetyHold;
  const productionBlockMsg=!hasPickedSpecies?'Seleccionar explícitamente la especie antes de guardar o producir.':balMsg||preparationResult.error||safetyBlockMsg;
  const prodIngs=useMemo(()=>effectiveINGS.map(g=>{
    const item=preparation?.items.find(i=>i.ingredientId===g.id);
    return item?{...g,moisture:item.moisture.pct}:g;
  }),[effectiveINGS,preparation]);
  const preparedBatch=useMemo(()=>preparation?calcBatch(recipe,numBags,kgBag,hObj,spawnCost,prodIngs,an?.dynSpawn,tr,an?.eb,sKey,vegPrice,300,preparation):null,[preparation,recipe,numBags,kgBag,hObj,spawnCost,prodIngs,an?.dynSpawn,tr,an?.eb,sKey,vegPrice]);
  const bd=showBatch?preparedBatch:null;
  const validatePreparation=()=>{
    const fields=[['prod-bags',prodBags,{required:true,min:1,integer:true}],['prod-kg',prodKg,{required:true,min:0.1}],['prod-h',prodH,{required:true,min:55,max:75}],...Object.entries(prodMoist).map(([id,v])=>['ingredient-moisture-'+id,v,{min:0,max:92}])];
    const first=fields.find(([,value,rules])=>SetasBitacora.captureError(value,rules));
    if(first){const el=document.getElementById(first[0]);el?.focus();el?.dispatchEvent(new FocusEvent('focusout',{bubbles:true}));return false;}
    if(preparation)return true;
    setNoticeDlg({title:'Preparación incompleta',msg:preparationResult?.error});return false;
  };
  const prodRows=useMemo(()=>preparation?preparation.items.map(item=>({
    g:prodIngs.find(g=>g.id===item.ingredientId),r:recipe.find(r=>r.id===item.ingredientId),
    krTeo:item.theoreticalWetKg,grR:item.asReceivedKg*1000,m:item.moisture.pct/100,masaSecaR:item.dryKg,
  })):null,[preparation,prodIngs,recipe]);
  const launchRevision=JSON.stringify([preparation,invLotes,prodBagType,an,tr,saveName,hasPickedSpecies]);
  useEffect(()=>{
    setLoteBatchConfirm(null);setShowProdLaunchModal(false);setCheckedSteps({});
  },[launchRevision]);
  const stockIds=useMemo(()=>new Set(invLotes.filter(l=>l.activo&&l.cantidadKgDisponible>0).map(l=>l.ingredienteId)),[invLotes]);
  const stockMap=useMemo(()=>{const m={};invLotes.filter(l=>l.activo&&l.cantidadKgDisponible>0).forEach(l=>{m[l.ingredienteId]=(m[l.ingredienteId]||0)+l.cantidadKgDisponible;});return m;},[invLotes]);
  // An old result is not applicable after its recipe, locks, prices, stock or
  // search constraints change. Also cancel the pending deferred calculation.
  useEffect(()=>{
    ++peritoRequestIdRef.current;
    setOptResults(null);
    setOptRunning(false);
    setGeneratorStatus(previous=>previous?'Cambió el contexto. Calcular de nuevo para ver escenarios actualizados.':'');
  },[recipe,lockedIds,optTarget,optUseStock,optMaxCost,optimizerINGS,invLotes]);
  const stockAlerts=window.SetasInventoryLedger.lowStockAlerts({
    ingredients:INGS,lots:invLotes,ledger:invReservas,
    incoming:window.SetasPurchases?window.SetasPurchases.incomingFromCompras(invCompras):[],
    thresholds:alertaConfig,nowMs:Date.now(),
  });
  const lowStockCount=stockAlerts.length;
  useEffect(()=>{if(typeof props.onStockAlertChange==='function')props.onStockAlertChange(lowStockCount);},[lowStockCount]);

  const formularConStockBodega=()=>{
    const availableStockIds=Object.keys(stockMap).filter(id=>Number(stockMap[id])>0);
    if(!availableStockIds.length){
      setNoticeDlg({
        title:'Bodega sin existencias',
        msg:'No hay ingredientes con stock disponible en bodega. Registrar compras o inventario en la pestaña Bodega antes de formular.'
      });
      return;
    }
    try{
      const r=runHybridRecipeSearch({
        targetKey:sKey,
        recipe:[],
        invLotes,
        useStock:true,
        stockMap,
        ingredients:INGS,
        profileKey:optProfile||'produccion',
        spp:SetasSpeciesTargetsApi.applyToSpp(SPP,sKey,[],INGS),
        batchDryKg:(Number(numBags)||0)*(Number(kgBag)||0)*(1-(Number(hObj)||0)/100),
      });
      // Primero el mejor puntuado (ranked[0]); antes se tomaba recommended[0],
      // que en receta vacía nunca coincidía con él. Nunca un Escenario 'critical'.
      const cand=[...(r.ranked||[]),...(r.recommended||[]),...(r.pareto||[]),r.best]
        .find(c=>c?.evaluation?.allowed&&c.evaluation?.status!=='critical'&&c.recipe?.length);
      if(!cand||!cand.recipe||!cand.recipe.length){
        setNoticeDlg({
          title:'Sin combinación viable con stock actual',
          msg:`Los ingredientes disponibles en bodega no alcanzan para balancear la relación C:N y humedad de ${sp?.name||'la especie'}. Probar con una base de carbono o suplemento nitrogenado en Bodega.`
        });
        return;
      }
      const formatted=cand.recipe.map(item=>({id:item.id,p:Number(item.p??item.pct??0)}));
      confirmReplaceDraft(formatted,{},()=>{
        replaceDraft(formatted);
        const targetMoisture=cand.evaluation.analysis?.moistureTarget??cand.evaluation.analysis?.sp?.moisture?.ideal??65;
        const maxKgWet=calcMaxBatchFromStock(cand.recipe,stockMap,10,targetMoisture,INGS);
        setNoticeDlg({
          title:'Receta formulada con stock de bodega',
          msg:`Se cargó una alternativa para ${sp?.name||'la especie'} usando insumos en existencia. Capacidad estimada: ${maxKgWet.toFixed(1)} kg de sustrato húmedo al ${targetMoisture}% de humedad. Revisar el Perito y las cantidades del lote antes de preparar.`
        });
      });
    }catch(err){
      setNoticeDlg({
        title:'Error al formular con stock',
        msg:err?.message||'No se pudo generar la receta con el stock actual.'
      });
    }
  };
  // Mismo EB mezclado con historial real que ya se pinta en el gauge
  // (RecipeGauges/blendEBWithHistory) — se pasa como override al score del
  // Perito para que ambos coincidan: antes el gauge mostraba un EB ajustado
  // por lotes reales pero el score de al lado seguía siendo 100% teórico.
  const blendedEB=an?blendEBWithHistory(an,histStats):null;
  const ebForecast=useMemo(()=>recipeEBForecast(an,histStats),[an,histStats]);
  // Memoria de sesión de qué bandera/ícono se atacó desde el Perito — ver
  // repeatedApply en generateOptimizer. Por ícono, no por operación exacta:
  // refinar el mismo ingrediente para un problema distinto no cuenta como
  // repetición. Se reinicia al cambiar de especie (contexto nuevo).
  const [appliedIcons,setAppliedIcons]=React.useState({});
  React.useEffect(()=>{setAppliedIcons({});},[sKey]);
  // Cuántas veces se recomendó/aplicó cada ingrediente en esta sesión — sin
  // esto, bestStock() en generateOptimizer siempre desempataba hacia el mismo
  // candidato "mejor por sortFn" entre alternativas igual de viables (logic-lens).
  // Por ingrediente, no por ícono (appliedIcons ya cubre eso a otro nivel).
  const [usageCounts,setUsageCounts]=React.useState({});
  React.useEffect(()=>{setUsageCounts({});},[sKey]);
  // Contexto único de score del Perito: veredicto, "Índice estimado" de cada
  // sugerencia, ΔScore de la tarjeta, Morphing y Auto-mejorar puntúan con el
  // mismo evaluador. Cada receta evaluada resuelve sus propios objetivos
  // (resolvePeritoSpp ≡ effectiveSPP para la receta activa), así la predicción
  // de un ajuste ya refleja si cambia la clase de sustrato.
  const resolvePeritoSpp=React.useCallback(r=>SetasSpeciesTargetsApi.applyToSpp(SPP,sKey,r,effectiveINGS),[sKey,effectiveINGS]);
  const peritoEvaluate=useMemo(()=>createRecipeEvaluator({sKey,ings:effectiveINGS,resolveSpp:resolvePeritoSpp,stockIds,blendEB:a=>blendEBWithHistory(a,histStats),analyzeFn:analyze}),[sKey,effectiveINGS,resolvePeritoSpp,stockIds,histStats]);
  const substrateClassInfo=useMemo(()=>SetasSpeciesTargetsApi.describeSubstrateClass?SetasSpeciesTargetsApi.describeSubstrateClass({speciesId:sKey,recipe,ings:effectiveINGS,legacySpp:SPP}):null,[sKey,recipe,effectiveINGS]);
  const opt=useMemo(()=>generateOptimizer(an,sKey,stockIds,recipe,optimizerINGS,lockedIds,blendedEB,optUseStock,appliedIcons,effectiveSPP,usageCounts,peritoEvaluate),[an,sKey,stockIds,recipe,optimizerINGS,lockedIds,blendedEB,optUseStock,appliedIcons,effectiveSPP,usageCounts,peritoEvaluate]);
  const firstStep=useMemo(()=>!hasCompositionEstimate&&isMassBalanced(an)&&recipe.length
    ?peritoFirstStep({items:opt.items,recipe,lockedIds,ingredients:optimizerINGS,evaluate:peritoEvaluate,stockIds,useStock:optUseStock})
    :null,[hasCompositionEstimate,an,recipe,opt,lockedIds,optimizerINGS,peritoEvaluate,stockIds,optUseStock]);
  // Códigos de lotes borrados (DEC-030): no se reutilizan porque sus
  // etiquetas impresas siguen en circulación. Ver sugerirCodigoLote.
  const LOT_CODES_RETIRED_KEY='sdp_bit_codigos_retirados';
  const readRetiredLotCodes=()=>{try{const v=JSON.parse(localStorage.getItem(LOT_CODES_RETIRED_KEY)||'[]');return Array.isArray(v)?v.filter(c=>typeof c==='string'):[];}catch(e){return [];}};
  const conflictoCodigoLote=(codigo,lots=bitLotes)=>SetasBitacora.lotCodeConflict(codigo,lots,{retiredCodes:readRetiredLotCodes()});
  const productionReadinessInput=useMemo(()=>{
    const bag=BAG_TYPES.find(b=>b.id===prodBagType);
    let plan=null,stockCheck=null;
    try{if(preparation)plan=SetasLaunchPlanApi.buildLaunchPlan({preparation,ingredients:prodIngs,inventoryLots:invLotes,
      bagUnit:bag?.stockId?{ingredientId:bag.stockId,units:preparation.target.bags}:null,unitIngredientIds:UNIT_INGREDIENT_IDS});
      if(plan){stockCheck=window.SetasInventoryLedger.checkPlan(plan,{lots:invLotes,ledger:invReservas,nowMs:cycleClock});
        stockCheck={...stockCheck,lines:stockCheck.lines.map(l=>({...l,name:prodIngs.find(g=>g.id===l.ingredienteId)?.name||(l.ingredienteId==='spawn_grano'?'Semilla (grano)':bag?.name||l.ingredienteId)}))};}}catch{}
    const roomState=bitLotesLoaded&&!metricsLoadError&&window.SetasRoomState?window.SetasRoomState.buildRoomBoard({rooms:Object.values(ROOMS_CONFIG),lotes:bitLotes,bolsas:bitBolsas,events:roomEvents,telemetry:{},nowMs:cycleClock}).find(r=>r.roomId===selectedClimateRoom):null;
    let autoclaveReleases={};
    try{const qualState=SetasAutoclaveQualification.foldEvents(autoclaveQual.events);
      autoclaveReleases=Object.fromEntries(Object.keys(qualState.configurations).map(id=>{const r=SetasAutoclaveQualification.assessRelease(qualState,{configurationId:id,plannedBags:preparation?.target?.bags,plannedWetKgPerBag:preparation?.target?.kgPerBag},cycleClock);return [id,{status:r.status,detail:r.detail,configurationId:id}];}));}catch{}
    return {speciesKey:sKey,speciesName:hasPickedSpecies?sp?.name:'Especie pendiente',speciesConfirmed:hasPickedSpecies,preparation,preparationError:preparationResult.error,autoclaveReleases,
      model:an&&Array.isArray(opt?.items)?{criticals:opt.items.filter(i=>i.priority==='critical').length}:null,
      treatment:tr?{col:tr.col,temp:tr.temp,time:tr.time}:null,
      plan,stockCheck,reservations:invReservas,inventoryLoaded:peritoInventoryLoaded,inventoryLots:invLotes,containerId:prodBagType,containerStockId:bag?.stockId,
      roomId:selectedClimateRoom,roomState,telemetry:liveTelemetry.roomLive(selectedClimateRoom),lotCode:prodLoteNum,plannedDate:prodDate,lotCodeAlreadyUsed:!!conflictoCodigoLote(prodLoteNum)};
  },[sKey,sp,hasPickedSpecies,preparation,preparationResult.error,prodIngs,invLotes,invReservas,prodBagType,an,opt,tr,peritoInventoryLoaded,bitLotesLoaded,metricsLoadError,bitLotes,bitBolsas,roomEvents,selectedClimateRoom,liveTelemetry.snapshot,cycleClock,prodLoteNum,prodDate,autoclaveQual.events]);
  const productionReadiness=useMemo(()=>SetasProductionReadiness.assessProductionReadiness(productionReadinessInput,productionEvidence.records),[productionReadinessInput,productionEvidence.records]);
  const saveProductionEvidence=form=>{
    if(productionEvidence.error)throw Error(productionEvidence.error);
    const current=SetasProductionReadiness.readRecords(localStorage);
    const record=SetasProductionReadiness.createEvidence(form,productionReadinessInput,current,{id:crypto.randomUUID()});
    const records=[...current,record];
    SetasPrototype.persist(localStorage,[[SetasProductionReadiness.KEY,records]]);
    setProductionEvidence({records,error:''});
    // Cada revisión es un documento inmutable: sube una vez y llega a los demás
    // equipos por la sincronización de colecciones (ADR-0009).
    encolarSync({type:'crearDocumento',key:'production_readiness:'+record.id,args:['production_readiness/'+record.id,record]});
  };
  const openProductionReadiness=()=>{
    goTab('produccion');
    requestAnimationFrame(()=>{const panel=document.getElementById('production-readiness');panel?.scrollIntoView({block:'start'});const title=panel?.querySelector('h2');if(title){title.setAttribute('tabindex','-1');title.focus({preventScroll:true});}});
  };
  const readinessAction=action=>{
    if(action==='inventory'){goTab('inventario');return;}
    if(action==='batch'){const target=document.getElementById(!prodLoteNum?'prod-lote':'prod-bags');target?.scrollIntoView({block:'center'});target?.focus({preventScroll:true});return;}
    openBuilderSubTab('formular');goTab('formular');
    if(action==='recommendations')requestAnimationFrame(()=>document.getElementById('bl-perito')?.scrollIntoView({block:'start'}));
  };
  // One committed React snapshot for the presentation bridge. Batch size,
  // locks, inventory and evidence changes invalidate it even without a recipe edit.
  const aiRequest=React.useRef(0);
  React.useLayoutEffect(()=>{
    aiRequest.current++;
    setAiFormLoading(false);setAiFormResult(null);setAiFormError('');
  },[showAIFormModal,aiFormGoal,sKey,recipe,lockedIds,effectiveINGS,stockMap,numBags,kgBag,hObj,histStats,invLotes]);
  const peritoRevisionRef=React.useRef(0);
  useEffect(()=>{
    const input={
      inputRevision:++peritoRevisionRef.current,
      species:{key:sKey,name:sp?.name||sKey,confirmed:hasPickedSpecies},
      recipe:recipe.map(r=>({id:r.id,p:Number(r.p)})),
      lockedIds:[...lockedIds],
      preparation,
      batch:{wetKg:Number(numBags)*Number(kgBag),targetMoisturePct:preparation?.target.moisturePct??Number(hObj)},
      inventory:{available:peritoInventoryLoaded,stockKgById:{...stockMap},source:'Bodega activa'},
      ingredients:effectiveINGS.map(g=>({id:g.id,name:g.name})),
      ingredientMoistureById:Object.fromEntries(prodIngs.map(g=>[g.id,g.moisture??null])),
      processCapabilities:null,approval:null,
      treatment:tr,an,forecast:ebForecast,
      historicalEvidence:{trials:saved,lotes:bitLotes,harvests:bitCosechas},
    };
    globalThis.__setasPeritoInput=input;
    window.dispatchEvent(new CustomEvent('setas-perito-input',{detail:input}));
  },[recipe,sKey,sp,hasPickedSpecies,lockedIds,numBags,kgBag,hObj,stockMap,effectiveINGS,tr,an,saved,bitLotes,bitCosechas,peritoInventoryLoaded,preparation,prodIngs,ebForecast]);
  useEffect(()=>{
    const navigate=event=>{
      const action=event.detail?.action;
      if(action==='inventory'){goTab('inventario');return;}
      if(action==='history'){goTab('catalogo');return;}
      if(action==='recipe'){
        const {ingredientId,inputRevision}=event.detail;
        setShowLiveChips(true);
        requestAnimationFrame(()=>{
          const list=document.querySelector('#bl-receta:not([hidden])');
          if(!list)return;
          const inputs=Array.from(list.querySelectorAll('.rec-pct-input'));
          const matches=inputs.filter(el=>el.dataset.ingredientId===ingredientId);
          const current=inputRevision===peritoRevisionRef.current;
          const field=current&&matches.length===1?matches[0]:null;
          if(!field)list.setAttribute('tabindex','-1');
          const target=field||list;
          target.scrollIntoView({block:'center'});
          target.focus({preventScroll:true});
        });
        return;
      }
      if(action==='species'){focusFormTop();requestAnimationFrame(()=>document.getElementById('form-species-context-select')?.focus());return;}
      if(action==='batch') setShowBatch(true);
      const id={batch:'bl-batch',process:'bl-tratamiento',recommendations:'perito-recommendations'}[action];
      if(id) requestAnimationFrame(()=>{
        const target=document.getElementById(id);
        if(target?.tagName==='DETAILS')target.open=true;
        target?.scrollIntoView({behavior:'smooth',block:'start'});
        if(target){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}
      });
    };
    window.addEventListener('setas-perito-navigate',navigate);
    return()=>window.removeEventListener('setas-perito-navigate',navigate);
  });
  // Costo real de bodega (precio ponderado por lote FIFO, precioPonderado) vs.
  // costo de catálogo que usa an.cost/scoreCost. Antes el Perito solo conocía
  // el precio de catálogo aunque dos ingredientes del mismo rol tuvieran costo
  // de compra distinto en bodega — se muestra aparte, sin tocar el score, para
  // no introducir un cambio de comportamiento en runAutoOptimizer/scoreCost
  // que ya son consumidos en varios sitios con el costo de catálogo.
  const realCostPerKg=useMemo(()=>realCostPerKgSeco(recipe,invLotes,effectiveINGS),[recipe,invLotes,effectiveINGS]);
  // Similitud de Jaccard entre conjuntos de ingredientes (ignora %, solo IDs).
  const recipeSimilarity=(recA,recB)=>{
    const a=new Set(recA.map(r=>r.id)),b=new Set(recB.map(r=>r.id));
    const inter=[...a].filter(x=>b.has(x)).length;
    const union=new Set([...a,...b]).size;
    return union?inter/union:0;
  };
  // Historial de resultados reales para esta especie: antes cada diagnóstico
  // del Perito era puramente teórico — ahora, si ya se registró EB real (ver
  // setEbRealFor) en pruebas guardadas de la misma especie, se usa para (a)
  // mostrar qué tan preciso ha sido el modelo aquí en esta bodega y (b) avisar
  // si la receta activa se parece a una prueba ya hecha, con su resultado real.
  const trialsWithReal=useMemo(()=>assessHistory(saved.filter(s=>s.sKey===sKey)).eligibleRows,[saved,sKey]);
  const modelAccuracy=useMemo(()=>storedPredictionError(trialsWithReal),[trialsWithReal]);
  const similarTrial=useMemo(()=>{
    if(!recipe.length||!trialsWithReal.length) return null;
    let best=null,bestSim=0;
    trialsWithReal.forEach(t=>{
      const sim=recipeSimilarity(recipe,t.recipe||[]);
      if(sim>bestSim){bestSim=sim;best=t;}
    });
    return bestSim>=0.5?{...best,similarity:bestSim}:null;
  },[recipe,trialsWithReal]);
  const cAn=useMemo(()=>analyze(cmpRecipe,cmpKey,effectiveINGS),[cmpRecipe,cmpKey,effectiveINGS]);
  const sch=useMemo(()=>calcSchedule(schKey,schDate,an?.eb,schTemp),[schKey,schDate,an,schTemp]);
  // Score de una receta guardada (Recetario/Dashboard), recalculado en vivo con
  // la matriz actual en vez de confiar en el número persistido al guardarla —
  // así una receta guardada antes de una recalibración de pesos no queda con
  // un número que ya no es comparable con las recetas nuevas.
  const liveScoreFor=e=>{
    if(!e?.recipe?.length) return 0;
    const a2=analyze(e.recipe,e.sKey,effectiveINGS);
    if(!a2) return 0;
    const tr2=calcTreatment(a2, e.sKey, SPP);
    // stockIds debe pasarse igual que en el Perito (línea ~768) — de lo contrario
    // scoreStock cae siempre en el guard "sin restricción" y la misma receta
    // guardada muestra un score distinto en el Recetario que al abrirla en el Formulador.
    return scoreAn(a2,{treatment:tr2,recipe:e.recipe,stockIds}).score;
  };

  const addI=id=>{if(recipe.find(r=>r.id===id)) return;setRecipe([...recipe,{id,p:10}]);};
  const [recipeHistory,setRecipeHistory]=React.useState([]);
  React.useLayoutEffect(()=>{setRecipeHistory([]);},[sKey,lockedIds]);
  const [autoImproveResult,setAutoImproveResult]=React.useState(null);
  // Propuesta de Auto-mejorar en revisión (solo memoria). La ref permite
  // consumirla una sola vez aunque lleguen dos pulsaciones seguidas.
  const [review,setReview]=React.useState(null);
  const reviewRef=React.useRef(null);
  const showReview=proposal=>{reviewRef.current=proposal;setReview(proposal);};
  React.useLayoutEffect(()=>{showReview(null);},[sKey]);
  // Destino del foco tras el próximo repintado: 'review', 'trigger' o 'summary'.
  const peritoFocusRef=React.useRef(null);
  React.useEffect(()=>{
    const target=peritoFocusRef.current;
    if(!target) return;
    const panel=document.getElementById('bl-perito');
    const el=panel?.querySelector({review:'#perito-review-title',trigger:'[data-perito-auto]:enabled',summary:'[data-testid="auto-improve-summary"]'}[target]);
    if(el){el.focus();peritoFocusRef.current=null;return;}
    // Sin botón (ya no hay alertas) el foco queda en el panel, no pendiente.
    if(target==='trigger'&&panel){panel.tabIndex=-1;panel.focus();peritoFocusRef.current=null;}
  });
  // Borrador vigente. commit/replace/undo lo actualizan en el acto, de modo que
  // dos llamadas en el mismo evento encadenan sobre el resultado de la anterior.
  const draftRef=React.useRef(null);
  React.useLayoutEffect(()=>{draftRef.current={history:recipeHistory,state:{recipe,usageCounts,appliedIcons,summary:autoImproveResult}};});
  const putDraft=({history,state})=>{
    draftRef.current={history,state};
    setRecipeHistory(history);
    setRecipe(state.recipe);
    setUsageCounts(state.usageCounts);
    setAppliedIcons(state.appliedIcons);
    setAutoImproveResult(state.summary);
  };
  // Único punto para editar el borrador con opción de deshacer.
  const commitDraftEdit=(next,meta={})=>{
    const result=SetasPeritoDraft.commitEdit({...draftRef.current,...meta,next});
    if(result.changed) putDraft(result);
  };
  const isSameDraft=(nextRecipe,nextSKey=sKey)=>nextSKey===sKey
    &&SetasPeritoDraft.recipeKey(draftRef.current.state.recipe)===SetasPeritoDraft.recipeKey(nextRecipe);
  // Único punto para reemplazar el borrador: nada del anterior se puede deshacer
  // aquí. Los contadores de sesión solo se reinician al cambiar de especie.
  const replaceDraft=(nextRecipe,{sKey:nextSKey,lockedIds:nextLockedIds}={})=>{
    // Misma receta y especie: no hay reemplazo; historial y bloqueos siguen.
    if(isSameDraft(nextRecipe,nextSKey)) return;
    draftRef.current={history:[],state:{...draftRef.current.state,recipe:nextRecipe,summary:null}};
    if(nextSKey!==undefined) setSKey(nextSKey);
    setRecipe(nextRecipe);
    if(nextLockedIds!==undefined) setLockedIds(nextLockedIds);
    setRecipeHistory([]);
    setAutoImproveResult(null);
    showReview(null);
  };
  replaceDraftRef.current=replaceDraft;
  // Aviso de lo que se pierde al reemplazar el borrador, o null si no se pierde
  // nada (borrador vacío, o receta y especie idénticas).
  const replaceWarning=(nextRecipe,{sKey:nextSKey=sKey,intro}={})=>{
    const current=draftRef.current.state.recipe;
    if(!current.length||isSameDraft(nextRecipe,nextSKey)) return null;
    return <PeritoReplaceWarning intro={intro} rows={peritoDiffRows(current,nextRecipe,effectiveINGS)}
      speciesChange={nextSKey===sKey?null:`${SPP[sKey]?.name||sKey} → ${SPP[nextSKey]?.name||nextSKey}`}/>;
  };
  // Único diálogo antes de que un control de la interfaz reemplace el borrador.
  // `run` es la acción completa: al cancelar no cambia nada. El adaptador nativo
  // es programático y no pasa por aquí.
  const confirmReplaceDraft=(nextRecipe,options,run)=>{
    const msg=replaceWarning(nextRecipe,options);
    if(!msg){run();return;}
    setConfirmDlg({title:'Reemplazar borrador',confirmLabel:'Reemplazar borrador',msg,
      onConfirm:()=>{
        run();
        // Si el control que abrió el diálogo ya no existe, el foco no queda en body.
        requestAnimationFrame(()=>{
          if(document.activeElement!==document.body) return;
          const target=document.querySelector('#bl-receta:not([hidden])')||document.getElementById('setas-main');
          if(target){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}
        });
      }});
  };
  const applyOptStep=(apply,icon)=>{
    if(!apply) return;
    const applyOps=Array.isArray(apply)?apply:[apply];
    // Revalidar el borrador vigente antes de tocar el historial o los contadores.
    const adjustment=peritoAdjustment(draftRef.current.state.recipe,apply,lockedIds,optimizerINGS);
    if(!adjustment.balanced) return;
    commitDraftEdit(adjustment.next,{
      icons:icon?[icon]:[],
      ingredientIds:applyOps.map(op=>op&&op.id).filter(Boolean),
    });
  };
  const canUndoDraft=SetasPeritoDraft.canUndo(recipeHistory,recipe);
  const undoLastRec=()=>{
    const result=SetasPeritoDraft.undoEdit({history:draftRef.current.history,recipe:draftRef.current.state.recipe});
    if(result) putDraft(result);
  };
  // Auto-mejorar: itera aplicando la mejor sugerencia válida, recalcula y para cuando
  // el score deja de subir. Máximo 6 vueltas. Evita el ciclo "aplico la 1 → la 2 ya no aplica".
  // Antes siempre tomaba el PRIMER ítem accionable de la lista (orden fijo por
  // tipo de bandera, no por impacto real) — dos recetas con el mismo conjunto
  // de problemas podían converger a resultados distintos según en qué orden
  // aparecían los flags. Ahora, en cada vuelta, prueba los hasta 3 ítems
  // accionables con mejor predictedScore (generateOptimizer ya lo calcula) y
  // se queda con el que de verdad produce el mejor resultado tras aplicarlo —
  // no solo el primero de la lista.
  // Auto-mejorar propone, el operador revisa y solo "Aplicar al borrador"
  // edita. Entra al historial como un solo paso: "Deshacer" devuelve la receta
  // de antes de todos sus ajustes. El resumen queda visible mientras el
  // contexto sea el que produjo (autoImproveResult.contextKey).
  const draftHistStats=r=>r===recipe?histStats:historicalEB(sKey,histRows,r);
  // Humedad objetivo que quedará vigente con esa receta (ver el efecto de hObj).
  const hObjFor=r=>{
    if(moistureTouched.current.hObj) return hObj;
    const to=analyze(r,sKey,effectiveINGS,resolvePeritoSpp(r));
    const changes=to?.targets?.resolvedClass!==an?.targets?.resolvedClass||to?.moistureTarget!==an?.moistureTarget;
    return changes&&to?.moistureTarget!=null?to.moistureTarget:hObj;
  };
  const priceSourceOf=id=>precioPonderado(id,invLotes)!==null?'Bodega':priceOverrides[id]!==undefined?'Editado':'Catálogo';
  const historyPrint=h=>h&&{n:h.n,avg:h.avg,sd:h.sd,weight:h.weight,matched:h.matched,similarity:h.similarity,subs:h.subs};
  // Todo lo que entra a una propuesta o a lo que la revisión muestra de ella.
  const contextInput=({recipe:r,usageCounts:counts,appliedIcons:icons},moisture=hObj)=>({
    recipe:r.map(row=>({id:row.id,p:Number(row.p)||0})),sKey,lockedIds:new Set(lockedIds),optUseStock,
    // Un lote registrado en 0 kg no es lo mismo que no tener lote.
    stockKg:invLotes.filter(l=>l.activo).reduce((m,l)=>({...m,[l.ingredienteId]:(m[l.ingredienteId]||0)+l.cantidadKgDisponible}),{}),
    numBags:Number(numBags),kgBag:Number(kgBag),hObj:Number(moisture),moistureById:prodMoist,
    inventoryLoaded:peritoInventoryLoaded,histStats:historyPrint(draftHistStats(r)),usageCounts:counts,appliedIcons:icons,
    hasCompositionEstimate:CompositionScenarios.hasEstimatedComposition(r,effectiveINGS),
    enabledIds:new Set(optimizerINGS.map(g=>g.id)),
    costById:Object.fromEntries(effectiveINGS.map(g=>[g.id,[g.cost??null,priceSourceOf(g.id)]])),
  });
  const draftContextKey=(state,moisture)=>SetasPeritoDraft.contextKey(contextInput(state,moisture));
  // La candidata se puntúa con su propio historial: también vence si ese cambia.
  const proposalKey=(state,candidate)=>SetasPeritoDraft.contextKey({...contextInput(state),candidateHistStats:historyPrint(draftHistStats(candidate))});
  // Una receta tal como la mostrará el Perito cuando sea el borrador: sus
  // objetivos, su historial y los contadores que estarán vigentes.
  const reviewSide=(r,{usageCounts:counts,appliedIcons:icons},moisture)=>{
    const spp=resolvePeritoSpp(r),hist=draftHistStats(r),blend=a=>blendEBWithHistory(a,hist);
    const a=analyze(r,sKey,effectiveINGS,spp);
    const evaluate=createRecipeEvaluator({sKey,ings:effectiveINGS,resolveSpp:resolvePeritoSpp,stockIds,blendEB:blend,analyzeFn:analyze});
    const result=generateOptimizer(a,sKey,stockIds,r,optimizerINGS,lockedIds,blend(a),optUseStock,icons,spp,counts,evaluate);
    return{
      score:result.score,
      // Lo que afirma el resumen: los mismos críticos que lista el Perito.
      stated:{score:result.score,criticals:result.items.filter(i=>i.priority==='critical').length},
      progress:{score:result.score,status:result.status,criticals:SetasScoring.assessSeverity(a).criticals},
      criticals:result.items.filter(i=>i.priority==='critical').map(i=>i.label),
      eb:recipeEBForecast(a,hist),
      cost:peritoReviewCost(r,a,effectiveINGS,priceSourceOf),
      stock:peritoReviewStock({
        recipe:r,species:{key:sKey,confirmed:hasPickedSpecies},
        ingredients:effectiveINGS.map(g=>({id:g.id,name:g.name})),
        batch:{wetKg:Number(numBags)*Number(kgBag),targetMoisturePct:Number(moisture)},
        inventory:{available:peritoInventoryLoaded,stockKgById:stockMap},
        ingredientMoistureById:Object.fromEntries(effectiveINGS.map(g=>[g.id,prodMoist[g.id]??g.moisture??null])),
      }),
    };
  };
  const autoImprove=()=>{
    if(hasCompositionEstimate) return;
    const state={recipe,usageCounts,appliedIcons};
    const res=autoImproveRecipeDetailed({recipe,sKey,ings:effectiveINGS,optimizerINGS,spp:effectiveSPP,resolveSpp:resolvePeritoSpp,stockIds,lockedIds,useStock:optUseStock,usageCounts,histStats});
    const current=reviewSide(recipe,state,hObj);
    const icons=res.steps.flatMap(st=>st.icons),ingredientIds=res.steps.flatMap(st=>st.ingredientIds);
    const planned=SetasPeritoDraft.commitEdit({...draftRef.current,next:res.recipe,icons,ingredientIds});
    const next=planned.changed?reviewSide(res.recipe,planned.state,hObjFor(res.recipe)):null;
    if(!res.steps.length||!next||!autoImproveIsBetter(next.progress,current.progress)){
      showReview(null);
      setAutoImproveResult({contextKey:draftContextKey(state),steps:[],before:current.stated,after:current.stated});
      return;
    }
    peritoFocusRef.current='review';
    showReview({
      recipe:res.recipe,steps:res.steps,icons,ingredientIds,current,next,total:SetasMassBalanceApi.totalPct(res.recipe),
      rows:peritoReviewRows(recipe,res.recipe,effectiveINGS),
      key:proposalKey(state,res.recipe),
    });
  };
  const applyReview=()=>{
    const proposal=reviewRef.current;
    if(!proposal||proposalKey(draftRef.current.state,proposal.recipe)!==proposal.key) return;
    if(!SetasMassBalanceApi.isMassBalancedTotal(proposal.total)) return;
    showReview(null);
    const {history,state,changed}=SetasPeritoDraft.commitEdit({...draftRef.current,next:proposal.recipe,icons:proposal.icons,ingredientIds:proposal.ingredientIds});
    if(!changed) return;
    const summary={contextKey:draftContextKey(state,hObjFor(state.recipe)),steps:proposal.steps,before:proposal.current.stated,after:proposal.next.stated};
    peritoFocusRef.current='summary';
    putDraft({history,state:{...state,summary}});
  };
  const cancelReview=()=>{peritoFocusRef.current='trigger';showReview(null);};
  const recompareReview=()=>{if(hasCompositionEstimate) return;peritoFocusRef.current='summary';autoImprove();};
  const reviewStale=!!review&&proposalKey({recipe,usageCounts,appliedIcons},review.recipe)!==review.key;
  const autoImproveSummary=autoImproveResult&&autoImproveResult.contextKey===draftContextKey({recipe,usageCounts,appliedIcons})?autoImproveResult:null;
  // Los puentes del modelo (economía, escenarios, Recetario) se quedan con la
  // última receta puntuada, y proponer puntúa candidatas. Tras cada cambio de
  // borrador o de revisión se vuelve a puntuar el borrador, con la misma
  // llamada del evaluador; sin su caché, que no repetiría el evento.
  React.useEffect(()=>{
    if(an&&recipe.length) scoreAn(an,{treatment:tr,recipe,stockIds,blendedEB});
  },[recipe,opt,review,autoImproveResult]);
  // El diagnóstico pertenece a la receta activa; Escenarios y Comparar comparten su estado.
  const peritoItemKeys=list=>{const seen=new Map();return list.map(it=>{const base=`${it.priority}|${it.icon}|${it.label}`;const n=seen.get(base)||0;seen.set(base,n+1);return n?`${base}#${n}`:base;});};
  const renderPeritoPanel=()=>{
    if(!an) return null;
    const hasPer=recipe.length>0;
    const {score,status,items}=hasPer?opt:{score:0,status:'sin_receta',items:[]};
    const criticals=items.filter(s=>s.priority==='critical');
    const warnings=items.filter(s=>s.priority==='warning');
    const tips=items.filter(s=>s.priority==='tip');
    const infos=items.filter(s=>s.priority==='info');
    const sm=PERITO_STATUS[status]||PERITO_STATUS.sin_receta;
    const max=150,oMin=sp?.cn_optimal?.min,oMax=sp?.cn_optimal?.max;
    const cur=sp?Math.min(an.cn,max):0;
    const cnOk=sp&&an.cn>=oMin&&an.cn<=oMax;
    const restrictiveFactor=(engineCalcRestrictiveFactor?engineCalcRestrictiveFactor(an,sp,{treatment:tr}):(engineCalcLiebigBottleneck?engineCalcLiebigBottleneck(an,sp):null));
    const reqPsi=(engineTenjoPhysicalContext?.requiredGaugePressurePsi||(engineCalcRequiredGaugePressurePsi?engineCalcRequiredGaugePressurePsi(2600):19.03));
    const optHold=engineCalcOptimalHoldTime?engineCalcOptimalHoldTime({weightKg:kgBag||2.0,moisturePct:hObj||65,altitudeM:2600,gaugePressurePsi:reqPsi}):null;
    const wrapDeep=(summary,node)=><details className="perito-deep-details" data-testid="perito-deep-details"><summary className="summary-tap">{summary}</summary>{node}</details>;
    const onMorph=tgt=>{setMorphTargetRecipe({rows:tgt,species:sKey});openBuilderSubTab('generador',{mode:'morphing'});};
    const renderItems=group=>{
      const list=firstStep&&group.includes(firstStep.item)?[firstStep.item,...group.filter(it=>it!==firstStep.item)]:group;
      const keys=peritoItemKeys(list);
      return list.map((item,i)=><PeritoItem key={keys[i]} item={item} step={firstStep?.item===item?firstStep:null} onApply={applyOptStep} baseScore={opt.score} recipe={recipe} lockedIds={lockedIds} ingredients={optimizerINGS} evaluate={peritoEvaluate} onMorph={onMorph}/>);};
    return(
      <section className="panel print-panel" id="bl-perito" data-perito-variant="formulador" aria-label="Perito" style={{'--perito-state':hasPer?sm.border:'var(--border-soft)',marginBottom:12}}>
        {compositionComparison&&<aside className="os-provenance-notice" data-testid="weber-composition" aria-label="Estimación de Weber Hickory">
          <h3>Weber Hickory · estimación provisional</h3>
          <p>Mezcla declarada: 40% hickory / 60% roble. Perfil de trabajo: C ≈49,8%, N ≈0,18%, C:N ≈276. Confianza baja; no medido en estos pellets.</p>
          <p>Se aproximan las proporciones comerciales como masa seca y se combinan muestras de distintas procedencias. Humedad 8%, pH 5,4, CRA 3 y digestibilidad 2 son supuestos. El precio de catálogo es una referencia comercial; Bodega usa sus propios registros.</p>
          <p><strong>{compositionComparison.diverges?'Composición insuficientemente conocida para decidir una reformulación.':'La composición sigue pendiente de validación local.'}</strong> Mantener la receta candidata como referencia experimental. Las sugerencias no aplican dosis automáticas sobre estos supuestos.</p>
          <details><summary>Comparar supuestos de composición</summary>
            <p>{compositionComparison.note}</p>
            <div style={{overflowX:'auto'}}><table className="inv-table"><caption>Misma receta y mismos supuestos físicos; solo cambia C y N del pellet</caption>
              <thead><tr><th scope="col">Supuesto</th><th scope="col">C / N del pellet (%)</th><th scope="col">C:N receta</th><th scope="col">N receta</th><th scope="col">EB del modelo</th></tr></thead>
              <tbody>{compositionComparison.rows.map(row=><tr key={row.id}><th scope="row">{row.url?<a href={row.url} target="_blank" rel="noreferrer">{row.label}</a>:row.label}<small style={{display:'block'}}>{row.note}</small></th><td>{row.c.toFixed(1)} / {row.n.toFixed(2)}</td><td>{row.recipeCN.toFixed(1)} · {row.cnStatus}</td><td>{row.recipeN.toFixed(2)}% · {row.nStatus}</td><td>≈{Math.round(row.eb)}%</td></tr>)}</tbody>
            </table></div>
            <ul>{compositionComparison.estimate.inputs.map(source=><li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a> · C {source.c}% / N {source.n}% · peso supuesto {source.fraction*100}%</li>)}</ul>
            {compositionComparison.estimate.assumptions.map(note=><p key={note}>{note}</p>)}
          </details>
        </aside>}
        {/* ── ENCABEZADO: score, veredicto y acciones (Auto-mejorar primero, asistente IA al final) ── */}
        {hasPer&&(
          <div style={{display:'flex',alignItems:'flex-start',gap:14,marginBottom:14,paddingBottom:12,borderBottom:`1px solid ${sm.border}40`,flexWrap:'wrap'}}>
                      <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',width:62,height:62,borderRadius:'50%',background:sm.badge,flexShrink:0,transition:'background .3s'}}>
                        <span style={{fontFamily:'var(--font-num)',fontSize:24,fontWeight:900,color:'var(--paper-0)',lineHeight:1}}>{score}</span>
                        <span style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-micro)",color:'rgba(255,255,255,.7)',letterSpacing:'var(--tracking-button)',marginTop:1}}>SCORE</span>
                      </div>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:sm.badge,marginBottom:2}}>Perito · Veredicto</div>
                        <div style={{fontFamily:'var(--font-body)',fontSize:20,fontWeight:800,color:sm.txt,lineHeight:1,transition:'color .3s'}}>{sm.veredicto}</div>
                        <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:sm.badge,marginTop:4,lineHeight:1.4}}>
                          {sm.accion&&<div style={{fontWeight:700}}>{sm.accion}</div>}
                          {(()=>{const causa=peritoMainLimiter(opt,an);return causa?<div style={{opacity:.8,marginTop:2}}><b>Causa:</b> {causa}</div>:null;})()}
                          {an.trichoderma&&<div style={{color:'var(--status-error)',fontWeight:700,marginTop:2}}>Autoclave 121°C × 90 min obligatorio</div>}
                          {!an.trichoderma&&tr&&<div style={{opacity:.6,marginTop:2}}>Trat.: {tr.name}</div>}
                        </div>

            </div>
            <div style={{display:'flex',flexDirection:'column',gap:4,flexShrink:0}}>
                        {(criticals.length>0||warnings.length>0)&&<button data-perito-auto="" onClick={autoImprove} disabled={hasCompositionEstimate} title={hasCompositionEstimate?PERITO_ESTIMATED_REASON:undefined} className="perito-secondary-btn"><AppIcon name="sparkles" size={11} color="currentColor" /> Auto-mejorar</button>}
                        {canUndoDraft&&<button onClick={undoLastRec} style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",fontWeight:700,padding:'6px 10px',background:'transparent',color:'var(--ink-600)',border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)',cursor:'pointer',display:'flex',alignItems:'center',gap:4}}>
                          <svg aria-hidden="true" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7v6h6"/><path d="M3 13C5.5 7 12 4 18 7a9 9 0 010 10"/></svg>
                          Deshacer ({recipeHistory.length})
                        </button>}
                        <button onClick={runFormNextAction} style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",fontWeight:700,padding:'6px 10px',background:'var(--moss-600,var(--accent-olive))',color:'var(--paper-0)',border:'none',borderRadius:'var(--sim-r-sm)',cursor:'pointer',whiteSpace:'nowrap'}}>{formNextLabel}</button>
              {<>
                        {(compositionComparison||status==='needs_work'||status==='critical')&&<button onClick={()=>{setPromptDlg({title:'Nueva prueba experimental',label:'Nombre de la prueba',placeholder:'ej. Ostra gris — ajuste C:N lote 12',confirmLabel:'Guardar prueba',onSubmit:nm=>{const trSave=calcTreatment(an, sKey, effectiveSPP);const e={id:Date.now(),name:nm,sKey,recipe:[...recipe],date:new Date().toLocaleDateString('es-CO'),eb:(compositionComparison?ebForecast.value:an.eb).toFixed(0),cn:an.cn.toFixed(1),score:opt.score,cost:Math.round(an.cost),treatCol:trSave?.col||null,energyCopKg:trSave?.energy?.cop_per_kg_seco||0,...(compositionComparison?{predictionSnapshot:captureCompositionPrediction()}:{} )};const u=[e,...saved];setSaved(u);try{writeLocal('setas_v6',JSON.stringify(u));}catch(e2){}setNoticeDlg({msg:`Guardada como prueba: ${nm}`});}});}} style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",fontWeight:700,padding:'6px 10px',background:'transparent',color:sm.badge,border:`1px solid ${sm.border}`,borderRadius:'var(--sim-r-sm)',cursor:'pointer',whiteSpace:'nowrap'}}>+ Crear prueba</button>}
              </>}
                        <button type="button" onClick={()=>{setShowAIFormModal(true);setAiFormResult(null);setAiFormError('');}} style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",fontWeight:700,padding:'6px 10px',background:'transparent',color:'var(--ink-700)',border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)',cursor:'pointer',whiteSpace:'nowrap',display:'flex',alignItems:'center',gap:4}}>
                          <AppIcon name="wand" size={13} /> Asistente IA (Gemini)
                        </button>
            </div>
          </div>
        )}
        {hasPer&&<PeritoReview review={review} stale={reviewStale} recompareBlocked={hasCompositionEstimate?PERITO_ESTIMATED_REASON:null} hasLockedRows={recipe.some(r=>lockedIds.includes(r.id))} onApply={applyReview} onCancel={cancelReview} onRecompare={recompareReview}/>}
        {hasPer&&<div style={{marginTop:-8,marginBottom:12}}><SubstrateClassNote info={substrateClassInfo}/></div>}
        {hasPer&&ebForecast&&<div data-testid="recipe-eb-forecast" style={{marginBottom:12}}>
          <strong>EB estimada · {ebForecast.central}%</strong> · rango {ebForecast.low}–{ebForecast.high}%
          <div className="os-provenance-line">Confianza de predicción {ebForecast.confidence==='medium'?'media':'baja'} · {ebForecast.history?`${ebForecast.history.n} lote${ebForecast.history.n===1?'':'s'} · peso histórico ${Math.round(ebForecast.history.weight*100)}%`:'modelo heurístico'}</div>
          <div>{ebForecast.note}</div>
          <LiteratureEvidence species={sKey}/>
          {sKey==='shiitake'&&<div data-testid="shiitake-eb-unvalidated" className="os-provenance-line">Estimación no validada para bloques de madera: la fórmula de referencia de roble (79/20/1) queda fuera del rango C:N del catálogo y por debajo de las EB publicadas. Usar para comparar recetas, no como rendimiento esperado.</div>}
        </div>}
        {hasPer&&<PeritoScoreDetails result={peritoEvaluate(recipe)?.scoreObj} score={score}
          stockCheck={productionReadiness.checks.find(c=>c.id==='stock')} onInventory={()=>goTab('inventario')} onReview={openProductionReadiness}/>}
        {hasPer&&<AutoImproveSummary result={autoImproveSummary} onUndo={undoLastRec} canUndo={canUndoDraft}/>}

        {wrapDeep('Factor restrictivo y capacidad de proceso',<>
                  {/* Factor Restrictivo Estimado & Oportunidad Contrafactual */}
                  {restrictiveFactor&&restrictiveFactor.factor!=='none'&&(
                    <div style={{margin:'0 0 16px',padding:'12px 16px',borderRadius:'var(--sim-r-sm)',background:restrictiveFactor.severity==='critical'?'color-mix(in srgb, var(--status-error) 8%, transparent)':restrictiveFactor.severity==='warning'?'rgba(160,120,40,.08)':'rgba(77,98,53,.08)',border:`1px solid ${restrictiveFactor.severity==='critical'?'color-mix(in srgb, var(--status-error) 30%, transparent)':restrictiveFactor.severity==='warning'?'rgba(160,120,40,.3)':'rgba(77,98,53,.3)'}`}}>
                      <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:4}}>
                        <span style={{display:'inline-flex',alignItems:'center'}}>{restrictiveFactor.severity==='critical'?<AppIcon name="alert" size={16} color="var(--status-error)"/>:restrictiveFactor.severity==='warning'?<AppIcon name="scale" size={16} color="var(--status-warn-text)"/>:<AppIcon name="sprout" size={16} color="var(--status-ok)"/>}</span>
                        <span style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:'var(--text-xs)',textTransform:'uppercase',letterSpacing:'var(--sim-tracking-wide)',color:restrictiveFactor.severity==='critical'?'var(--status-error)':restrictiveFactor.severity==='warning'?'var(--status-warn-text)':'var(--status-ok)'}}>
                          Factor Restrictivo Estimado: {restrictiveFactor.label}
                        </span>
                      </div>
                      <div style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--ink-800)',marginBottom:4,lineHeight:1.5}}>
                        <b>Diagnóstico Causal:</b> {restrictiveFactor.rationale}
                      </div>
                      {restrictiveFactor.counterfactualOpportunity&&(
                        <div style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--moss-800)',marginBottom:4,background:'rgba(77,98,53,.08)',padding:'4px 8px',borderRadius:3}}>
                          <b>Oportunidad Contrafactual:</b> {restrictiveFactor.counterfactualOpportunity.description}
                        </div>
                      )}
                      {restrictiveFactor.actionRequired&&(
                        <div style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:restrictiveFactor.severity==='critical'?'var(--status-error)':'var(--status-warn-text)',fontWeight:700}}>
                          → Acción correctiva: {restrictiveFactor.actionRequired}
                        </div>
                      )}
                    </div>
                  )}


                  {/* Contexto Físico y Capacidad de Proceso (Tenjo 2.600 msnm) */}
                  <div style={{margin:'0 0 16px',padding:'12px 16px',borderRadius:'var(--sim-r-sm)',background:'rgba(43,76,126,.06)',border:'1px solid rgba(43,76,126,.2)'}}>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',flexWrap:'wrap',gap:8,marginBottom:6}}>
                      <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:'var(--text-xs)',textTransform:'uppercase',letterSpacing:'var(--sim-tracking-wide)',color:'var(--slate-800)'}}>
                        <AppIcon name="globe" size={14} style={{marginRight:6}} /> Contexto Físico y Capacidad de Proceso (Tenjo · 2.600 msnm / 74.5 kPa)
                      </div>
                      <span style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-micro)',background:'var(--slate-700)',color:'var(--paper-50)',padding:'2px 8px',borderRadius:3,fontWeight:700}}>
                        All American 1941X: {reqPsi.toFixed(2)} psig
                      </span>
                    </div>
                    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(180px, 1fr))',gap:10,fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--ink-800)'}}>
                      <div>
                        <b>Presión manométrica:</b> <span style={{color:'var(--status-error)',fontWeight:700}}>{reqPsi.toFixed(2)} psig</span> (vs 15 psig a nivel del mar) para vapor saturado a 121.1°C.
                      </div>
                      <div>
                        <b>Tiempo de meseta (Hold):</b> {optHold?.holdTimeMin||90} min en bolsa de {kgBag||2.0} kg a {hObj||65}% HR.
                      </div>
                      <div>
                        <b>Letalidad F₀:</b> &ge; 12.0 min (inactivación probada de <i>G. stearothermophilus</i>).
                      </div>
                    </div>
                  </div>

        </>)}

        {wrapDeep(`Métricas del modelo · C:N ${an.cn>0?an.cn.toFixed(1)+':1':'—'} · N ${an.avgN>0?an.avgN.toFixed(2)+'%':'—'} · EB ${ebForecast?ebForecast.low+'–'+ebForecast.high:an.eb.toFixed(0)}%`,<>
        <div className="mgrid" style={{marginBottom:12}}>
          {[
                        {l:'C:N',v:an.cn>0?`${an.cn.toFixed(1)}:1`:'—',ok:sp&&an.cn>=sp.cn_optimal.min&&an.cn<=sp.cn_optimal.max,prov:an.cn>0?procedenciaNutriente('cn'):procedenciaSinMatrizNutritiva()},
                        {l:'Nitrógeno',v:an.avgN>0?`${an.avgN.toFixed(2)}%`:'—',ok:sp&&an.avgN>=sp.n_optimal.min&&an.avgN<=sp.n_optimal.max,prov:an.avgN>0?procedenciaNutriente('n'):procedenciaSinMatrizNutritiva()},
                        {l:'EB esperada',v:ebForecast?`${ebForecast.low}–${ebForecast.high}%`:`${an.eb.toFixed(0)}%`,forecast:true},
                        {l:'Costo / kg seco',v:`$${Math.round(an.cost||0).toLocaleString('es-CO')}`,neutral:true,prov:procedenciaCosto(an.cost,realCostPerKg),sub:ebForecast?.value>0?`≈ $${Math.round((an.cost||0)/(ebForecast.value/100)).toLocaleString('es-CO')} por kg de hongo con la EB estimada`:null},
                        {l:'pH estimado',v:an.avgPh?.toFixed(1)||'—',ok:sp&&an.avgPh>=sp.ph_optimal?.min&&an.avgPh<=sp.ph_optimal?.max,w:false,prov:procedenciaNutriente('ph')},
                        {l:'Digestibilidad',v:`${an.avgDig?.toFixed(1)||'—'}/10`,ok:an.avgDig>=7,w:an.avgDig>=4&&an.avgDig<7,prov:procedenciaNutriente('dig')},
                    ].map(m=>(
                      <div key={m.l} className="mc">
                        <div className="mlbl">{m.l}</div>
                        <div className="mval">{m.v}</div>
                        {m.forecast
                          ?<span className="mbadge bwarn">Conf. {ebForecast?.confidence==='medium'?'media':'baja'}</span>
                          :m.neutral
                          ?<span className="mbadge bneutral" data-testid="metric-no-target" title={COST_NO_TARGET_TITLE}>Sin objetivo</span>
                          :<span className={`mbadge ${m.ok?'bgood':m.w?'bwarn':'bbad'}`}>{m.ok?'Óptimo':m.w?'Aceptable':'Ajustar'}</span>}
                        {m.prov&&<span className="os-provenance-line" title={m.prov.title||undefined}>{m.prov.texto}</span>}
              {m.sub&&<span className="os-provenance-line" data-testid="metric-sub">{m.sub}</span>}
                      </div>
                    ))}
        </div>
        <div className="os-provenance-notice" data-testid="prov-nutrientes">{procedenciaNutrientesResumen()}</div>

        {/* ── EB + C:N ── */}
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(260px, 1fr))',gap:16,margin:'12px 0'}}>
          <EBDial an={an} sp={sp} forecast={ebForecast}/>
                  {sp&&an.cn>0&&(
                    <div className="gauge-wrap">
                      <div className="gauge-hdr">
                        <span className="gauge-cur">C:N {an.cn.toFixed(1)}:1</span>
                        <span className="gauge-tgt">objetivo {oMin}–{oMax}:1</span>
                      </div>
                      <div className="gauge-tr">
                        <div className="gauge-zn" style={{left:`${(oMin/max)*100}%`,width:`${((oMax-oMin)/max)*100}%`}}/>
                        <div className="gauge-nd" style={{left:`${(cur/max)*100}%`,background:cnOk?'var(--accent-olive)':an.cn<oMin?'var(--coral-500)':'var(--ochre-500)'}}/>
                      </div>
                      <div className="gauge-ft"><span>0</span><span>{oMin}–{oMax}</span><span>150+</span></div>
                    </div>
                  )}
        </div>
        <NitrogenChart recipe={recipe}/>
        </>)}

        {/* ── EVIDENCIA + SUGERENCIAS ── */}
        {hasPer&&(
          <>
                      {histStats&&histStats.n>0&&histStats.weight>0&&
                        <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-600)',marginBottom:8}}>
                          Score ajustado con {histStats.n} lote{histStats.n!==1?'s':''} real{histStats.n!==1?'es':''}{histStats.matched?' con receta similar':' de la especie'} ({histStats.subs.join(', ')}) — peso {Math.round(histStats.weight*100)}% histórico / {Math.round((1-histStats.weight)*100)}% fórmula
                        </div>}
                      {modelAccuracy!=null&&
                        <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-600)',marginBottom:8}}>
                          Error absoluto medio histórico para {sp?.name||'esta especie'}: {modelAccuracy.mae} puntos de EB · {modelAccuracy.n} predicciones guardadas comparables. No valida el modelo actual ni la cobertura del rango.
                        </div>}
                      {similarTrial&&
                        <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--status-warn-text)',background:'rgba(160,120,40,.08)',border:'1px solid rgba(160,120,40,.2)',borderRadius:4,padding:'6px 9px',marginBottom:8}}>
                          Ya probaste algo parecido (<b>{Math.round(similarTrial.similarity*100)}%</b> de ingredientes en común, "{similarTrial.name}"): dio <b>EB real {similarTrial.ebReal}%</b> (estimado entonces: {similarTrial.eb}%).
                        </div>}
                      <div style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:8}}>
                        {criticals.length>0&&<span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",padding:'3px 9px',background:'color-mix(in srgb, var(--status-error) 12%, transparent)',border:'1px solid color-mix(in srgb, var(--status-error) 30%, transparent)',borderRadius:3,color:'var(--status-error)',fontWeight:700}}>{criticals.length} crítico{criticals.length!==1?'s':''}</span>}
                        {warnings.length>0&&<span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",padding:'3px 9px',background:'rgba(160,120,40,.1)',border:'1px solid rgba(160,120,40,.25)',borderRadius:3,color:'var(--status-warn-text)',fontWeight:700}}>{warnings.length} ajuste{warnings.length!==1?'s':''}</span>}
                        {criticals.length===0&&warnings.length===0&&<span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",padding:'3px 9px',background:'rgba(74,107,74,.1)',border:'1px solid rgba(74,107,74,.2)',borderRadius:3,color:'var(--status-ok)'}}>Todos los parámetros en rango</span>}
                        {!isMassBalanced(an)&&<span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",padding:'3px 9px',background:'color-mix(in srgb, var(--status-error) 10%, transparent)',border:'1px solid color-mix(in srgb, var(--status-error) 25%, transparent)',borderRadius:3,color:'var(--status-error)',fontWeight:700,display:'inline-flex',alignItems:'center',gap:4}}><AppIcon name="alert" size={11} color="var(--status-error)" /> Total {an.tot.toFixed(1)}%</span>}
                      </div>
                      {(criticals.length>0||warnings.length>0)&&<div className="perito-apply-hint"><span id="perito-recommendations">{firstStep
                        ?'Compara los cambios antes de aplicar. El Perito recalcula después de cada ajuste.'
                        :!isMassBalanced(an)?'Balancea la receta al 100 % para comparar ajustes.'
                        :hasCompositionEstimate?'Valida la composición antes de ajustar la receta.'
                        :'Revisa los avisos antes de cambiar la receta. No hay un ajuste prioritario con mejora clara.'}</span></div>}
            {criticals.length>0&&<div style={{marginBottom:8}}><div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-2xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:'var(--status-error)',padding:'5px 0',background:'transparent',borderBottom:'1px solid color-mix(in srgb, var(--status-error) 20%, transparent)'}}>Críticos ({criticals.length})</div>{renderItems(criticals)}</div>}
            {warnings.length>0&&<div style={{marginBottom:8}}><div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-2xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',padding:'5px 0',background:'transparent',borderBottom:'1px solid var(--fm-line,var(--border-hairline))'}}>Mejoras ({warnings.length})</div>{renderItems(warnings)}</div>}
            {tips.length>0&&<details open={!phoneCompact} style={{marginBottom:6}}><summary className="summary-tap" style={{fontFamily:'var(--font-sans)',fontWeight:600,fontSize:"var(--text-sm)",padding:'5px 0',background:'transparent',borderBottom:'1px solid var(--fm-line,var(--border-hairline))',cursor:'pointer',listStyle:'none',alignItems:'center',display:'flex',justifyContent:'space-between'}}><span>Opcionales ({tips.length})</span><span style={{fontSize:"var(--text-xs)"}}>▾</span></summary>{renderItems(tips)}</details>}
            {infos.map((item,i)=><div key={i} style={{display:'flex',gap:8,padding:'7px 0',background:'transparent',borderTop:'1px solid var(--fm-line,var(--border-hairline))',alignItems:'flex-start',marginTop:4}}><span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-700)',flexShrink:0}}>{item.icon}</span><div><span style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",fontWeight:700,color:'var(--ink-700)',marginRight:6}}>{item.label}</span><span style={{fontSize:"var(--text-sm)",color:'var(--ink-500)',fontFamily:'var(--font-mono)'}}>{item.action}</span></div></div>)}
          </>
        )}

        {wrapDeep(`Evaluación técnica y gráficos · ${dg.sugs.length} nota${dg.sugs.length===1?'':'s'}`,<>
                  {/* ── CHARTS TOGGLE + CHARTS ── */}
                  <div style={{display:'flex',gap:5,flexWrap:'wrap',marginTop:10,marginBottom:8}}>
                    <button className={`tog${showFlush?' on':''}`} aria-pressed={showFlush} onClick={()=>setShowFlush(!showFlush)}>Cosechas</button>
                    <button className={`tog${showCompChart?' on':''}`} aria-pressed={showCompChart} onClick={()=>setShowCompChart(!showCompChart)}>Composición</button>
                    <button className={`tog${showSpeciesRec?' on':''}`} aria-pressed={showSpeciesRec} onClick={()=>setShowSpeciesRec(!showSpeciesRec)}>Compat. especies</button>
                  </div>
                  {showFlush&&<FlushChart an={an} forecast={ebForecast}/>}
                  {showCompChart&&<CompositionChart recipe={recipe}/>}
                  {showSpeciesRec&&<SpeciesRecommender recipe={recipe}/>}

                  {/* ── EVALUACIÓN TÉCNICA ── */}
                  <div className="dbox" style={{marginTop:8}}>
                    <div className="dttl">Evaluación</div>
                    <div className="dtxt">{dg.main}</div>
                  </div>
                  {dg.sugs.length>0&&(<>
                    <div className="sec" style={{marginTop:8}}>A considerar</div>
                    {dg.sugs.map((s2,i)=><div key={i} className={`sug ${s2.t}`}><span className="sug-mark">{s2.t==='success'?'Ok':s2.t==='error'?'Rev':'—'}</span><span style={{fontWeight:700,flexShrink:0,fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--ink-500)'}}>{s2.i}</span><span>{s2.t==='warning'?<><span style={{color:'var(--ink-400)',fontStyle:'italic'}}>A considerar — </span>{s2.tx}</>:s2.tx}</span></div>)}
                  </>)}
                  <PeritoAdvisorPanel recipe={recipe} sKey={sKey} ings={effectiveINGS} spp={effectiveSPP} stockMap={stockMap} batchDryKg={(Number(numBags)||0)*(Number(kgBag)||0)*(1-(Number(hObj)||0)/100)} lockedIds={lockedIds} batchKey={JSON.stringify([numBags,kgBag,hObj,peritoInventoryLoaded])} canEdit={!hasCompositionEstimate}
                    onApply={r=>commitDraftEdit(r)}/>
        </>)}
      </section>
    );
  };
  // Impresión de la Hoja de Producción.
  // ── openPrintWindow: abre una ventana nueva con la hoja de producción y la imprime.
  // Usa getComputedStyle para resolver variables CSS (oklab, etc.) antes de escribir la ventana.
  // Recoge solo <style> inline (sin CORS) para evitar ventana en blanco.
  const openPrintWindow=(mode)=>{
    const el=document.querySelector('.prod-sheet[data-preparation-revision]');
    if(!el){setNoticeDlg({msg:'Generar la hoja primero (debe haber una receta activa).'});return;}
    el.querySelectorAll('input').forEach(inp=>inp.setAttribute('value',inp.value));
    const nombre=(an?.sp?.name||'Sustrato').replace(/\s+/g,'_');
    const fecha=prodDate||new Date().toISOString().slice(0,10);
    const lote=prodLoteNum?'_'+prodLoteNum.replace(/\s+/g,'-'):'';
    const filename='HojaProd_'+nombre+lote+'_'+fecha;
    // Resolver variables CSS a valores concretos (evita color-mix/oklab en la ventana nueva)
    const rs=getComputedStyle(document.documentElement);
    const varLines=[];
    for(let i=0;i<rs.length;i++){const p=rs[i];if(p.startsWith('--'))varLines.push(`${p}:${rs.getPropertyValue(p)};`);}
    // Solo <style> inline: sin CORS, sin hojas externas que fallan
    const inlineCSS=Array.from(document.querySelectorAll('style')).map(s=>s.textContent).join('\n');
    const fullHtml=`<!DOCTYPE html><html lang="es"><head>
<meta charset="UTF-8"><title>${filename}</title>
<style>
:root{${varLines.join('')}}
${inlineCSS}
body{margin:0;padding:20px 24px;background:#fff;}
.prod-sheet{position:static!important;box-shadow:none!important;border:none!important;width:100%!important;}
.no-print{display:none!important;}
@media print{@page{margin:1.2cm 1.5cm;}body{padding:0;zoom:0.92;}}
.spp-attrs{display:flex;flex-direction:column;gap:12px;}
.spp-attr{display:flex;gap:12px;align-items:flex-start;}
.spp-attr-ico{flex-shrink:0;width:20px;height:20px;display:flex;align-items:center;justify-content:center;color:var(--ink-600);}
.spp-attr .k{font-family:var(--font-body);font-weight:800;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-700);margin-bottom:2px;}
.spp-attr .v{font-size:13px;color:var(--ink-700);line-height:1.4;}
.spp-param{padding:14px 16px;border-right:1px solid rgba(26,20,16,0.1);border-bottom:1px solid rgba(26,20,16,0.1);display:flex;gap:10px;align-items:flex-start;}
.spp-param:nth-child(2n){border-right:none;}
.spp-param:nth-child(n+7){border-bottom:none;}
.spp-param .ico{flex-shrink:0;width:18px;height:18px;display:flex;align-items:center;justify-content:center;color:var(--coral-500);font-family:var(--font-body);font-weight:800;font-size:10px;}
.spp-param .k{font-family:var(--font-body);font-weight:800;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-600);margin-bottom:3px;}
.spp-param .v{font-family:var(--font-mono);font-size:14px;font-weight:700;color:var(--ink-900);line-height:1.2;}
.spp-secondary-row>div{display:flex;flex-direction:column;gap:3px;}
.spp-secondary-row .label{font-family:var(--font-body);font-weight:800;font-size:9px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-600);}
.spp-secondary-row .value{font-family:var(--font-mono);font-size:13px;font-weight:700;color:var(--ink-900);}
.spp-cta:hover{background:var(--moss-800);transform:translateY(-1px);}
</style><template id="__bundler_thumbnail"><svg viewBox="0 0 80 56" xmlns="http://www.w3.org/2000/svg"><rect width="80" height="56" fill="#F6F4EC"/><rect x="12" y="10" width="56" height="36" rx="4" fill="#2E3B2F" opacity=".15"/><text x="40" y="31" text-anchor="middle" font-size="10" fill="#2E3B2F" font-family="serif">Recetas</text></svg></template>
</head>
<body>${el.outerHTML}</body></html>`;
    const pw=window.open('','_blank','width=900,height=1100');
    if(!pw){
      setNoticeDlg({title:'Ventana bloqueada',msg:'El navegador bloqueó la ventana emergente. Permitir pop-ups para este sitio e intentar de nuevo (ícono en la barra de direcciones → Permitir pop-ups).'});
      return;
    }
    pw.document.open();
    pw.document.write(fullHtml);
    pw.document.close();
    pw.document.title=filename;
    setTimeout(()=>{if(pw&&!pw.closed){pw.focus();pw.print();}},900);
  };
  const printProdSheet=()=>{if(validatePreparation())openPrintWindow('print');};
  // Exporta la hoja como PDF — misma ventana, mismo mecanismo; el usuario elige "Guardar como PDF".
  const exportPDF=()=>{if(validatePreparation())openPrintWindow('pdf');};
  // ── Ejecutar Lote: muestra modal de confirmación antes de descontar inventario ──
  const ejecutarLote=(rows,loteNum,fecha)=>{
    if(!validatePreparation())return;
    if(!prepValid||!rows||!rows.length) return;
    // Misma compuerta que "Lanzar Lote" (openProdLauncher): receta balanceada y
    // especie elegida explícitamente antes de descontar bodega (I5c).
    if(!readyForProduction){
      setNoticeDlg({ title: 'Receta no lista', msg: productionBlockMsg || 'Balancea la receta al 100% antes de lanzar producción.' });
      return;
    }
    const bagType=BAG_TYPES.find(b=>b.id===prodBagType);
    const plan=SetasLaunchPlanApi.buildLaunchPlan({
      preparation,ingredients:prodIngs,inventoryLots:invLotes,
      bagUnit:bagType?.stockId?{ingredientId:bagType.stockId,units:preparation.target.bags}:null,
      unitIngredientIds:UNIT_INGREDIENT_IDS,
    });
    const faltante=id=>plan.shortfalls.find(s=>s.ingredientId===id);
    const preview=[
      ...plan.items.map(i=>({id:i.ingredientId,name:i.name,krKg:i.asReceivedKg,stockActual:stockActual(i.ingredientId,invLotes),unit:'kg',ok:!faltante(i.ingredientId)})),
      ...(plan.spawnItem?[{id:plan.spawnItem.ingredientId,name:'Spawn (grano)',krKg:plan.spawnItem.asReceivedKg,stockActual:stockActual(plan.spawnItem.ingredientId,invLotes),unit:'kg',ok:!faltante(plan.spawnItem.ingredientId)}]:[]),
      ...plan.unitItems.map(u=>({id:u.ingredientId,name:bagType?.name||u.ingredientId,krKg:u.units,stockActual:stockActual(u.ingredientId,invLotes),unit:'uds',ok:!faltante(u.ingredientId)})),
    ];
    // Nueva sesión de "Ejecutar Lote": rearma la guarda de re-entrancia (Task 8).
    ejecutarLoteInFlight.current=false;
    setEjecutandoLote(false);
    setLoteBatchConfirm({preview,plan,loteNum,fecha,launchRevision});
  };

  // ── Guarda de re-entrancia contra doble clic — "Ejecutar Lote" (Task 8) ──
  // Ref/estado propios, NO compartidos con launchInFlight/conGuardaLanzamiento
  // (Task 7, "Lanzar Lote"): son dos flujos distintos, visibles a la vez en el
  // mismo Formulador, con sus propios modales (loteBatchConfirm vs.
  // prodLaunchForm/showProdLaunchModal) y sus propios puntos de reapertura. Si
  // compartieran una sola bandera, abrir uno de los dos flujos (que rearma su
  // guarda al abrirse, igual que openProdLauncher) podría liberar de golpe la
  // guarda del otro flujo mientras éste sigue latched en caso 2 (consumo ya
  // registrado, a la espera de que el operador abra una sesión nueva) —
  // reintroduciendo el riesgo de doble descuento que la guarda existe para
  // evitar. Mismo patrón que conGuardaLanzamiento, aplicado a su propio ref.
  const ejecutarLoteInFlight=useRef(false);
  const [ejecutandoLote,setEjecutandoLote]=useState(false);
  const conGuardaEjecucion=fn=>(...args)=>{
    if(ejecutarLoteInFlight.current) return;
    ejecutarLoteInFlight.current=true;
    setEjecutandoLote(true);
    try{
      return fn(...args);
    }catch(e){
      ejecutarLoteInFlight.current=false;
      setEjecutandoLote(false);
      console.error('Error en operación protegida por conGuardaEjecucion:',e);
    }
  };

  // Cuerpo real de "Confirmar y descontar" (Formulador → Ejecutar Lote), separado
  // de confirmarEjecucion para poder llamarlo tanto directo (plan sin faltantes)
  // como desde el "sí, de todas formas" del aviso de disponibilidad (ver abajo),
  // sin volver a evaluar el plan una segunda vez.
  const applyPrototypeEntries=entries=>{
    if(!entries)return;
    if(entries.sdp_bit_lotes)setBitLotes(entries.sdp_bit_lotes);
    if(entries.sdp_bit_bolsas)setBitBolsas(entries.sdp_bit_bolsas);
    if(entries.sdp_inv_reservas)setInvReservas(entries.sdp_inv_reservas);
    if(entries.sdp_sync_queue){syncQueueRef.current=entries.sdp_sync_queue;setSyncQueue(entries.sdp_sync_queue);}
    if(entries.sdp_lotes){invLotesRef.current=entries.sdp_lotes;setInvLotes(entries.sdp_lotes);}
    if(entries.sdp_movimientos)setInvMovimientos(entries.sdp_movimientos);
    if(entries.sdp_inventory_ops)setInvOps(entries.sdp_inventory_ops);
  };
  const authorizePrototypePreparation=record=>{
    const lote=SetasPrototype.read(localStorage,'sdp_bit_lotes').find(l=>l.id===releaseBatchId);
    const result=SetasPrototype.prepareBatch(localStorage,{loteId:lote.id,trialRelease:record,sheet:buildSheetFor(lote),role:operatorRole,operatorId:lote.operador||'operador-local',at:new Date().toISOString()});
    applyPrototypeEntries(result.entries);
    requestLotTransition(result.lote,result.transition,{from:result.lote.pendingPreparationTransition?.from||'planned',logged:true});
    if(taskEngine)mergeIntoTasks(taskEngine.tasksFromTransition({batchId:lote.id,toState:result.transition,at:new Date().toISOString()}));
    runInventorySync();
    setReleaseBatchId(null);
    setNoticeDlg({title:'Preparación guardada en este equipo',msg:'Consumo registrado una sola vez. La transición de etapa queda pendiente hasta que el servidor la acepte. Se puede reintentar si se interrumpe la conexión.'});
  };
  const runEjecucionLote=()=>{
    const{preview,plan,loteNum,fecha}=loteBatchConfirm;
    let consumoRegistrado=false;
    try{
      // DEC-030: también se rechaza el código de un lote borrado (planBatch
      // solo ve los vivos).
      {const lotesDurables=SetasPrototype.read(localStorage,'sdp_bit_lotes');const conflicto=conflictoCodigoLote(loteNum,lotesDurables);if(conflicto) throw Error(SetasBitacora.lotCodeConflictMessage(String(loteNum).trim(),conflicto)+' Sugerido: '+sugerirCodigoLote(sKey,fecha,lotesDurables));}
      const now=Date.now();
      const form={codigo:loteNum,especie:SPP[sKey]?.name||sKey,especieCientifico:SPP[sKey]?.scientific||'',cepa:'',strainId:'',spawnLotId:'',fechaMezcla:fecha,fechaInoculacion:fecha,numBolsas:parseInt(prodBags)||1,pesoHumedo:prodKg||1.5,humedad:prodH||an?.moistureTarget||65,sala:selectedClimateRoom||'martha_01',operador:'Operario Granja Tenjo',notas:'Hoja de producción'};
      // El lote NACE planificado y sus insumos quedan reservados, no
      // descontados: la bodega se toca al registrar "Preparar mezcla", que es
      // cuando el sustrato se pesa de verdad.
      const {lote,bolsas}=SetasLaunchPlanApi.buildLoteRecords({form,plan,analysis:an,predictionSnapshot:captureCompositionPrediction(),forecastSnapshot:captureForecastSnapshot(),treatmentName:tr?.name,recipe,sKey,recipeName:saveName,score:opt?opt.score:0,now,estado:'planificado',objetivo:'Planificado desde el Formulador'});
      applyPrototypeEntries(SetasPrototype.planBatch(localStorage,{lote,bolsas,plan,selection:selectedTrial}));
      setSelectedTrial(null);
      consumoRegistrado=true;
      refrescarCodigoTrasEjecutar.current=true;
      setLoteBatchConfirm(null);
      setLoteSyncErr('');
      setEjecutandoLote(false);
    }catch(e){
      console.error('Error al ejecutar lote:',e);
      if(consumoRegistrado){
        // Caso 2: la RESERVA de insumos ya quedó registrada (idempotente, por
        // loteId) antes de que algo más fallara. Reintentar acuñaría un loteId
        // nuevo y comprometería los kilos una segunda vez, así que la guarda NO
        // se libera aquí — solo se reabre al volver a llamar ejecutarLote. La
        // bodega no se ha tocado todavía: eso pasa al preparar la mezcla.
        setLoteBatchConfirm(null);
        setEjecutandoLote(false);
        setNoticeDlg({
          title:'Lote planificado con errores',
          msg:`Los insumos de ${loteNum} ya quedaron reservados (la bodega aún no se ha descontado); revisar la Bitácora antes de replanificar.`
        });
      }else{
        // Caso 1: nada se registró todavía — es seguro reintentar. Se libera
        // la guarda y se deja el modal de confirmación abierto.
        ejecutarLoteInFlight.current=false;
        setEjecutandoLote(false);
        setNoticeDlg({
          title:'No se pudo ejecutar el lote',
          msg:`Ocurrió un error antes de registrar el consumo de bodega: ${e?.message||'error desconocido'}. Intentar de nuevo.`
        });
      }
    }
  };
  const confirmarEjecucion=conGuardaEjecucion(()=>{
    if(!loteBatchConfirm){ejecutarLoteInFlight.current=false;setEjecutandoLote(false);return;}
    if(loteBatchConfirm.launchRevision!==launchRevision||!SetasLaunchPlanApi.isPreparationCurrent(loteBatchConfirm.plan.preparation,preparation)){
      setLoteBatchConfirm(null);ejecutarLoteInFlight.current=false;setEjecutandoLote(false);return;
    }
    // Aviso de insumo comprometido con otro lote, justo antes de tocar bodega.
    // NO bloquea: el operador puede saber que el otro lote no va a salir y
    // decidir seguir — el libro de reservas evita que nadie se entere de que
    // iba corto, no decide por él.
    const comprometido=faltantePorReservaDeOtroLote(loteBatchConfirm.plan);
    if(comprometido){
      ejecutarLoteInFlight.current=false;setEjecutandoLote(false);
      setConfirmDlg({
        title:'Insumo comprometido con otro lote',
        msg:comprometido+'. Confirmar de todas formas solo si la entrega llega a tiempo.',
        confirmLabel:'Confirmar y reservar',
        onConfirm:()=>{ejecutarLoteInFlight.current=true;setEjecutandoLote(true);runEjecucionLote();}
      });
      return;
    }
    runEjecucionLote();
  });
  // ── Bitácora helpers ──
  // Código SDP-{fecha}-{especie}-R{n}: misma nomenclatura en Bitácora (nuevo
  // lote), Producción (Lanzar producción) y Formulador (N.º lote a imprimir/
  // ejecutar) — un solo lugar para no repetir el mapa de especie→código ni
  // dejar que una de las tres se desactualice sola.
  const SPP_CODE={p_ostreatus_gris:'OST',p_ostreatus_blanco:'OBL',p_djamor_rosa:'ROS',p_eryngii:'ERY',shiitake:'SHI',lions_mane:'MEL',reishi:'REI',enoki:'ENO',nameko:'NAM'};
  // DEC-030: AAMMDD es la fecha de inoculación en Bogotá y Rnn es
  // max(Rnn de la bitácora, incluidos los códigos de lotes borrados)+1 — ver
  // suggestLotCode en bitacora-model.js. Los códigos borrados se guardan en
  // LOT_CODES_RETIRED_KEY: sus etiquetas impresas siguen en circulación y el
  // QR no puede pasar a resolver a otro lote.
  const sugerirCodigoLote=(key,fechaInoculacion,lots=bitLotes)=>SetasBitacora.suggestLotCode({speciesCode:SPP_CODE[key],fechaInoculacion,now:Date.now(),lots,retiredCodes:readRetiredLotCodes()});
  // Precarga el N.º de lote del Formulador con la sugerencia — sin esto el
  // campo se queda vacío hasta que el operador escribe algo a mano, con
  // riesgo de que invente un formato distinto al SDP-{fecha}-{especie}-R{n}
  // que usan Bitácora y Producción. Solo autocompleta mientras el campo
  // sigue vacío: si el operador ya escribió algo (o lo borró a propósito),
  // un cambio de especie no se lo pisa.
  // La última sugerencia escrita en el campo: si el operador no la tocó, un
  // cambio de fecha de inóculo o de especie la recalcula (AAMMDD sigue a la
  // fecha de inoculación); si la editó, no se pisa.
  const lastProdLoteSuggestion=useRef(null);
  const sugerirProdLoteNum=()=>{const c=sugerirCodigoLote(sKey,prodDate);lastProdLoteSuggestion.current=c;setProdLoteNum(c);};
  useEffect(()=>{
    if(!sKey) return;
    const untouched=prodLoteNum&&prodLoteNum===lastProdLoteSuggestion.current;
    if(untouched||!sessionStorage.getItem('setas_capture_v1:prodLoteNum')) sugerirProdLoteNum();
  },[sKey,prodDate]);
  // Tras un "Ejecutar Lote" exitoso: nueva sugerencia con el mismo generador,
  // calculada cuando bitLotes ya incluye el lote recién creado.
  const refrescarCodigoTrasEjecutar=useRef(false);
  useEffect(()=>{
    if(!refrescarCodigoTrasEjecutar.current) return;
    refrescarCodigoTrasEjecutar.current=false;
    if(sKey) sugerirProdLoteNum();
  },[bitLotes]);
  // Duplicados de código tras sincronizar (DEC-030). Dos equipos sin conexión
  // pueden calcular el mismo Rnn; al llegar el lote del otro equipo se detecta
  // aquí. Conserva el código el lote creado primero; los demás no se publican
  // (SetasLotCodeGuard en public-trace-sync.js), la ficha pública del que lo
  // conserva se vuelve a publicar para deshacer cualquier sobrescritura, y la
  // Bitácora muestra el aviso hasta que Dirección resuelva el duplicado.
  const lotCodeDuplicates=React.useMemo(()=>SetasBitacora.findDuplicateLotCodes(bitLotes),[bitLotes]);
  const lotCodeDuplicatesRef=useRef(lotCodeDuplicates);
  lotCodeDuplicatesRef.current=lotCodeDuplicates;
  useEffect(()=>{
    window.SetasLotCodeGuard=lote=>!lotCodeDuplicatesRef.current.some(d=>d.duplicates.some(x=>x.id===lote?.id));
    return()=>{if(window.SetasLotCodeGuard) delete window.SetasLotCodeGuard;};
  },[]);
  const lotCodeDuplicatesSeen=useRef('');
  useEffect(()=>{
    const firma=lotCodeDuplicates.map(d=>d.codigo+':'+d.duplicates.map(x=>x.id).join(',')).join('|');
    if(firma===lotCodeDuplicatesSeen.current) return;
    lotCodeDuplicatesSeen.current=firma;
    if(!firma) return;
    lotCodeDuplicates.forEach(d=>{
      window.SetasPublicTraceDB?.publicarLote(d.keeper,{cosechas:bitCosechas.filter(c=>c.loteId===d.keeper.id),bolsas:bitBolsas.filter(b=>b.loteId===d.keeper.id)}).catch(e=>console.warn('No se republicó la ficha pública del lote:',e));
    });
    setNoticeDlg({title:'Código de lote duplicado',msg:'Al sincronizar aparecieron lotes con el mismo código: '+lotCodeDuplicates.map(d=>d.codigo).join(', ')+'. Conserva el código el lote creado primero; los demás no se publican en la trazabilidad pública. No imprimir etiquetas de esos lotes y avisar a Dirección.'});
  },[lotCodeDuplicates]);
  const buildBitNuevoForm=()=>{
    const sp=effectiveSPP[sKey];const tr=an?calcTreatment(an, sKey, effectiveSPP):null;
    const today=new Date().toISOString().split('T')[0];
    const nb=prodBags||6;const kb=prodKg||1.5;const hm=prodH||67;
    return{
      codigo:sugerirCodigoLote(sKey),
      especie:sp?.name||'',especieCientifico:sp?.scientific||'',cepa:'',strainId:'',spawnLotId:'',
      fechaMezcla:'',fechaInoculacion:'',
      numBolsas:'',pesoHumedo:'',peseSeco:'',
      spawnPct:'',humedad:'',tratamiento:'',
      costoIngKg:an?Math.round(an.cost):0,operador:'',objetivo:'',notas:'',
      estado:'planificado',veredicto:'',
      recipeRef:recipe.length&&balanced?{id:Date.now(),name:saveName||'Receta activa',sKey,recipe:[...recipe],cn:an.cn.toFixed(1),eb:(compositionComparison?ebForecast.value:an.eb).toFixed(0),score:opt.score,cost:Math.round(an.cost),...(compositionComparison?{predictionSnapshot:captureCompositionPrediction()}:{} )}:null,
      forecastSnapshot:recipe.length&&balanced?captureForecastSnapshot():null,
      // El snapshot congela lo que este lote debe seguir diciendo aunque la
      // receta cambie mañana. Va JUNTO a recipeRef, que otros sitios leen.
      recipeSnapshot:(()=>{
        const lc=typeof window!=='undefined'?window.SetasRecipeLifecycle:null;
        if(!lc||!recipe.length||!balanced) return null;
        const base=saved.find(r=>r.name===saveName)||{name:saveName||'Receta activa',sKey,recipe:[...recipe],status:'legacy',version:1};
        try{ return lc.buildProductionSnapshot({...base,sKey,recipe:[...recipe],predictionSnapshot:captureCompositionPrediction(),cn:an.cn.toFixed(1),eb:(compositionComparison?ebForecast.value:an.eb).toFixed(0),cost:Math.round(an.cost)},{at:new Date().toISOString()}); }
        catch(e){ return null; }
      })(),
    };
  };

  const openThermalForLote = (loteId, options = {}) => {
    const lote = bitLotes.find(l => l.id === loteId) || bitLotes[0];
    if (!lote) return;
    setThermalLote(lote);
    setThermalScope(options.scope || (options.bagNum ? 'custom' : 'all'));
    if (options.bagNum) {
      setThermalBagStart(options.bagNum);
      setThermalBagEnd(options.bagNum);
    } else {
      setThermalBagStart(1);
      setThermalBagEnd(lote.numBolsas || 12);
    }
    setThermalCosechaItem(null);
    setShowThermalModal(true);
  };

  const openThermalForCosecha = (loteId, cosechaData = {}) => {
    const lote = bitLotes.find(l => l.id === loteId) || bitLotes[0];
    if (!lote) return;
    setThermalLote(lote);
    setThermalScope('cosecha');
    setThermalCosechaItem({
      ...cosechaData,
      loteCodigo: lote.codigo
    });
    setShowThermalModal(true);
  };

  const openThermalForCrate = (crateCode = 'CAN-01') => {
    const dummyLote = bitLotes[0] || { codigo: 'SDP-CANASTILLA', especie: 'Canastilla Grado Alimentario', numBolsas: 1 };
    setThermalLote(dummyLote);
    setThermalScope('crate');
    setThermalCosechaItem({ crateCode });
    setShowThermalModal(true);
  };

  const sincronizarFichasPublicas = async (onlyLoteId = null) => {
    if (!window.SetasPublicTraceDB) {
      setNoticeDlg({
        title: 'Servicio no disponible',
        msg: 'El módulo de sincronización pública (SetasPublicTraceDB) no está cargado o Firestore no está conectado.'
      });
      return;
    }
    const targetLotes = onlyLoteId
      ? bitLotes.filter(l => l.id === onlyLoteId)
      : bitLotes;

    if (!targetLotes.length) {
      setNoticeDlg({ title: 'Sin lotes', msg: 'No hay lotes disponibles para sincronizar.' });
      return;
    }

    setPublicSyncStatus({ running: true, message: `Sincronizando ${targetLotes.length} lote(s)...`, type: 'info' });
    let successCount = 0;
    let failedCount = 0;
    const errors = [];

    for (const lt of targetLotes) {
      const harvests = bitCosechas.filter(c => c.loteId === lt.id);
      const bolsas = bitBolsas.filter(b => b.loteId === lt.id);
      try {
        const res = await window.SetasPublicTraceDB.publicarLote(lt, { cosechas: harvests, bolsas });
        if (res && res.ok) {
          successCount++;
        } else {
          failedCount++;
          errors.push(`${lt.codigo}: ${res?.reason || 'falló'}`);
        }
      } catch (err) {
        failedCount++;
        errors.push(`${lt.codigo}: ${err?.message || 'error'}`);
      }
    }

    try {
      writeLocal('sdp_bit_lotes', JSON.stringify(bitLotes));
    } catch (e) {}

    const summaryMsg = `${targetLotes.length} lotes procesados: ${successCount} sincronizados, ${failedCount} con error.` + (errors.length ? `\nDetalles:\n${errors.slice(0, 5).join('\n')}` : '');
    setPublicSyncStatus({
      running: false,
      message: summaryMsg,
      type: failedCount > 0 ? 'warning' : 'success'
    });
    setNoticeDlg({
      title: 'Trazabilidad Pública · Resultado de Sincronización',
      msg: summaryMsg
    });
  };

  const openProdLauncher = () => {
    if (!readyForProduction || !recipe.length || !an) {
      setNoticeDlg({ title: 'Receta no lista', msg: productionBlockMsg || 'Balancea la receta al 100% antes de lanzar producción.' });
      return;
    }
    const today = SetasBitacora.bogotaDate(Date.now());
    const sp = effectiveSPP[sKey];
    const codigo = sugerirCodigoLote(sKey, today);

    const nb=preparation.target.bags,kb=preparation.target.kgPerBag;
    const humedadLote=preparation.target.moisturePct;
    const bagType=BAG_TYPES.find(b=>b.id===prodBagType);
    const plan=SetasLaunchPlanApi.buildLaunchPlan({
      preparation,ingredients:prodIngs,inventoryLots:invLotes,
      bagUnit:bagType?.stockId?{ingredientId:bagType.stockId,units:nb}:null,
      unitIngredientIds:UNIT_INGREDIENT_IDS,
    });
    const faltante=id=>plan.shortfalls.find(s=>s.ingredientId===id);
    const insumos=[
      ...plan.items.map(i=>({id:i.ingredientId,name:i.name,krKg:i.asReceivedKg,unit:'kg',stockActual:stockActual(i.ingredientId,invLotes),ok:!faltante(i.ingredientId)})),
      ...(plan.spawnItem?[{id:plan.spawnItem.ingredientId,name:'Spawn (grano)',krKg:plan.spawnItem.asReceivedKg,unit:'kg',stockActual:stockActual(plan.spawnItem.ingredientId,invLotes),ok:!faltante(plan.spawnItem.ingredientId)}]:[]),
      ...plan.unitItems.map(u=>({id:u.ingredientId,name:bagType?.name||u.ingredientId,krKg:u.units,unit:'uds',stockActual:stockActual(u.ingredientId,invLotes),ok:!faltante(u.ingredientId)})),
    ];

    setProdLaunchForm({
      codigo,
      especie: sp?.name || '',
      especieCientifico: sp?.scientific || '',
      cepa: '',
      strainId: '',
      spawnLotId: '',
      fechaMezcla: today,
      fechaInoculacion: today,
      numBolsas: nb,
      pesoHumedo: kb,
      humedad: humedadLote,
      sala: selectedClimateRoom || 'martha_01',
      operador: 'Operario Granja Tenjo',
      notas: '',
      printQr: true,
      launchRevision,
      plan,
      insumos
    });
    // Nueva sesión de lanzamiento: rearma la guarda de re-entrancia.
    launchInFlight.current = false;
    setLaunching(false);
    setShowProdLaunchModal(true);
  };

  // ── Guarda de re-entrancia contra doble clic / doble envío — Task 7/8.
  // Es un ref, no un estado: toma efecto de inmediato (síncrono), antes de
  // que React re-renderice y deshabilite el botón. No se libera solo al
  // terminar la función (eso no protegería un segundo clic separado — cada
  // evento de clic corre como una llamada íntegra e independiente, así que
  // un `finally` síncrono ya habría desbloqueado la guarda para cuando el
  // segundo clic llega). Se libera explícitamente al reabrir el lanzador
  // (nueva sesión) o si el intento de lanzamiento no llegó a completarse.
  const launchInFlight = useRef(false);
  const [launching, setLaunching] = useState(false);
  const conGuardaLanzamiento = fn => (...args) => {
    if (launchInFlight.current) return;
    launchInFlight.current = true;
    setLaunching(true);
    try {
      return fn(...args);
    } catch (e) {
      // Red de seguridad genérica (Task 7/8): si la función envuelta deja
      // escapar un error sin manejarlo ella misma, por defecto se libera
      // la guarda — equivale al caso 1 (nada se alcanzó a registrar). Una
      // operación que SÍ necesita mantener la guarda cerrada tras un
      // registro parcial (caso 2) debe atrapar su propio error y decidirlo
      // explícitamente, como hace ejecutarLanzamientoProduccion abajo — en
      // ese caso este catch nunca se alcanza porque el error ya fue
      // absorbido adentro.
      launchInFlight.current = false;
      setLaunching(false);
      console.error('Error en operación protegida por conGuardaLanzamiento:', e);
    }
  };

  // Cuerpo real de "Lanzar producción" (Producción → Lanzar Lote), separado de
  // ejecutarLanzamientoProduccion por la misma razón que runEjecucionLote:
  // se llama directo cuando el plan no tiene faltantes, o desde el "de todas
  // formas" del aviso de disponibilidad, sin volver a evaluar el plan.
  const runLanzamientoProduccion = () => {
    const f = prodLaunchForm;
    let consumoRegistrado = false;
    try {
      // DEC-030: también se rechaza el código de un lote borrado (planBatch
      // solo ve los vivos).
      {const lotesDurables=SetasPrototype.read(localStorage,'sdp_bit_lotes');const conflicto=conflictoCodigoLote(f.codigo,lotesDurables);if(conflicto) throw Error(SetasBitacora.lotCodeConflictMessage(String(f.codigo).trim(),conflicto)+' Sugerido: '+sugerirCodigoLote(sKey,f.fechaInoculacion,lotesDurables));}
      const now = Date.now();
      // Mismo criterio que el otro camino: planificar reserva, preparar descuenta.
      const { lote, bolsas } = SetasLaunchPlanApi.buildLoteRecords({ form: f, plan: f.plan, analysis: an, predictionSnapshot:captureCompositionPrediction(), forecastSnapshot:captureForecastSnapshot(), treatmentName: tr?.name, recipe, sKey, recipeName: saveName, score: opt ? opt.score : 0, now, estado: 'planificado', objetivo: 'Planificado desde Producción' });
      applyPrototypeEntries(SetasPrototype.planBatch(localStorage,{lote,bolsas,plan:f.plan,selection:selectedTrial}));
      setSelectedTrial(null);
      consumoRegistrado = true;

      // 3. Cerrar modal y proceder
      setShowProdLaunchModal(false);

      if (f.printQr) {
        setThermalLote(lote);
        setThermalBagEnd(lote.numBolsas || 12);
        setThermalScope('all');
        setShowThermalModal(true);
      } else {
        setBitActiveLoteId(lote.id);
        goTab('bitacora');
      }

      setNoticeDlg({
        title: 'Lote planificado',
        msg: `El lote "${lote.codigo}" (${lote.numBolsas} bolsas de ${lote.pesoHumedo} kg) ha sido creado exitosamente en Bitácora. ${launchDiscountSummary(f.plan, effectiveINGS)} El lote quedó asignado a la sala "${ROOMS_CONFIG[lote.sala]?.name || lote.sala}".`
      });
    } catch (e) {
      console.error('Error al lanzar producción de lote:', e);
      if (consumoRegistrado) {
        // Caso 2: la RESERVA de insumos ya quedó registrada (idempotente,
        // por loteId) antes de que algo más fallara. Reintentar acuñaría
        // un loteId nuevo y comprometería los kilos una segunda vez, así
        // que la guarda NO se libera aquí — solo se reabre al abrir un
        // nuevo lanzamiento (openProdLauncher). Se cierra el modal porque
        // no hay nada seguro que reintentar desde él. La bodega sigue
        // intacta: eso pasa al preparar la mezcla.
        setShowProdLaunchModal(false);
        setLaunching(false);
        setNoticeDlg({
          title: 'Lote planificado con errores',
          msg: `Los insumos de ${f.codigo} ya quedaron reservados (la bodega aún no se ha descontado); revisar la Bitácora antes de replanificar.`
        });
      } else {
        // Caso 1: nada se registró todavía — es seguro reintentar. Se
        // libera la guarda y se deja el modal de lanzamiento abierto.
        launchInFlight.current = false;
        setLaunching(false);
        setNoticeDlg({
          title: 'No se pudo lanzar el lote',
          msg: `Ocurrió un error antes de registrar el consumo de bodega: ${e?.message || 'error desconocido'}. Intentar de nuevo.`
        });
      }
    }
  };

  // El modal de lanzamiento YA avisa de lo que falta contra el stock físico
  // ("se descontará lo disponible y el faltante quedará a 0"). Volver a
  // preguntar lo mismo convierte una confirmación en dos y enseña al operario
  // a pasar de largo por los avisos — que es justo lo contrario de lo que un
  // aviso sirve. Lo que el libro de reservas añade, y el modal no puede saber,
  // es el faltante que NO es por falta de kilos sino porque los kilos están
  // comprometidos con otro lote. Sólo eso se pregunta aquí.
  // Los kg requeridos de cada insumo se calculan A PARTIR de su humedad. Cuando
  // esa humedad es la del catálogo y no una medición del lote, los kg también
  // son una estimación — y el operario está a punto de pesar sustrato real y
  // descontar bodega contra ellos. La preparación ya lo sabe por insumo
  // (moisture.source); esto lo dice donde se decide.
  const procedenciaHumedades=(preparation)=>{
    const prov=typeof window!=='undefined'?window.SetasProvenance:null;
    const items=(preparation&&preparation.items)||[];
    if(!prov||!items.length) return null;
    const estimados=[];
    let medidos=0;
    items.forEach(it=>{
      const d=prov.describe({vocabulary:'moisture',value:it.moisture&&it.moisture.source});
      if(!d) return;
      if(d.kind===prov.KINDS.measured) medidos+=1;
      else estimados.push(it.name||it.ingredientId);
    });
    const total=medidos+estimados.length;
    if(!total) return null;
    if(!estimados.length) return {estimados,medidos,total,texto:`Humedad medida en los ${total} insumos de esta preparación.`};
    return {
      estimados,medidos,total,
      texto:`Humedad: ${medidos} de ${total} medidos. ${estimados.join(', ')} usa${estimados.length===1?'':'n'} la estimación del catálogo, así que los kg requeridos de es${estimados.length===1?'e insumo':'os insumos'} también lo son.`,
    };
  };

  const faltantePorReservaDeOtroLote=(plan)=>{
    const ledgerApi=typeof window!=='undefined'?window.SetasInventoryLedger:null;
    if(!ledgerApi||!plan) return null;
    const nowMs=Date.now();
    const incoming=window.SetasPurchases?window.SetasPurchases.incomingFromCompras(invCompras):[];
    const ctx={lots:invLotes,ledger:invReservas,incoming,nowMs};
    let check=null;
    try{ check=ledgerApi.checkPlan(plan,ctx); }catch(e){ return null; }
    if(!check||check.ok) return null;
    const porReserva=(check.lines||[]).filter(l=>{
      if(!(l.faltante>0)) return false;
      try{ return ledgerApi.availability(l.ingredienteId,ctx).fisico>=l.necesario; }
      catch(e){ return false; }
    });
    if(!porReserva.length) return null;
    return porReserva
      .map(l=>`Faltan ${l.faltante} ${l.unidad} de ${l.ingredienteId} por estar comprometidos con otro lote`)
      .join(' · ');
  };

  const ejecutarLanzamientoProduccion = conGuardaLanzamiento(() => {
    if (!prodLaunchForm) { launchInFlight.current = false; setLaunching(false); return; }
    const f = prodLaunchForm;
    if(f.launchRevision!==launchRevision||!SetasLaunchPlanApi.isPreparationCurrent(f.plan.preparation,preparation)){
      setShowProdLaunchModal(false);launchInFlight.current=false;setLaunching(false);return;
    }
    // Mismo aviso no-bloqueante que confirmarEjecucion, para el otro camino de
    // lanzamiento (Producción → Lanzar Lote).
    const comprometido=faltantePorReservaDeOtroLote(f.plan);
    if(comprometido){
      launchInFlight.current=false;setLaunching(false);
      setConfirmDlg({
        title:'Insumo comprometido con otro lote',
        msg:comprometido+'. Confirmar de todas formas solo si la entrega llega a tiempo.',
        confirmLabel:'Confirmar y reservar',
        onConfirm:()=>{launchInFlight.current=true;setLaunching(true);runLanzamientoProduccion();}
      });
      return;
    }
    runLanzamientoProduccion();
  });

  const bitQuotaWarn=()=>setNoticeDlg({title:'No se pudo guardar',msg:'No se pudo escribir en el almacenamiento local. El cambio no quedó guardado. Descargar un respaldo, revisar el espacio y los permisos del navegador y volver a intentar.'});
  // Encola una operación de bitácora en vez de dispararla y olvidarla: el
  // guardado local y la confirmación de la interfaz ya ocurrieron antes de
  // llamar a esto (siguen siendo lo primero), esto sólo asegura que la
  // sincronización con Firestore se reintente cuando haya red, en vez de
  // perderse en silencio si falla o si la sala no tiene señal.
  const encolarSync=({type,key,args})=>{
    const syncQueueApi=typeof window!=='undefined'?window.SetasSyncQueue:null;
    if(!syncQueueApi){console.warn('SetasSyncQueue no disponible — el cambio no quedó en cola de sincronización.');return;}
    setSyncQueue(prev=>{
      let next;
      try{
        const op=syncQueueApi.createOperation({type,key,args});
        next=syncQueueApi.enqueue(prev,op);
      }catch(err){
        // La cola llena (o una operación inválida) nunca se descarta en
        // silencio: el operario tiene que enterarse de que este cambio no
        // quedó protegido.
        setNoticeDlg({title:'No se pudo encolar el cambio',msg:'El cambio no se pudo poner en la cola de sincronización ('+(err.message||'error desconocido')+'). Revisar los cambios pendientes antes de seguir trabajando.'});
        return prev;
      }
      try{writeLocal('sdp_sync_queue',syncQueueApi.serialize(next));}catch(e){bitQuotaWarn();}
      return next;
    });
  };
  // Exporta las operaciones de la cola en 'stuck' como JSON (lógica pura en
  // SetasSyncQueue.exportStuck; aquí sólo se dispara la descarga).
  const exportarSyncPendientes=async()=>{
    const q=typeof window!=='undefined'?window.SetasSyncQueue:null;
    if(!q) return;
    // Versión del bundle que corre esta pestaña (build.js estampa el hash del
    // fuente). No se lee de caches.keys(): tras un deploy el SW nuevo hace
    // skipWaiting y borra la caché vieja mientras la pestaña sigue en el código anterior.
    const appVersion=typeof __SETAS_BUILD__!=='undefined'?__SETAS_BUILD__:null;
    const fbUser=window.SetasFirebase?.auth?.currentUser;
    const out=q.exportStuck(syncQueueRef.current,{appVersion,device:deviceSyncCtxRef.current?.deviceId||null,user:fbUser?.uid||null},Date.now());
    const url=URL.createObjectURL(new Blob([out.json],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download=out.filename;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  const crearBitLote=(form)=>{
    // DEC-030: el código es clave de public_lotes/{codigo}; uno repetido
    // pisaría la ficha pública de otro lote. Se relee la bitácora durable.
    let lotesActuales=bitLotes;try{lotesActuales=SetasPrototype.read(localStorage,'sdp_bit_lotes');}catch(e){}
    const conflicto=conflictoCodigoLote(form.codigo,lotesActuales);
    if(conflicto){setCaptureSaveError(SetasBitacora.lotCodeConflictMessage(String(form.codigo).trim(),conflicto)+' Sugerido: '+sugerirCodigoLote(sKey,form.fechaInoculacion,lotesActuales)+'.');return null;}
    const lote={...form,id:'BIT_'+Date.now(),createdAt:new Date().toISOString()};
    const nb=Number(form.numBolsas);const ts=Date.now();
    const bolsas=Array.from({length:nb},(_,i)=>({id:'BOLSA_'+ts+'_'+i,loteId:lote.id,codigo:`${lote.codigo}-B${String(i+1).padStart(2,'0')}`,num:i+1,estado:null,col25:null,col50:null,col100:null,pesoInicial:form.pesoHumedo,fechaDescarte:null,motivoDescarte:'',observaciones:'',foto:null}));
    try{SetasBitacora.persistCapture(localStorage,[['sdp_bit_lotes',[lote,...bitLotes]],['sdp_bit_bolsas',[...bitBolsas,...bolsas]]]);}catch(e){setCaptureSaveError('No se pudo guardar. El borrador sigue aquí; liberar espacio y reintentar.');return null;}
    setBitLotes([lote,...bitLotes]);setBitBolsas([...bitBolsas,...bolsas]);
    // Se encolan por separado (no en un solo allSettled): son documentos
    // distintos y cada uno debe reintentarse de forma independiente si falla.
    encolarSync({type:'guardarLote',key:'lote:'+lote.id,args:[lote]});
    encolarSync({type:'guardarBolsas',key:'lote:'+lote.id+':bolsas',args:[bolsas]});
    window.SetasPublicTraceDB?.publicarLote(lote, { cosechas: [], bolsas }).catch(e=>console.warn('No se publicó la ficha pública del lote:',e));
    return lote.id;
  };
  const updateBitLote=(loteId,fields)=>{
    // Punto único por el que un lote pasa a 'descartado' (el selector manual
    // de estado y el flujo de bioseguridad convergen aquí): libera de una vez
    // sus reservas held, o un lote abandonado bloquearía kilos para siempre.
    if(fields.estado==='descartado'){
      const ledgerApi=typeof window!=='undefined'?window.SetasInventoryLedger:null;
      const loteEraDescartado=bitLotes.find(l=>l.id===loteId)?.estado==='descartado';
      if(ledgerApi&&!loteEraDescartado){
        setInvReservas(prev=>{
          const upd=ledgerApi.releaseForBatch(prev,loteId,{reason:'Lote de producción descartado',at:new Date().toISOString()});
          try{writeLocal('sdp_inv_reservas',JSON.stringify(upd));}catch(e){}
          return upd;
        });
      }
    }
    // El pronóstico congelado del lote es de escritura única (eb-forecast-record.js).
    if(window.SetasEbForecast) fields=window.SetasEbForecast.protectForecast(bitLotes.find(l=>l.id===loteId),fields);
    setBitLotes(prev=>{const upd=prev.map(l=>l.id===loteId?{...l,...fields}:l);try{writeLocal('sdp_bit_lotes',JSON.stringify(upd));}catch(e){bitQuotaWarn();}return upd;});
    encolarSync({type:'actualizarLote',key:'lote:'+loteId,args:[loteId,fields]});
    const loteActual=bitLotes.find(l=>l.id===loteId);
    if(loteActual?.codigo){
      const cos=bitCosechas.filter(c=>c.loteId===loteId);
      const bol=bitBolsas.filter(b=>b.loteId===loteId);
      window.SetasPublicTraceDB?.publicarLote({...loteActual,...fields}, { cosechas: cos, bolsas: bol }).catch(e=>console.warn('No se publicó la ficha pública del lote:',e));
    }
  };
  const updateBitBolsa=(bolsaId,fields,options={})=>{
    const fechaKey=['col25','col50','col100'].find(k=>k in fields);
    if(fechaKey&&fields[fechaKey]){
      const bolsa=bitBolsas.find(b=>b.id===bolsaId);
      const lote=bolsa&&bitLotes.find(l=>l.id===bolsa.loteId);
      if(lote&&!window.SetasBitacora.isFechaColValida(fields[fechaKey],lote.fechaInoculacion)){
        setNoticeDlg({title:'Fecha inválida',msg:'La fecha de colonización no puede ser anterior a la fecha de inoculación del lote ('+lote.fechaInoculacion+').'});
        return;
      }
    }
    if(!bitBolsasEditRef.current.some(b=>b.id===bolsaId)) return false;
    const upd=bitBolsasEditRef.current.map(b=>b.id===bolsaId?{...b,...fields}:b);
    // Persist first: a failed local write must not appear saved or reach sync.
    try{writeLocal('sdp_bit_bolsas',JSON.stringify(upd));}catch(e){if(!options.silent)bitQuotaWarn();return false;}
    bitBolsasEditRef.current=upd;
    setBitBolsas(upd);
    encolarSync({type:'actualizarBolsa',key:'bolsa:'+bolsaId,args:[bolsaId,fields]});
    return true;
  };
  // Fusiona tareas nuevas con las existentes vía SetasTaskEngine.mergeTasks (la
  // idempotencia la da el motor por id determinista: no se reimplementa aquí)
  // y persiste con el mismo patrón try/catch + bitQuotaWarn que bitLotes/bitBolsas.
  const mergeIntoTasks=(nuevasTareas=[])=>{
    if(!nuevasTareas.length) return;
    const taskEngineApi=typeof window!=='undefined'?window.SetasTaskEngine:null;
    if(!taskEngineApi) return;
    setBitTasks(prev=>{
      const upd=taskEngineApi.mergeTasks(prev,nuevasTareas);
      try{writeLocal('sdp_bit_tasks',JSON.stringify(upd));}catch(e){bitQuotaWarn();}
      return upd;
    });
  };
  // Cierra tareas (consequences.completes) vía SetasTaskEngine.completeTask,
  // vinculándolas al evento que las cumplió, y persiste igual que mergeIntoTasks.
  const completeBitTasks=(taskIds=[],eventId)=>{
    if(!taskIds.length||!eventId) return;
    const taskEngineApi=typeof window!=='undefined'?window.SetasTaskEngine:null;
    if(!taskEngineApi) return;
    setBitTasks(prev=>{
      let upd=prev;
      taskIds.forEach(taskId=>{
        if(upd.some(t=>t.id===taskId&&t.status==='pending')){
          upd=taskEngineApi.completeTask(upd,taskId,eventId);
        }
      });
      try{writeLocal('sdp_bit_tasks',JSON.stringify(upd));}catch(e){bitQuotaWarn();}
      return upd;
    });
  };
  // Id determinista para un evento de sala — mismo criterio que deriveTaskId
  // en task-engine.js (objeto+tipo+momento), para que dos llamadas con los
  // mismos datos produzcan el mismo id en vez de duplicar el evento.
  const roomEventId=(roomId,type,at)=>`${roomId}-${type}-${at}`;
  // Añade eventos de sala y persiste igual que mergeIntoTasks/completeBitTasks
  // (mismo patrón try/catch + bitQuotaWarn, misma clave localStorage).
  const pushRoomEvents=(nuevosEventos=[])=>{
    if(!nuevosEventos.length) return;
    setRoomEvents(prev=>{
      const upd=[...prev,...nuevosEventos];
      try{writeLocal('sdp_room_events',JSON.stringify(upd));}catch(e){bitQuotaWarn();}
      return upd;
    });
  };
  // La ocupación de una sala no se declara: se observa. Emitir el evento
  // dentro de la acción sería declarar un cambio que el cliente no persiste —
  // el estado canónico del lote lo escribe el servidor (acceptFieldEvent), así
  // que al cerrar o descartar el último lote de una sala éste sigue contando
  // como presente hasta que llega la confirmación: el tablero diría "ocupada"
  // mientras el evento guardado dice "vacía". Derivarlo aquí, del mismo
  // bitLotes que alimenta el tablero, hace imposible esa contradicción y se
  // corrige solo cuando el servidor confirma.
  //
  // Sólo se escribe lo que se ha observado: una sala se da por vaciada
  // únicamente si antes se la vio ocupada. Sin historia previa no se inventa
  // un `room_emptied`, porque esa fecha arrancaría el reloj de sanitización de
  // una sala que nunca se usó.
  useEffect(()=>{
    const roomStateApi=typeof window!=='undefined'?window.SetasRoomState:null;
    if(!roomStateApi) return;
    const nowMs=Date.now();
    const atIso=new Date(nowMs).toISOString();
    const nuevos=[];
    Object.values(ROOMS_CONFIG).forEach(room=>{
      let ocupada=false;
      try{
        ocupada=roomStateApi.buildRoomState({
          room,lotes:bitLotes,bolsas:bitBolsas,events:roomEvents,telemetry:null,nowMs,
        }).batchCount>0;
      }catch(e){ return; }
      const ultimaOcupacion=roomEvents
        .filter(e=>e&&e.roomId===room.id&&(e.type==='room_emptied'||e.type==='room_occupied'))
        .sort((a,b)=>(Date.parse(a.at)||0)-(Date.parse(b.at)||0))
        .slice(-1)[0]||null;
      const ultimoTipo=ultimaOcupacion?ultimaOcupacion.type:null;
      if(ocupada&&ultimoTipo!=='room_occupied'){
        nuevos.push({id:roomEventId(room.id,'room_occupied',atIso),roomId:room.id,type:'room_occupied',at:atIso,operatorId:'derivado'});
      }else if(!ocupada&&ultimoTipo==='room_occupied'){
        nuevos.push({id:roomEventId(room.id,'room_emptied',atIso),roomId:room.id,type:'room_emptied',at:atIso,operatorId:'derivado'});
      }
    });
    if(nuevos.length) pushRoomEvents(nuevos);
  },[bitLotes,bitBolsas,roomEvents]);
  const addBitCosecha=(cosecha)=>{
    const e={...cosecha,id:cosecha.id||('COS_'+Date.now()+'_'+Math.random().toString(36).slice(2,8))};
    try{SetasBitacora.persistCapture(localStorage,[['sdp_bit_cosechas',[...bitCosechas,e]]]);}catch(err){setCaptureSaveError('No se pudo guardar. El borrador sigue aquí; liberar espacio y reintentar.');return false;}
    setBitCosechas([...bitCosechas,e]);
    encolarSync({type:'guardarCosecha',key:'cosecha:'+e.id,args:[e]});
    const loteCosecha=bitLotes.find(l=>l.id===e.loteId);
    if(loteCosecha?.codigo){
      window.SetasPublicTraceDB?.publicarCosecha(loteCosecha.codigo,e).catch(err=>console.warn('No se publicó la cosecha en la ficha pública:',err));
    }
    return true;
  };
  const deleteBitCosecha=(id)=>{
    // Antes de borrarla del estado hay que capturar loteId/flush: sin esto,
    // la cosecha desaparecía de Bitácora pero seguía viva en la ficha
    // pública para siempre — nadie más va a volver a pedir su borrado.
    const cosecha=bitCosechas.find(c=>c.id===id);
    const lote=cosecha&&bitLotes.find(l=>l.id===cosecha.loteId);
    const upd=bitCosechas.filter(c=>c.id!==id);
    try{writeLocal('sdp_bit_cosechas',JSON.stringify(upd));}catch(e){return false;}
    setBitCosechas(upd);
    encolarSync({type:'eliminarCosecha',key:'cosecha:'+id,args:[id]});
    // La cola de sync (arriba) es solo bitacora_* — la ficha pública
    // (public_lotes) es una colección aparte que nadie más limpia: sin
    // esto, el QR de una etiqueta ya impresa seguía mostrando una cosecha
    // que ya no existe en Bitácora.
    if(lote?.codigo){
      window.SetasPublicTraceDB?.eliminarCosecha(lote.codigo,id).catch(err=>console.warn('No se pudo quitar la cosecha de la ficha pública:',err));
    }
  };
  // Borra un lote con sus bolsas y cosechas en este dispositivo y encola la
  // lápida para los demás. Devuelve una promesa que se resuelve cuando la
  // ficha pública terminó de limpiarse (nunca rechaza).
  const purgeBitLote=(loteId)=>{
    const publicCleanup=[];
    let lote,bolsaIds,cosechaIds;
    const ledgerApi=typeof window!=='undefined'?window.SetasInventoryLedger:null;
    const syncQueueApi=typeof window!=='undefined'?window.SetasSyncQueue:null;
    let nextLotes,nextBolsas,nextCosechas,nextReservas,nextQueue;
    try{
      // Read the latest durable snapshots: pilot reset may delete several lots
      // in one turn before React has committed its state updates.
      SetasPrototype.recover(localStorage);
      const currentLotes=SetasPrototype.read(localStorage,'sdp_bit_lotes');
      const currentBolsas=SetasPrototype.read(localStorage,'sdp_bit_bolsas');
      const currentCosechas=SetasPrototype.read(localStorage,'sdp_bit_cosechas');
      const currentReservas=SetasPrototype.read(localStorage,'sdp_inv_reservas');
      const currentQueue=SetasPrototype.read(localStorage,'sdp_sync_queue');
      lote=currentLotes.find(l=>l.id===loteId);
      bolsaIds=currentBolsas.filter(b=>b.loteId===loteId).map(b=>b.id);
      cosechaIds=currentCosechas.filter(c=>c.loteId===loteId).map(c=>c.id);
      nextLotes=currentLotes.filter(l=>l.id!==loteId);
      nextBolsas=currentBolsas.filter(b=>b.loteId!==loteId);
      nextCosechas=currentCosechas.filter(c=>c.loteId!==loteId);
      nextReservas=ledgerApi?ledgerApi.releaseForBatch(currentReservas,loteId,{reason:'Lote de producción eliminado',at:new Date().toISOString()}):currentReservas;
      if(!syncQueueApi) throw Error('Cola de sincronización no disponible');
      nextQueue=syncQueueApi.purgeKeys(currentQueue,[...bolsaIds.map(id=>'bolsa:'+id),...cosechaIds.map(id=>'cosecha:'+id)]);
      nextQueue=syncQueueApi.enqueue(nextQueue,syncQueueApi.createOperation({type:'eliminarLoteCascade',key:'lote:'+loteId,args:[loteId,bolsaIds,cosechaIds]}));
      SetasPrototype.persist(localStorage,[['sdp_bit_lotes',nextLotes],['sdp_bit_bolsas',nextBolsas],['sdp_bit_cosechas',nextCosechas],['sdp_inv_reservas',nextReservas],['sdp_sync_queue',nextQueue]]);
    }catch(e){reportLocalWriteFailure('sdp_bit_lotes');bitQuotaWarn();return Promise.resolve(false);}
    // DEC-030: el código del lote borrado queda retirado — sus etiquetas ya
    // impresas no pueden pasar a resolver a un lote nuevo con el mismo código.
    if(lote?.codigo){const retirados=readRetiredLotCodes();if(!retirados.includes(lote.codigo)){try{writeLocal(LOT_CODES_RETIRED_KEY,JSON.stringify([...retirados,lote.codigo]));}catch(e){}}}
    setBitLotes(nextLotes);setBitBolsas(nextBolsas);bitBolsasEditRef.current=nextBolsas;
    setBitCosechas(nextCosechas);setInvReservas(nextReservas);syncQueueRef.current=nextQueue;setSyncQueue(nextQueue);
    if(bagPhotoStoreRef.current&&bagPhotoStoreRef.current.available&&bolsaIds.length){
      publicCleanup.push(bagPhotoStoreRef.current.removeMany(bolsaIds).catch(()=>{}));
      setBagPhotos(prev=>{const next={...prev};bolsaIds.forEach(id=>{delete next[id];});return next;});
    }
    if(bitActiveLoteId===loteId){setBitActiveLoteId(null);goBitTab('bit_dash');}
    // The cascade tombstone was persisted atomically with the deletion.
    // eliminarLoteCascade (arriba) es solo bitacora_* — la ficha pública
    // (public_lotes) es una colección aparte que nadie más limpia: sin
    // esto, el QR de una etiqueta ya impresa seguía resolviendo al lote
    // borrado indefinidamente. deleteDoc del lote no borra su subcolección
    // "cosechas" sola, por eso cada cosecha se borra explícitamente aquí.
    // DEC-030: si otro lote vivo comparte el código (duplicado tras
    // sincronizar), la ficha pública es la suya y no se borra.
    const codigoCompartido=lote?.codigo&&nextLotes.some(l=>!l.deleted&&SetasBitacora.normalizeLotCode(l.codigo)===SetasBitacora.normalizeLotCode(lote.codigo));
    if(lote?.codigo&&!codigoCompartido&&window.SetasPublicTraceDB){
      cosechaIds.forEach(cid=>{
        publicCleanup.push(Promise.resolve(window.SetasPublicTraceDB.eliminarCosecha(lote.codigo,cid)).catch(err=>console.warn('No se pudo quitar una cosecha de la ficha pública:',err)));
      });
      publicCleanup.push(Promise.resolve(window.SetasPublicTraceDB.eliminarLote(lote.codigo)).catch(err=>console.warn('No se pudo quitar la ficha pública del lote:',err)));
    }
    return Promise.all(publicCleanup);
  };
  const deleteBitLote=(loteId)=>{
    setConfirmDlg({title:'Eliminar lote',msg:'¿Eliminar este lote y todas sus bolsas y cosechas? Esta acción no se puede deshacer.',danger:true,confirmLabel:'Eliminar',onConfirm:()=>{purgeBitLote(loteId);}});
  };
  // Reinicio para el piloto: respaldo obligatorio, después cada lote sale por
  // el mismo borrado que "Eliminar lote" y la cola de tareas queda vacía. La
  // marca hace que el shell descarte su registro del turno al recargar.
  const resetForPilot=async(typed)=>{
    const plan=SetasPrototype.planPilotReset({lotes:bitLotes,bolsas:bitBolsas,cosechas:bitCosechas,role:fieldOperatorRole,typed});
    try{await downloadPrototypeBackup('setas-respaldo-antes-del-piloto-');}
    catch(e){throw Error('No se pudo descargar el respaldo; no se borró nada. '+(e.message||''));}
    for(const entry of plan){
      if(await purgeBitLote(entry.loteId)===false) throw Error('El reinicio se detuvo porque un lote no se pudo guardar. Revisar los datos antes de reintentar.');
    }
    writeLocal('sdp_bit_tasks','[]');
    // El reinicio de piloto borra los lotes de prueba: la numeración real
    // empieza en R01.
    try{localStorage.removeItem(LOT_CODES_RETIRED_KEY);}catch(e){}
    writeLocal(SetasPrototype.PILOT_RESET_MARKER,new Date().toISOString());
    setBitTasks([]);
    // Deja que React aplique los cambios encolados (cola de sync, reservas)
    // antes de recargar.
    await new Promise(r=>setTimeout(r,300));
    location.reload();
  };
  // Cálculo puro en bitacora-model.js (testeado por separado) — aquí solo se
  // resuelve el loteId contra el estado de React y se delega.
  const calcLoteStats=(loteId)=>{
    const lote=bitLotes.find(lt=>lt.id===loteId);if(!lote) return null;
    return window.SetasBitacora.calcLoteStats(lote,bitBolsas.filter(b=>b.loteId===loteId),bitCosechas.filter(c=>c.loteId===loteId));
  };
  const calcLoteScore=(stats)=>window.SetasBitacora.calcLoteScore(stats);
  // Genera la receta óptima para la especie activa con toda la paleta y la carga
  const loadOptimal=()=>{
    try{
      const r=runHybridRecipeSearch({
        targetKey:sKey,
        recipe:[],
        invLotes,
        maxCost:0,
        ingredients:optimizerINGS,
        useStock:false,
        profileKey:'produccion',
        stockMap:{},
        spp:searchSPP,
      });
      if(r.ranked?.length){const best=r.ranked[0].recipe;confirmReplaceDraft(best,{},()=>replaceDraft(best,{lockedIds:[]}));}
      else setNoticeDlg({msg:'No se encontró una combinación óptima para esta especie con los ingredientes disponibles.'});
    }catch(e){
      setNoticeDlg({msg:'No se pudieron calcular los Escenarios: '+(e.message||'error desconocido')});
    }
  };
  const updP=(id,p)=>{
    if(lockedIds.includes(id)) return;
    if(!normMode){setRecipe(recipe.map(r=>r.id===id?{...r,p}:r));return;}
    const sumLocked=recipe.filter(r=>r.id!==id&&lockedIds.includes(r.id)).reduce((s,r)=>s+(parseFloat(r.p)||0),0);
    const pVal=Math.max(0,Math.min(Math.max(0,100-sumLocked),parseFloat(p)||0));
    const updated=recipe.map(r=>r.id===id?{...r,p:pVal}:r);
    const result=SetasMassBalanceApi.balanceRecipe(updated,{lockedIds:[...lockedIds,id]});
    if(result.ok) setRecipe(result.recipe);
    else setNoticeDlg({title:'No se pudo mantener el balance',msg:result.message});
  };
  const remI=id=>setRecipe(recipe.filter(r=>r.id!==id));

  const toggleLock=id=>setLockedIds(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id]);


  // ── v4: helpers persistencia inventario
  const saveProveedores=list=>{setInvProveedores(list);try{writeLocal('sdp_proveedores',JSON.stringify(list));}catch(e){}};
  const saveCompras=list=>{setInvCompras(list);try{writeLocal('sdp_compras',JSON.stringify(list));}catch(e){}};
  const saveLotes=list=>{setInvLotes(list);try{writeLocal('sdp_lotes',JSON.stringify(list));}catch(e){}};
  const saveMovimientos=list=>{setInvMovimientos(list);try{writeLocal('sdp_movimientos',JSON.stringify(list));}catch(e){}};

  // ── Consumo de inventario por lote — cola idempotente sdp_inventory_ops,
  // descuento local inmediato + reintento contra Firestore (Task 7/8, D3).
  const readInvOps=()=>{try{return JSON.parse(localStorage.getItem(SetasInventoryConsumptionApi.QUEUE_KEY)||'[]');}catch(e){return [];}};
  const [invOps,setInvOps]=useState(readInvOps);
  const saveInvOps=q=>{setInvOps(q);try{writeLocal(SetasInventoryConsumptionApi.QUEUE_KEY,JSON.stringify(q));}catch(e){}};
  // Una sola sincronización en vuelo (I2): una llamada durante el await devuelve
  // la promesa en curso y agenda UNA pasada más al terminar, para que las ops
  // que vencieron o se encolaron entretanto no esperen al próximo evento. Al
  // guardar, la cola se re-lee y solo se le aplica el resultado de syncDue
  // (mergeSyncResults) — una op encolada durante el await no se pierde.
  const invSyncRef=useRef({inFlight:null,again:false});
  const runInventorySync=useCallback(()=>{
    const st=invSyncRef.current;
    if(st.inFlight){st.again=true;return st.inFlight;}
    if(!window.SetasDB?.guardarConsumoInventario) return Promise.resolve();
    st.inFlight=(async()=>{
      try{
        const synced=await SetasInventoryConsumptionApi.syncDue({queue:readInvOps(),now:Date.now(),persist:rec=>window.SetasDB.guardarConsumoInventario(rec)});
        saveInvOps(SetasInventoryConsumptionApi.mergeSyncResults(readInvOps(),synced));
      }finally{
        st.inFlight=null;
        if(st.again){st.again=false;runInventorySync();}
      }
    })();
    return st.inFlight;
  },[]);
  // Única forma de escribir en invReservas: fusiona vía SetasInventoryLedger
  // (que decide si una reserva ya resuelta se reabre o no) y persiste, igual
  // que el resto de los setters de Bodega/Bitácora en este archivo.
  const mergeReservas=(nuevas=[])=>{
    const ledgerApi=typeof window!=='undefined'?window.SetasInventoryLedger:null;
    if(!ledgerApi||!nuevas.length) return;
    setInvReservas(prev=>{
      const upd=ledgerApi.addReservations(prev,nuevas);
      try{writeLocal('sdp_inv_reservas',JSON.stringify(upd));}catch(e){}
      return upd;
    });
  };
  // Planificar un lote RESERVA sus insumos y no mueve un gramo de bodega. Es la
  // mitad que faltaba: antes "confirmar" y "descontar" eran el mismo clic, así
  // que una reserva nacía y moría en el mismo instante y "Reservado" siempre
  // valía cero. Ahora la reserva vive desde que se planifica hasta que se
  // prepara la mezcla, que es cuando el sustrato se pesa de verdad.
  const reservarInsumos=({loteId,plan,at=null})=>{
    const ledgerApi=typeof window!=='undefined'?window.SetasInventoryLedger:null;
    if(!ledgerApi||!plan||!loteId) return false;
    const nowIso=at||new Date().toISOString();
    let reservas;
    try{ reservas=ledgerApi.reservationsForPlan(plan,{batchId:loteId,at:nowIso}); }
    catch(e){ return false; }
    if(!reservas.length) return false;
    setInvReservas(prev=>{
      // Idempotente por lote: replanificar el mismo lote no duplica kilos
      // comprometidos. Las reservas ya consumidas no se tocan — son historia.
      const yaTiene=prev.some(r=>r&&r.batchId===loteId&&r.status==='held');
      if(yaTiene) return prev;
      const upd=ledgerApi.addReservations(prev,reservas);
      try{writeLocal('sdp_inv_reservas',JSON.stringify(upd));}catch(e){}
      return upd;
    });
    return true;
  };

  const registrarConsumo=({loteId,codigo,plan,fecha,nota})=>{
    const op=SetasInventoryConsumptionApi.buildConsumptionOp({loteId,codigo,plan,createdAt:Date.now()});
    const {queue,added}=SetasInventoryConsumptionApi.enqueue(readInvOps(),op);
    if(!added) return false;   // this lote was already discounted: never apply twice
    // invLotesRef se actualiza aquí mismo, síncrono: dos confirmaciones
    // casi simultáneas ven el stock real que dejó la anterior.
    const r=SetasInventoryConsumptionApi.applyLocal(invLotesRef.current,op,{fecha,nota});
    invLotesRef.current=r.lotes;
    setInvLotes(r.lotes);
    try{writeLocal('sdp_lotes',JSON.stringify(r.lotes));}catch(e){bitQuotaWarn();}
    setInvMovimientos(prev=>{
      const upd=[...prev,...r.movimientos];
      try{writeLocal('sdp_movimientos',JSON.stringify(upd));}catch(e){}
      return upd;
    });
    // Libro de reservas: CIERRA las reservas que dejó la planificación, con
    // op.opId como eventId. Un lote sin reservas (creado antes de este
    // cambio, o a mano) las crea y consume en el acto.
    const ledgerApi=typeof window!=='undefined'?window.SetasInventoryLedger:null;
    if(ledgerApi){
      const nowIso=new Date().toISOString();
      setInvReservas(prev=>{
        const pendientes=prev.filter(r=>r&&r.batchId===loteId&&r.status==='held');
        let upd=prev;
        let aCerrar=pendientes;
        if(!pendientes.length){
          const reservas=ledgerApi.reservationsForPlan(plan,{batchId:loteId,at:nowIso});
          upd=ledgerApi.addReservations(prev,reservas);
          aCerrar=reservas;
        }
        upd=aCerrar.reduce((acc,r)=>ledgerApi.consume(acc,r.id,{eventId:op.opId,at:nowIso}),upd);
        try{writeLocal('sdp_inv_reservas',JSON.stringify(upd));}catch(e){}
        return upd;
      });
    }
    if(r.shortfalls.length){
      console.warn('Consumo de inventario con faltante frente al plan (stock cambió entre planificar y confirmar):',r.shortfalls);
    }
    const finalQueue=queue.map(o=>o.opId===r.appliedOp.opId?r.appliedOp:o);
    saveInvOps(finalQueue);
    runInventorySync();
    return true;
  };
  useEffect(()=>{runInventorySync();const on=()=>runInventorySync();window.addEventListener('online',on);window.addEventListener('setas-db-ready',on);return()=>{window.removeEventListener('online',on);window.removeEventListener('setas-db-ready',on);};},[runInventorySync]);

  const agregarProveedor=()=>{
    const n=newProv.nombre.trim();if(!n||!newProv.municipio.trim()) return;
    const remitente=String(newProv.remitenteCorreo||'').trim().toLowerCase().replace(/^@/,'');
    const prov={id:'prov_'+Date.now(),nombre:n,tipo:newProv.tipo,municipio:newProv.municipio.trim(),...(remitente?{remitenteCorreo:remitente}:{})};
    const list=[...invProveedores,prov];
    saveProveedores(list);
    setCmpProvId(prov.id);
    setNewProv({nombre:'',tipo:'plaza',municipio:'',remitenteCorreo:''});
    setShowProvModal(false);
  };

  // ── Bandeja de correos de compra ──
  const inboxApi=typeof window!=='undefined'?window.SetasPurchaseEmailInbox:null;
  const hoyBogota=()=>inboxApi?inboxApi.todayBogota():new Date().toISOString().split('T')[0];
  // Updater funcional: la suscripción de Firestore y un clic de "Descartar"
  // pueden escribir en el mismo tick.
  const saveCorreos=fn=>setInvCorreos(prev=>{
    const upd=inboxApi?inboxApi.compactCorreos(fn(prev)):fn(prev);
    try{writeLocal('sdp_correos_compra',JSON.stringify(upd));}catch(e){}
    return upd;
  });
  useEffect(()=>{
    let unsub=null;
    const conectar=()=>{
      const remote=window.SetasCorreosCompraDB;
      if(unsub||!remote||!inboxApi) return;
      try{
        unsub=remote.suscribirCorreos(({docs})=>{
          const entrantes=docs.map(d=>inboxApi.normalizeCorreo(d)).filter(Boolean);
          saveCorreos(prev=>inboxApi.mergeCorreos(prev,entrantes));
          setCorreosRemoto(true);
        },err=>{console.warn('[Correos de compra] sin acceso a correos_compra',err);setCorreosRemoto(false);});
      }catch(e){console.warn('[Correos de compra] no se pudo suscribir',e);}
    };
    conectar();
    window.addEventListener('setas-correos-compra-ready',conectar);
    return()=>{window.removeEventListener('setas-correos-compra-ready',conectar);if(typeof unsub==='function') unsub();};
  },[]);
  // Marca local inmediata + Firestore si el correo vino de Gmail. Un correo
  // de archivo sólo existe en este equipo.
  const marcarCorreo=(id,estado,{compraId=null}={})=>{
    if(!inboxApi||!id) return;
    const c=invCorreos.find(x=>x.id===id);
    saveCorreos(prev=>inboxApi.markCorreo(prev,id,estado,{compraId}));
    if(c&&c.origen==='gmail'&&window.SetasCorreosCompraDB){
      window.SetasCorreosCompraDB.marcarCorreo(id,estado,{compraId}).catch(err=>console.warn('[Correos de compra] no se pudo marcar en el servidor',err));
    }
  };
  const importarArchivoCorreos=async e=>{
    const file=e.target.files&&e.target.files[0];
    e.target.value='';
    if(!file||!inboxApi) return;
    try{
      // fetch_gmail.py ya filtró por remitente y asunto: aquí se acepta todo.
      const nuevos=inboxApi.correosFromFile(JSON.parse(await file.text()));
      const antes=new Set(invCorreos.map(c=>c.id));
      const agregados=nuevos.filter(c=>!antes.has(c.id)).length;
      saveCorreos(prev=>inboxApi.mergeCorreos(prev,nuevos));
      setNoticeDlg({title:'Correos importados',msg:agregados?`${agregados} correo${agregados===1?'':'s'} nuevo${agregados===1?'':'s'} en la bandeja. Los que ya estaban no se duplicaron.`:'Todos los correos de este archivo ya estaban en la bandeja.'});
    }catch(err){
      setNoticeDlg({title:'No se pudo importar',msg:`El archivo no se pudo leer: ${err.message}. Debe ser el sdp_emails.json que genera fetch_gmail.py.`});
    }
  };
  const revisarCorreo=c=>{
    if(!c||!inboxApi) return;
    const yaCompra=inboxApi.compraFromCorreo(invCompras,c.id);
    if(yaCompra){
      marcarCorreo(c.id,'importada',{compraId:yaCompra.id});
      setNoticeDlg({title:'Correo ya importado',msg:`Este correo ya se registró como compra del ${yaCompra.fecha}. Se quitó de la bandeja.`});
      return;
    }
    setCmpConfirm(null);
    setCmpItems([{uid:Date.now(),ingId:'',kg:'',precio:''}]);
    setCmpOrigenCorreo(c.id);
    setCmpFuente('email');
    // Un correo confirma un pedido, no una entrega.
    setCmpRecibida(false);
    setCmpProvId(inboxApi.matchProveedor(invProveedores,c.remitente)||'');
    if(c.fecha) setCmpFecha(c.fecha);
    // Se abre en "Pegar texto" con el correo cargado: si la lectura falla,
    // el texto queda a la vista para corregirlo y reintentar.
    setCmpMode('texto');
    setCmpPasteText(inboxApi.textoParaParseo(c));
    parseTextoCompra(inboxApi.textoParaParseo(c));
  };
  const descartarCorreo=c=>{
    if(!c) return;
    setConfirmDlg({title:'Descartar correo',msg:`¿Quitar "${c.asunto||'(sin asunto)'}" de la bandeja? No es una compra de insumos o ya se registró a mano.`,confirmLabel:'Descartar',onConfirm:()=>{
      marcarCorreo(c.id,'descartada');
      if(cmpOrigenCorreo===c.id) resetCmpForm();
    }});
  };

  const eliminarProveedor=id=>{
    // Las compras referencian al proveedor por id (proveedorId) y nunca se
    // borran — si se deja eliminar un proveedor con compras asociadas, esas
    // compras quedan con un proveedorId colgante para siempre: el historial
    // de compras y el panel de stock dejan de mostrar el nombre del
    // proveedor (caen al id crudo, o el sugerido de recompra desaparece sin
    // aviso). Más seguro bloquear el borrado que dejar la referencia rota.
    const tieneCompras=invCompras.some(c=>c.proveedorId===id);
    if(tieneCompras){
      setNoticeDlg({title:'No se puede eliminar',msg:'Este proveedor tiene compras registradas en el historial — no se puede eliminar sin perder la trazabilidad de esas compras.'});
      return;
    }
    setConfirmDlg({title:'Eliminar proveedor',msg:'¿Eliminar este proveedor? Esta acción no se puede deshacer.',danger:true,confirmLabel:'Eliminar',onConfirm:()=>saveProveedores(invProveedores.filter(p=>p.id!==id))});
  };

  const addCmpItem=()=>setCmpItems(prev=>[...prev,{uid:Date.now(),ingId:'',kg:'',precio:''}]);
  const updCmpItem=(uid,field,val)=>setCmpItems(prev=>prev.map(it=>it.uid===uid?{...it,[field]:val}:it));
  const remCmpItem=uid=>setCmpItems(prev=>prev.filter(it=>it.uid!==uid));

  // ── Captura automática de compras (foto de recibo / texto pegado) ──
  const fileToBase64=file=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result.split(',')[1]);r.onerror=rej;r.readAsDataURL(file);});
  // Redimensiona y recomprime una foto a JPEG antes de guardarla como dataURL en localStorage —
  // una foto de celular sin comprimir (2-4 MB) agota rápido la cuota de ~5 MB del navegador.
  const compressImageToDataURL=(file,maxDim=1280,quality=0.72)=>new Promise((resolve,reject)=>{
    const img=new Image();
    const url=URL.createObjectURL(file);
    img.onload=()=>{
      let w=img.naturalWidth,h=img.naturalHeight;
      if(w>maxDim||h>maxDim){const scale=maxDim/Math.max(w,h);w=Math.round(w*scale);h=Math.round(h*scale);}
      const canvas=document.createElement('canvas');
      canvas.width=w;canvas.height=h;
      canvas.getContext('2d').drawImage(img,0,0,w,h);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg',quality));
    };
    img.onerror=e=>{URL.revokeObjectURL(url);reject(e);};
    img.src=url;
  });
  // Empareja un nombre (de la IA o pegado) contra una lista con {id,<getName>} por
  // coincidencia exacta y luego por substring — solo si el substring tiene largo
  // suficiente (evita falsos positivos con fragmentos cortos tipo "el"/"sas") y solo
  // si es inequívoco (si matchean 2+ candidatos por substring, no se autocompleta).
  const matchByName=(list,getName,nombre,minSubstringLen=4)=>{
    if(!nombre) return '';
    const n=String(nombre).toLowerCase().trim();
    if(!n) return '';
    const exact=list.find(x=>getName(x).toLowerCase()===n||x.id===n);
    if(exact) return exact.id;
    if(n.length<minSubstringLen) return '';
    const subHits=list.filter(x=>{
      const gn=getName(x).toLowerCase();
      return (gn.length>=minSubstringLen&&gn.includes(n))||(n.length>=minSubstringLen&&n.includes(gn));
    });
    return subHits.length===1?subHits[0].id:'';
  };
  const matchIngId=nombre=>matchByName(INGS,g=>g.name,nombre);
  // Empareja el nombre de proveedor que devuelve la IA contra los proveedores ya
  // registrados — solo precarga si hay coincidencia inequívoca; nunca crea proveedores nuevos.
  const matchProvId=nombre=>matchByName(invProveedores,p=>p.nombre,nombre);
  const applyParsedItems=parsed=>{
    const items=Array.isArray(parsed)?parsed:(parsed&&Array.isArray(parsed.items)?parsed.items:null);
    if(!items||!items.length){setCmpParseErr('No se detectaron ítems. Probar con Manual.');setHuboParseIA(false);return;}
    const mapped=items.map((p,i)=>({uid:Date.now()+i,ingId:matchIngId(p.ingrediente||p.nombre||''),kg:p.kg||p.cantidad||'',precio:p.precio||p.precio_kg||'',textoOriginal:String(p.ingrediente||p.nombre||'').trim()}));
    setCmpItems(mapped);
    setHuboParseIA(true);
    if(parsed&&!Array.isArray(parsed)){
      // El proveedor que ya se reconoció por el remitente del correo manda
      // sobre el nombre que lea la IA.
      if(parsed.proveedor){const pid=matchProvId(parsed.proveedor);if(pid) setCmpProvId(prev=>prev||pid);}
      if(parsed.fecha&&/^\d{4}-\d{2}-\d{2}$/.test(parsed.fecha)) setCmpFecha(parsed.fecha);
    }
    setCmpMode('manual');
  };
  // Acepta tanto el formato nuevo {proveedor,fecha,items:[...]} como un array plano de
  // ítems (compatibilidad con respuestas que no incluyan proveedor/fecha).
  const extraerJSON=txt=>{
    // Solo se acepta el objeto {proveedor,fecha,items} si de verdad trae la clave
    // "items" — si no, un array plano en formato legado (p.ej. un solo ítem suelto)
    // podría matchear las llaves de su único elemento y perder el resto de la data.
    const objMatch=txt.match(/\{[\s\S]*\}/);
    if(objMatch){
      try{
        const o=JSON.parse(objMatch[0]);
        if(o&&typeof o==='object'&&Array.isArray(o.items)) return o;
      }catch(e){}
    }
    const arrMatch=txt.match(/\[[\s\S]*\]/);
    if(arrMatch) return JSON.parse(arrMatch[0]);
    return JSON.parse(objMatch?objMatch[0]:txt);
  };
  const CMP_MAX_BYTES=10*1024*1024;
  // Ejecuta el parseo de una foto/PDF ya codificado — separado de capturarFoto para
  const parseFotoPayload=async(fileBlock,esPDF)=>{
    setCmpParsing(true);setCmpParseErr('');
    try{
      if(window.SetasAI&&typeof window.SetasAI.parseInvoiceImage==='function'){
        const parsed=await window.SetasAI.parseInvoiceImage({
          base64Data:fileBlock.source.data,
          mimeType:fileBlock.source.media_type,
          knownIngredients:INGS
        });
        applyParsedItems(parsed);
        setCmpParsing(false);
        return;
      }
      if(window.claude&&typeof window.claude.complete==='function'){
        const listaIngs=INGS.map(g=>g.name).join(', ');
        const resp=await window.claude.complete({messages:[{role:'user',content:[
          fileBlock,
          {type:'text',text:`Esta es ${esPDF?'un PDF':'una foto'} de una factura/recibo de compra de insumos para cultivo de hongos. Puede tener varias páginas o incluir varias facturas: extrae los ítems de todas ellas. Devuelve JSON puro (sin texto ni markdown) con esta forma: {"proveedor":"nombre del proveedor/vendedor tal cual aparece, o null si no aparece","fecha":"YYYY-MM-DD de la compra/factura, o null si no aparece","items":[{"ingrediente":"nombre tal cual","kg":numero,"precio":numero_precio_por_kg_COP}]}. Si el recibo trae precio total por línea en vez de precio por kg, calcula precio/kg dividiendo entre los kg. Ignora subtotales, impuestos y totales generales — solo ítems comprados. Ingredientes conocidos del inventario (usa el más parecido si aplica): ${listaIngs}.`}
        ]}]});
        try{
          applyParsedItems(extraerJSON(resp));
        }catch(parseErr){
          setCmpParseErr(`No se pudo interpretar la respuesta para ${esPDF?'el PDF':'la foto'}. Revisar que sea legible o usar Manual.`);
        }
        setCmpParsing(false);
        return;
      }
      throw new Error('Servicio de IA no disponible');
    }catch(err){setCmpParseErr(`No se pudo leer ${esPDF?'el PDF':'la foto'}. Intentar de nuevo o usar Manual.`);}
    setCmpParsing(false);
  };
  const capturarFoto=async e=>{
    const file=e.target.files&&e.target.files[0]; if(!file) return;
    const esPDF=file.type==='application/pdf'||/\.pdf$/i.test(file.name||'');
    if(file.size>CMP_MAX_BYTES){
      setCmpParseErr(`El archivo pesa ${(file.size/1024/1024).toFixed(1)} MB — el máximo es 10 MB. Comprimir ${esPDF?'el PDF':'la foto'} o usar Manual.`);
      e.target.value=''; return;
    }
    const hasAI=(window.SetasAI&&typeof window.SetasAI.parseInvoiceImage==='function')||(window.claude&&typeof window.claude.complete==='function');
    if(!hasAI){
      setCmpParseErr('La lectura automática no está disponible en este entorno. Usar Manual para cargar los ítems.');
      e.target.value=''; return;
    }
    setCmpParseErr('');setHuboParseIA(false);setCmpParsing(true);setCmpFuente('ocr');
    try{
      const b64=await fileToBase64(file);
      const fileBlock=esPDF
        ?{type:'document',source:{type:'base64',media_type:'application/pdf',data:b64}}
        :{type:'image',source:{type:'base64',media_type:file.type||'image/jpeg',data:b64}};
      setCmpLastFoto({fileBlock,esPDF,name:file.name});
      await parseFotoPayload(fileBlock,esPDF);
    }catch(err){setCmpParsing(false);setCmpParseErr(`No se pudo leer ${esPDF?'el PDF':'la foto'}. Intentar de nuevo o usar Manual.`);}
    e.target.value='';
  };
  const reintentarFoto=()=>{
    if(!cmpLastFoto||cmpParsing) return;
    setHuboParseIA(false);setCmpFuente('ocr');
    parseFotoPayload(cmpLastFoto.fileBlock,cmpLastFoto.esPDF);
  };
  const parsearTexto=()=>parseTextoCompra(cmpPasteText);
  const parseTextoCompra=async texto=>{
    if(!String(texto||'').trim()) return;
    const token=++cmpParseTokenRef.current;
    const vigente=()=>token===cmpParseTokenRef.current;
    setCmpParsing(true);setCmpParseErr('');setHuboParseIA(false);setCmpFuente('email');
    try{
      if(window.SetasAI&&typeof window.SetasAI.parseInvoiceText==='function'){
        const parsed=await window.SetasAI.parseInvoiceText({
          text:texto,
          knownIngredients:INGS
        });
        if(!vigente()) return;
        applyParsedItems(parsed);
        setCmpParsing(false);
        return;
      }
      if(window.claude&&typeof window.claude.complete==='function'){
        const listaIngs=INGS.map(g=>g.name).join(', ');
        const resp=await window.claude.complete({messages:[{role:'user',content:`Este es un mensaje (email o WhatsApp) de un proveedor confirmando una compra de insumos para cultivo de hongos:\n\n"""${texto}"""\n\nDevuelve JSON puro (sin texto ni markdown) con esta forma: {"proveedor":"nombre del proveedor tal cual aparece, o null si no aparece","fecha":"YYYY-MM-DD de la compra, o null si no aparece","items":[{"ingrediente":"nombre","kg":numero,"precio":numero_precio_por_kg_COP}]}. Ingredientes conocidos: ${listaIngs}.`}]});
        if(!vigente()) return;
        applyParsedItems(extraerJSON(resp));
        setCmpParsing(false);
        return;
      }
      throw new Error('Servicio de IA no disponible');
    }catch(err){if(vigente()) setCmpParseErr('No se pudo interpretar el texto. Intentar de nuevo o usar Manual.');}
    if(vigente()) setCmpParsing(false);
  };

  const resetCmpForm=()=>{
    setCmpItems([{uid:Date.now(),ingId:'',kg:'',precio:''}]);
    setCmpMode('manual');setCmpPasteText('');setCmpFuente('manual');setHuboParseIA(false);setCmpLastFoto(null);
    setCmpRecibida(true);setCmpOrigenCorreo(null);setCmpParseErr('');
    cmpParseTokenRef.current++;setCmpParsing(false);
  };

  const registrarCompra=()=>{
    const valid=cmpItems.filter(it=>it.ingId&&parseFloat(it.kg)>0);
    if(!cmpProvId||valid.length===0){setNoticeDlg({msg:'Seleccionar proveedor y agregar al menos un ítem.'});return;}
    // Otro equipo pudo registrar este mismo correo mientras se revisaba aquí.
    if(cmpOrigenCorreo&&inboxApi){
      const ya=inboxApi.compraFromCorreo(invCompras,cmpOrigenCorreo);
      if(ya){
        marcarCorreo(cmpOrigenCorreo,'importada',{compraId:ya.id});
        setNoticeDlg({title:'Correo ya importado',msg:`Este correo ya se registró como compra del ${ya.fecha} (quizá desde otro equipo). No se registró de nuevo.`});
        resetCmpForm();
        return;
      }
    }
    // Las líneas sin ingrediente o sin kilos no entran a Bodega. Antes
    // desaparecían en silencio; ahora se dicen antes de confirmar.
    const caidas=inboxApi?inboxApi.droppedLines(cmpItems):[];
    if(caidas.length){
      const detalle=caidas.map(c=>{
        const it=cmpItems.find(x=>x.uid===c.uid);
        const g=it&&INGS.find(x=>x.id===it.ingId);
        return `• ${c.texto||g?.name||'Línea sin nombre'} — ${c.motivo}`;
      }).join('\n');
      setConfirmDlg({title:'Hay líneas que no se registrarán',msg:`${caidas.length} línea${caidas.length===1?'':'s'} no ${caidas.length===1?'entra':'entran'} a Bodega:\n\n${detalle}\n\nSe registra${valid.length===1?'':'n'} sólo ${valid.length} ítem${valid.length===1?'':'s'}. Para incluirlas, elegir el ingrediente o poner los kilos.`,confirmLabel:'Registrar sin ellas',onConfirm:()=>registrarCompraValida(valid)});
      return;
    }
    registrarCompraValida(valid);
  };
  const registrarCompraValida=valid=>{
    const cId='compra_'+Date.now();
    const prov=invProveedores.find(p=>p.id===cmpProvId);
    // Compra que viene de un correo: queda enlazada (origenCorreoId) para que
    // ningún equipo la vuelva a importar, y el proveedor aprende el remitente
    // si todavía no lo tenía.
    // Se llama sólo después de guardar la compra.
    const correo=cmpOrigenCorreo?invCorreos.find(c=>c.id===cmpOrigenCorreo):null;
    const enlazarCorreo=()=>{
      if(!correo) return;
      marcarCorreo(correo.id,'importada',{compraId:cId});
      const clave=correo.remitenteClave||(inboxApi?inboxApi.senderKey(correo.remitente):'');
      if(prov&&clave&&!prov.remitenteCorreo&&!invProveedores.some(p=>p.remitenteCorreo===clave)){
        saveProveedores(invProveedores.map(p=>p.id===prov.id?{...p,remitenteCorreo:clave}:p));
      }
    };
    // Siempre se construye como pendiente primero: es la única forma que
    // conoce nuevaCompra. "Ya la recibí" sólo decide si se le pasa de
    // inmediato por receiveCompra() — así queda UN solo constructor de lote.
    const compraPendiente={id:cId,fecha:cmpFecha,proveedorId:cmpProvId,
      items:valid.map(it=>({ingredienteId:it.ingId,kg:parseFloat(it.kg),precio:parseFloat(it.precio)||0})),
      fuenteCaptura:cmpFuente,revisadoManualmente:true,
      ...(correo?{origenCorreoId:correo.id}:{}),
      estado:'pendiente',fechaEsperada:cmpFecha};

    if(!cmpRecibida){
      // Por recibir: sólo saveCompras. Ni lotes ni movimientos — el stock
      // físico no se toca hasta que alguien confirme que los kilos llegaron.
      saveCompras([...invCompras,compraPendiente]);
      enlazarCorreo();
      const resumen=valid.map(it=>{
        const g=INGS.find(x=>x.id===it.ingId);
        return{nombre:g?g.name:it.ingId,kgComprado:parseFloat(it.kg)};
      });
      setCmpConfirm({proveedor:prov?prov.nombre:'',fecha:cmpFecha,total:valid.reduce((s,it)=>s+(parseFloat(it.kg)||0)*(parseFloat(it.precio)||0),0),items:resumen,pendiente:true});
      resetCmpForm();
      return;
    }

    if(!window.SetasPurchases){
      setNoticeDlg({title:'No se pudo registrar',msg:'Falta el módulo de compras (purchases.js), así que no se puede recibir nada de forma confiable. No se registró la compra — recarga la página o avisa al equipo técnico.'});
      return;
    }
    let rec;
    try{
      rec=window.SetasPurchases.receiveCompra(compraPendiente,{at:cmpFecha});
    }catch(err){
      setNoticeDlg({title:'No se pudo registrar',msg:`No se pudo recibir la compra: ${err.message}`});
      return;
    }
    saveCompras([...invCompras,rec.compra]);
    saveLotes([...invLotes,...rec.lots]);
    saveMovimientos([...invMovimientos,...rec.movements]);
    enlazarCorreo();
    const resumen=valid.map(it=>{
      const g=INGS.find(x=>x.id===it.ingId);
      const stockPrevio=invLotes.filter(l=>l.activo&&l.ingredienteId===it.ingId).reduce((s,l)=>s+l.cantidadKgDisponible,0);
      return{nombre:g?g.name:it.ingId,kgComprado:parseFloat(it.kg),stockNuevo:stockPrevio+parseFloat(it.kg)};
    });
    setCmpConfirm({proveedor:prov?prov.nombre:'',fecha:cmpFecha,total:valid.reduce((s,it)=>s+(parseFloat(it.kg)||0)*(parseFloat(it.precio)||0),0),items:resumen,pendiente:false});
    resetCmpForm();
  };

  // Recibir una compra "por recibir": nace el lote y el movimiento, con
  // fecha de HOY (no la de la compra) porque el FIFO ordena por cuándo
  // llegaron los kilos a bodega, no por cuándo se encargaron.
  const recibirCompra=(compraId)=>{
    const compra=invCompras.find(c=>c.id===compraId);
    if(!compra) return;
    const prov=invProveedores.find(p=>p.id===compra.proveedorId);
    const kgTotal=(compra.items||[]).reduce((s,it)=>s+(Number(it.kg??it.cantidadKg)||0),0);
    setConfirmDlg({
      title:'Registrar recepción',
      msg:`¿Confirmar que llegaron ${kgTotal.toFixed(1)} kg de ${prov?prov.nombre:'proveedor sin nombre'}? Esto sí mueve el físico de bodega.`,
      confirmLabel:'Confirmar recepción',
      onConfirm:()=>{
        if(!window.SetasPurchases){
          setNoticeDlg({title:'No se pudo recibir',msg:'Falta el módulo de compras (purchases.js). No se registró nada — recarga la página o avisa al equipo técnico.'});
          return;
        }
        // Fecha en Bogotá: toISOString() da la de UTC, que después de las 7 pm ya es mañana.
        const hoy=hoyBogota();
        let rec;
        try{
          rec=window.SetasPurchases.receiveCompra(compra,{at:hoy});
        }catch(err){
          setNoticeDlg({title:'No se pudo recibir',msg:`No se pudo recibir la compra: ${err.message}`});
          return;
        }
        saveCompras(invCompras.map(c=>c.id===compraId?rec.compra:c));
        saveLotes([...invLotes,...rec.lots]);
        saveMovimientos([...invMovimientos,...rec.movements]);
        const resumen=(compra.items||[]).map(it=>{
          const g=INGS.find(x=>x.id===it.ingredienteId);
          const kg=Number(it.kg??it.cantidadKg)||0;
          const stockPrevio=invLotes.filter(l=>l.activo&&l.ingredienteId===it.ingredienteId).reduce((s,l)=>s+l.cantidadKgDisponible,0);
          return `${g?g.name:it.ingredienteId}: ${(stockPrevio+kg).toFixed(1)} kg`;
        }).join(' · ');
        setNoticeDlg({title:'Recepción registrada',msg:`Se recibieron ${kgTotal.toFixed(1)} kg de ${prov?prov.nombre:'proveedor'}. Stock nuevo — ${resumen}.`});
      },
    });
  };

  const autoBalance=(mode=balanceMode)=>{
    const result=SetasMassBalanceApi.balanceRecipe(recipe,{lockedIds,mode});
    if(!result.ok){setNoticeDlg({title:'No se pudo balancear',msg:result.message});return;}
    if(JSON.stringify(result.recipe)===JSON.stringify(recipe)) return;
    commitDraftEdit(result.recipe);
  };
  const formCriticals=(opt?.items||[]).filter(item=>item.priority==='critical');
  const formNextState=!hasPickedSpecies?'species':!balanced?'balance':formCriticals.length?'review':'produce';
  const formNextLabel=formNextState==='species'?'Elegir especie':formNextState==='balance'?'Balancear 100%':formNextState==='review'?'Corregir receta':'Preparar lote';
  const runFormNextAction=()=>{
    if(formNextState==='species'){
      if(builderSubTab==='generador'){setWorkbenchMode('optimizador');setShowOptimizer(true);}
      focusFormTop();
      requestAnimationFrame(()=>(document.getElementById('form-species-context-select'))?.focus());
      return;
    }
    if(formNextState==='balance'){
      autoBalance(balanceMode);
      return;
    }
    if(formNextState==='review'){
      const panel=document.getElementById('bl-perito');
      panel?.scrollIntoView({behavior:'smooth',block:'start'});
      const target=panel?.querySelector('.perito-item button')||panel;
      if(target){if(!target.hasAttribute('tabindex')&&target===panel)target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}
      return;
    }
    goTab('produccion');
  };
  const exportR=()=>{
    if(!recipe.length) return;
    const t=calcTreatment(an, sKey, effectiveSPP);const batch=preparedBatch;
    let txt=`SETAS DE LA PEÑA — FICHA DE RECETA\nValle de Tenjo · ${new Date().toLocaleDateString('es-CO')}\n${'─'.repeat(44)}\nESPECIE: ${sp.name} (${sp.scientific})\n\nINGREDIENTES:\n`;
    recipe.forEach(r=>{const g=INGS.find(i=>i.id===r.id);if(g) txt+=`  ${g.name.padEnd(32)}${r.p}%\n`;});
    if(an) txt+=`\nANÁLISIS:\n  C:N ${an.cn.toFixed(1)}:1  ·  N ${an.avgN.toFixed(2)}%  ·  EB ${an.eb.toFixed(0)}%  ·  $${Math.round(an.cost)}/kg\n`;
    if(t) txt+=`\nTRATAMIENTO: ${t.name}\n  ${t.temp}  ·  ${t.time}  ·  Spawn ${t.spawn}%\n  ${t.prep}\n`;
    if(batch){txt+=`\nBATCH (${numBags}×${kgBag} kg):\n`;batch.items.forEach(i=>{txt+=`  ${i.name.padEnd(32)}${i.unit.padStart(9)}  $${Math.round(i.cost).toLocaleString()}\n`;});txt+=`  Spawn ${batch.spawn.toFixed(2)} kg · Agua ${batch.agua.toFixed(3)} L · ${preparation.revision}  ·  TOTAL $${Math.round(batch.cost).toLocaleString()} COP\n`;}
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/plain;charset=utf-8'}));a.download=`receta_${sp.name.replace(/\s+/g,'_')}.txt`;a.click();
  };

  const CVal=({av,bv,hb=true})=>{
    const an2=parseFloat(av)||0,bn2=parseFloat(bv)||0;
    const ac=an2===bn2?'':(hb?(an2>bn2?'better':'worse'):(an2<bn2?'better':'worse'));
    const bc=an2===bn2?'':(hb?(bn2>an2?'better':'worse'):(bn2<an2?'better':'worse'));
    return <><span className={`cval ${ac}`}>{av}</span><span className={`cval ${bc}`}>{bv}</span></>;
  };
  const BodegaSection=()=>(

          <div>
            <div className="panel">
              {SetasInventoryConsumptionApi.failuresForBanner(invOps).length>0&&(
                <div role="alert" className="inv-section" style={{borderColor:'var(--status-error)'}}>
                  <strong>Consumos de bodega sin guardar en el servidor</strong>
                  <ul>{SetasInventoryConsumptionApi.failuresForBanner(invOps).map(o=>(<li key={o.opId}>{o.codigo||o.loteId} · {o.attempts} intentos · {o.lastError}</li>))}</ul>
                  <button className="btn" style={{minHeight:44}} onClick={()=>{saveInvOps(readInvOps().map(o=>o.status==='failed'?{...o,nextAttemptAt:0}:o));runInventorySync();}}>Reintentar ahora</button>
                </div>
              )}
              {/* STATS ROW — editorial */}
              <div className="inv-stat-row">
                <div className="inv-stat">
                  <div className="inv-stat-val">{[...new Set(invLotes.filter(l=>l.activo&&l.cantidadKgDisponible>0&&INGS.some(i=>i.id===l.ingredienteId)).map(l=>l.ingredienteId))].length}</div>
                  <div className="inv-stat-lbl">En stock</div>
                </div>
                <div className="inv-stat">
                  <div className="inv-stat-val">{invLotes.filter(l=>l.activo&&INGS.some(i=>i.id===l.ingredienteId)).reduce((s,l)=>s+l.cantidadKgDisponible,0).toFixed(1)}</div>
                  <div className="inv-stat-lbl">kg disp.</div>
                </div>
                <div className="inv-stat">
                  <div className="inv-stat-val">{invCompras.length}</div>
                  <div className="inv-stat-lbl">Compras</div>
                </div>
                <div className="inv-stat">
                  <div className="inv-stat-val">{invProveedores.length}</div>
                  <div className="inv-stat-lbl">Proveedores</div>
                </div>
              </div>

              {/* SUB-TABS */}
              <div className="inv-subtab-bar">
                {(()=>{
                  const nCorreos=inboxApi?inboxApi.inboxPending(invCorreos,invCompras).length:0;
                  return [['stock','Stock'],['compra',nCorreos?`Compra · ${nCorreos}`:'Compra'],['historial','Historial'],['proveedores','Proveedores']].map(([k,l])=>(
                    <button key={k} className={`inv-subtab${invTab===k?' on':''}`} onClick={()=>setInvTab(k)} aria-label={k==='compra'&&nCorreos?`Compra, ${nCorreos} correo${nCorreos===1?'':'s'} por revisar`:undefined}>{l}</button>
                  ));
                })()}
              </div>
              {/* ── STOCK ACTUAL ─────────────────────────────────────────── */}
              {invTab==='stock'&&(
                <div>
                  {(()=>{
                    // Dos equipos descontaron los mismos kilos sin verse
                    // (ADR-0009): el libro no inventa stock, lo deja a cero y
                    // pide un recuento físico.
                    const sobregirados=invLotes.filter(l=>(Number(l.sobregiroKg)||0)>0);
                    if(!sobregirados.length) return null;
                    return <div role="alert" data-testid="inventory-overdraw" className="stock-critical-card" style={{marginBottom:16}}>
                      <div style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',fontWeight:700,textTransform:'uppercase',color:'color-mix(in oklab, var(--coral-700) 70%, black)',marginBottom:6}}>
                        <AppIcon name="alert" size={13} color="var(--status-warn-marker)" style={{marginRight:6}} /> Recuento necesario ({sobregirados.length})
                      </div>
                      <div style={{fontFamily:'var(--font-sans)',fontSize:'var(--text-xs)',color:'var(--ink-1)',marginBottom:6}}>
                        Se registró más consumo que existencia: dos equipos descontaron los mismos kilos. Contar el lote y corregir su stock.
                      </div>
                      <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
                        {sobregirados.map(l=>{
                          const g=INGS.find(x=>x.id===l.ingredienteId);
                          return <span key={l.id} style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',padding:'2px 6px',background:'var(--paper-0)',border:'1px solid var(--coral-300)',borderRadius:2,color:'color-mix(in oklab, var(--coral-700) 70%, black)'}}>
                            {(g?g.name:l.ingredienteId)} · lote {l.fechaIngreso||l.id}: {Number(l.sobregiroKg).toFixed(1)} kg de más
                          </span>;
                        })}
                      </div>
                    </div>;
                  })()}
                  {(()=>{
                    const ledgerApi=window.SetasInventoryLedger;
                    const incomingCompras=window.SetasPurchases?window.SetasPurchases.incomingFromCompras(invCompras):[];
                    const availabilityFor=(ingId)=>ledgerApi.availability(ingId,{lots:invLotes,ledger:invReservas,incoming:incomingCompras,nowMs:Date.now()});
                    const criticalStockItems = stockAlerts;

                    // Las bolsas viven en invLotes con el mismo modelo FIFO, pero se
                    // cuentan en unidades, no kg — se excluyen de esta tabla (kg) y se
                    // gestionan en el selector "Tipo de contenedor" de la pestaña Producción.
                    const ingIds=[...new Set(invLotes.filter(l=>l.activo&&INGS.some(i=>i.id===l.ingredienteId)).map(l=>l.ingredienteId))];
                    if(!ingIds.length) return(
                      <div>
                        {criticalStockItems.length > 0 && (
                          <div className="stock-critical-card" style={{ marginBottom: 16 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase', color: 'color-mix(in oklab, var(--coral-700) 70%, black)' }}>
                                <AppIcon name="alert" size={13} color="var(--status-warn-marker)" style={{marginRight:6}} /> Alerta de Stock Crítico ({criticalStockItems.length})
                              </span>
                              <button type="button" onClick={()=>setInvTab('compra')} style={{ background: 'none', border: 'none', color: 'color-mix(in oklab, var(--coral-700) 70%, black)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer', padding: 0 }}>
                                Registrar Compra +
                              </button>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                              {(stockAlertsExpanded ? criticalStockItems : criticalStockItems.slice(0,4)).map(({ ing, stockKg, threshold, entranteKg }) => (
                                <span key={ing.id} style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', padding: '2px 6px', background: 'var(--paper-0)', border: '1px solid var(--coral-300)', borderRadius: 2, color: 'color-mix(in oklab, var(--coral-700) 70%, black)' }}>
                                  {ing.name}: {stockKg.toFixed(1)} kg (&lt; {threshold} kg){entranteKg>0?` (+${entranteKg.toFixed(1)} kg en camino)`:''}
                                </span>
                              ))}
                            </div>
                            {criticalStockItems.length > 4 && <button type="button" className="stock-alert-toggle" aria-expanded={stockAlertsExpanded} onClick={()=>setStockAlertsExpanded(v=>!v)}>{stockAlertsExpanded?'Ocultar alertas':'Ver las '+(criticalStockItems.length-4)+' alertas restantes'}</button>}
                          </div>
                        )}
                        <div className="os-empty">
                          Sin inventario.
                          <div><button className="inv-btn inv-btn-pri" style={{marginTop:12}} onClick={()=>setInvTab('compra')}>Registrar primera compra →</button></div>
                        </div>
                      </div>
                    );
                    const rows=ingIds.map(id=>{
                      const g=INGS.find(i=>i.id===id);
                      const stock=stockActual(id,invLotes);
                      const av=availabilityFor(id);
                      const disponible=av?av.disponible:stock;
                      const reservado=av?av.reservado:0;
                      const sobrereservado=av?.sobrereservado||0;
                      const entrante=av?.entrante||0;
                      const pp=precioPonderado(id,invLotes);
                      const alertaMin=alertaConfig[id]??2;
                      const alertaAm=alertaMin*2.5;
                      // El estado (punto, badge) se decide contra DISPONIBLE, no contra el
                      // físico: es el único número con el que se puede comprometer bodega.
                      const dotColor=disponible<alertaMin?'var(--coral-500)':disponible<alertaAm?'var(--ochre-500)':'var(--accent-olive)';
                      const provId=provOverride[id]||(invProveedores.find(p=>p.id===invCompras.find(c=>c.id===invLotes.filter(l=>l.activo&&l.ingredienteId===id).sort((a,b)=>new Date(b.fechaIngreso)-new Date(a.fechaIngreso))[0]?.compraId)?.proveedorId)?.id)||'';
                      const prov=invProveedores.find(p=>p.id===provId);
                      return{id,name:g?.name||id,stock,disponible,reservado,sobrereservado,entrante,pp,prov,dotColor,alertaMin,provId};
                    }).sort((a,b)=>b.disponible-a.disponible);
                    const INP={fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",border:'1px solid var(--coral-500)',borderRadius:'var(--r-xs)',padding:'4px 6px',background:'var(--paper-50)',color:'var(--ink-900)',outline:'none',width:'100%',boxSizing:'border-box'};
                    return(
                      <div>
                        {criticalStockItems.length > 0 && (
                          <div className="stock-critical-card" style={{ marginBottom: 16 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase', color: 'color-mix(in oklab, var(--coral-700) 70%, black)' }}>
                                <AppIcon name="alert" size={13} color="var(--status-warn-marker)" style={{marginRight:6}} /> Alerta de Stock Crítico ({criticalStockItems.length})
                              </span>
                              <button type="button" onClick={()=>setInvTab('compra')} style={{ background: 'none', border: 'none', color: 'color-mix(in oklab, var(--coral-700) 70%, black)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer', padding: 0 }}>
                                Registrar Compra +
                              </button>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                              {(stockAlertsExpanded ? criticalStockItems : criticalStockItems.slice(0,4)).map(({ ing, stockKg, threshold, entranteKg }) => (
                                <span key={ing.id} style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', padding: '2px 6px', background: 'var(--paper-0)', border: '1px solid var(--coral-300)', borderRadius: 2, color: 'color-mix(in oklab, var(--coral-700) 70%, black)' }}>
                                  {ing.name}: {stockKg.toFixed(1)} kg (&lt; {threshold} kg){entranteKg>0?` (+${entranteKg.toFixed(1)} kg en camino)`:''}
                                </span>
                              ))}
                            </div>
                            {criticalStockItems.length > 4 && <button type="button" className="stock-alert-toggle" aria-expanded={stockAlertsExpanded} onClick={()=>setStockAlertsExpanded(v=>!v)}>{stockAlertsExpanded?'Ocultar alertas':'Ver las '+(criticalStockItems.length-4)+' alertas restantes'}</button>}
                          </div>
                        )}
                        <div className="inv-section">
                          <table className="inv-table inventory-stock-table sdp-table">
                            <thead>
                              <tr>
                                <th>Ingrediente</th>
                                {/* Las tres columnas del libro de reservas. Estuvieron
                                    ocultas mientras confirmar un lanzamiento descontaba
                                    en el mismo clic: una reserva nacía y se consumía a la
                                    vez, así que "Reservado" no podía valer otra cosa que
                                    cero, y un cero permanente engaña más que no mostrar
                                    nada. Ahora planificar reserva y preparar la mezcla
                                    descuenta, así que el intervalo existe y las tres
                                    cifras dicen cosas distintas: qué hay, qué está
                                    comprometido con otro lote y con qué se puede contar. */}
                                <th>Físico (kg)</th>
                                <th>Reservado (kg)</th>
                                <th>Disponible (kg)</th>
                                <th>Entrante (kg)</th>
                                <th>Precio / kg</th>
                                <th>Proveedor</th>
                                <th>Alerta mín. (kg)</th>
                                <th>Estado</th>
                                <th style={{width:80}}><span className="sr-only">Acciones</span></th>
                              </tr>
                            </thead>
                            <tbody>
                              {rows.map(r=>{
                                const isEditing=editingRowId===r.id;
                                return(
                                  <tr key={r.id} style={{background:isEditing?'var(--paper-200)':''}}>
                                    {/* INGREDIENTE */}
                                    <td data-label="Ingrediente" style={{fontFamily:"var(--font-body)",fontSize:"var(--text-base)",minWidth:160}}>
                                      {isEditing?(
                                        <select name={`stockIngredient-${r.id}`} aria-label={`Ingrediente de la fila ${r.name}`} value={editingRowData.ingredienteNuevoId||r.id} onChange={e=>setEditingRowData(p=>({...p,ingredienteNuevoId:e.target.value}))} style={{...INP,fontSize:"var(--text-sm)"}}>
                                          {INGS.sort((a,b)=>a.name.localeCompare(b.name,'es')).map(i=><option key={i.id} value={i.id}>{i.name}</option>)}
                                        </select>
                                      ):(
                                        <><span className="stock-dot" style={{background:r.dotColor}}/>{r.name}</>
                                      )}
                                    </td>
                                    {/* FÍSICO — lo que hay en bodega, editable */}
                                    <td data-label="Físico" style={{fontFamily:"var(--font-num)",fontSize:"var(--text-md)",fontWeight:600,minWidth:90}}>
                                      {isEditing?(
                                        <input name={`stockKg-${r.id}`} aria-label={`Stock de ${r.name} en kg`} type="number" min="0" step="0.5"
                                          value={editingRowData.stock}
                                          onChange={e=>setEditingRowData(p=>({...p,stock:e.target.value}))}
                                          onKeyDown={e=>{if(e.key==='Enter') saveRowEdit(r.id);if(e.key==='Escape') setEditingRowId(null);}}
                                          style={{...INP,width:80,fontWeight:600}}
                                        />
                                      ):(
                                        <span>{r.stock.toFixed(1)} kg</span>
                                      )}
                                    </td>
                                    <td data-label="Reservado" style={{fontFamily:"var(--font-num)",fontSize:"var(--text-md)",minWidth:90,color:r.reservado>0?'var(--coral-700)':'var(--ink-500)'}}>
                                      {r.reservado>0?`${r.reservado.toFixed(1)} kg`:'—'}
                                    </td>
                                    <td data-label="Disponible" style={{fontFamily:"var(--font-num)",fontSize:"var(--text-md)",fontWeight:600,minWidth:90}}>
                                      {r.disponible.toFixed(1)} kg
                                      {r.sobrereservado>0&&(
                                        <span title={`Hay ${r.sobrereservado.toFixed(1)} kg comprometidos por encima de lo que existe físicamente`} style={{display:'block',fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--coral-700)'}}>
                                          sobrecomprometido {r.sobrereservado.toFixed(1)} kg
                                        </span>
                                      )}
                                    </td>
                                    {/* ENTRANTE — pedidos "por recibir" que aún no son físico */}
                                    <td data-label="Entrante" style={{fontFamily:"var(--font-num)",fontSize:"var(--text-md)",minWidth:90,color:r.entrante>0?'var(--ochre-700)':'var(--ink-500)'}}>
                                      {r.entrante>0?`${r.entrante.toFixed(1)} kg`:'—'}
                                    </td>
                                    {/* PRECIO */}
                                    <td data-label="Precio / kg" style={{color:'var(--ink-500)',minWidth:100}}>
                                      {isEditing?(
                                        <input name={`stockPrice-${r.id}`} aria-label={`Precio de ${r.name} por kg`} type="number" min="0" step="100"
                                          value={editingRowData.precio}
                                          onChange={e=>setEditingRowData(p=>({...p,precio:e.target.value}))}
                                          style={INP}
                                          placeholder="$/kg"
                                        />
                                      ):(
                                        // pp===0: ningún lote con existencias tiene precio registrado;
                                        // no es un insumo gratis.
                                        <span style={r.pp===0?{color:'var(--status-attention-text)'}:undefined}>{r.pp>0?`$${Math.round(r.pp).toLocaleString('es-CO')}/kg`:r.pp===0?'Sin precio':'—'}</span>
                                      )}
                                    </td>
                                    {/* PROVEEDOR */}
                                    <td data-label="Proveedor" style={{color:'var(--ink-500)',fontFamily:"var(--font-body)",fontSize:"var(--text-sm)",minWidth:130}}>
                                      {isEditing?(
                                        <select name={`stockProvider-${r.id}`} aria-label={`Proveedor de ${r.name}`} value={editingRowData.proveedorId} onChange={e=>setEditingRowData(p=>({...p,proveedorId:e.target.value}))} style={{...INP,fontSize:"var(--text-sm)"}}>
                                          <option value="">Sin especificar</option>
                                          {invProveedores.map(p=><option key={p.id} value={p.id}>{p.nombre}</option>)}
                                        </select>
                                      ):(
                                        r.prov?.nombre||'—'
                                      )}
                                    </td>
                                    {/* ALERTA MÍN */}
                                    <td data-label="Alerta mínima" style={{minWidth:90}}>
                                      {isEditing?(
                                        <input name={`stockAlert-${r.id}`} aria-label={`Alerta mínima de ${r.name} en kg`} type="number" min="0" step="0.5"
                                          value={editingRowData.alertaMin}
                                          onChange={e=>setEditingRowData(p=>({...p,alertaMin:e.target.value}))}
                                          style={INP}
                                          placeholder="kg"
                                        />
                                      ):(
                                        <span style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--ink-500)'}}>{r.alertaMin} kg</span>
                                      )}
                                    </td>
                                    {/* ESTADO — contra DISPONIBLE, no contra el físico: es el número con
                                        el que se decide si hace falta comprar. */}
                                    <td data-label="Estado">
                                      {r.disponible<r.alertaMin
                                        ?<span className="sdp-badge sdp-badge--error" style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",fontWeight:700}}>Crítico</span>
                                        :r.disponible<r.alertaMin*2.5
                                          ?<span className="sdp-badge sdp-badge--warn" style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)"}}>Bajo</span>
                                          :<span className="sdp-badge sdp-badge--ok" style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)"}}>OK</span>}
                                    </td>
                                    {/* ACCIONES */}
                                    <td data-label="Acciones">
                                      {isEditing?(
                                        <div style={{display:'flex',gap:4}}>
                                          <button className="inv-btn inv-btn-pri inv-btn-sm" onClick={()=>saveRowEdit(r.id)} title="Guardar" aria-label={`Guardar cambios de ${r.name}`}><AppIcon name="check" size={12} /></button>
                                          <button className="inv-btn inv-btn-sec inv-btn-sm" onClick={()=>setEditingRowId(null)} title="Cancelar" aria-label={`Cancelar edición de ${r.name}`}><AppIcon name="close" size={12} /></button>
                                        </div>
                                      ):(
                                        <div style={{display:'flex',gap:4}}>
                                          <button className="inv-btn inv-btn-sec inv-btn-sm" title="Editar fila completa"
                                            onClick={()=>{setEditingRowId(r.id);setEditingRowData({stock:r.stock.toFixed(1),precio:r.pp!=null?Math.round(r.pp):'',proveedorId:r.provId||'',alertaMin:r.alertaMin,ingredienteNuevoId:r.id});}}>
                                            <AppIcon name="edit" size={12} style={{marginRight:4}} /> Editar
                                          </button>
                                          <button className="inv-btn inv-btn-sm" title="Eliminar stock de este ingrediente" aria-label={`Eliminar ${r.name} del stock`}
                                            style={{background:'var(--coral-500)',color:'var(--paper-0)',border:'none'}}
                                            onClick={()=>eliminarIngrediente(r.id,r.name)}>
                                            ×
                                          </button>
                                        </div>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  })()}
                  <div style={{marginTop:10,display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
                    <button className="inv-btn inv-btn-sec inv-btn-sm" onClick={()=>setShowAddStockForm(v=>!v)}>＋ Agregar ingrediente al stock</button>
                    {showAddStockForm&&(
                      <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap',padding:'10px 12px',background:'var(--paper-100)',border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)',width:'100%',boxSizing:'border-box'}}>
                        <select name="newStockIngredient" aria-label="Ingrediente que se agregará al stock" className="inv-input" style={{flex:2,minWidth:180}} value={addStockId} onChange={e=>setAddStockId(e.target.value)}>
                          <option value="">Seleccionar ingrediente…</option>
                          {INGS.map(i=>(<option key={i.id} value={i.id}>{i.name}</option>))}
                        </select>
                        <input name="newStockKg" aria-label="Cantidad que se agregará al stock, en kg" type="number" className="inv-input" style={{width:100,flex:'none'}} placeholder="kg" min="0" step="0.5" value={addStockKg} onChange={e=>setAddStockKg(e.target.value)}/>
                        <button className="inv-btn inv-btn-pri inv-btn-sm" onClick={()=>{
                          if(!addStockId) return;
                          const kg=parseFloat(addStockKg)||0;
                          if(kg<=0) return;
                          saveStockEdit(addStockId, kg);
                          setAddStockId(''); setAddStockKg(''); setShowAddStockForm(false);
                        }}>Guardar</button>
                        <button className="inv-btn inv-btn-sec inv-btn-sm" onClick={()=>{setShowAddStockForm(false);setAddStockId('');setAddStockKg('');}}>Cancelar</button>
                      </div>
                    )}
                    <span style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",color:'var(--ink-500)'}}>
                      ≥5 kg · 2–5 kg · &lt;2 kg — Clic en el número de kg para editar directamente. Enter para guardar, Esc para cancelar.
                    </span>
                  </div>
                </div>
              )}

              {/* ── REGISTRAR COMPRA ──────────────────────────────────────── */}
              {invTab==='compra'&&(
                <div style={{maxWidth:560}}>
                  {cmpConfirm?(
                    <div>
                      <div data-testid="purchase-confirm-banner" style={{padding:'14px 16px',background:cmpConfirm.pendiente?'var(--status-warn-bg)':'var(--moss-tint)',border:`1px solid ${cmpConfirm.pendiente?'var(--status-attention)':'var(--moss-300)'}`,borderRadius:'var(--sim-r-sm)',marginBottom:14}}>
                        <div style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",fontWeight:700,color:'var(--ink-800)',marginBottom:2,display:'flex',alignItems:'center',gap:4}}><AppIcon name={cmpConfirm.pendiente?'clipboard':'check'} size={13} color="var(--ink-800)" /> {cmpConfirm.pendiente?'Pedido registrado':'Compra registrada'}</div>
                        <div style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--ink-500)'}}>{cmpConfirm.proveedor||'Sin proveedor'} · {cmpConfirm.fecha} · ${cmpConfirm.total.toLocaleString('es-CO')} COP</div>
                        {cmpConfirm.pendiente&&<div style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",color:'var(--ink-700)',marginTop:6}}>El stock físico de bodega NO cambió. Estos kilos quedan en camino hasta que confirmes la recepción.</div>}
                      </div>
                      <div className="inv-section" style={{marginBottom:14}}>
                        {cmpConfirm.items.map((it,i)=>(
                          <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'10px 12px',borderBottom:i<cmpConfirm.items.length-1?'1px solid var(--border-soft)':'none'}}>
                            <div>
                              <div style={{fontFamily:"var(--font-body)",fontSize:"var(--text-base)",fontWeight:600,color:'var(--ink-800)'}}>{it.nombre}</div>
                              <div style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",color:'var(--ink-500)'}}>+{it.kgComprado} kg {cmpConfirm.pendiente?'en camino':'comprados'}</div>
                            </div>
                            {!cmpConfirm.pendiente&&(
                              <div style={{textAlign:'right'}}>
                                <div style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-base)",fontWeight:700,color:'var(--accent-olive)'}}>{it.stockNuevo.toFixed(1)} kg</div>
                                <div style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",color:'var(--border-soft)'}}>stock actual</div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                      <button className="inv-btn inv-btn-pri" onClick={()=>setCmpConfirm(null)}>＋ Registrar otra compra</button>
                    </div>
                  ):(
                  <div>
                  {(()=>{
                    const pendientes=window.SetasPurchases?window.SetasPurchases.pendingCompras(invCompras):[];
                    if(!pendientes.length) return null;
                    return(
                      <div data-testid="pending-purchases" style={{marginBottom:16}}>
                        <span className="inv-label">Pedidos por recibir ({pendientes.length})</span>
                        {pendientes.map(c=>{
                          const prov=invProveedores.find(p=>p.id===c.proveedorId);
                          return(
                            <div key={c.id} data-testid="pending-purchase" style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,flexWrap:'wrap',padding:'10px 12px',marginTop:6,border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)',background:'var(--paper-50)'}}>
                              <div>
                                <div style={{fontFamily:"var(--font-body)",fontWeight:600,fontSize:"var(--text-sm)",color:'var(--ink-800)'}}>{prov?.nombre||'Proveedor eliminado'}</div>
                                <div style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",color:'var(--ink-500)'}}>Esperado: {c.fechaEsperada||c.fecha}</div>
                                <div style={{display:'flex',flexWrap:'wrap',gap:3,marginTop:4}}>
                                  {(c.items||[]).map((it,i)=>{
                                    const g=INGS.find(x=>x.id===it.ingredienteId);
                                    return<span key={i} style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",padding:'1px 5px',background:'var(--paper-100)',border:'1px solid var(--paper-300)',color:'var(--ink-500)',borderRadius:2}}>{g?.name||it.ingredienteId} {it.kg}kg</span>;
                                  })}
                                </div>
                              </div>
                              <button type="button" className="inv-btn inv-btn-pri sdp-btn--field" onClick={()=>recibirCompra(c.id)}>Registrar recepción</button>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                  {(()=>{
                    const nCorreos=inboxApi?inboxApi.inboxPending(invCorreos,invCompras).length:0;
                    if(!nCorreos||cmpMode==='correo'||cmpOrigenCorreo) return null;
                    return(
                      <button type="button" data-testid="purchase-email-banner" onClick={()=>setCmpMode('correo')} style={{width:'100%',display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,minHeight:44,padding:'10px 12px',marginBottom:14,font:'inherit',cursor:'pointer',textAlign:'left',background:'var(--status-warn-bg)',border:'1px solid var(--status-attention)',borderRadius:'var(--sim-r-sm)',color:'var(--ink-800)'}}>
                        <span style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",display:'inline-flex',alignItems:'center',gap:6}}><AppIcon name="mail" size={13} /> {nCorreos} correo{nCorreos===1?'':'s'} de compra por revisar</span>
                        <span style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",fontWeight:700,textDecoration:'underline'}}>Ver correos →</span>
                      </button>
                    );
                  })()}
                  <div style={{display:'flex',gap:8,marginBottom:14}}>
                    {[['manual',<AppIcon name="edit" size={14}/>,'Manual'],['correo',<AppIcon name="mail" size={14}/>,'Correos'],['foto',<IconCamera size={16}/>,'Foto'],['texto',<AppIcon name="clipboard" size={14}/>,'Texto']].map(([v,icon,l])=>(
                      <button key={v} type="button" data-testid={`cmp-mode-${v}`} aria-pressed={cmpMode===v} aria-label={{manual:'Manual',correo:'Correos de proveedores',foto:'Foto o PDF de factura',texto:'Pegar texto'}[v]} className="inv-btn inv-btn-sec" style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:4,padding:'10px 4px',...(cmpMode===v?{background:'var(--ink-0)',color:'var(--paper-0)',borderColor:'var(--ink-0)'}:{})}} onClick={()=>{setCmpMode(v);setCmpParseErr('');setCmpLastFoto(null);setHuboParseIA(false);}}>
                        <span style={{fontSize:16,lineHeight:1}}>{icon}</span>
                        <span style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",fontWeight:700,textTransform:'uppercase',letterSpacing:'var(--sim-tracking-label)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',maxWidth:'100%'}}>{l}</span>
                      </button>
                    ))}
                  </div>

                  {cmpMode==='correo'&&(()=>{
                    const pend=inboxApi?inboxApi.inboxPending(invCorreos,invCompras):[];
                    return(
                      <div data-testid="purchase-email-inbox" style={{marginBottom:16}}>
                        <div style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",color:'var(--ink-700)',padding:'8px 10px',marginBottom:10,border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)',background:correosRemoto?'var(--moss-tint)':'var(--paper-100)'}}>
                          {(()=>{
                            // Se dice lo que consta, no lo que se supone: que el
                            // listener conecte no prueba que la función corra.
                            const ultimo=inboxApi?inboxApi.ultimoImportadoGmail(invCorreos):null;
                            if(correosRemoto&&ultimo) return `Importación automática desde Gmail. Último correo traído: ${inboxApi.bogotaDate(ultimo)}.`;
                            if(correosRemoto) return 'Conectado a la bandeja del servidor, pero todavía no ha llegado ningún correo desde Gmail. Mientras tanto, se puede importar el archivo de fetch_gmail.py.';
                            return 'Importación automática sin conectar. Mientras tanto, correr fetch_gmail.py e importar su archivo sdp_emails.json.';
                          })()}
                        </div>
                        <input type="file" accept="application/json,.json" ref={correosFileRef} style={{display:'none'}} onChange={importarArchivoCorreos} data-testid="purchase-email-file"/>
                        <button type="button" className="inv-btn inv-btn-sec inv-btn-sm" style={{marginBottom:12}} onClick={()=>correosFileRef.current&&correosFileRef.current.click()}>Importar archivo de correos</button>
                        {!pend.length
                          ?<div style={{textAlign:'center',padding:'20px 12px',fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--ink-500)',border:'1px dashed var(--border-soft)',borderRadius:'var(--sim-r-sm)'}}>Sin correos de compra por revisar.</div>
                          :<>
                            <span className="inv-label">Por revisar ({pend.length})</span>
                            {pend.map(c=>{
                              const provId=inboxApi.matchProveedor(invProveedores,c.remitente);
                              const prov=invProveedores.find(p=>p.id===provId);
                              const preview=String(c.cuerpo||'').replace(/\s+/g,' ').trim();
                              return(
                                <div key={c.id} data-testid="purchase-email" style={{padding:'10px 12px',marginTop:6,border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)',background:'var(--paper-50)'}}>
                                  <div style={{fontFamily:"var(--font-body)",fontWeight:600,fontSize:"var(--text-sm)",color:'var(--ink-800)',overflowWrap:'anywhere'}}>{c.asunto||'(sin asunto)'}</div>
                                  <div style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",color:'var(--ink-500)',overflowWrap:'anywhere'}}>{c.remitente||'remitente desconocido'}{c.fecha?` · ${c.fecha}`:''}</div>
                                  {preview&&<div style={{fontFamily:"var(--font-body)",fontSize:"var(--text-xs)",color:'var(--ink-700)',marginTop:4,overflowWrap:'anywhere'}}>{preview.length>140?preview.slice(0,137)+'…':preview}</div>}
                                  <div style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",marginTop:4,color:prov?'var(--accent-olive)':'var(--status-warn-text)'}}>{prov?`Proveedor: ${prov.nombre}`:'Proveedor sin reconocer — se elige al revisar'}</div>
                                  <div style={{display:'flex',gap:8,marginTop:8,flexWrap:'wrap'}}>
                                    <button type="button" className="inv-btn inv-btn-pri sdp-btn--field" disabled={cmpParsing} onClick={()=>revisarCorreo(c)}>Revisar y registrar</button>
                                    <button type="button" className="inv-btn inv-btn-sec sdp-btn--field" onClick={()=>descartarCorreo(c)} aria-label={`Descartar correo ${c.asunto||''}`}>Descartar</button>
                                  </div>
                                </div>
                              );
                            })}
                          </>}
                      </div>
                    );
                  })()}

                  {cmpOrigenCorreo&&(()=>{
                    const c=invCorreos.find(x=>x.id===cmpOrigenCorreo);
                    return(
                      <div data-testid="purchase-email-reviewing" style={{marginBottom:14,padding:'10px 12px',borderRadius:'var(--sim-r-sm)',background:'var(--paper-100)',border:'1px solid var(--border-soft)'}}>
                        <div style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",fontWeight:700,textTransform:'uppercase',color:'var(--ink-700)'}}>Revisando correo</div>
                        <div style={{fontFamily:"var(--font-body)",fontSize:"var(--text-sm)",color:'var(--ink-800)',overflowWrap:'anywhere'}}>{c?.asunto||'(sin asunto)'} · {c?.remitente||''}</div>
                        <div style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",color:'var(--ink-500)',marginTop:4}}>
                          {cmpProvId?'Revisar ítems, kilos y precios. Un correo entra como "Por recibir" hasta que lleguen los kilos.':'Elegir el proveedor: Setas OS recordará este remitente para los próximos correos.'}
                        </div>
                        <button type="button" className="inv-btn inv-btn-sec inv-btn-sm" style={{marginTop:8}} onClick={resetCmpForm}>Cancelar revisión</button>
                      </div>
                    );
                  })()}

                  {cmpMode==='foto'&&(
                    <div style={{marginBottom:16,padding:14,border:'1px dashed var(--border-soft)',borderRadius:'var(--sim-r-sm)',textAlign:'center'}}>
                      <input type="file" accept="image/*,application/pdf" capture="environment" ref={cmpFileRef} style={{display:'none'}} onChange={capturarFoto}/>
                      <button className="inv-btn inv-btn-pri inv-btn-sm" style={{display:'inline-flex',alignItems:'center',gap:6}} disabled={cmpParsing} onClick={()=>cmpFileRef.current&&cmpFileRef.current.click()}>{cmpParsing?'Leyendo recibo…':<><IconCamera size={12}/> Tomar foto / subir recibo (o PDF)</>}</button>
                      {cmpLastFoto&&!cmpParsing&&(
                        <button className="inv-btn inv-btn-sec inv-btn-sm" style={{marginLeft:8,maxWidth:220,overflow:'hidden',textOverflow:'ellipsis'}} onClick={reintentarFoto} title={`Reintentar con ${cmpLastFoto.name}`}>↻ Reintentar{cmpLastFoto.name?` (${cmpLastFoto.name.length>18?cmpLastFoto.name.slice(0,15)+'…':cmpLastFoto.name})`:''}</button>
                      )}
                      <div style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",color:'var(--border-soft)',marginTop:8}}>La foto o PDF se lee y llena proveedor, fecha e ítems abajo — revisar antes de registrar.</div>
                      {cmpParseErr&&<div style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--coral-500)',marginTop:8}}>{cmpParseErr}</div>}
                    </div>
                  )}
                  {cmpMode==='texto'&&(
                    <div style={{marginBottom:16}}>
                      <textarea className="inv-input" rows="4" style={{width:'100%',resize:'vertical',fontFamily:"var(--font-body)"}} placeholder="Pegar aquí el mensaje o correo del proveedor…" value={cmpPasteText} onChange={e=>setCmpPasteText(e.target.value)}/>
                      <button className="inv-btn inv-btn-pri inv-btn-sm" style={{marginTop:8}} disabled={cmpParsing||!cmpPasteText.trim()} onClick={parsearTexto}>{cmpParsing?'Interpretando…':cmpParseErr?'↻ Reintentar':'Interpretar texto'}</button>
                      {cmpParseErr&&<div style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--coral-500)',marginTop:8}}>{cmpParseErr}</div>}
                    </div>
                  )}

                  {cmpMode!=='correo'&&<>
                  {huboParseIA&&(()=>{
                    const total=cmpItems.length;
                    const sinMatch=cmpItems.filter(it=>!it.ingId).length;
                    return(
                      <div style={{marginBottom:14,padding:'10px 12px',borderRadius:'var(--sim-r-sm)',fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",background:sinMatch?'var(--status-warn-bg)':'var(--moss-tint)',border:`1px solid ${sinMatch?'var(--status-attention)':'var(--moss-300)'}`,color:'var(--ink-800)'}}>
                        Se {total===1?'detectó 1 ítem':`detectaron ${total} ítems`}
                        {sinMatch>0?` — ${sinMatch} sin coincidencia automática, revísalos abajo.`:' — revisa cantidades y precios antes de registrar.'}
                      </div>
                    );
                  })()}

                  <div className="inv-row inv-row-2">
                    <div>
                      <label className="inv-label" htmlFor="purchase-provider">Proveedor</label>
                      <div style={{display:'flex',gap:6}}>
                        <select id="purchase-provider" name="purchaseProvider" className="inv-input" value={cmpProvId} onChange={e=>setCmpProvId(e.target.value)} style={{flex:1}}>
                          <option value="">Seleccionar…</option>
                          {invProveedores.map(p=>(
                            <option key={p.id} value={p.id}>{p.nombre} — {p.municipio}</option>
                          ))}
                        </select>
                        <button className="inv-btn inv-btn-sec inv-btn-sm" style={{flexShrink:0,padding:'9px 12px'}} onClick={()=>setShowProvModal(true)}>＋ Nuevo</button>
                      </div>
                    </div>
                    <div>
                      <label className="inv-label" htmlFor="purchase-date">{cmpRecibida?'Fecha de compra':'Fecha esperada'}</label>
                      <input id="purchase-date" name="purchaseDate" type="date" className="inv-input" value={cmpFecha} onChange={e=>setCmpFecha(e.target.value)}/>
                    </div>
                  </div>

                  <span className="inv-label">Ítems</span>
                  {cmpItems.map(it=>{
                    const g=INGS.find(x=>x.id===it.ingId);
                    return(
                    <div key={it.uid} style={{border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)',padding:'10px 12px',marginBottom:8,background:'var(--paper-50)'}}>
                      <div style={{display:'flex',gap:8,marginBottom:8}}>
                        <select name={`purchaseIngredient-${it.uid}`} aria-label="Ingrediente de la compra" className="inv-input" style={{flex:1,fontSize:"var(--text-sm)"}} value={it.ingId} onChange={e=>updCmpItem(it.uid,'ingId',e.target.value)}>
                          <option value="">Seleccionar ingrediente…</option>
                          {INGS.map(gg=>(<option key={gg.id} value={gg.id}>{gg.name}</option>))}
                        </select>
                        <button type="button" className="inv-btn inv-btn-danger inv-btn-sm" onClick={()=>remCmpItem(it.uid)} disabled={cmpItems.length===1} aria-label={`Quitar ${g?.name||'ítem'} de la compra`}><AppIcon name="close" size={12} /></button>
                      </div>
                      {!it.ingId&&(it.kg||it.precio)&&<div style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",color:'var(--coral-500)',marginBottom:8,display:'flex',alignItems:'center',gap:4}}><AppIcon name="alert" size={12} color="var(--coral-500)" /> {it.textoOriginal?`“${it.textoOriginal}” sin coincidencia — elegir el ingrediente o quitar la línea.`:'Sin coincidencia automática — elige el ingrediente.'}</div>}
                      <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
                        <div style={{display:'flex',alignItems:'center',gap:4}}>
                          <button type="button" className="inv-btn inv-btn-sec inv-btn-sm" onClick={()=>updCmpItem(it.uid,'kg',String(Math.max(0,(parseFloat(it.kg)||0)-1)))} aria-label={`Reducir cantidad de ${g?.name||'ingrediente'} en 1 kg`}>−</button>
                          <input name={`purchaseKg-${it.uid}`} aria-label={`Cantidad en kg de ${g?.name||'ingrediente'}`} type="number" className="inv-input" style={{width:64,textAlign:'center',fontSize:"var(--text-sm)"}} min="0" step="0.5" value={it.kg} onChange={e=>updCmpItem(it.uid,'kg',e.target.value)} placeholder="kg"/>
                          <button type="button" className="inv-btn inv-btn-sec inv-btn-sm" onClick={()=>updCmpItem(it.uid,'kg',String((parseFloat(it.kg)||0)+1))} aria-label={`Aumentar cantidad de ${g?.name||'ingrediente'} en 1 kg`}>＋</button>
                          <span style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",color:'var(--ink-500)'}}>kg</span>
                        </div>
                        <input name={`purchasePrice-${it.uid}`} aria-label={`Precio por kg de ${g?.name||'ingrediente'} en pesos colombianos`} type="number" className="inv-input" style={{width:90,fontSize:"var(--text-sm)"}} min="0" step="100" value={it.precio} onChange={e=>updCmpItem(it.uid,'precio',e.target.value)} placeholder="$/kg"/>
                        <span style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--ink-700)',marginLeft:'auto',whiteSpace:'nowrap'}}>${((parseFloat(it.kg)||0)*(parseFloat(it.precio)||0)).toLocaleString('es-CO')}</span>
                      </div>
                    </div>
                  );})}

                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
                    <button className="inv-btn inv-btn-sec inv-btn-sm" onClick={addCmpItem}>＋ Agregar ítem</button>
                    <span style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",fontWeight:700,color:'var(--ink-800)'}}>
                      Total: ${cmpItems.reduce((s,it)=>s+(parseFloat(it.kg)||0)*(parseFloat(it.precio)||0),0).toLocaleString('es-CO')} COP
                    </span>
                  </div>

                  <div className="inv-label">¿Ya llegó a bodega?</div>
                  <div style={{display:'flex',gap:8,marginBottom:14}}>
                    {[[true,'Ya la recibí'],[false,'Por recibir']].map(([v,l])=>(
                      <button key={String(v)} type="button" className="inv-btn inv-btn-sec sdp-btn--field" data-testid={`cmp-estado-${v?'recibida':'pendiente'}`}
                        style={{flex:1,...(cmpRecibida===v?{background:'var(--ink-0)',color:'var(--paper-0)',borderColor:'var(--ink-0)'}:{})}}
                        onClick={()=>setCmpRecibida(v)}>
                        {l}
                      </button>
                    ))}
                  </div>

                  <div style={{display:'flex',gap:10}}>
                    <button className="inv-btn inv-btn-pri" onClick={registrarCompra}>{cmpRecibida?'Registrar compra':'Registrar pedido'}</button>
                    <button className="inv-btn inv-btn-sec" onClick={()=>{resetCmpForm();setCmpProvId('');setCmpFecha(hoyBogota());}}><AppIcon name="close" size={12} /> Limpiar</button>
                  </div>
                  </>}
                  </div>
                  )}
                </div>
              )}

              {/* ── HISTORIAL ─────────────────────────────────────────────── */}
              {invTab==='historial'&&(
                <div>
                  {invCompras.length===0
                    ?<div style={{textAlign:'center',padding:'32px 20px',fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--border-soft)',border:'1px dashed var(--border-soft)',borderRadius:'var(--sim-r-sm)'}}>
                        Sin compras registradas.
                        <div><button className="inv-btn inv-btn-pri" style={{marginTop:12}} onClick={()=>setInvTab('compra')}>Registrar primera compra →</button></div>
                      </div>
                    :(()=>{
                      const byMonth={};
                      [...invCompras].sort((a,b)=>b.fecha.localeCompare(a.fecha)).forEach(c=>{
                        const mes=c.fecha.slice(0,7);
                        if(!byMonth[mes]) byMonth[mes]=[];
                        byMonth[mes].push(c);
                      });
                      return Object.entries(byMonth).sort((a,b)=>b[0].localeCompare(a[0])).map(([mes,cmpras])=>{
                        const totalMes=window.SetasPurchases.purchaseTotal(cmpras.flatMap(c=>c.items?.length?c.items:[{}]));
                        const collapsed=!!collapsedMonths[mes];
                        const [yr,mo]=mes.split('-');
                        const label=new Date(parseInt(yr),parseInt(mo)-1,1).toLocaleDateString('es-CO',{month:'long',year:'numeric'});
                        return(
                          <div key={mes} className="inv-month-group">
                            <button type="button" className="inv-month-head" aria-expanded={!collapsed} onClick={()=>setCollapsedMonths(prev=>({...prev,[mes]:!prev[mes]}))}>
                              <span className="inv-month-label">{label}</span>
                              <div style={{display:'flex',alignItems:'center',gap:12}}>
                                <span className="inv-month-total">{totalMes===null?'Total por confirmar':`$${totalMes.toLocaleString('es-CO')} COP`}</span>
                                <span style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--border-soft)'}}>{collapsed?'▸':'▾'}</span>
                              </div>
                            </button>
                            {!collapsed&&(
                              <div role="region" aria-label={`Compras de ${label}`} tabIndex={0} style={{overflowX:'auto'}}>
                              <table className="inv-table">
                                <thead>
                                  <tr>
                                    <th>Fecha</th><th>Proveedor</th><th>Ítems</th><th>Total COP</th><th>Fuente</th><th>Estado</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {cmpras.map(c=>{
                                    const prov=invProveedores.find(p=>p.id===c.proveedorId);
                                    const tot=window.SetasPurchases.purchaseTotal(c.items);
                                    const estado=window.SetasPurchases?window.SetasPurchases.compraEstado(c):'recibida';
                                    const pendiente=estado==='pendiente';
                                    return(
                                      <tr key={c.id}>
                                        <td>{c.fecha}{c.fechaTipo==='recepcion_compra_sin_fecha'&&<small style={{display:'block'}}>Recepción · fecha de compra por confirmar</small>}</td>
                                        <td style={{fontFamily:"var(--font-body)",fontSize:"var(--text-sm)"}}>{prov?.nombre||'Proveedor eliminado'}</td>
                                        <td>
                                          <div style={{display:'flex',flexWrap:'wrap',gap:3}}>
                                            {(c.items||[]).map((it,i)=>{
                                              const g=INGS.find(x=>x.id===it.ingredienteId);
                                              const kg=window.SetasPurchases.knownPurchaseNumber(it.kg);
                                              return<span key={i} style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",padding:'1px 5px',background:'var(--paper-100)',border:'1px solid var(--paper-300)',color:'var(--ink-500)',borderRadius:2}}>{it.nombreOriginal||g?.name||it.ingredienteId} · {kg===null?'Cantidad por confirmar':`${kg.toLocaleString('es-CO')} kg`}</span>;
                                            })}
                                          </div>
                                        </td>
                                        <td style={{fontFamily:"var(--font-num)",fontSize:"var(--text-base)",color:'var(--ink-900)'}}>{tot===null?'Costo por confirmar':`$${tot.toLocaleString('es-CO')}`}</td>
                                        <td style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--ink-700)',fontWeight:500}}>{c.fuenteCaptura}{c.conciliacionStock==='historico_sin_recuento'&&<small style={{display:'block'}}>Registro histórico · saldo actual sin verificar</small>}</td>
                                        <td>
                                          <span className={`sdp-badge ${pendiente?'sdp-badge--warn':'sdp-badge--ok'}`} style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",fontWeight:700}}>
                                            {window.SetasPurchases?window.SetasPurchases.COMPRA_ESTADO_LABELS[estado]:estado}
                                          </span>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                              </div>
                            )}
                          </div>
                        );
                      });
                    })()
                  }
                </div>
              )}

              {/* ── PROVEEDORES ───────────────────────────────────────────── */}
              {invTab==='proveedores'&&(
                <div>
                  <div style={{marginBottom:12}}>
                    <button className="inv-btn inv-btn-pri" onClick={()=>setShowProvModal(true)}>＋ Agregar proveedor</button>
                  </div>
                  {invProveedores.length===0
                    ?<div style={{textAlign:'center',padding:24,fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--border-soft)'}}>Sin proveedores. Agregar el primero.</div>
                    :<div className="inv-section">
                      {invProveedores.map(p=>(
                        <div key={p.id} className="prov-row">
                          <span className="prov-tipo-chip">{p.tipo}</span>
                          <div style={{flex:1}}>
                            <div className="prov-name">{p.nombre}</div>
                            <div className="prov-muni">{p.municipio}{p.remitenteCorreo?` · ${p.remitenteCorreo}`:''}</div>
                          </div>
                          <button type="button" className="inv-btn inv-btn-danger inv-btn-sm" onClick={()=>requireAdmin(eliminarProveedor)(p.id)} aria-label={`Eliminar proveedor ${p.nombre}`}><AppIcon name="close" size={12} /></button>
                        </div>
                      ))}
                    </div>
                  }
                </div>
              )}
            </div>

            {/* MODAL NUEVO PROVEEDOR */}
            {showProvModal&&(
              <AccessibleModal onClose={()=>setShowProvModal(false)} label="Nuevo proveedor">
                  <div className="inv-modal-title">Nuevo Proveedor</div>
                  <div style={{marginBottom:12}}>
                    <label className="inv-label" htmlFor="provider-name">Nombre</label>
                    <input id="provider-name" name="providerName" autoComplete="organization" className="inv-input" value={newProv.nombre} onChange={e=>setNewProv(p=>({...p,nombre:e.target.value}))} placeholder="Ej. Distribuidora Agro Sabana"/>
                  </div>
                  <div className="inv-row inv-row-2" style={{marginBottom:12}}>
                    <div>
                      <label className="inv-label" htmlFor="provider-type">Tipo</label>
                      <select id="provider-type" name="providerType" className="inv-input" value={newProv.tipo} onChange={e=>setNewProv(p=>({...p,tipo:e.target.value}))}>
                        {[['plaza','Plaza de mercado'],['industrial','Industrial'],['artesanal','Artesanal'],['directo','Directo / Finca'],['otro','Otro']].map(([v,l])=>(
                          <option key={v} value={v}>{l}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="inv-label" htmlFor="provider-city">Municipio</label>
                      <input id="provider-city" name="providerCity" autoComplete="address-level2" className="inv-input" value={newProv.municipio} onChange={e=>setNewProv(p=>({...p,municipio:e.target.value}))} placeholder="Ej. Tenjo"/>
                    </div>
                  </div>
                  <div style={{marginBottom:12}}>
                    <label className="inv-label" htmlFor="provider-sender">Correo o dominio del remitente (opcional)</label>
                    <input id="provider-sender" name="providerSender" type="text" inputMode="email" autoComplete="off" className="inv-input" value={newProv.remitenteCorreo} onChange={e=>setNewProv(p=>({...p,remitenteCorreo:e.target.value}))} placeholder="Ej. homecenter.com.co o ventas@gmail.com"/>
                    <div style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",color:'var(--ink-500)',marginTop:4}}>Sus correos de pedido llegan solos a Compra → Correos.</div>
                  </div>
                  <div className="inv-modal-actions">
                    <button className="inv-btn inv-btn-sec" onClick={()=>setShowProvModal(false)}>Cancelar</button>
                    <button className="inv-btn inv-btn-pri" onClick={agregarProveedor}>Guardar proveedor</button>
                  </div>
              </AccessibleModal>
            )}
          </div>
  );

  const workflow=typeof window!=='undefined'?window.SetasOSWorkflow:null;
  // El estado del lote se resuelve con la MISMA regla que aplica el servidor
  // (functions/accept-field-event.js) y la ficha. Aquí hubo una tabla local sin
  // `activo`, y cada llamador improvisaba su respaldo: 'incubation' en un sitio,
  // 'planned' en otro, undefined en un tercero — mientras el servidor decía
  // 'inoculated' para todo lote recién creado. La tabla compartida ya cubre
  // `cuarentena`, así que el triaje de bioseguridad no pierde nada.
  const loteLifecycleState=(lote)=>{
    if(!lote) return 'inoculated';
    if(lote.lifecycleState) return lote.lifecycleState;
    const bs=typeof window!=='undefined'?window.SetasBatchSheet:null;
    return bs&&bs.normalizeLifecycleState?bs.normalizeLifecycleState(lote.estado,'inoculated'):'inoculated';
  };
  const contaminationWorkflow=typeof window!=='undefined'?window.SetasContaminationWorkflow:null;
  const lifecycleLabel={incubation:'Incubación',fruiting:'Fructificación',closed:'Cerrado',discarded:'Descartado',quarantine:'Cuarentena'};
  const lifecycleColor={incubation:'var(--status-info)',fruiting:'var(--status-active)',closed:'var(--status-archived)',discarded:'var(--status-error)',quarantine:'var(--accent-terracotta)'};
  const actionLabel={inspection:'Inspeccionar',move:'Mover lote',contamination:'Reportar contaminación',note:'Foto / nota',advance_stage:'Avanzar etapa',harvest:'Registrar cosecha',close_batch:'Finalizar lote',close:'Cerrar lote',discard:'Descartar lote'};
  const openBatchDetail=(id)=>{setBitActiveLoteId(id);goTab('bitacora');goBitTab('bit_ficha',true);};
  const openContaminationTriage=(loteId)=>{
    const l=bitLotes.find(x=>x.id===loteId)||bitLotes[0];
    if(!l) return;
    setTriageLoteId(l.id);
    setTriagePathogenKey('trichoderma');
    setTriageAffectedBags(1);
    setTriageLocation(l.sala||l.ubicacion||'Sala 1');
    setTriageDecision('isolate_bags');
    setTriageNotes('');
    setShowTriageModal(true);
  };
  const openBatchSheetModal=(loteOrId)=>{const l=typeof loteOrId==='string'?bitLotes.find(x=>x.id===loteOrId):loteOrId;if(l){setBatchSheetModalLote(l);setShowBatchSheetModal(true);}};
  if(typeof window!=='undefined'){window.openBatchSheetModal=openBatchSheetModal;}

  // ── Ficha operativa canónica del lote ─────────────────────────────────────
  // batch-sheet.js reúne código, especie, etapa, sala, bolsas, receta, semilla,
  // inventario, eventos, cosechas, costos, anomalías, bloqueos y evidencia en un
  // solo objeto, y deriva de ahí las acciones válidas ahora. La UI no vuelve a
  // decidir qué acción cabe: pregunta a la ficha.
  const batchSheetApi=typeof window!=='undefined'?window.SetasBatchSheet:null;
  // El rol de autorización lo resuelve getFieldOperatorRole() desde
  // usuarios/{uid}.rol de la sesión, que es contra lo que autoriza el servidor.
  // props.isAdmin viene del selector de operario del encabezado y no coincide.
  const [fieldOperatorRole,setFieldOperatorRole]=useState('operario');
  useEffect(()=>{let vivo=true;getFieldOperatorRole().then(r=>{if(vivo)setFieldOperatorRole(r);}).catch(()=>{});return()=>{vivo=false;};},[]);
  const operatorRole=fieldOperatorRole;
  const metricsData=React.useMemo(()=>window.SetasOperationalMetrics.derive(bitLotes,bitBolsas,bitCosechas),[bitLotes,bitBolsas,bitCosechas]);
  const goMetrics=section=>{window.SetasOSNavigation.navigate(window,'metricas',{metricsTab:section});goTab('metricas');window.dispatchEvent(new Event('setas-metrics-route'));};
  const saveMetricsReview=(issue,decision,reason)=>{
    const result=window.SetasOperationalMetrics.saveReview({storage:localStorage,prototype:window.SetasPrototype,queue:window.SetasSyncQueue,auth:window.SetasFirebase?.auth?.currentUser,role:fieldOperatorRole,anomalyId:issue.id,expectedSnapshot:issue.snapshot||null,decision,reason,id:crypto.randomUUID(),at:new Date().toISOString()});
    syncQueueRef.current=result.queue;setBitLotes(result.lots);setSyncQueue(result.queue);
  };

  // El Perito vivía SÓLO en el Formulador: sabía más que nadie de recetas y no
  // decía nada cuando el operario estaba frente al lote con el problema. Esto
  // es la puerta que faltaba, y es sólo una puerta: no puntúa, no ordena y no
  // propone recetas — ADR-0004 deja la evidencia de producción como contexto,
  // nunca como entrada del ranking.
  //
  // El análisis de la receta del lote se rehace con los catálogos base (INGS/SPP)
  // y NO con effectiveINGS/effectiveSPP, que llevan los ajustes de la receta
  // abierta ahora mismo en el Formulador: mezclar el estado de la sesión con la
  // receta congelada de un lote pasado daría un diagnóstico de otra receta.
  const peritoContextFor=(lote,sheet)=>{
    const api=typeof window!=='undefined'?window.SetasPeritoContext:null;
    if(!api||!sheet||!lote) return null;
    const snapshot=lote.recipeSnapshot||null;
    let restrictive=null;
    let cnRecalculado=null;
    if(snapshot&&snapshot.sKey&&Array.isArray(snapshot.ingredients)&&snapshot.ingredients.length){
      try{
        const receta=snapshot.ingredients.map(i=>({id:i.id,p:i.pct}));
        // pH medido tras la mezcla del Lote (Bitácora): único sitio donde existe una medición real.
        // Con él, analyze() marca phSource 'measured' y el pH deja de ser solo informativo.
        const phRaw=lote.phMedido==null||lote.phMedido===''?null:Number(String(lote.phMedido).replace(',','.'));
        const phMedido=Number.isFinite(phRaw)&&phRaw>0&&phRaw<=14?phRaw:null;
        const an=analyze(receta,snapshot.sKey,INGS,SPP,phMedido!==null?{phMeasured:phMedido}:{});
        cnRecalculado=an&&Number.isFinite(an.cn)?an.cn:null;
        const sp=SPP[snapshot.sKey];
        if(an&&sp&&typeof engineCalcRestrictiveFactor==='function'){
          restrictive=engineCalcRestrictiveFactor(an,sp,{treatment:snapshot.tratamientoTermico||null});
        }
      }catch(e){ restrictive=null; }
    }
    let history=null;
    if(snapshot&&snapshot.sKey){
      try{
        const receta=(snapshot.ingredients||[]).map(i=>({id:i.id,p:i.pct}));
        const h=historicalEB(snapshot.sKey,histRows,receta);
        if(h&&h.n>0&&h.avg!=null) history={n:h.n,avg:h.avg,similarity:h.similarity};
      }catch(e){ history=null; }
    }
    let ctx=null;
    try{ ctx=api.explainBatch({sheet,snapshot,restrictive,history,nowMs:Date.now()}); }catch(e){ return null; }
    // El reanálisis usa el catálogo de insumos de HOY, no el del día en que se
    // produjo. Si el C:N congelado y el recalculado se separan, el catálogo se
    // movió desde entonces: eso es un dato del operario, no algo que esconder.
    const derivaCatalogo=(snapshot&&Number.isFinite(snapshot.cn)&&cnRecalculado!=null&&Math.abs(snapshot.cn-cnRecalculado)>0.5)
      ? `El C:N guardado con el lote era ${Number(snapshot.cn).toFixed(1)}:1 y con el catálogo de hoy da ${cnRecalculado.toFixed(1)}:1 — el catálogo de insumos cambió desde que se produjo.`
      : null;
    return {...ctx,derivaCatalogo};
  };

  const PeritoContextPanel=({lote,sheet,onAction})=>{
    const ctx=peritoContextFor(lote,sheet);
    if(!ctx) return null;
    return (
      <section className="os-detail-panel" data-testid="perito-context" data-available={ctx.available?'true':'false'}>
        <h2>Contexto del Perito</h2>
        <div style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-sm)',color:'var(--ink-900)',marginBottom:8}}>{ctx.headline}</div>
        {ctx.findings.length>0&&(
          <ul style={{listStyle:'none',padding:0,margin:'0 0 10px',display:'flex',flexDirection:'column',gap:6}}>
            {ctx.findings.map((f,i)=>(
              <li key={`${f.code}-${i}`} data-finding={f.code} style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-sm)',color:'var(--ink-700)',lineHeight:1.45,borderLeft:'2px solid var(--paper-300)',paddingLeft:8}}>
                {f.text}
              </li>
            ))}
          </ul>
        )}
        {ctx.derivaCatalogo&&(
          <div data-testid="perito-context-deriva" className="os-provenance-notice os-provenance-notice--estimated" style={{marginBottom:10}}>{ctx.derivaCatalogo}</div>
        )}
        {/* Se reutiliza sdp-btn--field, la clase con la que ya están hechos los
            demás botones de acción de esta ficha: es la que cumple el objetivo
            táctil del proyecto para pulsar con guantes dentro del cuarto. Con
            .os-action el botón se quedaba en 44 px. */}
        {ctx.question&&(
          <button type="button" className="sdp-btn sdp-btn--secondary sdp-btn--field" data-testid="perito-context-question"
            style={{width:'100%',fontWeight:600}}
            onClick={()=>onAction&&onAction(ctx.question.action)}>{ctx.question.text}</button>
        )}
        <div style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--ink-500)',marginTop:10,lineHeight:1.4}}>{ctx.disclaimer}</div>
      </section>
    );
  };

  // Regla de cierre único (igual en todos los dispositivos, solo con datos
  // sincronizados): las entradas listadas por una marca
  // close_attempt_superseded son «Intento de cierre (registrado en otro
  // dispositivo)». Si alguna marca trae el autor aceptado, el único cierre
  // confirmado es el del evento aceptado (field_events/inoculate:<lote>) y
  // cualquier otra transición a 'inoculated' se muestra sin confirmar. Sin
  // marca, solo la primera transición a 'inoculated' cuenta como cierre y las
  // demás se muestran sin confirmar. Así nunca hay dos cierres confirmados.
  const closeTimelineEvents=(lote)=>{
    const events=lote.lifecycleEvents||[];
    const markers=events.filter(e=>e.type==='close_attempt_superseded');
    const toOf=ev=>(ev.payload||{}).to??ev.to;
    const isClose=ev=>ev.type==='batch_state_transition'&&toOf(ev)==='inoculated';
    if(!markers.length&&events.filter(isClose).length<=1) return events;
    const superseded=new Set(markers.flatMap(m=>m.supersededEntryIds||[]));
    const accepted=markers.find(m=>m.acceptedOperatorId);
    const attempt=ev=>({...ev,type:'inoculation_close_attempt',action:undefined,title:'Intento de cierre (registrado en otro dispositivo)',reason:'No es el cierre aceptado'});
    const unconfirmed=ev=>({...ev,type:'inoculation_close_unconfirmed',action:undefined,title:'Cierre de inoculación sin confirmar',reason:'Registro local; el cierre lo confirma el servidor'});
    let firstSeen=false;
    const out=[];
    for(const ev of events){
      if(ev.type==='close_attempt_superseded') continue;
      if(superseded.has(ev.id)){out.push(attempt(ev));continue;}
      if(isClose(ev)){
        if(accepted||firstSeen) out.push(unconfirmed(ev));
        else{firstSeen=true;out.push(ev);}
        continue;
      }
      out.push(ev);
    }
    if(accepted){
      const who=accepted.acceptedOperatorName?`${accepted.acceptedOperatorName} (${accepted.acceptedOperatorId})`:accepted.acceptedOperatorId;
      out.push({id:'inoculate:'+lote.id,type:'batch_state_transition',batchId:lote.id,from:'cooling',to:'inoculated',at:accepted.acceptedAt,operatorId:who,reason:`Cierre aceptado · ${who}`});
    }
    return out;
  };
  const buildSheetFor=(lote)=>{
    if(!batchSheetApi||!lote) return null;
    const room=ROOMS_CONFIG[lote.sala||lote.ubicacion||'']||null;
    try{
      return batchSheetApi.buildBatchSheet({
        lote,
        bolsas:bitBolsas,
        cosechas:bitCosechas,
        events:closeTimelineEvents(lote),
        room,
        role:operatorRole,
      });
    }catch(e){ return null; }
  };

  // Cerrar una tarea desde la casilla del cockpit. El contrato del motor es que
  // una tarea sólo se cierra con el evento que la cumple, nunca "a mano": por eso
  // la casilla registra antes un evento manual explícito en el lote y cierra la
  // tarea con el id de ESE evento. Así la bitácora conserva quién cerró qué.
  const closeTaskFromCheckbox=(row)=>{
    const lote=bitLotes.find(l=>l.id===row.objectId);
    if(!lote||!batchSheetApi||!taskEngine) return;
    try{
      const log=batchSheetApi.appendBatchEvent(lote.lifecycleEvents||[],{
        batchId:lote.id,
        action:'note',
        operatorId:lote.operador||'operador-local',
        payload:{nota:`Tarea cerrada manualmente desde Hoy: ${row.what}`,taskId:row.taskId},
      });
      const evento=log[log.length-1];
      updateBitLote(lote.id,{lifecycleEvents:log});
      completeBitTasks([row.taskId],evento.id);
    }catch(err){
      setNoticeDlg({title:'No se pudo cerrar la tarea',msg:err.message});
    }
  };

  // Complete observations are saved locally first, then both server writes
  // are acknowledged. Harvest/contamination open their structured capture;
  // cancelling those forms must never create a placeholder event.
  const reportarEventoCultivo = async (tipo, selectedLote, bag, nota = '', eventOverride = null) => {
    const lote=qrLotesRef.current.find(l=>l.id===selectedLote?.id);
    const qrEvents=window.SetasFieldQrEvents;
    if(!batchSheetApi||!lote||!qrEvents?.isAllowed(buildSheetFor(lote),tipo)){
      setNoticeDlg({title:'Acción no disponible',msg:'La acción no está permitida para este lote con el rol actual en su estado actual.'});
      return;
    }
    if (tipo === 'riego' || tipo === 'observacion') {
      // Suppress duplicate clicks while the same capture is being handed off.
      const captureKey=eventOverride?.id||`${lote.id}:${tipo}`;
      if(qrSavingRef.current.has(captureKey)) return;
      qrSavingRef.current.add(captureKey);
      const uid=window.SetasFirebase?.auth?.currentUser?.uid||lote.operador||'operario_local';
      let evento=eventOverride;
      let savedLocally=false;
      const updateStatus=patch=>setQrEventoStatuses(previous=>{
        const record={...previous.find(item=>item.eventId===evento.id),...patch,eventId:evento.id,event:evento,tipo,loteId:lote.id,bag,nota};
        return [...previous.filter(item=>item.eventId!==evento.id),record];
      });
      try{
        if(!evento) evento=batchSheetApi.buildCultivoEvento({batchId:lote.id,bagId:bag?.id||null,tipo,operatorId:uid,nota});
        const previousLog=lote.lifecycleEvents||[];
        // A retry reuses both the remote event ID and the existing local entry.
        const nextLog=previousLog.some(entry=>entry.id===evento.id)?previousLog:batchSheetApi.appendBatchEvent(previousLog,{
          id:evento.id,batchId:lote.id,action:tipo==='riego'?'riego':'note',operatorId:evento.operatorId,at:evento.at,
          payload:{nota:evento.nota||'Riego registrado por QR'},
        });
        const updated=qrLotesRef.current.map(item=>item.id===lote.id?{...item,lifecycleEvents:nextLog}:item);
        // Confirm durable local storage before saying saved; do not depend on
        // updateBitLote, whose legacy setter catches quota errors internally.
        writeLocal('sdp_bit_lotes',JSON.stringify(updated));
        qrLotesRef.current=updated;
        setBitLotes(updated);
        savedLocally=true;
        updateStatus({status:'pending',savedLocally:true,error:null});
        const result=await qrEvents.persistQuickEvent({tipo,lote,bag,nota,sheet:buildSheetFor(lote),batchSheetApi,eventDb:window.SetasEventosCultivoDB,awaitPersistence:false,event:evento});
        const syncLog=window.SetasBitacoraDB?.actualizarLote
          ? Promise.resolve().then(()=>window.SetasBitacoraDB.actualizarLote(lote.id,{lifecycleEvents:nextLog}))
          : Promise.reject(new Error('Respaldo de Bitácora no disponible.'));
        // Firestore setDoc resolves after server acknowledgement, not merely
        // local enqueue. Both event and batch-log writes must be acknowledged.
        Promise.all([result.syncPromise,syncLog]).then(()=>updateStatus({status:'synchronized',savedLocally:true,error:null}))
          .catch(err=>updateStatus({status:'error',savedLocally:true,error:err.message||'No se pudo sincronizar.'}));
        setQrEventoObsAbierta(false);
        setQrEventoObsNota('');
      }catch(err){
        if(evento) updateStatus({status:'error',savedLocally,error:err.message||'No se pudo guardar el evento.'});
        else setNoticeDlg({title:'No se pudo guardar',msg:err.message});
      }finally{
        qrSavingRef.current.delete(captureKey);
      }
      return;
    }

    if (tipo === 'contaminacion') {
      setDiagLoteId(lote.id);
      const b = bag || bitBolsas.find(x => x.loteId === lote.id && x.estado !== 'descartada');
      setDiagBolsaId(b ? b.id : '');
      setDiagImageBase64('');
      setDiagResult(null);
      setDiagError('');
      setDiagNotes('');
      setShowQrSheet(false);
      setShowFieldActionModal(false);
      setShowDiagModal(true);
      return;
    }

    if (tipo === 'cosecha_parcial') {
      setBitActiveLoteId(lote.id);
      openHarvestCapture({
        loteId: lote.id,
        bolsaId: bag ? bag.id : '',
        codigo: bag ? bag.codigo : '',
        flush: (bag ? (bitCosechas || []).filter(c => c.bolsaId === bag.id).length : 0) + 1,
        fecha: new Date().toISOString().split('T')[0],
        pesoFresco: '',
        calidad: '',
        observaciones: '',
      });
      setShowQrSheet(false);
      setShowFieldActionModal(false);
      setShowBitCosecha(true);
    }
  };

  const renderQrCaptures=(currentLote,scannedBag,currentSheet)=>{
    if(!currentLote) return null;
    const qrAllowedActions=new Set((currentSheet?.actions||[]).filter(action=>!action.blockedBy).map(action=>action.action));
    return <section aria-label="Registrar en este lote" style={{marginBottom:16}}>
                      <div style={{fontFamily:'var(--font-mono)',fontSize:11,letterSpacing:'.08em',textTransform:'uppercase',color:'var(--ink-2)',marginTop:4}}>
                        Reportar evento
                      </div>
                      {qrEventoStatuses.filter(item=>item.loteId===currentLote.id).map(item=>(
                        <div key={item.eventId} data-testid="qr-evento-status" data-sync-status={item.status} role="status" style={{fontSize:16,lineHeight:1.5,padding:10,border:'1px solid var(--border-soft)',overflowWrap:'anywhere'}}>
                          <strong>{item.tipo==='riego'?'Riego':'Observación'}</strong> · {item.nota}
                          <div>{item.status==='pending'?'Guardado en este equipo · sincronización pendiente':item.status==='synchronized'?'Sincronizado con el servidor':`${item.savedLocally?'Guardado en este equipo. ': 'No se guardó en este equipo. '}${item.error}`}</div>
                          {item.status==='error'&&<button type="button" className="inv-btn inv-btn-sec" style={{minHeight:48,fontSize:16}} onClick={()=>reportarEventoCultivo(item.tipo,currentLote,item.bag,item.nota,item.event)}>Reintentar</button>}
                        </div>
                      ))}
                      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}} data-testid="qr-reportar-evento">
                        {qrAllowedActions.has('inspection') && (<button
                          type="button"
                          data-action="evento-observacion"
                          style={{minHeight:48,cursor:'pointer',background:'var(--paper-0)',color:'var(--ink-0)',border:'1px solid var(--border-hairline)',borderRadius:'var(--radius-md,3px)',fontFamily:'var(--font-sans)',fontSize:16,fontWeight:600}}
                          onClick={()=>setQrEventoObsAbierta(v=>!v)}
                        >
                          <AppIcon name="edit" size={13} style={{marginRight:4}} /> Observación
                        </button>)}
                        {qrAllowedActions.has('riego') && (<button
                          type="button"
                          data-action="evento-riego"
                          style={{minHeight:48,cursor:'pointer',background:'var(--paper-0)',color:'var(--ink-0)',border:'1px solid var(--border-hairline)',borderRadius:'var(--radius-md,3px)',fontFamily:'var(--font-sans)',fontSize:16,fontWeight:600}}
                          onClick={()=>reportarEventoCultivo('riego',currentLote,scannedBag)}
                        >
                          <AppIcon name="droplet" size={13} style={{marginRight:4}} /> Riego
                        </button>)}
                        {qrAllowedActions.has('contamination') && (<button
                          type="button"
                          data-action="evento-contaminacion"
                          style={{minHeight:48,cursor:'pointer',background:'var(--paper-0)',color:'var(--ink-0)',border:'1px solid var(--border-hairline)',borderRadius:'var(--radius-md,3px)',fontFamily:'var(--font-sans)',fontSize:16,fontWeight:600}}
                          onClick={()=>reportarEventoCultivo('contaminacion',currentLote,scannedBag)}
                        >
                          <AppIcon name="alert" size={13} color="var(--status-error)" style={{marginRight:4}} /> Contaminación
                        </button>)}
                        {qrAllowedActions.has('harvest') && (<button
                          type="button"
                          data-action="evento-cosecha_parcial"
                          style={{minHeight:48,cursor:'pointer',background:'var(--paper-0)',color:'var(--ink-0)',border:'1px solid var(--border-hairline)',borderRadius:'var(--radius-md,3px)',fontFamily:'var(--font-sans)',fontSize:16,fontWeight:600}}
                          onClick={()=>reportarEventoCultivo('cosecha_parcial',currentLote,scannedBag)}
                        >
                          <AppIcon name="sprout" size={13} style={{marginRight:4}} /> Cosecha parcial
                        </button>)}
                      </div>
                      {qrEventoObsAbierta&&(
                        <div style={{display:'flex',flexDirection:'column',gap:6}}>
                          <textarea
                            data-testid="qr-evento-observacion-nota"
                            className="inv-input"
                            rows={2}
                            placeholder="Nota de campo (obligatoria)"
                            value={qrEventoObsNota}
                            onChange={e=>setQrEventoObsNota(e.target.value)}
                            style={{resize:'vertical',fontSize:16}}
                          />
                          <button
                            type="button"
                            className="inv-btn inv-btn-pri"
                            style={{minHeight:48}}
                            disabled={!qrEventoObsNota.trim()}
                            onClick={()=>reportarEventoCultivo('observacion',currentLote,scannedBag,qrEventoObsNota)}
                          >
                            Guardar observación
                          </button>
                        </div>
                      )}

    </section>;
  };

  // Registra la acción elegida en la ficha: valida contra el estado, encadena el
  // evento inmutable y persiste la transición cuando la acción la produce.
  /**
   * Encola una transición para que la acepte el servidor. Es la única vía hacia
   * `lifecycleState`: el cliente ya no lo escribe. Si el lote tiene otra
   * transición pendiente se avisa en vez de encolar una segunda, que es la
   * misma reserva que impide dos avances simultáneos del mismo lote.
   */
  const enqueueFieldTransition=async(lote,from,to,{eventId=null}={})=>{
    const SHEET=typeof window!=='undefined'?window.SetasFieldActionSheet:null;
    const uid=window.SetasFirebase&&window.SetasFirebase.auth&&window.SetasFirebase.auth.currentUser
      ? window.SetasFirebase.auth.currentUser.uid : null;
    if(!SHEET||!uid) return;
    // El cierre de inoculación lleva id determinista: dos teléfonos (o dos
    // llamadas de maybeCloseInoculation) producen el mismo evento y el
    // servidor acepta solo uno.
    if(to==='inoculated') eventId='inoculate:'+lote.id;
    try{
      const db=await getFieldDb();
      const queued=await window.SetasFieldEventQueue.recoverEventsByAccount(db,uid);
      const syncApi=window.SetasFieldEventSync;
      let prior=null;
      if(eventId){
        const same=queued.find(({event})=>event.id===eventId);
        const action=syncApi?.closeEntryAction?.(same);
        // conflict/rejected: el servidor no guardó nada; se borra la entrada
        // local y se crea de nuevo con el mismo id y la revisión actual.
        if(action==='replace') await window.SetasFieldEventQueue.removeSettledEvent(db,eventId);
        else if(action==='reuse') prior=same;
      }else prior=queued.find(({event,queueEntry})=>event.batchId===lote.id&&event.payload?.from===from&&event.payload?.to===to&&event.expectedBatchRevision===(Number.isInteger(lote.revision)?lote.revision:0)&&!['rejected','cancelled'].includes(queueEntry.status));
      let sentId;
      if(prior){sentId=prior.event.id;}
      else{
        const res=await SHEET.confirmTransition({
          db,batch:lote,from,to,accountId:uid,operatorId:uid,
          operatorRole:await getFieldOperatorRole(),
          expectedBatchRevision:Number.isInteger(lote.revision)?lote.revision:0,
          confirmed:true,
          ...(eventId?{eventId}:{}),
        });
        sentId=res.event.id;
      }
      await runFieldSync(db,uid,sentId,()=>{});
      if(to==='inoculated') await verifyPendingCloses(db,uid);
    }catch(err){
      setNoticeDlg({title:'No se pudo registrar la transición',msg:err.message});
    }
  };

  /**
   * Único punto por el que la app cambia la etapa de un lote.
   *
   * Con sesión, la etapa la decide el servidor: se encola la transición y el
   * lote cambia cuando acceptFieldEvent la acepta y la sincronización la trae
   * (las reglas no dejan que el cliente escriba lifecycleState ni, después de
   * la primera etapa aceptada, `estado`). Sin sesión (equipo sin cuenta, banco
   * de pruebas) no hay servidor que acepte nada, así que la etapa se registra
   * en `estado`, que es de donde el servidor tomará la primera etapa cuando el
   * lote suba.
   *
   * `logged` indica que quien llama ya agregó el evento de transición a la
   * bitácora del lote (la ficha lo hace con applyConsequences).
   */
  // Cierre superado: otro dispositivo ya cerró la inoculación de este lote.
  // Se intenta leer el documento aceptado para decir quién y cuándo; sin
  // conexión o sin documento verificable queda pendiente y se reintenta al
  // volver la conexión. No depende de la etapa actual del lote.
  const VERIFIED_CLOSES_KEY='sdp_cierres_inoculacion_verificados';
  // Ids de las entradas de bitácora que este equipo escribió al pedir el
  // cierre de inoculación de cada lote; al verificarse superado se marcan.
  const CLOSE_ENTRIES_KEY='sdp_cierres_inoculacion_entradas_v1';
  const readCloseEntries=()=>{try{const v=JSON.parse(localStorage.getItem(CLOSE_ENTRIES_KEY)||'{}');return v&&typeof v==='object'?v:{};}catch(e){return {};}};
  // Marca sincronizada (se agrega a lifecycleEvents, que sube con arrayUnion):
  // todos los dispositivos ven el intento como intento y el cierre aceptado.
  const appendSupersededMarker=(loteId,accepted)=>{
    let lot=bitLotes.find(l=>l.id===loteId);
    try{lot=JSON.parse(localStorage.getItem('sdp_bit_lotes')||'[]').find(l=>l.id===loteId)||lot;}catch(e){}
    if(!lot) return;
    const uid=window.SetasFirebase?.auth?.currentUser?.uid||'operario_local';
    const id=`close_superseded:${loteId}:${uid}`;
    if((lot.lifecycleEvents||[]).some(e=>e.id===id)) return;
    const own=readCloseEntries()[loteId]||[];
    const marker={id,type:'close_attempt_superseded',batchId:loteId,eventId:'inoculate:'+loteId,supersededEntryIds:own,
      acceptedOperatorId:accepted.operatorId,acceptedOperatorName:accepted.name||null,acceptedAt:accepted.acceptedAt,
      operatorId:uid,at:new Date().toISOString()};
    updateBitLote(loteId,{lifecycleEvents:[...(lot.lifecycleEvents||[]),marker]});
  };
  const readVerifiedCloses=()=>{try{const v=JSON.parse(localStorage.getItem(VERIFIED_CLOSES_KEY)||'[]');return Array.isArray(v)?v:[];}catch(e){return [];}};
  const pendingCloseNoticeRef=useRef(new Set());
  const verifySupersededClose=async(loteId)=>{
    const remote=typeof window!=='undefined'?window.SetasRemoteSyncDB:null;
    const syncApi=typeof window!=='undefined'?window.SetasFieldEventSync:null;
    let doc=null;
    if(navigator.onLine!==false&&remote?.leerEventoAceptado){
      try{doc=await remote.leerEventoAceptado('inoculate:'+loteId);}catch(e){doc=null;}
    }
    if(doc&&syncApi?.verifyAcceptedClose?.(doc,loteId)){
      try{writeLocal(VERIFIED_CLOSES_KEY,JSON.stringify([...new Set([...readVerifiedCloses(),'inoculate:'+loteId])]));}catch(e){}
      const t=doc.acceptedAt;
      const d=t&&typeof t.toDate==='function'?t.toDate():new Date(t);
      const when=Number.isFinite(d?.getTime?.())?d.toLocaleString('es-CO',{timeZone:'America/Bogota',dateStyle:'medium',timeStyle:'short'}):String(t??'');
      // Nombre visible si lo conocemos (documento o trazas del lote); si no, uid.
      const lot=bitLotes.find(l=>l.id===loteId);
      const name=doc.operatorName||(lot?.traceEvents||[]).find(e=>e.actor?.uid===doc.operatorId&&e.actor?.name)?.actor.name;
      const who=name?`${name} (${doc.operatorId})`:doc.operatorId;
      appendSupersededMarker(loteId,{operatorId:doc.operatorId,name:name||null,acceptedAt:d&&Number.isFinite(d.getTime?.())?d.toISOString():String(t??'')});
      setNoticeDlg({title:'Cierre de inoculación',msg:`El cierre de inoculación ya lo registró ${who} el ${when}`});
      return true;
    }
    // El aviso pendiente se muestra una vez por sesión y lote.
    if(!pendingCloseNoticeRef.current.has(loteId)){
      pendingCloseNoticeRef.current.add(loteId);
      setNoticeDlg({title:'Cierre de inoculación',msg:'Cierre registrado en otro dispositivo · verificación pendiente'});
    }
    return false;
  };
  // Recorre la cola: cualquier cierre 'superseded' sin verificar se verifica,
  // venga de este intento o de uno asentado antes (otro arranque, reconexión).
  const verifyPendingCloses=async(db,uid)=>{
    const syncApi=window.SetasFieldEventSync;
    if(!syncApi?.supersededClosesToVerify) return;
    const pairs=await window.SetasFieldEventQueue.recoverEventsByAccount(db,uid);
    for(const loteId of syncApi.supersededClosesToVerify(pairs,readVerifiedCloses())) await verifySupersededClose(loteId);
  };
  // Al cargar y al volver la conexión: drena la cola de eventos de campo
  // (pendientes y en espera de reintento) y verifica cierres superados.
  useEffect(()=>{
    const drain=async()=>{
      const uid=window.SetasFirebase?.auth?.currentUser?.uid;
      if(!uid||!window.SetasFieldEventQueue) return;
      try{const db=await getFieldDb();await runFieldSync(db,uid,null,()=>{});await verifyPendingCloses(db,uid);}catch(e){}
    };
    // La sesión se resuelve después de montar: drenar también cuando llega.
    const onAuth=e=>{if(e?.detail?.authenticated===true) drain();};
    drain();
    window.addEventListener('online',drain);
    window.addEventListener('setas-auth-state',onAuth);
    return()=>{window.removeEventListener('online',drain);window.removeEventListener('setas-auth-state',onAuth);};
  },[]);

  const requestLotTransition=(lote,to,{from=null,reason=null,logged=false}={})=>{
    if(!lote||!workflow) return false;
    const origin=from||loteLifecycleState(lote);
    const label=s=>(batchSheetApi&&batchSheetApi.stateLabel?batchSheetApi.stateLabel(s):s);
    if(!workflow.canTransition(origin,to)){
      setNoticeDlg({title:'Cambio de etapa no permitido',msg:`${lote.codigo||lote.id} está en ${label(origin)} y no puede pasar a ${label(to)}.`});
      return false;
    }
    const uid=window.SetasFirebase?.auth?.currentUser?.uid||null;
    if(!uid&&lote.lifecycleState){
      setNoticeDlg({title:'Se necesita iniciar sesión',msg:`La etapa de ${lote.codigo||lote.id} ya la registra el servidor. Iniciar sesión para cambiarla.`});
      return false;
    }
    const event=logged?null:workflow.transitionEvent({batchId:lote.id,from:origin,to,operatorId:lote.operador||'operador-local',reason});
    const log=event?{lifecycleEvents:[...(lote.lifecycleEvents||[]),event]}:{};
    if(uid){
      if(event) updateBitLote(lote.id,log);
      enqueueFieldTransition(lote,origin,to);
    }else{
      updateBitLote(lote.id,{estado:batchSheetApi?.legacyEstadoFor?.(to)||to,...log});
    }
    return true;
  };

  // Un descarte aceptado por el servidor llega por la sincronización, no por
  // updateBitLote, así que las reservas held del lote se liberan aquí: si no,
  // un lote descartado en otro equipo bloquearía sus kilos para siempre.
  useEffect(()=>{
    const ledgerApi=typeof window!=='undefined'?window.SetasInventoryLedger:null;
    if(!ledgerApi) return;
    const descartados=new Set(bitLotes.filter(l=>loteLifecycleState(l)==='discarded').map(l=>l.id));
    if(!descartados.size) return;
    setInvReservas(prev=>{
      if(!prev.some(r=>r.status==='held'&&descartados.has(r.batchId))) return prev;
      const at=new Date().toISOString();
      let upd=prev;
      descartados.forEach(id=>{upd=ledgerApi.releaseForBatch(upd,id,{reason:'Lote de producción descartado',at});});
      try{writeLocal('sdp_inv_reservas',JSON.stringify(upd));}catch(e){}
      return upd;
    });
  },[bitLotes]);

  const enqueueContainerFieldTransition=async(bolsa,lote,from,to,reasonCode=null,notes=null)=>{
    const SHEET=typeof window!=='undefined'?window.SetasFieldActionSheet:null;
    const uid=window.SetasFirebase&&window.SetasFirebase.auth&&window.SetasFirebase.auth.currentUser
      ? window.SetasFirebase.auth.currentUser.uid : null;
    if(!SHEET||!uid||!SHEET.confirmContainerTransition) return;
    try{
      const db=await getFieldDb();
      const res=await SHEET.confirmContainerTransition({
        db,container:bolsa,batch:lote,from,to,accountId:uid,operatorId:uid,
        operatorRole:await getFieldOperatorRole(),
        expectedEntityRevision:Number.isInteger(bolsa?.revision)?bolsa.revision:0,
        expectedBatchRevision:Number.isInteger(lote?.revision)?lote.revision:0,
        confirmed:true,
        reasonCode,
        notes,
      });
      await runFieldSync(db,uid,res.event.id,()=>{});
    }catch(err){
      console.warn('[FieldEventV2] Container transition notice:', err.message);
    }
  };

  // Registra la acción elegida en la ficha vía la cascada real: declara TODAS
  // las consecuencias con actionConsequences (evento, cambios de bolsa, parche
  // del lote, transición y follow-ups) y las aplica de una sola vez con
  // applyConsequences, en vez de encadenar llamadas sueltas a mano.
  const commitSheetAction=(sheet,lote,action,payload={})=>{
    if(!batchSheetApi||!sheet) return false;
    try{
      const bolsasDelLote=bitBolsas.filter(b=>b.loteId===lote.id);
      const consequences=batchSheetApi.actionConsequences(sheet,action,payload,{
        role:operatorRole,operatorId:lote.operador||'operador-local',
        at:new Date().toISOString(),bolsas:bolsasDelLote,
      });
      const applied=batchSheetApi.applyConsequences(sheet,consequences,{log:lote.lifecycleEvents||[]});

      // El estado canónico lo escribe acceptFieldEvent, no el cliente: las reglas
      // protegen lifecycleState y revision precisamente para que dos operarios
      // sin señal no puedan avanzar el mismo lote sin que ninguna escritura vea
      // a la otra. Aquí sólo se persiste la bitácora local (log + batchPatch de
      // bolsas) y, si hubo transición, se encola vía el Field Event Queue como
      // antes — el estado cambia cuando el servidor la acepta.
      updateBitLote(lote.id,{lifecycleEvents:applied.log,...(applied.batchPatch||{})});

      // Aplicar bagUpdates: aquí es donde una bolsa pasa a 'aislada', etc.
      (applied.bagUpdates||[]).forEach(u=>updateBitBolsa(u.bagId,u.fields));
      (applied.bagUpdates||[]).forEach(u=>{
        const bolsa=bolsasDelLote.find(b=>b.id===u.bagId);
        if(bolsa&&u.fields&&u.fields.estado&&u.fields.estado!==bolsa.estado){
          enqueueContainerFieldTransition(bolsa,lote,bolsa.estado||'inoculated',u.fields.estado);
        }
      });

      if(consequences.transition){
        requestLotTransition(lote,consequences.transition,{from:sheet.state,logged:true});
      }

      // Si hubo transición, generar las tareas SOP del nuevo estado.
      if(consequences.transition&&taskEngine){
        const sopTasks=taskEngine.tasksFromTransition({
          batchId:lote.id,toState:consequences.transition,at:new Date().toISOString(),
        });
        mergeIntoTasks(sopTasks);
      }

      // Convertir followUps en tareas reales.
      if((applied.followUps||[]).length&&taskEngine){
        const followUpTasks=taskEngine.tasksFromFollowUps(applied.followUps,{
          objectId:lote.id,objectType:'batch',at:new Date().toISOString(),
        });
        mergeIntoTasks(followUpTasks);
      }

      // Cerrar las tareas que la acción cumple.
      if((consequences.completes||[]).length){
        const eventId=(applied.log[applied.log.length-1]||{}).id||consequences.event.id;
        completeBitTasks(consequences.completes,eventId);
      }


      // Verdadero para quien solo comprueba el éxito; lleva los ids nuevos.
      return {newEntryIds:applied.log.slice((lote.lifecycleEvents||[]).length).map(e=>e.id).filter(Boolean)};
    }catch(err){
      setNoticeDlg({title:'Acción no válida ahora',msg:err.message});
      return false;
    }
  };
  /**
   * Único lugar que solicita `inoculate`. Cierra solo si todas las bolsas
   * activas del lote tienen inoculación registrada y el lote sigue en
   * `cooling`. Puede llamarse muchas veces: la cola y el servidor deduplican
   * por `inoculate:<loteId>`, y aquí se recuerda lo ya solicitado en esta
   * sesión para no repetir la bitácora local. Devuelve true si solicitó.
   */
  const inoculationCloseRequestedRef=useRef(new Set());
  const inoculationCloseInFlightRef=useRef(new Set());
  const maybeCloseInoculation=async(lote,{bolsas=null,force=false,fromSync=false}={})=>{
    const traceApi=typeof window!=='undefined'?window.SetasBolsaTrace:null;
    if(!lote||!traceApi?.inoculationStatus) return false;
    if(loteLifecycleState(lote)!=='cooling') return false;
    if(!force&&inoculationCloseRequestedRef.current.has(lote.id)) return false;
    if(inoculationCloseInFlightRef.current.has(lote.id)) return false;
    const uid=window.SetasFirebase?.auth?.currentUser?.uid||null;
    // Llegada por sincronización: solo cierra el dispositivo que registró
    // inoculación en este lote, para que el autor del cierre sea quien inoculó.
    if(fromSync&&!(lote.traceEvents||[]).some(e=>e.type==='inoculacion'&&e.actor?.uid===(uid||'operario_local'))) return false;
    const bolsasDelLote=(bolsas||bitBolsas).filter(b=>b.loteId===lote.id);
    const status=traceApi.inoculationStatus(lote,bolsasDelLote);
    if(!status.complete) return false;
    const events=traceApi.project(lote,bolsasDelLote).history||[];
    const spawnLotId=lote.spawnLotId||(events.find(h=>h.type==='inoculacion'&&h.data?.spawnLotId)?.data.spawnLotId)||'';
    if(!spawnLotId){
      if(force) setNoticeDlg({title:'Falta el lote de semilla',msg:'Todas las bolsas activas están inoculadas, pero falta el lote de semilla usado. Regístralo para cerrar la inoculación.'});
      return false;
    }
    inoculationCloseInFlightRef.current.add(lote.id);
    try{
      // Si ya hay un cierre en la cola (de esta u otra sesión), no se repite
      // la bitácora local ni las tareas; conflict/rejected se rehace.
      if(uid&&window.SetasFieldEventQueue){
        try{
          const db=await getFieldDb();
          const same=(await window.SetasFieldEventQueue.recoverEventsByAccount(db,uid)).find(({event})=>event.id==='inoculate:'+lote.id);
          if(window.SetasFieldEventSync?.closeEntryAction?.(same)==='reuse'){inoculationCloseRequestedRef.current.add(lote.id);return false;}
        }catch(e){}
      }
      const conSemilla={...lote,spawnLotId};
      const sheet=buildSheetFor(conSemilla);
      if(!sheet) return false;
      if(spawnLotId!==lote.spawnLotId) updateBitLote(lote.id,{spawnLotId});
      const ok=commitSheetAction(sheet,conSemilla,'inoculate',{spawnLotId});
      if(ok){
        inoculationCloseRequestedRef.current.add(lote.id);
        // Las entradas nuevas de la bitácora local son las de este cierre.
        const mine=ok.newEntryIds||[];
        if(mine.length){try{const all=readCloseEntries();all[lote.id]=[...new Set([...(all[lote.id]||[]),...mine])];writeLocal(CLOSE_ENTRIES_KEY,JSON.stringify(all));}catch(e){}}
      }
      return !!ok;
    }finally{inoculationCloseInFlightRef.current.delete(lote.id);}
  };
  // Llegada por sincronización o cambio de estado de una bolsa (p. ej. a
  // contaminada): la última bolsa pendiente puede haber dejado de serlo.
  useEffect(()=>{
    bitLotes.forEach(l=>{maybeCloseInoculation(l,{fromSync:true}).catch(()=>{});});
  },[bitLotes,bitBolsas]);

  // Guarda un evento de trazabilidad de bolsa en el lote y lo encola.
  // Devuelve el lote actualizado.
  const saveLotTraceEvent=(lote,event)=>{
    let current;try{current=SetasPrototype.read(localStorage,'sdp_bit_lotes');const found=current.find(l=>l.id===lote.id);if(!found)throw Error('Lote no encontrado');current=current.map(l=>l.id===lote.id?{...l,traceEvents:[...(l.traceEvents||[]),event]}:l);writeLocal('sdp_bit_lotes',JSON.stringify(current));}catch(e){throw Error('No se pudo guardar la trazabilidad en este dispositivo.');}
    setBitLotes(current);
    encolarSync({type:'actualizarLote',key:'traza:'+lote.id+':'+event.id,args:[lote.id,{traceEvents:[event]}]});
    return current.find(l=>l.id===lote.id);
  };
  const traceActor=lote=>{const user=window.SetasFirebase?.auth?.currentUser;return {uid:user?.uid||'operario_local',name:user?.displayName||lote.operador||'Operario'};};

  // Inoculación desde escritorio. La fecha es dato de campo: nunca se escribe
  // sin confirmar. Abre un diálogo con fecha (hoy en Bogotá, editable),
  // bolsas pendientes (marcadas, desmarcables) y lote de semilla; Cancelar no
  // escribe nada. Después decide la ruta común de cierre.
  // Registrar bolsas en un lote ya creado (lotes antiguos o importados sin
  // bolsas). Confirma cantidad y peso; Cancelar no escribe nada.
  const [registrarBolsasDlg,setRegistrarBolsasDlg]=useState(null);
  const openRegistrarBolsas=(lote,motivo='')=>{
    const existentes=bitBolsas.filter(b=>b.loteId===lote.id).length;
    setRegistrarBolsasDlg({loteId:lote.id,existentes,motivo,cantidad:existentes?'':String(lote.numBolsas||''),peso:lote.pesoHumedo==null?'':String(lote.pesoHumedo),error:''});
  };
  const submitRegistrarBolsas=()=>{
    const d=registrarBolsasDlg;if(!d) return;
    const lote=bitLotes.find(l=>l.id===d.loteId);if(!lote){setRegistrarBolsasDlg(null);return;}
    let nuevas;
    try{nuevas=window.SetasBolsaTrace.buildAdditionalBolsas(lote,bitBolsas,d.cantidad===''?NaN:Number(d.cantidad),d.peso,Date.now());}
    catch(e){setRegistrarBolsasDlg({...d,error:e.message});return;}
    const todas=[...bitBolsas,...nuevas];
    try{SetasBitacora.persistCapture(localStorage,[['sdp_bit_bolsas',todas]]);}catch(e){setRegistrarBolsasDlg({...d,error:'No se pudo guardar. Libera espacio y reintenta.'});return;}
    setBitBolsas(todas);
    encolarSync({type:'guardarBolsas',key:'lote:'+lote.id+':bolsas:'+nuevas[0].id,args:[nuevas]});
    const total=todas.filter(b=>b.loteId===lote.id).length;
    if(Number(lote.numBolsas)!==total) updateBitLote(lote.id,{numBolsas:total});
    setRegistrarBolsasDlg(null);
    setNoticeDlg({title:'Bolsas registradas',msg:`Se registraron ${nuevas.length} bolsas (${nuevas[0].codigo} a ${nuevas[nuevas.length-1].codigo}). El lote tiene ${total} bolsas.`});
  };
  const [desktopInoc,setDesktopInoc]=useState(null);
  const inoculateFromDesktop=lote=>{
    const traceApi=window.SetasBolsaTrace;
    const bolsasDelLote=bitBolsas.filter(b=>b.loteId===lote.id);
    const before=traceApi.inoculationStatus(lote,bolsasDelLote);
    if(!before.activeIds.length){
      if(!bolsasDelLote.length){openRegistrarBolsas(lote,'0 de 0 inoculadas. Registra primero las bolsas del lote para poder inocular.');return;}
      setNoticeDlg({title:'Inoculación pendiente',msg:'0 de 0 inoculadas. Registra primero las bolsas del lote para poder inocular.'});
      return;
    }
    const hoy=new Date().toLocaleDateString('en-CA',{timeZone:'America/Bogota'});
    setDesktopInoc({loteId:lote.id,fecha:hoy,pendingIds:before.pendingIds,selected:[...before.pendingIds],spawnLotId:lote.spawnLotId||'',error:''});
  };
  const submitDesktopInoc=async()=>{
    const dlg=desktopInoc;if(!dlg) return;
    const traceApi=window.SetasBolsaTrace;
    const lote=bitLotes.find(l=>l.id===dlg.loteId);if(!lote){setDesktopInoc(null);return;}
    const spawnLotId=String(dlg.spawnLotId||'').trim();
    if(!spawnLotId){setDesktopInoc({...dlg,error:'Registra el lote de semilla usado.'});return;}
    if(dlg.pendingIds.length&&!dlg.selected.length){setDesktopInoc({...dlg,error:'Selecciona al menos una bolsa.'});return;}
    let updated={...lote,spawnLotId};
    if(dlg.selected.length){
      try{
        const event=traceApi.makeEvent({type:'inoculacion',bagIds:dlg.selected,actor:traceActor(lote),data:{fecha:dlg.fecha,spawnLotId},loteCodigo:lote.codigo||lote.id});
        updated={...saveLotTraceEvent(lote,event),spawnLotId};
      }catch(err){setDesktopInoc({...dlg,error:err.message});return;}
    }
    if(spawnLotId!==lote.spawnLotId) updateBitLote(lote.id,{spawnLotId});
    setDesktopInoc(null);
    const bolsasDelLote=bitBolsas.filter(b=>b.loteId===lote.id);
    const ok=await maybeCloseInoculation(updated,{force:true});
    if(!ok){
      const st=traceApi.inoculationStatus(updated,bolsasDelLote);
      if(!st.complete) setNoticeDlg({title:'Inoculación pendiente',msg:`${st.inoculatedIds.length} de ${st.activeIds.length} inoculadas. El lote avanza cuando todas las bolsas activas estén inoculadas.`});
    }
  };

  const runBatchAction=(action,lote,sheet=null)=>{
    // Toda acción de campo opera sobre un lote concreto: fijarlo primero evita
    // que la captura aterrice en el lote que quedó abierto de la ronda anterior.
    if(lote&&lote.id!==bitActiveLoteId) setBitActiveLoteId(lote.id);
    if(action==='harvest'){
      const bolsa=bitBolsas.find(b=>b.loteId===lote.id&&b.estado==='sana');
      openHarvestCapture({bolsaId:bolsa?.id||'',loteId:lote.id,codigo:bolsa?.codigo||'',flush:1,fecha:new Date().toISOString().split('T')[0],pesoFresco:'',calidad:'',observaciones:''});
      setShowBitCosecha(true);return;
    }
    if(action==='advance_stage'){
      // La ficha decide el destino a partir de la máquina de estados; el avance
      // sólo ocurre si la transición es válida y no hay un bloqueo declarado.
      const activeSheet=sheet||buildSheetFor(lote);
      if(activeSheet&&commitSheetAction(activeSheet,lote,'advance_stage')) return;
      const from=loteLifecycleState(lote);
      const to=(workflow?.DEFAULT_TRANSITIONS?.[from]||[])[0];
      if(to) requestLotTransition(lote,to,{from});
      return;
    }
    if(action==='prepare_mix'){
      setReleaseBatchId(lote.id);
      return;
    }
    if(action==='close_batch'){
      // Cerrar es terminal: 'closed' no tiene transiciones de salida. Se
      // confirma con las bolsas que aún están en pie a la vista, porque
      // finalizar con bolsas sanas sin cosechar suele ser un error de dedo.
      const activeSheet=sheet||buildSheetFor(lote);
      const enPie=bitBolsas.filter(b=>b.loteId===lote.id&&b.estado==='sana').length;
      setConfirmDlg({
        title:'Finalizar lote',
        msg:`¿Cerrar ${lote.codigo||lote.id}? El lote queda cerrado y no admite más acciones de campo.`+(enPie>0?` Quedan ${enPie} bolsa${enPie===1?'':'s'} sana${enPie===1?'':'s'} sin cosechar.`:''),
        danger:enPie>0,
        confirmLabel:'Finalizar',
        onConfirm:()=>{ if(activeSheet) commitSheetAction(activeSheet,lote,'close_batch'); },
      });
      return;
    }
    // Tratamiento térmico e inoculación caían en el aviso genérico del final y
    // no registraban nada: el botón principal de la ficha no movía el lote.
    if(action==='start_thermal_treatment'||action==='complete_thermal_treatment'){
      commitSheetAction(sheet||buildSheetFor(lote),lote,action);
      return;
    }
    if(action==='inoculate'){
      if(isMobileViewport){setTraceInoculationRequest({loteId:lote.id,nonce:Date.now()});return;}
      // El escritorio solo guarda el lote de semilla: el cierre lo decide
      // maybeCloseInoculation según las bolsas activas inoculadas.
      inoculateFromDesktop(lote);
      return;
    }
    if(action==='close'){requestLotTransition(lote,'closed');return;}
    if(action==='discard'){
      requestLotTransition(lote,'discarded',{reason:'Descarte manual de lote'});
      return;
    }
    if(action==='move'){
      const activeSheet=sheet||buildSheetFor(lote);
      const actualId=lote.sala||lote.ubicacion||'';
      setMoveDlg({
        loteCodigo:lote.codigo||lote.id,
        currentRoomId:actualId,
        currentRoomName:(ROOMS_CONFIG[actualId]||{}).name||actualId,
        rooms:Object.values(ROOMS_CONFIG),
        onSelect:(salaDestinoId)=>{
          // La cascada escribe el evento inmutable y el parche `sala` del lote;
          // seguir el lote hasta el panel de clima de su nueva sala es
          // consecuencia de haberlo movido, no el movimiento en sí.
          if(activeSheet&&commitSheetAction(activeSheet,lote,'move',{salaDestinoId})){
            setSelectedClimateRoom(salaDestinoId);
          }
        },
      });
      return;
    }
    // Inspección, colonización y evidencia fotográfica se capturan sobre la
    // bolsa, que es donde viven el %, la fecha y la foto.
    if(action==='inspection'||action==='colonization'||action==='photo'){goBitTab('bit_bolsas',true);return;}
    if(action==='contamination'){
      openContaminationTriage(lote.id);
      return;
    }
    setNoticeDlg({title:actionLabel[action]||'Acción de lote',msg:'Esta captura conserva el flujo operativo existente del lote.'});
  };
  // ── Piezas de telemetría en vivo, compartidas por el cockpit ───────────────
  // Se definen una vez y solo se montan en el Tablero de Control. TodayV2 is a
  // dormant implementation, so mounting the strip there would invite a second
  // operational criterion if it is ever restored.
  // Estado del puente en vivo: transporte activo, frescura y recordatorio de
  // que el CO₂ que se está mostrando ya viene compensado por altitud.
  const LiveTelemetryStatusBar=()=>(
      <div className="live-telemetry-status" data-testid="live-telemetry-status">
        <span className={`live-telemetry-dot live-telemetry-dot--${liveTelemetry.status.connectivity}`} aria-hidden="true"></span>
        <span className="live-telemetry-status__label">
          Telemetría · {LIVE_CONNECTIVITY_LABEL[liveTelemetry.status.connectivity]||'—'}
        </span>
        {liveTelemetry.status.activeSource && (
          <span className="live-telemetry-status__source">vía {liveTelemetry.status.activeSource}</span>
        )}
        <span className="live-telemetry-status__alt" title="Los sensores NDIR subestiman el CO₂ ~26 % a esta altitud; el puente corrige cada lectura antes de evaluarla.">
          CO₂ compensado · {liveTelemetry.status.altitudeM||2600} msnm
        </span>
        <button ref={iotHubTriggerRef} className="os-action live-telemetry-status__cfg" type="button" onClick={()=>setShowIoTHub(true)}>
          Configurar
        </button>
      </div>
  );

  // Alertas de umbral accionables AHORA (ya filtradas por dwell e histéresis).
  // Van antes de la cola de trabajo: una cámara fuera de banda gana a
  // cualquier tarea planificada del turno.
  const LiveAlertsSection=()=>(
    <React.Fragment>
        {liveTelemetry.alerts.length>0 && (
          <section className="os-live-alerts" data-testid="hoy-live-alerts">
            <div className="os-section-head">
              <h2>Alertas de cámara en vivo</h2>
              <span>{liveTelemetry.alerts.length}</span>
            </div>
            {liveTelemetry.alerts.slice(0,6).map(a=>(
              <div key={a.key} className={`os-live-alert os-live-alert--${a.severity}`} data-severity={a.severity}>
                <span className="os-live-alert__dot" aria-hidden="true"></span>
                <div className="os-live-alert__body">
                  <div className="os-live-alert__title">
                    {(ROOMS_CONFIG[a.roomId]||{}).name||a.roomId} · {a.metricLabel}
                  </div>
                  <div className="os-live-alert__meta">{a.msg}</div>
                </div>
                <div className="os-live-alert__side">
                  <span className="os-live-alert__age">{liveAgeLabel(a.ageMs)}</span>
                  <button className="os-action" type="button"
                    onClick={()=>{ setSelectedClimateRoom(a.roomId); goTab('clima'); }}>
                    {a.action}
                  </button>
                </div>
              </div>
            ))}
            {liveTelemetry.alerts.length>6 && (
              <div className="os-live-alerts__more">+{liveTelemetry.alerts.length-6} alerta{liveTelemetry.alerts.length-6===1?'':'s'} más en Cámaras</div>
            )}
          </section>
        )}
    </React.Fragment>
  );

  // Micro-tarjetas de telemetría ambiental por sala. A missing value remains
  // visibly missing; a reference reading must never impersonate a sensor.
  const LiveClimateStrip=()=>(
      <div className="today-climate-strip" data-testid="today-climate-strip">
        {Object.values(ROOMS_CONFIG).map(r => {
          const climateMath = typeof window !== 'undefined' ? window.SetasClimate : null;
          const live = liveTelemetry.roomLive(r.id);
          const sample = (live && live.sample) || {};
          const isLive = (metric) => Number.isFinite(sample[metric]);
          const isFresh = (metric) => isLive(metric) && live && live.freshMetrics && live.freshMetrics[metric] === true;
          const t = isLive('temperature_c') ? sample.temperature_c : null;
          const rh = isLive('rh_pct') ? sample.rh_pct : null;
          const co2 = isLive('co2_ppm') ? sample.co2_ppm : null;
          const anyLive = isLive('temperature_c') || isLive('rh_pct') || isLive('co2_ppm');
          const completeLive = isLive('temperature_c') && isLive('rh_pct') && isLive('co2_ppm');
          const completeFresh = isFresh('temperature_c') && isFresh('rh_pct') && isFresh('co2_ppm');
          const vpd = climateMath && t != null && rh != null ? climateMath.calcVPD(t, rh) : null;
          const roomAlerts = liveTelemetry.roomAlerts(r.id);
          // An actual threshold alert always wins. Completeness and freshness
          // only decide whether an otherwise healthy room can say "En rango".
          const { severity, badge, statusClass } = liveClimatePresentation({
            hasAnyLive: anyLive, completeFresh, alerts: roomAlerts,
          });
          const formatMetric = (value, unit, decimals=1) => value == null ? `— ${unit}` : `${Number(value).toFixed(decimals)} ${unit}`;

          return (
            <button
              type="button"
              key={r.id}
              className={`today-climate-card ${severity === 'critical' ? 'os-alert-row--critical' : ''} ${anyLive ? 'today-climate-card--live' : 'today-climate-card--missing'}`}
              onClick={() => { setSelectedClimateRoom(r.id); goTab('clima'); }}
              aria-label={`${r.name}: ${badge}. ${anyLive ? 'Abrir telemetría de la cámara' : 'Sin telemetría conectada; abrir configuración de cámara'}`}
              title={anyLive ? 'Ver telemetría y curvas en vivo' : 'Sin telemetría conectada'}
            >
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <span style={{fontFamily:'var(--font-display)',fontSize:13,fontWeight:700,color:'var(--ink-0)'}}>
                  {r.name}
                </span>
                <span className={`fos-status ${statusClass}`}>
                  <span className="fos-status__dot" aria-hidden="true"></span>
                  {badge}
                </span>
              </div>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',fontFamily:'var(--font-num)',fontSize:14,color:'var(--ink-0)',marginTop:4}}>
                <span>{formatMetric(t, '°C')}</span>
                <span>{formatMetric(rh, '%')}</span>
                <span>{formatMetric(co2, 'ppm', 0)}</span>
                <span style={{fontSize:11,fontFamily:'var(--font-mono)',color:'var(--ink-2)'}}>VPD {vpd!=null?`${vpd} kPa`:'— kPa'}</span>
              </div>
              {/* La procedencia del número es parte del número: un valor de demo
                  presentado como medición vale menos que no mostrar nada. */}
              <div className="today-climate-card__prov">
                {anyLive
                  ? `${completeFresh ? liveAgeLabel(live.ageMs) : 'lectura parcial o vencida'} · ${(sample.sources||[]).join(' + ')||'en vivo'}`
                  : 'sin telemetría conectada · sin lectura'}
              </div>
              {live && live.health && live.health.overallStatus !== 'offline' && (
                <div className="today-climate-card__health" style={{display:'flex',gap:6,alignItems:'center',flexWrap:'wrap',fontSize:11,fontFamily:'var(--font-mono)',marginTop:4,padding:'3px 6px',background:'var(--paper-1)',borderRadius:'var(--r-xs,2px)',border:'1px solid var(--border-hairline)'}}>
                  <span style={{fontWeight:700,color:live.health.overallStatus==='healthy'?'var(--status-ok)':live.health.overallStatus==='stale'?'var(--ink-2)':'var(--accent-terracotta)'}}>
                    {live.health.overallStatus==='healthy'?'● Confiable':`▲ ${live.health.overallStatus.toUpperCase()}`}
                  </span>
                  {live.health.metrics && Object.entries(live.health.metrics).filter(([_,m])=>m.value!=null).map(([mKey,m])=>(
                    <span key={mKey} style={{color:'var(--ink-2)'}}>
                      {mKey==='temperature_c'?'T':mKey==='rh_pct'?'HR':mKey==='co2_ppm'?'CO₂':mKey}: {m.description}
                    </span>
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </div>
  );

  // Datos del proceso del lote (antes en una ficha heredada que no se renderizaba).
  // Muestra solo lo que la ficha no muestra ya; un dato ausente se rotula como no
  // registrado en vez de imprimir "undefined" o "?".
  const renderProcessData=(lote,{mobile=false}={})=>{
    const num=v=>{if(v==null||v==='') return null;const n=Number(String(v).replace(',','.'));return Number.isFinite(n)?n:null;};
    const f=(v,d=1)=>v.toLocaleString('es-CO',{maximumFractionDigits:d});
    const hum=num(lote.humedad),ph=num(lote.phMedido),den=num(lote.densidadKgL);
    const ps=num(lote.esterilPsig),tc=num(lote.esterilTempC),mn=num(lote.esterilMin);
    const ster=[ps!=null&&`${f(ps)} psig`,tc!=null&&`${f(tc)} °C`,mn!=null&&`${f(mn,0)} min`].filter(Boolean).join(' · ');
    const txt=v=>(v!=null&&String(v).trim())?String(v).trim():null;
    const rows=[['Cepa / proveedor',txt(lote.cepa)],['Tratamiento',txt(lote.tratamiento)],['Humedad objetivo',hum!=null?`${f(hum)} %`:null],['pH tras mezcla',ph!=null?f(ph):null],['Densidad',den!=null?`${f(den,2)} kg/L`:null],['Esterilización',ster||null],['Objetivo',txt(lote.objetivo)]];
    const notas=txt(lote.notas);
    return <section className="os-detail-panel" data-testid="batch-process-data" style={{marginTop:mobile?14:12}}>
      <h2>Datos del proceso</h2>
      <dl style={{margin:0}}>{rows.map(([lb,v])=>(<div key={lb} style={{display:'flex',gap:8,padding:'3px 0',borderBottom:'1px solid var(--paper-300)'}}>
        <dt style={{fontFamily:'var(--font-body)',fontWeight:700,fontSize:'var(--text-sm)',color:'var(--ink-700)',width:140,flexShrink:0}}>{lb}</dt>
        <dd style={{margin:0,fontFamily:'var(--font-mono)',fontSize:'var(--text-sm)',color:v?'var(--ink-900)':'var(--ink-500)'}}>{v||'no registrado'}</dd></div>))}</dl>
      {notas&&<p style={{margin:'8px 0 0',fontFamily:'var(--font-body)',fontSize:'var(--text-sm)',color:'var(--ink-700)'}}><b>Notas:</b> {notas}</p>}
    </section>;
  };

  // Calendario de producción del lote (harvest-calendar.js › buildProductionCalendar).
  // Solo se muestra si la especie tiene perfil; sin fecha de inoculación explica
  // qué falta en vez de inventar fechas. Todo es heurístico y se rotula así.
  const renderProductionCalendar=(lote,{mobile=false}={})=>{
    const HC=typeof window!=='undefined'?window.SetasHarvestCalendar:null;
    if(!HC||typeof HC.buildProductionCalendar!=='function') return null;
    let cal;try{cal=HC.buildProductionCalendar(lote,{today:new Date()});}catch(e){return null;}
    if(!cal||!cal.supported) return null;
    const fmt=d=>{if(!d) return '—';const [,m,dd]=d.split('-');return `${dd}/${m}`;};
    const fmtFull=d=>d?d.split('-').reverse().join('/'):'—';
    if(!cal.ok){
      return <section className="os-detail-panel" data-testid="batch-production-calendar" data-calendar-status="sin-fecha" style={{marginTop:mobile?14:12}}>
        <h2>Calendario</h2>
        <p className="os-v2-empty" style={{margin:0}}>{cal.message} Edite el lote y registre la inoculación.</p>
      </section>;
    }
    const totalDays=cal.stages[cal.stages.length-1].dayTo+1;
    const stageColor=id=>id==='incubacion'?'var(--paper-300)':id==='maduracion'?'var(--ochre-200)':id==='induccion'?'var(--ochre-700)':id.startsWith('oleada')?'var(--moss-600)':'var(--moss-200)';
    const overlaps=(()=>{try{
      const others=(Array.isArray(bitLotes)?bitLotes:[]).filter(l=>l&&l.id!==lote.id&&['Cerrado','cerrado','closed','descartado','discarded'].indexOf(l.estado||l.lifecycleState)<0);
      const r=HC.detectRoomOverlaps([lote,...others],{today:new Date()});
      return r.conflicts.filter(c=>c.lotIds.includes(lote.id));
    }catch(e){return [];}})();
    const nameOf=id=>{const l=(Array.isArray(bitLotes)?bitLotes:[]).find(x=>x.id===id);return l?l.codigo:id;};
    const next=cal.nextTasks.slice(0,5);
    return <section className="os-detail-panel" data-testid="batch-production-calendar" data-calendar-status="ok" style={{marginTop:mobile?14:12}}>
      <h2>Calendario</h2>
      <p style={{margin:'4px 0 10px',fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--ink-500)'}} data-testid="calendar-provenance">
        {cal.provenance.label} · fechas nominales desde la inoculación ({fmtFull(cal.inoculation)}), día {cal.daysSinceInoculation}
      </p>
      <div role="img" aria-label={`Línea de tiempo: ${cal.stages.map(s=>`${s.label} ${fmt(s.start)}–${fmt(s.end)}`).join('; ')}`} data-testid="calendar-timeline" style={{display:'flex',height:18,border:'1px solid var(--border-heavy)',overflow:'hidden'}}>
        {cal.stages.map(s=>(<div key={s.id} title={`${s.label}: ${fmtFull(s.start)} → ${fmtFull(s.end)}`} style={{flex:`${s.dayTo-s.dayFrom+1} 0 0`,minWidth:2,background:stageColor(s.id),outline:s.status==='en_curso'?'2px solid var(--ink-900)':'none',outlineOffset:-2,borderRight:'1px solid var(--paper-50)'}}/>))}
      </div>
      <ol style={{listStyle:'none',margin:'8px 0 0',padding:0,display:'grid',gridTemplateColumns:'1fr',gap:'2px'}} data-testid="calendar-stages">
        {cal.stages.map(s=>(<li key={s.id} data-stage-status={s.status} style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:s.status==='pasada'?'var(--ink-500)':'var(--ink-900)',fontWeight:s.status==='en_curso'?700:400}}>
          {s.label}: {fmt(s.start)}–{fmt(s.end)}{s.status==='en_curso'?' · en curso':''}{s.bandDays?` · banda ${s.bandDays[0]}–${s.bandDays[1]} d`:''}
        </li>))}
      </ol>
      <p style={{margin:'10px 0 4px',fontFamily:'var(--font-body)',fontSize:'var(--text-sm)'}} data-testid="calendar-first-harvest">
        <b>1ª cosecha esperada:</b> {fmtFull(cal.firstHarvest.expectedDate)} (día {cal.firstHarvest.nominalDays}); <b>banda de incertidumbre</b> {fmtFull(cal.firstHarvest.earliest)} – {fmtFull(cal.firstHarvest.latest)} ({cal.firstHarvest.bandDays[0]}–{cal.firstHarvest.bandDays[1]} d, rango de literatura, no calibrado).
      </p>
      <h3 style={{margin:'12px 0 2px',fontFamily:'var(--font-body)',fontSize:'var(--text-sm)',fontWeight:800,letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-800)'}}>Próximas tareas</h3>
      {next.length===0?<p className="os-v2-empty" style={{margin:0}}>No quedan tareas en el calendario.</p>:
        <div data-testid="calendar-next-tasks">{next.map(t=>(
          <div className="os-event-row" key={t.id}>
            <span className="os-task-marker" aria-hidden="true"></span>
            <div><div className="os-event-row__title">{t.label}</div>
              <div className="os-event-row__meta">{fmtFull(t.date)}{t.endDate?` – ${fmtFull(t.endDate)}`:''}{t.windowStart?` (ventana ${fmt(t.windowStart)}–${fmt(t.windowEnd)})`:''} · {t.daysFromToday===0?'hoy':t.daysFromToday>0?`en ${t.daysFromToday} d`:`hace ${-t.daysFromToday} d`}</div></div>
          </div>))}</div>}
      {overlaps.length>0&&<div data-testid="calendar-overlaps" role="status" style={{marginTop:8,fontFamily:'var(--font-body)',fontSize:'var(--text-sm)',color:'var(--ochre-700)'}}>
        {overlaps.map((c,i)=>(<div key={i}>{c.tipo==='capacidad'?'Capacidad excedida':c.tipo==='sala'?'Misma sala y etapa':'Fructificación simultánea'}{c.sala?` · ${c.sala}`:c.salaNoAsignada?' · sala sin asignar':''} con {c.lotIds.filter(x=>x!==lote.id).map(nameOf).join(', ')}: {fmt(c.from)}–{fmt(c.to)} ({c.dias} d)</div>))}
      </div>}
    </section>;
  };

  // TodayV2 (la pantalla "Hoy" con buckets crítico/vencido/ahora) nunca se
  // montaba en ningún return: era exactamente el mismo cálculo de vencimientos
  // fabricados que el cockpit real ya no usa (ver operationalQueue arriba,
  // ahora derivado de taskEngine.buildTodayFromTasks). Un arnés que monta la
  // app de verdad lo confirmó: se elimina en vez de dejarlo como código muerto.
  const BatchDetailV2=({lote})=>{
    const stats=calcLoteStats(lote.id);
    const sheet=buildSheetFor(lote);
    const state=sheet?sheet.state:loteLifecycleState(lote);
    const isAdmin=props.isAdmin===true||props.isAdmin==='true';
    // Las acciones salen de la ficha (estado + permisos + bloqueos). Sin la ficha
    // se cae a la máquina de estados desnuda, nunca a un menú genérico.
    const actions=sheet?sheet.actions:(workflow?workflow.validActions(state,operatorRole).map(a=>({action:a,label:actionLabel[a]||a,blockedBy:null})):[]);
    const bolsas=bitBolsas.filter(b=>b.loteId===lote.id);const cosechas=bitCosechas.filter(c=>c.loteId===lote.id);
    const events=sheet
      ?sheet.timeline.map((e,i)=>({id:e.eventId||e.bagId||e.cosechaId||`${e.type}-${i}`,title:e.title,meta:[e.at,e.meta].filter(Boolean).join(' · '),kind:e.provenance}))
      :[...cosechas.map(c=>({id:c.id,title:`Cosecha · flush ${c.flush}`,meta:`${c.fecha} · ${c.pesoFresco} g`,kind:'measured'})),...bolsas.filter(b=>b.col100).map(b=>({id:b.id,title:`Colonización completa · ${b.codigo}`,meta:b.col100,kind:'manual'}))];
    return <article className="os-batch-detail-v2" data-testid="ux-v2-batch-detail" data-batch-state={state} data-batch-completeness={sheet?sheet.completenessPct:null}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10,gap:8,flexWrap:'wrap'}}>
        <button className="os-action os-detail-back" type="button" onClick={()=>goBitTab('bit_dash')}>Volver a lotes</button>
        <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
          <button className="os-action" type="button" onClick={()=>goBitTab('bit_bolsas',true)}>Ver tabla de bolsas</button>
          <button className="os-action" type="button" data-testid="btn-field-action-sheet" onClick={()=>{setQrSelectedLoteId(lote.id);setShowFieldActionModal(true);}} style={{display:'flex',alignItems:'center',gap:6,fontWeight:600}} title="Abrir hoja de acción de campo para registrar transiciones de estado"><AppIcon name="clipboard" size={13} color="var(--accent-olive)" /> Hoja de Acción (QR)</button>
          <button className="os-action" type="button" onClick={()=>setPublicTraceModalLoteId(lote.id)} style={{display:'flex',alignItems:'center',gap:6}} title="Ver ficha pública de trazabilidad botánica"><AppIcon name="globe" size={13} color="var(--moss-700)" /> Ver Ficha Pública QR</button>
          <button className="os-action" type="button" onClick={()=>openThermalForLote(lote.id)} style={{display:'flex',alignItems:'center',gap:6}}><AppIcon name="print" size={13} /> Imprimir Etiquetas Térmicas</button>
        </div>
      </div>
      <header className="os-batch-header" data-testid="active-lote" data-lote-id={lote.id}><div className="os-batch-header__top"><div><div className="os-batch-header__code">{sheet?sheet.code:lote.codigo}</div><div className="os-batch-header__species">{lote.especie}{lote.especieCientifico&&<> · <i>{lote.especieCientifico}</i></>}</div></div><span className="os-lifecycle-state" style={{borderTopColor:lifecycleColor[state]||'var(--text-metadata)',color:lifecycleColor[state]||'var(--text-metadata)'}}>{sheet?sheet.stateLabel:(lifecycleLabel[state]||state)}</span></div>
        <div className="os-batch-header__meta">
          {sheet&&sheet.daysInStage!=null&&<span>Día {sheet.daysInStage} en {sheet.stateLabel.toLowerCase()}</span>}
          <span>{sheet?`Sala ${sheet.room?sheet.room.name:'sin asignar'}`:(lote.sala||'Sala sin asignar')}</span>
          <span>{sheet?`${sheet.bagsActive}/${sheet.bagsTotal} bolsas activas`:`${lote.numBolsas} bolsas`}</span>
          <span>Inoculación {lote.fechaInoculacion}</span>
          {/* Si el lote guardó snapshot de producción, la ficha muestra lo que
              de verdad se usó —código, versión y estado— aunque la receta haya
              cambiado después. Los lotes anteriores al versionado no tienen
              snapshot y conservan lo de siempre: no se les inventa una versión. */}
          <span data-testid="batch-recipe-label">{(()=>{
            const lc=typeof window!=='undefined'?window.SetasRecipeLifecycle:null;
            if(lc&&lote.recipeSnapshot){ try{ return lc.describeSnapshot(lote.recipeSnapshot); }catch(e){} }
            return sheet&&sheet.recipe?`${sheet.recipe.name||sheet.recipe.id}${sheet.recipe.version?` v${sheet.recipe.version}`:''}`:(lote.recipeRef?.name||'Receta sin vincular');
          })()}</span>
          <span>{sheet&&sheet.spawnLot&&sheet.spawnLot.id?`Semilla ${sheet.spawnLot.id}`:'Semilla sin vincular'}</span>
          {sheet&&sheet.consumedInventory.length>0&&<span>{sheet.consumedInventory.length} lote(s) de insumo</span>}
          {sheet&&<span title="Porcentaje de vínculos por id resueltos: receta, sala, semilla, inventario, cosechas y eventos">Trazabilidad {sheet.completenessPct}%</span>}
        </div>
        <div className="os-batch-header__next"><span className="os-batch-header__next-label">Siguiente acción válida</span><span className="os-batch-header__next-value">{(sheet&&sheet.nextAction&&sheet.nextAction.label)||actionLabel[actions[0]&&actions[0].action]||'Sin acciones pendientes'}</span></div></header>
      <PeritoContextPanel lote={lote} sheet={sheet} onAction={a=>runBatchAction(a,lote,sheet)} />
      {sheet&&(sheet.blocks.length>0||sheet.anomalies.length>0)&&(
        <section className="os-detail-panel" data-testid="batch-blocks" style={{marginBottom:12}}>
          <h2>Bloqueos y anomalías</h2>
          {sheet.anomalies.map((a,i)=>(
            <div className="os-event-row" key={`anom-${i}`}>
              <span className="os-task-marker" aria-hidden="true"></span>
              <div><div className="os-event-row__title">{a.severity==='critical'?'Crítico':'Atención'} · {a.detail}</div><div className="os-event-row__meta">{a.kind}</div></div>
            </div>
          ))}
          {sheet.blocks.map(b=>(
            <div className="os-event-row" key={b.code}>
              <span className="os-task-marker" aria-hidden="true"></span>
              <div><div className="os-event-row__title">Bloqueo · {b.detail}</div><div className="os-event-row__meta">{b.code}</div></div>
            </div>
          ))}
        </section>
      )}
      <div className="os-metric-grid"><div className="os-metric"><span className="os-metric__label">Bolsas sanas</span><span className="os-metric__value">{stats?`${stats.bolsasSanas}/${stats.numBolsas}`:'—'}</span><span className="sdp-provenance" data-provenance="calculated">Calculado</span></div><div className="os-metric"><span className="os-metric__label">Contaminación</span><span className="os-metric__value">{stats?stats.contPct.toFixed(0)+'%':'—'}</span><span className="sdp-provenance" data-provenance="calculated">Calculado</span></div><div className="os-metric"><span className="os-metric__label">Cosechado</span><span className="os-metric__value">{stats?stats.totalFresco.toFixed(3)+' kg':'—'}</span><span className="sdp-provenance" data-provenance="measured">Medido</span></div></div>
      {renderProcessData(lote)}
      {renderProductionCalendar(lote)}
      {stats&&(
        <section className="os-finance-panel" data-testid="batch-financial-closure">
          <div className="os-finance-header">
            <div>
              <span className="os-finance-title"><AppIcon name="scale" size={14} style={{marginRight:6}} /> Economía de referencia y rendimiento registrado</span>
              <div style={{fontFamily:'var(--font-sans)',fontSize:11,color:'var(--ink-1)',marginTop:2}}>
                Valores estimados · Precio de referencia: ${Math.round(stats.precioVentaKg).toLocaleString('es-CO')} COP/kg
              </div>
            </div>
            {stats.totalFresco>0&&(
              <span style={{fontFamily:'var(--font-mono)',fontSize:11,fontWeight:700,padding:'2px 8px',borderRadius:2,background:stats.margenRealTotal>=0?'var(--moss-200)':'var(--coral-100)',color:stats.margenRealTotal>=0?'var(--moss-700)':'var(--coral-700)'}}>
                {stats.margenRealTotal>=0?'+':''}${Math.round(stats.margenRealTotal).toLocaleString('es-CO')} ({stats.margenRealPct.toFixed(1)}% margen estimado)
              </span>
            )}
          </div>
          <p>Los precios de referencia no son gastos ni ventas registrados. Costos documentados: {stats.economics?.costComplete?'$'+stats.economics.recordedCostCop.toLocaleString('es-CO'):'incompletos'}. Ventas registradas: {stats.economics?.recordedRevenueCop!=null?'$'+stats.economics.recordedRevenueCop.toLocaleString('es-CO'):'sin registros'}.</p>
          <div className="os-finance-grid">
            <div className="econ-metric-box">
              <span className="econ-metric-label">Costo estimado</span>
              <span className="econ-metric-value">${Math.round(stats.costoIncurridoTotal).toLocaleString('es-CO')}</span>
              <span className="econ-metric-sub">${Math.round(stats.costoIncurridoPorBolsa).toLocaleString('es-CO')} / bolsa ({stats.numBolsas} bolsas)</span>
            </div>
            <div className="econ-metric-box">
              <span className="econ-metric-label">Valor estimado de cosecha</span>
              <span className="econ-metric-value">${Math.round(stats.ingresoRealTotal).toLocaleString('es-CO')}</span>
              <span className="econ-metric-sub">{stats.totalFresco.toFixed(2)} kg hongo fresco</span>
            </div>
            {(()=>{const ev=window.SetasEbForecast?window.SetasEbForecast.evaluateForecast(lote,cosechas):null;const f=ev?.forecast;return(
            <div className="econ-metric-box" data-testid="lote-eb-forecast" data-forecast-status={ev?ev.status:'sin-modulo'}>
              <span className="econ-metric-label">Pronóstico del Perito al crear</span>
              <span className="econ-metric-value">{f?`${f.shown.central}%`:'—'}</span>
              <span className="econ-metric-sub">{ev?.reason==='invalid-forecast'?'Pronóstico incompleto o inválido. Revisa el registro.':!f?'Sin pronóstico registrado':`rango ${f.shown.low}–${f.shown.high}% · ${f.modelVersion} · `+(ev.status==='evaluado'?`real ${ev.actualEB.toFixed(0)}% · error ${ev.errorAbs.toFixed(0)} pts · ${ev.inBand?'dentro':'fuera'} del rango · ${ev.prospectiveEligible?'cronología verificada externamente':'comparación retrospectiva, sin cronología verificable'}`
                :ev.reason==='future-forecast'?'pronóstico con fecha futura, revisar registro'
                :ev.reason==='future-outcome'?'resultado posterior al corte, pendiente de evaluación':'real: pendiente de cierre')}</span>
            </div>);})()}
            <div className="econ-metric-box">
              <span className="econ-metric-label">EB Real vs Estimada</span>
              <span className="econ-metric-value">{stats.be!=null?stats.be.toFixed(0)+'%':'—'}</span>
              <span className="econ-metric-sub">{stats.varianzaEB!=null?`${stats.varianzaEB>=0?'+':''}${stats.varianzaEB.toFixed(1)}% vs receta (${stats.ebEstimada}%)`:'Sin receta base'}</span>
            </div>
            <div className="econ-metric-box" style={{background:stats.margenRealTotal>=0?'var(--paper-100)':'var(--paper-50)'}}>
              <span className="econ-metric-label">Costo / kg Cosechado</span>
              <span className="econ-metric-value">{stats.costoRealPorKgCosechado!=null?'$'+Math.round(stats.costoRealPorKgCosechado).toLocaleString('es-CO'):'—'}</span>
              <span className="econ-metric-sub">{stats.totalFresco>0?'Costo unitario estimado':'Pendiente cosecha'}</span>
            </div>
          </div>
          {stats.flushes&&stats.flushes.length>0&&(
            <div style={{marginTop:12}}>
              <div style={{fontFamily:'var(--font-mono)',fontSize:11,fontWeight:700,textTransform:'uppercase',color:'var(--ink-2)'}}>Aporte Histórico por Oleada (Flushes Cosechados)</div>
              <div className="os-flush-bar-container">
                {stats.flushes.map((f,i)=>(
                  <div key={f.flush} style={{width:`${f.pctTotal}%`,height:'100%',boxSizing:'border-box',borderRight:i<stats.flushes.length-1?'2px solid var(--paper-0)':'none',background:VIZ_ORDINAL[Math.min(i,VIZ_ORDINAL.length-1)]}} title={`Flush ${f.flush}: ${f.kg.toFixed(2)} kg (${f.pctTotal.toFixed(1)}%)`}></div>
                ))}
              </div>
              <div className="os-flush-list">
                {stats.flushes.map((f,i)=>(
                  <div className="os-flush-item" key={f.flush}>
                    <span><span aria-hidden="true" style={{display:"inline-block",width:8,height:8,marginRight:6,borderRadius:2,background:VIZ_ORDINAL[Math.min(i,VIZ_ORDINAL.length-1)]}}/>Flush {f.flush}</span>
                    <span>{f.kg.toFixed(2)} kg ({f.pctTotal.toFixed(1)}%)</span>
                    <span>+${Math.round(f.ingreso).toLocaleString('es-CO')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
      {(() => {
        const validHarvests = cosechas.filter(c => c && c.fecha);
        const lastHarvest = [...validHarvests].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())[0];
        const maxFlush = cosechas.reduce((m, c) => Math.max(m, parseInt(c.flush, 10) || 0), 0);
        const ebVal = stats?.ebEstimada || lote.eb || lote.ebEstimada || (lote.recipeRef && lote.recipeRef.eb) || stats?.be;
        const contamVal = stats ? (stats.contPct / 100) : (lote.contamRate ?? 0);
        const flushesForecast = sheet?.flushForecast || (
          typeof calculateRemainingFlushes === 'function'
            ? calculateRemainingFlushes(lote, {
                currentFlush: maxFlush,
                lastFlushDate: lastHarvest?.fecha || null,
                eb: ebVal,
                contamRate: contamVal,
              })
            : (typeof calculateLotYieldAndFlushes === 'function'
                ? calculateLotYieldAndFlushes(lote, {
                    currentFlush: maxFlush,
                    lastFlushDate: lastHarvest?.fecha || null,
                    eb: ebVal,
                    contamRate: contamVal,
                  })
                : null)
        );
        if (!flushesForecast) return null;
        return (
          <section className="os-finance-panel" data-testid="batch-harvest-forecast" style={{marginBottom:12}}>
            <div className="os-finance-header">
              <div>
                <span className="os-finance-title"><AppIcon name="mushroom" size={14} style={{marginRight:6}} /> Pronóstico Dinámico de Cosechas & Oleadas</span>
                <div style={{fontFamily:'var(--font-sans)',fontSize:11,color:'var(--ink-1)',marginTop:2}}>
                  Modelo cinético Arrhenius / Q10 · Especie: <b>{flushesForecast.speciesName}</b> · T° base: {flushesForecast.ambientTemp}°C (Factor térmico: {flushesForecast.thermalFactor.toFixed(2)}×)
                </div>
              </div>
              <span style={{fontFamily:'var(--font-mono)',fontSize:11,fontWeight:700,padding:'2px 8px',borderRadius:2,background:'var(--moss-200)',color:'var(--moss-700)'}}>
                {flushesForecast.remainingFlushes.length} oleadas restantes · {flushesForecast.remainingExpectedKg.toFixed(2)} kg pendientes
              </span>
            </div>

            <div className="os-finance-grid" style={{marginBottom:12}}>
              <div className="econ-metric-box">
                <span className="econ-metric-label">Rendimiento Proyectado</span>
                <span className="econ-metric-value">{flushesForecast.totalKg.toFixed(2)} kg</span>
                <span className="econ-metric-sub">{flushesForecast.expectedKgPerBag.toFixed(3)} kg/bolsa · EB {flushesForecast.eb}%</span>
              </div>
              <div className="econ-metric-box">
                <span className="econ-metric-label">Pendiente por Cosechar</span>
                <span className="econ-metric-value">{flushesForecast.remainingExpectedKg.toFixed(2)} kg</span>
                <span className="econ-metric-sub">{flushesForecast.remainingFlushes.length} de {flushesForecast.flushes.length} oleadas</span>
              </div>
              <div className="econ-metric-box">
                <span className="econ-metric-label">Cinética Térmica</span>
                <span className="econ-metric-value">{flushesForecast.thermalFactor.toFixed(2)}×</span>
                <span className="econ-metric-sub">{flushesForecast.coldWarning ? 'Retraso por frío Tenjo' : flushesForecast.heatWarning ? 'Estrés térmico' : 'Régimen óptimo'}</span>
              </div>
              <div className="econ-metric-box">
                <span className="econ-metric-label">Próxima Cosecha Recomendada</span>
                <span className="econ-metric-value" style={{fontSize:14}}>
                  {flushesForecast.remainingFlushes[0] ? flushesForecast.remainingFlushes[0].date : 'Ciclo cerrado'}
                </span>
                <span className="econ-metric-sub">
                  {flushesForecast.remainingFlushes[0] ? `${flushesForecast.remainingFlushes[0].kg.toFixed(2)} kg en Flush ${flushesForecast.remainingFlushes[0].flush}` : 'Sin oleadas pendientes'}
                </span>
              </div>
            </div>

            <div style={{border:'1px solid var(--border-hairline)',borderRadius:'var(--sim-radius-sm)',overflowX:'auto',WebkitOverflowScrolling:'touch'}}>
              <table className="prod-tbl" style={{marginBottom:0,minWidth:480}}>
                <thead>
                  <tr>
                    <th style={{textAlign:'left'}}>Oleada</th>
                    <th style={{textAlign:'center'}}>Estado</th>
                    <th style={{textAlign:'right'}}>Proyección (kg)</th>
                    <th style={{textAlign:'right'}}>Aporte (%)</th>
                    <th style={{textAlign:'right'}}>Fecha Estimada</th>
                    <th style={{textAlign:'right'}}>Días Inoc.</th>
                  </tr>
                </thead>
                <tbody>
                  {flushesForecast.flushes.map((f) => (
                    <tr key={f.flush} style={{background: f.isHarvested ? 'var(--paper-50)' : 'transparent', opacity: f.isHarvested ? 0.65 : 1}}>
                      <td style={{fontFamily:'var(--font-mono)',fontWeight:700}}>Flush {f.flush} · <span style={{fontWeight:400,fontSize:'var(--text-xs)'}}>{f.label}</span></td>
                      <td style={{textAlign:'center'}}>
                        <span style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',padding:'2px 6px',borderRadius:2,background: f.isHarvested ? 'var(--moss-100)' : 'var(--ochre-100)',color: f.isHarvested ? 'var(--moss-700)' : 'var(--ochre-700)',fontWeight:700}}>
                          {f.isHarvested ? 'Cosechado' : 'Proyectado'}
                        </span>
                      </td>
                      <td className="num" style={{fontWeight:700}}>{f.kg.toFixed(2)} kg</td>
                      <td className="num">{f.pctTotal.toFixed(1)}%</td>
                      <td style={{textAlign:'right',fontFamily:'var(--font-mono)',fontWeight: f.isHarvested ? 400 : 700, color: f.isHarvested ? 'var(--ink-400)' : 'var(--moss-700)'}}>
                        {f.date}
                      </td>
                      <td className="num">{f.adjustedDays}d</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })()}
      <HarvestQualityPanel summary={lotHarvestQuality(lote, cosechas)}/>
      <LotOutOfBandPanel roomNames={Object.fromEntries(Object.entries(ROOMS_CONFIG).map(([id,r])=>[id,r.name]))} result={lotOutOfBand({lote,cycles:roomCycles,now:cycleClock})}/>
      <div className="os-detail-grid"><section className="os-detail-panel"><h2>Actividad</h2>{events.length===0?<div className="os-v2-empty">Todavía no hay eventos medidos o manuales para este lote.</div>:events.map(e=><div className="os-event-row" key={e.id}><span className="os-task-marker"></span><div><div className="os-event-row__title">{e.title}</div><div className="os-event-row__meta">{e.meta}</div></div><span className="sdp-provenance" data-provenance={e.kind}>{e.kind==='measured'?'Medido':'Manual'}</span></div>)}</section>
        <aside className="os-detail-panel">
          <h2>Acciones válidas ahora</h2>
          <div className="os-valid-actions">
            {actions.map(a=>(
              <button key={a.action} className="os-action" type="button"
                data-action={a.action}
                disabled={Boolean(a.blockedBy)}
                title={a.blockedBy?`Bloqueado por: ${a.blockedBy}`:(a.requires&&a.requires.length?`Pide: ${a.requires.join(', ')}`:undefined)}
                onClick={()=>runBatchAction(a.action,lote,sheet)}>{a.label}</button>
            ))}
            <button className="os-action" type="button" style={{marginTop:8,background:'var(--paper-1)',border:'1px solid var(--border-hairline)',color:'var(--ink-0)'}} onClick={()=>{setThermalLote(lote);setThermalBagEnd(lote.numBolsas||12);setThermalScope('all');setShowThermalModal(true);}}>
              <AppIcon name="print" size={14} style={{marginRight:6}} /> Imprimir Etiquetas Térmicas (50×30 / 40×30)
            </button>
          </div>
          {(()=>{
            const syncQueueApi=typeof window!=='undefined'?window.SetasSyncQueue:null;
            const st=syncQueueApi?syncQueueApi.stats(syncQueue,Date.now()):{pending:0,stuck:0};
            const label=syncQueueApi?syncQueueApi.describeForOperator(st):'Sincronizado';
            return <div data-testid="sync-indicator" style={{display:'flex',alignItems:'center',gap:8}}>
              <span role="status" aria-live="polite" aria-atomic="true" className={'sdp-sync-chip '+(st.stuck>0?'sdp-sync-chip--error':(st.pending>0?'sdp-sync-chip--pending':'sdp-sync-chip--synced'))}>{label}</span>
              {remoteSyncNote()}
              {st.stuck>0&&<button type="button" className="inv-btn inv-btn-sec inv-btn-sm" onClick={()=>{
                const next=syncQueueApi.retryStuck(syncQueue,Date.now());
                setSyncQueue(next);
                try{writeLocal('sdp_sync_queue',syncQueueApi.serialize(next));}catch(e){}
              }}>Reintentar</button>}
              {st.stuck>0&&<button type="button" className="inv-btn inv-btn-sec inv-btn-sm" data-testid="sync-export-stuck" style={{minHeight:44}} onClick={exportarSyncPendientes}>Exportar</button>}
            </div>;
          })()}
        </aside>
      </div>
    </article>;
  };

  // ── Batch Detail mobile canónico (DS-2026 Criterio) ────────────────────────
  // Primera implementación mobile del objeto Batch. No reconstruye estado del
  // DOM ni reimplementa lifecycle local: todo sale de buildSheetFor(lote)
  // (batch-sheet.js, que a su vez consulta setas-os-workflow.js). Una sola
  // columna, progressive disclosure, sin grids ni tablas horizontales.
  // Responde en orden: qué lote es · en qué estado está · hay algo mal ·
  // qué debo hacer ahora · qué condiciones tiene · qué ha pasado.
  const batchDetailMobileRenderRef=useRef(null);
  const BatchDetailMobile=useRef(props=>batchDetailMobileRenderRef.current(props)).current;
  batchDetailMobileRenderRef.current = ({ lote, isModal = false }) => {
    const sheet = buildSheetFor(lote);
    const state = sheet ? sheet.state : loteLifecycleState(lote);
    const stateLabel = sheet ? sheet.stateLabel : (lifecycleLabel[state] || state);
    const isException = ['quarantine', 'discarded', 'failed'].includes(state);
    const actions = sheet ? sheet.actions : (workflow ? workflow.validActions(state, operatorRole).map(a => ({ action: a, label: actionLabel[a] || a, blockedBy: null })) : []);
    const nextAction = (sheet && sheet.nextAction) || actions[0] || null;
    const secondaryActions = actions.filter(a => a !== nextAction && (!nextAction || a.action !== nextAction.action));

    const roomId = sheet && sheet.room ? sheet.room.id : (lote.sala || lote.ubicacion || null);
    const roomName = sheet && sheet.room ? sheet.room.name : roomId;
    const roomLiveNow = roomId ? liveTelemetry.roomLive(roomId) : null;
    const roomSample = (roomLiveNow && roomLiveNow.sample) || {};
    // Mismas bandas que Cámaras y el motor de alertas: las del ciclo activo
    // de la sala si lo hay, si no las fijas.
    const targetBands = roomId ? (effectiveRoomBands[roomId] || ROOM_TARGET_BANDS[roomId] || null) : null;
    // De dónde sale cada banda: ciclo (con su fuente) o fija de la sala, sin procedencia.
    const targetOrigins = (roomId && cycleTargetsApi && cycleTargetsApi.bandOrigins
      ? cycleTargetsApi.bandOrigins(ROOM_TARGET_BANDS, roomCycles, cycleClock)[roomId]
      : null) || {};

    const buildReading = (metricKey, label, unit, decimals) => {
      const band = targetBands && targetBands[metricKey];
      const hasLive = Number.isFinite(roomSample[metricKey]);
      // Sin sonda no hay número: la ficha del lote muestra "sin lectura", nunca un valor de ejemplo.
      if (!hasLive) return { key: metricKey, label, empty: true };
      const value = roomSample[metricKey];
      const fresh = Boolean(roomLiveNow.freshMetrics && roomLiveNow.freshMetrics[metricKey]);
      const ageMs = roomLiveNow.metricAgeMs && roomLiveNow.metricAgeMs[metricKey];
      let relation = 'ok';
      if (band) {
        if (Number.isFinite(band.criticalMin) && value < band.criticalMin) relation = 'error';
        else if (Number.isFinite(band.criticalMax) && value > band.criticalMax) relation = 'error';
        else if (value < band.min || value > band.max) relation = 'warn';
      }
      const modifier = (hasLive && !fresh) ? 'stale' : relation;
      const provenanceKind = hasLive ? 'measured' : 'estimated';
      const provenanceMeta = hasLive
        ? `${liveAgeLabel(ageMs)} · ${(roomSample.sources || []).join(' + ') || 'en vivo'}`
        : 'referencia de modelo';
      const targetLabel = band
        ? (metricKey === 'co2_ppm' ? `TARGET < ${band.max}` : `TARGET ${band.min}–${band.max}`)
        : null;
      const origin = band ? targetOrigins[metricKey] : null;
      const originLabel = origin ? (origin.origin === 'cycle' ? origin.sourceLabel : `Banda ${origin.sourceLabel}`) : null;
      return { key: metricKey, label, unit, value: value.toFixed(decimals), modifier, targetLabel, originLabel, provenanceKind, provenanceMeta };
    };
    const readings = roomId ? [
      buildReading('temperature_c', 'Temperatura', '°C', 1),
      buildReading('rh_pct', 'Humedad relativa', '%', 0),
      buildReading('co2_ppm', 'CO₂', 'ppm', 0),
    ] : [];

    const hasReadingAlert = readings.some(r => !r.empty && (r.modifier === 'warn' || r.modifier === 'error'));
    const exceptions = sheet ? [...sheet.anomalies, ...sheet.blocks] : [];
    const hasExceptions = isException || exceptions.length > 0;
    const loteBadge = isException ? 'quarantine' : (hasExceptions || hasReadingAlert ? 'warn' : 'ok');

    const events = sheet
      ? sheet.timeline.map((e, i) => ({ id: e.eventId || e.bagId || e.cosechaId || `${e.type}-${i}`, type: e.title, time: e.at, desc: e.meta, kind: e.provenance }))
      : [];
    const batchBolsas = (bitBolsas || []).filter(b => b.loteId === lote.id);

    return (
      <article className="os-batch-detail-mobile" data-testid="ux-v2-batch-detail-mobile" data-batch-state={state}>
        {!isModal && (
          <div style={{ marginBottom: 12 }}>
            <button type="button" className="sdp-btn sdp-btn--secondary sdp-btn--field" onClick={() => goBitTab('bit_dash', true)} style={{ gap: 6 }}>
              ← Volver a lotes
            </button>
          </div>
        )}
        <div className="sdp-lote" data-testid="active-lote" data-lote-id={lote.id}>
          <div className="sdp-lote__body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-metadata)' }}>Lote</div>
                <div className="sdp-lote__id" style={{ fontSize: 18 }}>{sheet ? sheet.code : lote.codigo}</div>
              </div>
              {(()=>{
                const syncQueueApi=typeof window!=='undefined'?window.SetasSyncQueue:null;
                const st=syncQueueApi?syncQueueApi.stats(syncQueue,Date.now()):{pending:0,stuck:0};
                const label=syncQueueApi?syncQueueApi.describeForOperator(st):'Sincronizado';
                return <span data-testid="sync-indicator" role="status" aria-live="polite" aria-atomic="true" className={`sdp-sync sdp-sync--${st.stuck>0?'error':(st.pending>0?'pending':'synced')}`}>
                  {label}
                  {remoteSyncNote()}
                  {st.stuck>0&&<button type="button" onClick={()=>{
                    const next=syncQueueApi.retryStuck(syncQueue,Date.now());
                    setSyncQueue(next);
                    try{writeLocal('sdp_sync_queue',syncQueueApi.serialize(next));}catch(e){}
                  }} style={{marginLeft:6}}>Reintentar</button>}
                  {st.stuck>0&&<button type="button" data-testid="sync-export-stuck" onClick={exportarSyncPendientes} style={{marginLeft:6,minHeight:44,minWidth:44}}>Exportar</button>}
                </span>;
              })()}
            </div>
            <div style={{ fontFamily: 'var(--font-editorial)', fontWeight: 700, fontSize: 20, color: 'var(--text-primary)', marginTop: 4 }}>
              {(sheet ? sheet.species : lote.especie) || 'Especie sin registrar'}
              {(sheet ? sheet.speciesScientific : lote.especieCientifico) && (
                <><br /><i style={{ fontWeight: 400, fontSize: 14, color: 'var(--text-secondary)' }}>{sheet ? sheet.speciesScientific : lote.especieCientifico}</i></>
              )}
            </div>
            <div className="sdp-lote__status" style={{ marginTop: 10 }}>
              <span className={`sdp-badge sdp-badge--${loteBadge}`}>{stateLabel}{sheet && sheet.daysInStage != null ? ` · Día ${sheet.daysInStage}` : ''}</span>
            </div>
            <div className="sdp-lote__meta" style={{ gridTemplateColumns: '1fr 1fr', marginTop: 10 }}>
              <div>
                <span className="sdp-lote__mk">Sala</span>
                <div className="sdp-lote__mv">{roomName || 'Sin asignar'}</div>
              </div>
              <div>
                <span className="sdp-lote__mk">Bolsas activas</span>
                <div className="sdp-lote__mv">{sheet ? `${sheet.bagsActive} / ${sheet.bagsTotal}` : `${lote.numBolsas || '—'}`}</div>
              </div>
              <div>
                <span className="sdp-lote__mk">Receta</span>
                <div className="sdp-lote__mv">{sheet && sheet.recipe ? `${sheet.recipe.name || sheet.recipe.id}${sheet.recipe.version ? ` · V${sheet.recipe.version}` : ''}` : 'Sin vincular'}</div>
              </div>
              <div>
                <span className="sdp-lote__mk">Spawn</span>
                <div className="sdp-lote__mv">{sheet && sheet.spawnLot && sheet.spawnLot.id ? sheet.spawnLot.id : 'Sin vincular'}</div>
              </div>
            </div>
          </div>
        </div>

        {hasExceptions && (
          <section className="os-detail-panel" data-testid="batch-blocks-mobile" style={{ marginTop: 14, borderColor: 'var(--status-error)' }}>
            <h2 style={{ fontSize: 14 }}>Excepciones</h2>
            {isException && (
              <div className="sdp-badge sdp-badge--quarantine" style={{ marginBottom: 8 }}>
                {stateLabel} · {state === 'quarantine' ? 'Sospecha de contaminación' : 'Lifecycle detenido'}
              </div>
            )}
            {sheet && sheet.anomalies.map((a, i) => (
              <div className="sdp-event" key={`anom-${i}`} style={{ marginBottom: 6 }}>
                <div className="sdp-event__header"><span className="sdp-event__type">{a.severity === 'critical' ? 'Crítico' : 'Atención'}</span></div>
                <div className="sdp-event__desc">{a.detail}</div>
              </div>
            ))}
            {sheet && sheet.blocks.map(b => (
              <div className="sdp-event" key={b.code} style={{ marginBottom: 6 }}>
                <div className="sdp-event__header"><span className="sdp-event__type">Bloqueo</span></div>
                <div className="sdp-event__desc">{b.detail}</div>
              </div>
            ))}
            {actions.some(a => a.action === 'inspection' || a.action === 'contamination') && (
              <button type="button" className="sdp-btn sdp-btn--secondary sdp-btn--field" style={{ marginTop: 8 }}
                onClick={() => runBatchAction((actions.find(a => a.action === 'contamination') || actions.find(a => a.action === 'inspection')).action, lote, sheet)}>
                Inspeccionar
              </button>
            )}
          </section>
        )}

        <section style={{ marginTop: 14 }}>
          <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-metadata)', margin: '0 0 8px' }}>Siguiente acción</h2>
          {nextAction ? (
            <div className="sdp-task sdp-task--now" style={{ flexWrap: 'wrap' }}>
              <div className="sdp-task__body">
                <div className="sdp-task__title">{nextAction.label}</div>
                {nextAction.blockedBy && <div className="sdp-task__meta">Bloqueado por: {nextAction.blockedBy}</div>}
              </div>
              <button type="button" className="sdp-btn sdp-btn--primary sdp-btn--field" disabled={Boolean(nextAction.blockedBy)}
                onClick={() => runBatchAction(nextAction.action, lote, sheet)}>
                Registrar {nextAction.label.toLowerCase()}
              </button>
            </div>
          ) : (
            <div style={{ font: 'var(--t-small)', color: 'var(--text-metadata)' }}>Sin acciones pendientes para este lote.</div>
          )}
        </section>

        <section style={{ marginTop: 14 }}>
          <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-metadata)', margin: '0 0 8px' }}>Condiciones</h2>
          {!roomId && <div style={{ font: 'var(--t-small)', color: 'var(--text-metadata)' }}>Sin sala asignada — no hay lecturas ambientales.</div>}
          {roomId && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {readings.map(r => r.empty ? (
                <div key={r.key} className="sdp-reading">
                  <div className="sdp-reading__label">{r.label}</div>
                  <div style={{ font: 'var(--t-small)', color: 'var(--text-metadata)' }}>Sin sensor</div>
                </div>
              ) : (
                <div key={r.key} className={`sdp-reading sdp-reading--${r.modifier}`}>
                  <div className="sdp-reading__label">{r.label}</div>
                  <div className="sdp-reading__value">{r.value}<span className="sdp-reading__unit">{r.unit}</span></div>
                  {r.targetLabel && <div className="sdp-reading__target">{r.targetLabel}</div>}
                  {r.originLabel && <div className="sdp-reading__target" data-testid="reading-band-origin">{r.originLabel}</div>}
                  <div className="sdp-reading__meta">
                    <span className="sdp-provenance" data-provenance={r.provenanceKind}>{r.provenanceKind === 'measured' ? 'MEASURED' : 'ESTIMATED'}</span>
                    <span>{r.provenanceMeta}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section style={{ marginTop: 14 }}>
          <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-metadata)', margin: '0 0 8px' }}>Historial</h2>
          {events.length === 0 ? (
            <div style={{ font: 'var(--t-small)', color: 'var(--text-metadata)' }}>Todavía no hay eventos registrados para este lote.</div>
          ) : (
            <ol className="sdp-timeline">
              {events.map(e => (
                <li className="sdp-event" key={e.id}>
                  <div className="sdp-event__header">
                    <span className="sdp-event__type">{e.type}</span>
                    <time className="sdp-event__time">{e.time || ''}</time>
                  </div>
                  {e.desc && <div className="sdp-event__desc">{e.desc}</div>}
                </li>
              ))}
            </ol>
          )}
        </section>


        <BolsaTracePanel lote={lote} bolsas={batchBolsas} onRegisterBags={()=>openRegistrarBolsas(lote)} roomId={roomId} qualificationEvents={autoclaveQual.events} inoculationRequest={traceInoculationRequest} onCancelInoculation={()=>setTraceInoculationRequest(null)} canRelease={!!window.SetasFirebase?.auth?.currentUser?.uid&&['produccion','direccion'].includes(operatorRole)} onHarvest={bolsa=>{
          const cosBolsa=bitCosechas.filter(c=>c.bolsaId===bolsa.id);
          openHarvestCapture({bolsaId:bolsa.id,loteId:lote.id,codigo:bolsa.codigo||bolsa.id,flush:cosBolsa.length+1,fecha:new Date().toISOString().split('T')[0],pesoFresco:'',calidad:'',observaciones:''});setShowBitCosecha(true);
        }} onEvent={(type,bagIds,data,opts={})=>{
          if(type==='liberacion'&&(!window.SetasFirebase?.auth?.currentUser?.uid||!['produccion','direccion'].includes(operatorRole))) throw Error('Solo producción o dirección puede registrar la decisión de liberación.');
          const event=window.SetasBolsaTrace.makeEvent({type,bagIds,actor:traceActor(lote),data:type==='sala'?{...data,salaId:data.salaId||roomId}:data,loteCodigo:lote.codigo||lote.id,...(opts.id?{id:opts.id}:{})});
          if(type==='sala'){
            const key='sdp_registro_incubadora_v1';
            let records=[];try{records=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(records))records=[];writeLocal(key,JSON.stringify([...records,event]));}catch(e){throw Error('No se pudo guardar el registro en este dispositivo.');}
            encolarSync({type:'crearDocumento',key:'registro_incubadora:'+event.id,args:['registro_incubadora/'+event.id,event]});
          }else{
            const updated=saveLotTraceEvent(lote,event);
            if(type==='inoculacion'){if(updated)maybeCloseInoculation({...updated,spawnLotId:updated.spawnLotId||data.spawnLotId},{force:true}).catch(()=>{});if(traceInoculationRequest?.loteId===lote.id)setTraceInoculationRequest(null);}
          }
        }}/>

        <HarvestQualityPanel mobile summary={lotHarvestQuality(lote, (bitCosechas || []).filter(c => c.loteId === lote.id))} />

        <LotOutOfBandPanel mobile roomNames={Object.fromEntries(Object.entries(ROOMS_CONFIG).map(([id, r]) => [id, r.name]))} result={lotOutOfBand({ lote, cycles: roomCycles, now: cycleClock })} />


        {renderProcessData(lote,{mobile:true})}
        {renderProductionCalendar(lote,{mobile:true})}

        <section style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border-hairline)', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {secondaryActions.map(a => (
            <button key={a.action} type="button" className="sdp-btn sdp-btn--secondary sdp-btn--field" disabled={Boolean(a.blockedBy)}
              title={a.blockedBy ? `Bloqueado por: ${a.blockedBy}` : undefined}
              onClick={() => runBatchAction(a.action, lote, sheet)}>{a.label}</button>
          ))}
          <button type="button" className="sdp-btn sdp-btn--secondary sdp-btn--field" data-testid="btn-field-action-sheet-mobile"
            onClick={() => { setQrSelectedLoteId(lote.id); setShowFieldActionModal(true); }}>
            Hoja de acción (QR)
          </button>
          <button type="button" className="sdp-btn sdp-btn--secondary sdp-btn--field" onClick={() => setPublicTraceModalLoteId(lote.id)}>
            Ver ficha pública QR
          </button>
        </section>
        <PeritoContextPanel lote={lote} sheet={sheet} onAction={a=>runBatchAction(a,lote,sheet)} />
      </article>
    );
  };

  const batchSheetModalRenderRef=useRef(null);
  const BatchSheetModal=useRef(props=>batchSheetModalRenderRef.current(props)).current;
  batchSheetModalRenderRef.current = ({ isOpen, onClose, lote }) => {
    if (!isOpen || !lote) return null;
    return (
      <AccessibleModal
        onClose={onClose}
        label={`Ficha Canónica del Lote ${lote.codigo || lote.id}`}
        dialogStyle={{ width: 'min(900px, 95vw)', maxHeight: '90vh', overflowY: 'auto' }}
      >
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8 }}>
          <button type="button" className="modal-icon-close" aria-label="Cerrar ficha canónica" onClick={onClose}><AppIcon name="close" size={12} /></button>
        </div>
        {isMobileViewport ? <BatchDetailMobile lote={lote} isModal={true} /> : <BatchDetailV2 lote={lote} />}
      </AccessibleModal>
    );
  };
  if (typeof window !== 'undefined') window.BatchSheetModal = BatchSheetModal;
  // Keep the operator projection across telemetry-driven panel remounts.
    const [activeCulinaryKey, setActiveCulinaryKey] = useState('firme');
    const [tempProj, setTempProj] = useState(14.0);
    const [rhProj, setRhProj] = useState(82.0);
    const [co2Proj, setCo2Proj] = useState(700);
  const useClimateDashboardView = () => {
    const climateMath = typeof window !== 'undefined' ? window.SetasClimate : null;
    // Tablero de salas: toda la proyección (ocupación, ambiente, alertas,
    // próxima acción) la calcula SetasRoomState.buildRoomBoard — aquí sólo se
    // adapta la telemetría en vivo a la forma que ese módulo espera y se
    // pinta lo que devuelve, sin repetir ninguno de sus cálculos.
    const roomStateApi = typeof window !== 'undefined' ? window.SetasRoomState : null;
    const roomBoardNowMs = Date.now();
    const roomBoardTelemetry = {};
    Object.keys((liveTelemetry.snapshot && liveTelemetry.snapshot.rooms) || {}).forEach(roomId => {
      const sample = liveTelemetry.snapshot.rooms[roomId].sample || {};
      roomBoardTelemetry[roomId] = {
        latest: { temperature_c: sample.temperature_c, rh_pct: sample.rh_pct, co2_ppm: sample.co2_ppm },
        lastUpdateAt: sample.lastUpdateAt,
      };
    });
    const roomBoard = roomStateApi ? roomStateApi.buildRoomBoard({
      rooms: Object.values(ROOMS_CONFIG), lotes: bitLotes, bolsas: bitBolsas,
      events: roomEvents, telemetry: roomBoardTelemetry, nowMs: roomBoardNowMs,
    }) : [];
    let cameras=[];
    // TODO Stage 4: cámaras demo
    try{ cameras=JSON.parse(props.hoyCamarasJson||'[]'); }catch(e){ cameras=[]; }
    const room = ROOMS_CONFIG[selectedClimateRoom] || ROOMS_CONFIG.martha_01;
    const selectedCamera=cameras.find(c=>c.id===room.cameraId)||cameras[0]||null;
    const CAMERA_TO_ROOM={incub:'incubacion_01',martha:'martha_01',cloudlab:'cloudlab_844'};

    // Obtener lotes activos alojados en esta sala
    // Un lote sin sala no se atribuye a ninguna (antes caía en martha_01 y, con la
    // sala vacía, se tomaba el primer lote de la Bitácora): las bandas de clima se
    // evaluaban contra una especie que podía no estar en la sala.
    const lotesEnSala = roomStateApi ? roomStateApi.lotesInRoom(bitLotes, selectedClimateRoom) : [];
    const lotesSinSala = roomStateApi ? roomStateApi.lotesWithoutRoom(bitLotes) : [];
    const mainLote = lotesEnSala[0] || null;
    const activeSpeciesInRoom = Array.from(new Set(
      lotesEnSala.map(l => l.especie || l.speciesKey || l.sKey).filter(Boolean)
    ));
    const coCultRoomOpt = activeSpeciesInRoom.length > 1
      ? (typeof engineOptimizeChamberSetpoints === 'function'
          ? engineOptimizeChamberSetpoints(activeSpeciesInRoom)
          : (typeof SetasCoCultivation !== 'undefined' && typeof SetasCoCultivation.optimizeChamberSetpoints === 'function'
              ? SetasCoCultivation.optimizeChamberSetpoints(activeSpeciesInRoom)
              : null))
      : null;

    // Targets por sala desde la fuente única (ROOM_TARGET_BANDS): las mismas
    // bandas que evalúa el motor de umbrales del puente en vivo, para que el
    // dashboard y el cockpit de Hoy nunca discrepen sobre qué es "en rango".
    // Con un ciclo de sala activo, sus bandas reemplazan las fijas de la sala.
    const defaultTargets = effectiveRoomBands[selectedClimateRoom] || ROOM_TARGET_BANDS[selectedClimateRoom] || ROOM_TARGET_BANDS.martha_01;
    // Origen de cada banda efectiva. ROOM_TARGET_BANDS no tiene procedencia:
    // donde se usa como banda efectiva se declara "predeterminado de la app, sin fuente".
    const roomBandOrigins = (cycleTargetsApi && cycleTargetsApi.bandOrigins
      ? cycleTargetsApi.bandOrigins(ROOM_TARGET_BANDS, roomCycles, cycleClock)[selectedClimateRoom]
      : null) || {};

    // Datos de telemetría actuales.
    const demoRoom = DEMO_ROOM_METRICS[selectedClimateRoom] || DEMO_ROOM_METRICS.martha_01;
    const baseMetrics = { temp: demoRoom.temperature_c, rh: demoRoom.rh_pct, co2: demoRoom.co2_ppm, subTemp: demoRoom.substrate_temperature_c, timestamp: 'referencia de modelo · sin lectura de sonda' };
    // El shell entrega '—' cuando no hay sonda: solo cuentan lecturas numéricas.
    const physicalMetrics={};
    if(selectedCamera){
      [['temp','liveTemp'],['rh','liveHum'],['co2','liveCo2']].forEach(([k,src])=>{
        const v=Number(selectedCamera[src]);
        if(selectedCamera[src]!=null&&selectedCamera[src]!==''&&Number.isFinite(v)) physicalMetrics[k]=v;
      });
      if(Object.keys(physicalMetrics).length) physicalMetrics.timestamp='monitor de cámara';
    }
    const injected = injectedClimateReadings[selectedClimateRoom];

    // Telemetría real del puente (WebSocket / MQTT / Firestore), ya compensada
    // por altitud. Se arma métrica por métrica porque una sala puede tener sonda
    // de T°/HR en línea y todavía no la de CO₂.
    const roomLive = liveTelemetry.roomLive(selectedClimateRoom);
    const liveSample = (roomLive && roomLive.sample) || {};
    const liveMetrics = {};
    if (Number.isFinite(liveSample.temperature_c)) liveMetrics.temp = liveSample.temperature_c;
    if (Number.isFinite(liveSample.rh_pct)) liveMetrics.rh = liveSample.rh_pct;
    if (Number.isFinite(liveSample.co2_ppm)) liveMetrics.co2 = liveSample.co2_ppm;
    if (Number.isFinite(liveSample.substrate_temperature_c)) liveMetrics.subTemp = liveSample.substrate_temperature_c;
    const hasLiveMetrics = Object.keys(liveMetrics).length > 0;
    if (hasLiveMetrics) liveMetrics.timestamp = `${liveAgeLabel(roomLive.ageMs)} · ${(liveSample.sources||[]).join(' + ')||'en vivo'}`;

    // Prioridad: telemetría en vivo > webhook manual > monitor de cámara > demo.
    const currentMetrics = { ...baseMetrics, ...physicalMetrics, ...(injected||{}), ...liveMetrics };
    const liveRoomAlerts = liveTelemetry.roomAlerts(selectedClimateRoom);
    const co2Correction = liveSample.co2_correction || null;

    const CULINARY_PROFILES = {
      firme: {
        name: "Textura Firme / Carne Densa",
        gastronomy: "Evita que la seta quede babosa al saltear. Menos agua libre.",
        tempIdeal: 14.0,
        tempRange: [13.0, 15.0],
        rhIdeal: 82.0,
        rhRange: [80.0, 84.0],
        co2Ideal: 700,
        co2Max: 850,
        directives: "Reducir la temperatura para ralentizar la división celular y mantener la HR a 82% para evitar la absorción pasiva de agua.",
        morphology: "Sombrero de carne gruesa y compacta, cutícula resistente al calor. Ideal para sellar o asar a la parrilla."
      },
      gigante: {
        name: "Sombrero Gigante / Tipo Bistec",
        gastronomy: "Sombrero ultra expandido, ideal para rellenar o asar entero.",
        tempIdeal: 18.0,
        tempRange: [16.0, 20.0],
        rhIdeal: 91.0,
        rhRange: [88.0, 93.0],
        co2Ideal: 450,
        co2Max: 600,
        directives: "Activar FAE continuo para bajar el CO₂ al mínimo (< 500 ppm), estimulando la expansión del diámetro de los sombreros.",
        morphology: "Sombreros carnosos de gran diámetro (>12 cm), tallos cortos y delgados. Estructura celular delgada y expandida."
      },
      crujiente: {
        name: "Tallo Carnoso y Crujiente",
        gastronomy: "Fibras densas y crujientes al morder. Excelente para brochetas Yakitori.",
        tempIdeal: 17.0,
        tempRange: [15.0, 19.0],
        rhIdeal: 85.0,
        rhRange: [82.0, 88.0],
        co2Ideal: 1050,
        co2Max: 1200,
        directives: "Reducir ligeramente la extracción para acumular CO₂ (alrededor de 1000 ppm), induciendo al pie a estirarse en busca de oxígeno.",
        morphology: "Pie elongado y cilíndrico muy grueso, sombreros moderados. Textura al dente (crujiente)."
      },
      umami: {
        name: "Sabor Umami Concentrado",
        gastronomy: "Mayor concentración de glutamato natural. Sabor profundo a bosque.",
        tempIdeal: 11.5,
        tempRange: [10.0, 13.0],
        rhIdeal: 87.0,
        rhRange: [85.0, 90.0],
        co2Ideal: 600,
        co2Max: 750,
        directives: "Climatiza la carpa a temperaturas frías (10–13°C). El estrés por frío induce la producción de aminoácidos libres.",
        morphology: "Seta de coloración gris oscura intensa, sombreros pequeños y robustos. Perfil de sabor fuertemente umami."
      },
      conservacion: {
        name: "Máxima Vida Útil / Cap Seco",
        gastronomy: "Se conserva fresco por más días en nevera. No acumula mucílago.",
        tempIdeal: 15.0,
        tempRange: [14.0, 16.0],
        rhIdeal: 75.0,
        rhRange: [70.0, 78.0],
        co2Ideal: 650,
        co2Max: 800,
        directives: "Bajar la humedad al 75% en las últimas 48 horas antes de cosechar para endurecer y secar la superficie exterior del sombrero.",
        morphology: "Superficie del sombrero deshidratada y sellada contra la oxidación. Resistente a la manipulación en cocina."
      }
    };

    const [dragNode, setDragNode] = useState(null);

    const canvasRef = useRef(null);
    const ptCO2Proj = useRef({ x: 0, y: 0 });
    const ptTempProj = useRef({ x: 0, y: 0 });
    const ptHumProj = useRef({ x: 0, y: 0 });

    const handleCulinarySelect = (key) => {
      setActiveCulinaryKey(key);
      const p = CULINARY_PROFILES[key];
      setTempProj(p.tempIdeal);
      setRhProj(p.rhIdeal);
      setCo2Proj(p.co2Ideal);
    };

    const getMousePos = (canvas, e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    };

    const checkHit = (pos, pt) => {
      const dx = pos.x - pt.x;
      const dy = pos.y - pt.y;
      return Math.sqrt(dx * dx + dy * dy) < 14;
    };

    const handleMouseDown = (e) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const pos = getMousePos(canvas, e);
      
      if (checkHit(pos, ptCO2Proj.current)) {
        setDragNode('co2');
      } else if (checkHit(pos, ptTempProj.current)) {
        setDragNode('temp');
      } else if (checkHit(pos, ptHumProj.current)) {
        setDragNode('rh');
      }
    };

    const handleMouseMove = (e) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const pos = getMousePos(canvas, e);
      
      if (dragNode) {
        const w = canvas.width;
        const h = canvas.height;
        const cx = w / 2;
        const cy = h / 2;
        const rMax = 80;
        
        const dx = pos.x - cx;
        const dy = pos.y - cy;
        
        let angle = 0;
        if (dragNode === 'co2') angle = -Math.PI / 2;
        else if (dragNode === 'temp') angle = Math.PI / 6;
        else if (dragNode === 'rh') angle = 5 * Math.PI / 6;
        
        const ux = Math.cos(angle);
        const uy = Math.sin(angle);
        
        const proj = dx * ux + dy * uy;
        const v = Math.max(0, Math.min(1.0, proj / rMax));
        
        if (dragNode === 'co2') {
          const val = Math.round(300 + v * 1900);
          setCo2Proj(val);
        } else if (dragNode === 'temp') {
          const val = 8 + v * 24;
          setTempProj(Number((Math.round(val * 2) / 2).toFixed(1)));
        } else if (dragNode === 'rh') {
          const val = Math.round(40 + v * 59);
          setRhProj(val);
        }
      } else {
        if (checkHit(pos, ptCO2Proj.current) || checkHit(pos, ptTempProj.current) || checkHit(pos, ptHumProj.current)) {
          canvas.style.cursor = 'pointer';
        } else {
          canvas.style.cursor = 'default';
        }
      }
    };

    const handleTouchStart = (e) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const touches = e.touches;
      if (!touches || touches.length === 0) return;
      const rect = canvas.getBoundingClientRect();
      const pos = {
        x: touches[0].clientX - rect.left,
        y: touches[0].clientY - rect.top
      };
      
      if (checkHit(pos, ptCO2Proj.current) || checkHit(pos, ptTempProj.current) || checkHit(pos, ptHumProj.current)) {
        e.preventDefault();
        if (checkHit(pos, ptCO2Proj.current)) setDragNode('co2');
        else if (checkHit(pos, ptTempProj.current)) setDragNode('temp');
        else if (checkHit(pos, ptHumProj.current)) setDragNode('rh');
      }
    };

    const handleTouchMove = (e) => {
      if (!dragNode) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const touches = e.touches;
      if (!touches || touches.length === 0) return;
      e.preventDefault();
      
      const rect = canvas.getBoundingClientRect();
      const pos = {
        x: touches[0].clientX - rect.left,
        y: touches[0].clientY - rect.top
      };

      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const rMax = 80;
      
      const dx = pos.x - cx;
      const dy = pos.y - cy;
      
      let angle = 0;
      if (dragNode === 'co2') angle = -Math.PI / 2;
      else if (dragNode === 'temp') angle = Math.PI / 6;
      else if (dragNode === 'rh') angle = 5 * Math.PI / 6;
      
      const ux = Math.cos(angle);
      const uy = Math.sin(angle);
      
      const proj = dx * ux + dy * uy;
      const v = Math.max(0, Math.min(1.0, proj / rMax));
      
      if (dragNode === 'co2') {
        const val = Math.round(300 + v * 1900);
        setCo2Proj(val);
      } else if (dragNode === 'temp') {
        const val = 8 + v * 24;
        setTempProj(Number((Math.round(val * 2) / 2).toFixed(1)));
      } else if (dragNode === 'rh') {
        const val = Math.round(40 + v * 59);
        setRhProj(val);
      }
    };

    useEffect(() => {
      const handleMouseUpGlobal = () => {
        setDragNode(null);
      };
      window.addEventListener('mouseup', handleMouseUpGlobal);
      return () => {
        window.removeEventListener('mouseup', handleMouseUpGlobal);
      };
    }, []);

    const p = CULINARY_PROFILES[activeCulinaryKey];
    const errTemp = Math.abs(tempProj - p.tempIdeal) / 5.0;
    const errRH = Math.abs(rhProj - p.rhIdeal) / 15.0;
    const errCO2 = Math.abs(co2Proj - p.co2Ideal) / 500.0;
    const avgError = (errTemp + errRH + errCO2) / 3.0;
    const matchScore = Math.max(0, Math.min(100, Math.round((1.0 - avgError) * 100)));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const tk = (n, fb) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || fb;
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      
      ctx.clearRect(0, 0, w, h);
      
      ctx.strokeStyle = 'rgba(30, 29, 25, 0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 75, 0, 2 * Math.PI);
      ctx.stroke();

      const angles = [-Math.PI / 2, Math.PI / 6, 5 * Math.PI / 6];
      ctx.strokeStyle = 'rgba(30, 29, 25, 0.08)';
      ctx.lineWidth = 1;
      angles.forEach(ang => {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * 90, cy + Math.sin(ang) * 90);
        ctx.stroke();
      });

      ctx.fillStyle = tk('--text-metadata', '#6B6759');
      ctx.font = '9px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CO₂ (FAE)', cx, cy - 83);
      ctx.fillText('TEMP', cx + Math.cos(angles[1]) * 105, cy + Math.sin(angles[1]) * 105 - 2);
      ctx.fillText('HUM (VPD)', cx + Math.cos(angles[2]) * 105, cy + Math.sin(angles[2]) * 105 - 2);

      const rMax = 80;

      const vCO2Id = (p.co2Ideal - 300) / 1900;
      const vTempId = (p.tempIdeal - 8) / 24;
      const vHumId = (p.rhIdeal - 40) / 59;

      const ptCO2Id = { x: cx + Math.cos(angles[0]) * vCO2Id * rMax, y: cy + Math.sin(angles[0]) * vCO2Id * rMax };
      const ptTempId = { x: cx + Math.cos(angles[1]) * vTempId * rMax, y: cy + Math.sin(angles[1]) * vTempId * rMax };
      const ptHumId = { x: cx + Math.cos(angles[2]) * vHumId * rMax, y: cy + Math.sin(angles[2]) * vHumId * rMax };
      
      ctx.strokeStyle = 'rgba(30, 29, 25, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.moveTo(ptCO2Id.x, ptCO2Id.y);
      ctx.lineTo(ptTempId.x, ptTempId.y);
      ctx.lineTo(ptHumId.x, ptHumId.y);
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);

      const vCO2Act = (((currentMetrics.co2) || 600) - 300) / 1900;
      const vTempAct = (((currentMetrics.temp) || 16) - 8) / 24;
      const vHumAct = (((currentMetrics.rh) || 80) - 40) / 59;

      const ptCO2Act = { x: cx + Math.cos(angles[0]) * vCO2Act * rMax, y: cy + Math.sin(angles[0]) * vCO2Act * rMax };
      const ptTempAct = { x: cx + Math.cos(angles[1]) * vTempAct * rMax, y: cy + Math.sin(angles[1]) * vTempAct * rMax };
      const ptHumAct = { x: cx + Math.cos(angles[2]) * vHumAct * rMax, y: cy + Math.sin(angles[2]) * vHumAct * rMax };

      ctx.globalAlpha = 0.18; ctx.fillStyle = tk('--status-ok', '#2E3B2F'); 
      ctx.strokeStyle = tk('--status-ok', '#2E3B2F'); 
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(ptCO2Act.x, ptCO2Act.y);
      ctx.lineTo(ptTempAct.x, ptTempAct.y);
      ctx.lineTo(ptHumAct.x, ptHumAct.y);
      ctx.closePath();
      ctx.fill(); ctx.globalAlpha = 1;
      ctx.stroke();

      ctx.fillStyle = tk('--status-ok', '#2E3B2F');
      [ptCO2Act, ptTempAct, ptHumAct].forEach(pt => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4, 0, 2 * Math.PI);
        ctx.fill();
      });

      const vCO2Proj = (co2Proj - 300) / 1900;
      const vTempProj = (tempProj - 8) / 24;
      const vHumProj = (rhProj - 40) / 59;

      ptCO2Proj.current = { x: cx + Math.cos(angles[0]) * vCO2Proj * rMax, y: cy + Math.sin(angles[0]) * vCO2Proj * rMax };
      ptTempProj.current = { x: cx + Math.cos(angles[1]) * vTempProj * rMax, y: cy + Math.sin(angles[1]) * vTempProj * rMax };
      ptHumProj.current = { x: cx + Math.cos(angles[2]) * vHumProj * rMax, y: cy + Math.sin(angles[2]) * vHumProj * rMax };

      ctx.strokeStyle = tk('--status-warn-text', '#866629'); 
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 3]); 
      ctx.beginPath();
      ctx.moveTo(ptCO2Proj.current.x, ptCO2Proj.current.y);
      ctx.lineTo(ptTempProj.current.x, ptTempProj.current.y);
      ctx.lineTo(ptHumProj.current.x, ptHumProj.current.y);
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]); 

      ctx.fillStyle = tk('--status-warn-text', '#866629');
      [ptCO2Proj.current, ptTempProj.current, ptHumProj.current].forEach(pt => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4.5, 0, 2 * Math.PI);
        ctx.fill();
      });
    }, [tempProj, rhProj, co2Proj, currentMetrics.temp, currentMetrics.rh, currentMetrics.co2, activeCulinaryKey]);

    if (tab !== 'clima') return null;

    // Cálculos psicrométricos
    const vpd = climateMath ? climateMath.calcVPD(currentMetrics.temp, currentMetrics.rh) : 0.21;
    const dewPoint = climateMath ? climateMath.calcDewPoint(currentMetrics.temp, currentMetrics.rh) : 15.7;
    const climateHealth = climateMath ? climateMath.evalClimateHealth({
      tC: currentMetrics.temp,
      rhPct: currentMetrics.rh,
      co2Ppm: currentMetrics.co2,
      targets: defaultTargets
    }) : { severity: 'optimal', alerts: [] };

    // Series históricas según rango seleccionado
    const numPoints = climateTimeRange === '1h' ? 12 : climateTimeRange === '6h' ? 24 : 36;
    const baseTemp = currentMetrics.temp;
    const baseRh = currentMetrics.rh;
    const baseCo2 = currentMetrics.co2;

    const generatedTempSeries = Array.from({ length: numPoints }, (_, i) => {
      const noise = Math.sin(i * 0.4) * 0.6 + (Math.cos(i * 0.7) * 0.3);
      return Math.round((baseTemp + noise) * 10) / 10;
    });

    const generatedRhSeries = Array.from({ length: numPoints }, (_, i) => {
      const noise = Math.cos(i * 0.3) * 2.5 + (Math.sin(i * 0.8) * 1.2);
      return Math.round(Math.min(99, Math.max(70, baseRh + noise)) * 10) / 10;
    });

    const generatedCo2Series = Array.from({ length: numPoints }, (_, i) => {
      const noise = Math.sin(i * 0.5) * 80 + (Math.cos(i * 0.3) * 45);
      return Math.round(baseCo2 + noise);
    });

    const take=climateTimeRange==='1h'?6:(climateTimeRange==='6h'?12:24);
    const cameraSeries=(key,fallback)=>{
      const values=!injected&&Array.isArray(selectedCamera?.[key])?selectedCamera[key].slice(-take):[];
      return values.length>1?values:fallback;
    };
    // Serie real del buffer circular del puente. Solo sustituye a la curva del
    // shell (que es una senoide sembrada con el id de cámara) cuando hay al
    // menos dos puntos medidos: con uno solo no hay curva que dibujar, y una
    // línea plana falsa se lee como una cámara estable que nadie midió.
    const liveSeriesFor=(metric,fallback)=>{
      const values=(roomLive&&roomLive.series&&roomLive.series[metric])||[];
      return values.length>1?values.slice(-take):fallback;
    };
    const tempSeries=liveSeriesFor('temperature_c',cameraSeries('tempSeries',generatedTempSeries));
    const rhSeries=liveSeriesFor('rh_pct',cameraSeries('humSeries',generatedRhSeries));
    const co2Series=liveSeriesFor('co2_ppm',cameraSeries('co2Series',generatedCo2Series));
    const seriesAreLive=((roomLive&&roomLive.series&&roomLive.series.temperature_c)||[]).length>1;

    const tempMin = Math.min(...tempSeries);
    const tempMax = Math.max(...tempSeries);
    const rhMin = Math.min(...rhSeries);
    const rhMax = Math.max(...rhSeries);
    const co2Min = Math.min(...co2Series);
    const co2Max = Math.max(...co2Series);

    const CLIMATE_SCALE = { temp: [12, 24], rh: [70, 100], co2: [300, 1200] };
    const tempPoints = climateMath ? climateMath.generateSvgPolyline(tempSeries, null, { width: 500, height: 120, padding: 8, yMin: CLIMATE_SCALE.temp[0], yMax: CLIMATE_SCALE.temp[1] }) : '';
    const rhPoints = climateMath ? climateMath.generateSvgPolyline(rhSeries, null, { width: 500, height: 120, padding: 8, yMin: CLIMATE_SCALE.rh[0], yMax: CLIMATE_SCALE.rh[1] }) : '';
    const co2Points = climateMath ? climateMath.generateSvgPolyline(co2Series, null, { width: 500, height: 120, padding: 8, yMin: CLIMATE_SCALE.co2[0], yMax: CLIMATE_SCALE.co2[1] }) : '';
    // Bandas objetivo con la misma escala que generateSvgPolyline (alto 120,
    // padding 8), derivadas de las bandas de la sala — antes eran rectángulos
    // en píxeles fijos que solo coincidían por casualidad con martha_01.
    const climateY = (value, [lo, hi]) => {
      const v = Math.min(hi, Math.max(lo, Number(value)));
      return 112 - ((v - lo) / ((hi - lo) || 1)) * 104;
    };
    const climateBand = (band, scale) => {
      if (!band || !Number.isFinite(Number(band.min)) || !Number.isFinite(Number(band.max))) return null;
      const yTop = climateY(band.max, scale);
      const yBottom = climateY(band.min, scale);
      const target = Number.isFinite(Number(band.target)) ? climateY(band.target, scale) : null;
      return { y: yTop, height: Math.max(0, yBottom - yTop), target };
    };
    const tempBand = climateBand(defaultTargets.temperature_c, CLIMATE_SCALE.temp);
    const rhBand = climateBand(defaultTargets.rh_pct, CLIMATE_SCALE.rh);
    const co2LimitY = Number.isFinite(Number(defaultTargets.co2_ppm?.max)) ? climateY(defaultTargets.co2_ppm.max, CLIMATE_SCALE.co2) : null;

    // Severidad de room-state.js ('critical'|'warning'|'info') → vocabulario
    // ya usado por .os-live-alert en este archivo ('critico'|'alarma'|'aviso').
    const ROOM_ALERT_SEVERITY_CLASS = { critical: 'critico', warning: 'alarma', info: 'aviso' };
    return (
      <div className="climate-dashboard" data-testid="climate-dashboard">
        {roomBoard.length > 0 && (
          <section className="climate-overview" data-testid="room-board" aria-labelledby="room-board-title">
            <div className="climate-section-head">
              <div>
                <span className="climate-eyebrow">Estado en vivo</span>
                <h2 id="room-board-title">Tablero de salas</h2>
              </div>
            </div>
            <div className="climate-module-grid">
              {roomBoard.map(rs => {
                const isSelected = rs.roomId === selectedClimateRoom;
                return (
                  <div
                    key={rs.roomId}
                    data-testid="room-card"
                    data-room-id={rs.roomId}
                    data-room-status={rs.status}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    aria-label={`Sala ${rs.name}, ${rs.statusLabel}`}
                    onClick={() => setSelectedClimateRoom(rs.roomId)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedClimateRoom(rs.roomId); } }}
                    className={`climate-module-card ${isSelected ? 'on' : ''}`}
                    style={{ minHeight: 48, cursor: 'pointer' }}
                  >
                    <span className="climate-module-top">
                      <span>{rs.name}</span>
                      <b>{rs.statusLabel}</b>
                    </span>
                    <span className="climate-module-meta">
                      {rs.batchCount} lote{rs.batchCount === 1 ? '' : 's'} · {rs.bagsActive} bolsa{rs.bagsActive === 1 ? '' : 's'} activa{rs.bagsActive === 1 ? '' : 's'}
                      {rs.bagsIsolated > 0 ? ` · ${rs.bagsIsolated} bolsa${rs.bagsIsolated === 1 ? '' : 's'} aislada${rs.bagsIsolated === 1 ? '' : 's'}` : ''}
                    </span>
                    {rs.dominantStageLabel && (
                      <span className="climate-module-batches">Etapa dominante: {rs.dominantStageLabel}</span>
                    )}
                    {rs.environmentFreshness === 'none' && (
                      <span className="climate-module-alert" data-testid="room-card-env-freshness" data-freshness="none">Sin lecturas ambientales</span>
                    )}
                    {rs.environmentFreshness !== 'none' && (
                      <span className="climate-module-readings">
                        <span><small>Temp.</small><strong>{Number.isFinite(rs.environment.temperature_c) ? `${rs.environment.temperature_c}°` : '—'}</strong></span>
                        <span><small>HR</small><strong>{Number.isFinite(rs.environment.rh_pct) ? `${rs.environment.rh_pct}%` : '—'}</strong></span>
                        <span><small>CO₂</small><strong>{Number.isFinite(rs.environment.co2_ppm) ? rs.environment.co2_ppm : '—'}</strong></span>
                      </span>
                    )}
                    {rs.environmentFreshness === 'live' && (
                      <span className="climate-module-batches" data-testid="room-card-env-freshness" data-freshness="live">Lectura en vivo</span>
                    )}
                    {rs.environmentFreshness === 'stale' && (
                      <span className="climate-module-alert" data-testid="room-card-env-freshness" data-freshness="stale">Lectura vieja · {liveAgeLabel(rs.environmentAgeMin * 60000)}</span>
                    )}
                    {/* La tarjeta dice cada cosa UNA vez: la frescura ya tiene su
                        propia línea pegada a las lecturas, así que sus dos alertas
                        no se repiten aquí. Un dato dicho tres veces en una tarjeta
                        de campo se lee igual que si no estuviera. */}
                    {rs.alerts.filter(a => a.code !== 'sin_telemetria' && a.code !== 'telemetria_vieja').length > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 10 }}>
                        {rs.alerts.filter(a => a.code !== 'sin_telemetria' && a.code !== 'telemetria_vieja').map(a => (
                          <div key={a.code} className={`os-live-alert os-live-alert--${ROOM_ALERT_SEVERITY_CLASS[a.severity] || 'aviso'}`} data-severity={a.severity} style={{ padding: '6px 8px' }}>
                            <span className="os-live-alert__dot" aria-hidden="true"></span>
                            <div className="os-live-alert__body">
                              <div className="os-live-alert__meta">{a.detail}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {rs.nextAction && (
                      <span className="climate-module-batches">{rs.nextAction.label}{rs.nextAction.reason && !rs.alerts.some(a => a.detail === rs.nextAction.reason) ? ` · ${rs.nextAction.reason}` : ''}</span>
                    )}
                    {rs.nextAction && rs.nextAction.action === 'sanitize_room' && (
                      <button
                        type="button"
                        className="inv-btn inv-btn-sec"
                        style={{ marginTop: 10, minHeight: 44, width: '100%' }}
                        onClick={e => {
                          // Sanitizar es la ÚNICA acción de sala que se declara a mano —
                          // el resto (vaciarse/ocuparse) se deriva de mover/cerrar/descartar
                          // el último lote (ver commitSheetAction).
                          e.stopPropagation();
                          const nowIso = new Date().toISOString();
                          const sanitizeOperatorId = props.operatorKey || (typeof window !== 'undefined' && window.__setasOperatorKey) || 'operador-local';
                          pushRoomEvents([{ id: roomEventId(rs.roomId, 'room_sanitized', nowIso), roomId: rs.roomId, type: 'room_sanitized', at: nowIso, operatorId: sanitizeOperatorId }]);
                        }}
                      >
                        Sanitizar sala
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
        <ServerClimateAlerts feed={serverClimateFeed} roomId={selectedClimateRoom} rooms={ROOMS_CONFIG} onRetry={()=>setServerClimateRetry(v=>v+1)}/>
        {renderRoomCyclePanel()}
        <section className="climate-overview" aria-labelledby="climate-overview-title">
          <div className="climate-section-head">
            <div>
              <span className="climate-eyebrow">
                Planta de Tenjo · {LIVE_CONNECTIVITY_LABEL[liveTelemetry.status.connectivity]||'—'}
                {liveTelemetry.status.activeSource?` · ${liveTelemetry.status.activeSource}`:''}
              </span>
              <h2 id="climate-overview-title">Módulos ambientales</h2>
            </div>
            <div className="climate-overview-actions">
            <button
              type="button"
              className="btn btn--sm btn--secondary"
              ref={iotHubTriggerRef}
              onClick={() => setShowIoTHub(true)}
              style={{display:'inline-flex',alignItems:'center',gap:5,padding:'4px 10px',fontSize:11}}
            >
              <AppIcon name="temp" size={13} />
              <span>Hub IoT & Firmware</span>
            </button>
              <span className="climate-live-label" data-live={hasLiveMetrics?'true':'false'}><i/> {cameras.length} nodos · {currentMetrics.timestamp}</span>
            </div>
          </div>
          {cameras.length>0?<div className="climate-module-grid" data-testid="salas-grid">
            {cameras.map(c=>{
              const configuredRoomId=c.room_id || c.roomId || c.id;
              const roomId=Object.hasOwn(ROOMS_CONFIG,configuredRoomId) ? configuredRoomId : (Object.hasOwn(CAMERA_TO_ROOM,c.id) ? CAMERA_TO_ROOM[c.id] : null);
              const cardLive = liveTelemetry.roomLive(roomId);
              const cardSample = (cardLive && cardLive.sample) || {};
              const cardHasLive = ['temperature_c','rh_pct','co2_ppm'].some(metric => Number.isFinite(cardSample[metric]));
              // Lotes/bolsas reales de la sala — mismo criterio que batch-sheet.js
              // (bagsActive excluye descartada/contaminada) para que Salas y Batch
              // Detail nunca discrepen sobre qué bolsa cuenta como activa.
              const roomBatches = bitLotes.filter(l => (l.sala===roomId || l.ubicacion===roomId) && !['completado','descartado'].includes(l.estado));
              const roomBagsList = bitBolsas.filter(b => roomBatches.some(l=>l.id===b.loteId));
              const roomBagsActive = roomBagsList.length
                ? roomBagsList.filter(b=>b.estado!=='descartada'&&b.estado!=='contaminada').length
                : roomBatches.reduce((sum,l)=>sum+(parseInt(l.numBolsas,10)||0),0);
              const roomBagsTotal = roomBagsList.length || roomBatches.reduce((sum,l)=>sum+(parseInt(l.numBolsas,10)||0),0);
              return <button key={c.id} type="button" data-testid="sensor-module-card" data-room-id={roomId || undefined} disabled={!roomId} className={`climate-module-card ${roomId===selectedClimateRoom?'on':''}`} onClick={()=>setSelectedClimateRoom(roomId)} aria-pressed={roomId===selectedClimateRoom}>
                <span className="climate-module-top"><span><i style={{background:c.estadoAccent}}/>{c.name}</span><b>{c.estadoLabel}</b></span>
                <span className="climate-module-meta">Zona {c.zona} · {c.sppName} · {c.count} activos</span>
                <span className="climate-module-readings">
                  {[['temperature_c','Temp.','°C'],['rh_pct','HR','%'],['co2_ppm','CO₂',' ppm']].map(([metric,label,unit])=>(
                    <span key={metric} data-metric={metric}><small>{label}</small>
                      <strong>{Number.isFinite(cardSample[metric]) ? `${cardSample[metric]}${unit}` : '—'}</strong>
                      {Number.isFinite(cardSample[metric])
                        ? <ClimateMetricProvenance metric={metric} roomLive={cardLive}/>
                        : <span className="sdp-provenance">Sin lectura</span>}
                    </span>
                  ))}
                </span>
                {!cardHasLive&&<span className="climate-module-reference">{roomId ? 'Sin telemetría conectada · sin lectura' : 'Módulo sin sala de sensores asignada'}</span>}
                <span className="climate-module-batches">{roomBatches.length} lote{roomBatches.length===1?'':'s'} · {roomBagsActive}/{roomBagsTotal} bolsas</span>
                <span className="climate-occupancy"><span><i style={{width:`${c.occupancy}%`,background:c.estadoAccent}}/></span><b>{c.occupancy}% ocupado</b></span>
                {c.hasLiveAlert&&<span className="climate-module-alert">{c.liveAlertNote}</span>}
              </button>;
            })}
          </div>:<div className="climate-empty">Sin cámaras configuradas para telemetría.</div>}
        </section>

        {/* Umbrales en vivo de la sala seleccionada. Son las mismas alertas que
            aparecen en Hoy — filtradas por dwell e histéresis, no el semáforo
            instantáneo — para que operario y cockpit vean exactamente lo mismo. */}
        {liveRoomAlerts.length>0 && (
          <section className="climate-live-alerts" data-testid="climate-live-alerts" aria-label="Alertas activas de la sala">
            {liveRoomAlerts.map(a=>(
              <div key={a.key} className={`os-live-alert os-live-alert--${a.severity}`} data-severity={a.severity}>
                <span className="os-live-alert__dot" aria-hidden="true"></span>
                <div className="os-live-alert__body">
                  <div className="os-live-alert__title">{a.metricLabel} · {a.action}</div>
                  <div className="os-live-alert__meta">{a.msg}</div>
                </div>
                <span className="os-live-alert__age">{liveAgeLabel(a.ageMs)}</span>
              </div>
            ))}
          </section>
        )}

        {/* Ficha del Ciclo y Sala */}
        <div className="climate-cycle-banner">
          <div>
            <div style={{fontFamily:'var(--font-mono)',fontSize:11,textTransform:'uppercase',letterSpacing:'0.06em',color:'var(--accent-terracotta-dark)'}}>
              {room.name} · {room.spec}
            </div>
            <div style={{fontFamily:'var(--font-display)',fontSize:16,fontWeight:700,color:'var(--ink-0)',marginTop:2}}>
              {mainLote ? `${mainLote.especie} · Lote ${mainLote.codigo}` : 'Sala en Acondicionamiento / Standby'}
            </div>
            <div style={{fontFamily:'var(--font-sans)',fontSize:12,color:'var(--ink-2)',marginTop:2}}>
              Nodo IoT: <code>{room.device}</code> · Sensores: {room.sensors} · Altitud: {room.altitude}
            </div>
            {lotesSinSala.length>0 && (
              <div data-testid="climate-lotes-sin-sala" role="status" style={{fontFamily:'var(--font-sans)',fontSize:12,color:'var(--accent-terracotta-dark)',marginTop:4}}>
                {lotesSinSala.length===1?'1 lote activo sin sala asignada':`${lotesSinSala.length} lotes activos sin sala asignada`} ({lotesSinSala.map(l=>l.codigo||l.id).join(', ')}): no se evalúan contra el clima de ninguna sala. Asignarles sala en Bitácora.
              </div>
            )}
            {roomLive && roomLive.health && (
              <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap',fontSize:11,fontFamily:'var(--font-mono)',color:'var(--ink-2)',marginTop:4}}>
                <span style={{fontWeight:700,color:roomLive.health.overallStatus==='healthy'?'var(--status-ok)':roomLive.health.overallStatus==='stale'?'var(--ink-2)':'var(--accent-terracotta)'}}>
                  SALUD: {roomLive.health.overallStatus.toUpperCase()}
                </span>
                {roomLive.health.devices && Object.entries(roomLive.health.devices).map(([devId, d])=>(
                  <span key={devId}>
                    {devId}: <strong style={{color:d.status==='healthy'?'var(--status-ok)':'var(--ink-1)'}}>{d.status.toUpperCase()}</strong>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
            {selectedCamera&&<button type="button" className="climate-detail-btn" onClick={()=>props.onOpenCamara&&props.onOpenCamara(selectedCamera.id)}>Abrir ficha del módulo →</button>}
            <button
              type="button"
              onClick={() => setShowCoCultivationModal(true)}
              className="inv-btn inv-btn-sec"
              style={{ minHeight: 44, padding: '4px 12px', fontSize: 11, display: 'flex', alignItems: 'center', gap: 5, borderColor: 'var(--rule)', color: 'var(--ink-900)', fontWeight: 700 }}
              title="Analizar compatibilidad de especies e intersección de setpoints en la misma carpa"
            >
              <AppIcon name="sprout" size={13} style={{marginRight:4}} /> Co-Cultivo Multiespecie
            </button>
            <button
              type="button"
              onClick={() => setShowAutoclaveModal(true)}
              className="inv-btn inv-btn-sec"
              style={{ minHeight: 44, padding: '4px 12px', fontSize: 11, display: 'flex', alignItems: 'center', gap: 5, borderColor: 'var(--rule)', color: 'var(--ink-900)', fontWeight: 700 }}
              title="Simulador de ciclo de autoclave All American a 2.600 msnm (19.04 PSI / F0)"
            >
              <AppIcon name="flame" size={13} style={{marginRight:4}} /> Autoclave Tenjo (F₀)
            </button>
            <button
              type="button"
              onClick={() => setShowPostHarvestModal(true)}
              className="inv-btn inv-btn-sec"
              style={{ minHeight: 44, padding: '4px 12px', fontSize: 11, display: 'flex', alignItems: 'center', gap: 5, borderColor: 'var(--rule)', color: 'var(--ink-900)', fontWeight: 700 }}
              title="Predicción de vida útil, transpiración y empaque en frío"
            >
              <AppIcon name="snowflake" size={13} style={{marginRight:4}} /> Poscosecha & Frío
            </button>
            <button
              type="button"
              onClick={() => setShowEsp32ConfigModal(true)}
              className="inv-btn inv-btn-sec"
              style={{ minHeight: 44, padding: '4px 12px', fontSize: 11, display: 'flex', alignItems: 'center', gap: 5, borderColor: 'var(--rule)', color: 'var(--ink-900)', fontWeight: 700 }}
              title="Generar y descargar firmware ESPHome YAML para este cuarto de cultivo"
            >
              <AppIcon name="bolt" size={13} style={{marginRight:4}} /> Exportar ESPHome YAML
            </button>
            <div style={{
              padding:'6px 12px',
              borderRadius:'var(--sim-radius-sm)',
              background: climateHealth.severity === 'critical' ? 'var(--accent-terracotta-dim)' : 'var(--moss-100)',
              color: climateHealth.severity === 'critical' ? 'color-mix(in oklab, var(--accent-terracotta) 80%, black)' : 'var(--moss-800)',
              border: `1px solid ${climateHealth.severity === 'critical' ? 'color-mix(in oklab, var(--accent-terracotta) 80%, black)' : 'var(--moss-600)'}`,
              fontFamily:'var(--font-mono)',
              fontSize:11,
              fontWeight:700
            }}>
              {climateHealth.severity === 'critical' ? 'ALERTA AMBIENTAL' : '● CONDICIONES NOMINALES'}
            </div>
          </div>
        </div>

        {/* Asesor de Co-Cultivo Multiespecie en la Sala */}
        {coCultRoomOpt && (
          <section className="climate-live-alerts" data-testid="fruiting-cocultivation-advisor" aria-label="Asesor de Co-Cultivo Multiespecie">
            <div
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 'var(--sim-radius-sm, 3px)',
                background: 'var(--paper-0)',
                border: `1.5px solid ${coCultRoomOpt.groupScore >= 75 ? 'var(--accent-olive)' : coCultRoomOpt.groupScore >= 55 ? 'var(--ochre-500)' : 'var(--coral-700)'}`,
                marginBottom: 12,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--accent-olive)' }}>
                    <AppIcon name="sprout" size={13} style={{marginRight:4}} /> Asesor de Co-Cultivo Multiespecie · Sala Compartida
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, color: 'var(--ink-0)', marginTop: 2 }}>
                    {activeSpeciesInRoom.join(' + ')} ({lotesEnSala.length} lotes activos en {room.name})
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 12,
                      fontWeight: 800,
                      padding: '4px 10px',
                      borderRadius: 2,
                      background: coCultRoomOpt.groupScore >= 75 ? 'var(--moss-200)' : coCultRoomOpt.groupScore >= 55 ? 'var(--warning-tint)' : 'var(--coral-100)',
                      color: coCultRoomOpt.groupScore >= 75 ? 'var(--moss-700)' : coCultRoomOpt.groupScore >= 55 ? 'var(--ochre-700)' : 'var(--coral-700)',
                      border: `1px solid ${coCultRoomOpt.groupScore >= 75 ? 'var(--moss-600)' : coCultRoomOpt.groupScore >= 55 ? 'var(--ochre-500)' : 'var(--coral-500)'}`,
                    }}
                  >
                    Compatibilidad Grupal: {coCultRoomOpt.groupScore}% · {coCultRoomOpt.verdict}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setCoCultSelectedSpecies(activeSpeciesInRoom);
                      setShowCoCultivationModal(true);
                    }}
                    className="inv-btn inv-btn-sec"
                    style={{ minHeight: 44, padding: '6px 12px', fontSize: 11, fontWeight: 700 }}
                  >
                    Ver Matriz Completa →
                  </button>
                </div>
              </div>

              {/* Setpoints Minimax Pareto */}
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ink-2)', marginBottom: 6 }}>
                <AppIcon name="target" size={13} style={{marginRight:4}} /> Setpoints Pareto Minimax Recomendados para Co-Existencia:
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8, marginBottom: 10 }}>
                <div style={{ padding: '8px 10px', background: 'var(--paper-1)', border: '1px solid var(--border-hairline)', borderRadius: 2 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>T° Pareto</div>
                  <div style={{ fontFamily: 'var(--font-num)', fontSize: 16, fontWeight: 700, color: 'var(--ink-0)' }}>{coCultRoomOpt.setpoints.tempC}°C</div>
                </div>
                <div style={{ padding: '8px 10px', background: 'var(--paper-1)', border: '1px solid var(--border-hairline)', borderRadius: 2 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>HR Pareto</div>
                  <div style={{ fontFamily: 'var(--font-num)', fontSize: 16, fontWeight: 700, color: 'var(--ink-0)' }}>{coCultRoomOpt.setpoints.rhPct}%</div>
                </div>
                <div style={{ padding: '8px 10px', background: 'var(--paper-1)', border: '1px solid var(--border-hairline)', borderRadius: 2 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>CO₂ Límite</div>
                  <div style={{ fontFamily: 'var(--font-num)', fontSize: 16, fontWeight: 700, color: 'var(--ink-0)' }}>{coCultRoomOpt.setpoints.co2Ppm} ppm</div>
                </div>
                <div style={{ padding: '8px 10px', background: 'var(--paper-1)', border: '1px solid var(--border-hairline)', borderRadius: 2 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>VPD Óptimo</div>
                  <div style={{ fontFamily: 'var(--font-num)', fontSize: 16, fontWeight: 700, color: 'var(--ink-0)' }}>{coCultRoomOpt.setpoints.vpdKpa} kPa</div>
                </div>
              </div>

              {/* Cuellos de Botella Liebig */}
              {(coCultRoomOpt.bottlenecks.length > 0 || coCultRoomOpt.penalties.length > 0) && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--coral-700)' }}>
                    <AppIcon name="alert" size={13} color="var(--status-warn-marker)" style={{marginRight:4}} /> Cuellos de Botella Biológicos (Ley del Mínimo de Liebig):
                  </div>
                  {coCultRoomOpt.bottlenecks.map((b, idx) => (
                    <div key={`bn-${idx}`} style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--coral-700)', background: 'var(--coral-100)', padding: '4px 8px', borderRadius: 2, border: '1px solid var(--coral-300)' }}>
                      • {b}
                    </div>
                  ))}
                  {coCultRoomOpt.penalties.map((p, idx) => (
                    <div key={`pen-${idx}`} style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--ochre-700)', background: 'var(--ochre-100)', padding: '4px 8px', borderRadius: 2, border: '1px solid var(--ochre-300)' }}>
                      • {p}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Alertas Activas (diagnóstico instantáneo).
            Cuando el motor de umbrales en vivo ya tiene alertas para esta sala,
            esta lista se oculta: dice lo mismo pero sin dwell ni histéresis, así
            que con telemetría real mostraría dos veces el mismo problema — y la
            copia sin filtrar parpadearía mientras la filtrada se mantiene. */}
        {/* Sin lectura de sonda (ni manual) no se generan alertas: serían sobre valores de referencia. */}
        {liveRoomAlerts.length === 0 && climateHealth.alerts.length > 0 && (hasLiveMetrics || injected) && (
          <div style={{display:'flex',flexDirection:'column',gap:6}}>
            {climateHealth.alerts.map((al, idx) => (
              <div key={idx} style={{
                padding:'8px 12px',
                borderRadius:'var(--sim-radius-sm)',
                background: al.level === 'alert' ? 'var(--accent-terracotta-dim)' : 'var(--paper-2)',
                color: al.level === 'alert' ? 'color-mix(in oklab, var(--accent-terracotta) 80%, black)' : 'var(--ink-1)',
                border: `1px solid ${al.level === 'alert' ? 'var(--accent-terracotta)' : 'var(--line-0)'}`,
                fontSize: 12,
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}>
                <span>{al.level === 'alert' ? <AppIcon name="alert" size={13} color="var(--status-error)" /> : <AppIcon name="alert" size={13} color="var(--status-warn-marker)" />}</span>
                <span>{al.msg}</span>
              </div>
            ))}
          </div>
        )}

        {/* Provenance per metric; fallback values are model references, not readings. */}
        {['temperature_c','rh_pct','co2_ppm'].some(metric=>climateMetricProvenance({metric,roomLive,injected}).kind==='model')&&(
          <p role="status" data-testid="climate-model-warning" style={{fontSize:13,color:'var(--ink-1)'}}>
            Hay métricas sin lectura de sonda. Los valores del modelo y sus cálculos son referencias; no confirman las condiciones actuales de la sala.
          </p>
        )}
        {/* Ninguna banda está validada localmente: se dice de dónde sale la vigente. */}
        <p role="note" data-testid="climate-bands-provisional" data-band-origin={cycleTargetsApi&&cycleTargetsApi.activeCycleForRoom(roomCycles,selectedClimateRoom,cycleClock)?'cycle':'room'} style={{fontSize:13,color:'var(--ink-1)'}}>
          {cycleTargetsApi&&cycleTargetsApi.activeCycleForRoom(roomCycles,selectedClimateRoom,cycleClock)
            ?'Bandas provisionales: vienen del ciclo activo de la sala y aún no están validadas con lotes propios. Las alertas contra ellas son orientativas.'
            :'Bandas provisionales: son las fijas de la sala, sin especificación de lote aprobada. Las alertas contra ellas son orientativas.'}
        </p>
        {/* Origen de cada banda efectiva: la del ciclo con su fuente, o la fija de la sala,
            que no tiene procedencia (ROOM_TARGET_BANDS). */}
        <ul className="climate-band-origins" data-testid="climate-band-origins" aria-label="Origen de las bandas de la sala" style={{listStyle:'none',margin:'0 0 12px',padding:0,fontSize:'var(--text-md)',color:'var(--ink-1)',display:'flex',flexDirection:'column',gap:2}}>
          {[['temperature_c','Temperatura'],['rh_pct','Humedad relativa'],['co2_ppm','CO₂']].map(([metric,label])=>{
            const o=roomBandOrigins[metric];
            if(!o) return null;
            return <li key={metric} data-metric={metric} data-band-origin={o.origin}>
              <b>{label}:</b> {o.origin==='cycle'?`${o.sourceLabel} · ciclo activo`:`Banda ${o.sourceLabel}`}
            </li>;
          })}
        </ul>
        <RoomDeviceReadings roomLive={roomLive}/>
        <div className="climate-kpi-grid">
          {/* 1. Temperatura */}
          <div className="climate-kpi-card sdp-tele">
            <div className="climate-kpi-header">
              <span>Temperatura</span>
              <div style={{display:'flex',gap:6,alignItems:'center'}}>
                <ClimateMetricProvenance metric="temperature_c" roomLive={roomLive} injected={injected}/>
                <span>Target: {defaultTargets.temperature_c.target}°C</span>
              </div>
            </div>
            <div className="climate-kpi-value sdp-tele__v">
              <span>{currentMetrics.temp}</span>
              <span className="sdp-tele__u">°C</span>
            </div>
            <div className="climate-kpi-sub">
              <span>{climateTimeRange}: {tempMin}°C – {tempMax}°C</span>
              {Number.isFinite(currentMetrics.subTemp)&&climateMetricProvenance({metric:'substrate_temperature_c',roomLive,injected}).kind!=='model'?<>
                <span>Sustrato: {currentMetrics.subTemp}°C</span>
                <ClimateMetricProvenance metric="substrate_temperature_c" roomLive={roomLive} injected={injected}/>
              </>:<span data-testid="climate-substrate-missing">Sustrato: sin lectura · sin sensor de núcleo</span>}
            </div>
          </div>

          {/* 2. Humedad Relativa */}
          <div className="climate-kpi-card sdp-tele">
            <div className="climate-kpi-header">
              <span>Humedad Relativa</span>
              <div style={{display:'flex',gap:6,alignItems:'center'}}>
                <ClimateMetricProvenance metric="rh_pct" roomLive={roomLive} injected={injected}/>
                <span>Target: {defaultTargets.rh_pct.target}%</span>
              </div>
            </div>
            <div className="climate-kpi-value sdp-tele__v">
              <span>{currentMetrics.rh}</span>
              <span className="sdp-tele__u">%</span>
            </div>
            <div className="climate-kpi-sub">
              <span>{climateTimeRange}: {rhMin}% – {rhMax}% · Banda: [{defaultTargets.rh_pct.min}% - {defaultTargets.rh_pct.max}%]</span>
            </div>
          </div>

          {/* 3. CO2 NDIR con compensación barométrica a 745 hPa (Tenjo) */}
          {(() => {
            // `currentMetrics.co2` YA viene compensado cuando la lectura entró por
            // el puente en vivo — allí la corrección se aplica en el ingreso, antes
            // de buffers y umbrales. Volver a llamar a calcBarometricCO2Correction
            // aquí multiplicaría el factor 1.36 dos veces (700 ppm crudos se
            // mostrarían como 1.276 ppm) y dispararía alertas de CO₂ inexistentes.
            // Con dato en vivo se muestra la traza que trae la propia lectura; sin
            // él se sigue corrigiendo aquí, que es lo único que había antes.
            const ndirCorr = co2Correction
              ? { correctedPpm: co2Correction.correctedPpm, baroFactor: co2Correction.baroFactor, deltaPpm: co2Correction.deltaPpm, rawPpm: co2Correction.rawPpm, live: true }
              : climateMath && typeof climateMath.calcBarometricCO2Correction === 'function'
                ? Object.assign(climateMath.calcBarometricCO2Correction(currentMetrics.co2, liveTelemetry.config.pressureHpa || 745.0, currentMetrics.temp), { live: false })
                : { correctedPpm: currentMetrics.co2, baroFactor: 1.36, deltaPpm: Math.round(currentMetrics.co2 * 0.36), rawPpm: currentMetrics.co2, live: false };
            return (
              <div className="climate-kpi-card sdp-tele" data-testid="climate-co2-card" data-co2-live={ndirCorr.live?'true':'false'}>
                <div className="climate-kpi-header">
                  <span>Dióxido de Carbono (NDIR)</span>
                  <div style={{display:'flex',gap:6,alignItems:'center'}}>
                    <ClimateMetricProvenance metric="co2_ppm" roomLive={roomLive} injected={injected}/>
                    <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--accent-olive)' }}>Comp. 2.600m</span>
                  </div>
                </div>
                <div className="climate-kpi-value sdp-tele__v">
                  <span>{ndirCorr.correctedPpm}</span>
                  <span className="sdp-tele__u">ppm compensados</span>
                  <small style={{ fontSize: 11, color: 'var(--ink-2)', fontWeight: 400 }}>({ndirCorr.rawPpm} raw)</small>
                </div>
                <div className="climate-kpi-sub">
                  <span>Beer-Lambert {(co2Correction&&co2Correction.pressureHpa)||liveTelemetry.config.pressureHpa||745} hPa: <strong>{ndirCorr.baroFactor}x</strong> (+{ndirCorr.deltaPpm} ppm) · Max: {defaultTargets.co2_ppm.max} ppm</span>
                </div>
              </div>
            );
          })()}

          {/* 4. VPD & Punto de Rocío */}
          <div className="climate-kpi-card sdp-tele">
            <div className="climate-kpi-header">
              <span>VPD & Psicrometría</span>
              <div style={{display:'flex',gap:6,alignItems:'center'}}>
                <span className="sdp-provenance">Estimado · derivado de T° y HR</span>
                <span style={{color: vpd >= 0.10 && vpd <= 0.50 ? 'var(--moss-700)' : 'var(--accent-terracotta)'}}>
                  {vpd >= 0.10 && vpd <= 0.50 ? 'Transpiración en banda objetivo' : 'Fuera de Rango'}
                </span>
              </div>
            </div>
            <div className="climate-kpi-value sdp-tele__v">
              <span>{vpd}</span>
              <span className="sdp-tele__u">kPa</span>
            </div>
            <div className="climate-kpi-sub">
              <span>Punto de Rocío (Tdp): {dewPoint}°C · ΔT anti-rocío: {(currentMetrics.temp - dewPoint).toFixed(1)}°C</span>
            </div>
          </div>

          {/* 5. Ventilación Dinámica FAE & AC Infinity Extractor */}
          {(() => {
            // A substrate weight is not a measurement of active fungal biomass.
            const missing=[];
            if(!lotesEnSala.length) missing.push('Sin lote en la sala');
            if(lotesEnSala.some(l=>!Number.isFinite(l.biomasaActivaKg)||l.biomasaActivaKg<=0)) missing.push('Falta registrar la biomasa fúngica activa de cada lote');
            const speciesKeys=lotesEnSala.map(l=>[l.sKey,l.speciesKey,l.especieKey,l.recipeRef?.sKey].find(k=>k&&(SPP[k]||climateMath?.SPECIES_RESPIRATION_RATES?.[k]||climateMath?.SPECIES_KEY_ALIASES?.[k]))||(l.especie?Object.keys(SPP).find(k=>SPP[k].name===l.especie):null));
            if(speciesKeys.some(k=>!k)) missing.push('Falta identificar la especie de cada lote');
            if(climateMath?.SPECIES_RESPIRATION_RATES&&speciesKeys.some(k=>k&&!climateMath.SPECIES_RESPIRATION_RATES[k]&&!climateMath.SPECIES_KEY_ALIASES?.[k])) missing.push('El modelo FAE no tiene parámetros para la especie registrada');
            if(new Set(speciesKeys).size>1) missing.push('El modelo FAE no admite varias especies en una sala');
            if(!Number.isFinite(room.volumeM3)||room.volumeM3<=0) missing.push('Falta configurar el volumen de la sala');
            if(!Number.isFinite(room.fanRatedCfm)||room.fanRatedCfm<=0) missing.push('Falta configurar el caudal del extractor');
            if(!climateMath?.calcDynamicFAE) missing.push('Modelo FAE no disponible');
            const activeBiomassKg=lotesEnSala.reduce((sum,l)=>sum+(l.biomasaActivaKg||0),0);
            const faeCalc=missing.length?null:climateMath.calcDynamicFAE(activeBiomassKg,speciesKeys[0],{
              targetPpm:defaultTargets.co2_ppm.target, outdoorPpm:420,
              roomVolumeM3:room.volumeM3, fanRatedCfm:room.fanRatedCfm,
            });
            return <div className="climate-kpi-card" data-testid="room-fae" style={{gridColumn:'span 2'}}>
              <div className="climate-kpi-header"><span><AppIcon name="wind" size={13} style={{marginRight:4}} /> Ventilación Dinámica FAE (Extracción)</span></div>
              {faeCalc?<>
                <p className="sdp-provenance">Estimación del modelo · Biomasa declarada: {activeBiomassKg.toFixed(1)} kg · Volumen nominal: {room.volumeM3.toFixed(2)} m³ · CO₂ exterior supuesto: 420 ppm</p>
                <strong>{faeCalc.requiredCfm} CFM</strong> ({faeCalc.requiredM3h} m³/h · {faeCalc.effectiveAch} ACH)
                <p>{faeCalc.schedule.recommendation} · Duty Cycle: {faeCalc.dutyCyclePct}%</p>
              </>:<p role="status">{!lotesEnSala.length?'Sin lote en la sala. No se calcula ventilación.':missing.join('. ')+'. No se calcula ventilación.'}</p>}
            </div>;
          })()}
        </div>

        {/* Panel de Sintonizador Culinario & Vector de Balance de la Trinidad */}
        <div className="climate-chart-panel" style={{ marginTop: 16 }}>
          <div className="climate-chart-head">
            <div>
              <h3 style={{margin:0,fontFamily:'var(--font-display)',fontSize:15,color:'var(--ink-0)'}}>
                <AppIcon name="target" size={13} style={{marginRight:4}} /> Sintonizador Culinario & Vector de Balance de la Trinidad
              </h3>
              <div style={{fontFamily:'var(--font-sans)',fontSize:11,color:'var(--ink-2)',marginTop:2}}>
                Sintoniza el clima ideal de la carpa para efectos morfológicos culinarios con chefs
              </div>
            </div>
          </div>
          
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(min(280px, 100%), 1fr))',gap:20,marginTop:16}}>
            {/* Controles y Sliders */}
            <div style={{display:'flex',flexDirection:'column',gap:16}}>
              {/* Selector Culinario */}
              <div style={{display:'flex',flexDirection:'column',gap:6}}>
                <label htmlFor="active-culinary-profile" style={{display:'block',fontFamily:'var(--font-mono)',fontSize:11,fontWeight:800,color:'var(--ink-1)',textTransform:'uppercase'}}>
                  Efecto Gastronómico Deseado:
                </label>
                <select 
                  id="active-culinary-profile"
                  name="active-culinary-profile"
                  value={activeCulinaryKey} 
                  onChange={(e) => handleCulinarySelect(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 'var(--sim-radius-sm)',
                    border: '1px solid var(--line-0)',
                    background: 'var(--paper-0)',
                    color: 'var(--ink-0)',
                    fontFamily: 'var(--font-sans)',
                    fontSize: 13
                  }}
                >
                  <option value="firme">Textura Firme / Carne Densa (Salteados)</option>
                  <option value="gigante">Sombrero Gigante / Tipo Bistec (Relleno)</option>
                  <option value="crujiente">Tallo Carnoso y Crujiente (Yakitori)</option>
                  <option value="umami">Sabor Umami Concentrado (Choque Frío)</option>
                  <option value="conservacion">Máxima Vida Útil (Cap Seco)</option>
                </select>
                <span style={{fontSize:11,fontFamily:'var(--font-sans)',color:'var(--ink-1)',fontStyle:'italic'}}>
                  {CULINARY_PROFILES[activeCulinaryKey].gastronomy}
                </span>
              </div>

              {/* Targets details */}
              <div style={{background:'var(--paper-2)',border:'1px solid var(--line-0)',borderRadius:'var(--sim-radius-sm)',padding:10,fontSize:11,fontFamily:'var(--font-mono)',color:'var(--ink-1)'}}>
                <div><strong>Target Fructificación:</strong> T: {CULINARY_PROFILES[activeCulinaryKey].tempIdeal.toFixed(1)}°C | HR: {CULINARY_PROFILES[activeCulinaryKey].rhIdeal.toFixed(0)}% | CO₂: {CULINARY_PROFILES[activeCulinaryKey].co2Ideal} ppm</div>
                <div style={{marginTop:4,fontFamily:'var(--font-sans)',fontSize:11,color:'var(--ink-1)'}}>{CULINARY_PROFILES[activeCulinaryKey].directives}</div>
              </div>

              {/* Match Score */}
              <div style={{display:'flex',flexDirection:'column',gap:4}}>
                <div style={{display:'flex',justifyContent:'space-between',fontFamily:'var(--font-mono)',fontSize:11,fontWeight:800,color:'var(--ink-1)',textTransform:'uppercase'}}>
                  <span>Sintonía Culinaria (Match):</span>
                  <span style={{fontWeight:700,color:matchScore >= 80 ? 'var(--accent-olive)' : matchScore >= 50 ? 'var(--accent-terracotta)' : 'var(--accent-rust)'}}>
                    {matchScore}%
                  </span>
                </div>
                <div style={{width:'100%',height:8,background:'var(--paper-2)',borderRadius:999,overflow:'hidden',border:'1px solid var(--line-0)'}}>
                  <div style={{
                    width:`${matchScore}%`,
                    height:'100%',
                    background: matchScore >= 80 ? 'var(--accent-olive)' : matchScore >= 50 ? 'var(--accent-terracotta)' : 'var(--accent-rust)',
                    transition:'width 0.3s ease'
                  }} />
                </div>
              </div>

              {/* Sliders */}
              <div style={{display:'flex',flexDirection:'column',gap:12}}>
                {/* Temp Slider */}
                <div style={{display:'flex',flexDirection:'column',gap:4}}>
                  <div style={{display:'flex',justifyContent:'space-between',fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)'}}>
                    <span>TEMP: {tempProj.toFixed(1)} °C</span>
                    <span>Meta: {CULINARY_PROFILES[activeCulinaryKey].tempIdeal.toFixed(1)}°C</span>
                  </div>
                  <input 
                    type="range" 
                    min="8" 
                    max="32" 
                    step="0.5" 
                    value={tempProj} 
                    onChange={e => setTempProj(parseFloat(e.target.value))}
                    id="climate-temp-projection" name="climate-temp-projection" aria-label="Proyección de temperatura (°C)" aria-valuetext={`${tempProj} °C`}
                    style={{width:'100%'}}
                  />
                </div>
                
                {/* Hum Slider */}
                <div style={{display:'flex',flexDirection:'column',gap:4}}>
                  <div style={{display:'flex',justifyContent:'space-between',fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)'}}>
                    <span>HUMEDAD: {rhProj.toFixed(0)} %</span>
                    <span>Meta: {CULINARY_PROFILES[activeCulinaryKey].rhIdeal.toFixed(0)}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="40" 
                    max="99" 
                    step="1" 
                    value={rhProj} 
                    onChange={e => setRhProj(parseInt(e.target.value))}
                    id="climate-rh-projection" name="climate-rh-projection" aria-label="Proyección de humedad relativa (%)" aria-valuetext={`${rhProj} %`}
                    style={{width:'100%'}}
                  />
                </div>

                {/* CO2 Slider */}
                <div style={{display:'flex',flexDirection:'column',gap:4}}>
                  <div style={{display:'flex',justifyContent:'space-between',fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)'}}>
                    <span>CO₂: {co2Proj} ppm</span>
                    <span>Meta: {CULINARY_PROFILES[activeCulinaryKey].co2Ideal} ppm</span>
                  </div>
                  <input 
                    type="range" 
                    min="300" 
                    max="2200" 
                    step="25" 
                    value={co2Proj} 
                    onChange={e => setCo2Proj(parseInt(e.target.value))}
                    id="climate-co2-projection" name="climate-co2-projection" aria-label="Proyección de nivel de CO₂ (ppm)" aria-valuetext={`${co2Proj} ppm`}
                    style={{width:'100%'}}
                  />
                </div>
              </div>

              {/* Directives & Morphology Text */}
              <div style={{fontSize:11,fontFamily:'var(--font-sans)',color:'var(--ink-1)',borderTop:'1px dashed var(--line-0)',paddingTop:8}}>
                <strong>Predicción de Morfología:</strong> {CULINARY_PROFILES[activeCulinaryKey].morphology}
              </div>

              {/* Regulator snap buttons */}
              <div style={{display:'grid',gridTemplateColumns:'repeat(3, 1fr)',gap:6,borderTop:'1px dashed var(--line-0)',paddingTop:10}}>
                <button 
                  type="button" 
                  onClick={() => setRhProj(CULINARY_PROFILES[activeCulinaryKey].rhIdeal)}
                  style={{cursor:'pointer',minHeight:44,padding:'6px 4px',fontSize:11,fontFamily:'var(--font-mono)',letterSpacing:'.08em',textTransform:'uppercase',border:'1px solid var(--rule)',background:'var(--paper-50)',color:'var(--ink-900)',borderRadius:0}}
                >
                  Nivelar Neb.
                </button>
                <button 
                  type="button" 
                  onClick={() => setCo2Proj(CULINARY_PROFILES[activeCulinaryKey].co2Ideal)}
                  style={{cursor:'pointer',minHeight:44,padding:'6px 4px',fontSize:11,fontFamily:'var(--font-mono)',letterSpacing:'.08em',textTransform:'uppercase',border:'1px solid var(--rule)',background:'var(--paper-50)',color:'var(--ink-900)',borderRadius:0}}
                >
                  Nivelar FAE
                </button>
                <button 
                  type="button" 
                  onClick={() => setTempProj(CULINARY_PROFILES[activeCulinaryKey].tempIdeal)}
                  style={{cursor:'pointer',minHeight:44,padding:'6px 4px',fontSize:11,fontFamily:'var(--font-mono)',letterSpacing:'.08em',textTransform:'uppercase',border:'1px solid var(--rule)',background:'var(--paper-50)',color:'var(--ink-900)',borderRadius:0}}
                >
                  Equilibrar T°
                </button>
              </div>
            </div>

            {/* Radar Canvas Plot */}
            <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',border:'1px solid var(--line-0)',background:'var(--paper-0)',padding:12,borderRadius:'var(--sim-radius-sm)'}}>
              <span style={{fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-2)',textTransform:'uppercase',marginBottom:8}}>
                Interactivo (arrastrar los puntos)
              </span>
              <canvas 
                role="img" aria-label="Comparación visual de temperatura, humedad y CO₂. La proyección se ajusta con los controles anteriores."
                ref={canvasRef} 
                width="220" 
                height="220" 
                style={{background:'var(--paper-1)',border:'1px solid var(--line-0)',borderRadius:4}}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
              />
              <div style={{marginTop:8,fontSize:11,fontFamily:'var(--font-sans)',color:'var(--ink-2)',textAlign:'center',maxWidth:240}}>
                Triángulo sólido: Sensores en vivo (Compensados).<br/>
                Línea discontinua: Proyección del simulador.
              </div>
            </div>
          </div>
        </div>

        {/* Panel de Gráficos de Series Temporales */}
        <div className="climate-chart-panel">
          <div className="climate-chart-head">
            <div>
              <h3 style={{margin:0,fontFamily:'var(--font-display)',fontSize:15,color:'var(--ink-0)'}}>
                <AppIcon name="chart" size={14} style={{marginRight:6}} /> Series Temporales de Telemetría Ambiental
              </h3>
              <div style={{fontFamily:'var(--font-sans)',fontSize:11,color:'var(--ink-2)',marginTop:2}} data-testid="climate-series-provenance" data-series-live={seriesAreLive?'true':'false'}>
                {seriesAreLive
                  ? `Serie medida · ${((roomLive&&roomLive.series&&roomLive.series.temperature_c)||[]).length} muestras del buffer en vivo, comparadas con las bandas del RoomCycle activo`
                  : 'Sin serie medida todavía · curva de referencia comparada con las bandas del RoomCycle activo'}
              </div>
            </div>

            <div className="climate-range-pills" role="group" aria-label="Intervalo de las series ambientales">
              {['1h', '6h', '24h'].map(rng => (
                <button
                  key={rng}
                  type="button"
                  className={`climate-range-pill ${climateTimeRange === rng ? 'on' : ''}`}
                  aria-pressed={climateTimeRange === rng}
                  aria-label={`${rng === '1h' ? 'Última hora' : rng === '6h' ? 'Últimas 6 horas' : 'Últimas 24 horas'}`}
                  onClick={() => setClimateTimeRange(rng)}
                >
                  {rng}
                </button>
              ))}
            </div>
          </div>

          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(min(280px, 100%), 1fr))',gap:14,marginTop:8}}>
            {/* Gráfico 1: Temperatura */}
            <div>
              <div style={{display:'flex',justifyContent:'space-between',fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)',marginBottom:4}}>
                <span>TEMPERATURA (°C)</span>
                <span>Banda: {defaultTargets.temperature_c.min}°C - {defaultTargets.temperature_c.max}°C</span>
              </div>
              <div className="climate-svg-wrap">
                <svg role="img" aria-label={`Temperatura: ${climateTimeRange} · ${seriesAreLive ? 'serie medida' : 'curva de referencia'}`} viewBox="0 0 500 120" preserveAspectRatio="none" style={{width:'100%',height:'100%',display:'block'}}>
                  {/* Sombreado de banda óptima */}
                  {tempBand && <rect data-testid="climate-band-temp" x="0" y={tempBand.y} width="500" height={tempBand.height} fill="color-mix(in srgb, var(--ink-700) 12%, transparent)" />}
                  {tempBand && tempBand.target != null && <line x1="0" y1={tempBand.target} x2="500" y2={tempBand.target} stroke="color-mix(in srgb, var(--ink-700) 45%, transparent)" strokeDasharray="4 4" strokeWidth="1" />}
                  <polyline fill="none" stroke="var(--ink-700)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={tempPoints} />
                </svg>
              </div>
            </div>

            {/* Gráfico 2: Humedad Relativa */}
            <div>
              <div style={{display:'flex',justifyContent:'space-between',fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)',marginBottom:4}}>
                <span>HUMEDAD RELATIVA (%RH)</span>
                <span>Banda: {defaultTargets.rh_pct.min}% - {defaultTargets.rh_pct.max}%</span>
              </div>
              <div className="climate-svg-wrap">
                <svg role="img" aria-label={`Humedad relativa: ${climateTimeRange} · ${seriesAreLive ? 'serie medida' : 'curva de referencia'}`} viewBox="0 0 500 120" preserveAspectRatio="none" style={{width:'100%',height:'100%',display:'block'}}>
                  {/* Sombreado de banda óptima */}
                  {rhBand && <rect data-testid="climate-band-rh" x="0" y={rhBand.y} width="500" height={rhBand.height} fill="color-mix(in srgb, var(--ink-700) 12%, transparent)" />}
                  {rhBand && rhBand.target != null && <line x1="0" y1={rhBand.target} x2="500" y2={rhBand.target} stroke="color-mix(in srgb, var(--ink-700) 45%, transparent)" strokeDasharray="4 4" strokeWidth="1" />}
                  <polyline fill="none" stroke="var(--ink-700)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={rhPoints} />
                </svg>
              </div>
            </div>

            {/* Gráfico 3: CO2 NDIR */}
            <div>
              <div style={{display:'flex',justifyContent:'space-between',fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)',marginBottom:4}}>
                <span>CO₂ (PPM)</span>
                <span>Límite FAE: &lt; {defaultTargets.co2_ppm.max} ppm</span>
              </div>
              <div className="climate-svg-wrap">
                <svg role="img" aria-label={`CO₂: ${climateTimeRange} · ${seriesAreLive ? 'serie medida' : 'curva de referencia'}`} viewBox="0 0 500 120" preserveAspectRatio="none" style={{width:'100%',height:'100%',display:'block'}}>
                  {co2LimitY != null && <line data-testid="climate-limit-co2" x1="0" y1={co2LimitY} x2="500" y2={co2LimitY} stroke="color-mix(in srgb, var(--ink-700) 55%, transparent)" strokeDasharray="4 4" strokeWidth="1" />}
                  <polyline fill="none" stroke="var(--ink-700)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={co2Points} />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Actuadores: el control vive en el firmware del nodo (DEC-001); Setas OS solo lee estado.
            Relés comandados, alarmas y consigna salen del último node_status del nodo; sin
            estado recibido dice "sin datos del nodo" y sin perfil "sala sin automatización".
            No hay controles de escritura. */}
        <RoomAutomationPanel view={buildRoomNodeAutomation(selectedClimateRoom)}/>
      </div>
    );
  };

  // Invoke unconditionally so React preserves the panel DOM and hook state.
  const climateDashboardView = useClimateDashboardView();

  const BitacoraSection=()=>(
<div>
  {fieldOperatorRole==='direccion'&&<PilotResetPanel counts={{lotes:bitLotes.length,bolsas:bitBolsas.length,cosechas:bitCosechas.length}} onReset={resetForPilot}/>}
  <PrototypeTrialsPanel key={bitLotes.length} saved={saved} active={recipe.length&&balanced?{recipe,sKey}:null} onReload={()=>location.reload()} onPrepare={(plan,arm)=>{const next=arm.recipeSnapshot.recipe.map(r=>({...r}));confirmReplaceDraft(next,{sKey:arm.recipeSnapshot.sKey},()=>{setSelectedTrial({experimentId:plan.id,armId:arm.id,title:plan.title,label:arm.label});setHasPickedSpecies(true);replaceDraft(next,{sKey:arm.recipeSnapshot.sKey});goTab('formular');});}}/>

            <div className="panel" style={{paddingBottom:0,marginBottom:0}}>
              <div className="bit-context-actions" style={{display:'flex',alignItems:'center',gap:6,minHeight:44,paddingBottom:8,flexWrap:'wrap'}}>
                <button className={'inv-btn inv-btn-sec inv-btn-sm'+(bitTab==='bit_comparador'?' on':'')} onClick={()=>goBitTab('bit_comparador')}>Comparar lotes</button>
                <button className={'inv-btn inv-btn-sec inv-btn-sm'+(bitTab==='bit_ficha'?' on':'')} onClick={()=>goBitTab('bit_ficha')} disabled={!bitActiveLoteId} style={{opacity:bitActiveLoteId?1:0.45}}>Ficha experimental</button>
                {bitActiveLoteId&&(
                  <button
                    className="inv-btn inv-btn-sec inv-btn-sm"
                    onClick={()=>openThermalForLote(bitActiveLoteId)}
                    title="Imprimir etiquetas térmicas para este lote"
                    style={{display:'flex',alignItems:'center',gap:4}}
                  >
                    <AppIcon name="print" size={13} style={{marginRight:4}} /> Etiquetas
                  </button>
                )}
                <button
                  className="inv-btn inv-btn-sec inv-btn-sm"
                  onClick={()=>sincronizarFichasPublicas()}
                  title="Sincronizar fichas públicas de trazabilidad con Firestore"
                  style={{display:'flex',alignItems:'center',gap:4}}
                >
                  <AppIcon name="globe" size={13} style={{marginRight:4}} /> Sincronizar Fichas
                </button>
                <button
                  className="inv-btn inv-btn-sec inv-btn-sm"
                  onClick={()=>openThermalForCrate('CAN-01')}
                  title="Imprimir etiquetas de canastilla grado alimentario (CAN-XX)"
                  style={{display:'flex',alignItems:'center',gap:4}}
                >
                  <AppIcon name="tag" size={12} style={{marginRight:4}} /> Canastilla
                </button>
                {publicSyncStatus?.running&&<span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--moss-700)',marginLeft:6,alignSelf:'center',display:'inline-flex',alignItems:'center',gap:4}}><AppIcon name="clock" size={12} /> Sincronizando...</span>}
                {bitActiveLoteId&&<span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-500)',marginLeft:'auto',alignSelf:'center',paddingRight:4}}>{bitLotes.find(lt=>lt.id===bitActiveLoteId)?.codigo}</span>}
                {(()=>{
                  const syncQueueApi=typeof window!=='undefined'?window.SetasSyncQueue:null;
                  const st=syncQueueApi?syncQueueApi.stats(syncQueue,Date.now()):{pending:0,stuck:0};
                  const label=syncQueueApi?syncQueueApi.describeForOperator(st):'Sincronizado';
                  return <span data-testid="sync-indicator" role="status" aria-live="polite" aria-atomic="true" style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:st.stuck>0?'var(--status-error)':(st.pending>0?'var(--ink-500)':'inherit'),marginLeft:8,alignSelf:'center',display:'flex',alignItems:'center',gap:6}}>
                    {label}
                    {remoteSyncNote()}
                    {st.stuck>0&&<button type="button" className="inv-btn inv-btn-sec inv-btn-sm" onClick={()=>{
                      const next=syncQueueApi.retryStuck(syncQueue,Date.now());
                      setSyncQueue(next);
                      try{writeLocal('sdp_sync_queue',syncQueueApi.serialize(next));}catch(e){}
                    }}>Reintentar</button>}
                  </span>;
                })()}
              </div>
            </div>

            <CultureLineageView lotes={bitLotes} bolsas={bitBolsas} cosechas={bitCosechas} onOpenBatch={id=>{setBitActiveLoteId(id);goBitTab('bit_ficha',true);}} onLink={(id,spawnGenerationId,cultureRecords)=>updateBitLote(id,{spawnGenerationId,cultureRecords})}/>
            {bitTab==='bit_dash'&&(
              <div className="panel">
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16,flexWrap:'wrap',gap:8}}>
                  <div className="sec" style={{marginBottom:0,borderBottom:'none'}}>Lotes experimentales <span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'var(--ink-500)',fontWeight:400}}>({bitLotes.length})</span></div>
                  <div style={{display:'flex',gap:6}}>
                    <button onClick={()=>setBitDashView('grid')} style={{padding:'6px 12px',background:bitDashView==='grid'?'var(--ink-900)':'var(--paper-50)',color:bitDashView==='grid'?'var(--paper-0)':'var(--ink-700)',border:'1px solid var(--border-soft)',borderRadius:'var(--r-xs)',fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-sm)",cursor:'pointer',transition:'background-color .12s,border-color .12s,color .12s,transform .12s'}}>⊞ Cuadrícula</button>
                    <button onClick={()=>setBitDashView('tabla')} style={{padding:'6px 12px',background:bitDashView==='tabla'?'var(--ink-900)':'var(--paper-50)',color:bitDashView==='tabla'?'var(--paper-0)':'var(--ink-700)',border:'1px solid var(--border-soft)',borderRadius:'var(--r-xs)',fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-sm)",cursor:'pointer',transition:'background-color .12s,border-color .12s,color .12s,transform .12s'}}>≡ Tabla</button>
                    <button onClick={()=>{setBitNuevoForm(p=>Object.keys(p).length?p:buildBitNuevoForm());setShowBitNuevo(true);}} className="inv-btn inv-btn-pri">+ Nueva prueba</button>
                  </div>
                </div>
                {lotCodeDuplicates.length>0&&(<div role="alert" data-testid="lot-code-duplicates" style={{marginBottom:16,padding:'10px 12px',border:'1px solid var(--status-error)',borderRadius:'var(--r-md)',color:'var(--ink-900)'}}><strong>Código de lote duplicado (DEC-030).</strong> {lotCodeDuplicates.map(d=>`${d.codigo}: lo conserva el lote creado primero; ${d.duplicates.length} lote(s) más no se publican`).join(' · ')}. No imprimir etiquetas de esos lotes; avisar a Dirección.</div>)}
                {bitLotes.length>0&&(()=>{const allStats=bitLotes.map(lt=>({lt,s:calcLoteStats(lt.id)}));const wd=allStats.filter(x=>x.s&&x.s.totalFresco>0);const avgBE=wd.length?wd.reduce((s,x)=>s+(x.s.be||0),0)/wd.length:null;const beWorst=beWorstOf(wd.map(x=>({speciesKey:beSpeciesKeyOf(x.lt),be:x.s.be})));const ws=allStats.filter(x=>x.s);const avgCont=ws.length?ws.reduce((s,x)=>s+(x.s.contPct||0),0)/ws.length:null;const totalKg=allStats.reduce((s,x)=>s+(x.s?.totalFresco||0),0);return(<div className="inv-stat-row" style={{marginBottom:16}}><div className="inv-stat"><div className="inv-stat-val">{bitLotes.length}</div><div className="inv-stat-lbl">Lotes</div></div><div className="inv-stat"><div className="inv-stat-val" style={{color:BE_STATUS_COLOR[beWorst?.status]||'inherit'}} title={beWorst?`${BE_LIT_NOTE} Peor especie: ${beWorst.speciesKey?beWorst.speciesKey.replace('_',' ').replace(/^./,c=>c.toUpperCase()):'sin meta propia'} (${beWorst.be.toFixed(0)} %).`:undefined}>{avgBE!=null?avgBE.toFixed(0)+'%':'—'}</div><div className="inv-stat-lbl">BE media</div></div><div className="inv-stat"><div className="inv-stat-val" style={{color:avgCont!=null?contamColor(avgCont):'inherit'}}>{avgCont!=null?avgCont.toFixed(0)+'%':'—'}</div><div className="inv-stat-lbl">Contam. media</div></div><div className="inv-stat"><div className="inv-stat-val">{totalKg.toFixed(2)} kg</div><div className="inv-stat-lbl">Cosechado</div></div></div>);})()} 
                {bitLotes.length===0&&(<div style={{textAlign:'center',padding:'48px 20px',color:'var(--ink-500)',fontFamily:'var(--font-mono)',fontSize:"var(--text-base)",border:'1px dashed var(--border-soft)',borderRadius:'var(--r-md)'}}>Sin lotes experimentales registrados.<br/><button onClick={()=>{setBitNuevoForm(p=>Object.keys(p).length?p:buildBitNuevoForm());setShowBitNuevo(true);}} className="inv-btn inv-btn-pri" style={{marginTop:14}}>+ Crear primer lote</button></div>)}
                {bitLotes.length>0&&bitDashView==='grid'&&(
                  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:14}}>
                    {bitLotes.map(lote=>{
                      const stats=calcLoteStats(lote.id);const score=stats?calcLoteScore(stats):null;
                      const EC={incubacion:'var(--ochre-500)',fructificacion:'var(--moss-500)',completado:'var(--coral-700)',descartado:'var(--ink-400)'};
                      return(
                        <div key={lote.id} data-lote-id={lote.id} className="panel sdp-lote" style={{padding:0,overflow:'hidden',cursor:'pointer',margin:0,transition:'border-color .18s,transform .18s'}}
                          onClick={()=>{setBitActiveLoteId(lote.id);goBitTab('bit_ficha',true);}}
                          onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--ink-900)';e.currentTarget.style.transform='translateY(-2px)';}}
                          onMouseLeave={e=>{e.currentTarget.style.borderColor='';e.currentTarget.style.transform='';}}
                        >
                          <div style={{padding:'12px 14px',borderBottom:'1px solid var(--paper-300)',display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:8}}>
                            <div style={{minWidth:0}}>
                              <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-500)',marginBottom:2,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{lote.codigo}</div>
                              {SetasInventoryConsumptionApi.isPendingForLote(invOps,lote.id)&&<span className="chip" title="El consumo de bodega de este lote aún no se guardó en el servidor" style={{marginLeft:6}}>Pendiente de sincronizar inventario</span>}
                              <div style={{fontFamily:'var(--font-serif)',fontWeight:700,fontSize:"var(--text-md)",color:'var(--ink-900)',lineHeight:1.2}}>{lote.especie||'—'}</div>
                              {lote.especieCientifico&&<div style={{fontFamily:'var(--font-sci)',fontStyle:'italic',fontSize:"var(--text-sm)",color:'var(--ink-600)',marginTop:1}}>{lote.especieCientifico}</div>}
                            </div>
                            <div style={{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:4,flexShrink:0}}>
                              <span className="sdp-badge" style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",padding:'2px 7px',borderRadius:0,background:EC[lote.estado]||'var(--ink-400)',color:'var(--paper-0)',textTransform:'uppercase',letterSpacing:'var(--sim-tracking-label)'}}>{lote.estado}</span>
                              {score!==null&&<span style={{fontFamily:'var(--font-num)',fontSize:22,color:'var(--coral-700)',lineHeight:1}}>{score}<span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-400)'}}>/100</span></span>}
                            </div>
                          </div>
                          <div className="sdp-lote__meta" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:1,background:'var(--paper-300)'}}>
                            {[['Sanas',stats?`${stats.bolsasSanas}/${stats.numBolsas}`:'—'],['BE',stats?.be!=null?stats.be.toFixed(0)+'%':'—'],['Cosecha',stats?.totalFresco?stats.totalFresco.toFixed(2)+' kg':'—']].map(([lb,v])=>(<div key={lb} style={{background:'var(--paper-50)',padding:'8px 4px',textAlign:'center'}}><div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-2xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-700)',marginBottom:2}}>{lb}</div><div style={{fontFamily:'var(--font-num)',fontSize:"var(--text-md)",color:'var(--ink-900)'}}>{v}</div></div>))}
                          </div>
                          <div style={{padding:'8px 12px',display:'flex',justifyContent:'space-between',alignItems:'center',background:'var(--paper-100)',gap:8}}>
                            <span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-500)'}}>{lote.fechaInoculacion}</span>
                            <div style={{display:'flex',alignItems:'center',gap:6}}>
                              {lote.veredicto?<span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",padding:'2px 7px',borderRadius:0,background:'var(--moss-200)',color:'var(--moss-700)',fontWeight:700}}>{lote.veredicto}</span>:<span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-400)'}}>sin veredicto</span>}
                              <button
                                type="button"
                                className="inv-btn inv-btn-sec inv-btn-sm"
                                onClick={(e)=>{ e.stopPropagation(); openThermalForLote(lote.id); }}
                                title="Imprimir etiquetas térmicas del lote"
                                style={{padding:'3px 8px',fontSize:12}}
                              >
                                <AppIcon name="print" size={12} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                {bitLotes.length>0&&bitDashView==='tabla'&&(
                  <div className="inv-section">
                    <table className="inv-table">
                      <thead><tr><th>Código</th><th>Especie</th><th>Fecha inoc.</th><th>Bolsas</th><th>BE</th><th>Contam.</th><th>Cosecha</th><th>Score</th><th>Estado</th><th>Veredicto</th><th style={{textAlign:'right'}}>Acciones</th></tr></thead>
                      <tbody>{bitLotes.map(lote=>{const stats=calcLoteStats(lote.id);const score=stats?calcLoteScore(stats):null;return(<tr key={lote.id}><td style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",whiteSpace:'nowrap'}}><button type="button" className="inv-table-link" onClick={()=>{setBitActiveLoteId(lote.id);goBitTab('bit_ficha',true);}} aria-label={`Abrir lote ${lote.codigo}`}>{lote.codigo}</button></td><td style={{fontFamily:'var(--font-body)',fontWeight:700}}>{lote.especie}</td><td style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)"}}>{lote.fechaInoculacion}</td><td>{stats?`${stats.bolsasSanas}/${stats.numBolsas}`:lote.numBolsas}</td><td title={BE_LIT_NOTE} style={{color:beColorFor(lote,stats?.be),fontWeight:700}}>{stats?.be!=null?stats.be.toFixed(0)+'%':'—'}</td><td style={{color:contamColor(stats?.contPct)}}>{stats?.contPct!=null?stats.contPct.toFixed(0)+'%':'—'}</td><td>{stats?.totalFresco?stats.totalFresco.toFixed(2)+' kg':'0 kg'}</td><td>{score!==null?score+'/100':'—'}</td><td><span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",padding:'2px 6px',borderRadius:8,background:'var(--paper-300)'}}>{lote.estado}</span></td><td>{lote.veredicto?<span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",padding:'2px 6px',borderRadius:8,background:'var(--moss-200)',color:'var(--moss-700)'}}>{lote.veredicto}</span>:'—'}</td><td><div style={{display:'flex',gap:4,justifyContent:'flex-end'}}><button type="button" className="inv-btn inv-btn-sec inv-btn-sm" onClick={()=>openThermalForLote(lote.id)} title="Imprimir etiquetas térmicas"><AppIcon name="print" size={12} /></button><button type="button" className="inv-btn inv-btn-sec inv-btn-sm" onClick={()=>requireAdmin(deleteBitLote)(lote.id)} aria-label={"Eliminar lote "+lote.codigo}><AppIcon name="close" size={12} /></button></div></td></tr>);})}</tbody>
                    </table>
                    <div style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--ink-500)',marginTop:6}}>{BE_LIT_NOTE}</div>
                  </div>
                )}
              </div>
            )}

            {bitTab==='bit_bolsas'&&bitActiveLoteId&&(()=>{
              const lote=bitLotes.find(lt=>lt.id===bitActiveLoteId);if(!lote) return null;
              const bolsas=bitBolsas.filter(b=>b.loteId===bitActiveLoteId);
              const stats=calcLoteStats(bitActiveLoteId);
              // 'aislada' viene de BAG_STATE_LABELS (batch-sheet.js): separa "bajo
              // observación" de la contaminación confirmada, con un color propio
              // (nunca el rojo de 'contaminada').
              const bagStateLabels=(batchSheetApi&&batchSheetApi.BAG_STATE_LABELS)||{};
              const EB={'':{c:'var(--ink-500)',l:'Sin evaluar'},sana:{c:'var(--moss-700)',l:'Sana'},contaminada:{c:'var(--coral-700)',l:'Contaminada'},dudosa:{c:'var(--ochre-500)',l:'Dudosa'},aislada:{c:'var(--slate-500)',l:bagStateLabels.aislada||'Aislada'},descartada:{c:'var(--ink-400)',l:'Descartada'}};
              return(
                <div className="panel" data-testid="active-lote" data-lote-id={lote.id}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12,flexWrap:'wrap',gap:8}}>
                    <div>
                      <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'var(--ink-500)'}}>{lote.codigo}</div>
                      <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:17,color:'var(--ink-900)'}}>{lote.especie}</div>
                      {lote.especieCientifico&&<div style={{fontFamily:'var(--font-sci)',fontStyle:'italic',fontSize:"var(--text-sm)",color:'var(--ink-600)'}}>{lote.especieCientifico}</div>}
                    </div>
                    <div style={{display:'flex',gap:6,flexWrap:'wrap',alignItems:'center'}}>
                      <button
                        type="button"
                        className="inv-btn inv-btn-sec"
                        onClick={()=>setPublicTraceModalLoteId(lote.id)}
                        style={{display:'flex',alignItems:'center',gap:6,fontSize:"var(--text-sm)",padding:'6px 12px'}}
                        title="Ver ficha pública de trazabilidad de cara al cliente"
                      >
                        <AppIcon name="globe" size={13} color="var(--moss-700)" /> Ficha Pública QR
                      </button>
                      <button
                        type="button"
                        className="inv-btn inv-btn-sec"
                        onClick={()=>openThermalForLote(lote.id)}
                        style={{display:'flex',alignItems:'center',gap:6,fontSize:"var(--text-sm)",padding:'6px 12px'}}
                        title="Imprimir rollo completo de etiquetas térmicas con QR"
                      >
                        <AppIcon name="print" size={12} style={{marginRight:4}} /> Imprimir Rollo QR ({lote.numBolsas||12} bolsas)
                      </button>
                      <select name={`loteVerdict-${lote.id}`} aria-label={`Veredicto del lote ${lote.codigo}`} value={lote.veredicto||''} onChange={e=>updateBitLote(lote.id,{veredicto:e.target.value})} className="inv-input" style={{width:'auto',fontSize:"var(--text-sm)",padding:'6px 10px'}}>
                        <option value="">— veredicto —</option>
                        {['prometedora','descartar','repetir','ajustar humedad','riesgo contaminación','buena para escalar'].map(v=><option key={v} value={v}>{v}</option>)}
                      </select>
                      {/* La etapa no se elige en un selector libre: cambia con las
                          acciones del flujo (ficha del lote), que validan la
                          transición y, con sesión, las acepta el servidor. */}
                      <span data-testid={`lote-stage-${lote.id}`} className="inv-input" style={{width:'auto',fontSize:"var(--text-sm)",padding:'6px 10px',display:'inline-flex',alignItems:'center'}}>
                        Etapa: {batchSheetApi?.stateLabel?batchSheetApi.stateLabel(loteLifecycleState(lote)):loteLifecycleState(lote)}
                      </span>
                      <button type="button" className="inv-btn inv-btn-sec" onClick={()=>openBatchSheetModal(lote)} style={{fontSize:"var(--text-sm)",padding:'6px 12px'}}>Cambiar etapa</button>
                    </div>
                  </div>
                  {stats&&(<div className="inv-stat-row" style={{marginBottom:14}}><div className="inv-stat"><div className="inv-stat-val">{stats.bolsasSanas}/{stats.numBolsas}</div><div className="inv-stat-lbl">Sanas</div></div><div className="inv-stat"><div className="inv-stat-val" style={{color:contamColor(stats.contPct)}}>{stats.contPct.toFixed(0)}%</div><div className="inv-stat-lbl">Contam.</div></div><div className="inv-stat"><div className="inv-stat-val">{stats.be!=null?stats.be.toFixed(0)+'%':'—'}</div><div className="inv-stat-lbl">BE</div></div><div className="inv-stat"><div className="inv-stat-val">{stats.totalFresco.toFixed(3)} kg</div><div className="inv-stat-lbl">Cosechado</div></div></div>)}
                  
                  <div style={{marginBottom:14}}>
                    <ColonizationScaleSelector
                      value={(()=>{
                        if(!bolsas.length) return 0;
                        const avgPct=bolsas.reduce((acc,cur)=>acc+(cur.colonizationPct||(cur.col100?100:cur.col50?50:cur.col25?25:0)),0)/bolsas.length;
                        return Math.round(avgPct/10)*10 || (bolsas.some(x=>x.col100)?100:bolsas.some(x=>x.col50)?50:bolsas.some(x=>x.col25)?25:10);
                      })()}
                      onChange={pct=>{
                        const today=new Date().toISOString().split('T')[0];
                        if(!bolsas.every(b=>{
                          const up={};
                          if(pct>=25&&!b.col25) up.col25=today;
                          if(pct>=50&&!b.col50) up.col50=today;
                          if(pct>=100&&!b.col100) up.col100=today;
                          up.colonizationPct=pct;
                          return updateBitBolsa(b.id,up);
                        })) return;
                        if(pct>=100&&workflow?.canTransition(loteLifecycleState(lote),'fruiting')){
                          requestLotTransition(lote,'fruiting');
                        }
                        setNoticeDlg({
                          title:'Avance registrado',
                          msg:`Se actualizó el avance de micelio al ${pct}% en las bolsas de ${lote.codigo}.`
                        });
                      }}
                      onQuickAction={act=>{
                        const today=new Date().toISOString().split('T')[0];
                        if(act==='primordios'){

                          if(!bolsas.every(b=>{
                            return updateBitBolsa(b.id,{col100:b.col100||today,colonizationPct:100});
                          })) return;
                          const aFruct=workflow?.canTransition(loteLifecycleState(lote),'fruiting')&&requestLotTransition(lote,'fruiting');
                          setNoticeDlg({title:'Primordios confirmados',msg:aFruct?`Lote ${lote.codigo}: paso a fructificación registrado.`:`Primordios registrados en ${lote.codigo}. La etapa no cambió.`});
                        } else if(act==='riego'){
                          setNoticeDlg({title:'Riego y Humedad OK',msg:`Verificación de humedad registrada para ${lote.codigo}.`});
                        } else if(act==='ventilacion'){
                          setNoticeDlg({title:'Ventilación activada',msg:`Ciclo de recambio de aire verificado para ${lote.codigo}.`});
                        }
                      }}
                    />
                  </div>
                  <div className="inv-section">
                    <table className="inv-table bolsas-table">
                      <thead><tr><th scope="col">Código</th><th scope="col">Estado</th><th scope="col">Col 25%</th><th scope="col">Col 50%</th><th scope="col">Col 100%</th><th scope="col">Observaciones</th><th scope="col">Superficie (infrarrojo)</th><th scope="col">Foto</th><th scope="col">Cosechas</th><th scope="col" style={{textAlign:'center'}}>Etiqueta</th></tr></thead>
                      <tbody>{bolsas.map(bolsa=>{
                        const cosBolsa=bitCosechas.filter(c=>c.bolsaId===bolsa.id);
                        const totalBolsa=cosBolsa.reduce((s,c)=>s+(parseFloat(c.pesoFresco)||0),0);
                        const est=EB[bolsa.estado]||EB[''];
                        return(
                          <tr key={bolsa.id}>
                            <td data-label="Código" style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",whiteSpace:'nowrap'}}>{bolsa.codigo}</td>
                            <td data-label="Estado">
                              <select name={`bagStatus-${bolsa.id}`} aria-label={`Estado de la bolsa ${bolsa.codigo}`} value={bolsa.estado??''} onChange={e=>updateBitBolsa(bolsa.id,{estado:e.target.value||null})} style={{width:'100%',padding:'3px 4px',fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",border:`1px solid ${est.c}`,borderRadius:3,background:'var(--paper-50)',color:est.c,cursor:'pointer'}}>
                                {Object.entries(EB).map(([k,v])=><option key={k} value={k}>{v.l}</option>)}
                              </select>
                            </td>
                            {[['col25','Col 25%'],['col50','Col 50%'],['col100','Col 100%']].map(([f,lbl])=>(
                              <td key={f} data-label={lbl}>
                                <input name={`${f}-${bolsa.id}`} aria-label={`${lbl} de la bolsa ${bolsa.codigo}`} type="date" value={bolsa[f]||''} onChange={e=>updateBitBolsa(bolsa.id,{[f]:e.target.value})} style={{width:'100%',padding:'2px 3px',fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",border:'1px solid var(--paper-300)',borderRadius:3,background:'var(--paper-50)'}}/>
                              </td>
                            ))}
                            <td data-label="Observaciones">
                              <BagObservationEditor bolsa={bolsa} onSave={updateBitBolsa}/>
                            </td>
                            <td data-label="Superficie (infrarrojo)">
                              <BagSurfaceEditor bolsa={bolsa} onSave={updateBitBolsa} operador={window.SetasFirebase?.auth?.currentUser?.uid||'operario_local'}/>
                            </td>
                            <td data-label="Foto" style={{textAlign:'center'}}>
                              {(bagPhotos[bolsa.id]||bolsa.foto)
                                ?<button type="button" className="inv-photo-remove" onClick={()=>removeBagPhoto(bolsa).catch(()=>setNoticeDlg({title:'No se pudo quitar la foto',msg:'Intentar de nuevo.'}))} aria-label={`Quitar foto de la bolsa ${bolsa.codigo}`} title="Quitar foto"><img src={bagPhotos[bolsa.id]||bolsa.foto} alt="" aria-hidden="true" width="28" height="28"/></button>
                                :<label className="inv-photo-upload">+foto<input name={`bagPhoto-${bolsa.id}`} aria-label={`Agregar foto a la bolsa ${bolsa.codigo}`} type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(!f) return;compressImageToDataURL(f).catch(()=>{setNoticeDlg({title:'No se pudo procesar la foto',msg:'Probar con otra imagen.'});return null;}).then(dataUrl=>dataUrl&&saveBagPhoto(bolsa.id,dataUrl).catch(()=>setNoticeDlg({title:'No se pudo guardar la foto',msg:'El almacenamiento del navegador no aceptó la foto. La bolsa y sus datos no cambiaron.'})));e.target.value='';}}/></label>}
                            </td>
                            <td data-label="Cosechas">
                              <div style={{display:'flex',alignItems:'center',gap:5}}>
                                <span style={{fontFamily:'var(--font-num)',fontSize:"var(--text-base)"}}>{totalBolsa>0?(totalBolsa/1000).toFixed(3)+' kg':'—'}</span>
                                <button type="button" className="inv-btn inv-btn-sec inv-btn-sm" aria-label={`Registrar cosecha para la bolsa ${bolsa.codigo}`} onClick={()=>{openHarvestCapture({bolsaId:bolsa.id,loteId:bitActiveLoteId,codigo:bolsa.codigo,flush:cosBolsa.length+1,fecha:new Date().toISOString().split('T')[0],pesoFresco:'',calidad:'',observaciones:''});setShowBitCosecha(true);}}>+</button>
                              </div>
                            </td>
                            <td data-label="Etiqueta" style={{textAlign:'center'}}>
                              <button
                                type="button"
                                className="inv-btn inv-btn-sec inv-btn-sm"
                                aria-label={`Imprimir etiqueta térmica para la bolsa ${bolsa.codigo}`}
                                title={`Imprimir etiqueta de la bolsa ${bolsa.codigo}`}
                                onClick={()=>openThermalForLote(bitActiveLoteId, { bagNum: bolsa.num })}
                              >
                                <AppIcon name="print" size={12} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}</tbody>
                    </table>
                  </div>
                </div>
              );
            })()}

            {bitTab==='bit_cosechas'&&bitActiveLoteId&&(()=>{
              const lote=bitLotes.find(lt=>lt.id===bitActiveLoteId);if(!lote) return null;
              const bolsas=bitBolsas.filter(b=>b.loteId===bitActiveLoteId);
              const cosechas=[...bitCosechas.filter(c=>c.loteId===bitActiveLoteId)].sort((a,b)=>new Date(a.fecha)-new Date(b.fecha));
              const stats=calcLoteStats(bitActiveLoteId);
              return(
                <div className="panel">
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
                    <div className="sec" style={{marginBottom:0,borderBottom:'none'}}>Cosechas — {lote.codigo}</div>
                    <button className="inv-btn inv-btn-pri" onClick={()=>{const fb=bolsas.find(b=>b.estado==='sana');openHarvestCapture({bolsaId:fb?.id||'',loteId:bitActiveLoteId,codigo:fb?.codigo||'',flush:1,fecha:new Date().toISOString().split('T')[0],pesoFresco:'',calidad:'',observaciones:''});setShowBitCosecha(true);}}>+ Registrar cosecha</button>
                  </div>
                  {stats&&stats.totalFresco>0&&(<div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:1,background:'var(--border-soft)',border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)',overflow:'hidden',marginBottom:14}}>{[['Total fresco',stats.totalFresco.toFixed(3)+' kg'],['BE estimada',stats.be!=null?stats.be.toFixed(1)+'%':'—'],['kg/bolsa sana',stats.bolsasSanas>0?(stats.totalFresco/stats.bolsasSanas).toFixed(3)+' kg':'—'],['Costo/kg',stats.costoKg!=null?'$'+Math.round(stats.costoKg).toLocaleString('es-CO'):'—']].map(([lb,v])=>(<div key={lb} style={{background:'var(--paper-50)',padding:'10px 8px',textAlign:'center'}}><div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-700)',marginBottom:3}}>{lb}</div><div style={{fontFamily:'var(--font-num)',fontSize:18,color:'var(--ink-900)'}}>{v}</div></div>))}</div>)}
                  {cosechas.length===0&&<div style={{textAlign:'center',padding:'32px',color:'var(--ink-500)',fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",border:'1px dashed var(--border-soft)',borderRadius:'var(--sim-r-sm)'}}>Sin cosechas registradas aún.</div>}
                  {cosechas.length>0&&(
                    <div className="inv-section">
                      <table className="inv-table">
                        <thead><tr><th scope="col">Bolsa</th><th scope="col">Flush</th><th scope="col">Fecha</th><th scope="col" style={{textAlign:'right'}}>Peso fresco (g)</th><th scope="col">Calidad</th><th scope="col">Observaciones</th><th scope="col"><span className="sr-only">Acciones</span></th></tr></thead>
                        <tbody>
                          {cosechas.map(c=>(
                            <tr key={c.id}>
                              <td style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)"}}>{c.codigo}</td>
                              <td style={{fontFamily:'var(--font-num)',fontSize:"var(--text-base)",textAlign:'center'}}>{c.flush}</td>
                              <td style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)"}}>{c.fecha}</td>
                              <td style={{textAlign:'right',fontFamily:'var(--font-num)',fontSize:"var(--text-base)"}}>{c.pesoFresco}</td>
                              <td style={{textAlign:'center',fontSize:"var(--text-sm)"}}>{c.calidad ? `${c.calidad}/5` : '—'}</td>
                              <td style={{fontFamily:'var(--font-body)',fontSize:"var(--text-sm)",color:'var(--ink-600)'}}>{c.observaciones}{(c.inmersionHoras!=null||c.inmersionMasaAntesG!=null)&&<div data-testid="harvest-row-immersion" style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)"}}>Inmersión {c.inmersionHoras??'?'} h{c.inmersionAguaC!=null?` · agua ${c.inmersionAguaC} °C`:''}{c.inmersionMasaAntesG>0&&c.inmersionMasaDespuesG!=null?` · +${Math.round(c.inmersionMasaDespuesG-c.inmersionMasaAntesG)} g (${(100*(c.inmersionMasaDespuesG/c.inmersionMasaAntesG-1)).toLocaleString('es-CO',{maximumFractionDigits:1})} %)`:''}</div>}</td>
                              <td>
                                <div style={{display:'flex',gap:4,justifyContent:'flex-end'}}>
                                  <button type="button" className="inv-btn inv-btn-sec inv-btn-sm" aria-label={`Imprimir etiqueta de canastilla para ${c.codigo}, flush ${c.flush}`} title="Imprimir etiqueta térmica de canastilla" onClick={()=>openThermalForCosecha(bitActiveLoteId, c)}><AppIcon name="print" size={12} /></button>
                                  <button type="button" className="inv-btn inv-btn-sec inv-btn-sm" aria-label={`Eliminar cosecha de ${c.codigo}, flush ${c.flush}`} onClick={()=>setConfirmDlg({title:'Eliminar cosecha',msg:`¿Eliminar la cosecha de ${c.codigo}, flush ${c.flush}? Esta acción no se puede deshacer.`,danger:true,confirmLabel:'Eliminar',onConfirm:()=>deleteBitCosecha(c.id)})}><AppIcon name="close" size={12} /></button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          <tr style={{borderTop:'2px solid var(--ink-900)'}}><td colSpan={3} style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-sm)",padding:'7px 12px'}}>Total</td><td style={{textAlign:'right',fontFamily:'var(--font-num)',fontSize:"var(--text-base)",fontWeight:700,padding:'7px 12px'}}>{cosechas.reduce((s,c)=>s+(parseFloat(c.pesoFresco)||0),0).toFixed(0)} g</td><td colSpan={3}></td></tr>
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })()}

            {bitTab==='bit_comparador'&&(()=>{
              const lotesConDatos=bitLotes.filter(lt=>{const s=calcLoteStats(lt.id);return s&&(s.totalFresco>0||s.numBolsas>0);});
              return(
                <div className="panel">
                  <div className="sec">Comparador de recetas</div>
                  {lotesConDatos.length<2&&<div style={{textAlign:'center',padding:'32px',color:'var(--ink-500)',fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",border:'1px dashed var(--border-soft)',borderRadius:'var(--sim-r-sm)'}}>Se requieren al menos 2 lotes para comparar. Actualmente: {lotesConDatos.length}.</div>}
                  {lotesConDatos.length>=2&&(<div className="inv-section"><table className="inv-table"><thead><tr><th>Lote / Receta</th><th>Especie</th><th style={{textAlign:'right'}}>Contam.</th><th style={{textAlign:'right'}}>Días col.</th><th style={{textAlign:'right'}}>BE</th><th style={{textAlign:'right'}}>kg/bolsa</th><th style={{textAlign:'right'}}>Costo/kg</th><th style={{textAlign:'center'}}>Score</th><th>Veredicto</th></tr></thead><tbody>{lotesConDatos.map(lote=>{const stats=calcLoteStats(lote.id);const score=calcLoteScore(stats);const VC={'prometedora':'var(--moss-500)','descartar':'var(--coral-700)','buena para escalar':'var(--moss-700)','riesgo contaminación':'var(--ochre-500)','repetir':'var(--ink-600)','ajustar humedad':'var(--ochre-600)'};return(<tr key={lote.id}><td style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)"}}><div style={{fontWeight:700,color:'var(--ink-900)'}}>{lote.codigo}</div>{lote.recipeRef&&<div style={{fontSize:"var(--text-xs)",color:'var(--ink-500)'}}>{lote.recipeRef.name}</div>}</td><td style={{fontFamily:'var(--font-body)',fontSize:"var(--text-base)"}}>{lote.especie}</td><td style={{textAlign:'right',color:contamColor(stats?.contPct,'var(--moss-700)'),fontWeight:700}}>{stats?.contPct!=null?stats.contPct.toFixed(0)+'%':'—'}</td><td style={{textAlign:'right'}}>{stats?.diasCol!=null?stats.diasCol.toFixed(1)+'d':'—'}</td><td title={BE_LIT_NOTE} style={{textAlign:'right',fontWeight:700,color:beColorFor(lote,stats?.be)}}>{stats?.be!=null?stats.be.toFixed(0)+'%':'—'}</td><td style={{textAlign:'right'}}>{stats?.bolsasSanas>0&&stats.totalFresco?(stats.totalFresco/stats.bolsasSanas).toFixed(3)+' kg':'—'}</td><td style={{textAlign:'right'}}>{stats?.costoKg!=null?'$'+Math.round(stats.costoKg).toLocaleString('es-CO'):'—'}</td><td style={{textAlign:'center',fontFamily:'var(--font-num)',fontSize:"var(--text-md)",color:'var(--coral-700)',fontWeight:700}}>{score!==null?score:'—'}</td><td><select value={lote.veredicto||''} onChange={e=>updateBitLote(lote.id,{veredicto:e.target.value})} style={{padding:'4px 7px',fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",border:'1px solid var(--border-soft)',borderRadius:4,background:'var(--paper-50)',color:VC[lote.veredicto]||'var(--ink-700)',width:'100%'}}><option value="">— sin veredicto —</option>{['prometedora','descartar','repetir','ajustar humedad','riesgo contaminación','buena para escalar'].map(v=><option key={v} value={v}>{v}</option>)}</select></td></tr>);})}</tbody></table><div style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--ink-500)',marginTop:6}}>{BE_LIT_NOTE}</div></div>)}
                </div>
              );
            })()}

            {bitTab==='bit_ficha'&&bitActiveLoteId&&(()=>{
              const lote=bitLotes.find(lt=>lt.id===bitActiveLoteId);if(!lote) return null;
              return isMobileViewport ? <BatchDetailMobile lote={lote}/> : <BatchDetailV2 lote={lote}/>;
            })()}
          </div>
  );

  const getSurfaceMode = (t) => {
    if (t === 'clima') return 'control';
    if (t === 'perito') return 'control';
    if (t === 'catalogo') return 'archive';
    if (t === 'market') return 'culinary';
    return 'field';
  };

  return(
    <main className="workspace app-workspace" data-mode={getSurfaceMode(tab)}>
      <div className="topbar">
        <button type="button" className="topbar-mark" onClick={()=>goTab('catalogo')} style={{cursor:'pointer',display:'flex',alignItems:'center',gap:10}}>
          <img src={resolveLogo('_standalone_imgs/logo-sdlp.png')} alt="Setas de la Peña" width="54" height="28" style={{width:54,height:'auto',maxHeight:28,objectFit:'contain'}} />
          <span style={{fontSize:15,fontWeight:700}}>Setas de la Peña</span>
        </button>
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <span className={`sdp-sync-chip ${isOnline?'sdp-sync-chip--synced':'sdp-sync-chip--pending'}`}>
            {isOnline ? 'CONECTADO · SINCRONIZADO' : 'MODO LOCAL · PENDIENTE'}
          </span>
        </div>
      </div>
      <nav className="fos-rail">
        <span className="fos-rail-mark" style={{position:'relative',width:91,display:'flex',alignItems:'center',justifyContent:'center',padding:'12px 4px 8px'}}>
          <img src={resolveLogo('_standalone_imgs/logo-sdlp.png')} alt="Setas de la Peña" width="80" height="42" style={{width:80,height:'auto',maxHeight:48,objectFit:'contain',display:'block'}} />
        </span>
        {NAV_GROUPS.map(g=>{const on=g.tabs.includes(tab);return(
          <button key={g.key} className={'fos-rail-btn'+(on?' on':'')} onClick={()=>goTab(g.tabs[0])}>{g.icon}<span>{g.label}</span></button>
        );})}
      </nav>
      <header className="hero" style={{display: (tab==='inicio'||tab==='home') ? 'none' : undefined}}>
        <div className="hero-inner">
          <div className="hero-copy">
            <div className="hero-eyebrow">Setas de la Peña — Simulador de recetas</div>
            <div className="hero-title">Diseño de<br/>Sustratos</div>
            <div className="hero-lede" style={{display:'block',marginTop:14,fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-500)'}}>Cálculo, optimización y trazabilidad de mezclas.</div>
          </div>
          <div className="hero-art">
            <img src={(window.__resources&&window.__resources.img_banner)||'_standalone_imgs/banner.png'} alt="" aria-hidden="true" width="720" height="480" />
          </div>
        </div>
      </header>

      <div className="wrap" data-view={tab}>
        {localWriteFailure&&<div role="alert" data-testid="local-save-error" className="panel" style={{borderColor:'var(--coral-700)',color:'var(--coral-700)',position:'sticky',top:0,zIndex:'var(--z-sticky-header)'}}>
          <strong>No se pudo guardar en este dispositivo.</strong> Algunos cambios pueden estar solo en pantalla y perderse al recargar. Mantener la app abierta, descargar un respaldo desde Datos y liberar espacio o habilitar el almacenamiento antes de reintentar.
        </div>}
        <div className="page-title-bar" style={{display:(tab==='catalogo'||tab==='inicio'||tab==='home')?'none':undefined}}>
          <span className="page-title-eyebrow">{PAGE_EYEBROWS[tab]||(RECETA_TABS.includes(tab)?'Receta':'Cultivo')}</span>
          <h1 className="page-title-h">{TAB_PAGE_TITLES[tab]}</h1>
          <div className="page-title-rule"></div>
        </div>
        {tab!=='inicio'&&(()=>{
          const activeGroup=NAV_GROUPS.find(g=>g.tabs.includes(tab));
          // El grupo "recetas" ya tiene su propio selector (catálogo/formular/optimizar arriba,
          // vía el shell externo Setas OS v5.dc.html) — evita duplicar esa sub-navegación aquí.
          if(!activeGroup||activeGroup.key==='recetas'||activeGroup.tabs.length<2) return null;
          return(
          <div className="fos-chips">
            {activeGroup.tabs.map(t=>(
              <button key={t} className={t===tab?'on':''} onClick={()=>goTab(t)}>{TAB_LABELS[t]}</button>
            ))}
          </div>
          );
        })()}

        {(tab==='home'||tab==='inicio')&&(()=>{
          // Cálculos y Métricas en vivo para el Centro de Mando
          const criticalStockItems = stockAlerts;
          const lowStockCount = criticalStockItems.length;
          const activeLotes = bitLotes.filter(l=>!['completado','descartado'].includes(l.estado));
          const operationalNow = Date.now();
          // La cola sale del motor de tareas: cada fila es una Tarea real con su
          // propio vencimiento. Antes se derivaba al vuelo de los lotes con
          // fechas fabricadas a partir del índice del array, así que los
          // contadores de "por resolver" y "pendientes" que veía el operario
          // salían de plazos inventados.
          const operationalQueue = taskEngine
            ? taskEngine.buildTodayFromTasks(bitTasks,buildTaskIndex(activeLotes),operationalNow)
            : [];
          const criticalTaskCount=operationalQueue.filter(item=>item.bucket==='critical').length;
          const overdueTaskCount=operationalQueue.filter(item=>item.bucket==='overdue').length;
          const blockedTaskCount=operationalQueue.filter(item=>item.bucket==='blocked').length;
          const pendingTaskCount=operationalQueue.filter(item=>!['later','context'].includes(item.bucket)).length;
          const incidentCount=criticalTaskCount+blockedTaskCount+lowStockCount;
          const operationStatus=criticalTaskCount>0
            ?{label:`${criticalTaskCount} crítica${criticalTaskCount===1?'':'s'}`,color:'color-mix(in oklab, var(--coral-700) 70%, black)',bg:'color-mix(in oklab, var(--coral-500) 12%, var(--paper-0))'}
            :(overdueTaskCount>0||incidentCount>0)
              ?{label:`${overdueTaskCount+incidentCount} por resolver`,color:'color-mix(in oklab, var(--ochre-700) 70%, black)',bg:'color-mix(in oklab, var(--ochre-500) 12%, var(--paper-0))'}
              :{label:'Operación estable',color:'color-mix(in oklab, var(--moss-700) 75%, black)',bg:'color-mix(in oklab, var(--moss-700) 10%, var(--paper-0))'};
          // Las bandas del rail leen directamente las filas del motor: taskId
          // como key, where/what/why ya resueltos contra el índice de lotes, y
          // objectId/objectType para poder abrir el lote o imprimir su etiqueta.
          const criticalLots=operationalQueue.filter(item=>item.bucket==='critical'||item.bucket==='blocked');
          const laterLots=operationalQueue.filter(item=>item.bucket==='later'||item.bucket==='context');


          // Tareas de hoy y Actividad reciente.
          // La lista visible se mapea desde la cola del motor a la forma que este
          // markup ya espera, sin rediseñarlo. Cuando el motor no tiene tareas,
          // tasksHoy permanece vacío [].
          let recentActivity=[];
          const motorRows=operationalQueue.map(row=>({
            key:row.taskId,
            title:row.what,
            id:row.where,
            why:row.why,
            action:row.action,
            prio:row.priority==='critical'||row.priority==='high'?'alta':(row.priority==='normal'?'media':'baja'),
            done:false,
            objectId:row.objectId,
            objectType:row.objectType,
            fromEngine:true,
            bucket:row.bucket,
          }));
          const tasksHoy=motorRows.filter(row=>!['later','context'].includes(row.bucket));
          try{ recentActivity=JSON.parse(props.recentActivityJson||'[]'); }catch(e){ recentActivity=[]; }
          const prioColor=p=>p==='alta'?'var(--coral-700)':(p==='media'?'var(--ochre-500)':'var(--ink-400)');

          // ————— COPILOTO DE CULTIVO (Fase 3: 4 motores compuestos) —————
          // Todo este bloque está guardado con try/catch: si falta un motor o
          // los datos vienen en una forma inesperada, el panel simplemente no
          // se muestra (copilotBriefing queda null) y el resto de Hoy sigue
          // funcionando igual, sin romperse.
          const copilotLots = activeLotes.map(l => ({
            id: l.id || l.codigo || null,
            especie: l.especie || l.speciesKey || l.sKey || null,
            estado: l.estado || null,
            fechaInoculacion: l.fechaInoculacion || l.inocDate || null,
            sala: l.sala || l.ubicacion || null,
          }));

          let copilotSeriesByRoom = {};
          let copilotStateByRoom = {};
          try {
            const CopilotSeriesApi = typeof window !== 'undefined' ? window.SetasCopilotSeries : null;
            const snapshotRooms = liveTelemetry && liveTelemetry.snapshot && liveTelemetry.snapshot.rooms
              ? liveTelemetry.snapshot.rooms
              : {};
            if (CopilotSeriesApi && typeof CopilotSeriesApi.buildCopilotSeriesByRoom === 'function') {
              const built = CopilotSeriesApi.buildCopilotSeriesByRoom(snapshotRooms, { nowMs: operationalNow });
              copilotSeriesByRoom = (built && built.seriesByRoom) || {};
              copilotStateByRoom = (built && built.stateByRoom) || {};
            }
          } catch (e) {
            copilotSeriesByRoom = {};
            copilotStateByRoom = {};
          }
          const copilotRoomTelemetryRows = Object.keys(ROOMS_CONFIG).map(rid => ({
            roomId: rid,
            name: ROOMS_CONFIG[rid].name,
            state: copilotStateByRoom[rid] || 'missing',
          }));

          let copilotBriefing = null;
          try {
            const CopilotApi = typeof window !== 'undefined' ? window.SetasCultivationCopilot : null;
            if (CopilotApi && typeof CopilotApi.buildCopilotBriefing === 'function') {
              copilotBriefing = CopilotApi.buildCopilotBriefing({
                lots: copilotLots,
                seriesByRoom: copilotSeriesByRoom,
                commitments: [],
                now: operationalNow,
              });
            }
          } catch (e) { copilotBriefing = null; }

          const copilotTopActions = copilotBriefing ? copilotBriefing.actions.slice(0, 5) : [];
          const copilotActionColor = (priority) => (
            priority === 'critical' ? 'var(--status-error)'
            : priority === 'high' ? 'var(--ochre-700)'
            : priority === 'normal' ? 'var(--ink-1)'
            : 'var(--ink-2)'
          );
          const copilotConfidenceLabel = (c) => (c === 'medium' ? 'confianza media' : 'confianza baja');

          const handleCopilotExportIcs = () => {
            try {
              const HarvestApi = typeof window !== 'undefined' ? window.SetasHarvestCalendar : null;
              if (!HarvestApi || typeof HarvestApi.buildHarvestEvents !== 'function') return;
              const events = HarvestApi.buildHarvestEvents(copilotLots, { now: operationalNow, horizonDays: 60 });
              const icsText = HarvestApi.toICS(events, { now: operationalNow, calendarName: 'Setas OS · Cosechas' });
              const blob = new Blob([icsText], { type: 'text/calendar;charset=utf-8' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url; a.download = 'setas-os-cosechas.ics';
              document.body.appendChild(a); a.click(); document.body.removeChild(a);
              setTimeout(() => URL.revokeObjectURL(url), 2000);
            } catch (e) { /* sin descarga si algo falla; no debe romper Hoy */ }
          };

          const handleCopilotPhotoChange = (ev) => {
            try {
              const file = ev && ev.target && ev.target.files && ev.target.files[0];
              ev.target.value = ''; // permite volver a elegir la misma foto
              if (!file) return;
              setCopilotVisionError(null);
              setCopilotVisionResult(null);
              const VisionApi = typeof window !== 'undefined' ? window.SetasVisionDiagnosis : null;
              if (!VisionApi || typeof VisionApi.analyzeImageElement !== 'function') {
                setCopilotVisionError('El cribado de foto no está disponible en este dispositivo.');
                return;
              }
              setCopilotVisionBusy(true);
              const objectUrl = URL.createObjectURL(file);
              const img = new Image();
              img.onload = () => {
                try {
                  const result = VisionApi.analyzeImageElement(img);
                  setCopilotVisionResult(result);
                } catch (err) {
                  setCopilotVisionError('No se pudo analizar la foto. Intentar de nuevo con buena luz y foco.');
                } finally {
                  setCopilotVisionBusy(false);
                  URL.revokeObjectURL(objectUrl);
                }
              };
              img.onerror = () => {
                setCopilotVisionError('No se pudo cargar la imagen seleccionada.');
                setCopilotVisionBusy(false);
                URL.revokeObjectURL(objectUrl);
              };
              img.src = objectUrl;
            } catch (e) {
              setCopilotVisionError('No se pudo procesar la foto.');
              setCopilotVisionBusy(false);
            }
          };

          return (
            <div className="home-cockpit">
              {/* CABECERA PRINCIPAL DEL CENTRO DE MANDO */}
              <div className="home-header-cockpit">
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:16}}>
                  <div style={{minWidth:240}}>
                    <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:4}}>
                      <span style={{width:8,height:8,borderRadius:0,background:operationStatus.color,display:'inline-block'}}></span>
                      <span style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',fontWeight:700,letterSpacing:'var(--tracking-widest, 0.12em)',textTransform:'uppercase',color:operationStatus.color}}>
                        TURNO ACTUAL
                      </span>
                      <span style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-2xs)',color:'var(--ink-2)'}}>· Tenjo · 2.592 msnm</span>
                    </div>
                    <h1 style={{fontFamily:'var(--font-serif, "Gaya", serif)',fontWeight:700,fontSize:'var(--text-2xl)',lineHeight:1.1,letterSpacing:'-0.01em',color:'var(--ink-0)',margin:0}}>
                      {homeDashboard==='today'?'Hoy':'Seguimiento'}
                    </h1>
                  </div>
                  <span className="home-operation-status" role="status" aria-label={`Estado operativo: ${operationStatus.label}`} style={{color:operationStatus.color}}>
                    <span aria-hidden="true" style={{background:operationStatus.color}} />
                    {operationStatus.label}
                  </span>
                </div>



                {(props.hasHandoff===true||props.hasHandoff==='true')&&(
                  <div style={{marginTop:16,paddingTop:16,borderTop:'1px solid var(--border-hairline)'}}>
                  <div style={{border:'1px solid var(--accent-blue-grey)',borderRadius:0,padding:'10px 14px',background:'var(--paper-1)'}}>
                    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:10}}>
                      <span style={{fontFamily:'var(--font-mono)',fontWeight:700,fontSize:'var(--text-xs)',textTransform:'uppercase',letterSpacing:'0.08em',color:'var(--accent-blue-grey)'}}>Traspaso del turno anterior</span>
                      <button onClick={()=>props.onClearHandoff&&props.onClearHandoff()} className="home-handoff-dismiss" style={{cursor:'pointer',background:'none',border:'none',padding:'8px 12px',minHeight:44,minWidth:44,display:'inline-flex',alignItems:'center',fontFamily:'var(--font-mono)',fontSize:'var(--text-2xs)',color:'var(--ink-2)'}}>Leído [×]</button>
                    </div>
                    <div style={{fontFamily:'var(--font-sans)',fontSize:'var(--text-xs)',color:'var(--ink-1)',marginTop:4,lineHeight:1.4}}>{props.handoffText}</div>
                  </div>
                  </div>
                )}
              </div>

              <nav className="home-dashboard-switch" aria-label="Vista de inicio">
                <button type="button" aria-pressed={homeDashboard==='today'} onClick={()=>setHomeDashboard('today')}>Hoy</button>
                <button type="button" aria-pressed={homeDashboard==='followup'} onClick={()=>setHomeDashboard('followup')}>Seguimiento</button>
              </nav>
              {homeDashboard==='today'?<div data-testid="home-essential">
              {/* COLA OPERATIVA DE HOY · 3 BANDAS DE PRIORIDAD (DS-2026 CRITERIO FIELD MODE) */}
              <div className="home-operational-queue" data-testid="ux-v2-today" data-has-alerts={liveTelemetry.alerts.length + todayExceptions.length + criticalStockItems.length + criticalLots.length > 0}>

                <div className="home-primary-column">
                {/* ── BANDA 2: AHORA (Tareas del turno en curso & Acciones de campo) ── */}
                <section className="sdp-band sdp-band--ahora" aria-label="Acciones rápidas">
                  <div className="home-shift-core">
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',marginBottom:12,flexWrap:'wrap',gap:8}}>
                    <div style={{display:'flex',alignItems:'center',gap:8}}>
                      <span style={{width:8,height:8,background:'var(--status-ok)',display:'inline-block'}}></span>
                      <span style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',fontWeight:700,letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--status-ok)'}}>
                        Registro de campo
                      </span>
                    </div>

                  </div>

                  <h2 className="home-shift-title">Acciones rápidas</h2>
                  <p className="home-shift-lede">Registrar el trabajo de campo.</p>

                  {/* Acciones Rápidas con touch target >= 44px */}
                  <div className="home-quick-actions-strip">
                    {[
                      {label:props.sessionLabel||'Iniciar jornada',sub:'Abrir el registro del turno',icon:IconFlame,onClick:()=>{
                        const hasActiveSession=props.hasActiveSession===true||props.hasActiveSession==='true';
                        if(hasActiveSession) props.onContinueSession&&props.onContinueSession();
                        else props.onStartSession&&props.onStartSession();
                      },jornada:true},
                      {label:'Escanear lote',sub:'Registro de campo por QR',icon:IconTarget,tab:'registro',onClick:()=>openFieldScanSheet(),pri:true},
                      {label:'Registrar evento',sub:'Observación, traslado o corrección',icon:IconEdit,onClick:()=>props.onGoSesion&&props.onGoSesion()}
                    ].map(btn=>{
                      // Las tres acciones comparten tinta: el orden ya da la jerarquía; un color
                      // propio por botón competía con los estados semánticos.
                      const accent=null;
                      return (
                        <button
                          key={btn.label}
                          onClick={btn.onClick}
                          className={'home-quick-action'+(btn.pri?' is-primary':'')+(btn.jornada?' is-jornada':'')}
                          style={{
                            display:'flex',
                            alignItems:'center',
                            gap:10,
                            padding:'10px 12px',
                            minHeight:48,

                            textAlign:'left',
                            cursor:'pointer',
                            position:'relative'
                          }}
                        >
                          <span style={{display:'inline-flex',flexShrink:0,color:accent||'var(--ink-1)'}}><btn.icon size={18}/></span>
                          <div style={{minWidth:0,flex:1}}>
                            <div style={{fontFamily:'var(--font-sans)',fontWeight:600,fontSize:'var(--text-sm)',color:accent||'var(--ink-0)',lineHeight:1.3,overflowWrap:'anywhere'}}>
                              {btn.label}
                            </div>
                            <div style={{fontFamily:'var(--font-sans)',fontSize:'var(--text-xs)',color:'var(--ink-2)',marginTop:2,lineHeight:1.4,overflowWrap:'anywhere'}}>
                              {btn.sub}
                            </div>
                          </div>
                          <span className="home-action-arrow" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square"><path d="M7 17 17 7M8 7h9v9"/></svg></span>
                        </button>
                      );
                    })}
                  </div>

                  </div>
                </section>

                <section className="home-pending-panel" aria-labelledby="today-pending-title" data-testid="today-pending-panel">
                  <div className="home-panel-heading">
                    <h2 id="today-pending-title">Tareas del turno</h2>
                    <span data-testid="cockpit-task-count">{(()=>{const n=tasksHoy.filter(t=>!t.done).length;return `${n} pendiente${n===1?'':'s'}`;})()}</span>
                  </div>
                  {/* Tareas del día (checklist de turno) */}
                  <div>
                    {tasksHoy.length === 0 ? (
                      <div className="os-empty">
                        <span>Sin tareas registradas para hoy.</span>
                        <button type="button" className="os-btn-sec os-btn-field" onClick={()=>setShowQrSheet(true)}>
                          Registrar observación
                        </button>
                      </div>
                    ) : (
                      <div style={{display:'flex',flexDirection:'column',gap:6}}>
                        {tasksHoy.map(t => (
                          <div key={t.key} className={`sdp-task ${t.bucket==='now'||t.bucket==='overdue'?'sdp-task--now':''}`} style={{display:'flex',alignItems:'center',gap:4,padding:'4px 12px 4px 4px',border:'1px solid var(--line-0)',borderRadius:0,opacity:t.done?0.5:1}}>
                            {/* 48×48: es una acción de campo y se toca con guantes
                                (estándar del proyecto, MOBILE_A11Y_REVIEW). */}
                            <button onClick={()=>t.fromEngine?closeTaskFromCheckbox(t):(props.onTaskToggle&&props.onTaskToggle(t.key))} aria-pressed={t.done} aria-label={`Marcar tarea: ${t.title}`}
                              style={{cursor:'pointer',flexShrink:0,width:48,height:48,display:'grid',placeItems:'center',padding:0,background:'none',border:'none'}}>
                              <span style={{width:18,height:18,borderRadius:0,border:`1.5px solid ${t.done?'var(--accent-olive)':'var(--line-0)'}`,background:t.done?'var(--accent-olive)':'transparent',display:'grid',placeItems:'center',color:'var(--paper-0)'}}>{t.done ? <AppIcon name="check" size={12} color="var(--paper-0)" /> : ''}</span>
                            </button>
                            <button data-testid="cockpit-task-row" onClick={()=>t.fromEngine&&t.objectType==='batch'?openBatchDetail(t.objectId):(props.onTaskGo&&props.onTaskGo(t.key))} style={{cursor:'pointer',flex:1,minWidth:0,minHeight:44,textAlign:'left',background:'none',border:'none',padding:'4px 0',display:'flex',flexDirection:'column',justifyContent:'center',gap:2}}>
                              <span className="sdp-task__title" style={{fontFamily:'var(--font-sans)',fontWeight:600,fontSize:'var(--text-sm)',color:'var(--ink-0)',textDecoration:t.done?'line-through':'none'}}>{t.title}</span>
                              <span className="sdp-task__meta" style={{fontFamily:'var(--font-sans)',fontSize:'var(--text-xs)',color:'var(--ink-2)'}}><span style={{fontFamily:'var(--font-mono)'}}>{t.id}</span> · {t.why}</span>
                              {t.action&&<span style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-2xs)',fontWeight:700,textTransform:'uppercase',letterSpacing:'var(--tracking-button)',color:'var(--accent-terracotta)'}}>{t.action} →</span>}
                            </button>
                            {t.fromEngine&&t.objectType==='batch'&&<button type="button" className="home-task-print" aria-label={`Imprimir etiquetas de ${t.id}`} onClick={()=>openThermalForLote(t.objectId)}><AppIcon name="print" size={15}/></button>}
                            <span style={{flexShrink:0,fontFamily:'var(--font-mono)',fontSize:'var(--text-2xs)',fontWeight:700,textTransform:'uppercase',letterSpacing:'var(--tracking-button)',color:prioColor(t.prio),border:`1px solid ${prioColor(t.prio)}`,padding:'2px 7px',borderRadius:0}}>{t.prio}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </section>

                <section className="home-session-panel" aria-labelledby="today-session-title" data-testid="today-session-panel">
                  <h2 id="today-session-title">Sincronización y jornada</h2>
                  {props.sessionSub&&<p className="home-session-description">{props.sessionSub}</p>}
                  {/* El estado de sincronización va en la pantalla de inicio, no
                      sólo en el detalle del lote: el operario tiene que poder ver
                      desde donde trabaja si algo quedó sin subir, sin navegar a
                      buscarlo. Es la mitad visible de la cola. Junto a él, el
                      cierre de jornada, para que lo ocurrido no se reconstruya
                      después desde memoria o WhatsApp. */}
                  <div style={{marginTop:12,display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,flexWrap:'wrap'}}>
                    {(()=>{
                      const syncQueueApi=typeof window!=='undefined'?window.SetasSyncQueue:null;
                      const st=syncQueueApi?syncQueueApi.stats(syncQueue,Date.now()):{pending:0,stuck:0};
                      const label=syncQueueApi?syncQueueApi.describeForOperator(st):'Sincronizado';
                      return <span data-testid="sync-indicator" role="status" aria-live="polite" aria-atomic="true"
                        style={{display:'flex',alignItems:'center',gap:8,fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:st.stuck>0?'var(--coral-700)':(st.pending>0?'var(--ochre-700)':'var(--ink-2)')}}>
                        <span aria-hidden="true" style={{width:8,height:8,borderRadius:0,display:'inline-block',background:st.stuck>0?'var(--coral-700)':(st.pending>0?'var(--ochre-500)':'var(--moss-700)')}}></span>
                        {label}
                        {remoteSyncNote()}
                        {st.stuck>0&&<button type="button" onClick={()=>{
                          const next=syncQueueApi.retryStuck(syncQueue,Date.now());
                          setSyncQueue(next);
                          try{writeLocal('sdp_sync_queue',syncQueueApi.serialize(next));}catch(e){}
                        }} style={{cursor:'pointer',minHeight:48,padding:'0 14px',background:'var(--paper-0)',color:'var(--coral-700)',border:'1px solid var(--coral-700)',borderRadius:0,fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',fontWeight:700,textTransform:'uppercase',letterSpacing:'var(--tracking-button)'}}>Reintentar</button>}
                      </span>;
                    })()}
                    <button type="button" data-testid="open-day-close" onClick={()=>{setDayCloseNote(null);setShowDayClose(true);}}
                      className="os-btn-sec">
                      Cerrar jornada
                    </button>
                  </div>
                </section>
                </div>

                <ServerClimateAlerts feed={serverClimateFeed} rooms={ROOMS_CONFIG} onOpenRoom={roomId=>{setSelectedClimateRoom(roomId);goTab('clima');}} onRetry={()=>setServerClimateRetry(v=>v+1)}/>
                {(liveTelemetry.alerts.length + todayExceptions.length + criticalStockItems.length + criticalLots.length > 0)&&<aside className="home-context" aria-label="Contexto del turno">
                {/* ── BANDA 1: ATENCIÓN (Excepciones fuera de banda, anomalías y cuarentena) ── */}
                {(liveTelemetry.alerts.length + todayExceptions.length + criticalStockItems.length + criticalLots.length > 0) && (
                <section className="sdp-band sdp-band--atencion" aria-label="Alertas del cultivo" style={{background:'var(--surface-page)',border:'1px solid var(--border-heavy)',borderLeft:'5px solid var(--status-error)',padding:'16px 18px'}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',marginBottom:12,flexWrap:'wrap',gap:8}}>
                    <div style={{display:'flex',alignItems:'center',gap:8}}>
                      <span style={{width:8,height:8,background:'var(--status-error)',display:'inline-block'}}></span>
                      <span style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',fontWeight:700,letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--status-error)'}}>
                        Alertas del cultivo
                      </span>
                      <span className="sdp-provenance">Sensores, lotes e insumos</span>
                    </div>
                    <span style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--text-secondary)'}}>
                      {liveTelemetry.alerts.length + todayExceptions.length + criticalStockItems.length + criticalLots.length} excepción{liveTelemetry.alerts.length + todayExceptions.length + criticalStockItems.length + criticalLots.length === 1 ? '' : 'es'}
                    </span>
                  </div>

                  {/* Alertas de cámaras / telemetría si las hay */}
                  {liveTelemetry.alerts.length > 0 && (
                    <div style={{marginBottom: 12}}>
                      <LiveAlertsSection/>
                    </div>
                  )}

                  {/* Sincronización, sobregiro, lecturas en cuarentena e incubación (today-exceptions.js) */}
                  {todayExceptions.length > 0 && (
                    <ul data-testid="today-exceptions" style={{listStyle:'none',margin:'0 0 12px',padding:0,display:'flex',flexDirection:'column',gap:8}}>
                      {todayExceptions.map(item=>{
                        const alarma=item.severity==='alarma';
                        const ink=alarma?'var(--status-error)':'var(--status-warn-text)';
                        return <li key={item.id} data-exception-kind={item.kind} data-severity={item.severity} className={`sdp-task ${alarma?'sdp-task--critical':''}`} style={{display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12,padding:'10px 14px',borderLeft:`3px solid ${ink}`}}>
                          <div style={{minWidth:0,flex:'1 1 240px'}}>
                            <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
                              <span style={{fontFamily:'var(--font-mono)',fontSize:'11px',fontWeight:700,textTransform:'uppercase',color:ink,border:`1px solid ${ink}`,padding:'1px 5px'}}>{alarma?'Alarma':'Vigilar'}</span>
                              <strong style={{fontFamily:'var(--font-sans)',fontSize:item.why&&item.next?'var(--text-md)':'var(--text-sm)',color:'var(--ink-0)'}}>{item.title}</strong>
                            </div>
                            {item.why&&item.next
                              ?<div data-testid="today-exception-detail" style={{fontFamily:'var(--font-sans)',fontSize:'var(--text-md)',color:'var(--ink-1)',marginTop:4,lineHeight:1.4}}>
                                <div><b>Por qué ahora:</b> {item.why}</div>
                                <div><b>Siguiente:</b> {item.next}</div>
                              </div>
                              :<div style={{fontFamily:'var(--font-sans)',fontSize:'var(--text-xs)',color:'var(--ink-1)',marginTop:4,lineHeight:1.4}}>{item.detail}</div>}
                          </div>
                          {item.action&&<button type="button" className="sdp-btn sdp-btn--field" onClick={()=>runTodayExceptionAction(item)}>{item.action.label}</button>}
                        </li>;
                      })}
                    </ul>
                  )}
                  {notifyPermission==='default'&&(
                    <div style={{display:'flex',alignItems:'center',gap:10,flexWrap:'wrap',marginBottom:12,fontFamily:'var(--font-sans)',fontSize:'var(--text-xs)',color:'var(--ink-1)'}}>
                      <span>Recibe estas alarmas como notificación mientras la app esté abierta en este equipo.</span>
                      <button type="button" data-testid="enable-notifications" className="sdp-btn sdp-btn--field" onClick={requestNotifyPermission}>Avisarme en este equipo</button>
                    </div>
                  )}

                  {/* Alertas de stock crítico si las hay */}
                  {criticalStockItems.length > 0 && (
                    <div className="sdp-alert sdp-alert--warn stock-critical-card" style={{marginBottom:12,display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:12,borderRadius:0}}>
                      <div className="sdp-alert__body" style={{display:'flex',alignItems:'center',gap:10,flexWrap:'wrap'}}>
                        <span className="sdp-alert__label" style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',fontWeight:700,textTransform:'uppercase',color:'var(--status-warn-text)'}}>
                          <AppIcon name="alert" size={13} color="var(--status-warn-marker)" style={{marginRight:6}} /> Alerta de Stock Crítico ({criticalStockItems.length})
                        </span>
                        <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
                          {criticalStockItems.slice(0, 3).map(({ ing, stockKg, threshold, entranteKg }) => (
                            <span key={ing.id} style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',padding:'2px 6px',background:'var(--paper-0)',border:'1px solid var(--rule)',borderRadius:0,color:'var(--status-warn-text)'}}>
                              {ing.name}: {stockKg.toFixed(1)} kg (&lt; {threshold} kg){entranteKg>0?` (+${entranteKg.toFixed(1)} kg en camino)`:''}
                            </span>
                          ))}
                          {criticalStockItems.length > 3 && (
                            <span style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--ink-2)',padding:'2px 4px'}}>
                              +{criticalStockItems.length - 3} más
                            </span>
                          )}
                        </div>
                      </div>
                      <button type="button" onClick={() => { setInvTab('compra'); goTab('inventario'); }} style={{background:'none',border:'none',color:'var(--status-warn-text)',fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',fontWeight:700,textDecoration:'underline',cursor:'pointer',padding:'8px 12px',minHeight:44,minWidth:44,display:'inline-flex',alignItems:'center'}}>
                        Registrar compra
                      </button>
                    </div>
                  )}

                  {/* Lotes en cuarentena o con contaminación crítica */}
                  {criticalLots.length > 0 ? (
                    <div style={{display:'flex',flexDirection:'column',gap:8}}>
                      {criticalLots.map(item => (
                        <div key={item.taskId} className="sdp-task sdp-task--critical" style={{display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',padding:'10px 14px',gap:12}}>
                          <div className="sdp-task__body">
                            <div style={{display:'flex',alignItems:'center',gap:8}}>
                              <span style={{fontFamily:'var(--font-mono)',fontSize:'11px',fontWeight:700,textTransform:'uppercase',color:'var(--status-error)',border:'1px solid var(--status-error)',padding:'1px 5px'}}>
                                {item.bucket === 'critical' ? 'Crítico' : 'Bloqueo'}
                              </span>
                              <span className="sdp-task__title">{item.what}</span>
                            </div>
                            <div className="sdp-task__meta">{item.where} · {item.why}</div>
                          </div>
                          <div style={{display:'flex',alignItems:'center',gap:8}}>
                            <button className="sdp-btn sdp-btn--field" type="button" onClick={()=>item.objectType==='batch'&&openBatchDetail(item.objectId)}>
                              Abrir lote →
                            </button>
                            <button className="sdp-btn sdp-btn--field" type="button" title="Imprimir etiquetas térmicas del lote" onClick={()=>item.objectType==='batch'&&openThermalForLote(item.objectId)}>
                              <AppIcon name="print" size={15} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    liveTelemetry.alerts.length === 0 && criticalStockItems.length === 0 && todayExceptions.length === 0 && (
                      <div style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--status-ok)',padding:'4px 0'}}>
                        <span style={{display:'inline-flex',alignItems:'center',gap:6}}><AppIcon name="check" size={13} color="var(--status-ok)" /> Sin excepciones fuera de banda ni bloqueos. Cámaras y stock dentro de rango nominal.</span>
                      </div>
                    )
                  )}
                </section>
                )}


                </aside>}
              </div>
              </div>:<section className="home-followup" data-testid="home-followup" aria-label="Seguimiento del cultivo">
                <div className="home-overview"><h2>Resumen del cultivo</h2>
                <dl className="home-kpi-grid" aria-label="Resumen operativo">
                  {[
                    {value:activeLotes.length,label:'Lotes activos'},
                    {value:pendingTaskCount,label:'Tareas pendientes'},
                    {value:incidentCount,label:'Incidencias'}
                  ].map(kpi=>(
                    <div className="home-kpi" key={kpi.label}>
                      <dt>{kpi.label}</dt>
                      <dd>{kpi.value}</dd>
                    </div>
                  ))}
                </dl>
                </div>
              <section className="home-followup-tools" aria-labelledby="home-tools-title">
                <h2 id="home-tools-title">Consultar y preparar</h2>
                <div className="home-tools-grid">
                  {[
                    {label:'Lotes',sub:'Estado y registro por lote',go:()=>{goTab('bitacora');goBitTab('bit_dash',true);}},
                    {label:'Salas',sub:'Lecturas, alertas y sensores',go:()=>goTab('clima')},
                    {label:'Métricas',sub:'Cosechas, rendimiento y eventos',go:()=>goMetrics('eventos')},
                    {label:'Bodega',sub:'Entradas y existencias',go:()=>{goTab('inventario');setInvTab('compra');}},
                    {label:'Formular sustrato',sub:'Composición y evaluación de la mezcla',go:()=>goTab('formular')},
                    {label:'Revisar preparación',sub:'Insumos y requisitos de producción',go:openProductionReadiness},
                  ].map(item=><button type="button" key={item.label} onClick={item.go}><strong>{item.label}</strong><span>{item.sub}</span></button>)}
                </div>
              </section>
                {/* ── BANDA 3: DESPUÉS (Transiciones programadas & Monitoreo) ── */}
                <details className="home-secondary-summary" data-testid="today-planning-summary">
                  <summary>Tareas programadas <span className="home-summary-count">{laterLots.length}</span></summary>
                <section className="sdp-band sdp-band--despues" aria-label="Tareas programadas">
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',marginBottom:12,flexWrap:'wrap',gap:8}}>
                    <div style={{display:'flex',alignItems:'center',gap:8}}>
                      <span style={{width:8,height:8,background:'var(--text-secondary)',display:'inline-block'}}></span>
                      <span style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',fontWeight:700,letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--text-secondary)'}}>
                        Seguimiento de lotes
                      </span>
                    </div>
                    <span style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--text-secondary)'}}>
                      {laterLots.length} programado{laterLots.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  {laterLots.length === 0 ? (
                    <div style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--text-secondary)',fontStyle:'italic'}}>
                      Sin transiciones posteriores pendientes.
                    </div>
                  ) : (
                    <div style={{display:'flex',flexDirection:'column',gap:8}}>
                      {laterLots.slice(0, 5).map(item => (
                        <div key={item.taskId} className="sdp-task sdp-task--later" style={{display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',padding:'10px 14px',gap:12}}>
                          <div className="sdp-task__body">
                            <div style={{display:'flex',alignItems:'center',gap:8}}>
                              <span className="sdp-task__due">DESPUÉS</span>
                              <span className="sdp-task__title">{item.what}</span>
                            </div>
                            <div className="sdp-task__meta">{item.where} · {item.why}</div>
                          </div>
                          <button className="sdp-btn sdp-btn--field" type="button" onClick={()=>item.objectType==='batch'&&openBatchDetail(item.objectId)}>
                            Ver lote →
                          </button>
                        </div>
                      ))}
                      {laterLots.length > 5 && (
                        <div style={{textAlign:'center',fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--text-secondary)',paddingTop:2}}>
                          +{laterLots.length - 5} lote{laterLots.length - 5 === 1 ? '' : 's'} en incubación o maduración
                        </div>
                      )}
                    </div>
                  )}
                </section>
                </details>
              {/* COPILOTO DE CULTIVO — compone biological-clock / contamination-risk /
                  harvest-calendar / vision-diagnosis. Se oculta por completo si el
                  motor o los datos no están disponibles (nunca rompe Hoy). */}
              {(copilotBriefing || (typeof window !== 'undefined' && window.SetasVisionDiagnosis)) && (
                <details className="home-secondary-summary home-cultivation-copilot" data-testid="today-copilot-summary">
                  <summary>Recomendaciones de cultivo <span className="home-summary-meta">Sugerencias heurísticas · {copilotTopActions.length}</span></summary>
                  <div className="home-disclosure-body">
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',marginBottom:12,flexWrap:'wrap',gap:8}}>
                    <div>
                      <span style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-2xs)',fontWeight:700,letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-2)'}}>
                        Sugerencias heurísticas
                      </span>
                      <h2 style={{fontFamily:'var(--font-serif)',fontWeight:700,fontSize:'var(--sim-text-xl)',letterSpacing:'-0.01em',color:'var(--ink-0)',marginTop:2,marginBottom:0}}>
                        Acciones sugeridas
                      </h2>
                    </div>
                    {copilotBriefing && copilotBriefing.harvestCalendar && (
                      <div style={{textAlign:'right'}}>
                        <div style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-2xs)',color:'var(--ink-2)',textTransform:'uppercase',letterSpacing:'0.06em'}}>Próx. 14 días</div>
                        <div style={{fontFamily:'var(--font-mono)',fontWeight:700,fontSize:'var(--sim-text-lg)',color:'var(--ink-0)'}}>{copilotBriefing.harvestCalendar.kgNext14d} kg</div>
                      </div>
                    )}
                  </div>

                  {copilotRoomTelemetryRows.some(r => r.state !== 'measured') && (
                    <div data-testid="copilot-telemetry-status" style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:14,padding:'8px 10px',border:'1px dashed var(--line-0)',background:'var(--paper-1)',fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--ink-2)'}}>
                      {copilotRoomTelemetryRows.filter(r => r.state !== 'measured').map(r => (
                        <span key={r.roomId} data-room-id={r.roomId} data-telemetry-state={r.state}>
                          {r.name}: {r.state === 'stale' ? 'Telemetría desactualizada' : 'Sin telemetría medida'}
                        </span>
                      ))}
                    </div>
                  )}

                  {copilotBriefing && (
                    <React.Fragment>
                      <p style={{fontFamily:'var(--font-sans)',fontSize:'var(--text-sm)',color:'var(--ink-1)',marginTop:0,marginBottom:14,lineHeight:1.4}}>
                        {copilotBriefing.headline}
                      </p>

                      {copilotTopActions.length > 0 ? (
                        <div style={{display:'flex',flexDirection:'column',gap:8,marginBottom:14}}>
                          {copilotTopActions.map(action => (
                            <div key={action.id} style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:12,padding:'10px 12px',border:'1px solid var(--border-hairline)',borderLeft:`4px solid ${copilotActionColor(action.priority)}`,borderRadius:0,background:'var(--paper-1)'}}>
                              <div style={{minWidth:0}}>
                                <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
                                  <span style={{fontFamily:'var(--font-mono)',fontSize:'11px',fontWeight:700,textTransform:'uppercase',color:copilotActionColor(action.priority),border:`1px solid ${copilotActionColor(action.priority)}`,padding:'1px 5px'}}>
                                    {action.kind}
                                  </span>
                                  <span style={{fontFamily:'var(--font-sans)',fontWeight:700,fontSize:'var(--text-sm)',color:'var(--ink-0)'}}>{action.title}</span>
                                  <span style={{fontFamily:'var(--font-mono)',fontSize:'11px',color:'var(--ink-2)',border:'1px solid var(--border-hairline)',padding:'1px 5px'}}>
                                    {copilotConfidenceLabel(action.confidence)}
                                  </span>
                                </div>
                                <div style={{fontFamily:'var(--font-sans)',fontSize:'var(--text-xs)',color:'var(--ink-2)',marginTop:4,lineHeight:1.4}}>{action.why}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--status-ok)',marginBottom:14}}>
                          Sin sugerencias del copiloto por ahora.
                        </div>
                      )}

                      {copilotBriefing.harvestCalendar && copilotBriefing.harvestCalendar.nextDeficitWeek && (
                        <div style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--ochre-700)',marginBottom:14}}>
                          Déficit proyectado en {copilotBriefing.harvestCalendar.nextDeficitWeek.week}: {copilotBriefing.harvestCalendar.nextDeficitWeek.deficitKg} kg
                          (oferta {copilotBriefing.harvestCalendar.nextDeficitWeek.supply} kg vs. demanda {copilotBriefing.harvestCalendar.nextDeficitWeek.demand} kg).
                        </div>
                      )}

                      <div style={{display:'flex',alignItems:'center',gap:10,flexWrap:'wrap'}}>
                        <button type="button" onClick={handleCopilotExportIcs} style={{cursor:'pointer',background:'var(--paper-1)',border:'1px solid var(--border-hairline)',borderRadius:0,padding:'8px 12px',minHeight:44,fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',fontWeight:700,color:'var(--ink-0)'}}>
                          Exportar calendario (.ics)
                        </button>
                        <span style={{fontFamily:'var(--font-mono)',fontSize:'11px',color:'var(--ink-2)'}}>
                          Motores: {copilotBriefing.enginesUsed.join(', ') || 'ninguno disponible'}
                          {copilotBriefing.enginesMissing.length > 0 ? ` · faltan: ${copilotBriefing.enginesMissing.join(', ')}` : ''}
                        </span>
                      </div>

                      <div style={{fontFamily:'var(--font-sans)',fontSize:'11px',color:'var(--ink-2)',marginTop:10,lineHeight:1.4,fontStyle:'italic'}}>
                        {copilotBriefing.disclaimer}
                      </div>
                    </React.Fragment>
                  )}

                  {/* Cribado de foto — tamizaje visual offline, nunca un diagnóstico */}
                  {typeof window !== 'undefined' && window.SetasVisionDiagnosis && (
                    <div style={{marginTop:copilotBriefing?18:0,paddingTop:copilotBriefing?16:0,borderTop:copilotBriefing?'1px solid var(--border-hairline)':'none'}}>
                      <div style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-2xs)',fontWeight:700,letterSpacing:'0.06em',textTransform:'uppercase',color:'var(--ink-2)',marginBottom:8}}>
                        Revisión visual de bolsas
                      </div>
                      <label style={{display:'inline-flex',alignItems:'center',gap:8,cursor:'pointer',background:'var(--paper-1)',border:'1px solid var(--border-hairline)',borderRadius:0,padding:'8px 12px',minHeight:44,fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',fontWeight:700,color:'var(--ink-0)'}}>
                        {copilotVisionBusy ? 'Analizando…' : 'Añadir foto'}
                        <input type="file" accept="image/*" capture="environment" onChange={handleCopilotPhotoChange} style={{display:'none'}} disabled={copilotVisionBusy} />
                      </label>

                      {copilotVisionError && (
                        <div style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--status-error)',marginTop:8}}>{copilotVisionError}</div>
                      )}

                      {copilotVisionResult && (
                        <div style={{marginTop:10,padding:'10px 12px',border:'1px solid var(--border-hairline)',background:'var(--paper-1)'}}>
                          <div style={{display:'flex',alignItems:'center',gap:10,flexWrap:'wrap'}}>
                            <span style={{fontFamily:'var(--font-mono)',fontWeight:700,fontSize:'var(--text-sm)',color:'var(--ink-0)'}}>
                              Colonización estimada: {copilotVisionResult.colonizationPct}%
                            </span>
                            <span style={{fontFamily:'var(--font-mono)',fontSize:'11px',color:'var(--ink-2)',border:'1px solid var(--border-hairline)',padding:'1px 5px'}}>
                              {copilotConfidenceLabel(copilotVisionResult.confidence)}
                            </span>
                          </div>
                          {copilotVisionResult.flags.length > 0 && (
                            <div style={{display:'flex',flexWrap:'wrap',gap:6,marginTop:8}}>
                              {copilotVisionResult.flags.map((flag,i) => (
                                <span key={i} style={{fontFamily:'var(--font-mono)',fontSize:'11px',padding:'2px 6px',border:'1px solid var(--ochre-700)',color:'var(--ochre-700)'}}>
                                  {flag.pathogenId} · {flag.severity}
                                </span>
                              ))}
                            </div>
                          )}
                          <div style={{fontFamily:'var(--font-sans)',fontSize:'var(--text-xs)',color:'var(--ink-1)',marginTop:8}}>{copilotVisionResult.recommendation}</div>
                          <div style={{fontFamily:'var(--font-sans)',fontSize:'11px',color:'var(--ink-2)',marginTop:6,fontStyle:'italic'}}>{copilotVisionResult.disclaimer}</div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                </details>
              )}

              {recentActivity.length>0 && (
                <details className="home-secondary-summary" data-testid="today-activity-summary">
                  <summary>Actividad reciente <span className="home-summary-count">{recentActivity.length}</span></summary>
                  <div className="home-disclosure-body">
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',marginBottom:12}}>
                    <div>
                      <span style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-2xs)',fontWeight:700,letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-2)'}}>
                        REGISTRO DEL DÍA
                      </span>
                      <h2 style={{fontFamily:'var(--font-serif)',fontWeight:700,fontSize:'var(--sim-text-xl)',letterSpacing:'-0.01em',color:'var(--ink-0)',marginTop:2,marginBottom:0}}>
                        Actividad reciente
                      </h2>
                    </div>
                  </div>
                  <div style={{background:'var(--paper-0)',border:'1px solid var(--border-soft)',borderRadius:0,padding:'18px 20px',boxShadow:'none'}}>
                    <div style={{display:'flex',flexDirection:'column'}}>
                      {recentActivity.map((ev,i)=>(
                        <button key={i} onClick={()=>props.onActivityGo&&props.onActivityGo(ev.container,ev.type)} className="home-activity-row" style={{cursor:'pointer',display:'flex',gap:12,padding:'11px 4px',borderTop:'none',borderLeft:'none',borderRight:'none',borderBottom:i<recentActivity.length-1?'1px solid var(--line-0)':'none',background:'none',width:'100%',textAlign:'left',borderRadius:0}}>
                          <span style={{flexShrink:0,width:8,height:8,borderRadius:0,background:ev.accent,marginTop:6}}></span>
                          <div style={{flex:1,minWidth:0}}>
                            <div style={{display:'flex',justifyContent:'space-between',gap:8}}>
                              <span style={{fontFamily:'var(--font-sans)',fontWeight:600,fontSize:'var(--text-sm)',color:'var(--ink-0)'}}>{ev.typeLabel}</span>
                              <span style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--ink-2)'}}>{ev.container}</span>
                            </div>
                            <div style={{fontFamily:'var(--font-sans)',fontSize:'var(--text-xs)',color:'var(--ink-1)',marginTop:1}}>{ev.note}</div>
                          </div>
                          <span style={{flexShrink:0,alignSelf:'center',fontFamily:'var(--font-mono)',fontSize:'var(--text-sm)',color:'var(--ink-2)',fontWeight:700}}>→</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                </details>
              )}

              </section>}

            </div>
          );
        })()}
        {tab==='catalogo'&&<CatalogPanel
          hasPickedSpecies={hasPickedSpecies}
          sKey={sKey}
          setSKey={setSKey}
          catalogModalOpen={catalogModalOpen}
          setCatalogModalOpen={setCatalogModalOpen}
          saved={saved}
          goTab={goTab}
          dashFilter={dashFilter}
          setDashFilter={setDashFilter}
          setShowTastingModal={setShowTastingModal}
          setTastingSpeciesKey={setTastingSpeciesKey}
          openBuilderSubTab={openBuilderSubTab}
          loadR={loadR}
          requireAdmin={requireAdmin}
          delR={delR}
          setEbRealFor={setEbRealFor}
          effectiveINGS={effectiveINGS}
          sp={sp}
          an={an}
          liveScoreFor={liveScoreFor}
          SPP_CODE={SPP_CODE}
        />}

        {tab==='formular'&&(
          <div className="formular-mode-wrapper">
            <header className="formulator-heading">
              <p>Editar la mezcla, explorar alternativas y revisar con Perito antes de preparar.</p>
              <span className="formulator-draft-status">{recipe.length?`${recipe.length} ingredientes · Borrador autoguardado`:'Comenzar una receta'}</span>
            </header>
          <section className={`form-species-context ${recipe.length>0?'has-recipe':'is-empty'}`} aria-labelledby="form-species-context-title">
            <div className="form-species-identity">
              <span className="form-species-kicker">Especie activa</span>
              <div>
                <strong id="form-species-context-title">{hasPickedSpecies?(sp?.name||'Especie activa'):'Seleccionar una especie'}</strong>
                <em>{hasPickedSpecies?(sp?.scientific||'Sin clasificar'):'La evaluación se adapta a sus objetivos biológicos.'}</em>
              </div>
            </div>
            <label className="form-species-picker" htmlFor="form-species-context-select">
              <span>Cambiar especie</span>
              <select id="form-species-context-select" name="formSpeciesContext" value={hasPickedSpecies?sKey:''} onChange={e=>e.target.value&&setSKey(e.target.value)}>
                <option value="" disabled>Elegir especie…</option>
                {Object.entries(SPP).map(([k,d])=><option key={k} value={k}>{d.name}</option>)}
              </select>
            </label>
            <div className="form-species-origin-toggle">
              <span>Origen de ingredientes</span>
              <div role="group" aria-label="Origen de ingredientes en la receta activa">
                <button type="button" className={globalMode==='produccion'?'is-active':''} aria-pressed={globalMode==='produccion'} onClick={()=>setGlobalWorkMode('produccion')}>Bodega</button>
                <button type="button" className={globalMode==='investigacion'?'is-active':''} aria-pressed={globalMode==='investigacion'} onClick={()=>setGlobalWorkMode('investigacion')}>Catálogo</button>
              </div>
            </div>

          </section>
            <nav className="formular-mode-nav" role="tablist" aria-label="Modo de formulación">
              <button
                type="button"
                role="tab"
                id="formular-tab-mesa"
                aria-controls="formular-panel-mesa"
                aria-selected={builderSubTab==='formular'}
                tabIndex={builderSubTab==='formular'?0:-1}
                className={`formular-mode-btn${builderSubTab==='formular'?' is-active':''}`}
                onKeyDown={onBuilderTabKeyDown}
                onClick={()=>openBuilderSubTab('formular')}>
                <AppIcon name="sprout" size={13} />
                <span>Receta</span>
                {recipe.length>0&&<span className="formular-mode-badge" aria-label={`${recipe.length} ingredientes`}>{recipe.length}</span>}
              </button>
              <button
                type="button"
                role="tab"
                id="formular-tab-generador"
                aria-controls="formular-panel-generador"
                aria-selected={builderSubTab==='generador'&&workbenchMode==='optimizador'}
                tabIndex={builderSubTab==='generador'&&workbenchMode==='optimizador'?0:-1}
                className={`formular-mode-btn${builderSubTab==='generador'&&workbenchMode==='optimizador'?' is-active':''}`}
                onKeyDown={onBuilderTabKeyDown}
                onClick={()=>openBuilderSubTab('generador')}>
                <AppIcon name="wand" size={13} />
                <span>Escenarios</span>
              </button>
              <button type="button" role="tab" id="formular-tab-comparar" aria-controls="formular-panel-generador"
                aria-selected={builderSubTab==='generador'&&workbenchMode==='morphing'} tabIndex={builderSubTab==='generador'&&workbenchMode==='morphing'?0:-1}
                className={`formular-mode-btn${builderSubTab==='generador'&&workbenchMode==='morphing'?' is-active':''}`}
                onKeyDown={onBuilderTabKeyDown} onClick={()=>openBuilderSubTab('generador',{mode:'morphing'})}>
                <AppIcon name="scale" size={13}/><span>Comparar</span>
              </button>
            </nav>
            {/* Co-Formulación queda fuera del camino principal (Mejor con Bodega):
                detrás de «Avanzado», abierto mientras esté activa. */}
            <details className="formulador-avanzado" data-testid="formulador-avanzado" open={coFormMode||undefined}>
            <summary className="formulador-avanzado-summary">Avanzado</summary>
            <div className="formular-coform-control" role="group" aria-label="Co-Formulación">
              <button
                type="button"
                id="formular-coform-toggle"
                className={`formular-coform-toggle${coFormMode?' is-active':''}`}
                data-testid="co-form-toggle"
                aria-pressed={coFormMode}
                aria-controls="co-form-panel"
                aria-expanded={coFormMode}
                onClick={()=>setCoFormMode(!coFormMode)}>
                <AppIcon name="trace" size={13} />
                <span>{coFormMode?'Co-Formulación activa':'Co-Formulación'}</span>
                <small>{coFormMode?'Ocultar ponderación':'Combinar especies'}</small>
              </button>
            </div>
            </details>
            {coFormMode&&(
              <section id="co-form-panel" className="co-form-panel" data-testid="co-form-panel" aria-labelledby="formular-coform-toggle">
                <header className="co-form-panel-head">
                  <div>
                    <span>Herramienta avanzada</span>
                    <h2>Co-Formulación multi-especie</h2>
                  </div>
                  <p>Definir la proporción de producción por especie antes de calcular la mezcla.</p>
                </header>
                <div className="co-form-panel-grid">
                  {Object.entries(SPP).map(([k,d])=>{
                    const weight = coSpecConfig[k] || 0;
                    return (
                      <div key={k} className={`co-form-species${weight>0?' is-active':''}`}>
                        <div className="co-form-species-head">
                          <span>{d.name}</span>
                          <strong>{weight}%</strong>
                        </div>
                        <label className="sr-only" htmlFor={`co-form-weight-${k}`}>Proporción de {d.name}</label>
                        <input
                          id={`co-form-weight-${k}`}
                          type="range"
                          min="0"
                          max="100"
                          step="5"
                          value={weight}
                          onChange={e=>{
                            const val = Number(e.target.value)||0;
                            setCoSpecConfig(prev=>({...prev, [k]: val}));
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
                {coAnalysis&&(
                  <div className="co-form-summary" role="status" aria-live="polite">
                    <div className="co-form-summary-head">
                      <span>Target C:N Ponderado: {coAnalysis.weightedTargets.cn.ideal}:1 ({coAnalysis.weightedTargets.cn.min} - {coAnalysis.weightedTargets.cn.max})</span>
                      <span>EB Conjunta Estimada: {coAnalysis.jointEB}%</span>
                    </div>
                    {coAnalysis.allIncompatibilities.length>0&&(
                      <div className="co-form-issue">
                        <AppIcon name="alert" size={12} color="var(--accent-terracotta)" style={{marginRight:4}} /> Incompatibilidades de co-formulación: {coAnalysis.allIncompatibilities.join(', ')}
                      </div>
                    )}
                    <div className="co-form-species-results">
                      {coAnalysis.speciesResults.map(r=>(
                        <div key={r.speciesKey}>
                          <strong>{r.speciesName} ({r.weightPct}%)</strong>: EB est. {r.an?.eb?Math.round(r.an.eb):'—'}%
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}
          </div>
        )}

        {tab==='formular'&&builderSubTab==='formular'&&recipe.length>0&&(
          <section className={`form-production-command is-${formNextState}`} aria-label="Siguiente paso de producción">
            <button
              type="button"
              data-testid="formulator-review-recipe"
              className="form-production-command-copy"
              onClick={focusActiveRecipe}
              aria-label={`Revisar receta activa: ${recipe.length} ingrediente${recipe.length===1?'':'s'}`}>
              <span>Ruta de producción</span>
              <strong>{formNextState==='species'?'Falta definir la especie':formNextState==='balance'?'Falta cerrar el balance':formNextState==='review'?`${formCriticals.length} restricción${formCriticals.length===1?'':'es'} crítica${formCriticals.length===1?'':'s'} del modelo`:'Composición lista · planificar preparación'}</strong>
              <em>{formNextState==='review'?formCriticals[0].label:`${recipe.length} ingrediente${recipe.length===1?'':'s'} · Revisar receta · Autoguardado`}</em>
            </button>
            <button
              type="button"
              data-testid="formulator-next-action"
              onClick={runFormNextAction}
              className={`form-production-command-btn is-${formNextState}`}
              aria-label={`${formNextLabel}. ${formNextState==='produce'?'Abrir preparación del lote':'Completar requisito para producción'}`}>
              {formNextState==='species'?<IconTarget size={15} color="currentColor"/>:formNextState==='balance'?<IconBolt size={15} color="currentColor"/>:<IconBox size={15} color="currentColor"/>}
              <span>{formNextLabel}</span>
            </button>
          </section>
        )}

        {tab==='formular'&&builderSubTab==='formular'&&(
        <div id="formular-panel-mesa" className="builder-wrap" data-tab={tab} role="tabpanel" aria-labelledby="formular-tab-mesa">
          {loadedFlash&&<div className="loaded-toast" role="status" aria-live="polite"><AppIcon name="check" size={13} style={{marginRight:4}} /> Receta activa actualizada</div>}



          {hasPickedSpecies&&<MejorConBodegaPanel
            sKey={sKey} spp={searchSPP} ingredients={optimizerINGS} invLotes={invLotes} stockMap={stockMap}
            numBags={numBags} kgBag={kgBag} hObj={hObj} startOpen={recipe.length===0}
            onUse={rec=>{const next=rec.map(r=>({...r}));confirmReplaceDraft(next,{},()=>{replaceDraft(next,{lockedIds:[]});setLoadedFlash(true);setTimeout(()=>setLoadedFlash(false),2200);});}}/>}


          {/* ── STICKY LIVE MINI DASHBOARD (ULTRA-COMPACT SINGLE-LINE & COLLAPSIBLE TRAY) ──
              Decisión de diseño:
              El dashboard pegajoso superior (sim-live-dashboard) centraliza en tiempo real:
              1) Especie activa y modo de trabajo global (PROD / INV).
              2) Score Perito interactivo con acceso directo al dictamen.
              3) Eficiencia Biológica (EB) y Balance de masa (%) con auto-balance 100%.
              4) Conexión en vivo (online/offline) e insumos con edición/eliminación directa.
              5) Sub-navegación contextual por anclas (Insumos, Receta, Perito, Batch, Tratamiento).
              Esto sustituye y unifica sin pérdida las barras estáticas previas, manteniendo
              en bl-perito los análisis profundos (mgrid, EBDial, rangos C:N/N%, nitrógeno y sugerencias).
          ── */}
          <div className="sim-live-dashboard" id="sim-live-dash">
            {recipe.length===0 ? (
              <div>
                <div className="live-dash-bar">
                  <div className="live-dash-left">
                    <span className="live-dash-species" title="Aún no hay ingredientes en la receta">
                      Receta activa
                    </span>
                    <span style={{fontFamily:'var(--font-mono)',fontSize:'11px',padding:'1px 4px',borderRadius:2,background:'rgba(77,98,53,.15)',color:'color-mix(in oklab, var(--moss-700) 80%, black)',fontWeight:700,textTransform:'uppercase'}}>
                      sin ingredientes
                    </span>
                  </div>
                </div>
                <div className="live-dash-tray" id="bl-receta">
                  <div className="rec-empty">
                    <div className="rec-empty-hed">Sin ingredientes aún.</div>
                    <div className="rec-empty-sub">Añadir insumos manualmente o generar una primera mezcla.</div>
                    <div className="recipe-start-actions">
                      <button type="button" className="rec-empty-action" onClick={focusIngredientCatalog}>Elegir ingredientes</button>
                      <button type="button" className="rec-empty-action is-secondary" onClick={()=>{setShowOptimizer(true);openBuilderSubTab('generador');}}>Abrir Generador</button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (()=>{
              const sm2=PERITO_STATUS[opt?.status]||PERITO_STATUS.sin_receta;
              const limiter=peritoMainLimiter(opt,an);
              const ebVal=an?blendEBWithHistory(an,histStats):0;
              const ebOpt=sp?.eb_optimal||100;
              const ebBase=sp?.eb_baseline||80;
              const ebOk=ebVal>=ebOpt;
              const ebMid=ebVal>=ebBase;
              const ebColor=ebOk?'var(--moss-700)':(ebMid?'var(--status-warn-text)':'var(--brand-accent-text)');
              const totOk=isMassBalanced(an);
              const totColor=totOk?'var(--moss-700)':'var(--brand-accent-text)';

              return(
                <div>
                  {/* Fila única ultra-compacta (~38px) */}
                  <div className="live-dash-bar">
                    {/* Especie y modo */}
                    <div className="live-dash-left">
                      <span className="live-dash-species" title="Ingredientes y evaluación de la receta activa">
                        Receta activa
                      </span>
                      <span style={{fontFamily:'var(--font-mono)',fontSize:'11px',padding:'1px 5px',borderRadius:2,background:'rgba(77,98,53,.15)',color:'color-mix(in oklab, var(--moss-700) 80%, black)',fontWeight:700,textTransform:'uppercase',letterSpacing:'0.08em'}}>
                        evaluación en vivo
                      </span>
                    </div>

                    {/* Métricas clave en micro-píldoras */}
                    <div className="live-dash-metrics">
                      {/* Score Perito */}
                      <button
                        onClick={()=>document.getElementById('bl-perito')?.scrollIntoView({behavior:'smooth',block:'start'})}
                        className="live-dash-pill"
                        style={{background:sm2.bg||'var(--paper-100)',borderColor:`${sm2.badge}40`,cursor:'pointer'}}
                        aria-label={`Score Perito: ${Math.round(opt?.score||0)} de 100, ${sm2.label}. Ver análisis completo`}
                        title={`Score Perito: ${Math.round(opt?.score||0)}/100 · ${sm2.label}\nClick para ver análisis completo`}>
                        <IconTarget size={11} color={sm2.badge} />
                        <span style={{color:sm2.badge,fontWeight:800}}>{Math.round(opt?.score||0)}</span>
                      </button>

                      {/* EB */}
                      <div className="live-dash-pill" title={`Eficiencia Biológica Estimada: ${Math.round(ebVal)}% (Meta: ${ebOpt}%)`}>
                        <span className="live-dash-pill-label">EB estimada</span>
                        <span style={{color:ebColor}}>{Math.round(ebVal)}%</span>
                      </div>

                      {/* Masa Total % */}
                      <div
                        className="live-dash-pill"
                        style={{background:totOk?'rgba(77,98,53,.08)':'rgba(168,67,42,.08)',borderColor:`${totColor}40`}}
                        title={`Balance de masa: ${an?.tot!=null?an.tot.toFixed(1):'0'}% (ideal 100%)`}>
                        <span style={{color:totColor,display:'inline-flex',alignItems:'center',gap:3}}>
                          {an?.tot!=null?an.tot.toFixed(0):'0'}%
                          {totOk ? <IconCheck size={10} color={totColor} /> : <IconAlert size={10} color={totColor} />}
                        </span>
                      </div>
                    </div>

                    <div className="live-dash-context" aria-label="Indicadores de composición y costo de catálogo">
                      <LiveRangeBand label="C:N" value={an?.cn} min={sp?.cn_optimal?.min} max={sp?.cn_optimal?.max} ideal={sp?.cn_optimal?.ideal} scaleMin={10} scaleMax={90} digits={1}/>
                      <LiveRangeBand label="N" unit="%" value={an?.avgN} min={sp?.n_optimal?.min} max={sp?.n_optimal?.max} ideal={sp?.n_optimal?.ideal} scaleMin={0} scaleMax={3.5} digits={2}/>
                      <LiveRangeBand label="pH" value={an?.avgPh} min={sp?.ph_optimal?.min} max={sp?.ph_optimal?.max} scaleMin={4} scaleMax={9} digits={1}/>
                      <span className="live-dash-cost">Catálogo <b>${an?.cost!=null?Math.round(an.cost).toLocaleString('es-CO'):'—'}</b>/kg seco</span>
                    </div>

                    {/* Región viva para lectores de pantalla: anuncia cambios de estado
                        que hoy solo se comunican por color (score/EB/balance de masa). */}
                    <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
                      {`Score Perito ${Math.round(opt?.score||0)} de 100, ${sm2.label}. `}
                      {`Eficiencia biológica estimada ${Math.round(ebVal)} por ciento${ebOk?', meta alcanzada':(ebMid?', por debajo de la meta':', por debajo de la línea base')}. `}
                      {`Balance de masa ${an?.tot!=null?an.tot.toFixed(0):'0'} por ciento${totOk?', correcto':', requiere ajuste al 100 por ciento'}.`}
                    </div>

                    {/* Acciones compactas */}
                    <div className="live-dash-actions">
                      <button
                        onClick={()=>setShowLiveChips(!showLiveChips)}
                        className="live-dash-btn live-dash-recipe-toggle"
                        style={{background:showLiveChips?'var(--paper-300)':'var(--paper-100)'}}
                        aria-label={`${recipe.length} insumos en receta. ${showLiveChips?'Ocultar receta editable':'Ver y editar receta'}`}
                        aria-expanded={showLiveChips}
                        aria-controls="bl-receta"
                        title={showLiveChips?'Ocultar receta editable':'Ver y editar receta'}>
                        <IconRecipe size={11} color="var(--ink-700)" />
                        <span>{recipe.length}</span>
                        {showLiveChips ? <IconChevronUp size={9} color="var(--ink-700)" /> : <IconChevronDown size={9} color="var(--ink-700)" />}
                      </button>

                    </div>
                  </div>

                  {/* Bandeja expandible: receta editable, gauges de balance e hipervínculos */}
                  {(
                    <div className="live-dash-tray" id="bl-receta" hidden={!showLiveChips}>
                      {/* Sub-navegación rápida */}
                      <div className="live-dash-secondary-nav">
                        <div className="live-dash-jumps">
                          {[
                            {id:'bl-ingredientes',l:'Insumos',icon:IconSprout},
                            {id:'bl-receta',l:'Receta',icon:IconRecipe},
                            {id:'bl-perito',l:'Perito',icon:IconTarget},
                            {id:'bl-batch',l:'Lote',icon:IconBox},
                            ...(tr?[{id:'bl-tratamiento',l:'Tratamiento',icon:IconFlame}]:[]),
                          ].map(s=>{
                            const IconComp=s.icon;
                            return (
                              <button
                                key={s.id}
                                type="button"
                                className="live-dash-jump"
                                onClick={()=>{const target=document.getElementById(s.id);if(target?.tagName==='DETAILS')target.open=true;target?.scrollIntoView({behavior:'smooth',block:'start'});}}>
                                <IconComp size={11} color="var(--ink-600)" />
                                <span>{s.l}</span>
                              </button>
                            );
                          })}
                        </div>
                        <div className={`offline-status-chip ${isOnline?'is-online':'is-offline'}`} style={{fontSize:'11px',padding:'2px 6px'}}>
                          <span className="offline-status-dot"></span>
                          <span>{isOnline ? 'En línea' : 'Sin conexión'}</span>
                        </div>
                      </div>

                      {/* Observación perito si aplica */}
                      {limiter&&(
                        <div className="live-dash-limiter" style={{marginBottom:6,padding:'3px 8px',background:sm2.bg||'var(--paper-100)',borderRadius:2,fontSize:'11px',fontFamily:'var(--font-mono)',color:sm2.txt,display:'flex',alignItems:'center',justifyContent:'space-between',gap:6}}>
                          <span style={{display:'inline-flex',alignItems:'center',gap:5}}>
                            <IconAlert size={11} color={sm2.txt} />
                            <span>{limiter}</span>
                          </span>
                          <button onClick={()=>document.getElementById('bl-perito')?.scrollIntoView({behavior:'smooth',block:'start'})} style={{background:'none',border:'none',color:sm2.txt,fontWeight:700,fontSize:'11px',cursor:'pointer',textDecoration:'underline'}}>Ver dictamen</button>
                        </div>
                      )}

                      <details className="recipe-edit-options" data-testid="recipe-edit-options">
                        <summary>Opciones de edición{normMode?' · Auto-ajustar activo':''}</summary>
                        <div className="recipe-edit-options-body">
                          <label className="recipe-balance-strategy">
                            <span>Estrategia al balancear 100%</span>
                            <select name="balanceStrategy" aria-label="Estrategia de balanceo" className="bal-mode" value={balanceMode} onChange={e=>setBalanceMode(e.target.value)}>
                              <option value="proportional">Proporcional</option>
                              <option value="equal">Igualando</option>
                              <option value="last">Al último</option>
                            </select>
                          </label>
                          <p>El botón de siguiente paso aplica esta estrategia y respeta los porcentajes bloqueados.</p>
                          <button type="button" className={`tog${normMode?' on':''}`} aria-pressed={normMode} onClick={()=>setNormMode(!normMode)}>Auto-ajustar al editar</button>
                          <p>Al cambiar un porcentaje, redistribuye los demás proporcionalmente sin cambiar los bloqueados.</p>
                          <button type="button" className="tog" onClick={()=>setConfirmDlg({title:'Limpiar receta',msg:'¿Limpiar la receta activa? Se perderán los ingredientes y porcentajes actuales.',danger:true,confirmLabel:'Limpiar',onConfirm:()=>replaceDraft([],{lockedIds:[]})})}>Limpiar receta</button>
                        </div>
                      </details>

                      {/* Receta editable: ingredientes con % ajustable, lock y remove */}
                      <div style={{border:'1px solid var(--paper-300)'}}>
                        {recipe.map(r=>{const g=INGS.find(i=>i.id===r.id);if(!g) return null;const isLocked=lockedIds.includes(r.id);
                          const gName=(g.name||'').toLowerCase();
                          const roleMatch=(it)=>{
                            const txt=(it.action||'').replace(/<[^>]+>/g,'').toLowerCase();
                            if(txt.includes(gName)) return true;
                            const isCarbBase=g.role==='base_carbono', isNSupp=g.role==='suplemento_n'||g.n>=1.5;
                            if((it.icon==='↓C:N'||it.icon==='↑N')&&isNSupp) return true;
                            if((it.icon==='↑C:N'||it.icon==='↓N')&&isCarbBase) return true;
                            return false;
                          };
                          const rowFlag=(recipe.length>0&&opt?.items)?(opt.items.find(it=>it.priority==='critical'&&roleMatch(it))||opt.items.find(it=>it.priority==='warning'&&roleMatch(it))):null;
                          return(
                          <div key={r.id} className={`rec-row${isLocked?' rec-locked':''}${!balanced&&!isLocked?' is-adjustable':''}`} style={{display:'flex',alignItems:'center',gap:6,padding:'6px 10px',borderBottom:'1px solid var(--paper-300)',flexWrap:'wrap'}}>
                            <button type="button" className={`lock-btn mix-lock-btn${isLocked?' on':''}`} onClick={()=>toggleLock(r.id)} aria-label={isLocked?`Desbloquear porcentaje de ${g?.name||''}`:`Fijar porcentaje de ${g?.name||''}`} title={isLocked?'Desbloquear (incluir en auto-ajuste)':'Fijar este % (excluir del auto-ajuste)'} style={{flexShrink:0}}>
                              <span aria-hidden="true">{isLocked?'●':'○'}</span>
                            </button>
                            <div style={{flex:'1 1 100px',minWidth:0,display:'flex',alignItems:'center',gap:4}} title={`${g.name} · C:N ${g.cn||'—'} · N ${g.n||'—'}%${rowFlag?` · ${rowFlag.label}`:''}`}>
                              <span style={{fontSize:"var(--text-sm)",fontWeight:500,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{g.name}</span>
                              {rowFlag&&<span aria-hidden="true" style={{color:rowFlag.priority==='critical'?'var(--coral-500)':'var(--status-warn-text)',fontWeight:700,fontSize:"var(--text-xs)",flexShrink:0,display:'inline-flex',alignItems:'center'}}><AppIcon name="alert" size={11} color="currentColor" /></span>}
                              <span className="sr-only">C:N {g.cn||'—'} · N {g.n||'—'}%{rowFlag?`, ${rowFlag.label}`:''}</span>
                            </div>
                            <div className="mix-steppers" role="group" aria-label={`Ajustar porcentaje de ${g.name}`}>
                              {[-5,-1].map(delta=><button key={delta} type="button" className="mix-step-btn" disabled={isLocked||Number(r.p)<=0} onClick={()=>updP(r.id,Math.max(0,Math.min(100,(parseFloat(r.p)||0)+delta)))}>{delta}%</button>)}
                              <label className="mix-number-wrap">
                                <span className="sr-only">Porcentaje de {g.name}</span>
                                <input type="number" min="0" max="100" step=".5" inputMode="decimal" required value={r.p} onChange={e=>!isLocked&&updP(r.id,parseFloat(e.target.value)||0)} readOnly={isLocked} aria-label={`Porcentaje de ${g?.name||'ingrediente'} (numérico)`} data-ingredient-id={r.id} className="rec-pct-input mix-num-input"/>
                                <span aria-hidden="true">%</span>
                              </label>
                              {[1,5].map(delta=><button key={delta} type="button" className="mix-step-btn" disabled={isLocked||Number(r.p)>=100} onClick={()=>updP(r.id,Math.max(0,Math.min(100,(parseFloat(r.p)||0)+delta)))}>+{delta}%</button>)}
                            </div>
                            <button type="button" className="rem mix-remove-btn" onClick={()=>{remI(r.id);setLockedIds(l=>l.filter(x=>x!==r.id));}} aria-label={`Quitar ${g?.name||'ingrediente'} de la receta`} style={{flexShrink:0}}><AppIcon name="close" size={12} /></button>
                          </div>
                        );})}
                      </div>
                      {an&&<div className={`tbar ${isMassBalanced(an)?'ok':(an.tot<EB_PENALTY_BALANCE_BAND.min||an.tot>EB_PENALTY_BALANCE_BAND.max)?'err':'warn'}`}><span>Total</span><span style={{fontWeight:600}}>{an.tot.toFixed(1)}% / 100%</span></div>}
                      {normMode&&recipe.length>0&&(
                        <div className="norm-bar">
                          <span>⇌</span>
                          <span>Auto-ajustar activo — al cambiar un %, los demás se reescalan proporcionalmente</span>
                          {lockedIds.length>0&&<span style={{marginLeft:'auto',opacity:.8}}>● {lockedIds.length} fijado{lockedIds.length!==1?'s':''}</span>}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
          <details className="form-support-details form-method-details" data-testid="formulator-method-details">
            <summary>Guía de formulación · cinco pasos</summary>
            <div className="form-species-targets" aria-label="Objetivos de la especie activa">
              <span><small>C:N objetivo</small><b>{hasPickedSpecies&&sp?.cn_optimal?`${sp.cn_optimal.min}–${sp.cn_optimal.max}:1`:'—'}</b></span>
              <span><small>N objetivo</small><b>{hasPickedSpecies&&sp?.n_optimal?`${sp.n_optimal.min}–${sp.n_optimal.max}%`:'—'}</b></span>
              <span><small>EB meta</small><b>{hasPickedSpecies&&sp?.eb_optimal!=null?`${sp.eb_optimal}%`:'—'}</b></span>
              <span className={`form-species-mode is-${globalMode}`}><small>Origen</small><b>{globalMode==='produccion'?'Bodega':'Paleta completa'}</b></span>
            </div>
          {/* 5.2 Recorrido en 5 pasos visibles con estados explícitos */}
          <section className={`form-flow${recipe.length>0?' has-recipe':''}`} aria-label="Recorrido de formulación en 5 pasos">
            <div className="form-flow-head">
              <div>
                <span className="form-flow-eyebrow">Recorrido metodológico</span>
                <h2>Especie → Origen → Ingredientes → Validar y guardar</h2>
                <div style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-micro)',color:'var(--ink-600)',marginTop:2,letterSpacing:'var(--sim-tracking-label)',textTransform:'uppercase'}}>
                  01 Especie · 02 Objetivo · 03 Ingredientes · 04 Balance · 05 Revisión
                </div>
              </div>
              <span className="form-flow-progress" aria-live="polite">
                {hasPickedSpecies?(recipe.length>0?(isMassBalanced(an)?'Paso 5: Listo para validar':'Paso 4: Balance en curso'):'Paso 3: Agregar insumos'):'Paso 1: Seleccionar especie'}
              </span>
            </div>
            <ol className="form-flow-grid form-flow-grid--5">
              {/* Paso 01: Especie */}
              <li className={`form-step ${hasPickedSpecies?'is-ready':''}`}>
                <span className="form-step-num">01</span>
                <span className="form-step-label">Especie</span>
                <div className="form-step-species-state">
                  <strong>{hasPickedSpecies?(sp?.name||'Pendiente'):'Pendiente'}</strong>
                  <button type="button" onClick={()=>{document.querySelector('.form-species-context')?.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>document.getElementById('form-species-context-select')?.focus(),250);}}>{hasPickedSpecies?'Cambiar':'Seleccionar'}</button>
                </div>
                <span className={`form-step-state-badge ${hasPickedSpecies?'is-completado':'is-activo'}`}>
                  {hasPickedSpecies?'Completado':'Activo'}
                </span>
                <span className="form-step-help">Definir rangos C:N, pH y EB biológica.</span>
              </li>

              {/* Paso 02: Objetivo */}
              <li className="form-step is-ready">
                <span className="form-step-num">02</span>
                <span className="form-step-label">Objetivo</span>
                <div className="form-step-options" role="group" aria-label="Origen de ingredientes">
                  <button type="button" className={globalMode==='produccion'?'is-active':''} aria-pressed={globalMode==='produccion'} onClick={()=>setGlobalWorkMode('produccion')}>Bodega</button>
                  <button type="button" className={globalMode==='investigacion'?'is-active':''} aria-pressed={globalMode==='investigacion'} onClick={()=>setGlobalWorkMode('investigacion')}>Catálogo</button>
                </div>
                <span className="form-step-state-badge is-completado">Completado</span>
                <span className="form-step-help">{globalMode==='produccion'?'Stock físico de Bodega Tenjo.':'Paleta exploratoria de investigación.'}</span>
              </li>

              {/* Paso 03: Ingredientes */}
              <li className={`form-step ${recipe.length>0?'is-ready':''}`}>
                <span className="form-step-num">03</span>
                <span className="form-step-label">Ingredientes</span>
                <div className="form-step-actions">
                  <button type="button" onClick={focusIngredientCatalog}>Manual</button>
                  <button type="button" onClick={()=>openBuilderSubTab('generador')}>Generador</button>
                </div>
                <span className={`form-step-state-badge ${recipe.length>0?'is-completado':hasPickedSpecies?'is-activo':'is-pendiente'}`}>
                  {recipe.length>0?`${recipe.length} insumos`:hasPickedSpecies?'Activo':'Pendiente'}
                </span>
                <span className="form-step-help">Agregar sustratos, suplementos y correctores.</span>
              </li>

              {/* Paso 04: Balance */}
              <li className={`form-step ${(isMassBalanced(an))?'is-ready':''}`}>
                <span className="form-step-num">04</span>
                <span className="form-step-label">Balance</span>
                <div className="form-step-species-state">
                  <strong>{an?.tot!=null?`${an.tot.toFixed(1)}%`:'0.0%'}</strong>
                  <button type="button" onClick={()=>{if(autoBalance)autoBalance();}}>Cerrar 100%</button>
                </div>
                <span className={`form-step-state-badge ${recipe.length===0?'is-pendiente':(isMassBalanced(an))?'is-completado':'is-atencion'}`}>
                  {recipe.length===0?'Pendiente':(isMassBalanced(an))?'Completado':'Requiere atención'}
                </span>
                <span className="form-step-help">Cerrar la materia seca exactamente al 100%.</span>
              </li>

              {/* Paso 05: Revisión */}
              <li className={`form-step ${(isMassBalanced(an)&&(opt?.score||0)>=70)?'is-ready':''}`}>
                <span className="form-step-num">05</span>
                <span className="form-step-label">Revisión</span>
                <button
                  type="button"
                  className="form-step-primary"
                  disabled={recipe.length===0}
                  onClick={()=>document.getElementById('bl-perito')?.scrollIntoView({behavior:'smooth',block:'start'})}>
                  Dictamen Perito
                </button>
                <span className={`form-step-state-badge ${recipe.length===0?'is-pendiente':(opt?.score||0)>=70?'is-completado':'is-atencion'}`}>
                  {recipe.length===0?'Pendiente':`Score ${Math.round(opt?.score||0)}/100`}
                </span>
                <span className="form-step-help">Auditoría agronómica, riesgo y tratamiento.</span>
              </li>
            </ol>
          </section>

          </details>
          <section className="builder-cols form-recipe-workspace" aria-labelledby="active-recipe-workspace-title">
            <header className="active-recipe-workspace-head">
              <div>
                <span className="ingredient-section-eyebrow">Área de trabajo principal</span>
                <h2 id="active-recipe-workspace-title">Ingredientes y revisión</h2>
                <p>Editar los porcentajes en la receta activa y revisar aquí los requisitos para preparar el lote.</p>
              </div>
              <span className="active-recipe-count" aria-live="polite">{recipe.length} ingrediente{recipe.length===1?'':'s'}</span>
            </header>
            <div className="builder-left">
            <div className="panel" id="bl-ingredientes">
              <div className="ingredient-section-head">
                <div>
                  <span className="ingredient-section-eyebrow">Paso 03 · Selección manual</span>
                  <h2>Ingredientes</h2>
                  <p>Buscar por nombre o etiqueta y agregar los insumos a la receta.</p>
                </div>
                <span className="ingredient-section-count" aria-live="polite">
                  {visibleIngredients.length} de {effectiveINGS.length}
                </span>
              </div>
              <div className="ingredient-search-controls">
                <label className="ingredient-search-field">
                  <span>Buscar ingrediente</span>
                  <input name="ingredientSearch" type="search" className="search" aria-label="Buscar ingrediente o etiqueta" autoComplete="off" placeholder="Ej. aserrín, paja, calcio…" value={search} onChange={e=>setSearch(e.target.value)}/>
                </label>
                {search.length>0&&<button type="button" className="cat" onClick={()=>{setSearch('');document.querySelector('#bl-ingredientes input[name="ingredientSearch"]')?.focus();}}>Limpiar búsqueda</button>}
                <button type="button" className={`cat${showCompatOnly?' on':''}`} aria-pressed={showCompatOnly} disabled={!hasPickedSpecies} onClick={()=>setShowCompatOnly(v=>!v)} title={hasPickedSpecies?`Compatibles con ${sp.name}`:'Seleccionar una especie para filtrar compatibilidad'}>Solo compatibles</button>
              </div>
                <div className="bodega-bar" title="Abrir bodega / inventario">
                <button
                  type="button"
                  onClick={()=>goTab('inventario')}
                  style={{display:'flex',alignItems:'center',gap:'inherit',flex:1,minWidth:0,background:'none',border:'none',padding:0,margin:0,font:'inherit',color:'inherit',textAlign:'left',cursor:'pointer'}}
                >
                  <span className="bodega-bar-icon" aria-hidden="true" style={{color:pantryIds.length>0?'var(--accent-olive)':'var(--border-soft)',display:'flex',alignItems:'center'}}><IcoBox color={pantryIds.length>0?'var(--accent-olive)':'var(--border-soft)'}/></span>
                  <div style={{flex:1,minWidth:0}}>
                    <div className="bodega-bar-title">{pantryIds.length>0?pantryIds.length+' ingredientes en bodega':'Bodega vacía — sin stock registrado'}</div>
                    {pantryIds.length>0&&<div className="bodega-bar-sub">{Object.values(stockMap).reduce((a,b)=>a+b,0).toFixed(1)} kg disponibles</div>}
                  </div>
                </button>
                <div className="bodega-bar-right" style={{display:'flex',gap:6,alignItems:'center'}}>
                  <button
                    type="button"
                    className="inv-btn inv-btn-pri inv-btn-sm"
                    style={{display:'flex',alignItems:'center',gap:5,fontSize:11,padding:'5px 10px',whiteSpace:'nowrap'}}
                    onClick={e=>{e.stopPropagation();formularConStockBodega();}}
                    title="Formular automáticamente la mejor receta usando exclusivamente el stock disponible en bodega"
                  >
                    <AppIcon name="pantry" size={13} color="var(--paper-50)" /> Formular con Stock
                  </button>
                  <button className="bodega-bar-refresh" onClick={e=>{e.stopPropagation();goTab('inventario');}} title="Actualizar stock" aria-label="Actualizar stock">
                    <svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a9 9 0 1 1-2.6-6.4M21 4v5h-5"/></svg>
                  </button>
                </div>
              </div>
              {usePantry&&pantryIds.length>0&&(
                <div className="pantry-grid" style={{marginBottom:8}}>
                  {pantryIds.slice(0,12).map(id=>{const g=INGS.find(i=>i.id===id);const kg=stockMap[id]||0;return g?(
                    <button key={id} type="button" className="pantry-chip on" style={{borderColor:INGS.find(i=>i.id===id)?.cs?.includes(sKey)?'var(--moss-500)':undefined,background:INGS.find(i=>i.id===id)?.cs?.includes(sKey)?'color-mix(in oklab,var(--moss-500) 10%,var(--paper-50))':undefined}} title={INGS.find(i=>i.id===id)?.cs?.includes(sKey)?'Compatible con '+sp.name:undefined} aria-label={`Quitar ${g.name} de bodega`} onClick={()=>setPantryIds(prev=>prev.filter(x=>x!==id))}>{INGS.find(i=>i.id===id)?.cs?.includes(sKey)&&<span aria-hidden="true" style={{display:'inline-block',width:6,height:6,borderRadius:'50%',background:'var(--moss-500)',marginRight:4,verticalAlign:'middle',marginTop:-1}}/>}{g.name.length>18?g.name.slice(0,18)+'…':g.name}{kg>0&&<span className="pantry-chip-kg">{kg.toFixed(1)} kg</span>}<span aria-hidden="true" style={{display:'inline-flex',alignItems:'center',marginLeft:4}}><AppIcon name="close" size={10} /></span></button>
                  ):null;})}
                  {pantryIds.length>12&&<span className="pantry-chip" style={{opacity:0.5}}>+{pantryIds.length-12} más</span>}
                </div>
              )}
              <details className="ingredient-options" data-testid="ingredient-options">
                <summary>Más opciones{cat!=='all'?` · ${CATS[cat]}`:''}{showPrices?' · Precios abiertos':''}</summary>
                <div className="ingredient-options-body">
                  <div className="cats" role="group" aria-label="Filtrar por categoría">
                    {Object.entries(CATS).map(([k,l])=><button type="button" key={k} data-cat={k} className={`cat${cat===k?' on':''}`} aria-pressed={cat===k} onClick={()=>setCat(k)}>{l}</button>)}
                  </div>
                  <div className="ingredient-option-actions">
                    <button type="button" className={`cat${groupByRole?' on':''}`} aria-pressed={groupByRole} onClick={()=>setGroupByRole(g=>!g)}>Agrupar por función</button>
                    {showRoleGroups&&<button type="button" className="cat" onClick={()=>setAllRoleGroups(false)}>Expandir grupos</button>}
                    {showRoleGroups&&<button type="button" className="cat" onClick={()=>setAllRoleGroups(true)}>Colapsar grupos</button>}
                <button className={`tog${showPrices?' on':''}`} aria-pressed={showPrices} onClick={()=>setShowPrices(!showPrices)} title="Editar precios por kg" style={{flexShrink:0,whiteSpace:'nowrap'}}>Precios</button>
                  </div>
              {showPrices&&(
                <div style={{border:'1px solid var(--border-soft)',marginBottom:10,background:'var(--paper-50)'}}>
                  <div style={{padding:'7px 12px',background:'var(--paper-200)',borderBottom:'1px solid var(--border-soft)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                    <span style={{fontFamily:"var(--font-body)",fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-700)',fontWeight:700}}>Precios por kg (COP) — se guardan localmente</span>
                    {Object.keys(priceOverrides).length>0&&(
                      <button onClick={()=>{setPriceOverrides({});try{removeLocal('setas_prices_v1');}catch(e){}}} style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",padding:'3px 8px',border:'1px solid var(--coral-500)',background:'none',color:'var(--coral-500)',cursor:'pointer'}}>Restaurar todo</button>
                    )}
                  </div>
                  <div>
                    {fings.filter(g=>g.cn>0||g.cost>0).map(ing=>{
                      const isEdited=priceOverrides[ing.id]!==undefined;
                      const orig=INGS.find(i=>i.id===ing.id)?.cost||0;
                      return(
                        <div key={ing.id} className="price-row">
                          <div>
                            <div style={{fontSize:"var(--text-base)",fontWeight:500,color:'var(--ink-900)'}}>{ing.name}</div>
                            {isEdited&&<div style={{fontSize:"var(--text-sm)",color:'var(--ink-700)',fontFamily:"var(--font-mono)",fontWeight:500}}>Orig: ${orig}/kg</div>}
                          </div>
                          <input name={`ingredientPrice-${ing.id}`} type="number" min="0" step="100" inputMode="numeric" required
                            aria-label={`Precio ${ing.name} por kg`}
                            className={`price-inp${isEdited?' edited':''}`}
                            value={ing.cost}
                            onChange={e=>{
                              const v=Math.max(0,parseInt(e.target.value)||0);
                              const n={...priceOverrides,[ing.id]:v};
                              setPriceOverrides(n);
                              try{writeLocal('setas_prices_v1',JSON.stringify(n));}catch(err){}
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
                </div>
              </details>
              <div className="ingredient-view-toolbar">
                <span role="status" aria-live="polite" aria-atomic="true">{visibleIngredients.length} ingrediente{visibleIngredients.length===1?'':'s'} · {usePantry?'Bodega':'Catálogo'}{cat!=='all'?` · ${CATS[cat]}`:''}{showCompatOnly?` · Compatibles con ${sp.name}`:''}</span>
                <div>{hasIngredientViewFilters&&<button type="button" onClick={resetIngredientView}>Restablecer vista</button>}</div>
              </div>
              <div className={`ing-list${showRoleGroups?' is-grouped':' is-simple'}`}>
                {(()=>{
                  const base=visibleIngredients;
                  if(usePantry&&pantryIds.length===0){
                    return <button type="button" className="ingredient-empty-action" onClick={()=>{goTab('inventario');setInvTab('compra');}}><strong>Bodega sin ingredientes disponibles.</strong><span>Registrar una compra o cambiar el origen a “Catálogo”.</span></button>;
                  }
                  if(base.length===0){
                    return <div className="ingredient-no-results" role="status"><strong>No hay ingredientes para esta vista.</strong><span>Probar otra búsqueda o restablecer los filtros.</span><button type="button" onClick={resetIngredientView}>Restablecer vista</button></div>;
                  }

                  const renderIngRow=(ing)=>{
                    const inR=recipe.find(r=>r.id===ing.id);
                    const inPantry=pantryIds.includes(ing.id);
                    const isCompat=ing.cs&&ing.cs.includes(sKey);
                    return(
                      <div key={ing.id} className={`ing-card-item${justAddedIds.includes(ing.id)?' ing-row-flash':''}`} style={{display:'flex',flexDirection:'column',opacity:disabledIngIds.includes(ing.id)?0.42:1,transition:'opacity .15s'}}>
                        <div style={{position:'relative'}}>
                          <IngredientItem ing={ing} onAdd={ing=>{if(!recipe.find(r=>r.id===ing.id)){addI(ing.id);flashAdded(ing.id);}}} stockKg={stockMap[ing.id]||0} isCompat={isCompat} spName={sp?.name}/>
                          {ing.compositionStatus==='estimated'&&<small>Composición estimada · compatibilidad por analogía · pendiente de piloto</small>}
                          {inPantry&&isCompat&&<div title="En bodega y compatible con esta especie" style={{position:'absolute',left:4,top:'50%',transform:'translateY(-50%)',width:7,height:7,borderRadius:'50%',background:'var(--moss-500)',boxShadow:'0 0 0 2px var(--paper-50)'}}/>}
                        </div>
                        <div style={{display:'flex',justifyContent:'flex-end',alignItems:'center',gap:6,padding:'4px 4px 6px'}}>
                          <button className="qa-mini-btn" onClick={e=>{e.stopPropagation();toggleDisabledIng(ing.id);}}
                            title={disabledIngIds.includes(ing.id)?'Volver a usar en las sugerencias del Perito':'Excluir de las sugerencias del Perito'}
                            aria-label={disabledIngIds.includes(ing.id)?`Volver a usar ${ing.name} en las sugerencias del Perito`:`Excluir ${ing.name} de las sugerencias del Perito`}
                            style={{width:'clamp(13px,3vw,15px)',height:'clamp(13px,3vw,15px)',borderRadius:'50%',background:disabledIngIds.includes(ing.id)?'var(--coral-500)':'var(--border-soft)',color:disabledIngIds.includes(ing.id)?'var(--paper-0)':'rgba(26,20,16,.5)',border:'none',cursor:'pointer',fontSize:'clamp(7px,1.5vw,8px)',lineHeight:1,display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,flexShrink:0}}>
                            {disabledIngIds.includes(ing.id)?'⊘':'–'}
                          </button>
                          <span aria-hidden="true" style={{width:1,alignSelf:'stretch',minHeight:13,background:'var(--border-soft)',flexShrink:0}}/>
                          <button className="qa-mini-btn" onClick={e=>{e.stopPropagation();setPantryIds(prev=>inPantry?prev.filter(x=>x!==ing.id):[...prev,ing.id]);}}
                            title={inPantry?'Quitar de bodega':'Agregar a bodega'}
                            aria-label={inPantry?`Quitar ${ing.name} de bodega`:`Agregar ${ing.name} a bodega`}
                            style={{width:'clamp(13px,3vw,15px)',height:'clamp(13px,3vw,15px)',borderRadius:'50%',background:inPantry?'var(--moss-500)':'var(--border-soft)',color:inPantry?'var(--paper-0)':'rgba(26,20,16,.5)',border:'none',cursor:'pointer',lineHeight:1,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                            <IcoBox color="currentColor" size={8}/>
                          </button>
                          {!inR&&(
                            <button className={'qa-mini-btn qa-add-btn'+(justAddedIds.includes(ing.id)?' qa-pulse':'')} onClick={e=>{e.stopPropagation();addI(ing.id);flashAdded(ing.id);}}
                              title="Agregar a receta"
                              aria-label={`Agregar ${ing.name} a la receta`}
                              style={{width:'clamp(13px,3vw,15px)',height:'clamp(13px,3vw,15px)',borderRadius:'50%',background:'var(--coral-500)',color:'var(--paper-0)',border:'none',cursor:'pointer',fontSize:'clamp(8px,1.8vw,9px)',lineHeight:1,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                              +
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  };

                  if(!showRoleGroups){
                    return base.map(renderIngRow);
                  }

                  const ROLE_GROUPS=[
                    {
                      key:'base_carbono',
                      label:'Bases de Carbono',
                      icon:IconSeed,
                      desc:'Estructura primaria de lignina y celulosa (60–85% de la receta)',
                      primary:g=>g.role==='base_carbono',
                      fallback:g=>g.cat==='base'||g.cn>=40
                    },
                    {
                      key:'suplemento_n',
                      label:'Suplementos Nitrogenados',
                      icon:IconNut,
                      desc:'Aporte de proteína y arranque micelial (5–20% máx según especie)',
                      primary:g=>g.role==='suplemento_n'||g.role==='suplemento_medio',
                      fallback:g=>g.n>=1.4
                    },
                    {
                      key:'aditivo',
                      label:'Minerales y Tampones de pH',
                      icon:IconScale,
                      desc:'Estabilizadores de acidez, calcio y estructura (1–4%)',
                      primary:g=>!!g.role?.startsWith('aditivo_'),
                      fallback:g=>g.cat==='adit'||g.cn===0
                    },
                    {
                      key:'aireador',
                      label:'Aireadores y Estructurantes',
                      icon:IconWind,
                      desc:'Porosidad y difusión de oxígeno gaseoso',
                      primary:g=>g.role==='aireador',
                      fallback:g=>g.cat==='trop'||g.cat==='circ'
                    },
                    {
                      key:'otro',
                      label:'Otros Insumos',
                      icon:IconSprout,
                      desc:'Ingredientes complementarios aún no clasificados en los roles anteriores',
                      primary:()=>false,
                      fallback:()=>true
                    }
                  ];

                  // Dos pasadas: el rol explícito del catálogo siempre gana sobre las
                  // heurísticas de cat/cn — evita que un insumo con role='aireador' pero
                  // cn===0 (o similar solape) caiga en el grupo equivocado solo por el
                  // orden en que se evalúan los grupos.
                  const roleAssignment={};
                  ROLE_GROUPS.forEach(grp=>{
                    base.forEach(g=>{ if(!roleAssignment[g.id]&&grp.primary(g)) roleAssignment[g.id]=grp.key; });
                  });
                  ROLE_GROUPS.forEach(grp=>{
                    base.forEach(g=>{ if(!roleAssignment[g.id]&&grp.fallback(g)) roleAssignment[g.id]=grp.key; });
                  });

                  return ROLE_GROUPS.map(grp=>{
                    const grpIngs=base.filter(g=>roleAssignment[g.id]===grp.key);
                    if(grpIngs.length===0) return null;
                    const isCollapsed=collapsedRoles[grp.key];
                    const compatCount=grpIngs.filter(g=>g.cs&&g.cs.includes(sKey)).length;

                    return(
                      <section key={grp.key} className={`role-group-box${isCollapsed?' is-collapsed':''}`}>
                        <button
                          type="button"
                          className="role-group-hdr"
                          onClick={()=>toggleRoleCollapse(grp.key)}
                          aria-expanded={!isCollapsed}
                          aria-controls={`role-group-${grp.key}`}>
                          <div className="role-group-heading">
                            <span className="role-group-icon" aria-hidden="true"><grp.icon size={18}/></span>
                            <div>
                              <div className="role-group-title">
                                {grp.label} <span>({grpIngs.length})</span>
                              </div>
                              <div className="role-group-desc">{grp.desc}</div>
                            </div>
                          </div>
                          <div className="role-group-summary">
                            <span className="role-group-compatible">
                              {compatCount} compatible{compatCount===1?'':'s'}
                            </span>
                            <span className="role-group-chevron" aria-hidden="true">⌄</span>
                          </div>
                        </button>
                        <div id={`role-group-${grp.key}`} className="role-group-content" hidden={isCollapsed}>
                          {grpIngs.map(renderIngRow)}
                        </div>
                      </section>
                    );
                  });
                })()}
              </div>
            </div>
            </div>
            <div className="builder-right">
            <section className="form-unified-review" id="formulator-review" aria-labelledby="formulator-review-title">
              <header className="form-review-header">
                <div>
                  <span className="ingredient-section-eyebrow">Revisión de la receta activa</span>
                  <h2 id="formulator-review-title" tabIndex={-1}>Revisión y preparación</h2>
                  <p>Balance, compatibilidad, bodega y tratamiento en una sola revisión.</p>
                </div>
                <button type="button" className="inv-btn inv-btn-sec" onClick={openProductionReadiness}>Ver preparación para producción</button>
              </header>
              {recipe.length>0?(
                <div className="form-review-checks" aria-label="Comprobaciones de receta" aria-live="polite">
                  {(()=>{
                    const undocumented=hasPickedSpecies?recipe.filter(r=>effectiveINGS.find(g=>g.id===r.id)?.compositionStatus==='estimated'||!effectiveINGS.find(g=>g.id===r.id)?.cs?.includes(sKey)):[];
                    const checks=[
                      {id:'balance',label:'Balance de masa',status:balanced?'verified':'blocked',detail:`${an?.tot?.toFixed(1)||'0'}% / 100%${balanced?' · Composición cerrada':` · ${balMsg}`}`,action:'recipe'},
                      {id:'compatibility',label:'Compatibilidad documentada',status:!hasPickedSpecies||undocumented.length?'unknown':'verified',detail:!hasPickedSpecies?'Seleccionar una especie.':undocumented.length?`Sin compatibilidad documentada con ${sp.name}: ${undocumented.map(r=>effectiveINGS.find(g=>g.id===r.id)?.name||r.id).join(', ')}.`:`Todos los ingredientes tienen compatibilidad documentada con ${sp.name}.`,action:'recipe'},
                      ...productionReadiness.checks.filter(c=>['model','stock','moisture','equipment'].includes(c.id)),
                    ];
                    const labels={verified:'Comprobado',blocked:'Requiere atención',unknown:'Por verificar'};
                    return checks.map(check=><article key={check.id} className={`form-review-check is-${check.status}`} data-testid={`form-review-${check.id}`}>
                      <h3>{check.label}</h3><span className="form-review-status">{labels[check.status]}</span><p>{check.detail}</p>
                      {check.id==='equipment'&&tr&&<p>Recomendación del modelo: {tr.name} · {tr.temp} · {tr.time}.</p>}
                      {check.status!=='verified'&&<button type="button" onClick={()=>{
                        if(check.action==='recipe'){focusActiveRecipe();return;}
                        if(check.action==='recommendations'){const panel=document.getElementById('bl-perito');panel?.scrollIntoView({block:'start'});if(panel){panel.setAttribute('tabindex','-1');panel.focus({preventScroll:true});}return;}
                        if(check.action==='inventory'){goTab('inventario');return;}
                        openProductionReadiness();
                      }}>{check.action==='recipe'?'Editar receta':check.action==='recommendations'?'Revisar ajustes':check.action==='inventory'?'Revisar bodega':'Revisar preparación'}</button>}
                    </article>);
                  })()}
                </div>
              ):<p className="form-review-empty">Agregar ingredientes para revisar la receta. La revisión se actualiza con cada cambio.</p>}
              {renderPeritoPanel()}
              <details className="review-details" data-testid="form-review-gauges">
                <summary>Medidores y comparación del modelo</summary>
                <RecipeGauges an={an} sp={sp} sKey={sKey} optimalAn={optimalAn} historical={histStats} forecast={ebForecast}/>
              </details>
          {recipe.length>0&&(
          <details className="form-support-details" data-testid="formulator-provenance-details">
            <summary>Resumen y procedencia de la receta</summary>
          {/* La línea de procedencia sale del DATO, no de una cadena escrita a
              mano: antes "BE estimada" decía "Hipótesis" viniera de un modelo
              teórico o de uno mezclado con el historial real de la finca, y
              "Costo/kg" declaraba "COP / kg seco", que es una unidad y no una
              procedencia. Una etiqueta fija que no sigue al dato es peor que
              no tener etiqueta: afirma algo que puede ser falso. */}
          {/* 5.3 Franja de resumen de receta con líneas de procedencia (5.4) */}
          {recipe.length>0&&(
            <section className="form-summary-strip" aria-label="Resumen de receta activa">
              <div className="form-summary-cell">
                <span className="form-summary-k">Especie</span>
                <span className="form-summary-v">{hasPickedSpecies?(sp?.name||'—'):'—'}</span>
                <span className="os-provenance-line">Manual</span>
              </div>
              <div className="form-summary-cell">
                <span className="form-summary-k">Objetivo</span>
                <span className="form-summary-v">{globalMode==='produccion'?'Producción':'Investigación'}</span>
                <span className="os-provenance-line">Modo activo</span>
              </div>
              <div className="form-summary-cell">
                <span className="form-summary-k">Peso total</span>
                <span className="form-summary-v">{an?.tot!=null?`${an.tot.toFixed(1)}%`:'0%'}</span>
                <span className="os-provenance-line">Calculado</span>
              </div>
              <div className="form-summary-cell">
                <span className="form-summary-k">C:N</span>
                <span className="form-summary-v">{an?.cn>0?`${an.cn.toFixed(1)}:1`:'—'}</span>
                {(()=>{const p=an?.cn>0?procedenciaNutriente('cn'):procedenciaSinMatrizNutritiva();return <span className="os-provenance-line" data-testid="prov-cn" title={p.title||undefined}>{p.texto}</span>;})()}
              </div>
              <div className="form-summary-cell">
                <span className="form-summary-k">Humedad objetivo</span>
                <span className="form-summary-v">{an?.moistureTarget!=null?`${an.moistureTarget}%`:'—'}</span>
                <span className="os-provenance-line" title="Es la humedad a la que se apunta, no una medición del sustrato">{['Objetivo',SetasSpeciesTargetsApi.targetSourceLabel(an?.targets,'moisture'),bd?`agua a añadir ${bd.agua.toFixed(1)} kg`:null].filter(Boolean).join(' · ')}</span>
              </div>
              <div className="form-summary-cell">
                <span className="form-summary-k">BE estimada</span>
                <span className="form-summary-v">{an?.eb!=null?`${Math.round(blendEBWithHistory(an,histStats))}%`:'—'}</span>
                <span className="os-provenance-line" data-testid="prov-eb">{(()=>{
                  const prov=typeof window!=='undefined'?window.SetasProvenance:null;
                  if(!prov) return 'Estimado';
                  // El número que se muestra pasa por blendEBWithHistory, así que
                  // la etiqueta tiene que decir si de verdad entró historial de la
                  // finca. Y con cuántos lotes: un origen sin tamaño de muestra no
                  // le sirve a nadie para decidir. No se pinta ningún nivel de
                  // confianza aquí porque la banda de predicción la calcula
                  // scoring.js y no está en alcance en esta franja — inventarle un
                  // nivel sería exactamente el defecto que esto viene a corregir.
                  const conHistorial=!!(histStats&&histStats.n>0&&histStats.avg!=null&&histStats.weight>0);
                  const d=prov.describe({vocabulary:'ebType',value:conHistorial?'model+field-data':'heuristic-model'});
                  if(!d) return 'Estimado';
                  const muestra=conHistorial
                    ? ` (n=${histStats.n}${Number.isFinite(histStats.similarity)?` · similitud ${histStats.similarity.toLocaleString('es-CO',{minimumFractionDigits:2,maximumFractionDigits:2})}`:''})`
                    : '';
                  return `${d.label} · ${d.detail}${muestra}`;
                })()}</span>
              </div>
              <div className="form-summary-cell">
                <span className="form-summary-k">Costo/kg</span>
                <span className="form-summary-v" title="COP por kg seco">{an?.cost!=null?`$${Math.round(an.cost).toLocaleString('es-CO')}`:'—'}</span>
                {/* El valor de esta celda es an.cost, SIEMPRE precio de catálogo; el
                    costo real de bodega (realCostPerKg) se muestra aparte cuando
                    se separan, en vez de dejar creer que el de arriba lo es. */}
                <span className="os-provenance-line" data-testid="prov-costo">{procedenciaCosto(an?.cost,realCostPerKg).texto}</span>
              </div>
              <div className="form-summary-cell">
                <span className="form-summary-k">Revisión</span>
                <span className="form-summary-v" style={{fontSize:'var(--text-xs)'}}>
                  Perito {Math.round(opt?.score||0)}/100
                </span>
                <span className="os-provenance-line">Perito · Requiere revisión</span>
              </div>
            </section>
          )}

          </details>
          )}
            {recipe.length>0&&<div className="panel panel-accent" id="bl-receta-summary">
              {/* ── HEADER EDITORIAL ── */}
              <div className="form-section-head">
                <div>
                  <h2 className="form-section-title">Lote y guardado</h2>
                  <span className="form-section-count">({recipe.length})</span>
                </div>
              </div>
              {recipe.length>0&&(
                <div className="bwrap" id="bl-batch">
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:13}}>
                    <h3 className="form-subsection-title">Batch</h3>
                    <button className={`tog${showBatch?' on':''}`} aria-pressed={showBatch} onClick={()=>setShowBatch(!showBatch)}>{showBatch?'Ocultar':'Calcular'}</button>
                  </div>
                  <div className="bgrid bgrid-batch">
                    <div className="bf"><label htmlFor="bf-numbags">Nº bolsas</label><input id="bf-numbags" type="number" min="1" max="500" inputMode="numeric" required value={numBags} onChange={e=>setNumBags(parseInt(e.target.value)||1)}/></div>
                    <div className="bf"><label htmlFor="bf-kgbag">kg / bolsa</label><input id="bf-kgbag" type="number" min=".5" max="5" step=".1" inputMode="decimal" required value={kgBag} onChange={e=>setKgBag(parseFloat(e.target.value)||1)}/></div>
                    <div className="bf"><label htmlFor="bf-hobj">Humedad obj. % △</label><input id="bf-hobj" type="number" min="55" max="80" inputMode="numeric" required value={hObj} onChange={e=>{moistureTouched.current.hObj=true;setHObj(parseInt(e.target.value)||67);}} style={{borderColor:moistureInTargetRange(hObj,an?.targets?.moisture)?'var(--moss-500)':'var(--coral-500)'}}/></div>
                    <div className="bf"><label htmlFor="bf-spawncost">Costo spawn ($/kg)</label><input id="bf-spawncost" type="number" min="0" step="1000" inputMode="numeric" required value={spawnCost} onChange={e=>setSpawnCost(parseInt(e.target.value)||0)}/></div>
                    <div className="bf"><label htmlFor="bf-vegprice">Precio venta ($/kg )</label><input id="bf-vegprice" type="number" min="0" step="1000" inputMode="numeric" required value={vegPrice??''} placeholder={String(DEFAULT_FRESH_PRICES[sKey]||22000)} onChange={e=>setVegPrice(e.target.value===''?null:Number(e.target.value))}/></div>
                    <div className="bf bf-total"><label htmlFor="bf-total">Total</label><input id="bf-total" readOnly value={`${(numBags*kgBag).toFixed(1)} kg`} style={{fontWeight:700,color:'var(--coral-500)'}}/></div>
                  </div>
                  {showBatch&&bd&&(
                    <div>
                      {bd.items.map((it,i)=>(
                        <div key={i} className="brow">
                          <span className="bn">{it.name}</span>
                          <div style={{display:'flex',gap:11,alignItems:'center'}}>
                            {it.cost>0&&<span className="bc">${Math.round(it.cost).toLocaleString()}</span>}
                            <span className="bq">{it.unit}</span>
                          </div>
                        </div>
                      ))}
                      <div className="brow" style={{borderTop:'2px solid var(--border-soft)',marginTop:4,paddingTop:8}}>
                        <span className="bn" style={{color:'var(--status-info)',fontWeight:600}}> Agua a agregar (obj. {bd.hObj}%)</span>
                        <span className="bq" style={{background:'color-mix(in srgb, var(--status-info) 10%, var(--paper-50))',border:'1px solid var(--status-info)',color:'var(--status-info)'}}>{bd.agua.toFixed(2)} L</span>
                      </div>
                      <div className="brow" style={{borderTop:'1px solid var(--paper-300)',marginTop:4,paddingTop:8}}>
                        <span className="bn"> Spawn ({an?.dynSpawn||8}% · {bd.spawn.toFixed(2)} kg)</span>
                        <div style={{display:'flex',gap:8,alignItems:'center'}}>
                          <span className="bc">${Math.round(bd.spawnCostTotal).toLocaleString()}</span>
                          <span className="bq" style={{background:'var(--status-ok-bg)',border:'1px solid var(--status-ok-marker)',color:'var(--status-ok)'}}>{bd.spawn.toFixed(2)} kg</span>
                        </div>
                      </div>
                      <div className="btots btots-4">
                        <div className="btot"><div className="bv">{bd.wet.toFixed(1)} kg</div><div className="bl">Sustrato</div></div>
                        <div className="btot"><div className="bv">${Math.round(bd.cost).toLocaleString()}</div><div className="bl">Insumos</div></div>
                        <div className="btot"><div className="bv">${Math.round(bd.spawnCostTotal).toLocaleString()}</div><div className="bl">Spawn</div></div>
                        <div className="btot" style={{background:'var(--coral-500)'}}><div className="bv">${Math.round(bd.totalCost).toLocaleString()}</div><div className="bl">Total COP</div></div>
                      </div>
                      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginTop:8}}>
                        <div style={{background:'var(--paper-100)',padding:'8px 12px',border:'1px solid var(--border-soft)'}}>
                          <div style={{fontFamily:"var(--font-body)",fontSize:"var(--text-xs)",textTransform:'uppercase',letterSpacing:'var(--tracking-button)',color:'var(--ink-500)',marginBottom:3}}>Costo por bolsa</div>
                          <div style={{fontFamily:"var(--font-num)",fontSize:22,fontWeight:600,color:'var(--coral-500)'}}>${Math.round(bd.costPerBag).toLocaleString()}</div>
                        </div>
                        <div style={{background:'var(--paper-100)',padding:'8px 12px',border:'1px solid var(--border-soft)'}}>
                          <div style={{fontFamily:"var(--font-body)",fontSize:"var(--text-xs)",textTransform:'uppercase',letterSpacing:'var(--tracking-button)',color:'var(--ink-500)',marginBottom:3}}>Costo / kg sustrato</div>
                          <div style={{fontFamily:"var(--font-num)",fontSize:22,fontWeight:600,color:'var(--coral-500)'}}>${Math.round(bd.cost/bd.wet).toLocaleString()}</div>
                        </div>
                      </div>
                      {bd.freshPriceKg>0&&an&&an.eb>0&&(()=>{
                        const yieldKg=bd.dry*(an.eb/100);
                        const revenue=yieldKg*bd.freshPriceKg;
                        const margin=revenue-bd.totalCost;
                        const marginPct=revenue>0?((margin/revenue)*100).toFixed(1):0;
                        const positive=margin>=0;
                        return(
                          <div style={{marginTop:8,border:`1px solid ${positive?'var(--moss-500)':'var(--coral-500)'}`,background:positive?'var(--status-ok-bg)':'var(--status-error-bg)'}}>
                            <div style={{padding:'8px 12px',borderBottom:`1px solid ${positive?'var(--moss-500)':'var(--coral-500)'}`,fontFamily:"var(--font-body)",fontSize:"var(--text-xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:positive?'var(--moss-500)':'var(--coral-500)'}}>Proyección de ingresos · EB {an.eb.toFixed(0)}%</div>
                            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:1,background:positive?'var(--moss-500)':'var(--coral-500)'}}>
                              {[
                                {l:'Cosecha est.',v:`${yieldKg.toFixed(1)} kg`},
                                {l:'Ingresos brutos',v:`$${Math.round(revenue).toLocaleString()}`},
                                {l:`Margen ${marginPct}%`,v:`$${Math.round(margin).toLocaleString()}`,bold:true,good:positive},
                              ].map((cell,i)=>(
                                <div key={i} style={{background:'var(--paper-50)',padding:'10px 12px',textAlign:'center'}}>
                                  <div style={{fontFamily:"var(--font-body)",fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-500)',marginBottom:4}}>{cell.l}</div>
                                  <div style={{fontFamily:"var(--font-num)",fontSize:20,fontWeight:600,color:cell.bold?(cell.good?'var(--moss-500)':'var(--coral-500)'):'var(--ink-900)'}}>{cell.v}</div>
                                </div>
                              ))}
                            </div>
                            <div style={{padding:'6px 12px',fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--ink-700)',fontWeight:500}}>Precio venta ${bd.freshPriceKg.toLocaleString()}/kg · Costo total ${Math.round(bd.totalCost).toLocaleString()} COP · Sin contar labor ni servicios · EB sobre materia seca (${bd.dry.toFixed(1)} kg de ${bd.wet.toFixed(1)} kg húmedos).</div>
                          </div>
                        );
                      })()}
                      <div style={{marginTop:12,paddingTop:10,borderTop:'1px solid var(--border-soft)',display:'flex',justifyContent:'flex-end'}}>
                        <button
                          type="button"
                          className="btn-launch-prod"
                          onClick={openProdLauncher}
                          disabled={!readyForProduction}
                          title={readyForProduction ? `Lanzar producción de ${numBags} bolsas de ${kgBag} kg con descuento automático de inventario` : productionBlockMsg}
                        >
                          <AppIcon name="rocket" size={14} style={{marginRight:6}} /> Lanzar Producción de Lote ({numBags} bolsas · {(numBags*kgBag).toFixed(1)} kg)
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
              {recipe.length>0&&<div className="act-row no-print">
                <button className="btn" onClick={()=>window.print()}>Imprimir ficha</button>
                <button className="btn pri" onClick={exportR}><span aria-hidden="true">↓</span> Exportar .txt</button>
                <button className="btn" onClick={()=>{
                  if(typeof html2pdf==='undefined'){setNoticeDlg({msg:'html2pdf no disponible.'});return;}
                  const el=document.querySelector('.print-panel');
                  if(!el){setNoticeDlg({msg:'Generar análisis primero.'});return;}
                  html2pdf().set({margin:10,filename:`receta_${sKey}_${new Date().toISOString().slice(0,10)}.pdf`,html2canvas:{scale:2},jsPDF:{format:'a4',orientation:'portrait'}}).from(el).save();
                }}><span aria-hidden="true">↓</span> PDF</button>
                <button className="btn" onClick={()=>{
                  if(!recipe.length){setNoticeDlg({msg:'No hay receta.'});return;}
                  const p={version:'1.0',predictionSnapshot:captureCompositionPrediction(),exportedAt:new Date().toISOString(),especie:{key:sKey,nombre:an?.sp?.name},receta:recipe.map(r=>{const g=INGS.find(i=>i.id===r.id);return{id:r.id,nombre:g?.name,porcentaje:r.p};}),analisis:an?{cn:an.cn,n:an.avgN,eb:compositionComparison?ebForecast.value:an.eb,...(compositionComparison?{rawModelEB:an.eb}:{}),costo:an.cost,score:opt?.score||0}:null,tratamiento:tr?{metodo:tr.name,temp:tr.temp,tiempo:tr.time}:null};
                  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)],{type:'application/json'}));a.download=`receta_${sKey}_${new Date().toISOString().slice(0,10)}.json`;a.click();
                }}><span aria-hidden="true">↓</span> JSON</button>
                <button className="btn" onClick={()=>{
                  const input=document.createElement('input');input.type='file';input.accept='.json';
                  input.onchange=e=>{
                    const file=e.target.files[0];if(!file) return;
                    const reader=new FileReader();
                    reader.onload=ev=>{
                      try{
                        const p=JSON.parse(ev.target.result);
                        if(p.receta&&p.especie){
                          const next=p.receta.map(r=>({id:r.id,p:r.porcentaje}));
                          const nextSKey=p.especie.key&&SPP[p.especie.key]?p.especie.key:undefined;
                          confirmReplaceDraft(next,{sKey:nextSKey,intro:`Importar «${file.name}».`},()=>replaceDraft(next,{sKey:nextSKey}));
                        } else {setNoticeDlg({msg:'JSON inválido — no contiene los campos receta/especie.'});}
                      } catch(err){setNoticeDlg({msg:'Error al leer el archivo JSON. Verificar que sea un archivo exportado desde el simulador.'});}
                    };
                    reader.readAsText(file);
                  };
                  input.click();
                }}><span aria-hidden="true">↑</span> Importar</button>
              </div>}
              
{/* viejo optimizador colapsado eliminado — reemplazado por Perito de Receta */}

{recipe.length>0&&(
                <div>
                <div className="sbar">
                  <input name="recipeName" aria-label="Nombre de la receta" autoComplete="off" placeholder="Nombre de la receta…" value={saveName} onChange={e=>setSaveName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&saveR()} maxLength={60}/>
                  <button className={`sbtn${flash?' fl':''}`} onClick={saveR} disabled={!saveName.trim()||!readyForProduction} title={readyForProduction?'':productionBlockMsg}>{flash?<><AppIcon name="check" size={11} style={{marginRight:4}} /> Guardada</>:'Guardar'}</button>
                  {recipe.length>0&&an&&<button className="btn-launch-prod" type="button" onClick={openProdLauncher} disabled={!readyForProduction} title={readyForProduction?'Lanzar producción de lote con descuento en bodega y asignación de sala':productionBlockMsg} style={{padding:'7px 14px',fontSize:'12px',display:'inline-flex',alignItems:'center',gap:6}}><AppIcon name="rocket" size={13} /> Lanzar Lote</button>}
                  {saveSyncErr&&<span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--status-error)',display:'inline-flex',alignItems:'center',gap:4}} title={saveSyncErr}><AppIcon name="alert" size={11} color="var(--status-error)" /> sin sincronizar</span>}
                </div>
                {!readyForProduction&&(
                  <div role="status" aria-live="polite" style={{marginTop:6,display:'flex',alignItems:'center',gap:10,flexWrap:'wrap',fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--status-error)'}}>
                    <span style={{display:'inline-flex',alignItems:'center',gap:4}}><AppIcon name="alert" size={11} color="var(--status-error)" /> {productionBlockMsg}</span>
                    {!balanced&&<button type="button" onClick={runFormNextAction} style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",padding:'5px 10px',background:'var(--coral-500)',color:'var(--paper-50)',border:'none',cursor:'pointer',display:'inline-flex',alignItems:'center',gap:4}}><AppIcon name="sparkles" size={11} color="var(--paper-50)" /> {formNextLabel}</button>}
                  </div>
                )}
                </div>
              )}
            </div>}
          {tab==='formular'&&tr&&recipe.length>0&&(
            <details className="panel treatment-section review-details" id="bl-tratamiento"><summary>Tratamiento recomendado · {tr.name}</summary><div>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16,paddingBottom:13,borderBottom:'1px solid var(--paper-300)'}}>
                <div className="sec" style={{marginBottom:0,borderBottom:'none'}}>Tratamiento recomendado</div>
                <button className={`tog${showGuide?' on':''}`} aria-pressed={showGuide} onClick={()=>setShowGuide(!showGuide)}>{showGuide?'Ocultar guía':'Ver guía paso a paso'}</button>
              </div>
              <div className={`tcard ${tr.col}`}>
                <div className="tttl">{tr.name}</div>
                <div className="tparams">{[tr.temp,tr.time,`Spawn ${tr.spawn}%`].map((p,i)=><span key={i} className="tp">{p}</span>)}</div>
                <div className="twhy">{tr.reasons.map((r,i)=><span key={i}>{r}</span>)}</div>
                <div className="tproc">{tr.prep}</div>
                {tr.alt&&<div style={{marginTop:10,fontSize:"var(--text-sm)",color:'var(--ink-500)',background:'var(--paper-200)',border:'1px solid var(--paper-300)',padding:'6px 10px',borderLeft:'2px solid var(--border-soft)'}}>{tr.alt}</div>}
                {tr.energy&&(
                  <div style={{marginTop:10,display:'flex',gap:12,alignItems:'center',padding:'7px 10px',background:'rgba(0,0,0,.04)',borderRadius:'var(--r-xs)',borderTop:'1px solid rgba(0,0,0,.08)'}}>
                    <AppIcon name="bolt" size={14} />
                    <div style={{flex:1}}>
                      <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",fontWeight:700}}>
                        {tr.energy.cop_per_kg_humedo>0
                          ?`Consumo eléctrico estimado: ${tr.energy.kwh_per_kg} kWh/kg húmedo · $${tr.energy.cop_per_kg_humedo.toLocaleString('es-CO')} COP/kg húmedo · $${(tr.energy.cop_per_kg_seco||0).toLocaleString('es-CO')} COP/kg seco`
                          :'Sin consumo eléctrico — proceso en frío'}
                      </div>
                      <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",opacity:.7,marginTop:2}}>{tr.energy.detalle}</div>
                    </div>
                    {an&&an.cost>0&&tr.energy.cop_per_kg_seco>0&&(
                      <div style={{textAlign:'right',flexShrink:0}}>
                        <div style={{fontFamily:'var(--font-num)',fontSize:"var(--text-md)",fontWeight:700}}>${(Math.round(an.cost)+tr.energy.cop_per_kg_seco).toLocaleString('es-CO')}</div>
                        <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-2xs)",opacity:.7}}>COP/kg total</div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              {showGuide&&<PasteGuide tr={tr} recipe={recipe} numBags={numBags} kgBag={kgBag}/>}
            </div></details>
          )}

            </section>





            </div>
          </section>
                        <div className="panel rec-panel" style={{display:'none'}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16,paddingBottom:10,borderBottom:'1px solid rgba(26,20,16,.1)'}}>
                <div className="sec" style={{marginBottom:0,borderBottom:'none'}}>
                  Recetario <span style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--ink-500)',fontWeight:400}}>({saved.length})</span>
                </div>
              </div>
              {showSaved&&<div style={{marginTop:0}}>
                {saved.length===0
                  ?<div className="sempty">Sin recetas en el recetario aún.</div>
                  :<div style={{position:'relative'}}>
                    <div style={{position:'absolute',left:15,top:0,bottom:0,width:'1px',background:'var(--border-soft)',opacity:0}}/>
                    {saved.map((e,idx)=>{const s2=SPP[e.sKey];const isEven=idx%2===0;return(
                      <div key={e.id} style={{display:'flex',alignItems:'flex-start',marginBottom:20,paddingLeft:40}}>
                        <div style={{position:'absolute',left:8,top:6,width:14,height:14,background:'var(--coral-500)',border:'2px solid var(--paper-50)',borderRadius:'50%',zIndex:'var(--z-sticky)'}}/>
                        <div style={{flex:1}}>
                          <div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-sm)",fontWeight:700,color:'var(--ink-900)',marginBottom:2,display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
                            {e.name}
                            {/* Una receta en ensayo no puede leerse igual que una
                                aprobada (SETAS_OS_UX_ARCHITECTURE_V2.md §9): el
                                estado del ciclo de vida va junto al nombre, con
                                su propio color, no escondido entre las métricas. */}
                            {e.status&&(()=>{
                              const lc=typeof window!=='undefined'?window.SetasRecipeLifecycle:null;
                              const label=lc?(lc.LIFECYCLE_LABELS[e.status]||e.status):e.status;
                              const color=RECIPE_LIFECYCLE_COLOR[e.status]||'var(--ink-500)';
                              const ident=lc?lc.recipeIdentity(e):{version:e.version||1};
                              return <span data-testid="recipe-lifecycle-badge" style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",fontWeight:700,textTransform:'uppercase',letterSpacing:'var(--sim-tracking-label)',color,border:`1px solid ${color}`,padding:'1px 7px',borderRadius:0}}>{label} · v{ident.version}</span>;
                            })()}
                          </div>
                          <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:8}}>
                            <span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-700)',background:'var(--paper-200)',padding:'2px 7px',borderRadius:3,fontWeight:600}}>{s2?.name}</span>
                            <span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-700)',fontWeight:600}}>C:N {e.cn}:1</span>
                            <span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",fontWeight:700,color:e.eb>=100?'var(--accent-olive)':e.eb>=70?'var(--ochre-500)':'var(--status-error)'}}>EB estimada {e.eb}%</span>
                            {e.ebReal!=null&&<span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",fontWeight:700,color:Math.abs(e.ebReal-parseFloat(e.eb))<=10?'var(--accent-olive)':'var(--status-error)'}}>EB real {e.ebReal}% ({e.ebReal>=parseFloat(e.eb)?'+':''}{Math.round((e.ebReal-parseFloat(e.eb))*10)/10})</span>}
                            {liveScoreFor(e)>0&&<span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--coral-500)',fontWeight:600}}>Score {liveScoreFor(e)}/100</span>}
                            {e.cost&&<span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-700)',fontWeight:500}}>${e.cost}/kg</span>}
                          </div>
                          <div style={{display:'flex',gap:6,alignItems:'center'}}>
                            <span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-600)',fontWeight:500}}>{e.date}</span>
                            <button className="sload" onClick={()=>loadR(e)} style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",fontWeight:700,padding:'3px 8px',background:'var(--moss-700)',color:'var(--paper-0)',border:'none',borderRadius:'var(--r-xs)',cursor:'pointer'}}>Cargar</button>
                            <button className="sebreal" onClick={()=>setEbRealFor(e.id)} style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",fontWeight:700,padding:'3px 8px',background:'transparent',color:'var(--ink-700)',border:'1px solid var(--paper-300)',borderRadius:'var(--r-xs)',cursor:'pointer'}}>{e.ebReal!=null?'Editar EB real':'+ EB real'}</button>
                            <button className="sdel" onClick={()=>delR(e.id)} style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",fontWeight:700,padding:'3px 8px',background:'transparent',color:'var(--coral-500)',border:'1px solid var(--coral-200)',borderRadius:'var(--r-xs)',cursor:'pointer'}}>Eliminar</button>
                            {/* Promoción por el ciclo de vida. `promote` valida la
                                transición y el rol, así que aquí sólo se ofrece lo
                                que el estado admite; aprobar y retirar los rechaza
                                el módulo si no es dirección. */}
                            {(()=>{
                              const lc=typeof window!=='undefined'?window.SetasRecipeLifecycle:null;
                              if(!lc||!e.status) return null;
                              const destinos=[['trial','A ensayo'],['approved','Aprobar'],['retired','Retirar']]
                                .filter(([to])=>lc.canTransition(e.status,to));
                              return destinos.map(([to,label])=>(
                                <button key={to} data-testid={`recipe-promote-${to}`} onClick={()=>promoteRecipe(e,to)}
                                  style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",fontWeight:700,padding:'3px 8px',background:'transparent',color:RECIPE_LIFECYCLE_COLOR[to],border:`1px solid ${RECIPE_LIFECYCLE_COLOR[to]}`,borderRadius:'var(--r-xs)',cursor:'pointer'}}>{label}</button>
                              ));
                            })()}
                          </div>
                        </div>
                      </div>
                    );})}
                  </div>}
              </div>}
            </div>


        </div>

        )}

        {tab==='formular'&&builderSubTab==='generador'&&(
          <div id="formular-panel-generador" className="formular-workspace" role="tabpanel" aria-labelledby={workbenchMode==='morphing'?'formular-tab-comparar':'formular-tab-generador'}>
            <p className="formulator-view-intro">{workbenchMode==='morphing'?'Comparar una alternativa con la receta activa. Los cambios se aplican solo al cargar la mezcla.':'Explorar alternativas para la especie activa. Calcular no reemplaza la receta; elegir una opción para cargarla.'}</p>
            {/* ── SECCIÓN 2: COMPARADOR & MORPHING DE RECETAS ── */}
            {workbenchMode==='morphing'&&<RecipeMorphPanel
              sKey={sKey}
              recipe={recipe}
              lockedIds={lockedIds}
              optTarget={optTarget}
              optResults={optResults}
              optProfile={optProfile}
              setNoticeDlg={setNoticeDlg}
              peritoInventoryLoaded={peritoInventoryLoaded}
              morphTargetRecipe={morphTargetRecipe}
              morphAlpha={morphAlpha}
              setMorphAlpha={setMorphAlpha}
              openBuilderSubTab={openBuilderSubTab}
              effectiveINGS={effectiveINGS}
              sp={sp}
              an={an}
              peritoEvaluate={peritoEvaluate}
              opt={opt}
              commitDraftEdit={commitDraftEdit}
            />}

            {/* ── SECCIÓN 3: GENERADOR DE RECETAS (OPTIMIZADOR) ── */}
            {workbenchMode==='optimizador'&&(
            <RecipeGeneratorPanel
              hasPickedSpecies={hasPickedSpecies}
              sKey={sKey}
              recipe={recipe}
              goTab={goTab}
              invBase={invBase}
              setInvBase={setInvBase}
              invSupp={invSupp}
              setInvSupp={setInvSupp}
              invAer={invAer}
              setInvAer={setInvAer}
              invMin={invMin}
              setInvMin={setInvMin}
              invAerPct={invAerPct}
              setInvAerPct={setInvAerPct}
              invTargetCN={invTargetCN}
              setInvTargetCN={setInvTargetCN}
              invResult={invResult}
              setInvResult={setInvResult}
              lockedIds={lockedIds}
              optTarget={optTarget}
              optMaxCost={optMaxCost}
              setOptMaxCost={setOptMaxCost}
              optResults={optResults}
              setOptResults={setOptResults}
              optRunning={optRunning}
              setOptRunning={setOptRunning}
              setGeneratorStatus={setGeneratorStatus}
              setGeneratorFocusTarget={setGeneratorFocusTarget}
              optProfile={optProfile}
              setOptProfile={setOptProfile}
              generatorDisplayStatus={generatorDisplayStatus}
              optUseStock={optUseStock}
              invLotes={invLotes}
              setInvTab={setInvTab}
              formularMode={formularMode}
              setFormularMode={setFormularMode}
              showOptimizer={showOptimizer}
              setShowOptimizer={setShowOptimizer}
              setMorphTargetRecipe={setMorphTargetRecipe}
              peritoRequestIdRef={peritoRequestIdRef}
              openBuilderSubTab={openBuilderSubTab}
              setLoadedFlash={setLoadedFlash}
              effectiveINGS={effectiveINGS}
              optimizerINGS={optimizerINGS}
              sp={sp}
              stockMap={stockMap}
              replaceDraft={replaceDraft}
              confirmReplaceDraft={confirmReplaceDraft}
            />)}
          </div>
        )}

        {tab===schTab&&(
          <SchedulePanel
            schDate={schDate}
            setSchDate={setSchDate}
            schKey={schKey}
            setSchKey={setSchKey}
            schSubTab={schSubTab}
            setSchSubTab={setSchSubTab}
            schTemp={schTemp}
            setSchTemp={setSchTemp}
            fcBags={fcBags}
            setFcBags={setFcBags}
            fcKgBag={fcKgBag}
            setFcKgBag={setFcKgBag}
            fcMoisture={fcMoisture}
            setFcMoisture={setFcMoisture}
            fcDeficitTarget={fcDeficitTarget}
            setFcDeficitTarget={setFcDeficitTarget}
            an={an}
            sch={sch}
          />
        )}


        {tab==='produccion'&&(
          <div>
            <ProductionReadinessDashboard assessment={productionReadiness} input={productionReadinessInput} rooms={Object.values(ROOMS_CONFIG)} onRoomChange={setSelectedClimateRoom} onAction={readinessAction} onSave={saveProductionEvidence} error={productionEvidence.error}/>
            <AutoclaveQualificationPanel events={autoclaveQual.events} error={autoclaveQual.error} onAppend={appendAutoclaveEvents} nowMs={cycleClock} plannedLoad={preparation?{bags:preparation.target.bags,kgPerBag:preparation.target.kgPerBag,recipeRevision:preparation.revision}:null}/>
            <IncubationThermalPanel records={thermalMapping.records} error={thermalMapping.error} onSave={saveThermalRecord}/>
            {/* Selector de tipo de bolsa / recipiente */}
            <div className="panel no-print" style={{marginBottom:10}}>
              <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:'var(--ink-500)',marginBottom:10}}>Tipo de contenedor</div>
              <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:10}}>
                {BAG_TYPES.map(bt=>{
                  const on=prodBagType===bt.id;
                  const stockUds=bt.stockId?stockActual(bt.stockId,invLotes):0;
                  const noStock=!bt.stockId||stockUds<=0;
                  return(
                    <button key={bt.id} disabled={noStock} aria-disabled={noStock} title={noStock?'Sin unidades en Bodega — no se puede seleccionar para ejecutar el lote':`${stockUds} uds disponibles en Bodega`} onClick={()=>{if(noStock) return;setProdBagType(bt.id);setProdKg(bt.kgHumedo);}} style={{display:'flex',flexDirection:'column',alignItems:'flex-start',gap:2,padding:'8px 12px',border:`1.5px solid ${on?bt.color:'var(--border-soft)'}`,borderRadius:'var(--sim-r-sm)',background:on?'var(--paper-100)':'var(--paper-50)',cursor:noStock?'not-allowed':'pointer',opacity:noStock?.5:1,textAlign:'left',minWidth:170,transition:'background-color .12s,border-color .12s,color .12s,transform .12s'}}>
                      <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-sm)",color:on?bt.color:'var(--ink-900)'}}>{bt.icon} {bt.name.split('·')[0].trim()}</div>
                      <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-500)'}}>{bt.dim} · {bt.kgHumedo} kg húmedo · {bt.vol_L} L</div>
                      <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:noStock?'var(--coral-700)':'var(--moss-700)',fontWeight:700}}>{bt.stockId?`${stockUds} uds en Bodega`:'Sin stock'}</div>
                    </button>
                  );
                })}
              </div>
              {(()=>{
                const bt=BAG_TYPES.find(b=>b.id===prodBagType);
                if(!bt) return null;
                const tc=bt.tratamiento==='thermal'
                  ?{bg:'var(--status-warn-bg)',br:'var(--status-warn)',fg:'var(--status-warn-text)',icon:'',lbl:'Requiere pasteurización térmica (núcleo 65–75°C · 6–8h + 25% altitud)'}
                  :bt.tratamiento==='cwlp_thermal'
                  ?{bg:'var(--status-ok-bg)',br:'var(--status-ok-marker)',fg:'var(--status-ok)',lbl:'Compatible con CWLP (cal en frío) o pasteurización'}
                  :{bg:'var(--status-error-bg)',br:'color-mix(in srgb, var(--status-error) 35%, var(--paper-50))',fg:'var(--brand-accent-text)',lbl:'Requiere autoclave 121°C / 18.5–19 PSI'};
                return(
                  <div>
                    <div style={{padding:'7px 11px',background:tc.bg,border:`1px solid ${tc.br}`,borderRadius:'var(--r-xs)',fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:tc.fg,marginBottom:7}}>
                      {tc.icon} <b>Tratamiento:</b> {tc.lbl}
                    </div>
                    <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'var(--ink-700)',lineHeight:1.5}}>
                      <b style={{color:'var(--ink-900)'}}>Uso:</b> {bt.notas}
                    </div>
                    {bt.produccion&&<div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'var(--ink-700)',lineHeight:1.5,marginTop:4}}>
                      <b style={{color:'var(--ink-900)'}}>Producción:</b> {bt.produccion}
                    </div>}
                  </div>
                );
              })()}
            </div>

            {/* Controles del lote (no se imprimen) */}
            <div className="panel no-print" style={{marginBottom:14}}>
              <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:14,paddingBottom:12,borderBottom:'1px solid var(--border-soft)'}}><span style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-sm)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-800)'}}>Hoja de Producción — Lote</span></div>
              {!recipe.length?(
                <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,flexWrap:'wrap',padding:'14px',fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'color-mix(in oklab, var(--status-attention) 80%, black)',background:'var(--status-attention-bg)',border:'1px solid var(--status-attention)',borderRadius:'var(--sim-r-sm)'}}>
                  <span>No hay receta activa. Crear o cargar una receta antes de preparar el lote.</span>
                  <button type="button" className="inv-btn inv-btn-pri" onClick={()=>goTab('formular')}>Ir al Formulador</button>
                </div>
              ):(
                <>
                {an&&!balanced&&(
                  <div style={{padding:'14px',marginBottom:14,fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'var(--status-error)',background:'color-mix(in srgb, var(--status-error) 8%, transparent)',border:'1px solid var(--status-error)',borderRadius:'var(--sim-r-sm)'}}>
                    <AppIcon name="alert" size={13} color="var(--status-error)" style={{marginRight:4}} /> {balMsg} — no se puede ejecutar el lote ni guardar la receta hasta que la mezcla cierre en 100% (±{MASS_BALANCE_TOL}%). Ajustar los porcentajes en el <strong>Formulador</strong>.
                  </div>
                )}
                <div className="prod-batch-grid" style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr 1.2fr 1fr auto',gap:10,alignItems:'end'}}>
                  <div>
                    <label htmlFor="prod-skey" style={{fontFamily:'var(--font-body)',fontWeight:700,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-500)',display:'block',marginBottom:5}}>Especie</label>
                    <select id="prod-skey" value={sKey} onChange={e=>setSKey(e.target.value)} style={{width:'100%',padding:'9px 11px',border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)',background:'var(--paper-50)',fontFamily:'var(--font-body)',fontSize:"var(--text-base)"}}>
                      {Object.entries(SPP).map(([k,s])=><option key={k} value={k}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="prod-bags" style={{fontFamily:'var(--font-body)',fontWeight:700,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-500)',display:'block',marginBottom:5}}># Bolsas</label>
                    <CaptureInput id="prod-bags" type="number" min="1" step="1" value={prodBags} onChange={e=>setProdBags(e.target.value)} rules={{required:true,min:1,integer:true}} style={{width:'100%',padding:'9px 11px',border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)',background:'var(--paper-50)',fontFamily:'var(--font-mono)',fontSize:"var(--text-base)"}}/>
                  </div>
                  <div>
                    <label htmlFor="prod-kg" style={{fontFamily:'var(--font-body)',fontWeight:700,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-500)',display:'block',marginBottom:5}}>kg / bolsa</label>
                    <CaptureInput id="prod-kg" type="number" min="0.1" step="0.1" value={prodKg} onChange={e=>setProdKg(e.target.value)} rules={{required:true,min:0.1}} style={{width:'100%',padding:'9px 11px',border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)',background:'var(--paper-50)',fontFamily:'var(--font-mono)',fontSize:"var(--text-base)"}}/>
                  </div>
                  <div>
                    <label htmlFor="prod-h" style={{fontFamily:'var(--font-body)',fontWeight:700,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-500)',display:'block',marginBottom:5}}>Humedad % · Inóculo</label>
                    <div style={{display:'flex',gap:6}}>
                      <CaptureInput id="prod-h" type="number" min="55" max="75" step="1" value={prodH} onChange={e=>{moistureTouched.current.hObj=true;setProdH(e.target.value);}} rules={{required:true,min:55,max:75}} style={{width:'50%',padding:'9px 8px',border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)',background:'var(--paper-50)',fontFamily:'var(--font-mono)',fontSize:"var(--text-base)"}}/>
                      <input type="date" name="fechaInoculo" aria-label="Fecha de inóculo" value={prodDate} onChange={e=>setProdDate(e.target.value)} style={{width:'50%',padding:'9px 6px',border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)',background:'var(--paper-50)',fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)"}}/>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="prod-scale" style={{fontFamily:'var(--font-body)',fontWeight:700,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-500)',display:'block',marginBottom:5}}>Báscula (g)</label>
                    <select id="prod-scale" value={prodScaleG} onChange={e=>setProdScaleG(parseFloat(e.target.value))} style={{width:'100%',padding:'9px 11px',border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)',background:'var(--paper-50)',fontFamily:'var(--font-mono)',fontSize:"var(--text-base)"}}>
                      {[['0.1','0.1 g (100 mg)'],['1','1 g'],['5','5 g'],['10','10 g'],['50','50 g']].map(([v,l])=><option key={v} value={v}>{l}</option>)}
                    </select>
                  </div>
                  <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'flex-end'}}>
                    <div style={{flex:1,minWidth:140}}>
                      <label htmlFor="prod-lote" style={{fontFamily:'var(--font-body)',fontWeight:700,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-500)',display:'block',marginBottom:5}}>N.º lote</label>
                      <input id="prod-lote" name="numeroLote" autoComplete="off" type="text" value={prodLoteNum} onChange={e=>setProdLoteNum(e.target.value)} placeholder="Ej. L-2026-047…" maxLength={24} style={{width:'100%',padding:'9px 11px',border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)',background:'var(--paper-50)',fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",boxSizing:'border-box'}}/>
                    </div>
                    {Object.keys(prodMoist).length>0&&<button onClick={()=>setProdMoist({})} title="Volver a las humedades de la base de datos" style={{padding:'9px 12px',background:'var(--paper-50)',color:'var(--ink-500)',border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)',fontFamily:'var(--font-body)',fontWeight:700,fontSize:"var(--text-sm)",cursor:'pointer',whiteSpace:'nowrap',alignSelf:'flex-end'}}>↺ H₂O</button>}
                    <button onClick={exportPDF} disabled={!balanced} title={balanced?'':balMsg} style={{padding:'9px 14px',background:balanced?'var(--ink-900)':'var(--paper-300)',color:balanced?'var(--paper-50)':'var(--ink-500)',border:'none',borderRadius:'var(--sim-r-sm)',fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-sm)",letterSpacing:'var(--sim-tracking-label)',textTransform:'uppercase',cursor:balanced?'pointer':'not-allowed',whiteSpace:'nowrap',alignSelf:'flex-end'}}>↓ PDF</button>
                    <button onClick={printProdSheet} disabled={!balanced} title={balanced?'':balMsg} style={{padding:'9px 14px',background:balanced?'var(--coral-500)':'var(--paper-300)',color:balanced?'var(--paper-0)':'var(--ink-500)',border:'none',borderRadius:'var(--sim-r-sm)',fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-sm)",letterSpacing:'var(--sim-tracking-label)',textTransform:'uppercase',cursor:balanced?'pointer':'not-allowed',whiteSpace:'nowrap',alignSelf:'flex-end'}}>Imprimir</button>
                    <button onClick={()=>ejecutarLote(prodRows,prodLoteNum,prodDate)} disabled={!balanced||!readyForProduction} title={prodRows&&readyForProduction?"Reservar los insumos de este lote; la bodega se descuenta al registrar la mezcla":(!balanced?balMsg:productionBlockMsg||'Completar # bolsas y kg/bolsa para generar la ficha')} style={{padding:'9px 14px',background:prodRows&&readyForProduction?'var(--moss-700)':'var(--paper-300)',color:prodRows&&readyForProduction?'var(--paper-0)':'var(--ink-500)',border:'none',borderRadius:'var(--sim-r-sm)',fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-sm)",letterSpacing:'var(--sim-tracking-label)',textTransform:'uppercase',cursor:balanced&&readyForProduction?'pointer':'not-allowed',whiteSpace:'nowrap',alignSelf:'flex-end',transition:'background .15s'}}><AppIcon name="bolt" size={13} style={{marginRight:4}} /> Planificar lote</button>
                    {loteSyncErr&&<span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--status-error)',alignSelf:'flex-end',marginBottom:9,display:'inline-flex',alignItems:'center',gap:4}} title={loteSyncErr}><AppIcon name="alert" size={11} color="var(--status-error)" /> sin sincronizar</span>}
                  </div>
                </div>
                </>
              )}
            </div>

            {recipe.length>0&&<section aria-label="Humedad de preparación" style={{margin:'16px 0',padding:16,border:'1px solid var(--border-soft)'}}>
              <p>Una preparación compartida con Formulador. Ingresar humedad medida para este lote; vacío conserva la estimación del catálogo.</p>
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,240px),1fr))',gap:12}}>
                {recipe.map(r=>{const g=effectiveINGS.find(g=>g.id===r.id);return <label key={r.id} htmlFor={`ingredient-moisture-${r.id}`}>
                  {g?.name||r.id} · catálogo: {g?.moisture??'sin dato'}%
                  <CaptureInput id={`ingredient-moisture-${r.id}`} name={`ingredientMoisture-${r.id}`} rules={{min:0,max:92}} placeholder={g?.moisture!=null?String(g.moisture):''} aria-label={`Humedad real de ${g?.name||r.id}, porcentaje`} type="number" min="0" max="92" step="0.1" value={prodMoist[r.id]??''} onChange={e=>setProdMoist(prev=>({...prev,[r.id]:e.target.value}))} style={{display:'block',width:'100%'}}/>
                </label>;})}
              </div>
              {!prepValid&&<p role="alert">{preparationResult.error}</p>}
            </section>}

            {/* LA HOJA IMPRIMIBLE — bloqueada si la receta no cierra en 100% (balance de masa) */}
            {recipe.length>0&&an&&balanced&&prepValid&&(()=>{
              const ptr=tr;
              const pb=preparedBatch;
              const psch=calcSchedule(sKey,prodDate,an?.eb);
              const spn=preparation.spawn.pct;
              if(!pb)return null;
              const resG=preparation.weighing.resolutionG;
              const rows=prodRows;
              const dryR=preparation.totals.dryKg;
              const kgComR=preparation.totals.asReceivedKg;
              const recipeR=rows.filter(x=>x.g).map(x=>({id:x.g.id,p:dryR>0?(x.masaSecaR/dryR*100):0}));
              const anR=analyze(recipeR,sKey,effectiveINGS)||an;
              const aguaInhR=preparation.totals.intrinsicWaterKg;
              const aguaTotR=aguaInhR+preparation.totals.waterToAddKg;
              const aguaR=preparation.totals.waterToAddKg;
              const cnDrift=Math.abs(anR.cn-an.cn);
              const trSteps={
                autoclave:`Esterilizar en autoclave a ${ptr?.temp||'121°C/18.5–19 PSI'} durante ${ptr?.time||'90–120 min'}. Purgar aire al inicio. A 2.600 msnm, 15 PSI no alcanza 121°C real — usar 18.5–19 PSI manométricos o sensor de núcleo.`,
                thermal:`Pasteurizar sosteniendo el núcleo del sustrato a 65–75°C por ${ptr?.time||'6–8 h'} (factor +25% por altitud, agua ~91°C a 2.580 msnm). Medir el centro de la masa con termómetro de pincho, no solo el agua.`,
                cwlp:`Inmersión en cal hidratada (150–200 g/100 L, pH≥12) por ${ptr?.time||'18–24 h'}. No requiere calor.`,
              };
              const steps=[
                `Pesar los ingredientes según la tabla (báscula ${resG} g · total seco ${dryR.toFixed(2)} kg). Verificar cada peso.`,
                `Mezclar en seco hasta color y textura homogéneos.`,
                `Hidratar: añadir ${aguaR.toFixed(2)} L de agua limpia. Humedad objetivo ${prodH}%. Prueba de puño: al apretar caen 1–2 gotas.`,
                trSteps[ptr?.col]||'Aplicar tratamiento térmico/químico recomendado.',
                `Escurrir y enfriar a <25°C (mín. 4–6 h) en superficie limpia tapada.`,
                `Inocular spawn ${spn}% (${pb.spawn.toFixed(2)} kg) con manos/superficies desinfectadas (alcohol 70%). ${ptr?.col==='autoclave'?'Usar flujo laminar o caja SAB.':''}`,
                `Embolsar ${prodBags} bolsas × ${prodKg} kg. Cerrar con filtro. Rotular lote y fecha (${prodDate}).`,
                `Incubar en oscuridad${an.sp?.temp_fruit?` · fructificación ${an.sp.temp_fruit}`:''}. Seguir cronograma de abajo.`,
              ];
              const fechas=psch?psch.evts.filter(e=>['in','c1','pr','f1'].includes(e.key)).map(e=>[e.title,`${e.ds} · día ${e.day}`]):[];
              // Progreso del checklist en pantalla — la hoja sigue siendo un documento imprimible
              // de una sola página (uso en campo/papel), así que esto se agrega como ayuda de
              // navegación no impresa en vez de partirla en pasos/wizard.
              const totalChecks=rows.length+steps.length;
              const doneChecks=rows.reduce((s,_,i)=>s+(checkedSteps['ing_'+i]?1:0),0)+steps.reduce((s,_,i)=>s+(checkedSteps['step_'+i]?1:0),0);
              const psSections=[
                {id:'ps-sec-1',l:'1 · Pesado'},
                ...(ptr?[{id:'ps-sec-2',l:'2 · Tratamiento'}]:[]),
                {id:'ps-sec-3',l:'3 · Procedimiento'},
                ...(fechas.length>0?[{id:'ps-sec-4',l:'4 · Fechas'}]:[]),
              ];
              return(
              <div>
                <div className="no-print" style={{display:'flex',alignItems:'center',gap:14,flexWrap:'wrap',padding:'8px 12px',background:'var(--paper-100)',border:'1px solid var(--border-soft)',borderBottom:'none',position:'sticky',top:0,zIndex:'var(--z-sticky-sub)'}}>
                  <div style={{display:'flex',gap:6,flexWrap:'wrap',flex:1}}>
                    {psSections.map(s=>(
                      <button key={s.id} onClick={()=>{const target=document.getElementById(s.id);if(target?.tagName==='DETAILS')target.open=true;target?.scrollIntoView({behavior:'smooth',block:'start'});}} style={{fontFamily:'var(--font-body)',fontSize:11,fontWeight:700,letterSpacing:'.06em',textTransform:'uppercase',padding:'6px 10px',background:'var(--paper-50)',color:'var(--ink-700)',border:'1px solid var(--border-soft)',borderRadius:'var(--r-xs)',cursor:'pointer',whiteSpace:'nowrap'}}>{s.l}</button>
                    ))}
                  </div>
                  <div style={{display:'flex',alignItems:'center',gap:8,flexShrink:0}}>
                    <div style={{width:70,height:6,background:'var(--paper-300)',borderRadius:3,overflow:'hidden'}}>
                      <div style={{width:`${totalChecks>0?Math.round(doneChecks/totalChecks*100):0}%`,height:'100%',background:doneChecks===totalChecks&&totalChecks>0?'var(--moss-600,var(--accent-olive))':'var(--coral-500)',transition:'width .2s'}}></div>
                    </div>
                    <span style={{fontFamily:'var(--font-mono)',fontSize:11,fontWeight:700,color:'var(--ink-700)',whiteSpace:'nowrap'}}>{doneChecks}/{totalChecks} pasos</span>
                  </div>
                </div>
              <div className="panel prod-sheet" data-preparation-revision={preparation.revision} style={{padding:'26px 28px'}}>
                {/* Encabezado */}
                <div className="ps-head" style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',borderBottom:'2px solid var(--ink-900)',paddingBottom:12,marginBottom:16}}>
                  <div>
                    <div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:'var(--ink-500)'}}>Setas de la Peña · Tenjo 2.600 msnm</div>
                    <div style={{fontFamily:'var(--font-serif)',fontSize:28,fontWeight:700,color:'var(--ink-900)',lineHeight:1.1,marginTop:2}}>Hoja de Producción</div>
                    <div style={{fontFamily:'var(--font-serif)',fontSize:"var(--sim-text-lg)",color:'var(--ink-900)',marginTop:2}}>{an.sp?.name} · <i style={{fontFamily:'var(--font-serif)'}}>{an.sp?.scientific}</i></div>
                  </div>
                  <div className="ps-head-right" style={{textAlign:'right',fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'var(--ink-500)'}}>
                    <div>Fecha lote: <b style={{color:'var(--ink-900)'}}>{prodDate}</b></div>
                    <div>{prodBags} bolsas × {prodKg} kg = {pb.wet.toFixed(1)} kg húmedo objetivo</div>
                    <div data-preparation-revision={preparation.revision}>Preparación v1 · {preparation.revision}</div>
                    <div>Receta en base seca · pesos de insumos tal como se reciben · báscula {resG} g · Bodega redondea a 1 g.</div>
                    <div>Spawn: {preparation.spawn.pct}% del sustrato húmedo objetivo, adicional al sustrato.</div>
                    <div>Mezcla calculada tras redondeo: {preparation.totals.preparedWetKg.toFixed(4)} kg · agua a añadir {aguaR.toFixed(4)} L. Cantidades planificadas, no mediciones de ejecución.</div>
                    <div>{(()=>{const bt=BAG_TYPES.find(b=>b.id===prodBagType);return bt?<span>{bt.icon} {bt.name.split('·')[0].trim()} · {bt.dim}</span>:null;})()}</div>
                    <div style={{fontWeight:700,color:'var(--ink-900)'}}>{'N.\u00ba '+(prodLoteNum||'___________')}</div>
                  </div>
                </div>
                {/* KPIs */}
                <div className="ps-kpi" style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:1,background:'var(--border-soft)',border:'1px solid var(--border-soft)',borderRadius:'var(--r-xs)',overflow:'hidden',marginBottom:14}}>
                  {[
                    ['C:N',an.cn.toFixed(1)+':1','relaci\u00f3n'],
                    ['Nitr\u00f3geno',an.avgN.toFixed(2)+'%','total'],
                    ['Ef. biol\u00f3gica',ebBandFor(an,ebForecast).low+'\u2013'+ebBandFor(an,ebForecast).high+'%','estimada'],
                    ['Score',(opt?.score!=null?opt.score:'0')+'/100','perito'],
                    ['Costo/kg','$'+Math.round(an.cost).toLocaleString('es-CO'),'estimado'],
                  ].map(([l,v,s])=>(
                    <div key={l} style={{background:'var(--paper-50)',padding:'10px 6px',textAlign:'center'}}>
                      <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-2xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-700)',marginBottom:3}}>{l}</div>
                      <div style={{fontFamily:'var(--font-num)',fontSize:20,color:'var(--ink-900)',lineHeight:1,marginBottom:2}}>{v}</div>
                      <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-2xs)",color:'var(--ink-400)'}}>{s}</div>
                    </div>
                  ))}
                </div>

                {/* Costeo Unitario y Margen Real */}
                <div className="economic-summary-card" style={{marginBottom: 20}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',flexWrap:'wrap',gap:8}}>
                    <div>
                      <div style={{fontFamily:'var(--font-mono)',fontSize:11,fontWeight:700,letterSpacing:'.08em',textTransform:'uppercase',color:'var(--ink-2)'}}>
                        <AppIcon name="scale" size={14} style={{marginRight:6}} /> Análisis Económico & Rentabilidad por Bolsa
                      </div>
                      <div style={{fontFamily:'var(--font-sans)',fontSize:12,color:'var(--ink-1)',marginTop:2}}>
                        Costeo unitario real en Tenjo para bolsa de {prodKg} kg húmedo al {prodH}% H₂O
                      </div>
                    </div>
                    <div style={{display:'flex',alignItems:'center',gap:6}}>
                      <span style={{fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-2)'}}>Precio venta fresco:</span>
                      <span style={{fontFamily:'var(--font-mono)',fontSize:11,fontWeight:700,color:'var(--ink-0)'}}>${Math.round(pb.freshPriceKg).toLocaleString('es-CO')} COP/kg</span>
                    </div>
                  </div>

                  <div className="economics-metric-grid">
                    <div className="econ-metric-box">
                      <span className="econ-metric-label">Costo por Bolsa</span>
                      <span className="econ-metric-value">${Math.round(pb.costPerBag).toLocaleString('es-CO')}</span>
                      <span className="econ-metric-sub">Sustrato + Spawn + Autoclave + Bolsa</span>
                    </div>
                    <div className="econ-metric-box">
                      <span className="econ-metric-label">Cosecha Estimada</span>
                      <span className="econ-metric-value">{pb.projectedFreshKgPerBag.toFixed(2)} kg</span>
                      <span className="econ-metric-sub">Hongo fresco (EB {Math.round(pb.ebRate*100)}%)</span>
                    </div>
                    <div className="econ-metric-box">
                      <span className="econ-metric-label">Costo / kg Fresco</span>
                      <span className="econ-metric-value">${Math.round(pb.productionCostPerKgFresh).toLocaleString('es-CO')}</span>
                      <span className="econ-metric-sub">Costo unitario de cosecha</span>
                    </div>
                    <div className="econ-metric-box" style={{background:'var(--accent-olive-dim)',borderColor:'var(--accent-olive)'}}>
                      <span className="econ-metric-label" style={{color:'var(--accent-olive)'}}>Margen Bruto / Bolsa</span>
                      <span className="econ-metric-value" style={{color:'var(--accent-olive)'}}>+${Math.round(pb.projectedGrossMarginPerBag).toLocaleString('es-CO')}</span>
                      <span className="econ-metric-sub" style={{fontWeight:700,color:'var(--accent-olive)'}}>{pb.projectedMarginPct.toFixed(1)}% margen</span>
                    </div>
                  </div>

                  <div className="econ-pills-row">
                    <span className="econ-pill"><span className="econ-dot" style={{background:'var(--accent-blue-grey)'}}></span>Sustrato: ${Math.round(pb.costBreakdownPerBag.sustrato).toLocaleString('es-CO')}/bolsa</span>
                    <span className="econ-pill"><span className="econ-dot" style={{background:'var(--accent-olive)'}}></span>Micelio: ${Math.round(pb.costBreakdownPerBag.spawn).toLocaleString('es-CO')}/bolsa</span>
                    <span className="econ-pill"><span className="econ-dot" style={{background:'var(--accent-terracotta)'}}></span>Tratamiento Térmico: ${Math.round(pb.costBreakdownPerBag.energia).toLocaleString('es-CO')}/bolsa</span>
                    <span className="econ-pill"><span className="econ-dot" style={{background:'var(--accent-mushroom)'}}></span>Bolsa PP: ${Math.round(pb.costBreakdownPerBag.consumibles).toLocaleString('es-CO')}/bolsa</span>
                  </div>
                </div>

                {/* Tabla de pesado — kg comerciales reales (báscula) por balance de masas */}
                <div id="ps-sec-1" style={{display:'flex',alignItems:'baseline',gap:10,marginBottom:8,scrollMarginTop:52}}>
                  <span style={{fontFamily:'var(--font-num)',fontSize:22,color:'var(--coral-500)',lineHeight:1,flexShrink:0}}>1</span>
                  <div>
                    <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-900)'}}>Pesado de ingredientes</div>
                    <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-500)',marginTop:1}}>báscula · res. {resG} g</div>
                  </div>
                </div>
                <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-500)',marginBottom:8}}>Masa seca tras redondeo: <b style={{color:'var(--ink-900)'}}>{dryR.toFixed(2)} kg</b> · objetivo seco: {preparation.target.dryKg.toFixed(3)} kg. Gramos redondeados a la báscula ({resG} g). La humedad del insumo del día se edita en los controles de preparación. Vacío: usa referencia del catálogo para el cálculo, no registra una medición.</div>
                <div className="ps-tbl-wrap">
                <table className="prod-tbl" style={{marginBottom:8}}>
                  <thead><tr><th>Ingrediente</th><th style={{textAlign:'right'}}>%</th><th style={{textAlign:'center',width:62}}>H₂O%</th><th style={{textAlign:'right'}}>Gramos</th><th style={{textAlign:'right'}}>Kg</th><th style={{textAlign:'right'}}>Seco kg</th><th style={{textAlign:'center',width:46}}>Hecho</th></tr></thead>
                  <tbody>
                    {/* La procedencia sale de preparation.items[i].moisture.source,
                        que es el campo canónico, y no de releer el control de
                        entrada: dos formas de deducir el mismo hecho acaban
                        discrepando y aquí se imprime para pesar en la mesa. */}
                    {rows.map((x,i)=>{const id=x.r.id;
                      const provApi=typeof window!=='undefined'?window.SetasProvenance:null;
                      const src=preparation.items[i]&&preparation.items[i].moisture&&preparation.items[i].moisture.source;
                      const dProv=provApi?provApi.describe({vocabulary:'moisture',value:src}):null;
                      const ov=dProv?dProv.kind===provApi.KINDS.measured:(prodMoist[id]!=null&&prodMoist[id]!=='');return(
                      <tr key={i}>
                        <td>{x.g?x.g.name:id}{ov?<span style={{color:'var(--coral-500)',fontSize:"var(--text-xs)"}}> · medido</span>:null}</td>
                        <td className="num">{parseFloat(x.r.p).toFixed(1)}</td>
                        <td style={{textAlign:'center'}}>
                          {preparation.items[i].moisture.pct}% · {ov?'medido':'estimación catálogo'}
                        </td>
                        <td className="num">{x.grR.toLocaleString('es-CO',{maximumFractionDigits:3})}</td>
                        <td className="num">{x.grR>=500?(x.grR/1000).toFixed(2):'—'}</td>
                        <td className="num" style={{color:'var(--ink-500)'}}>{x.masaSecaR.toFixed(2)}</td>
                        <td style={{textAlign:'center'}}><input name={`ingredientDone-${id}`} type="checkbox" aria-label={`${x.g?x.g.name:id} pesado`} checked={!!checkedSteps['ing_'+i]} onChange={e=>setCheckedSteps(prev=>({...prev,['ing_'+i]:e.target.checked}))} style={{accentColor:'var(--coral-500)',width:14,height:14,cursor:'pointer'}}/></td>
                      </tr>
                    );})}
                    <tr className="tot"><td>Total a pesar (húmedo comercial)</td><td className="num">100</td><td></td><td className="num">{Math.round(kgComR*1000).toLocaleString()}</td><td className="num">{kgComR.toFixed(2)}</td><td className="num">{dryR.toFixed(2)}</td><td></td></tr>
                  </tbody>
                </table>
                </div>
                {/* C:N efectivo tras redondeo / humedad real */}
                <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:cnDrift>0.5?'var(--coral-600)':'var(--ink-500)',marginBottom:16,padding:'5px 9px',background:cnDrift>0.5?'var(--coral-tint)':'var(--paper-50)',border:`1px solid ${cnDrift>0.5?'var(--coral-300)':'var(--paper-300)'}`}}>
                  C:N teórico {an.cn.toFixed(1)} → <b style={{color:'var(--ink-900)'}}>efectivo {anR.cn.toFixed(1)}</b> · N {anR.avgN.toFixed(2)}% · EB ~{anR.eb.toFixed(0)}%{cnDrift>0.5?' · el redondeo desvía el C:N: considera un lote más grande':' · desvío despreciable a esta resolución'}
                </div>
                {/* Agua / spawn / húmedo */}
                <div className="ps-3col" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10,marginBottom:18}}>
                  {[
                    ['Agua neta a inyectar',`${aguaR.toFixed(2)} L`,`req. ${aguaTotR.toFixed(1)} L − ${aguaInhR.toFixed(1)} L ya en insumos`],
                    [`Spawn (${spn}%)`,`${pb.spawn.toFixed(2)} kg`,`micelio en grano · ${spn}% del húmedo objetivo`],
                    ['Sustrato húmedo objetivo',`${pb.wet.toFixed(1)} kg`,`${prodBags} bolsas × ${prodKg} kg · ${prodH}% H₂O`],
                  ].map(([l,v,s])=>(
                    <div key={l} style={{border:'1px solid var(--paper-300)',padding:'10px 12px',background:'var(--paper-50)'}}>
                      <div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",letterSpacing:'var(--sim-tracking-label)',textTransform:'uppercase',color:'var(--ink-700)',marginBottom:3,fontWeight:700}}>{l}</div>
                      <div style={{fontFamily:'var(--font-num)',fontSize:20,fontWeight:600,color:'var(--ink-900)'}}>{v}</div>
                      <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-600)',marginTop:1,fontWeight:500}}>{s}</div>
                    </div>
                  ))}
                </div>
                {/* Tratamiento */}
                {ptr&&(
                  <div id="ps-sec-2" style={{border:'1px solid var(--paper-300)',padding:'10px 14px',marginBottom:18,background:'var(--paper-50)',scrollMarginTop:52}}>
                    <div style={{display:'flex',alignItems:'baseline',gap:10,marginBottom:6}}>
                      <span style={{fontFamily:'var(--font-num)',fontSize:20,color:'var(--coral-500)',lineHeight:1,flexShrink:0}}>2</span>
                      <span style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-900)'}}>Tratamiento — {ptr.name}</span>
                    </div>
                    <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'var(--ink-900)'}}>{ptr.temp} · {ptr.time} · Spawn {ptr.spawn}%</div>
                    {ptr.reasons?.length>0&&<div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-500)',marginTop:4}}>{ptr.reasons.join(' · ')}</div>}
                  </div>
                )}
                {/* Pasos */}
                <div id="ps-sec-3" style={{display:'flex',alignItems:'baseline',gap:10,marginBottom:8,scrollMarginTop:52}}>
                  <span style={{fontFamily:'var(--font-num)',fontSize:22,color:'var(--coral-500)',lineHeight:1,flexShrink:0}}>3</span>
                  <span style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-900)'}}>Procedimiento</span>
                </div>
                <div style={{marginBottom:18}}>
                  {steps.map((t,i)=>(
                    <div key={i} className="prod-step" style={{opacity:checkedSteps['step_'+i]?0.4:1,transition:'opacity .2s'}}>
                      <input name={`procedureStep-${i}`} type="checkbox" aria-label={`Paso ${i+1} completado: ${t}`} checked={!!checkedSteps['step_'+i]} onChange={e=>setCheckedSteps(prev=>({...prev,['step_'+i]:e.target.checked}))} style={{accentColor:'var(--coral-500)',width:14,height:14,cursor:'pointer',flexShrink:0,marginTop:3}}/>
                      <div className="prod-step-n">{i+1}</div>
                      <div className="prod-step-t" style={{textDecoration:checkedSteps['step_'+i]?'line-through':'none'}}>{t}</div>
                    </div>
                  ))}
                </div>
                {/* Fechas */}
                {fechas.length>0&&(
                  <div id="ps-sec-4" style={{scrollMarginTop:52}}>
                    <div style={{display:'flex',alignItems:'baseline',gap:10,marginBottom:8}}>
                      <span style={{fontFamily:'var(--font-num)',fontSize:22,color:'var(--coral-500)',lineHeight:1,flexShrink:0}}>4</span>
                      <div>
                        <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-900)'}}>Fechas clave</div>
                        <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-500)',marginTop:1}}>estimadas · EB {an.eb.toFixed(0)}%</div>
                      </div>
                    </div>
                    <div className="ps-fechas-wrap"><div className="ps-fechas" style={{display:'grid',gridTemplateColumns:`repeat(${fechas.length},1fr)`,gap:1,background:'var(--paper-300)',border:'1px solid var(--paper-300)'}}>
                      {fechas.map(([l,v])=>(
                        <div key={l} style={{background:'var(--paper-0)',padding:'8px 6px',textAlign:'center'}}>
                          <div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-2xs)",letterSpacing:'var(--sim-tracking-label)',textTransform:'uppercase',color:'var(--ink-500)',marginBottom:2}}>{l}</div>
                          <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'var(--ink-900)'}}>{v}</div>
                        </div>
                      ))}
                    </div></div>
                  </div>
                )}
                <div style={{marginTop:20,paddingTop:14,borderTop:'2px solid var(--ink-900)'}}>
                  <div className="ps-sig" style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:20,marginBottom:18}}>
                    {[['Operario'],['Hora inicio'],['Verificado por']].map(([l])=>(
                      <div key={l}>
                        <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-700)',marginBottom:6}}>{l}</div>
                        <div style={{borderBottom:'1px solid var(--ink-600)',height:26}}></div>
                      </div>
                    ))}
                  </div>
                  <div>
                    <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-700)',marginBottom:6}}>Observaciones del lote</div>
                    <div style={{borderBottom:'1px solid var(--paper-400)',height:22,marginBottom:10}}></div>
                    <div style={{borderBottom:'1px solid var(--paper-400)',height:22}}></div>
                  </div>
                  <div style={{marginTop:14,fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-400)',textAlign:'right',letterSpacing:'var(--sim-tracking-label)'}}>Setas de la Pe\u00f1a · Tenjo 2.600 msnm · simulador v9.1</div>
                </div>
              </div>
              </div>
              );
            })()}
          </div>
        )}

        {tab==='inventario'&&<>{invLotes.length===0&&<section className="prototype-panel"><h3>Bodega sin existencias registradas</h3><p>El catálogo contiene referencias, no stock físico. Registrar las cantidades disponibles antes de preparar un ensayo.</p><button type="button" className="inv-btn inv-btn-pri" onClick={()=>setInvTab('compra')}>Registrar primera compra</button></section>}{BodegaSection()}</>}

        {tab==='clima'&&climateDashboardView}

        {tab==='metricas'&&<OperationalMetrics data={metricsData} loaded={bitLotesLoaded} error={metricsLoadError} role={fieldOperatorRole} onReview={saveMetricsReview} onBitacora={()=>goTab('bitacora')}/>}
        {tab==='bitacora'&&BitacoraSection()}

        {tab==='bioCheck'&&<BioCheck/>}

        {tab==='labExtraction'&&<LabExtraction/>}

        {confirmDlg&&<ConfirmModal dlg={confirmDlg} onClose={()=>setConfirmDlg(null)}/>}
        {moveDlg&&<MoveRoomModal dlg={moveDlg} onClose={()=>setMoveDlg(null)}/>}
        {newVersionFor&&<NewRecipeVersionModal recipe={newVersionFor} warning={replaceWarning(newVersionFor.recipe,{sKey:newVersionFor.sKey})} onClose={()=>setNewVersionFor(null)} onConfirm={confirmNewRecipeVersion}/>}
        {promptDlg&&<PromptModal dlg={promptDlg} onClose={()=>setPromptDlg(null)}/>}
        {desktopInoc&&(()=>{const d=desktopInoc,lote=bitLotes.find(l=>l.id===d.loteId),label=id=>bitBolsas.find(b=>b.id===id)?.codigo||id;const close=()=>setDesktopInoc(null);return <AccessibleModal onClose={close} title="Confirmar inoculación" maxWidth={480}>
          <h3 style={{marginTop:0}}>Confirmar inoculación · {lote?.codigo||d.loteId}</h3>
          <label style={{display:'block',margin:'8px 0'}}>Fecha de inoculación<input className="inv-input" type="date" value={d.fecha} onChange={e=>setDesktopInoc({...d,fecha:e.target.value,error:''})}/></label>
          {d.pendingIds.length>0&&<fieldset><legend>Bolsas pendientes</legend>{d.pendingIds.map(id=><label key={id} style={{display:'block',padding:4}}><input type="checkbox" checked={d.selected.includes(id)} onChange={()=>setDesktopInoc({...d,error:'',selected:d.selected.includes(id)?d.selected.filter(x=>x!==id):[...d.selected,id]})}/> {label(id)}</label>)}</fieldset>}
          <p data-testid="desktop-inoc-count">Confirmas {d.selected.length} bolsas inoculadas el {d.fecha}</p>
          <label style={{display:'block',margin:'8px 0'}}>Lote de semilla usado<input className="inv-input" value={d.spawnLotId} placeholder="Ej. SPW-260101-01" onChange={e=>setDesktopInoc({...d,spawnLotId:e.target.value,error:''})}/></label>
          {d.error&&<p role="alert">{d.error}</p>}
          <div style={{display:'flex',gap:8,justifyContent:'flex-end'}}><button type="button" className="inv-btn" onClick={close}>Cancelar</button><button type="button" className="inv-btn inv-btn-pri" onClick={submitDesktopInoc}>Registrar inoculación</button></div>
        </AccessibleModal>;})()}
        {registrarBolsasDlg&&(()=>{const d=registrarBolsasDlg,lote=bitLotes.find(l=>l.id===d.loteId);const close=()=>setRegistrarBolsasDlg(null);const n=Number(d.cantidad);const ok=Number.isInteger(n)&&n>0;return <AccessibleModal onClose={close} title="Registrar bolsas" maxWidth={440}>
          <h3 style={{marginTop:0}}>Registrar bolsas · {lote?.codigo||d.loteId}</h3>
          {d.motivo&&<p>{d.motivo}</p>}
          <p>El lote tiene {d.existentes} bolsas registradas.</p>
          <label style={{display:'block',margin:'8px 0'}}>Bolsas a registrar<input className="inv-input" type="number" min="1" step="1" inputMode="numeric" value={d.cantidad} onChange={e=>setRegistrarBolsasDlg({...d,cantidad:e.target.value,error:''})}/></label>
          <label style={{display:'block',margin:'8px 0'}}>Peso húmedo por bolsa (kg)<input className="inv-input" type="number" min="0" step="0.01" inputMode="decimal" value={d.peso} onChange={e=>setRegistrarBolsasDlg({...d,peso:e.target.value,error:''})}/></label>
          <p data-testid="registrar-bolsas-resumen">{ok?`Se crearán ${n} bolsas, de ${lote?.codigo}-B${String(d.existentes+1).padStart(2,'0')} a ${lote?.codigo}-B${String(d.existentes+n).padStart(2,'0')}.`:'Indica cuántas bolsas registrar.'}</p>
          {d.error&&<p role="alert">{d.error}</p>}
          <div style={{display:'flex',gap:8,justifyContent:'flex-end'}}><button type="button" className="inv-btn" onClick={close}>Cancelar</button><button type="button" className="inv-btn inv-btn-pri" onClick={submitRegistrarBolsas}>Registrar bolsas</button></div>
        </AccessibleModal>;})()}
        {versionDlg&&<NewRecipeVersionModal recipe={versionDlg.recipe} onClose={()=>setVersionDlg(null)} onConfirm={()=>confirmNewRecipeVersion(versionDlg.recipe)}/>}
        {noticeDlg&&<NoticeModal dlg={noticeDlg} onClose={()=>setNoticeDlg(null)}/>}

        {/* MODAL EJECUTAR LOTE */}
        {loteBatchConfirm&&(
          <AccessibleModal onClose={()=>setLoteBatchConfirm(null)} label="Planificar lote" dialogStyle={{width:'min(520px, calc(100vw - 24px))',maxHeight:'calc(100dvh - 32px)',overflowY:'auto'}}>
              <div className="inv-modal-title"><AppIcon name="bolt" size={14} style={{marginRight:6}} /> Planificar lote — reservar insumos</div>
              <p>{loteBatchConfirm.plan.preparation.revision} · agua {loteBatchConfirm.plan.preparation.totals.waterToAddKg.toFixed(4)} L · pesaje {loteBatchConfirm.plan.preparation.weighing.resolutionG} g · Bodega a 1 g.</p>
              <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'var(--ink-700)',marginBottom:14}}>Lote <b style={{color:'var(--ink-900)'}}>{loteBatchConfirm.loteNum||'—'}</b> · {loteBatchConfirm.fecha} — se RESERVARÁN los insumos y bolsas. La bodega no se descuenta todavía: eso pasa al registrar «Preparar mezcla», que es cuando el sustrato se pesa (FIFO, del lote más antiguo al más nuevo).</div>
              {(()=>{const h=procedenciaHumedades(loteBatchConfirm.plan.preparation);
                return h?<div data-testid="confirm-humedad-procedencia" className={'os-provenance-notice'+(h.estimados.length?' os-provenance-notice--estimated':'')} style={{marginBottom:14}}>{h.texto}</div>:null;})()}
              <div className="inv-modal-table-wrap">
                <table style={{width:'100%',minWidth:340,borderCollapse:'collapse',fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",marginBottom:0}}>
                  <thead><tr>{['Ingrediente','Requerido','Stock',''].map(h=>(<th key={h} style={{textAlign:h==='Requerido'||h==='Stock'?'right':'left',fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-800)',borderBottom:'1.5px solid var(--ink-900)',padding:'6px 8px',whiteSpace:'nowrap'}}>{h}</th>))}</tr></thead>
                  <tbody>
                    {loteBatchConfirm.preview.map(row=>(
                      <tr key={row.id} style={{background:row.ok?'transparent':'color-mix(in oklab,var(--coral-200) 30%,var(--paper-50))'}}>
                        <td style={{padding:'6px 8px',borderBottom:'1px solid var(--paper-300)',color:'var(--ink-900)'}}>{row.name}</td>
                        <td style={{padding:'6px 8px',borderBottom:'1px solid var(--paper-300)',textAlign:'right',fontVariantNumeric:'tabular-nums',whiteSpace:'nowrap'}}>{(row.unit==='uds'?row.krKg:row.krKg.toFixed(3))} {row.unit||'kg'}</td>
                        <td style={{padding:'6px 8px',borderBottom:'1px solid var(--paper-300)',textAlign:'right',color:row.ok?'var(--moss-700)':'var(--coral-700)',fontVariantNumeric:'tabular-nums',whiteSpace:'nowrap'}}>{(row.unit==='uds'?row.stockActual:row.stockActual.toFixed(3))} {row.unit||'kg'}</td>
                        <td style={{padding:'6px 8px',borderBottom:'1px solid var(--paper-300)',textAlign:'center',fontSize:"var(--text-base)"}}>{row.ok ? <AppIcon name="check" size={12} color="var(--status-ok)" /> : <AppIcon name="alert" size={12} color="var(--status-warn-marker)" />}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {loteBatchConfirm.preview.some(r=>!r.ok)&&<div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'var(--coral-700)',background:'color-mix(in oklab,var(--coral-100) 60%,var(--paper-50))',border:'1px solid var(--coral-200)',borderRadius:4,padding:'8px 12px',marginBottom:12,display:'flex',alignItems:'center',gap:6}}><AppIcon name="alert" size={13} color="var(--coral-700)" /> Uno o más ingredientes no tienen stock suficiente — se reservará lo disponible y el faltante quedará a 0.</div>}
              <div className="inv-modal-actions">
                <button onClick={()=>setLoteBatchConfirm(null)} disabled={ejecutandoLote} className="inv-btn inv-btn-sec">Cancelar</button>
                <button onClick={confirmarEjecucion} disabled={ejecutandoLote} className="inv-btn inv-btn-pri">{ejecutandoLote?'Reservando…':'Confirmar y reservar'}</button>
              </div>
          </AccessibleModal>
        )}
        {/* MODAL NUEVA PRUEBA EXPERIMENTAL */}
        {showBitNuevo&&(
          <AccessibleModal onClose={()=>setShowBitNuevo(false)} label="Nueva prueba experimental" dialogStyle={{width:'min(560px, calc(100vw - 24px))',maxHeight:'calc(100dvh - 32px)',overflowY:'auto'}}>
              <style>{`[aria-label="Nueva prueba experimental"] input,[aria-label="Nueva prueba experimental"] select,[aria-label="Nueva prueba experimental"] button,[aria-label="Registrar cosecha"] input,[aria-label="Registrar cosecha"] select,[aria-label="Registrar cosecha"] button{min-height:44px;font-size:16px} @media(max-width:560px){[aria-label="Nueva prueba experimental"] .inv-row,[aria-label="Registrar cosecha"] .inv-row{grid-template-columns:1fr!important}}`}</style><div className="inv-modal-title">Nueva prueba experimental</div><div style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',fontWeight:700,color:'var(--ochre-700)',marginBottom:6}}>Lote de ensayo · sin reserva de Bodega</div>{captureSaveError&&<p role="alert">{captureSaveError}</p>}<p>Registra solo datos confirmados. Los campos opcionales vacíos quedan sin medición. Borrador conservado en esta pestaña.</p><p>Plan de preparación: {prodBags} bolsas × {prodKg} kg · {prodH}% humedad. No confirma medidas.</p>
              <div className="inv-row inv-row-2" style={{marginBottom:12}}>
                <div><label className="inv-label" htmlFor="bit-codigo">Código de lote</label><input id="bit-codigo" aria-invalid={!!captureErrors["bit-codigo"]} aria-describedby={captureErrors["bit-codigo"]?"bit-codigo-error":undefined} onBlur={()=>validateCaptureField("bit-codigo")} name="codigoLote" autoComplete="off" className="inv-input" value={bitNuevoForm.codigo||''} onChange={e=>setBitNuevoForm(p=>({...p,codigo:e.target.value}))}/>{captureErrorNode("bit-codigo")}</div>
                <div><label className="inv-label" htmlFor="bit-especie">Especie</label><input id="bit-especie" aria-invalid={!!captureErrors["bit-especie"]} aria-describedby={captureErrors["bit-especie"]?"bit-especie-error":undefined} onBlur={()=>validateCaptureField("bit-especie")} name="especie" autoComplete="off" className="inv-input" value={bitNuevoForm.especie||''} onChange={e=>setBitNuevoForm(p=>({...p,especie:e.target.value}))}/>{captureErrorNode("bit-especie")}</div>
              </div>
              {/* `strainId` es identidad; `cepa` sigue siendo la nota libre del
                  proveedor. Separados a propósito: dos operarios escriben el
                  mismo proveedor de tres formas, así que la prosa no puede
                  ascender a identidad. Sin identidad no se puede separar
                  genética de ambiente, que es lo que bloquea la clase térmica de
                  cepa (ADR-0008). No se modela una clase aquí: las clases
                  comerciales de ostreatus se solapan. */}
              <div className="inv-row inv-row-2" style={{marginBottom:12}}>
                <div><label className="inv-label" htmlFor="bit-strain-id">ID de cepa</label><input id="bit-strain-id" name="strainId" autoComplete="off" className="inv-input" placeholder="Ej. STR-OST-001…" value={bitNuevoForm.strainId||''} onChange={e=>setBitNuevoForm(p=>({...p,strainId:e.target.value}))}/><span style={{display:'block',fontFamily:'var(--font-body)',fontSize:'var(--text-xs)',color:'var(--ink-500)',paddingTop:3}}>Mismo ID para lotes de la misma cepa. Sin él, el lote no entra en comparaciones por cepa.</span></div>
                <div><label className="inv-label" htmlFor="bit-spawn-lot-id">Lote de semilla</label><input id="bit-spawn-lot-id" name="spawnLotId" autoComplete="off" className="inv-input" placeholder="Ej. SPW-260101-01…" value={bitNuevoForm.spawnLotId||''} onChange={e=>setBitNuevoForm(p=>({...p,spawnLotId:e.target.value}))}/></div>
              </div>
              <div className="inv-row inv-row-2" style={{marginBottom:12}}>
                <div><label className="inv-label" htmlFor="bit-cepa">Cepa / proveedor (nota)</label><input id="bit-cepa" aria-invalid={!!captureErrors["bit-cepa"]} aria-describedby={captureErrors["bit-cepa"]?"bit-cepa-error":undefined} onBlur={()=>validateCaptureField("bit-cepa")} name="cepaProveedor" autoComplete="off" className="inv-input" placeholder="Ej. Spawn proveedor X…" value={bitNuevoForm.cepa||''} onChange={e=>setBitNuevoForm(p=>({...p,cepa:e.target.value}))}/>{captureErrorNode("bit-cepa")}</div>
                <div><label className="inv-label" htmlFor="bit-operador">Operador</label><input id="bit-operador" aria-invalid={!!captureErrors["bit-operador"]} aria-describedby={captureErrors["bit-operador"]?"bit-operador-error":undefined} onBlur={()=>validateCaptureField("bit-operador")} name="operador" autoComplete="off" className="inv-input" value={bitNuevoForm.operador||''} onChange={e=>setBitNuevoForm(p=>({...p,operador:e.target.value}))}/>{captureErrorNode("bit-operador")}</div>
              </div>
              <div className="inv-row inv-row-2" style={{marginBottom:12}}>
                <div><label className="inv-label" htmlFor="bit-fecha-mezcla">Fecha mezcla</label><input id="bit-fecha-mezcla" aria-invalid={!!captureErrors["bit-fecha-mezcla"]} aria-describedby={captureErrors["bit-fecha-mezcla"]?"bit-fecha-mezcla-error":undefined} onBlur={()=>validateCaptureField("bit-fecha-mezcla")} name="fechaMezcla" type="date" className="inv-input" value={bitNuevoForm.fechaMezcla||''} onChange={e=>setBitNuevoForm(p=>({...p,fechaMezcla:e.target.value}))}/>{captureErrorNode("bit-fecha-mezcla")}</div>
                <div><label className="inv-label" htmlFor="bit-fecha-inoculacion">Fecha inoculación</label><input id="bit-fecha-inoculacion" aria-invalid={!!captureErrors["bit-fecha-inoculacion"]} aria-describedby={captureErrors["bit-fecha-inoculacion"]?"bit-fecha-inoculacion-error":undefined} onBlur={()=>validateCaptureField("bit-fecha-inoculacion")} name="fechaInoculacion" type="date" className="inv-input" value={bitNuevoForm.fechaInoculacion||''} onChange={e=>{const v=e.target.value;setBitNuevoForm(p=>({...p,fechaInoculacion:v,codigo:p.codigo===sugerirCodigoLote(sKey,p.fechaInoculacion)?sugerirCodigoLote(sKey,v):p.codigo}));}}/>{captureErrorNode("bit-fecha-inoculacion")}</div>
              </div>
              <div className="inv-row inv-row-4" style={{marginBottom:12}}>
                <div><label className="inv-label" htmlFor="bit-bags"># Bolsas</label><input id="bit-bags" aria-invalid={!!captureErrors["bit-bags"]} aria-describedby={captureErrors["bit-bags"]?"bit-bags-error":undefined} onBlur={()=>validateCaptureField("bit-bags")} name="bagCount" type="number" className="inv-input" min={1} value={bitNuevoForm.numBolsas??''} onChange={e=>setBitNuevoForm(p=>({...p,numBolsas:e.target.value}))}/>{captureErrorNode("bit-bags")}</div>
                <div><label className="inv-label" htmlFor="bit-wet-kg">kg húmedo/bolsa medidos · opcional</label><input id="bit-wet-kg" aria-invalid={!!captureErrors["bit-wet-kg"]} aria-describedby={captureErrors["bit-wet-kg"]?"bit-wet-kg-error":undefined} onBlur={()=>validateCaptureField("bit-wet-kg")} name="wetKgPerBag" type="number" className="inv-input" min={0} step={0.1} value={bitNuevoForm.pesoHumedo??''} onChange={e=>setBitNuevoForm(p=>({...p,pesoHumedo:e.target.value}))}/>{captureErrorNode("bit-wet-kg")}</div>
                <div><label className="inv-label" htmlFor="bit-spawn">% spawn confirmado · opcional</label><input id="bit-spawn" aria-invalid={!!captureErrors["bit-spawn"]} aria-describedby={captureErrors["bit-spawn"]?"bit-spawn-error":undefined} onBlur={()=>validateCaptureField("bit-spawn")} name="spawnPercent" type="number" className="inv-input" min={0} max={100} value={bitNuevoForm.spawnPct??''} onChange={e=>setBitNuevoForm(p=>({...p,spawnPct:e.target.value}))}/>{captureErrorNode("bit-spawn")}</div>
                <div><label className="inv-label" htmlFor="bit-moisture">Humedad medida % · opcional</label><input id="bit-moisture" aria-invalid={!!captureErrors["bit-moisture"]} aria-describedby={captureErrors["bit-moisture"]?"bit-moisture-error":undefined} onBlur={()=>validateCaptureField("bit-moisture")} name="moisturePercent" type="number" className="inv-input" min={0} max={100} value={bitNuevoForm.humedad??''} onChange={e=>setBitNuevoForm(p=>({...p,humedad:e.target.value}))}/>{captureErrorNode("bit-moisture")}</div>
              </div>
              <div className="inv-row inv-row-2" style={{marginBottom:12}}>
                <div><label className="inv-label" htmlFor="bit-ph">pH medido tras mezcla · opcional</label><input id="bit-ph" aria-invalid={!!captureErrors["bit-ph"]} aria-describedby={captureErrors["bit-ph"]?"bit-ph-error":undefined} onBlur={()=>validateCaptureField("bit-ph")} type="number" step="0.1" className="inv-input" min={0} max={14} value={bitNuevoForm.phMedido??''} onChange={e=>setBitNuevoForm(p=>({...p,phMedido:e.target.value}))}/>{captureErrorNode("bit-ph")}</div>
                <div><label className="inv-label" htmlFor="bit-density">Densidad aparente kg/L · opcional</label><input id="bit-density" aria-invalid={!!captureErrors["bit-density"]} aria-describedby={captureErrors["bit-density"]?"bit-density-error":undefined} onBlur={()=>validateCaptureField("bit-density")} type="number" step="0.01" className="inv-input" min={0} max={2} value={bitNuevoForm.densidadKgL??''} onChange={e=>setBitNuevoForm(p=>({...p,densidadKgL:e.target.value}))}/>{captureErrorNode("bit-density")}</div>
              </div>
              <div className="inv-row inv-row-2" style={{marginBottom:12}}>
                <div><label className="inv-label" htmlFor="bit-steril-psig">Esterilización: presión psig · opcional</label><input id="bit-steril-psig" aria-invalid={!!captureErrors["bit-steril-psig"]} aria-describedby={captureErrors["bit-steril-psig"]?"bit-steril-psig-error":undefined} onBlur={()=>validateCaptureField("bit-steril-psig")} type="number" step="0.5" className="inv-input" min={0} max={30} value={bitNuevoForm.esterilPsig??''} onChange={e=>setBitNuevoForm(p=>({...p,esterilPsig:e.target.value}))}/>{captureErrorNode("bit-steril-psig")}</div>
                <div><label className="inv-label" htmlFor="bit-steril-temp">Temperatura medida °C · opcional</label><input id="bit-steril-temp" aria-invalid={!!captureErrors["bit-steril-temp"]} aria-describedby={captureErrors["bit-steril-temp"]?"bit-steril-temp-error":undefined} onBlur={()=>validateCaptureField("bit-steril-temp")} type="number" step="0.5" className="inv-input" min={0} max={135} value={bitNuevoForm.esterilTempC??''} onChange={e=>setBitNuevoForm(p=>({...p,esterilTempC:e.target.value}))}/>{captureErrorNode("bit-steril-temp")}</div>
              </div>
              <div className="inv-row inv-row-2" style={{marginBottom:12}}>
                <div><label className="inv-label" htmlFor="bit-steril-min">Minutos a temperatura · opcional</label><input id="bit-steril-min" aria-invalid={!!captureErrors["bit-steril-min"]} aria-describedby={captureErrors["bit-steril-min"]?"bit-steril-min-error":undefined} onBlur={()=>validateCaptureField("bit-steril-min")} type="number" step="1" className="inv-input" min={0} max={600} value={bitNuevoForm.esterilMin??''} onChange={e=>setBitNuevoForm(p=>({...p,esterilMin:e.target.value}))}/>{captureErrorNode("bit-steril-min")}</div>
              </div>
              <div className="inv-row inv-row-2" style={{marginBottom:12}}>
                <div><label className="inv-label" htmlFor="bit-treatment">Tratamiento</label><select id="bit-treatment" aria-invalid={!!captureErrors["bit-treatment"]} aria-describedby={captureErrors["bit-treatment"]?"bit-treatment-error":undefined} onBlur={()=>validateCaptureField("bit-treatment")} name="treatment" className="inv-input" value={bitNuevoForm.tratamiento||''} onChange={e=>setBitNuevoForm(p=>({...p,tratamiento:e.target.value}))}><option value="">—</option>{['Pasteurización','Autoclave','Cal hidratada (CWLP)','Sin tratamiento'].map(t=><option key={t} value={t}>{t}</option>)}</select>{captureErrorNode("bit-treatment")}</div>
                <div><label className="inv-label" htmlFor="bit-dry-weight">Peso seco medido total (kg) · opcional</label><input id="bit-dry-weight" aria-invalid={!!captureErrors["bit-dry-weight"]} aria-describedby={captureErrors["bit-dry-weight"]?"bit-dry-weight-error":undefined} onBlur={()=>validateCaptureField("bit-dry-weight")} name="dryWeight" type="number" className="inv-input" step={0.01} value={bitNuevoForm.peseSeco??''} min={0} placeholder="Sin medición" onChange={e=>setBitNuevoForm(p=>({...p,peseSeco:e.target.value}))}/>{captureErrorNode("bit-dry-weight")}</div>
              </div>
              <div style={{marginBottom:12}}><label className="inv-label" htmlFor="bit-objective">Objetivo de la prueba</label><input id="bit-objective" aria-invalid={!!captureErrors["bit-objective"]} aria-describedby={captureErrors["bit-objective"]?"bit-objective-error":undefined} onBlur={()=>validateCaptureField("bit-objective")} name="testObjective" autoComplete="off" className="inv-input" placeholder="Ej. comparar humedad 63% vs. 66%…" value={bitNuevoForm.objetivo||''} onChange={e=>setBitNuevoForm(p=>({...p,objetivo:e.target.value}))}/>{captureErrorNode("bit-objective")}</div>
              <div style={{marginBottom:16}}><label className="inv-label" htmlFor="bit-notes">Notas</label><textarea id="bit-notes" name="testNotes" autoComplete="off" className="inv-input" rows={2} value={bitNuevoForm.notas||''} onChange={e=>setBitNuevoForm(p=>({...p,notas:e.target.value}))} style={{resize:'vertical'}}/></div>
              {bitNuevoForm.recipeRef&&(<div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'var(--moss-700)',background:'var(--paper-100)',border:'1px solid var(--moss-200)',borderRadius:4,padding:'7px 12px',marginBottom:14}}>Receta vinculada: <b>{bitNuevoForm.recipeRef.name}</b> · C:N {bitNuevoForm.recipeRef.cn} · EB ~{bitNuevoForm.recipeRef.eb}%</div>)}
              <div className="inv-modal-actions">
                <button onClick={()=>setShowBitNuevo(false)} className="inv-btn inv-btn-sec">Cancelar</button>
                <button onClick={()=>{if(!validateCapture('trial'))return;const newId=crearBitLote(SetasBitacora.normalizeTrialCapture(bitNuevoForm));if(!newId)return;setBitNuevoForm({});setBitActiveLoteId(newId);goTab('bitacora');goBitTab('bit_bolsas',true);setShowBitNuevo(false);}} className="inv-btn inv-btn-pri">Crear lote y generar bolsas</button>
              </div>
          </AccessibleModal>
        )}
        {/* MODAL NUEVA COSECHA */}
        {showBitCosecha&&(
          <AccessibleModal onClose={()=>setShowBitCosecha(false)} label="Registrar cosecha" backdropClassName="inv-modal-bg harvest-capture-backdrop" dialogClassName="inv-modal harvest-capture-dialog" dialogStyle={{width:'min(500px, calc(100vw - 24px))',maxHeight:'calc(100dvh - 32px)',overflowY:'auto'}}>
              <header className="harvest-capture-header">
                <h2 className="harvest-capture-title">Registrar cosecha</h2>
                <p className="harvest-capture-context">Lote <span>{bitLotes.find(l=>l.id===(bitCosechaForm.loteId||bitActiveLoteId))?.codigo||bitCosechaForm.loteId||bitActiveLoteId}</span></p>
              </header>
              {captureSaveError&&<p role="alert">{captureSaveError}</p>}
              <p id="harvest-weight-help" className="harvest-capture-help">Peso en gramos (1000 g = 1 kg). Peso fresco es el total cosechado, descarte incluido. Cero registra una medición de 0 g; vacío no registra una medición.</p>
              <div className="inv-row inv-row-2" style={{marginBottom:12}}>
                <div><label className="inv-label" htmlFor="harvest-bag">Bolsa</label><select id="harvest-bag" aria-invalid={!!captureErrors["harvest-bag"]} aria-describedby={captureErrors["harvest-bag"]?"harvest-bag-error":undefined} onBlur={()=>validateCaptureField("harvest-bag")} name="harvestBag" className="inv-input" value={bitCosechaForm.bolsaId||''} onChange={e=>{const b=bitBolsas.find(x=>x.id===e.target.value);setBitCosechaForm(p=>({...p,bolsaId:e.target.value,codigo:b?.codigo||'',loteId:b?.loteId||p.loteId}));}}><option value="">— seleccionar —</option>{bitBolsas.filter(b=>b.loteId===(bitCosechaForm.loteId||bitActiveLoteId)).map(b=><option key={b.id} value={b.id}>{b.codigo}</option>)}</select>{captureErrorNode("harvest-bag")}</div>
                <div><label className="inv-label" htmlFor="harvest-flush">Flush #</label><input id="harvest-flush" aria-invalid={!!captureErrors["harvest-flush"]} aria-describedby={captureErrors["harvest-flush"]?"harvest-flush-error":undefined} onBlur={()=>validateCaptureField("harvest-flush")} name="harvestFlush" type="number" inputMode="numeric" className="inv-input" min={1} value={bitCosechaForm.flush??''} onChange={e=>setBitCosechaForm(p=>({...p,flush:e.target.value}))}/>{captureErrorNode("harvest-flush")}</div>
              </div>
              <div className="inv-row inv-row-2" style={{marginBottom:12}}>
                <div><label className="inv-label" htmlFor="harvest-date">Fecha</label><input id="harvest-date" aria-invalid={!!captureErrors["harvest-date"]} aria-describedby={captureErrors["harvest-date"]?"harvest-date-error":undefined} onBlur={()=>validateCaptureField("harvest-date")} name="harvestDate" type="date" className="inv-input" value={bitCosechaForm.fecha||''} onChange={e=>setBitCosechaForm(p=>({...p,fecha:e.target.value}))}/>{captureErrorNode("harvest-date")}</div>
                <div><label className="inv-label" htmlFor="harvest-weight">Peso fresco (g)</label><input id="harvest-weight" aria-invalid={!!captureErrors["harvest-weight"]} aria-describedby={captureErrors["harvest-weight"]?"harvest-weight-help harvest-weight-error":"harvest-weight-help"} onBlur={()=>validateCaptureField("harvest-weight")} name="harvestWeight" type="number" inputMode="numeric" className="inv-input" min={0} step={1} placeholder="Ej. 430…" value={bitCosechaForm.pesoFresco??''} onChange={e=>setBitCosechaForm(p=>({...p,pesoFresco:e.target.value}))}/>{captureErrorNode("harvest-weight")}</div>
              </div>
              <details data-testid="harvest-immersion" style={{marginBottom:12}}>
                <summary className="inv-label">Inmersión previa a esta oleada · opcional</summary>
                <p className="harvest-capture-help">Shiitake desde la 2ª oleada: 2–24 h en agua limpia a 7–15 °C (referencia de literatura, sin validar en finca). Pesar la bolsa antes y después.</p>
                <div className="inv-row inv-row-2" style={{marginBottom:8}}>
                  <div><label className="inv-label" htmlFor="harvest-imm-h">Horas en agua</label><input id="harvest-imm-h" aria-invalid={!!captureErrors["harvest-imm-h"]} aria-describedby={captureErrors["harvest-imm-h"]?"harvest-imm-h-error":undefined} onBlur={()=>validateCaptureField("harvest-imm-h")} type="number" step="0.5" className="inv-input" min={0} max={72} value={bitCosechaForm.inmersionHoras??''} onChange={e=>setBitCosechaForm(p=>({...p,inmersionHoras:e.target.value}))}/>{captureErrorNode("harvest-imm-h")}</div>
                  <div><label className="inv-label" htmlFor="harvest-imm-water">Agua °C</label><input id="harvest-imm-water" aria-invalid={!!captureErrors["harvest-imm-water"]} aria-describedby={captureErrors["harvest-imm-water"]?"harvest-imm-water-error":undefined} onBlur={()=>validateCaptureField("harvest-imm-water")} type="number" step="0.5" className="inv-input" min={0} max={40} value={bitCosechaForm.inmersionAguaC??''} onChange={e=>setBitCosechaForm(p=>({...p,inmersionAguaC:e.target.value}))}/>{captureErrorNode("harvest-imm-water")}</div>
                </div>
                <div className="inv-row inv-row-2" style={{marginBottom:8}}>
                  <div><label className="inv-label" htmlFor="harvest-imm-before">Masa bolsa antes (g)</label><input id="harvest-imm-before" aria-invalid={!!captureErrors["harvest-imm-before"]} aria-describedby={captureErrors["harvest-imm-before"]?"harvest-imm-before-error":undefined} onBlur={()=>validateCaptureField("harvest-imm-before")} type="number" step="1" className="inv-input" min={0} value={bitCosechaForm.inmersionMasaAntesG??''} onChange={e=>setBitCosechaForm(p=>({...p,inmersionMasaAntesG:e.target.value}))}/>{captureErrorNode("harvest-imm-before")}</div>
                  <div><label className="inv-label" htmlFor="harvest-imm-after">Masa bolsa después (g)</label><input id="harvest-imm-after" aria-invalid={!!captureErrors["harvest-imm-after"]} aria-describedby={captureErrors["harvest-imm-after"]?"harvest-imm-after-error":undefined} onBlur={()=>validateCaptureField("harvest-imm-after")} type="number" step="1" className="inv-input" min={0} value={bitCosechaForm.inmersionMasaDespuesG??''} onChange={e=>setBitCosechaForm(p=>({...p,inmersionMasaDespuesG:e.target.value}))}/>{captureErrorNode("harvest-imm-after")}</div>
                </div>
                {Number(bitCosechaForm.inmersionMasaAntesG)>0&&Number(bitCosechaForm.inmersionMasaDespuesG)>0&&<p className="harvest-capture-help" data-testid="harvest-immersion-gain">Agua absorbida: {Math.round(Number(bitCosechaForm.inmersionMasaDespuesG)-Number(bitCosechaForm.inmersionMasaAntesG))} g ({(100*(Number(bitCosechaForm.inmersionMasaDespuesG)/Number(bitCosechaForm.inmersionMasaAntesG)-1)).toLocaleString('es-CO',{minimumFractionDigits:1,maximumFractionDigits:1})} %)</p>}
              </details>
              <div style={{marginBottom:12}}><HarvestQualityFields idPrefix="harvest" defaultOpen={true} value={bitCosechaForm} onChange={patch=>setBitCosechaForm(p=>({...p,...patch}))} speciesKey={harvestSpeciesKeyOf(bitLotes.find(l=>l.id===(bitCosechaForm.loteId||bitActiveLoteId)))} netGrams={parseFloat(bitCosechaForm.pesoFresco)}/></div>
              <div style={{marginBottom:12}}><span className="inv-label">Puntaje global (heredado) · opcional, sin evaluar hasta seleccionar</span><div role="group" aria-label="Calidad de la cosecha" className="harvest-quality-options">{[1,2,3,4,5].map(n=>(<button key={n} aria-label={`${n} de 5 estrellas`} aria-pressed={(bitCosechaForm.calidad||0)===n} onClick={()=>setBitCosechaForm(p=>({...p,calidad:p.calidad===n?'':n}))} type="button" className="harvest-quality-choice" data-filled={(bitCosechaForm.calidad||0)>=n}>{n}</button>))}</div></div>
              {/* Fenotipo · phenotype_dictionary_v0.1. Todo opcional: es la
                  variable de respuesta que falta para relacionar la exposición a
                  CO₂ con la morfología, y ninguna fuente publicada trae la curva
                  dosis-respuesta. Un campo obligatorio aquí se llenaría con
                  cualquier cosa, y un dato inventado es peor que un hueco. */}
              <details style={{marginBottom:12,border:'1px solid var(--border-soft)',borderRadius:'var(--r-xs)',padding:'8px 10px'}}>
                <summary style={{fontFamily:'var(--font-body)',fontWeight:700,fontSize:'var(--text-sm)',color:'var(--ink-700)',cursor:'pointer'}}>Fenotipo · opcional (medición experimental)</summary>
                <p style={{fontFamily:'var(--font-body)',fontSize:'var(--text-xs)',color:'var(--ink-500)',margin:'6px 0 10px'}}>
                  Vocabulario <code>phenotype_dictionary_v0.1</code>. Aún no canónico: estas medidas se usan para construir evidencia propia, no como objetivo de cultivo.
                </p>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:10}}>
                  <div><label className="inv-label" htmlFor="harvest-cap-diameter">Diámetro de píleo (mm)</label><input id="harvest-cap-diameter" name="harvestCapDiameter" type="number" inputMode="numeric" className="inv-input" min={0} step={1} placeholder="Ej. 60…" value={bitCosechaForm.capDiameterMm??''} onChange={e=>setBitCosechaForm(p=>({...p,capDiameterMm:e.target.value}))}/></div>
                  <div><label className="inv-label" htmlFor="harvest-stipe-length">Largo de estípite (mm)</label><input id="harvest-stipe-length" name="harvestStipeLength" type="number" inputMode="numeric" className="inv-input" min={0} step={1} placeholder="Ej. 30…" value={bitCosechaForm.stipeLengthMm??''} onChange={e=>setBitCosechaForm(p=>({...p,stipeLengthMm:e.target.value}))}/></div>
                </div>
                <div style={{marginBottom:10}}>
                  <span className="inv-label">Códigos de defecto</span>
                  <div role="group" aria-label="Códigos de defecto del fenotipo" style={{display:'flex',flexWrap:'wrap',gap:6,paddingTop:4}}>
                    {['abort','surface_dryness','cracking_excess','yellowing','deformation','mechanical_damage','water_damage','bacterial_suspect','mold_suspect','overmature','undersized','other_declared'].map(code=>{
                      const on=(bitCosechaForm.defectCodes||[]).includes(code);
                      return (<button key={code} type="button" aria-pressed={on} onClick={()=>setBitCosechaForm(p=>{const cur=p.defectCodes||[];return {...p,defectCodes:on?cur.filter(c=>c!==code):[...cur,code]};})} style={{padding:'4px 9px',border:'1px solid var(--border-soft)',borderRadius:'var(--r-xs)',fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',cursor:'pointer',background:on?'var(--ochre-500)':'var(--paper-50)',color:on?'var(--paper-0)':'var(--ink-500)',transition:'background-color .1s,color .1s'}}>{code}</button>);
                    })}
                  </div>
                </div>
                <div>
                  <label className="inv-label" htmlFor="harvest-phenotype-stage">Etapa de la observación</label>
                  {/* Enum del diccionario de fenotipo, que NO es el de etapas de
                      sala: uno describe el desarrollo del carpóforo, el otro el
                      estado de la cámara. Se mantienen separados a propósito. */}
                  <select id="harvest-phenotype-stage" name="harvestPhenotypeStage" className="inv-input" value={bitCosechaForm.phenotypeStage||''} onChange={e=>setBitCosechaForm(p=>({...p,phenotypeStage:e.target.value}))}>
                    <option value="">— sin declarar —</option>
                    {['initiation','early_development','maturation','harvest'].map(s=><option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </details>
              <div style={{marginBottom:16}}><label className="inv-label" htmlFor="harvest-observations">Observaciones</label><input id="harvest-observations" aria-invalid={!!captureErrors["harvest-observations"]} aria-describedby={captureErrors["harvest-observations"]?"harvest-observations-error":undefined} onBlur={()=>validateCaptureField("harvest-observations")} name="harvestObservations" autoComplete="off" className="inv-input" placeholder="Ej. buen racimo, amarillamiento leve…" value={bitCosechaForm.observaciones||''} onChange={e=>setBitCosechaForm(p=>({...p,observaciones:e.target.value}))}/>{captureErrorNode("harvest-observations")}</div>

              {/* Asesor de Poscosecha y Advertencia de Cadena de Frío */}
              {(() => {
                const harvestLote = bitLotes.find(l => l.id === (bitCosechaForm.loteId || bitActiveLoteId));
                const harvestSpecies = harvestLote ? (harvestLote.especie || harvestLote.speciesKey) : 'p_ostreatus_gris';
                const postHarvestShelfLife = typeof enginePredictShelfLife === 'function'
                  ? enginePredictShelfLife(harvestSpecies, 4.0, 90.0)
                  : (typeof SetasPostHarvest !== 'undefined' && typeof SetasPostHarvest.predictShelfLife === 'function'
                      ? SetasPostHarvest.predictShelfLife(harvestSpecies, 4.0, 90.0)
                      : null);
                const postHarvestCondensation = typeof engineAssessCondensationRiskOnUnpack === 'function'
                  ? engineAssessCondensationRiskOnUnpack(4.0, 18.0, 75.0)
                  : (typeof SetasPostHarvest !== 'undefined' && typeof SetasPostHarvest.assessCondensationRiskOnUnpack === 'function'
                      ? SetasPostHarvest.assessCondensationRiskOnUnpack(4.0, 18.0, 75.0)
                      : null);

                if (!postHarvestShelfLife && !postHarvestCondensation) return null;

                return (
                  <div
                    data-testid="harvest-postharvest-advisor"
                    style={{
                      padding: '10px 12px',
                      borderRadius: 'var(--sim-radius-sm, 3px)',
                      background: 'var(--paper-1)',
                      border: '1px solid var(--border-hairline)',
                      marginBottom: 14,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ink-1)', letterSpacing: '0.05em' }}>
                        <AppIcon name="snowflake" size={14} style={{marginRight:6}} /> Poscosecha & Cadena de Frío ({postHarvestShelfLife?.speciesName || harvestSpecies})
                      </span>
                      {postHarvestShelfLife && (
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--moss-700)' }}>
                          Vida útil: ~{postHarvestShelfLife.marketableShelfLifeDays || postHarvestShelfLife.marketableDays} días a 4°C
                        </span>
                      )}
                    </div>

                    {postHarvestShelfLife && (
                      <div style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--ink-0)', marginBottom: 6, lineHeight: 1.35 }}>
                        <b>Factor limitante:</b> {postHarvestShelfLife.limitingFactor.replace(/_/g, ' ')} · Transpiración: {postHarvestShelfLife.transpiration.weightLossPctPerDay}%/día · VPD: {postHarvestShelfLife.transpiration.storageVpdKpa} kPa.
                      </div>
                    )}

                    {postHarvestCondensation && (
                      <div
                        style={{
                          padding: '6px 8px',
                          borderRadius: 2,
                          background: postHarvestCondensation.condensationRisk ? 'var(--coral-100)' : 'var(--moss-tint)',
                          border: `1px solid ${postHarvestCondensation.condensationRisk ? 'var(--coral-500)' : 'var(--moss-600)'}`,
                          fontFamily: 'var(--font-mono)',
                          fontSize: 11,
                          color: postHarvestCondensation.condensationRisk ? 'var(--coral-700)' : 'var(--moss-700)',
                        }}
                      >
                        <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
                          <span>{postHarvestCondensation.badge}</span>
                          <span>{postHarvestCondensation.verdict}</span>
                        </div>
                        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'inherit', lineHeight: 1.3 }}>
                          {postHarvestCondensation.recommendation} (Pto. Rocío: {postHarvestCondensation.ambientDewPoint}°C · ΔT: {postHarvestCondensation.deltaT}°C)
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
              <div className="harvest-capture-save-note" id="harvest-save-note" role="status" aria-live="polite" aria-atomic="true">
                <p>{isOnline?'Con conexión':'Sin conexión'} · al guardar, la cosecha se conserva en este dispositivo y se encola para sincronizar.</p>
                {(()=>{
                  const api=window.SetasSyncQueue;
                  if(!api)return null;
                  const stats=api.stats(syncQueue,Date.now());
                  return <p>Cola de Bitácora: {stats.pending||stats.stuck?api.describeForOperator(stats):'sin envíos pendientes'}.</p>;
                })()}
                {remoteSyncNote()}
                <p>Borrador conservado en esta pestaña hasta guardar.</p>
              </div>
              <div className="inv-modal-actions harvest-capture-actions">
                <button
                  type="button"
                  onClick={()=>{
                    if(!validateCapture('harvest'))return;
                    if(!addBitCosecha(SetasBitacora.normalizeHarvestCapture(bitCosechaForm)))return;clearHarvestCapture();
                    setShowBitCosecha(false);
                  }}
                  aria-describedby="harvest-save-note"
                  className="inv-btn inv-btn-pri"
                >
                  Guardar cosecha
                </button>
                <button type="button" onClick={()=>setShowBitCosecha(false)} className="inv-btn inv-btn-sec">Cancelar</button>
                <button
                  type="button"
                  onClick={()=>{
                    if(!validateCapture('harvest'))return;
                    const cData = SetasBitacora.normalizeHarvestCapture(bitCosechaForm);
                    if(!addBitCosecha(cData))return;clearHarvestCapture();
                    setShowBitCosecha(false);
                    openThermalForCosecha(cData.loteId, cData);
                  }}
                  className="inv-btn inv-btn-sec"
                  title="Guardar cosecha e imprimir inmediatamente la etiqueta de canastilla térmica"
                >
                  Guardar y <AppIcon name="print" size={13} /> Canastilla
                </button>

              </div>
          </AccessibleModal>
        )}
        {/* MODAL DE CIERRE DE JORNADA — vive en el árbol principal, junto a los
            demás modales, para que se renderice desde cualquier pantalla. */}
        {showDayClose&&(()=>{
          const dayCloseApi=typeof window!=='undefined'?window.SetasDayClose:null;
          if(!dayCloseApi) return null;
          const now=Date.now();
          const activeLotes=bitLotes.filter(l=>!['completado','descartado'].includes(l.estado));
          const shiftStartMs=new Date(new Date(now).toDateString()).getTime();
          const allEvents=bitLotes.flatMap(l=>l.lifecycleEvents||[]);
          const sheets=activeLotes.map(l=>buildSheetFor(l)).filter(Boolean);
          const syncQueueApi=typeof window!=='undefined'?window.SetasSyncQueue:null;
          const syncStats=syncQueueApi?syncQueueApi.stats(syncQueue,now):{pending:0,stuck:0};
          const pendingSyncCount=syncStats.pending+syncStats.stuck;
          const report=dayCloseApi.buildDayCloseReport({
            events:allEvents,tasks:bitTasks,sheets,pendingSyncCount,
            shiftStartMs,nowMs:now,operatorId:null,
          });
          return <AccessibleModal onClose={()=>{setShowDayClose(false);setDayCloseNote(null);}} label="Cerrar jornada" dialogStyle={{width:560,maxWidth:'calc(100vw - 32px)',maxHeight:'calc(100vh - 100px)',overflowY:'auto'}}>
            <div style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-2xs)',fontWeight:700,textTransform:'uppercase',letterSpacing:'var(--tracking-button)',color:'var(--ink-2)'}}>Cierre de jornada</div>
            <h2 style={{fontFamily:'var(--font-serif)',fontWeight:700,fontSize:'var(--sim-text-xl)',margin:'2px 0 12px'}}>Reporte del turno</h2>
            <div data-testid="day-close-report" style={{display:'flex',flexDirection:'column',gap:4,fontFamily:'var(--font-mono)',fontSize:'var(--text-sm)'}}>
              <div>Eventos registrados: {report.eventsLogged}</div>
              <div>Tareas completadas: {report.tasksCompleted}</div>
              <div>Tareas pendientes: {report.tasksPending} ({report.tasksOverdue} vencidas)</div>
              <div>Incidentes abiertos: {report.openIncidents.length}</div>
              <div>Trabajo de mañana: {report.tomorrow.length} tipo(s)</div>
              <div>Cambios sin sincronizar: {report.pendingSync}</div>
            </div>
            {report.openIncidents.length>0&&<ul style={{marginTop:10,fontFamily:'var(--font-sans)',fontSize:'var(--text-xs)',color:'var(--ink-1)'}}>
              {report.openIncidents.map((inc,i)=><li key={i}>{inc.label} · {inc.detail}</li>)}
            </ul>}
            {!report.readyToClose&&<div role="alert" data-testid="day-close-blockers" style={{marginTop:10,color:'var(--coral-700)'}}>
              <strong>No se puede cerrar todavía:</strong>
              <ul>{report.blockers.map((b,i)=><li key={i}>{b}</li>)}</ul>
            </div>}
            <button type="button" style={{marginTop:14,cursor:report.readyToClose?'pointer':'not-allowed',opacity:report.readyToClose?1:0.5,minHeight:44,padding:'0 18px',background:'var(--accent-olive)',color:'var(--paper-0)',border:'none',borderRadius:0,fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',fontWeight:700,textTransform:'uppercase',letterSpacing:'var(--tracking-button)'}}
              disabled={!report.readyToClose} onClick={()=>{
                try{
                  const closed=dayCloseApi.closeDay(report,{operatorId:null,at:now});
                  setDayCloseNote(dayCloseApi.buildHandoffNote(closed.report));
                }catch(err){setNoticeDlg({title:'No se pudo cerrar el turno',msg:err.message});}
              }}>Confirmar cierre</button>
            {dayCloseNote&&<textarea readOnly value={dayCloseNote} data-testid="day-close-handoff-note"
              onClick={e=>e.target.select()} style={{width:'100%',minHeight:220,marginTop:12,fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)'}}/>}
          </AccessibleModal>;
        })()}
        {/* HOJA DE ACCIÓN DE CAMPO (MODAL DE TRANSICIÓN OFFLINE QR) */}
        {showFieldActionModal && (()=>{
          const activeBatches = bitLotes.filter(l => !['completado', 'descartado'].includes(l.estado));
          const currentLote = bitLotes.find(l => l.id === (qrSelectedLoteId || bitActiveLoteId)) || activeBatches[0] || bitLotes[0];
          const isAdmin = props.isAdmin === true || props.isAdmin === 'true';
          const operatorRole = props.operatorRole || fieldOperatorRole;
          const operatorId = props.operatorKey || (typeof window !== 'undefined' && window.__setasOperatorKey) || 'operario_local';
          const accountId = props.accountId || (typeof window !== 'undefined' && window.__setasAccountId) || (typeof window !== 'undefined' && window.firebaseAuth?.currentUser?.uid) || 'setas_default_account';

          return (
            <FieldActionModal
              onClose={() => setShowFieldActionModal(false)}
              lote={currentLote}
              captureContent={renderQrCaptures(currentLote,bitBolsas.find(b=>(b.id===qrScannedBagId||b.codigo===qrScannedBagId)&&b.loteId===currentLote?.id)||null,buildSheetFor(currentLote))}
              db={fieldDb}
              operatorRole={operatorRole}
              operatorId={operatorId}
              accountId={accountId}
              // La etapa la escribe acceptFieldEvent (con su `estado` en español) y
              // llega por la sincronización; escribirla aquí la duplicaría con
              // otro vocabulario y las reglas la rechazarían.
              onTransitionConfirmed={() => {}}
            />
          );
        })()}

        {/* MODAL / ACTION SHEET QR DE CAMPO (MODO RONDA DE CAMPO) */}
        {showQrSheet&&(()=>{
          const activeBatches=bitLotes.filter(l=>!['completado','descartado'].includes(l.estado));
          const currentLote=bitLotes.find(l=>l.id===(qrSelectedLoteId||bitActiveLoteId))||activeBatches[0]||bitLotes[0];
          // Escanear → resolver lote → mostrar estado → elegir acción válida.
          // La ficha resuelve qué cabe ahora; la ronda ya no muestra el mismo
          // menú fijo para un lote en enfriamiento que para uno en fructificación.
          const currentSheet=currentLote?buildSheetFor(currentLote):null;
          const scannedBag=qrScannedBagId?bitBolsas.find(b=>(b.id===qrScannedBagId||b.codigo===qrScannedBagId)&&b.loteId===currentLote?.id):null;
          return(
            <AccessibleModal
              onClose={()=>{stopCameraScanner();setShowQrSheet(false);setQrScannedBagId('');setScanMiss('');setManualScanCode('');setCameraError('');setQrEventoObsAbierta(false);setQrEventoObsNota('');}}
              label="Captura rápida de campo"
              dialogStyle={{width:'min(460px,94vw)',padding:'18px 16px',background:'var(--paper-1)',border:'1px solid var(--border-hairline)',borderRadius:'var(--radius-md,3px)'}}
            >
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
                  <div style={{fontFamily:'var(--font-mono)',fontSize:11,fontWeight:700,letterSpacing:'.08em',textTransform:'uppercase',color:'var(--ink-0)',display:'flex',alignItems:'center',gap:6}}>
                    <AppIcon name="camera" size={14} color="var(--ink-0)" /> {qrScanMode === 'harvest' ? 'Báscula Cosecha · Pesaje Rápido' : qrScanMode === 'sweep' ? 'Barrido Sala · Auditoría Masiva' : 'Ronda de Campo · Registro Rápido'}
                  </div>
                  <button type="button" className="modal-icon-close" aria-label="Cerrar captura rápida" onClick={()=>{stopCameraScanner();setShowQrSheet(false);setQrScannedBagId('');setScanMiss('');setManualScanCode('');setCameraError('');setQrEventoObsAbierta(false);setQrEventoObsNota('');setHarvestActiveCrate(null);setSweepQueue([]);setSweepRiskModalOpen(false);setSweepStatusBanner('');}}><AppIcon name="close" size={12} /></button>
                </div>

                {/* SELECTOR DE MODO DE ESCANEO */}
                <div role="group" aria-label="Modo de captura" style={{ display: 'flex', flexWrap: 'wrap', gap: 4, background: 'var(--paper-2)', padding: 3, borderRadius: 'var(--sim-radius-sm, 3px)', marginBottom: 12 }}>
                  {[
                    { mode: 'round', icon: 'scan', label: 'Ronda Lote' },
                    { mode: 'harvest', icon: 'scale', label: 'Báscula Cosecha' },
                    { mode: 'sweep', icon: 'bolt', label: 'Barrido Sala' },
                  ].map(opt => (
                    <button
                      key={opt.mode}
                      type="button"
                      aria-pressed={qrScanMode === opt.mode}
                      className={`inv-btn inv-btn-sm ${qrScanMode === opt.mode ? 'inv-btn-pri' : 'inv-btn-sec'}`}
                      style={{ flex: '1 1 150px', minWidth: 0, minHeight: 44, fontSize: 12, fontWeight: qrScanMode === opt.mode ? 700 : 500, whiteSpace: 'normal', textAlign: 'center', justifyContent: 'center', alignItems: 'center', lineHeight: 1.2 }}
                      onClick={() => { setQrScanMode(opt.mode); isDecodingPausedRef.current = false; setHarvestActiveCrate(null); }}
                    >
                      <AppIcon name={opt.icon} size={13} style={{marginRight:4, flexShrink:0}} /> {opt.label}
                    </button>
                  ))}
                </div>

                {/* PANTALLA DE PESAJE RÁPIDO (MODO BÁSCULA ACTIVA) */}
                {qrScanMode === 'harvest' && harvestActiveCrate ? (
                  <div style={{ padding: '12px 14px', background: 'var(--paper-0)', border: '2px solid var(--accent-olive)', borderRadius: 'var(--radius-md, 3px)', marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <div>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--ink-2)' }}>Canastilla</span>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 16, fontWeight: 700, color: 'var(--accent-olive)' }}>
                          {harvestActiveCrate.crateCode}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--ink-2)' }}>Lote Destino</span>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: 'var(--ink-0)' }}>
                          {currentLote ? currentLote.codigo : 'Sin lote'}
                        </div>
                      </div>
                    </div>

                    {/* TARA CARD */}
                    <div style={{ padding: '8px 10px', background: 'var(--paper-1)', border: '1px solid var(--border-hairline)', borderRadius: 2, marginBottom: 10, fontSize: 11 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 600, color: 'var(--ink-1)' }}>
                          Tara: {harvestTareInput ? `${harvestTareInput} g` : 'Sin verificar'}
                        </span>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>
                          Fuente: {harvestTareSource === 'field_measured' ? 'Balanza campo' : harvestTareSource === 'catalog_default' ? 'Catálogo' : harvestTareSource === 'manual' ? 'Manual' : 'Sin verificar'}
                        </span>
                      </div>
                      {(!harvestTareInput || harvestTareSource === 'unverified') && (
                        <div style={{ marginTop: 6, display: 'flex', gap: 6, alignItems: 'center' }}>
                          <span style={{ fontSize: 11, color: 'var(--warning-text)', flex: 1 }}>
                            <AppIcon name="alert" size={13} color="var(--status-warn-marker)" style={{marginRight:4}} /> Ingresar la tara (g) para calcular peso neto honesto:
                          </span>
                          <input
                            type="number"
                            inputMode="numeric"
                            placeholder="Tara g"
                            value={harvestTareInput}
                            onChange={(e) => {
                              setHarvestTareInput(e.target.value);
                              setHarvestTareSource(e.target.value ? 'manual' : 'unverified');
                            }}
                            style={{ width: 80, padding: '4px 6px', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                          />
                        </div>
                      )}
                    </div>

                    {/* PESO BRUTO INPUT */}
                    <div style={{ marginBottom: 10 }}>
                      <label style={{ display: 'block', fontFamily: 'var(--font-sans)', fontSize: 11, fontWeight: 700, marginBottom: 4, color: 'var(--ink-0)' }}>
                        Peso Bruto Total (g):
                      </label>
                      <input
                        type="number"
                        inputMode="numeric"
                        autoFocus
                        placeholder="Ej: 1450"
                        value={harvestGrossInput}
                        onChange={(e) => { setHarvestGrossInput(e.target.value); setHarvestError(''); }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleSaveHarvestCrate();
                          }
                        }}
                        style={{ width: '100%', minHeight: 48, fontSize: 24, fontWeight: 700, textAlign: 'center', fontFamily: 'var(--font-mono)', border: '2px solid var(--accent-olive)', borderRadius: 2 }}
                      />
                      {/* QUICK PRESETS */}
                      <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
                        {[100, 250, 500, 1000].map(inc => (
                          <button
                            key={inc}
                            type="button"
                            className="inv-btn inv-btn-sec inv-btn-sm"
                            style={{ flex: 1, padding: '4px 2px', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                            onClick={() => {
                              const cur = parseFloat(harvestGrossInput) || 0;
                              setHarvestGrossInput(String(cur + inc));
                            }}
                          >
                            +{inc >= 1000 ? `${inc / 1000}kg` : `${inc}g`}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* CÁLCULO NETO EN VIVO */}
                    {(() => {
                      const gross = parseFloat(harvestGrossInput);
                      const tare = harvestTareInput ? parseFloat(harvestTareInput) : null;
                      if (!gross || isNaN(gross)) return null;
                      if (tare !== null && !isNaN(tare)) {
                        if (tare > gross) {
                          return (
                            <div style={{ padding: '6px 8px', background: 'var(--status-error-bg)', color: 'var(--status-error)', borderLeft: '3px solid var(--status-error)', fontSize: 11, marginBottom: 10, fontWeight: 700 }}>
                              <AppIcon name="close" size={13} color="var(--status-error)" style={{marginRight:4}} /> Tara ({tare}g) excede el peso bruto ({gross}g).
                            </div>
                          );
                        }
                        const net = gross - tare;
                        return (
                          <div style={{ padding: '8px 10px', background: 'var(--status-ok-bg)', color: 'var(--status-ok)', borderLeft: '3px solid var(--status-ok-marker)', fontSize: 12, marginBottom: 10, fontWeight: 700, display: 'flex', justifyContent: 'space-between' }}>
                            <span><AppIcon name="check" size={13} color="var(--status-ok)" style={{marginRight:4}} /> Peso Neto: {net} g</span>
                            <span>({(net / 1000).toFixed(3)} kg)</span>
                          </div>
                        );
                      }
                      return (
                        <div style={{ padding: '6px 8px', background: 'var(--paper-2)', color: 'var(--ink-1)', borderLeft: '3px solid var(--accent-terracotta)', fontSize: 11, marginBottom: 10 }}>
                          Bruto: {gross} g · Neto: No calculado (bloqueado por falta de tara verificada)
                        </div>
                      );
                    })()}

                    {/* FLUSH */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 8, marginBottom: 12 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 2 }}>Oleada (Flush):</label>
                        <div style={{ display: 'flex', gap: 3 }}>
                          {[1, 2, 3].map(f => (
                            <button
                              key={f}
                              type="button"
                              className={`inv-btn inv-btn-sm ${harvestFlush === f ? 'inv-btn-pri' : 'inv-btn-sec'}`}
                              style={{ flex: 1, padding: '3px 0', fontSize: 11 }}
                              onClick={() => setHarvestFlush(f)}
                            >
                              F{f}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div style={{ marginBottom: 12 }}>
                      <HarvestQualityFields
                        idPrefix="crate"
                        defaultOpen={false}
                        value={harvestQuality}
                        onChange={patch => setHarvestQuality(p => ({ ...p, ...patch }))}
                        speciesKey={harvestSpeciesKeyOf(bitLotes.find(l => l.id === (qrSelectedLoteId || bitActiveLoteId)) || bitLotes[0])}
                        netGrams={harvestTareInput && parseFloat(harvestTareInput) < parseFloat(harvestGrossInput) ? parseFloat(harvestGrossInput) - parseFloat(harvestTareInput) : null}
                      />
                    </div>

                    {harvestError && (
                      <div style={{ padding: '6px 8px', background: 'var(--status-error-bg)', color: 'var(--status-error)', fontSize: 11, marginBottom: 10 }}>
                        {harvestError}
                      </div>
                    )}

                    {/* ACCIONES DE PESADA */}
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        disabled={!harvestGrossInput || (harvestTareInput && parseFloat(harvestTareInput) > parseFloat(harvestGrossInput))}
                        onClick={handleSaveHarvestCrate}
                        className="inv-btn inv-btn-pri"
                        style={{ flex: 1, minHeight: 40, fontSize: 12, fontWeight: 700 }}
                      >
                        Guardar Canastilla (Enter)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setHarvestActiveCrate(null);
                          isDecodingPausedRef.current = false;
                        }}
                        className="inv-btn inv-btn-sec"
                        style={{ minHeight: 40, fontSize: 12 }}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* ESCÁNER DE CÁMARA EN VIVO */}
                    {isCameraActive ? (
                      <div className="qr-scanner-viewport sdp-scanner__viewport">
                        <video
                          ref={videoRef}
                          className="qr-scanner-video"
                          autoPlay
                          playsInline
                          muted
                        />
                        <div className="qr-scanner-reticle sdp-scanner__reticle">
                          <div className="qr-scanner-laser" />
                        </div>
                        <button
                          type="button"
                          onClick={stopCameraScanner}
                          style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.7)', color: 'var(--paper-50)', border: '1px solid rgba(255,255,255,0.5)', borderRadius: 2, fontSize: 11, padding: '4px 8px', cursor: 'pointer', fontFamily: 'var(--font-mono)' }}
                        >
                          <AppIcon name="close" size={10} style={{marginRight:4}} /> Detener Cámara
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={startCameraScanner}
                        style={{ minHeight: 44, width: '100%', cursor: 'pointer', background: 'var(--paper-0)', color: 'var(--accent-olive)', border: '1px solid var(--accent-olive)', borderRadius: 'var(--radius-md,3px)', fontFamily: 'var(--font-sans)', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 12 }}
                      >
                        <AppIcon name="camera" size={14} style={{marginRight:6}} /> Iniciar Escaneo con Cámara Móvil
                      </button>
                    )}

                    {cameraError && (
                      <div style={{ padding: '8px 10px', background: 'var(--status-error-bg)', color: 'var(--status-error)', borderLeft: '3px solid var(--status-error)', borderRadius: 2, fontSize: 11, marginBottom: 12, fontFamily: 'var(--font-sans)' }}>
                        <AppIcon name="alert" size={12} color="var(--status-error)" style={{marginRight:4}} /> {cameraError}
                      </div>
                    )}

                    <form
                      data-testid="scan-manual-code"
                      onSubmit={(e)=>{e.preventDefault();const code=manualScanCode.trim();if(!code)return;handleScannedValue(code);setManualScanCode('');}}
                      style={{display:'flex',gap:6,marginBottom:12}}
                    >
                      <input
                        type="text"
                        value={manualScanCode}
                        onChange={(e)=>setManualScanCode(e.target.value)}
                        placeholder={qrScanMode === 'harvest' ? 'Código de canastilla (p. ej. CAN-01)' : qrScanMode === 'sweep' ? 'Código de bolsa (p. ej. OST-01-B12)' : 'Código impreso en la etiqueta'}
                        aria-label="Código impreso en la etiqueta"
                        autoComplete="off"
                        autoCapitalize="characters"
                        spellCheck={false}
                        style={{flex:1,minHeight:42,padding:'8px 10px',fontFamily:'var(--font-mono)',fontSize:12,background:'var(--paper-0)',color:'var(--ink-0)',border:'1px solid var(--border-hairline)',borderRadius:'var(--radius-md,3px)'}}
                      />
                      <button
                        type="submit"
                        disabled={!manualScanCode.trim()}
                        className="inv-btn inv-btn-sec"
                        style={{minHeight:42,padding:'8px 14px',fontSize:12,fontWeight:700}}
                      >
                        Abrir
                      </button>
                    </form>

                    {scanMiss && (
                      <div role="status" data-testid="scan-unresolved" style={{ padding: '8px 10px', background: 'var(--accent-terracotta-dim)', color: 'var(--accent-terracotta)', borderLeft: '3px solid var(--accent-terracotta)', borderRadius: 2, fontSize: 11, marginBottom: 12, fontFamily: 'var(--font-sans)' }}>
                        {scanMiss} Elegir el lote manualmente o volver a escanear.
                      </div>
                    )}

                    {/* MODO BÁSCULA: RESUMEN DE SESIÓN Y SELECCIÓN DE LOTE */}
                    {qrScanMode === 'harvest' && (
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ padding: '8px 10px', background: 'var(--paper-0)', border: '1px solid var(--border-hairline)', borderRadius: 2, fontSize: 11, fontFamily: 'var(--font-mono)', display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                          <span><AppIcon name="box" size={13} style={{marginRight:4}} /> Sesión de Pesaje: <b>{harvestSessionStats.count}</b> canastillas</span>
                          <span><b>{(harvestSessionStats.totalNetGrams / 1000).toFixed(2)} kg</b> netos</span>
                        </div>
                        {activeBatches.length > 0 && (
                          <div style={{ fontSize: 11, fontFamily: 'var(--font-sans)' }}>
                            <label style={{ display: 'block', fontWeight: 600, color: 'var(--ink-1)', marginBottom: 2 }}>Lote activo a cosechar:</label>
                            <select
                              className="inv-input"
                              style={{ fontSize: 11, minHeight: 34 }}
                              value={currentLote?.id}
                              onChange={e=>setQrSelectedLoteId(e.target.value)}
                            >
                              {activeBatches.map(l=>(
                                <option key={l.id} value={l.id}>{l.codigo} — {l.especie} ({l.estado})</option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                    )}

                    {/* MODO BARRIDO: COLA DE BOLSAS Y ACCIONES MASIVAS */}
                    {qrScanMode === 'sweep' && (
                      <div style={{ marginTop: 6, marginBottom: 12, padding: 10, background: 'var(--paper-0)', border: '1px solid var(--border-hairline)', borderRadius: 'var(--sim-radius-sm, 2px)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                          <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-0)' }}>
                            <AppIcon name="bolt" size={13} style={{marginRight:4}} /> Hilera Actual: {sweepQueue.length} {sweepQueue.length === 1 ? 'bolsa' : 'bolsas'}
                          </strong>
                          {sweepQueue.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setSweepQueue([])}
                              style={{ background: 'none', border: 'none', color: 'var(--accent-terracotta)', fontSize: 11, cursor: 'pointer', fontFamily: 'var(--font-mono)' }}
                            >
                              Limpiar cola
                            </button>
                          )}
                        </div>

                        {sweepQueue.length > 0 ? (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxHeight: 72, overflowY: 'auto', marginBottom: 8, padding: 2 }}>
                            {sweepQueue.map(item => (
                              <span
                                key={item.bagId}
                                style={{
                                  padding: '2px 6px',
                                  background: item.estado === 'contaminada' ? 'var(--status-error-bg)' : 'var(--paper-1)',
                                  color: item.estado === 'contaminada' ? 'var(--status-error)' : 'var(--ink-0)',
                                  border: '1px solid var(--border-hairline)',
                                  borderRadius: 2,
                                  fontSize: 11,
                                  fontFamily: 'var(--font-mono)',
                                }}
                              >
                                {item.codigo} ({item.colonizacion}%)
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div style={{ fontSize: 11, color: 'var(--ink-2)', marginBottom: 8, fontFamily: 'var(--font-sans)' }}>
                            Pasar la cámara sobre las bolsas. Al sonar el pitido se agregan a la hilera automáticamente.
                          </div>
                        )}

                        {/* ACCIONES MASIVAS DE BARRIDO */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 4, marginBottom: 4 }}>
                          <button
                            type="button"
                            disabled={sweepQueue.length === 0}
                            onClick={() => handleApplySweepColonizacion(100)}
                            className="inv-btn inv-btn-pri inv-btn-sm"
                            style={{ padding: '6px 4px', fontSize: 11, fontWeight: 700 }}
                          >
                            <AppIcon name="check" size={13} color="var(--status-ok)" style={{marginRight:4}} /> 100% Sano
                          </button>
                          <button
                            type="button"
                            disabled={sweepQueue.length === 0}
                            onClick={() => handleApplySweepColonizacion(75)}
                            className="inv-btn inv-btn-sec inv-btn-sm"
                            style={{ padding: '6px 4px', fontSize: 11 }}
                          >
                            75%
                          </button>
                          <button
                            type="button"
                            disabled={sweepQueue.length === 0}
                            onClick={() => handleApplySweepColonizacion(50)}
                            className="inv-btn inv-btn-sec inv-btn-sm"
                            style={{ padding: '6px 4px', fontSize: 11 }}
                          >
                            50%
                          </button>
                        </div>
                        <button
                          type="button"
                          disabled={sweepQueue.length === 0}
                          onClick={() => setSweepRiskModalOpen(true)}
                          className="inv-btn inv-btn-sec inv-btn-sm"
                          style={{ width: '100%', padding: '5px 4px', fontSize: 11, color: 'var(--accent-terracotta)' }}
                        >
                          <AppIcon name="alert" size={13} color="var(--status-warn-marker)" style={{marginRight:4}} /> Registrar Observación de Riesgo ({sweepQueue.length})
                        </button>

                        {sweepStatusBanner && (
                          <div style={{ marginTop: 8, padding: '6px 8px', background: 'var(--paper-1)', borderLeft: '3px solid var(--accent-olive)', fontSize: 11, fontFamily: 'var(--font-sans)' }}>
                            {sweepStatusBanner}
                          </div>
                        )}

                        {/* SUB-PANEL OBSERVACIÓN DE RIESGO */}
                        {sweepRiskModalOpen && (
                          <div style={{ marginTop: 10, padding: 10, background: 'var(--paper-1)', border: '1px solid var(--accent-terracotta)', borderRadius: 2 }}>
                            <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 6, color: 'var(--accent-terracotta)' }}>
                              Observación de Riesgo ({sweepQueue.length} bolsas)
                            </div>
                            <select
                              className="inv-input"
                              style={{ fontSize: 11, minHeight: 32, marginBottom: 6 }}
                              value={sweepRiskType}
                              onChange={(e) => setSweepRiskType(e.target.value)}
                            >
                              <option value="micelio_debil">Micelio débil o lento</option>
                              <option value="humedad_baja">Sustrato seco / Humedad baja</option>
                              <option value="humedad_excesiva">Condensación / Humedad excesiva</option>
                              <option value="posible_contaminacion">Sospecha de contaminación</option>
                              <option value="fuga_filtro">Fuga o daño en filtro</option>
                              <option value="deformidad_primordio">Deformidad en primordios</option>
                              <option value="general">Otro riesgo</option>
                            </select>
                            <input
                              type="text"
                              className="inv-input"
                              placeholder="Detalle u observación..."
                              style={{ fontSize: 11, minHeight: 32, marginBottom: 8 }}
                              value={sweepRiskNota}
                              onChange={(e) => setSweepRiskNota(e.target.value)}
                            />
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                type="button"
                                className="inv-btn inv-btn-pri inv-btn-sm"
                                style={{ flex: 1 }}
                                onClick={() => handleApplySweepRisk(sweepRiskType, sweepRiskNota)}
                              >
                                Registrar Riesgo
                              </button>
                              <button
                                type="button"
                                className="inv-btn inv-btn-sec inv-btn-sm"
                                onClick={() => setSweepRiskModalOpen(false)}
                              >
                                Cancelar
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}

                {/* MODO RONDA: CARRUSEL Y ACCIONES CONTEXTUALES DE LOTE */}
                {qrScanMode === 'round' && currentLote ? (
                  <>
                    {/* NAVEGACIÓN SECUENCIAL DE LOTES (CARRUSEL DE SALA) */}
                    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:8,gap:8}}>
                      <button
                        type="button"
                        className="inv-btn inv-btn-sec inv-btn-sm"
                        style={{padding:'4px 8px',display:'flex',alignItems:'center',gap:4,fontSize:11}}
                        disabled={activeBatches.length<=1}
                        onClick={()=>{
                          const idx=activeBatches.findIndex(l=>l.id===currentLote.id);
                          const prevIdx=(idx-1+activeBatches.length)%activeBatches.length;
                          setQrSelectedLoteId(activeBatches[prevIdx]?.id);
                        }}
                        aria-label="Lote anterior"
                      >
                        <AppIcon name="chevron-left" size={12} /> Anterior
                      </button>
                      <span style={{fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-600)',fontWeight:600}}>
                        Lote {(activeBatches.findIndex(l=>l.id===currentLote.id)+1)||1} de {activeBatches.length||1}
                      </span>
                      <button
                        type="button"
                        className="inv-btn inv-btn-sec inv-btn-sm"
                        style={{padding:'4px 8px',display:'flex',alignItems:'center',gap:4,fontSize:11}}
                        disabled={activeBatches.length<=1}
                        onClick={()=>{
                          const idx=activeBatches.findIndex(l=>l.id===currentLote.id);
                          const nextIdx=(idx+1)%activeBatches.length;
                          setQrSelectedLoteId(activeBatches[nextIdx]?.id);
                        }}
                        aria-label="Siguiente lote"
                      >
                        Siguiente <AppIcon name="chevron-right" size={12} />
                      </button>
                    </div>

                    <div style={{padding:'10px 12px',background:'var(--paper-0)',border:'1px solid var(--border-hairline)',borderRadius:'var(--sim-radius-sm,2px)',marginBottom:12}}>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline'}}>
                        <strong style={{fontFamily:'var(--font-mono)',fontSize:13,color:'var(--ink-0)'}}>{currentLote.codigo}</strong>
                        <span style={{fontFamily:'var(--font-sans)',fontSize:11,color:'var(--ink-2)'}}>{currentLote.especie}</span>
                      </div>
                      <div style={{fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-2)',marginTop:4}}>
                        {currentSheet
                          ?`${currentSheet.stateLabel}${currentSheet.daysInStage!=null?` · día ${currentSheet.daysInStage}`:''} · ${currentSheet.bagsActive}/${currentSheet.bagsTotal} bolsas · ${currentSheet.room?currentSheet.room.name:'sin sala'}`
                          :`Estado: ${currentLote.estado} · ${currentLote.numBolsas||0} bolsas`}
                      </div>
                      {(scannedBag||qrScannedBagId)&&(
                        <div style={{fontFamily:'var(--font-mono)',fontSize:11,color:'var(--accent-olive)',marginTop:3}}>
                          Etiqueta leída: bolsa {scannedBag ? scannedBag.codigo : qrScannedBagId}
                        </div>
                      )}
                      {currentSheet&&currentSheet.blocks.length>0&&(
                        <div style={{fontFamily:'var(--font-sans)',fontSize:11,color:'var(--accent-terracotta)',marginTop:4}}>
                          {currentSheet.blocks.map(b=>b.detail).join(' · ')}
                        </div>
                      )}
                      {activeBatches.length>1&&(
                        <select
                          className="inv-input"
                          style={{marginTop:8,fontSize:11,minHeight:38}}
                          value={currentLote.id}
                          onChange={e=>setQrSelectedLoteId(e.target.value)}
                          aria-label="Cambiar lote activo"
                        >
                          {activeBatches.map(l=>(
                            <option key={l.id} value={l.id}>{l.codigo} — {l.especie} ({l.estado})</option>
                          ))}
                        </select>
                      )}
                    </div>

                    {/* SELECTOR DE AVANCE DE COLONIZACIÓN (ESCALA FINA 10% A 100%)
                        Sólo cuando el estado del lote admite registrar colonización:
                        en enfriamiento o en descanso este control no significa nada. */}
                    <div style={{marginBottom:12,display:(!currentSheet||currentSheet.actions.some(a=>a.action==='colonization'))?'block':'none'}}>
                      <ColonizationScaleSelector
                        value={(()=>{
                          const b=bitBolsas.filter(x=>x.loteId===currentLote.id);
                          if(!b.length) return 0;
                          const avgPct=b.reduce((acc,cur)=>acc+(cur.colonizationPct||(cur.col100?100:cur.col50?50:cur.col25?25:0)),0)/b.length;
                          return Math.round(avgPct/10)*10 || (b.some(x=>x.col100)?100:b.some(x=>x.col50)?50:b.some(x=>x.col25)?25:10);
                        })()}
                        onChange={pct=>{
                          const today=new Date().toISOString().split('T')[0];
                          const loteBolsas=bitBolsas.filter(b=>b.loteId===currentLote.id);
                          if(!loteBolsas.every(b=>{
                            const up={};
                            if(pct>=25&&!b.col25) up.col25=today;
                            if(pct>=50&&!b.col50) up.col50=today;
                            if(pct>=100&&!b.col100) up.col100=today;
                            up.colonizationPct=pct;
                            return updateBitBolsa(b.id,up);
                          })) return;
                          if(pct>=100&&workflow?.canTransition(loteLifecycleState(currentLote),'fruiting')){
                            requestLotTransition(currentLote,'fruiting');
                          }
                          setNoticeDlg({
                            title:'Avance registrado',
                            msg:`Se registró ${pct}% de colonización en las bolsas del lote ${currentLote.codigo}.`
                          });
                        }}
                        onQuickAction={act=>{
                          const today=new Date().toISOString().split('T')[0];
                          if(act==='primordios'){

                            const loteBolsas=bitBolsas.filter(b=>b.loteId===currentLote.id);
                            if(!loteBolsas.every(b=>{
                              return updateBitBolsa(b.id,{col100:b.col100||today,colonizationPct:100});
                            })) return;
                            const aFruct=workflow?.canTransition(loteLifecycleState(currentLote),'fruiting')&&requestLotTransition(currentLote,'fruiting');
                            setNoticeDlg({title:'Primordios confirmados',msg:aFruct?`Lote ${currentLote.codigo}: paso a fructificación registrado.`:`Primordios registrados en ${currentLote.codigo}. La etapa no cambió.`});
                          } else if(act==='riego'){
                            setNoticeDlg({title:'Riego y Humedad OK',msg:`Verificación de humedad y niebla registrada para ${currentLote.codigo}.`});
                          } else if(act==='ventilacion'){
                            setNoticeDlg({title:'Ventilación activada',msg:`Ciclo de extracción y renovación de aire verificado para ${currentLote.codigo}.`});
                          }
                        }}
                      />
                    </div>

                    <div style={{display:'flex',flexDirection:'column',gap:8}} data-testid="qr-contextual-actions">
                      {currentSheet&&(
                        <div style={{fontFamily:'var(--font-mono)',fontSize:11,letterSpacing:'.08em',textTransform:'uppercase',color:'var(--ink-2)'}}>
                          Acciones válidas en {currentSheet.stateLabel.toLowerCase()}
                        </div>
                      )}
                      {(currentSheet ? currentSheet.actions.filter(a=>!['inspection','riego','contamination','harvest'].includes(a.action)) : []).map((a,i)=>(
                        <button
                          key={a.action}
                          type="button"
                          data-action={a.action}
                          disabled={Boolean(a.blockedBy)}
                          title={a.blockedBy?`Bloqueado por: ${a.blockedBy}`:(a.requires&&a.requires.length?`Pide: ${a.requires.join(', ')}`:undefined)}
                          style={{minHeight:48,cursor:a.blockedBy?'not-allowed':'pointer',opacity:a.blockedBy?0.5:1,
                            background:a.action==='contamination'?'var(--accent-terracotta-dim)':(i===0?'var(--accent-olive)':'var(--paper-0)'),
                            color:a.action==='contamination'?'var(--accent-terracotta)':(i===0?'var(--paper-0)':'var(--ink-0)'),
                            border:`1px solid ${a.action==='contamination'?'var(--accent-terracotta)':(i===0?'var(--accent-olive)':'var(--border-hairline)')}`,
                            borderRadius:'var(--radius-md,3px)',fontFamily:'var(--font-sans)',fontSize:16,fontWeight:i===0?700:600,
                            display:'flex',alignItems:'center',justifyContent:'center',gap:8}}
                          onClick={()=>{
                            setShowQrSheet(false);
                            runBatchAction(a.action,currentLote,currentSheet);
                          }}
                        >
                          {a.action==='harvest'&&<AppIcon name="harvest" size={15} color="var(--paper-0)" />}
                          {a.action==='contamination'&&<AppIcon name="alert" size={14} color="var(--accent-terracotta)" />}
                          {a.label}
                        </button>
                      ))}

                      {/* REPORTAR EVENTO — se atribuye al operador con sesión activa;
                          no requiere ni habilita nada en la ficha pública (trace.html). */}
                      {renderQrCaptures(currentLote,scannedBag,currentSheet)}
                      <div style={{fontFamily:'var(--font-mono)',fontSize:11,letterSpacing:'.08em',textTransform:'uppercase',color:'var(--ink-2)',marginTop:4}}>
                        Siempre disponible
                      </div>
                      <button
                        type="button"
                        style={{minHeight:44,cursor:'pointer',background:'var(--paper-0)',color:'var(--ink-0)',border:'1px solid var(--border-hairline)',borderRadius:'var(--radius-md,3px)',fontFamily:'var(--font-sans)',fontSize:12,fontWeight:600,display:'flex',alignItems:'center',justifyContent:'center',gap:8}}
                        onClick={()=>{
                          setShowQrSheet(false);
                          goTab('control');
                        }}
                      >
                        <AppIcon name="temp" size={14} color="var(--ink-0)" /> Registrar Clima / Sala
                      </button>
                      <button
                        type="button"
                        style={{minHeight:44,cursor:'pointer',background:'var(--accent-terracotta-dim)',color:'var(--accent-terracotta)',border:'1px solid var(--accent-terracotta)',borderRadius:'var(--radius-md,3px)',fontFamily:'var(--font-sans)',fontSize:12,fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center',gap:8}}
                        onClick={()=>{
                          setShowQrSheet(false);
                          openContaminationTriage(currentLote.id);
                        }}
                      >
                        <AppIcon name="alert" size={14} color="var(--accent-terracotta)" /> Reportar Contaminación / Merma
                      </button>
                      <button
                        type="button"
                        style={{minHeight:44,cursor:'pointer',background:'var(--paper-0)',color:'var(--ink-0)',border:'1px solid var(--border-hairline)',borderRadius:'var(--radius-md,3px)',fontFamily:'var(--font-sans)',fontSize:12,fontWeight:600,display:'flex',alignItems:'center',justifyContent:'center',gap:8}}
                        onClick={()=>{
                          setThermalLote(currentLote);
                          setThermalBagEnd(currentLote.numBolsas||12);
                          setThermalScope('all');
                          setShowQrSheet(false);
                          setShowThermalModal(true);
                        }}
                      >
                        <AppIcon name="print" size={14} style={{marginRight:6}} /> Imprimir Etiquetas Térmicas (50×30 / 40×30)
                      </button>
                      <button
                        type="button"
                        style={{minHeight:44,cursor:'pointer',background:'var(--paper-0)',color:'var(--ink-1)',border:'1px solid var(--border-hairline)',borderRadius:'var(--radius-md,3px)',fontFamily:'var(--font-sans)',fontSize:12,fontWeight:600,display:'flex',alignItems:'center',justifyContent:'center',gap:8}}
                        onClick={()=>{
                          setShowQrSheet(false);
                          setPublicTraceModalLoteId(currentLote.id);
                        }}
                      >
                        <AppIcon name="globe" size={14} color="var(--moss-700)" /> Ver Ficha Pública QR (Trazabilidad)
                      </button>
                    </div>
                  </>
                ) : (qrScanMode === 'round' ? (
                  <div style={{textAlign:'center',padding:'16px 0',fontFamily:'var(--font-sans)',fontSize:12,color:'var(--ink-2)'}}>
                    No hay lotes activos registrados para escanear.
                  </div>
                ) : null)}
            </AccessibleModal>
          );
        })()}

        {showThermalModal && thermalLote && <ThermalLabelModal
          setShowThermalModal={setShowThermalModal}
          thermalLote={thermalLote}
          thermalSize={thermalSize}
          setThermalSize={setThermalSize}
          thermalScope={thermalScope}
          setThermalScope={setThermalScope}
          thermalBagStart={thermalBagStart}
          setThermalBagStart={setThermalBagStart}
          thermalBagEnd={thermalBagEnd}
          setThermalBagEnd={setThermalBagEnd}
          thermalCosechaItem={thermalCosechaItem}
          setNoticeDlg={setNoticeDlg}
          SPP_CODE={SPP_CODE}
        />}

        {selectedTrial&&<aside className="prototype-panel" aria-label="Ensayo seleccionado"><p>Próximo lote: {selectedTrial.title} · {selectedTrial.label}. La receta debe coincidir con la copia del plan.</p><button type="button" className="inv-btn inv-btn-sec" onClick={()=>setSelectedTrial(null)}>Desvincular próximo lote</button></aside>}
        {releaseBatchId&&bitLotes.find(l=>l.id===releaseBatchId)&&<PrototypeReleaseDialog lote={bitLotes.find(l=>l.id===releaseBatchId)} onClose={()=>setReleaseBatchId(null)} onAuthorize={authorizePrototypePreparation}/>}
        {showProdLaunchModal && prodLaunchForm && <ProductionLaunchModal
          ROOMS_CONFIG={ROOMS_CONFIG}
          setShowProdLaunchModal={setShowProdLaunchModal}
          prodLaunchForm={prodLaunchForm}
          setProdLaunchForm={setProdLaunchForm}
          bitLotes={bitLotes}
          launching={launching}
          procedenciaHumedades={procedenciaHumedades}
          ejecutarLanzamientoProduccion={ejecutarLanzamientoProduccion}
        />}

        {showTastingModal && <TastingModal
          setShowTastingModal={setShowTastingModal}
          tastingSpeciesKey={tastingSpeciesKey}
        />}

        {showEsp32ConfigModal && <Esp32ConfigModal
          setShowEsp32ConfigModal={setShowEsp32ConfigModal}
          ROOMS_CONFIG={ROOMS_CONFIG}
          selectedClimateRoom={selectedClimateRoom}
          setNoticeDlg={setNoticeDlg}
        />}

        {/* Modal: Simulador Cinético de Autoclave All American (Altitud Tenjo) */}
        {showAutoclaveModal && <AutoclaveModal
          setShowAutoclaveModal={setShowAutoclaveModal}
          autoclaveHoldMin={autoclaveHoldMin}
          setAutoclaveHoldMin={setAutoclaveHoldMin}
          autoclaveGaugePsi={autoclaveGaugePsi}
          setAutoclaveGaugePsi={setAutoclaveGaugePsi}
          autoclaveBagKg={autoclaveBagKg}
          setAutoclaveBagKg={setAutoclaveBagKg}
          autoclaveMoisturePct={autoclaveMoisturePct}
          setAutoclaveMoisturePct={setAutoclaveMoisturePct}
        />}

        {/* Modal: Matriz de Co-Cultivo e Intersección Climática */}
        {showCoCultivationModal && <CoCultivationModal
          setShowCoCultivationModal={setShowCoCultivationModal}
          coCultSelectedSpecies={coCultSelectedSpecies}
          setCoCultSelectedSpecies={setCoCultSelectedSpecies}
        />}

        {/* Modal: Fisiología Poscosecha & Cadena de Frío */}
        {showPostHarvestModal && <PostHarvestModal
          setShowPostHarvestModal={setShowPostHarvestModal}
          postHarvestSelectedSpecies={postHarvestSelectedSpecies}
          setPostHarvestSelectedSpecies={setPostHarvestSelectedSpecies}
          postHarvestTemp={postHarvestTemp}
          setPostHarvestTemp={setPostHarvestTemp}
          postHarvestRh={postHarvestRh}
          setPostHarvestRh={setPostHarvestRh}
          postHarvestBatchKg={postHarvestBatchKg}
          setPostHarvestBatchKg={setPostHarvestBatchKg}
          postHarvestPackaged={postHarvestPackaged}
          setPostHarvestPackaged={setPostHarvestPackaged}
        />}

        {showTriageModal && (() => {
          const currentLote = bitLotes.find(l => l.id === triageLoteId) || bitLotes[0];
          const cw = typeof window !== 'undefined' ? window.SetasContaminationWorkflow : null;
          const pathogens = cw?.PATHOGENS_CATALOG || {
            trichoderma: { id: 'trichoderma', commonName: 'Moho Verde', scientific: 'Trichoderma spp.', dangerLevel: 'critical', biosecurityProtocol: ['Apagar ventilación forzada FAE inmediatamente.', 'Pulverizar alcohol al 70% o solución clorada suavemente.', 'Embolsar herméticamente antes de mover.'] },
            neurospora: { id: 'neurospora', commonName: 'Moho Naranja del Pan', scientific: 'Neurospora sitophila', dangerLevel: 'critical', biosecurityProtocol: ['Aislamiento inmediato. No abrir ni apretar la bolsa.', 'Esterilizar o incinerar el material descartado.'] },
            cobweb: { id: 'cobweb', commonName: 'Moho Telaraña', scientific: 'Dactylium dendroides', dangerLevel: 'high', biosecurityProtocol: ['Cubrir con sal marina fina (salting) antes de retirar.', 'Reducir HR a 82-84% y ventilar suavemente.'] },
            bacillus: { id: 'bacillus', commonName: 'Grano Húmedo / Bacteriosis', scientific: 'Bacillus subtilis', dangerLevel: 'medium', biosecurityProtocol: ['Descartar bolsas afectadas.', 'Revisar F₀ de esterilización y remojo previo de 12 horas.'] },
            mycogone: { id: 'mycogone', commonName: 'Burbuja Húmeda', scientific: 'Mycogone perniciosa', dangerLevel: 'high', biosecurityProtocol: ['Cubrir con alcohol al 70% o yodo al 1%.', 'Retirar en bolsa sellada.'] }
          };

          const selectedPathogen = pathogens[triagePathogenKey] || pathogens.trichoderma;
          const totalBags = currentLote ? (Number(currentLote.numBolsas) || 12) : 12;
          const lossCalc = cw
            ? cw.calculateContaminationLoss({ batch: currentLote, affectedBags: triageAffectedBags, totalBags })
            : {
                totalBags,
                affectedBags: triageAffectedBags,
                healthyBags: Math.max(0, totalBags - triageAffectedBags),
                lossPct: Math.round((triageAffectedBags / totalBags) * 100),
                lossCostCop: triageAffectedBags * (currentLote?.costoBolsa || (currentLote?.costoIngKg ? Math.round(currentLote.costoIngKg * (currentLote.pesoHumedo || 2)) : 3500)),
                suggestedAction: triageAffectedBags / totalBags >= 0.5 ? 'discard' : triageAffectedBags / totalBags >= 0.2 ? 'quarantine' : 'isolate_bags',
                severity: triageAffectedBags / totalBags >= 0.2 ? 'critical' : 'warning'
              };

          const handleConfirmTriage = () => {
            if (!currentLote) return;
            const currentLifecycle = loteLifecycleState(currentLote);
            const targetState = cw
              ? cw.determineTargetLifecycleState(currentLifecycle, triageDecision, lossCalc.lossPct)
              : (triageDecision === 'discard' ? 'discarded' : triageDecision === 'quarantine' ? 'quarantine' : currentLifecycle);

            // Si la máquina de estados no permite el salto (p. ej. incubación →
            // descartado), no se escribe nada: marcar el lote en el teléfono y
            // encolar una transición que el servidor rechaza deja el lote
            // descartado aquí y activo allá.
            const changesState = targetState !== currentLifecycle;
            if (changesState && !(workflow && workflow.canTransition(currentLifecycle, targetState))) {
              setNoticeDlg({
                title: 'Transición no permitida',
                msg: `Un lote en ${lifecycleLabel[currentLifecycle] || currentLifecycle} no puede pasar directamente a ${lifecycleLabel[targetState] || targetState}. ${targetState === 'discarded' ? 'Trasladarlo primero a cuarentena y descartarlo desde allí.' : 'Revisar el estado del lote.'}`
              });
              return;
            }

            const contamEvent = cw
              ? cw.buildContaminationEvent({
                  batchId: currentLote.id,
                  pathogenKey: triagePathogenKey,
                  affectedBags: triageAffectedBags,
                  totalBags,
                  location: triageLocation || currentLote.sala || 'Sala 1',
                  decision: triageDecision,
                  operatorId: currentLote.operador || 'operador-local',
                  notes: triageNotes,
                  lossCostCop: lossCalc.lossCostCop
                })
              : {
                  type: 'contamination_incident',
                  batchId: currentLote.id,
                  pathogenId: triagePathogenKey,
                  pathogenName: selectedPathogen.commonName,
                  affectedBags: triageAffectedBags,
                  totalBags,
                  lossPct: lossCalc.lossPct,
                  lossCostCop: lossCalc.lossCostCop,
                  location: triageLocation,
                  decision: triageDecision,
                  operatorId: currentLote.operador || 'operador-local',
                  at: new Date().toISOString()
                };

            let transitionEvt = null;
            if (changesState) {
              transitionEvt = workflow.transitionEvent({
                batchId: currentLote.id,
                from: currentLifecycle,
                to: targetState,
                operatorId: currentLote.operador || 'operador-local',
                reason: `Contaminación por ${selectedPathogen.commonName} (${lossCalc.lossPct}% afectación, decisión: ${triageDecision})`
              });
            }

            // Sólo bolsas aún sanas: las ya contaminadas de un reporte anterior no
            // cuentan como nuevas, o un segundo reporte re-marcaría las mismas.
            const loteBags = bitBolsas.filter(b => b.loteId === currentLote.id && b.estado !== 'descartada' && b.estado !== 'contaminada');
            const bagsToMark = loteBags.slice(0, triageAffectedBags);
            // Las bolsas afectadas quedan contaminadas aunque la decisión sea
            // descartar: el descarte lo registra la transición del lote. Marcarlas
            // 'descartada' sacaba justo estas bolsas del % de contaminación.
            bagsToMark.forEach(b => {
              updateBitBolsa(b.id, {
                estado: 'contaminada',
                obs: `[Bioseguridad] ${selectedPathogen.commonName}: ${triageDecision}. ${triageNotes}`
              });
            });

            const updatedEvents = [
              ...(currentLote.lifecycleEvents || []),
              contamEvent,
              ...(transitionEvt ? [transitionEvt] : [])
            ];

            // La etapa (cuarentena o descarte) pasa por requestLotTransition: con
            // sesión la acepta el servidor; escribir `estado` aquí dejaba el lote
            // en cuarentena en el teléfono y activo en el servidor.
            const loteConEventos = { ...currentLote, lifecycleEvents: updatedEvents };
            updateBitLote(currentLote.id, {
              numBolsas: lossCalc.healthyBags,
              lifecycleEvents: updatedEvents
            });
            if (changesState) {
              requestLotTransition(loteConEventos, targetState, { from: currentLifecycle, logged: true });
            }

            setShowTriageModal(false);
            setNoticeDlg({
              title: 'Bioseguridad Aplicada',
              msg: `Lote ${currentLote.codigo}: ${triageAffectedBags} bolsas retiradas. Merma: ${lossCalc.lossPct}%. Pérdida estimada: $${lossCalc.lossCostCop.toLocaleString('es-CO')} COP. Nuevo estado: ${targetState.toUpperCase()}.`
            });
          };

          return (
            <AccessibleModal
              label="Triaje de Bioseguridad y Contaminación"
              onClose={() => setShowTriageModal(false)}
            >
              <div className="biosecurity-triage-modal" data-testid="biosecurity-triage-modal" onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent-terracotta)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      Gestión Fitosanitaria · Tenjo 2.587 msnm
                    </div>
                    <h2 style={{ margin: '2px 0 0', fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--ink-0)' }}>
                      <AppIcon name="trace" size={14} style={{marginRight:6}} /> Triaje de Bioseguridad & Cuarentena
                    </h2>
                  </div>
                  <button
                    type="button"
                    style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--ink-2)' }}
                    onClick={() => setShowTriageModal(false)}
                    aria-label="Cerrar triaje de bioseguridad"
                  >
                    ×
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div>
                    <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-1)', marginBottom: 3 }}>
                      Lote Afectado
                    </label>
                    <select
                      style={{ width: '100%', padding: '7px 8px', fontFamily: 'var(--font-sans)', fontSize: 12, border: '1px solid var(--border-hairline)', borderRadius: 'var(--sim-radius-sm)' }}
                      value={currentLote?.id || ''}
                      onChange={e => {
                        setTriageLoteId(e.target.value);
                        setTriageAffectedBags(1);
                      }}
                    >
                      {bitLotes.filter(l => !['completado', 'descartado'].includes(l.estado)).map(l => (
                        <option key={l.id} value={l.id}>{l.codigo} — {l.especie} ({l.numBolsas} bolsas)</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-1)', marginBottom: 3 }}>
                      Ubicación / Sala
                    </label>
                    <input
                      type="text"
                      style={{ width: '100%', padding: '6px 8px', fontFamily: 'var(--font-sans)', fontSize: 12, border: '1px solid var(--border-hairline)', borderRadius: 'var(--sim-radius-sm)' }}
                      value={triageLocation}
                      onChange={e => setTriageLocation(e.target.value)}
                      placeholder="Ej: Estantería B · Nivel 2"
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-1)', marginBottom: 6 }}>
                    Patógeno Sospechoso / Diagnóstico
                  </label>
                  <div className="triage-pathogen-grid">
                    {Object.values(pathogens).map(p => {
                      const isSelected = triagePathogenKey === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          className={`triage-pathogen-card ${isSelected ? 'is-selected' : ''}`}
                          onClick={() => setTriagePathogenKey(p.id)}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontFamily: 'var(--font-sans)', fontSize: 11, fontWeight: 700, color: 'var(--ink-0)' }}>
                              {p.commonName}
                            </span>
                            <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', padding: '1px 4px', borderRadius: 2, background: p.dangerLevel === 'critical' ? 'var(--accent-terracotta-dim)' : 'var(--status-warn-bg)', color: p.dangerLevel === 'critical' ? 'var(--accent-terracotta)' : 'var(--status-warn-text)' }}>
                              {p.dangerLevel === 'critical' ? 'Crítico' : p.dangerLevel === 'high' ? 'Alto' : 'Medio'}
                            </span>
                          </div>
                          <div style={{ fontStyle: 'italic', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>
                            {p.scientific}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--paper-1)', border: '1px solid var(--border-hairline)', borderRadius: 'var(--sim-radius-sm)', padding: '10px 14px' }}>
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--ink-0)' }}>
                      Bolsas con Síntomas Visibles
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--ink-2)' }}>
                      Total de bolsas en el lote: {totalBags}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button
                      type="button"
                      className="inv-btn inv-btn-sec"
                      style={{ minWidth: 32, minHeight: 32, padding: 0 }}
                      onClick={() => setTriageAffectedBags(prev => Math.max(1, prev - 1))}
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min="1"
                      max={totalBags}
                      style={{ width: 44, textAlign: 'center', padding: '5px 2px', fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, border: '1px solid var(--border-hairline)', borderRadius: 'var(--sim-radius-sm)' }}
                      value={triageAffectedBags}
                      onChange={e => {
                        const val = parseInt(e.target.value, 10);
                        if (!isNaN(val)) setTriageAffectedBags(Math.max(1, Math.min(totalBags, val)));
                      }}
                    />
                    <button
                      type="button"
                      className="inv-btn inv-btn-sec"
                      style={{ minWidth: 32, minHeight: 32, padding: 0 }}
                      onClick={() => setTriageAffectedBags(prev => Math.min(totalBags, prev + 1))}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="triage-impact-grid">
                  <div className="triage-impact-item">
                    <span className="triage-impact-label">Merma Lote</span>
                    <span className="triage-impact-val" style={{ color: lossCalc.lossPct >= 20 ? 'var(--accent-terracotta)' : 'inherit' }}>
                      {lossCalc.lossPct}%
                    </span>
                  </div>
                  <div className="triage-impact-item">
                    <span className="triage-impact-label">Pérdida ($ COP)</span>
                    <span className="triage-impact-val" style={{ color: 'var(--accent-terracotta)' }}>
                      ${lossCalc.lossCostCop.toLocaleString('es-CO')}
                    </span>
                  </div>
                  <div className="triage-impact-item">
                    <span className="triage-impact-label">Bolsas Sanas</span>
                    <span className="triage-impact-val" style={{ color: 'var(--moss-800)' }}>
                      {lossCalc.healthyBags} / {totalBags}
                    </span>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-1)', marginBottom: 6 }}>
                    Decisión Operativa & Destino del Lote
                  </label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label className={`triage-decision-option ${triageDecision === 'isolate_bags' ? 'is-selected' : ''}`}>
                      <input
                        type="radio"
                        name="triageDecision"
                        value="isolate_bags"
                        checked={triageDecision === 'isolate_bags'}
                        onChange={() => setTriageDecision('isolate_bags')}
                      />
                      <span>
                        <strong>Extracción Quirúrgica:</strong> Descartar las {triageAffectedBags} bolsas y mantener el resto del lote en {currentLote?.estado || 'producción'}.
                      </span>
                    </label>
                    <label className={`triage-decision-option ${triageDecision === 'quarantine' ? 'is-selected' : ''}`}>
                      <input
                        type="radio"
                        name="triageDecision"
                        value="quarantine"
                        checked={triageDecision === 'quarantine'}
                        onChange={() => setTriageDecision('quarantine')}
                      />
                      <span>
                        <strong>Traslado a Cuarentena:</strong> Mover el lote completo a Sala de Cuarentena (cambio formal a <code>quarantine</code>).
                      </span>
                    </label>
                    <label className={`triage-decision-option ${triageDecision === 'discard' ? 'is-selected' : ''}`}>
                      <input
                        type="radio"
                        name="triageDecision"
                        value="discard"
                        checked={triageDecision === 'discard'}
                        onChange={() => setTriageDecision('discard')}
                      />
                      <span>
                        <strong>Descarte Total:</strong> Pérdida irreparable del lote (cambio formal a <code>discarded</code>).
                      </span>
                    </label>
                  </div>
                </div>

                <div className="triage-protocol-banner">
                  <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <AppIcon name="alert" size={14} color="var(--status-error)" style={{marginRight:6}} /> Protocolo Inmediato de Bioseguridad: {selectedPathogen.commonName}
                  </div>
                  <ul className="triage-protocol-list">
                    {selectedPathogen.biosecurityProtocol.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-1)', marginBottom: 3 }}>
                    Observaciones de Campo
                  </label>
                  <input
                    type="text"
                    style={{ width: '100%', padding: '6px 8px', fontFamily: 'var(--font-sans)', fontSize: 12, border: '1px solid var(--border-hairline)', borderRadius: 'var(--sim-radius-sm)' }}
                    value={triageNotes}
                    onChange={e => setTriageNotes(e.target.value)}
                    placeholder="Detalles sobre olor, avance de la mancha o causa probable..."
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-hairline)', paddingTop: 12, flexWrap: 'wrap', gap: 8 }}>
                  <button
                    type="button"
                    className="inv-btn inv-btn-sec"
                    style={{ fontSize: 11, display: 'flex', alignItems: 'center', gap: 6 }}
                    onClick={() => {
                      if (currentLote) {
                        setDiagLoteId(currentLote.id);
                        const b = bitBolsas.find(x => x.loteId === currentLote.id && x.estado !== 'descartada');
                        setDiagBolsaId(b?.id || '');
                        setDiagImageBase64('');
                        setDiagResult(null);
                        setDiagError('');
                        setDiagNotes('');
                        setShowTriageModal(false);
                        setShowDiagModal(true);
                      }
                    }}
                  >
                    <AppIcon name="camera" size={14} style={{marginRight:6}} /> Diagnosticar con Cámara IA Gemini
                  </button>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="inv-btn inv-btn-sec"
                      onClick={() => setShowTriageModal(false)}
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      className="inv-btn inv-btn-pri"
                      style={{ background: 'var(--accent-terracotta)', borderColor: 'var(--accent-terracotta)' }}
                      onClick={handleConfirmTriage}
                    >
                      <AppIcon name="trace" size={14} style={{marginRight:6}} /> Confirmar & Aplicar Bioseguridad
                    </button>
                  </div>
                </div>
              </div>
            </AccessibleModal>
          );
        })()}

        {showBatchSheetModal && batchSheetModalLote && (
          <BatchSheetModal
            isOpen={showBatchSheetModal}
            onClose={() => { setShowBatchSheetModal(false); setBatchSheetModalLote(null); }}
            lote={bitLotes.find(l=>l.id===batchSheetModalLote.id)||batchSheetModalLote}
          />
        )}

        {showDiagModal && (() => {
          const currentLote = bitLotes.find(l => l.id === diagLoteId) || bitLotes[0];
          const bolsasDelLote = currentLote ? bitBolsas.filter(b => b.loteId === currentLote.id) : [];
          const currentBolsa = bolsasDelLote.find(b => b.id === diagBolsaId) || bolsasDelLote[0];

          const handleFileSelect = async (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            if (file.size > 10 * 1024 * 1024) {
              setDiagError('La imagen supera los 10 MB. Comprimirla o tomar una foto de menor resolución.');
              return;
            }
            try {
              const b64 = await fileToBase64(file);
              setDiagImageBase64(b64);
              setDiagImageMime(file.type || 'image/jpeg');
              setDiagError('');
              setDiagResult(null);
            } catch (err) {
              setDiagError('Error al cargar la fotografía.');
            }
          };

          const handleRunDiagnosis = async () => {
            if (!diagImageBase64) {
              setDiagError('Seleccionar o tomar una fotografía primero.');
              return;
            }
            setDiagRunning(true);
            setDiagError('');
            try {
              if (window.SetasAI && typeof window.SetasAI.diagnoseContaminationImage === 'function') {
                const diag = await window.SetasAI.diagnoseContaminationImage({
                  base64Data: diagImageBase64,
                  mimeType: diagImageMime,
                  speciesName: currentLote?.especie || '',
                  stage: currentLote?.estado || '',
                  roomName: currentLote?.sala || '',
                  notes: diagNotes
                });
                setDiagResult(diag);
                setDiagRunning(false);
                return;
              }
              if (window.claude && typeof window.claude.complete === 'function') {
                const prompt = `Eres el experto micólogo de Setas de la Peña en Tenjo. Analiza esta foto de una bolsa de cultivo de ${currentLote?.especie || 'hongos'}. Emite un JSON estricto: {"patogeno":"nombre","tipo":"hongo_competidor|moho_parasito|bacteria|micelio_sano|estres_ambiental","urgencia":"critica|alta|media|baja|ninguna","confianza":"alta|media|bajo","descripcion_visual":"...","accion_recomendada":"...","posible_causa":"...","estado_bolsa_sugerido":"contaminada|dudosa|descartada|sana"}`;
                const fileBlock = { type: 'image', source: { type: 'base64', media_type: diagImageMime, data: diagImageBase64 } };
                const resp = await window.claude.complete({
                  messages: [{ role: 'user', content: [fileBlock, { type: 'text', text: prompt }] }]
                });
                setDiagResult(extraerJSON(resp));
                setDiagRunning(false);
                return;
              }
              throw new Error('Servicio de IA no configurado en este navegador.');
            } catch (err) {
              setDiagError(err.message || 'No se pudo completar el diagnóstico.');
              setDiagRunning(false);
            }
          };

          const handleApplyVerdict = () => {
            if (!currentBolsa || !diagResult) return;
            const nuevoEstado = diagResult.estado_bolsa_sugerido || 'contaminada';
            const anotacion = `[IA Gemini] ${diagResult.patogeno} (${diagResult.urgencia}): ${diagResult.accion_recomendada}`;
            const obsFinal = currentBolsa.obs ? `${currentBolsa.obs} · ${anotacion}` : anotacion;

            updateBitBolsa(currentBolsa.id, {
              estado: nuevoEstado,
              obs: obsFinal
            });

            if (workflow && currentLote) {
              const fromState = loteLifecycleState(currentLote);
              const contBags = bolsasDelLote.filter(b => b.id !== currentBolsa.id && b.estado === 'contaminada').length + (nuevoEstado === 'contaminada' ? 1 : 0);
              const contPct = bolsasDelLote.length ? Math.round((contBags / bolsasDelLote.length) * 100) : 0;
              
              // Sólo cuarentena puede ir a descartado; desde las demás etapas la
              // contaminación masiva lleva a cuarentena. Sin esta elección,
              // transitionEvent lanzaba y el modal quedaba abierto.
              const massTarget = contPct < 50 ? null
                : workflow.canTransition(fromState, 'discarded') ? 'discarded'
                : workflow.canTransition(fromState, 'quarantine') ? 'quarantine'
                : null;
              if (massTarget) {
                const evt = workflow.transitionEvent({
                  batchId: currentLote.id,
                  from: fromState,
                  to: massTarget,
                  operatorId: currentLote.operador || 'operador-local',
                  reason: `Contaminación masiva detectada por IA: ${diagResult.patogeno} (${contPct}%)`
                });
                // El descarte se encola como cualquier otra transición. Escribir
                // lifecycleState aquí lo rechazaban las reglas, y como
                // updateBitLote guarda primero en local y sincroniza después, el
                // fallo aterrizaba en un aviso lateral: el lote se veía
                // descartado en el teléfono y seguía activo en el servidor, donde
                // otro operario lo encontraba disponible.
                const conEvento = { ...currentLote, lifecycleEvents: [...(currentLote.lifecycleEvents || []), evt] };
                updateBitLote(currentLote.id, { lifecycleEvents: conEvento.lifecycleEvents });
                requestLotTransition(conEvento, massTarget, { from: fromState, logged: true });
              }
            }

            setShowDiagModal(false);
            setNoticeDlg({
              title: 'Dictamen Aplicado',
              msg: `Bolsa ${currentBolsa.codigo} actualizada a estado: ${nuevoEstado.toUpperCase()}. ${diagResult.accion_recomendada}`
            });
          };

          return (
            <div className="inv-modal-bg" style={{zIndex:'var(--z-modal-system)'}} onClick={()=>setShowDiagModal(false)}>
              <div className="os-diag-modal" data-testid="ai-contamination-diagnosis-modal" onClick={e=>e.stopPropagation()}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
                  <div>
                    <div style={{fontFamily:'var(--font-mono)',fontSize:11,color:'var(--accent-terracotta)',textTransform:'uppercase',letterSpacing:'0.06em'}}>
                      Microbiología & Sanidad · Setas OS
                    </div>
                    <h2 style={{margin:'2px 0 0',fontFamily:'var(--font-display)',fontSize:18,color:'var(--ink-0)'}}>
                      <AppIcon name="scan" size={14} style={{marginRight:6}} /> Diagnóstico Visual de Contaminaciones
                    </h2>
                  </div>
                  <button
                    type="button"
                    style={{background:'none',border:'none',fontSize:20,cursor:'pointer',color:'var(--ink-2)'}}
                    onClick={()=>setShowDiagModal(false)}
                    aria-label="Cerrar diagnóstico"
                  >
                    ×
                  </button>
                </div>

                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:12}}>
                  <div>
                    <label style={{display:'block',fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)',marginBottom:2}}>Lote</label>
                    <select
                      style={{width:'100%',padding:'6px 8px',fontFamily:'var(--font-sans)',fontSize:12,border:'1px solid var(--border-hairline)',borderRadius:'var(--sim-radius-sm)'}}
                      value={currentLote?.id||''}
                      onChange={e=>{
                        setDiagLoteId(e.target.value);
                        const b=bitBolsas.find(x=>x.loteId===e.target.value);
                        setDiagBolsaId(b?.id||'');
                        setDiagResult(null);
                      }}
                    >
                      {bitLotes.map(l=><option key={l.id} value={l.id}>{l.codigo} — {l.especie}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{display:'block',fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)',marginBottom:2}}>Bolsa Específica</label>
                    <select
                      style={{width:'100%',padding:'6px 8px',fontFamily:'var(--font-sans)',fontSize:12,border:'1px solid var(--border-hairline)',borderRadius:'var(--sim-radius-sm)'}}
                      value={currentBolsa?.id||''}
                      onChange={e=>setDiagBolsaId(e.target.value)}
                    >
                      {bolsasDelLote.map(b=><option key={b.id} value={b.id}>{b.codigo} ({b.estado})</option>)}
                    </select>
                  </div>
                </div>

                <div style={{marginBottom:12}}>
                  <label style={{display:'block',fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)',marginBottom:4}}>Fotografía de la Bolsa / Síntoma</label>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    style={{fontFamily:'var(--font-sans)',fontSize:12,width:'100%'}}
                    onChange={handleFileSelect}
                  />
                  {diagImageBase64 && (
                    <img
                      src={`data:${diagImageMime};base64,${diagImageBase64}`}
                      alt="Muestra de bolsa"
                      className="os-diag-preview"
                    />
                  )}
                </div>

                <div style={{marginBottom:12}}>
                  <label style={{display:'block',fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)',marginBottom:2}}>Observaciones del Operario (opcional)</label>
                  <input
                    type="text"
                    placeholder="Ej. Olor agrio, manchas circulares, 3 días de incubación..."
                    style={{width:'100%',boxSizing:'border-box',padding:'6px 8px',fontFamily:'var(--font-sans)',fontSize:12,border:'1px solid var(--border-hairline)',borderRadius:'var(--sim-radius-sm)'}}
                    value={diagNotes}
                    onChange={e=>setDiagNotes(e.target.value)}
                  />
                </div>

                {diagError && (
                  <div style={{padding:'8px 12px',background:'var(--status-error-bg)',color:'var(--status-error)',borderRadius:'var(--sim-radius-sm)',fontSize:12,marginBottom:12}}>
                    <AppIcon name="alert" size={12} color="var(--status-error)" style={{marginRight:4}} /> {diagError}
                  </div>
                )}

                <button
                  type="button"
                  style={{
                    width:'100%',
                    minHeight:44,
                    cursor:(!diagImageBase64||diagRunning)?'not-allowed':'pointer',
                    background:(!diagImageBase64||diagRunning)?'var(--paper-2)':'var(--accent-terracotta)',
                    color:(!diagImageBase64||diagRunning)?'var(--ink-2)':'var(--paper-50)',
                    border:'none',
                    borderRadius:'var(--radius-md)',
                    fontFamily:'var(--font-sans)',
                    fontSize:13,
                    fontWeight:700,
                    display:'flex',
                    alignItems:'center',
                    justifyContent:'center',
                    gap:8
                  }}
                  disabled={!diagImageBase64||diagRunning}
                  onClick={handleRunDiagnosis}
                >
                  {diagRunning ? <><AppIcon name="clock" size={13} style={{marginRight:4}} /> Analizando imagen con Gemini 2.5 Flash...</> : <><AppIcon name="search" size={13} style={{marginRight:4}} /> Diagnosticar con Gemini AI</>}
                </button>

                {diagResult && (
                  <div className="os-diag-result-card">
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                      <span style={{fontFamily:'var(--font-display)',fontSize:15,fontWeight:700,color:'var(--ink-0)'}}>
                        {diagResult.patogeno}
                      </span>
                      <span className={`os-diag-urgency-${diagResult.urgencia}`} style={{padding:'3px 8px',borderRadius:2,fontSize:11,fontWeight:700,textTransform:'uppercase',fontFamily:'var(--font-mono)'}}>
                        Urgencia: {diagResult.urgencia}
                      </span>
                    </div>

                    <div style={{fontSize:12,color:'var(--ink-1)',lineHeight:1.4}}>
                      <strong>Signos visibles:</strong> {diagResult.descripcion_visual}
                    </div>

                    {diagResult.posible_causa && (
                      <div style={{fontSize:11,color:'var(--ink-2)'}}>
                        <strong>Posible causa:</strong> {diagResult.posible_causa}
                      </div>
                    )}

                    <div className="os-diag-protocol-box">
                      <strong>Protocolo Inmediato:</strong>
                      <div style={{marginTop:2}}>{diagResult.accion_recomendada}</div>
                    </div>

                    <div style={{display:'flex',gap:8,marginTop:6}}>
                      <button
                        type="button"
                        style={{
                          flex:1,
                          minHeight:42,
                          cursor:'pointer',
                          background:'var(--moss-700)',
                          color:'var(--paper-50)',
                          border:'none',
                          borderRadius:'var(--sim-radius-sm)',
                          fontFamily:'var(--font-sans)',
                          fontSize:12,
                          fontWeight:700
                        }}
                        onClick={handleApplyVerdict}
                      >
                        <AppIcon name="trace" size={14} style={{marginRight:6}} /> Aplicar Dictamen & Actualizar Bolsa
                      </button>
                      <button
                        type="button"
                        style={{
                          minHeight:42,
                          padding:'0 14px',
                          cursor:'pointer',
                          background:'var(--paper-1)',
                          color:'var(--ink-0)',
                          border:'1px solid var(--border-hairline)',
                          borderRadius:'var(--sim-radius-sm)',
                          fontFamily:'var(--font-sans)',
                          fontSize:12,
                          fontWeight:600
                        }}
                        onClick={()=>setShowDiagModal(false)}
                      >
                        Cerrar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {showAIFormModal && (() => {
          const handleRunAISuggestions = async () => {
            const request=++aiRequest.current;
            setAiFormLoading(true);
            setAiFormError('');
            setAiFormResult(null);
            try {
              if (window.SetasAI && typeof window.SetasAI.suggestFormulationAdjustments === 'function') {
                const res = await window.SetasAI.suggestFormulationAdjustments({
                  currentRecipe: recipe,
                  analysis: { cn: an?.cn, n: an?.avgN, be: blendedEB || an?.eb, cost: realCostPerKg || an?.cost, risk: an?.trichoderma ? 'critico' : 'normal' },
                  targetKey: sKey,
                  anomalyOrGoal: aiFormGoal,
                  speciesName: sp?.name || sKey,
                  knownIngredients: effectiveINGS
                });
                if(request===aiRequest.current)setAiFormResult(res);
              } else {
                throw new Error('Servicio de IA no activo en este navegador.');
              }
            } catch (err) {
              if(request===aiRequest.current)setAiFormError(err?.message || 'Error al comunicarse con la IA de Perito.');
            } finally {
              if(request===aiRequest.current)setAiFormLoading(false);
            }
          };

          const handleApplyAISuggestions = () => {
            setShowAIFormModal(false);
            openBuilderSubTab('generador');
            if (aiFormResult?.meta_cn_sugerida) {
              setNoticeDlg({
                title: 'Recomendación IA de Perito Registrada',
                msg: `Meta sugerida de C:N: ${aiFormResult.meta_cn_sugerida}. ${aiFormResult.ajuste_suplementacion || ''}`
              });
            }
          };

          return (
            <div className="inv-modal-bg" style={{zIndex:'var(--z-modal-system)'}} onClick={()=>setShowAIFormModal(false)}>
              <div className="os-diag-modal" data-testid="ai-formulation-advisor-modal" style={{maxWidth:620}} onClick={e=>e.stopPropagation()}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
                  <div>
                    <div style={{fontFamily:'var(--font-mono)',fontSize:11,color:'var(--moss-700)',textTransform:'uppercase',letterSpacing:'0.06em'}}>
                      Perito Asistente Gemini · Setas OS
                    </div>
                    <h2 style={{margin:'2px 0 0',fontFamily:'var(--font-display)',fontSize:18,color:'var(--ink-0)'}}>
                      <AppIcon name="wand" size={13} style={{marginRight:4}} /> Asistente IA de Formulaciones y Diagnóstico Agronómico
                    </h2>
                  </div>
                  <button type="button" style={{background:'none',border:'none',fontSize:20,cursor:'pointer',color:'var(--ink-2)'}} onClick={()=>setShowAIFormModal(false)} aria-label="Cerrar modal"><AppIcon name="close" size={12} /></button>
                </div>

                <div style={{padding:'10px 12px',background:'var(--paper-1)',borderRadius:'var(--sim-radius-sm)',border:'1px solid var(--border-hairline)',marginBottom:12}}>
                  <div style={{fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)',marginBottom:4}}>
                    <b>Estado actual:</b> {sp?.name || sKey} · C:N {an?.cn?.toFixed(1) || '--'} · N {an?.avgN?.toFixed(2) || '--'}% · EB {((blendedEB || an?.eb) || 0).toFixed(0)}%
                  </div>
                  <label style={{display:'block',fontFamily:'var(--font-sans)',fontSize:12,color:'var(--ink-0)',fontWeight:600,marginTop:8,marginBottom:4}}>
                    ¿Cuál es el objetivo o problema observacional en la granja? (opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="ej. Elevar C:N a 28, reducir costo por kg, o evitar Trichoderma en Orellana"
                    value={aiFormGoal}
                    onChange={e=>setAiFormGoal(e.target.value)}
                    style={{width:'100%',padding:'8px 10px',fontFamily:'var(--font-sans)',fontSize:12,border:'1px solid var(--border-hairline)',borderRadius:'var(--sim-radius-sm)'}}
                  />
                </div>

                {!aiFormResult && (
                  <button
                    type="button"
                    disabled={aiFormLoading}
                    onClick={handleRunAISuggestions}
                    style={{
                      width:'100%',
                      minHeight:42,
                      background:aiFormLoading?'var(--ink-500)':'var(--moss-700)',
                      color:'var(--paper-50)',
                      border:'none',
                      borderRadius:'var(--sim-radius-sm)',
                      fontFamily:'var(--font-sans)',
                      fontSize:13,
                      fontWeight:700,
                      cursor:aiFormLoading?'not-allowed':'pointer'
                    }}
                  >
                    {aiFormLoading ? <><AppIcon name="clock" size={14} style={{marginRight:6}} /> Generando dictamen con Gemini...</> : <><AppIcon name="wand" size={14} style={{marginRight:6}} /> Analizar Fórmula & Proponer Ajustes</>}
                  </button>
                )}

                {aiFormError && (
                  <div style={{marginTop:10,padding:'8px 12px',background:'color-mix(in srgb, var(--status-error) 10%, transparent)',border:'1px solid var(--status-error)',borderRadius:'var(--sim-radius-sm)',fontSize:12,color:'var(--status-error)'}}>
                    <AppIcon name="alert" size={12} color="var(--status-error)" style={{marginRight:4}} /> {aiFormError}
                  </div>
                )}

                {aiFormResult && (
                  <div style={{marginTop:12}}>
                    <div style={{padding:'12px',background:'rgba(56,89,51,.06)',border:'1px solid rgba(56,89,51,.2)',borderRadius:'var(--sim-radius-sm)',marginBottom:12}}>
                      <div style={{fontFamily:'var(--font-mono)',fontSize:11,textTransform:'uppercase',color:'var(--moss-700)',fontWeight:700,marginBottom:4}}>
                        Opinión de IA · {['alta','media','baja'].includes(aiFormResult.confianza)?'Confianza declarada por la IA: '+aiFormResult.confianza:'Confianza no informada'}
                      </div>
                      <div style={{fontFamily:'var(--font-sans)',fontSize:13,color:'var(--ink-0)',lineHeight:1.4,marginBottom:8}}>
                        {aiFormResult.diagnostico_agronomico}
                      </div>
                      {aiFormResult.meta_cn_sugerida && (
                        <div style={{fontFamily:'var(--font-mono)',fontSize:12,color:'var(--moss-700)',fontWeight:700}}>
                          <AppIcon name="target" size={14} style={{marginRight:6}} /> Meta C:N Sugerida: {aiFormResult.meta_cn_sugerida}
                        </div>
                      )}
                      {aiFormResult.ajuste_suplementacion && (
                        <div style={{fontFamily:'var(--font-sans)',fontSize:12,color:'var(--ink-1)',marginTop:4}}>
                          <AppIcon name="wand" size={14} style={{marginRight:6}} /> <b>Suplementación:</b> {aiFormResult.ajuste_suplementacion}
                        </div>
                      )}
                    </div>

                    <div style={{display:'flex',gap:8}}>
                      <button
                        type="button"
                        onClick={handleApplyAISuggestions}
                        style={{
                          flex:1,
                          minHeight:42,
                          background:'var(--moss-700)',
                          color:'var(--paper-50)',
                          border:'none',
                          borderRadius:'var(--sim-radius-sm)',
                          fontFamily:'var(--font-sans)',
                          fontSize:12,
                          fontWeight:700,
                          cursor:'pointer'
                        }}
                      >
                        <AppIcon name="sparkles" size={14} style={{marginRight:6}} /> Abrir Generador de Escenarios Perito con este Dictamen
                      </button>
                      <button
                        type="button"
                        onClick={()=>setShowAIFormModal(false)}
                        style={{
                          minHeight:42,
                          padding:'0 14px',
                          background:'var(--paper-1)',
                          color:'var(--ink-0)',
                          border:'1px solid var(--border-hairline)',
                          borderRadius:'var(--sim-radius-sm)',
                          fontFamily:'var(--font-sans)',
                          fontSize:12,
                          fontWeight:600,
                          cursor:'pointer'
                        }}
                      >
                        Cerrar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* MODAL FICHA PÚBLICA DE TRAZABILIDAD B2B */}
        {publicTraceModalLoteId && (
          <PublicTraceabilityModal
            loteId={publicTraceModalLoteId}
            loteCode={publicTraceModalLoteId}
            lotes={bitLotes}
            cosechas={bitCosechas}
            bolsas={bitBolsas}
            onClose={() => setPublicTraceModalLoteId(null)}
          />
        )}

        {/* MODAL HUB IOT & TELEMETRÍA ESP32 */}
        {showIoTHub && (
          <IoTHubModal
            isOpen={showIoTHub}
            onClose={() => {setShowIoTHub(false);requestAnimationFrame(()=>iotHubTriggerRef.current?.focus());}}
            liveTelemetry={liveTelemetry}
            selectedRoomId={selectedClimateRoom}
            nodeRooms={Array.from(new Set([...Object.keys(ROOMS_CONFIG),...(nodeAutomationApi?Object.keys(nodeAutomationApi.PROFILES):[])])).map(id=>buildRoomNodeAutomation(id)).filter(Boolean)}
            onInjectReading={(r) => {
              setInjectedClimateReadings(prev => ({
                ...prev,
                [r.roomId]: {
                  temp: r.temp,
                  rh: r.rh,
                  co2: r.co2,
                  subTemp: r.subTemp,
                  timestamp: r.timestamp || 'hace 1s'
                }
              }));
            }}
            setSelectedClimateRoom={setSelectedClimateRoom}
            setNoticeDlg={setNoticeDlg}
          />
        )}

        <div style={{height:40}}/>
        
        
      </div>

      {((RECETA_TABS.includes(tab)&&tab!=='formular')||tab==='produccion'||tab==='schedule')&&(<section data-testid="species-bridge" className={'species-bridge'+(bridgeHidden?' bridge-hidden':'')} aria-label="Especie activa">
        <div className="bridge-inner">
          {!hasPickedSpecies?(<>
            <span className="bridge-activo"><span className="bridge-dot">●</span>Sin especie</span>
            <span className="bridge-name">Elegir una especie para empezar</span>
            <div style={{marginLeft:'auto',display:'flex',alignItems:'center',gap:8,flexShrink:0}}>
              <select className="bridge-select" value="" onClick={e=>e.stopPropagation()} onChange={e=>{if(e.target.value)setSKey(e.target.value);}} aria-label="Elegir especie">
                <option value="" disabled>Elegir especie…</option>
                {Object.entries(SPP).map(([k,d])=><option key={k} value={k}>{d.name}</option>)}
              </select>
              <button className="bridge-cambiar" onClick={e=>{e.stopPropagation();goTab('catalogo');}} type="button">
                Ver catálogo
              </button>
            </div>
          </>):(<>
          <span className="bridge-activo"><span className="bridge-dot">●</span>Activo</span>
          <span className="bridge-name">{sp.name}</span>
          {bridgeOpen&&<em className="bridge-sci">{sp.scientific}</em>}
          {bridgeOpen&&(<div style={{display:'flex',gap:24,alignItems:'center',flexShrink:0}} className="bridge-stats-group">
            <div className="bridge-stat"><span className="bridge-stat-lbl">C:N</span><span className="bridge-stat-val">{sp.cn_optimal.ideal} : 1</span></div>
            <div className="bridge-stat"><span className="bridge-stat-lbl">Temp</span><span className="bridge-stat-val">{sp.temp_fruit}</span></div>
            <div className="bridge-stat"><span className="bridge-stat-lbl">EB base</span><span className="bridge-stat-val">{sp.eb_baseline} %</span></div>
          </div>)}
          <div style={{marginLeft:'auto',display:'flex',alignItems:'center',gap:8,flexShrink:0}}>
            <select className="bridge-select" value={sKey} onClick={e=>e.stopPropagation()} onChange={e=>{e.stopPropagation();setSKey(e.target.value);}} aria-label="Cambiar especie" title="Cambiar especie sin salir del formulador">
              {Object.entries(SPP).map(([k,d])=><option key={k} value={k}>{d.name}</option>)}
            </select>
            {bridgeOpen&&<button className="bridge-cambiar" onClick={e=>{e.stopPropagation();goTab('catalogo');}} type="button">
              Ver catálogo
            </button>}
            <button type="button" className="bridge-toggle" aria-expanded={bridgeOpen} aria-label={bridgeOpen?'Ocultar parámetros de especie':'Mostrar parámetros de especie'} onClick={()=>setBridgeOpen(o=>!o)}>
              <span aria-hidden="true" style={{display:'inline-block',transform:bridgeOpen?'rotate(0deg)':'rotate(180deg)',transition:'transform .15s'}}>▾</span>
            </button>
          </div>
          </>)}
        </div>
      </section>)}
    </main>
  );
}

const isSetasAuthenticated=()=>typeof window!=='undefined'&&window.__setasAuthState===true;

function App(props){
  const [isAuthenticated,setIsAuthenticated]=React.useState(isSetasAuthenticated);
  React.useEffect(()=>{
    const onAuthState=(event)=>setIsAuthenticated(event?.detail?.authenticated===true);
    window.addEventListener('setas-auth-state',onAuthState);
    setIsAuthenticated(isSetasAuthenticated());
    return()=>window.removeEventListener('setas-auth-state',onAuthState);
  },[]);
  return isAuthenticated?<SimuladorShell {...props}/>:null;
}
window.SimuladorApp = App;


// Sombra izquierda en tiras de scroll horizontal una vez el usuario ha scrolleado
document.addEventListener('scroll',e=>{
  const t=e.target;
  if(t&&t.classList&&(t.classList.contains('cats')||t.classList.contains('presets')||t.classList.contains('sub-tabs')||t.classList.contains('mode-switcher')||t.classList.contains('builder-subtabs'))){
    t.classList.toggle('scrolled',t.scrollLeft>4);
  }
},true);
