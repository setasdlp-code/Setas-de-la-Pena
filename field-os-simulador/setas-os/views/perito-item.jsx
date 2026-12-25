// Sugerencias del Perito y sus cambios.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

// ── PERITO: componente estable a nivel módulo (no redefinido en cada render) ──
const PERITO_STATUS={
  excellent:{label:'Ajuste favorable',veredicto:'Ajuste favorable del modelo',accion:'Revisar preparación y aprobación humana antes de producir.',bg:'var(--perito-excellent-bg)',border:'var(--perito-excellent-border)',badge:'var(--accent-olive)',txt:'var(--perito-excellent-txt)'},
  good:{label:'Revisar ajustes',veredicto:'Modelo con ajustes pendientes',accion:'Revisar recomendaciones, existencias y proceso antes de escalar.',bg:'var(--perito-good-bg)',border:'var(--perito-good-border)',badge:'var(--perito-good-badge)',txt:'var(--perito-good-txt)'},
  needs_work:{label:'Requiere validación',veredicto:'Requiere validación',accion:'Definir una prueba y su seguimiento con el responsable antes de escalar.',bg:'var(--perito-needs-work-bg)',border:'var(--perito-needs-work-border)',badge:'var(--perito-needs-work-badge)',txt:'var(--perito-needs-work-txt)'},
  critical:{label:'No ejecutar',veredicto:'No ejecutar — Riesgo alto',accion:'Corregir problemas críticos antes de cualquier producción.',bg:'var(--status-error-bg)',border:'var(--status-error)',badge:'var(--status-error)',txt:'var(--status-error)'},
  sin_receta:{label:'—',veredicto:'—',accion:'',bg:'var(--paper-50)',border:'var(--border-soft)',badge:'var(--ink-500)',txt:'var(--ink-500)'},
};
const peritoMainLimiter=(opt,an)=>{
  if(!opt||!an) return null;
  const first=opt.items.find(i=>i.priority==='critical')||opt.items.find(i=>i.priority==='warning');
  if(!first) return null;
  const MAP={'↓C:N':'C:N demasiado alto — exceso de carbono sin aprovechar','↑C:N':'C:N demasiado bajo — exceso de nitrógeno, riesgo contaminación','↑N':'Nitrógeno insuficiente — colonización lenta y EB reducida','↓N':'Exceso de nitrógeno — riesgo Trichoderma','!':'Carga sanitaria crítica — Trichoderma probable sin autoclave','↑pH':'pH demasiado ácido — enzimas del micelio trabajan a rendimiento parcial','↓pH':'pH demasiado alcalino — inhibe el crecimiento y favorece bacterias','↑EB':'Potencial de EB sin explotar','Ca':'Calcio mineral bajo el mínimo funcional (≥0,6 % CaCO₃/CaSO₄)','Dig':'Sustrato de baja digestibilidad — colonización lenta'};
  return MAP[first.icon]||first.label;
};
// Preview uses the same transformation and live inputs as applyOptStep.
const peritoAdjustment=(recipe,apply,lockedIds,ingredients)=>{
  if(!apply) return {next:null,balanced:false};
  const next=applyOptToRecipe(recipe,apply,lockedIds,ingredients);
  const total=SetasMassBalanceApi.totalPct(next);
  return {next,total,balanced:SetasMassBalanceApi.isMassBalancedTotal(total)};
};
const describePeritoChanges=(recipe,next,ingredients)=>{
  if(!next) return [];
  const before=new Map(recipe.map(r=>[r.id,Number(r.p)||0]));
  const after=new Map(next.map(r=>[r.id,Number(r.p)||0]));
  return [...new Set([...before.keys(),...after.keys()])].map(id=>({
    id,name:ingredients.find(g=>g.id===id)?.name||id,
    before:before.get(id)||0,after:after.get(id)||0,
  })).filter(row=>Math.abs(row.after-row.before)>0.000001);
};
// Rank only edits the operator can actually preview and apply. A higher
// score cannot compensate for moving a critical flag to another parameter.
const peritoFirstStep=({items,recipe,lockedIds,ingredients,evaluate,stockIds,useStock})=>{
  const snapshot=rows=>{
    const result=evaluate(rows);
    const flags=SetasScoring.detectSeverity(result?.an);
    if(!flags||!Number.isFinite(result.score)) return null;
    const keys=['cnHigh','cnLow','nLow','nHigh','trichoderma'];
    if(!flags.phEstimated) keys.push('phLow','phHigh');
    return {score:result.score,issues:keys.filter(key=>flags[key])};
  };
  const before=snapshot(recipe);
  if(!before) return null;
  const priority=items.some(it=>it.priority==='critical')?'critical':'warning';
  const candidates=[];
  for(const item of items){
    if(item.priority!==priority||item.repeatedApply) continue;
    for(const kind of ['apply','comboApply']){
      const {next,balanced}=peritoAdjustment(recipe,item[kind],lockedIds,ingredients);
      if(!balanced) continue;
      const changes=describePeritoChanges(recipe,next,ingredients);
      if(!changes.length) continue;
      const missing=changes.filter(c=>c.after>c.before&&!stockIds.has(c.id));
      if(useStock&&missing.length) continue;
      const after=snapshot(next);
      if(!after||after.score<before.score||after.issues.some(key=>!before.issues.includes(key))) continue;
      const resolved=before.issues.length-after.issues.length;
      if(!resolved&&after.score===before.score) continue;
      candidates.push({item,kind,before,after,resolved,changes,missing});
    }
  }
  return candidates.sort((a,b)=>b.resolved-a.resolved||
    (stockIds.size? a.missing.length-b.missing.length:0)||
    b.after.score-a.after.score||a.changes.length-b.changes.length||
    Number(a.kind==='comboApply')-Number(b.kind==='comboApply'))[0]||null;
};
const PeritoChangePreview=({changes})=>(
  <details style={{marginTop:6,fontSize:'var(--text-sm)'}}>
    <summary className="summary-tap" style={{cursor:'pointer',fontWeight:700}}>Ver cambios de la receta ({changes.length})</summary>
    <p style={{margin:'5px 0',color:'var(--ink-600)'}}>Porcentaje en base seca · actual → propuesto. Incluye el rebalanceo.</p>
    <ul style={{margin:0,paddingLeft:18}}>{changes.map(row=><li key={row.id} style={{overflowWrap:'anywhere'}}>{row.name}: {Number(row.before.toFixed(2))}% → {Number(row.after.toFixed(2))}%</li>)}</ul>
    {!changes.length&&<p>Esta propuesta no cambia la receta con los bloqueos actuales.</p>}
  </details>
);
// ── Clase de sustrato en el Perito ──
// La clase (species-targets.js) decide los rangos objetivo, y cruzar el umbral
// de suplementación los cambia de golpe: en orellana, 1,5 % de salvado se
// evalúa como paja sin suplementar (C:N 50–100) y 2 % como bolsa suplementada
// (C:N 25–50). Estos componentes no cambian ningún número: dicen qué clase
// rige, de dónde salen sus rangos y cuándo un ajuste o un punto de suplemento
// la cambia. El umbral es un criterio del modelo sin fuente publicada, y así se
// declara.
const fmtClassRanges=c=>[
  c?.cn?`C:N ${c.cn.min}–${c.cn.max}:1`:null,
  c?.nPct?`N ${c.nPct.min}–${c.nPct.max} %`:null,
].filter(Boolean).join(', ');
const classCitation=c=>c?.cn?.citation||c?.nPct?.citation||null;
const SubstrateClassNote=({info})=>{
  if(!info) return null;
  const alt=info.alternative;
  const cite=classCitation(info);
  return(
    <div data-testid="perito-substrate-class" data-class={info.resolvedClass} data-near-threshold={info.nearThreshold?'true':'false'} style={{marginTop:6}}>
      <div className="os-provenance-line" style={{textTransform:'none',letterSpacing:0}}>
        {[
          `Clase de sustrato: ${info.fallback&&info.substrateLabel&&info.substrateLabel!==info.label?`${info.substrateLabel} (sin objetivos propios; se usan los de ${info.label})`:info.label}`,
          `suplemento ${info.supplementPct} %${info.hasMediumSupplement?' ponderado (los suplementos medios cuentan al 60 %)':''}`,
          fmtClassRanges(info)?`objetivos ${fmtClassRanges(info)}`:null,
          cite,
        ].filter(Boolean).join(' · ')}
      </div>
      {info.nearThreshold&&alt&&(
        <div data-testid="perito-class-threshold" className="os-provenance-notice os-provenance-notice--estimated" style={{marginTop:4}}>
          {alt.direction==='above'
            ?`Si el suplemento llega a ${info.thresholdPct} %, la receta pasa a evaluarse como ${alt.label}${fmtClassRanges(alt)?` (${fmtClassRanges(alt)})`:''} y el veredicto se recalcula con esos rangos.`
            :`Si el suplemento baja de ${info.thresholdPct} %, la receta pasa a evaluarse como ${alt.label}${fmtClassRanges(alt)?` (${fmtClassRanges(alt)})`:''} y el veredicto se recalcula con esos rangos.`}
          {' '}El umbral de {info.thresholdPct} % es un criterio de clasificación del modelo, sin fuente publicada.
        </div>
      )}
    </div>
  );
};
const ClassChangeNote=({change,testId='perito-item-class-change'})=>{
  if(!change) return null;
  const cite=classCitation(change.to);
  return(
    <div data-testid={testId} data-from={change.from.resolvedClass} data-to={change.to.resolvedClass} style={{fontSize:'var(--text-sm)',color:'var(--status-warn-text)',fontFamily:'var(--font-mono)',marginTop:3}}>
      <span style={{fontWeight:700}}>Cambiar la clase de sustrato:</span> {change.from.label} → {change.to.label}.
      {fmtClassRanges(change.to)?` Objetivos nuevos: ${fmtClassRanges(change.to)}${cite?` (${cite})`:''}.`:''} El índice estimado ya usa esos rangos.
    </div>
  );
};
// Resumen de Auto-mejorar: qué aplicó, cómo cambió el veredicto y cómo
// volver atrás. Sin cambios, lo dice en vez de no hacer nada visible.
const AutoImproveSummary=({result,onUndo,canUndo})=>{
  if(!result) return null;
  const {steps,before,after}=result;
  if(!steps.length) return(
    <div data-testid="auto-improve-summary" data-steps="0" tabIndex={-1} role="status" aria-live="polite" className="os-provenance-notice" style={{marginBottom:10}}>
      Auto-mejorar no encontró un ajuste que quite críticos o suba el score con los ingredientes y bloqueos actuales{before?` (score ${before.score}, ${before.criticals} crítico${before.criticals===1?'':'s'})`:''}.
    </div>
  );
  return(
    <div data-testid="auto-improve-summary" data-steps={steps.length} tabIndex={-1} role="status" aria-live="polite" className="os-provenance-notice" style={{marginBottom:10,display:'flex',gap:10,alignItems:'flex-start',justifyContent:'space-between',flexWrap:'wrap'}}>
      <div style={{flex:'1 1 240px',minWidth:0}}>
        <b>Auto-mejorar aplicó {steps.length} ajuste{steps.length===1?'':'s'}</b> para: {steps.map(st=>st.labels.join(' + ')).join(' → ')}.
        {before&&after&&<> Score {before.score} → {after.score} · críticos {before.criticals} → {after.criticals}.</>}
      </div>
      {canUndo&&<button type="button" className="sdp-btn sdp-btn--secondary" onClick={onUndo} style={{flexShrink:0,padding:'6px 12px'}}>Deshacer Auto-mejorar</button>}
    </div>
  );
};
const PeritoBalanceWarning=({adjustment,lockedIds,testId})=>adjustment.next&&!adjustment.balanced?(
  <p data-testid={testId} className="os-provenance-notice os-provenance-notice--estimated">
    {SetasMassBalanceApi.describeBalance(adjustment.total)} {peritoUnbalancedAdvice(lockedIds.length>0)}
  </p>
):null;
const PeritoStepSummary=({step})=>(
  <div className="pi-first-step" data-testid="perito-first-step">
    <strong>{step.kind==='comboApply'?'Primero, revisa la corrección combinada':'Primer ajuste sugerido'}</strong>
    <span>Críticos del modelo {step.before.issues.length} → {step.after.issues.length}</span>
    <span>Índice estimado {step.before.score} → {step.after.score} / 100</span>
    {step.missing.length>0&&<span className="pi-check-stock">Verifica existencias de {step.missing.map(c=>c.name).join(', ')}</span>}
  </div>
);
const PeritoItem=React.memo(({item,step,onApply,baseScore,recipe,lockedIds,ingredients,evaluate,onMorph})=>{
  const adjustment=peritoAdjustment(recipe,item.apply,lockedIds,ingredients);
  const combo=peritoAdjustment(recipe,item.comboApply,lockedIds,ingredients);
  const changes=describePeritoChanges(recipe,adjustment.next,ingredients);
  const comboChanges=describePeritoChanges(recipe,combo.next,ingredients);
  const hasPrediction=item.predictedScore!=null&&baseScore!=null;
  const scoreDelta=hasPrediction?Math.round(item.predictedScore-baseScore):null;

  // Mismo evaluador que el veredicto (peritoEvaluate): el ΔScore y el
  // "Índice estimado" de abajo salen del mismo contexto y coinciden.
  const deltaSim=React.useMemo(()=>{
    if(!item.apply||!engineSimulateSuggestionDelta||!recipe?.length||typeof evaluate!=='function') return null;
    try{
      return engineSimulateSuggestionDelta({
        recipe,
        apply:item.apply,
        lockedIds,
        ingredients,
        applyOptToRecipe,
        evaluate,
        baseAn:evaluate(recipe)?.an,
        baseScore,
      });
    }catch(_){
      return null;
    }
  },[recipe,item.apply,lockedIds,ingredients,evaluate,baseScore]);
  const classChange=React.useMemo(()=>{
    if(typeof evaluate!=='function'||!SetasSpeciesTargetsApi?.describeClassChange) return null;
    const from=evaluate(recipe)?.an?.targets;
    const to=deltaSim?.resultingAn?.targets;
    return from&&to?SetasSpeciesTargetsApi.describeClassChange(from,to):null;
  },[evaluate,recipe,deltaSim]);
  const comboClassChange=React.useMemo(()=>{
    if(!item.comboApply||typeof evaluate!=='function'||!SetasSpeciesTargetsApi?.describeClassChange) return null;
    const from=evaluate(recipe)?.an?.targets;
    const to=evaluate(combo.next)?.an?.targets;
    return from&&to?SetasSpeciesTargetsApi.describeClassChange(from,to):null;
  },[evaluate,recipe,item.comboApply,lockedIds,ingredients]);

  const [compact]=React.useState(()=>typeof window!=='undefined'&&window.innerWidth<=700);
  const bDeltas=<>
      {deltaSim?.diff&&(
        <div className="pi-deltas" style={{display:'flex',gap:6,flexWrap:'wrap',marginTop:5,marginBottom:4}}>
          <span style={{padding:'2px 7px',borderRadius:3,fontFamily:'var(--font-mono)',fontSize:'var(--text-micro)',fontWeight:700,background:deltaSim.diff.deltaScore>=0?'rgba(77,98,53,.15)':'color-mix(in srgb, var(--status-error) 15%, transparent)',color:deltaSim.diff.deltaScore>=0?'var(--moss-800)':'var(--coral-700)'}}>
            ΔScore: {deltaSim.diff.deltaScore>=0?`+${deltaSim.diff.deltaScore}`:deltaSim.diff.deltaScore} pts ({deltaSim.diff.newScore})
          </span>
          <span style={{padding:'2px 7px',borderRadius:3,fontFamily:'var(--font-mono)',fontSize:'var(--text-micro)',fontWeight:700,background:deltaSim.diff.deltaEb>=0?'rgba(77,98,53,.15)':'color-mix(in srgb, var(--status-error) 15%, transparent)',color:deltaSim.diff.deltaEb>=0?'var(--moss-800)':'var(--coral-700)'}}>
            ΔEB: {deltaSim.diff.deltaEb>=0?`+${deltaSim.diff.deltaEb}`:`${deltaSim.diff.deltaEb}`} pts {deltaSim.diff.deltaEbRange?`[${deltaSim.diff.deltaEbRange[0]>=0?'+':''}${deltaSim.diff.deltaEbRange[0]}, ${deltaSim.diff.deltaEbRange[1]>=0?'+':''}${deltaSim.diff.deltaEbRange[1]}]`:''} ({Math.round(deltaSim.diff.newEb)}%)
          </span>
          {deltaSim.diff.confidence&&(
            <span style={{padding:'2px 6px',borderRadius:3,fontFamily:'var(--font-mono)',fontSize:'var(--text-micro)',fontWeight:600,background:'rgba(43,76,126,.1)',color:'var(--slate-800)'}}>
              confianza: {deltaSim.diff.confidence==='high'?'alta':deltaSim.diff.confidence==='low'?'baja':'media'}
            </span>
          )}
          {deltaSim.diff.deltaCost!==0&&(
            <span style={{padding:'2px 7px',borderRadius:3,fontFamily:'var(--font-mono)',fontSize:'var(--text-micro)',fontWeight:700,background:deltaSim.diff.deltaCost<=0?'rgba(77,98,53,.15)':'color-mix(in srgb, var(--status-error) 15%, transparent)',color:deltaSim.diff.deltaCost<=0?'var(--moss-800)':'var(--coral-700)'}}>
              ΔCosto: {deltaSim.diff.deltaCost<=0?`-$${Math.abs(deltaSim.diff.deltaCost)}/kg`:`+$${deltaSim.diff.deltaCost}/kg`}
            </span>
          )}
          {deltaSim.diff.deltaCn!==0&&(
            <span style={{padding:'2px 7px',borderRadius:3,fontFamily:'var(--font-mono)',fontSize:'var(--text-micro)',fontWeight:700,background:'var(--paper-200)',color:'var(--ink-700)'}}>
              ΔC:N: {deltaSim.diff.deltaCn>=0?`+${deltaSim.diff.deltaCn}`:deltaSim.diff.deltaCn} ({Number(deltaSim.diff.newCn).toFixed(1)}:1)
            </span>
          )}
        </div>
      )}
  </>;
  const bEvidence=<>
      {item.evidence&&<div style={{fontSize:"var(--text-sm)",color:'var(--ink-600)',fontFamily:'var(--font-mono)',marginTop:3}}><span style={{fontWeight:700}}>Evidencia:</span> {item.evidence.type==='heuristic-model'?'heurística de composición':'sin fuente específica'} · confianza {item.evidence.confidence==='low'?'baja':item.evidence.confidence||'baja'} · {item.evidence.note}</div>}
  </>;
  const bWhy=<>
      {item.why&&<div style={{fontSize:"var(--text-sm)",color:'var(--ink-600)',fontFamily:'var(--font-mono)',marginTop:3,opacity:.85}}><span style={{fontWeight:700}}>Por qué:</span> {item.why}</div>}
  </>;
  const bRisk=<>
      {item.riskIfIgnored&&<div style={{fontSize:"var(--text-sm)",color:'var(--coral-600)',fontFamily:'var(--font-mono)',marginTop:2}}><span style={{fontWeight:700}}>Riesgo:</span> {item.riskIfIgnored}</div>}
  </>;
  const bIndice=<>
      {hasPrediction&&<div style={{fontSize:"var(--text-sm)",color:scoreDelta>0?'var(--accent-olive)':'var(--ink-600)',fontFamily:'var(--font-mono)',marginTop:2,fontWeight:700}}>Índice estimado: {Math.round(baseScore)}/100 → {Math.round(item.predictedScore)}/100 ({scoreDelta>=0?'+':''}{scoreDelta})</div>}
  </>;
  const bDisclaimer=<>
      {hasPrediction&&<div style={{fontSize:'var(--text-xs)',color:'var(--ink-600)'}}>Comparación del modelo; no garantiza rendimiento en producción.</div>}
  </>;
  const bClassNote=<>
      <ClassChangeNote change={classChange}/>
  </>;
  const bPreview=<>
      {item.apply&&<PeritoChangePreview changes={changes}/>}
  </>;
  const bSide=<>
      {item.sideEffect&&<div style={{fontSize:"var(--text-sm)",color:'var(--coral-600)',fontFamily:'var(--font-mono)',marginTop:2,fontWeight:700}}><span style={{display:'inline-flex',alignItems:'center',gap:4}}><AppIcon name="alert" size={11} color="var(--coral-600)" /> {item.sideEffect}</span></div>}
  </>;
  const bCombo=<>
      {item.comboApply&&<div style={{marginTop:4,padding:'6px 8px',background:'rgba(74,107,74,.08)',border:'1px solid rgba(74,107,74,.2)',borderRadius:4}}>
        {step?.kind==='comboApply'&&<PeritoStepSummary step={step}/>}
        <div style={{fontSize:"var(--text-sm)",color:'var(--accent-olive)',fontFamily:'var(--font-mono)',fontWeight:700}}>{item.comboLabel}</div>
        <div style={{fontSize:"var(--text-sm)",color:'var(--accent-olive)',fontFamily:'var(--font-mono)'}}>Índice estimado con ambos cambios: {Math.round(item.comboPredictedScore)}/100</div>
        <ClassChangeNote change={comboClassChange} testId="perito-combo-class-change"/>
        <PeritoChangePreview changes={comboChanges}/>
        <PeritoBalanceWarning adjustment={combo} lockedIds={lockedIds} testId="combo-unbalanced"/>
        <button disabled={!combo.balanced||!comboChanges.length} aria-label={`Aplicar corrección combinada: ${item.label}`} onClick={()=>onApply(item.comboApply,item.icon)} className="pi-apply" style={{marginTop:4}}>Aplicar corrección combinada</button>
      </div>}
  </>;
  return(
  <div className={`perito-item pi-${item.priority}`}>
    <div className="pi-icon-col">
      <span className="pi-icon">{item.icon}</span>
    </div>
    <div className="pi-body">
      <div className="pi-head">
        <span className="pi-label">{item.label}</span>
        {item.capped&&<span style={{fontSize:"var(--text-2xs)",fontWeight:700,color:'var(--brand-accent-text)',background:'rgba(200,112,64,.12)',border:'1px solid rgba(200,112,64,.3)',borderRadius:3,padding:'1px 6px'}}>tope alcanzado</span>}
        {item.notInStock&&<span style={{fontSize:"var(--text-2xs)",fontWeight:700,color:'var(--status-warn-text)',background:'rgba(160,120,40,.12)',border:'1px solid rgba(160,120,40,.3)',borderRadius:3,padding:'1px 6px'}}><span style={{display:'inline-flex',alignItems:'center',gap:3}}><AppIcon name="cart" size={10} /> no en bodega — a comprar</span></span>}
        {item.delta&&<span className="pi-delta">{item.delta}</span>}
      </div>
      {item.repeatedApply&&<div style={{fontSize:"var(--text-sm)",color:'var(--status-warn-text)',fontFamily:'var(--font-mono)',marginBottom:2}}>↻ Aplicado {item.repeatedApply}x en esta sesión y el problema sigue — considerar un ingrediente distinto o cambiar a “Paleta completa”.</div>}
      {step?.kind==='apply'&&<PeritoStepSummary step={step}/>}
      <div className="pi-action" dangerouslySetInnerHTML={{__html:item.action}}/>
      <div className="pi-effect">{item.effect}</div>
      <PeritoBalanceWarning adjustment={adjustment} lockedIds={lockedIds} testId="adjustment-unbalanced"/>
      {compact?<>{bRisk}{bSide}
        {step?.kind==='apply'&&bPreview}{bCombo}
        <details className="pi-more" data-testid="pi-more"><summary className="summary-tap">Detalle del ajuste</summary>{bDeltas}{bEvidence}{bWhy}{bIndice}{bDisclaimer}{bClassNote}{step?.kind!=='apply'&&bPreview}</details></>:<>{bDeltas}{bIndice}{bDisclaimer}{bRisk}{bSide}{bPreview}{bCombo}{(item.evidence||item.why||classChange)&&<details className="pi-more" data-testid="pi-evidence"><summary className="summary-tap">Ver evidencia</summary>{bEvidence}{bWhy}{bClassNote}</details>}</>}
    </div>
    <div className="pi-actions">
      {item.apply
        ?<button disabled={!adjustment.balanced||!changes.length} aria-label={`Aplicar ajuste: ${item.label}`} onClick={()=>onApply(item.apply,item.icon)} className="pi-apply">Aplicar ajuste</button>
        :<div className="pi-spacer"/>}
      {adjustment.balanced&&deltaSim?.resultingRecipe&&onMorph&&(
        <button
          type="button"
          title="Comparar y mezclar la receta activa con el resultado de esta sugerencia"
          onClick={()=>onMorph(deltaSim.resultingRecipe)}
          style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",fontWeight:700,padding:'5px 8px',background:'transparent',color:'var(--slate-700)',border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)',cursor:'pointer'}}>
          <AppIcon name="scale" size={13} style={{marginRight:4}} /> Comparar
        </button>
      )}
    </div>
  </div>
  );
});
