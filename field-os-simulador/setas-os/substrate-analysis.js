'use strict';
// ── substrate-analysis.js — modelo agronómico del sustrato ───────────
//
// analyze() es el motor que convierte una receta (% en base seca) en la
// predicción que todo lo demás consume: C:N, N medio, pH, costo, y sobre todo
// EB (eficiencia biológica) con su banda de incertidumbre.
//
// Es el corazón del producto y vivía en la línea 1264 de un archivo de 18 512
// líneas, entre componentes React. Extraído sin cambiar un solo valor ni un
// solo operador.
//
// COMPUERTA OBLIGATORIA: cualquier cambio a este archivo —incluido mover un
// decimal— requiere `npm run perito:regression` con el delta de meanAbsErrorEB
// adjunto al PR. Los ~1000 tests unitarios verifican que el motor sigue
// funcionando; solo esa compuerta verifica que sigue acertando.
// Ver docs/agents/ground-truth-corpus.md.
//
// Mismo patrón UMD que scoring.js: el shell lo carga como <script> (publica
// globalThis.SetasSubstrateAnalysis) y Node lo require(). Depende de
// substrate-catalog.js, que debe cargarse antes.
(function () {

const catalog = (typeof SetasSubstrateCatalog !== 'undefined' && SetasSubstrateCatalog)
  || (typeof globalThis !== 'undefined' && globalThis.SetasSubstrateCatalog)
  || (typeof require !== 'undefined' ? require('./substrate-catalog.js') : null);
if (!catalog) throw new Error('substrate-analysis.js requiere substrate-catalog.js cargado antes.');
const { INGS, SPP } = catalog;

// C5b: dosis máximas de aditivos de calcio documentadas en
// knowledge_base/02_substrates/supplementation.md (yeso 1–2 %, carbonato 0,5–1 %).
// Igual a KB_ADDITIVE_MAX_PCT de perito-advisor.js (test de paridad). Por encima de la
// dosis, cada punto de exceso resta 1 % de la EB: pendiente Tier 3, sin fuente
// numérica; la literatura solo dice que el yeso a 2,5–5 % redujo el rendimiento
// (literature_database.md:874-875). No validado con corpus de campo.
const ADDITIVE_DOSE_MAX_PCT={carbonato_calcio:1,yeso:2};
// C8/C9: forma de los factores de C:N y N. FACTOR_TAIL_FLOOR es el crédito que queda
// justo en el borde del rango publicado; más allá decae con FACTOR_TAIL_DECAY por cada
// semirrango de distancia. Valores redondos elegidos a propósito: el benchmark de
// literatura tiene cuatro observaciones y no sostiene un ajuste fino.
const FACTOR_TAIL_FLOOR=0.35;
const FACTOR_TAIL_DECAY=1.0;
// Degradadores de lignina: el C:N total pesa menos en su EB (ver C9).
const LIGNIN_DEGRADERS=['shiitake','reishi','lions_mane'];
// C11: castigo continuo por N excesivo. Suelo 0,45 (el valor del escalón anterior) y rampa
// del 15 % del umbral, el mismo margen con que el umbral se separa de nMax.
const EXCESS_N_FACTOR_FLOOR=0.45;
const EXCESS_N_RAMP=0.15;
// Continuo en el umbral (vale 1 en él), monótono decreciente y acotado en el suelo.
const excessNFactor=(n,threshold)=>{
  if(!(threshold>0)||!(n>threshold)) return 1;
  const over=Math.min(1,(n-threshold)/(threshold*EXCESS_N_RAMP));
  return 1-(1-EXCESS_N_FACTOR_FLOOR)*over;
};
const EB_PENALTY_BALANCE_BAND={min:95,max:105}; // castigo de EB por balance muy fuera de 100 — no es la tolerancia de guardado
// C4: factor de EB por suplementación sobre el umbral de autoclave. Pendiente 0,15 por cada
// 50 % del umbral de exceso y suelo 0,45 son Tier 3 (sin fuente numérica); la dirección
// (más suplemento por encima del umbral no sube la EB) sale de supplementation.md:49-61.
const supplementDoseFactor=(s,smax)=>{
  if(!Number.isFinite(s)||!Number.isFinite(smax)||smax<=0||s<=smax) return 1;
  return Math.min(1,Math.max(0.45,1-0.15*(s-smax)/(0.5*smax)));
};
const analyze=(recipe,sKey,ings=INGS,spp=SPP,opts={})=>{
  if(!recipe.length) return null;
  const estimatedCompositionIds=recipe.filter(r=>Number(r.p)>0&&ings.find(g=>g.id===r.id)?.compositionStatus==='estimated').map(r=>r.id);
  const tot=recipe.reduce((s,r)=>s+Math.max(0,parseFloat(r.p)||0),0);if(!tot) return null;
  let wC=0,wN=0,wPh=0,wDig=0,wCra=0,nP=0,kP=0,suppP=0,suppMedP=0,baseP=0,addP=0,cafeP=0,manP=0,airP=0,densaP=0,incompat=[];
  const blockedBy=[];
  var ebAtFloor=false;
  var ebExtrapolated=false;
  var ebCv=null;
  const DENSOS=['aserrin_roble','aserrin_eucalipto','aserrin_pino','aserrin_pino_compostado','borra_cafe','afrecho_cerveceria','chips_poda_urbana','guadua','carton_corrugado','pulpa_papel'];
  recipe.forEach(r=>{
    const g=ings.find(i=>i.id===r.id);if(!g) return;
    const p=Math.max(0,parseFloat(r.p)||0);kP+=p;
    // A · Aislamiento de la matriz nutritiva: los aditivos minerales/estructurales secos
    // (carbonato, yeso, zeolita, cascarilla de huevo, vermicompost…) NO entran en la
    // relación C:N — se usan solo como modificadores de pH y textura. Evita el sesgo de
    // dilución del denominador lignocelulósico.
    const esAditivoSeco=(g.role==='aditivo_ph'||g.role==='aditivo_estructura');
    // Los % de la receta ya están en base seca ("Porcentaje en base seca"): ponderar por p.
    // Descontar humedad aquí la aplicaba dos veces y subestimaba insumos húmedos (D18).
    if(g.cn>0&&!esAditivoSeco){wC+=g.c*p;wN+=g.n*p;nP+=p;}
    wPh+=g.ph*p; wDig+=g.dig*p; wCra+=g.cra*p;
    if(g.role==='suplemento_n') suppP+=p;
    if(g.role==='suplemento_medio') suppMedP+=p;
    if(g.role==='base_carbono') baseP+=p;
    if(['aditivo_ph','aditivo_estructura','aditivo_micronutriente'].includes(g.role)) addP+=p;
    if(g.role==='aireador') airP+=p;
    if(g.cat==='cafe') cafeP+=p;
    if(g.cat==='est') manP+=p;
    if(DENSOS.includes(g.analysisProxyId||g.id)) densaP+=p;
    if(sKey&&!g.cs.includes(sKey)&&g.cn>0) incompat.push(g.name);
    // C1: ingrediente inhibitorio (p. ej. pino fresco) → la receta no es viable: EB 0.
    if(g.inhibitory&&p>0) blockedBy.push({id:g.id,reason:g.inhibitory.reason,source:g.inhibitory.source});
  });
  // C0a: los porcentajes de composición se normalizan a base 100 de la receta declarada
  // (`tot`). Una receta escrita en 50/10/… describe la misma mezcla que 100/20/…; antes
  // suppP, densaP, etc. quedaban a la mitad y movían umbrales y castigos. `tot` se
  // sigue reportando tal cual: el castigo ×0,95 por balance fuera de banda no cambia.
  if(Math.abs(tot-100)>1e-9){const k=100/tot;suppP*=k;suppMedP*=k;baseP*=k;addP*=k;cafeP*=k;manP*=k;airP*=k;densaP*=k;}
  const avgN=nP?wN/nP:0,cn=avgN>0?(nP?wC/nP:0)/avgN:0;
  // pH/dig/cra sobre la masa reconocida: un id ausente del catálogo no diluye el promedio.
  // C5: el pH de la mezcla NO se puede conocer como promedio lineal de los pH propios de los
  // insumos (la cal a 12,4 no sube el pH linealmente). Se sigue calculando ese promedio, porque
  // el Perito lo usa para proponer correcciones minerales (perito-ph-mineral), pero se marca
  // `phSource:'estimated'` y NO castiga la EB (phF=1). Con un pH medido de la mezcla
  // (`opts.phMeasured`) se usa ese valor, `phSource:'measured'` y phF conserva su fórmula.
  const phMeasured=Number.isFinite(opts?.phMeasured)?opts.phMeasured:null;
  const phSource=phMeasured!==null?'measured':'estimated';
  const avgPh=phMeasured!==null?phMeasured:(kP?wPh/kP:7);
  const avgDig=kP?wDig/kP:5;
  const avgCra=kP?wCra/kP:3;
  const suppTotalP=suppP+suppMedP;
  const suppEffectiveP=suppP+(suppMedP*0.6);
  // COP por kg de mezcla SECA: el precio de bodega es por kg tal cual se recibe (D6).
  const cost=recipe.reduce((s,r)=>{const g=ings.find(i=>i.id===r.id);if(!g) return s;const m=Math.min(0.92,Math.max(0,(Number(g.moisture)||0)/100));return s+(g.cost/(1-m))*Math.max(0,parseFloat(r.p)||0)/100;},0);
  const sp=spp[sKey];let eb=0,trichoderma=false,dynSpawn=sp?.spawn_rate||8;
  if(sp){
    // Valores por defecto para especies con parámetros incompletos (antes NaN o excepción).
    const fin=Number.isFinite;
    const cnI=fin(sp.cn_optimal?.ideal)?sp.cn_optimal.ideal:30,cnMin=fin(sp.cn_optimal?.min)?sp.cn_optimal.min:cnI-5,cnMax=fin(sp.cn_optimal?.max)?sp.cn_optimal.max:cnI+5;
    const nI=fin(sp.n_optimal?.ideal)?sp.n_optimal.ideal:1.4,nMin=fin(sp.n_optimal?.min)?sp.n_optimal.min:nI-0.3,nMax=fin(sp.n_optimal?.max)?sp.n_optimal.max:nI+0.3;
    // C2: semirrango asimétrico. La distancia al ideal se mide contra el tramo real de su lado
    // (ideal→máx o mín→ideal), no contra la mitad del rango: con el ideal descentrado (gris:
    // C:N 25–50, ideal 35) el lado corto ya no regala crédito en el borde. Exponente 1,5 y
    // pesos 0,6/0,4 sin cambio. Exponente 1,5.
    const halfSide=(v,ideal,lo,hi,eps)=>Math.max(eps,v>=ideal?hi-ideal:ideal-lo);
    // C8: fuera del rango el factor ya no se clava en 0. Antes caía a 0 justo en el borde
    // y seguía en 0 por lejos que estuviera: dos recetas con C:N 71 y 300 recibían el mismo
    // crédito, y una receta un punto fuera del rango quedaba en el piso eb_baseline. Los
    // extremos del rango son juicio experto, no una medición, así que el corte no tiene
    // respaldo. Ahora el factor decae de forma continua: dentro del rango la curva anterior
    // escalada al tramo [FACTOR_TAIL_FLOOR, 1], y fuera, decaimiento exponencial desde ese
    // piso. Monótono y continuo en el borde. No validado con corpus de campo.
    const shapeFactor=(v,ideal,lo,hi,eps)=>{
      const d=Math.abs(v-ideal)/halfSide(v,ideal,lo,hi,eps);
      if(d<=1) return FACTOR_TAIL_FLOOR+(1-FACTOR_TAIL_FLOOR)*(1-Math.pow(d,1.5));
      return FACTOR_TAIL_FLOOR*Math.exp(-FACTOR_TAIL_DECAY*(d-1));
    };
    const cF=shapeFactor(cn,cnI,cnMin,cnMax,0.1);
    const nF=shapeFactor(avgN,nI,nMin,nMax,0.01);
    // C9: en degradadores de lignina el C:N total pesa menos. El bloque de madera siempre
    // tiene un C:N extremo y la N útil la aporta el salvado; El Sebaaly et al. 2024 no halló
    // diferencia significativa de EB entre roble (C:N 110) y eucalipto (C:N 215) con el mismo
    // 20 % de salvado, de modo que el C:N total no ordena esos sustratos. Validado solo contra
    // literatura (perito-literature-benchmark.js); revisar con los lotes del piloto.
    const cnWeight=LIGNIN_DEGRADERS.includes(sKey)?0.40:0.60;
    eb=sp.eb_baseline+(sp.eb_optimal-sp.eb_baseline)*(cF*cnWeight+nF*(1-cnWeight));
    // Región de extrapolación: algún factor cayó en la cola, fuera del rango publicado.
    // La banda de EB se ensancha allí (scoring.js) porque el modelo ya no interpola.
    ebExtrapolated=cn>cnMax||cn<cnMin||avgN>nMax||avgN<nMin;
    // C7: con C:N y N lejos del rango los dos factores quedan en la cola y la cifra se
    // acerca al piso eb_baseline: es el piso del modelo, no una predicción de esta receta.
    ebAtFloor=(cF<=FACTOR_TAIL_FLOOR&&nF<=FACTOR_TAIL_FLOOR);
    // Umbral de autoclave, distinto del tope de suplemento (`supplementation_max`):
    // sin `autoclave_threshold` vale lo mismo que el tope.
    const autoclaveAt=Number.isFinite(sp.autoclave_threshold)?sp.autoclave_threshold:sp.supplementation_max;
    const needsAutoclave=suppEffectiveP>autoclaveAt;
    // N excesivo castiga igual con o sin sobre-suplementación (aprobado 2026-12-05,
    // peritaje_modelo_eb_2026-12-05.md): antes, con exceso de suplemento el umbral
    // subía a ×1,2 y el castigo bajaba a ×0,80, de modo que la receta con MÁS
    // suplemento salía mejor que la misma con menos (×0,45). needsAutoclave solo
    // dice que la receta exige autoclave, no que se haya esterilizado. La bandera
    // trichoderma se conserva solo sin sobre-suplementación: con ella la receta ya
    // queda en la ruta de autoclave obligatoria (supp_over).
    const nThresh=nMax*1.15;
    // C11: el castigo por N excesivo era un escalón. Con nMax 1,5 (umbral 1,725), una receta
    // con N 1,7172 predecía 71,2 y otra con 1,7256 predecía 31,7: el modelo afirmaba conocer
    // el punto de colapso con tres decimales, cuando el propio umbral es 1,15·nMax, un valor
    // redondo sin medición detrás. Ahora el factor baja de 1 a EXCESS_N_FACTOR_FLOOR de forma
    // continua a lo largo de EXCESS_N_RAMP (en fracción del umbral) y se queda en el suelo
    // pasada la rampa. La bandera `trichoderma` no cambia: sigue encendiéndose en el umbral,
    // así que el aviso y el riesgo son los mismos; lo continuo es la cantidad, no la alerta.
    if(avgN>nThresh){eb*=excessNFactor(avgN,nThresh);if(!needsAutoclave) trichoderma=true;}
    // C4: la curva de dosis SUSTITUYE el castigo fijo ×0,85 (no se acumula con él): es continua
    // en el umbral (vale 1 en él) y baja con el exceso. Con N > 1,15·nMax sigue mandando ×0,45.
    else if(needsAutoclave) eb*=supplementDoseFactor(suppEffectiveP,autoclaveAt);
    if(incompat.length) eb*=.9;
    if(tot<EB_PENALTY_BALANCE_BAND.min||tot>EB_PENALTY_BALANCE_BAND.max) eb*=.95;
    // ── Modificadores multifactor de EB (penalizaciones ≤1: una receta en óptimo no se ve afectada) ──
    // pH fuera de rango: la acidez excesiva bloquea más que la alcalinidad ligera
    var phF=1;
    var phEstimateOutOfRange=false;
    // C5: con pH estimado solo se avisa; el multiplicador phF aplica únicamente a un pH medido.
    if(sp.ph_optimal&&phSource==='estimated'){
      phEstimateOutOfRange=avgPh<sp.ph_optimal.min||avgPh>sp.ph_optimal.max;
    } else if(sp.ph_optimal){
      if(avgPh<sp.ph_optimal.min) phF=Math.max(.70,1-(sp.ph_optimal.min-avgPh)*0.12);
      else if(avgPh>sp.ph_optimal.max) phF=Math.max(.80,1-(avgPh-sp.ph_optimal.max)*0.10);
    }
    // Aireación: riesgo de anaerobiosis con mucho material denso y poco aireador
    var aerF=1;
    // H-A (Sebastián, 2026-11-15, excepción limitada a shiitake): el bloque de
    // madera es el sustrato estándar del shiitake, así que no se castiga la
    // aireación cuando todo el material denso es madera (aserrín o pellets).
    // Sigue aplicando si hay café, afrecho, cartón u otro denso no leñoso.
    // Validada solo contra literatura (perito-literature-benchmark.js); revisar
    // con los lotes del piloto.
    var woodOnlyDense=sKey==='shiitake'&&densaP>0&&recipe.every(r=>!DENSOS.includes(r.id)||/^aserrin_/.test(r.id)||!(parseFloat(r.p)>0))
      &&recipe.some(r=>/^aserrin_|^pellets_/.test(r.id)&&parseFloat(r.p)>0);
    if(woodOnlyDense) aerF=1;
    else if(densaP>60&&airP<10) aerF=.85;
    else if(densaP>40&&airP<8) aerF=.93;
    // Digestibilidad: sustratos muy lignificados colonizan lento y rinden algo menos
    // F-19: shiitake/reishi son degradadores de lignina — digF no aplica en madera dura
    // C6: la melena también (su base de referencia es aserrín de madera dura suplementado: hericium_erinaceus.md:68,148).
    const isLigninSpp=LIGNIN_DEGRADERS.includes(sKey);
    var digF=isLigninSpp?1:(avgDig>=6?1:Math.max(.85,1-(6-avgDig)*0.03));
    var additiveExcess=[];
    recipe.forEach(r=>{const mx=ADDITIVE_DOSE_MAX_PCT[r.id];if(mx===undefined) return;
      const pct=Math.max(0,parseFloat(r.p)||0)*(Math.abs(tot-100)>1e-9?100/tot:1);
      if(pct>mx) additiveExcess.push({id:r.id,pct,doseMax:mx,excess:pct-mx});});
    const addF=Math.max(0,1-additiveExcess.reduce((t,x)=>t+x.excess,0)/100);
    eb=eb*phF*aerF*digF*addF;
    if(blockedBy.length) eb=0;
    var ebMods={phF,aerF,digF,addF};
    // ── Banda de incertidumbre EB — CV base 18%, crece con penalizadores activos ──
    var ebCvVal=0.18;
    if(ebMods.phF<0.95) ebCvVal+=0.05;
    if(ebMods.aerF<0.95) ebCvVal+=0.05;
    if(ebMods.digF<0.95) ebCvVal+=0.04;
    if(incompat.length) ebCvVal+=0.08;
    if(needsAutoclave) ebCvVal+=0.10;
    // C10: fuera del rango publicado la EB sale de la cola del factor (C8), un tramo sin
    // respaldo medido; la banda se ensancha allí en vez de callarlo.
    if(ebExtrapolated) ebCvVal+=0.06;
    if(trichoderma) ebCvVal=0.50;
    ebCvVal=Math.min(trichoderma?0.50:0.40,ebCvVal);
    ebCv=ebCvVal;
    var ebLow=Math.round(eb*(1-ebCvVal));
    var ebHigh=Math.round(eb*(1+ebCvVal));
    var ebIndex=Math.round(Math.max(0,Math.min(100,(eb-sp.eb_baseline)/Math.max(1,sp.eb_optimal-sp.eb_baseline)*100)));
    dynSpawn=Math.min(15,(sp.spawn_rate||8)+Math.floor(suppEffectiveP/5));
  }
    const normK=Math.abs(tot-100)>1e-9?100/tot:1;const eucPct=normK*recipe.reduce((s,r)=>r.id==='aserrin_eucalipto'?s+(parseFloat(r.p)||0):s,0);const pescPct=normK*recipe.reduce((s,r)=>r.id==='harina_pescado'?s+(parseFloat(r.p)||0):s,0);return{...(estimatedCompositionIds.length?{estimatedCompositionIds}:{}),tot,avgN,cn,cost,eb,moistureTarget:sp?.moisture?.ideal??null,targets:sp?.targets??null,suppP,suppMedP,suppTotalP,suppEffectiveP,baseP,addP,cafeP,manP,airP,densaP,woodOnlyDense,incompat,sp,requiresSterilization:Boolean(sp?.requires_sterilization),trichoderma,dynSpawn,avgPh,avgDig,avgCra,eucPct,pescPct,ebLow:typeof ebLow!=='undefined'?ebLow:Math.round(eb),ebHigh:typeof ebHigh!=='undefined'?ebHigh:Math.round(eb),ebIndex:typeof ebIndex!=='undefined'?ebIndex:0,ebMods:typeof ebMods!=='undefined'?ebMods:null,blockedBy,ebAtFloor,ebExtrapolated,ebCv,phSource,phEstimateOutOfRange:typeof phEstimateOutOfRange!=='undefined'?phEstimateOutOfRange:false,additiveExcess:typeof additiveExcess!=='undefined'?additiveExcess:[]};
};

// Versión del modelo heurístico de EB. Incrementar con cada cambio a analyze()
// o a valores de catálogo que muevan la EB: los pronósticos congelados en los
// lotes (eb-forecast-record.js) la citan para saber con qué modelo se hicieron.
const EB_MODEL_VERSION = 'eb-heuristic-19'; // 2: H-A, sin castigo de aireación para shiitake en madera. 3: rangos eb_baseline/eb_optimal de la KB (2026-12-05). 4: castigo por N excesivo sin inversión (2026-12-05). 8: catálogo de eryngii según la KB (C:N 25–40, N 1,2–1,8, tope 55 %, autoclave_threshold 25 %) — no validado con corpus de campo (2026-12-09). 9: N máximo de orellana gris 2,0 → 1,5 % (pleurotus_ostreatus.md:49, Bellettini 2019) — no validado con corpus de campo (2026-12-09). 10: C1, ingrediente inhibitorio (aserrín de pino fresco) → EB 0 y bloqueo (substrate_library.md:178) — no validado con corpus de campo (2026-12-09). 11: C0a, composición normalizada a base 100 (suplemento, denso, aireador, aditivos) — no validado con corpus de campo (2026-12-09). 12: C5b, exceso de yeso/carbonato sobre la dosis KB resta 1 % de EB por punto (pendiente Tier 3) — no validado con corpus de campo (2026-12-09). 13: C6, melena sin castigo de digestibilidad (madera dura es su base de referencia) — no validado con corpus de campo (2026-12-09). 14: C7, bandera ebAtFloor (EB igual: solo marca) — no validado con corpus de campo (2026-12-09). 15: C2, semirrango asimétrico en C:N y N (lógica interna, sin fuente) — no validado con corpus de campo (2026-12-09). 16: C4, curva de dosis de suplemento sobre el umbral de autoclave en lugar del ×0,85 fijo (pendiente y suelo Tier 3) — no validado con corpus de campo (2026-12-09). 17: C5, phSource: el pH estimado ya no castiga la EB (phF=1; solo con pH medido) y avisa con phEstimateOutOfRange — no validado con corpus de campo (2026-12-09). 18: C8, los factores de C:N y N decaen de forma continua fuera del rango en vez de clavarse en 0, y C9, en degradadores de lignina el C:N pesa 0,40 en vez de 0,60 (El Sebaaly 2024: roble y eucalipto sin diferencia significativa) — validado solo contra literatura, no con corpus de campo (2026-12-18). 19: C10, la banda visible sale del CV del modelo (ebCv, que ahora sube 0,06 en la región de extrapolación) en vez de un ancho fijo, y C11, el castigo por N excesivo pasa de escalón a rampa continua — no validado con corpus de campo (2026-12-19)
const api = { analyze, supplementDoseFactor, excessNFactor, EXCESS_N_FACTOR_FLOOR, EXCESS_N_RAMP, EB_PENALTY_BALANCE_BAND, EB_MODEL_VERSION, FACTOR_TAIL_FLOOR, FACTOR_TAIL_DECAY, LIGNIN_DEGRADERS };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
if (typeof globalThis !== 'undefined') globalThis.SetasSubstrateAnalysis = api;

})();
