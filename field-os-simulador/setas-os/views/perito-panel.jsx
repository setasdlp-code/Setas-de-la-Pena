// Diagnóstico del Perito para la receta activa.
// El estado compartido vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const PeritoPanel=({sKey,recipe,numBags,kgBag,hObj,saved,setSaved,goTab,lockedIds,setShowAIFormModal,setAiFormResult,setAiFormError,phoneCompact,setPromptDlg,setNoticeDlg,showFlush,setShowFlush,showCompChart,setShowCompChart,showSpeciesRec,setShowSpeciesRec,peritoInventoryLoaded,setMorphTargetRecipe,openBuilderSubTab,effectiveINGS,optimizerINGS,histStats,effectiveSPP,sp,an,compositionComparison,hasCompositionEstimate,captureCompositionPrediction,dg,tr,stockMap,ebForecast,peritoEvaluate,substrateClassInfo,opt,productionReadiness,openProductionReadiness,realCostPerKg,modelAccuracy,similarTrial,recipeHistory,review,commitDraftEdit,applyOptStep,canUndoDraft,undoLastRec,autoImprove,applyReview,cancelReview,recompareReview,reviewStale,autoImproveSummary,firstStep,peritoItemKeys,formNextLabel,runFormNextAction})=>{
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
