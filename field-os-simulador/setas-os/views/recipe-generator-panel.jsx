// Escenarios · Generador de recetas (optimizador).
// El estado vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const RecipeGeneratorPanel=({hasPickedSpecies,sKey,recipe,goTab,invBase,setInvBase,invSupp,setInvSupp,invAer,setInvAer,invMin,setInvMin,invAerPct,setInvAerPct,invTargetCN,setInvTargetCN,invResult,setInvResult,lockedIds,optTarget,optMaxCost,setOptMaxCost,optResults,setOptResults,optRunning,setOptRunning,setGeneratorStatus,setGeneratorFocusTarget,optProfile,setOptProfile,generatorDisplayStatus,optUseStock,invLotes,setInvTab,formularMode,setFormularMode,showOptimizer,setShowOptimizer,setMorphTargetRecipe,peritoRequestIdRef,openBuilderSubTab,setLoadedFlash,effectiveINGS,optimizerINGS,sp,stockMap,replaceDraft,confirmReplaceDraft})=>(
  <section id="gen-panel" className="panel opt-panel" aria-labelledby="gen-panel-title" aria-busy={optRunning} style={{marginTop:18}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16,paddingBottom:10,borderBottom:'1px solid rgba(26,20,16,.1)',position:'sticky',top:0,zIndex:'var(--z-sticky-panel)',background:'var(--paper-50)'}}>
      <h2 className="sec" id="gen-panel-title" style={{margin:0,borderBottom:'none'}}>Generador de Recetas</h2>
      <div style={{display:'flex',gap:6,alignItems:'center'}}>
        <button type="button" className="tog" onClick={()=>openBuilderSubTab('formular')}>← Volver a Receta</button>
        <button type="button" className="tog" aria-pressed={showOptimizer} onClick={()=>setShowOptimizer(s=>!s)}>{showOptimizer?'Ocultar':'Mostrar'}</button>
      </div>
    </div>
    {generatorDisplayStatus&&<p className="generator-status" role="status" aria-live="polite" aria-atomic="true">{generatorDisplayStatus}</p>}
    {showOptimizer&&(<>
      <div style={{marginTop:0}}>
        <div className="seg-row" style={{marginBottom:14}}>
          <button className={'seg'+(formularMode==='auto'?' on':'')} aria-pressed={formularMode==='auto'} onClick={()=>setFormularMode('auto')}>Automática</button>
          <button className={'seg'+(formularMode==='manual'?' on':'')} aria-pressed={formularMode==='manual'} onClick={()=>setFormularMode('manual')}>Por objetivo C:N</button>
        </div>
        <div style={{fontFamily:'var(--font-mono)',fontSize:'var(--text-sm)',color:'var(--ink-700)',marginBottom:12,paddingBottom:10,borderBottom:'1px solid var(--paper-300)'}}>
          {formularMode==='auto'
            ?'Combinaciones base×suplemento óptimas para la especie — desde la bodega o toda la paleta.'
            :'Elegir dos ingredientes y un C:N objetivo. El sistema calcula las proporciones exactas.'}
        </div>
  {formularMode==='auto'&&(
    <div>
                <div style={{marginBottom:16}}>
                  <div className="generator-origin-control">
                    <p>{lockedIds.length?`${lockedIds.length} porcentaje${lockedIds.length===1?'':'s'} fijado${lockedIds.length===1?'':'s'} de la receta activa: la búsqueda debe conservarlos.`:'Buscar una nueva composición. Fijar porcentajes en la Mesa de Mezcla para conservarlos.'}</p>
                  </div>
                  {/* ── controles editoriales ── */}
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'0 20px',marginBottom:14}}>
                    <div style={{borderBottom:'1px solid var(--ink-900)',paddingBottom:4}}>
                      <label htmlFor="opt-max-cost" style={{display:'block',fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-2xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:'var(--ink-500)',marginBottom:4}}>Insumos · COP/kg seco máximo</label>
                      <input id="opt-max-cost" name="optimizerMaxCost" type="number" inputMode="numeric" min="0" step="100" value={optMaxCost||''} onChange={e=>setOptMaxCost(parseInt(e.target.value)||0)}
                        autoComplete="off" aria-describedby="opt-max-cost-help"
                        style={{width:'100%',border:'none',background:'transparent',fontFamily:'var(--font-mono)',fontSize:"var(--text-md)",color:'var(--ink-900)',padding:'2px 0'}} placeholder="Sin límite"/>
                      <span id="opt-max-cost-help" className="generator-cost-help">Sin límite si está vacío. Excluye tratamiento, spawn y empaque.</span>
                    </div>
                  </div>
                  {/* El origen se define una sola vez en el paso 02 del flujo. */}
                  <div style={{display:'flex',gap:16,alignItems:'flex-end',marginBottom:14,flexWrap:'wrap',position:'sticky',top:0,zIndex:'var(--z-sticky)',background:'var(--paper-50)',padding:'10px 0 10px',borderBottom:'1px solid var(--border-soft)',marginLeft:0,marginRight:0}}>
                    <div style={{display:'flex',flexDirection:'column',gap:4}}>
                      <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:'var(--text-2xs)',letterSpacing:'var(--sim-tracking-label)',textTransform:'uppercase',color:'var(--ink-500)'}}>Nivel</div>
                      <div className="chip-row">
                        {Object.entries(OPT_PROFILES).map(([k,p])=>(
                          <button key={k} className={'chip'+(optProfile===k?' on':'')} aria-pressed={optProfile===k} style={optProfile===k?{color:p.color,borderBottomColor:p.color}:undefined} onClick={()=>setOptProfile(k)}>{p.label}</button>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn dark"
                      disabled={optRunning||!hasPickedSpecies}
                      onClick={()=>{
                        setOptRunning(true);setOptResults(null);setGeneratorStatus('Calculando escenarios…');
                        const reqId=++peritoRequestIdRef.current;
                        setTimeout(()=>{
                          if(reqId!==peritoRequestIdRef.current) return;
                          let noStock=false;let _diag=null;
                          const byProfile={};
                          // Objetivos resueltos para la especie objetivo del generador (C1).
                          const optTargetSPP=SetasSpeciesTargetsApi.applyToSpp(SPP,optTarget,lockedIds.length?recipe:[],optimizerINGS);
                          Object.keys(OPT_PROFILES).forEach(pk=>{
                            try{
                              const out=runHybridRecipeSearch({
                                targetKey:optTarget,
                                recipe:lockedIds.length?recipe:[],
                                invLotes,
                                maxCost:optMaxCost,
                                ingredients:optimizerINGS,
                                useStock:optUseStock,
                                profileKey:pk,
                                stockMap,
                                lockedIds,
                                spp:optTargetSPP,
                              });
                              noStock=noStock||!!out.noStock;
                              // Viables primero y casi duplicados colapsados dentro de cada
                              // grupo: el orden del Perito se conserva y quien lea [0]
                              // (mezcla/morphing) recibe el primer Escenario viable.
                              byProfile[pk]=SetasGeneratorPresentationApi.presentRows((out.ranked||[]).slice(0,12).map(c=>
                                hybridOptimizerRow(c,optTarget,optimizerINGS,stockMap,pk,invLotes)
                              ));
                              const diag=hybridOptimizerDiag(out,optTarget,optimizerINGS,optUseStock,invLotes,pk,optTargetSPP);
                              const stockCount=diag.stockIds;
                              byProfile[`_diag_${pk}`]={stockCount,diag};
                              // Evidencia de producción tal como la adjuntó production-learning-bridge.js
                              // a searchScenarios() — solo lectura, no altera out.ranked ni su orden.
                              byProfile[`_evidence_${pk}`]=out.historicalEvidence||null;
                              if(pk===optProfile)_diag={stockCount,diag};
                            }catch(e){
                              byProfile[pk]=[];
                              const diag={error:e.message||String(e),profileKey:pk,targetKey:optTarget};
                              byProfile[`_diag_${pk}`]={stockCount:0,diag};
                              byProfile[`_evidence_${pk}`]=null;
                              if(pk===optProfile)_diag={stockCount:0,diag};
                            }
                          });
                          if(reqId!==peritoRequestIdRef.current) return;
                          // Sin fallback — cada perfil muestra solo lo que le corresponde
                          setOptResults({...byProfile,noStock,_diag});
                          setOptRunning(false);
                          const activeResults=byProfile[optProfile]||[];
                          const activeDiag=byProfile[`_diag_${optProfile}`]?.diag||_diag?.diag;
                          if(activeDiag?.error){
                            setGeneratorStatus('No se pudieron calcular escenarios. Revisar el diagnóstico del Generador.');
                          }else if(noStock){
                            setGeneratorStatus('No hay ingredientes en stock registrados. Agregarlos en Bodega.');
                          }else if(activeResults.length){
                            setGeneratorStatus(`${activeResults.length} escenario${activeResults.length===1?'':'s'} disponible${activeResults.length===1?'':'s'} para ${OPT_PROFILES[optProfile]?.label||optProfile}.`);
                            setGeneratorFocusTarget('generator-results-heading');
                          }else{
                            setGeneratorStatus('No hay combinaciones válidas. Revisar el diagnóstico del Generador.');
                            setGeneratorFocusTarget('generator-results-heading');
                          }
                        },50);
                      }}
                      style={{marginLeft:'auto',flex:'none',minWidth:0,padding:'6px 16px'}}>
                      {optRunning?<span><span className="spin" aria-hidden="true">↻</span> Calculando…</span>:'Calcular'}
                    </button>
                  </div>
                  {optUseStock?(()=>{const sc=[...new Set(invLotes.filter(l=>l.activo&&l.cantidadKgDisponible>0).map(l=>l.ingredienteId))].length;
                    return sc>0?(
                      <div style={{padding:'8px 12px',background:'var(--moss-tint)',border:'1px solid var(--moss-300)',borderRadius:'var(--sim-r-sm)',fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--moss-700,var(--accent-olive))',marginBottom:12}}>
                        Usando solo ingredientes en stock · {sc} disponibles en inventario
                      </div>
                    ):(
                      <div style={{padding:'10px 14px',background:'var(--status-warn-bg)',border:'1px solid var(--status-warn)',borderRadius:'var(--sim-r-sm)',fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--status-warn-text)',marginBottom:12}}>
                        Inventario vacío. Cambiar a <strong>Paleta completa</strong> para generar recetas con toda la paleta, o registrar compras en Inventario.
                      </div>
                    );
                  })():(
                    <div style={{padding:'8px 12px',background:'var(--coral-tint)',border:'1px solid var(--coral-300)',borderRadius:'var(--sim-r-sm)',fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--coral-600)',marginBottom:12}}>
                      Generando con toda la paleta compatible con {SPP[optTarget]?.name} · ignora inventario · ideal para diseñar la receta antes de comprar
                    </div>
                  )}
                  {optResults&&optResults[optProfile]&&(
                    <div>
                      <h3 id="generator-results-heading" tabIndex={-1} className="generator-results-heading" style={{fontFamily:"var(--font-body)",fontSize:"var(--text-xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:'var(--ink-500)',margin:'0 0 12px',paddingBottom:8,borderBottom:'1px solid var(--border-soft)'}}>
                        {(()=>{const p=SetasGeneratorPresentationApi.partitionRows(optResults[optProfile]);return SetasGeneratorPresentationApi.generatorHeadline({viable:p.viable.length,blocked:p.blocked.length,profileLabel:OPT_PROFILES[optProfile]?.label||optProfile});})()} · {optUseStock?'solo stock':'paleta completa'} · objetivos resueltos por composición
                      </h3>
                      {(()=>{
                        const evi=describePeritoEvidence(optResults[`_evidence_${optProfile}`]);
                        return(
                          <div style={{padding:'8px 12px',background:evi.hasEvidence?'var(--moss-tint)':'var(--paper-100)',border:`1px solid ${evi.hasEvidence?'var(--moss-300)':'var(--border-soft)'}`,borderRadius:'var(--sim-r-sm)',fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:evi.hasEvidence?'var(--moss-700,var(--accent-olive))':'var(--ink-500)',marginBottom:12}}>
                            {evi.hasEvidence
                              ?`Evidencia de producción del Perito: ${evi.sampleSize} lote${evi.sampleSize===1?'':'s'} real${evi.sampleSize===1?'':'es'} de ${SPP[optTarget]?.name||optTarget} · confianza ${evi.confidenceLabel} (observacional — no ajusta el score del Escenario)`
                              :`Sin resultados finales elegibles de producción para ${SPP[optTarget]?.name||optTarget} — Escenarios calculados solo con el modelo teórico.`}
                            {evi.exclusions&&<div>{evi.exclusions}. Observaciones disponibles como contexto.</div>}
                          </div>
                        );
                      })()}
                      <div className="generator-comparison" role="region" aria-label="Comparación de alternativas" tabIndex={0}>
                        <table><caption>Alternativas · valores estimados del modelo · costo de catálogo sin tratamiento</caption>
                          <thead><tr><th scope="col">Alternativa</th><th scope="col">Score</th><th scope="col">C:N</th><th scope="col">N %</th><th scope="col">COP/kg seco</th><th scope="col">Detalle</th></tr></thead>
                          <tbody>{optResults[optProfile].map((r,i)=><tr key={i}><th scope="row">#{i+1}{SetasGeneratorPresentationApi.isViableRow(r)?'':' · No ejecutar'}</th><td>{r.score}</td><td>{r.an.cn.toFixed(1)}</td><td>{r.an.avgN.toFixed(2)}</td><td>{Math.round(r.an.cost).toLocaleString('es-CO')}</td><td><button type="button" onClick={()=>{const el=document.querySelector(`[data-result-id="${i}"]`);const det=el?.closest('details');if(det)det.open=true;el?.scrollIntoView({block:'start'});}}>Ver composición</button></td></tr>)}</tbody>
                        </table>
                      </div>
                      {(()=>{const genCards=optResults[optProfile].map((r,i)=>{
                        const mainIngs=r.recipe.map(x=>{const g=INGS.find(ing=>ing.id===x.id);return g?`${g.name} ${x.p}%`:x.id;}).filter(Boolean);
                        const baseSig=r.recipe.map(x=>x.id).filter(id=>{const g=INGS.find(ing=>ing.id===id);return g&&g.role==='base_carbono';}).sort().join('+');
                        return(
                          <div key={i} className="opt-result" data-result-id={i} data-base-signature={baseSig}>
                            <div className="opt-result-head">
                              <div className="opt-rank">#{i+1}</div>
                              <div style={{display:'flex',flexDirection:'column',gap:1}}>
                                <div className="opt-score">{r.score}</div>
                                <div className="opt-score-lbl">SCORE</div>
                              </div>
                              <div className="opt-pills" style={{flex:1}}>
                                {mainIngs.map((s,j)=><span key={j} className="opt-pill">{s}</span>)}
                                {r.suppOverLimit&&<span className="opt-pill" style={{background:'var(--status-attention-bg)',borderColor:'var(--status-attention)',color:'var(--status-attention-text)',display:'inline-flex',alignItems:'center',gap:4}}><AppIcon name="alert" size={11} color="currentColor" /> Supl. {r.suppPct.toFixed(0)}% &gt; límite</span>}
                                {r.unpricedIds?.length>0&&<span className="opt-pill" data-testid="generator-unpriced-warning" style={{background:'var(--status-attention-bg)',borderColor:'var(--status-attention)',color:'var(--status-attention-text)',display:'inline-flex',alignItems:'center',gap:4}}><AppIcon name="alert" size={11} color="currentColor" /> {`Sin precio en Bodega: ${r.unpricedIds.map(id=>INGS.find(g=>g.id===id)?.name||id).join(', ')}. El costo mostrado está subestimado.`}</span>}
                              </div>
                              <div style={{display:'flex',flexDirection:'column',gap:4}}>
                                <button className="opt-load" onClick={()=>confirmReplaceDraft(r.recipe,{sKey:optTarget},()=>{replaceDraft(r.recipe,{sKey:optTarget,lockedIds:lockedIds.filter(id=>r.recipe.some(item=>item.id===id))});openBuilderSubTab('formular');goTab('formular');setLoadedFlash(true);setTimeout(()=>setLoadedFlash(false),2200);})}><AppIcon name="bowl" size={12} style={{marginRight:4}} /> Cargar en Mesa</button>
                                <button className="opt-load" style={{background:'var(--moss-600,var(--accent-olive))',borderColor:'var(--moss-700,var(--accent-olive))'}} onClick={()=>confirmReplaceDraft(r.recipe,{sKey:optTarget},()=>{replaceDraft(r.recipe,{sKey:optTarget,lockedIds:lockedIds.filter(id=>r.recipe.some(item=>item.id===id))});goTab('produccion');})} disabled={!SetasGeneratorPresentationApi.isViableRow(r)} title={SetasGeneratorPresentationApi.isViableRow(r)?undefined:'Escenario marcado «No ejecutar»: cargarlo en la Mesa para corregirlo antes de planificar.'}>Planificar lote</button>
                                <button type="button" className="opt-load" style={{background:'var(--slate-800)',borderColor:'var(--slate-900)',color:'var(--paper-50)'}} onClick={()=>{setMorphTargetRecipe({rows:r.recipe,species:optTarget});openBuilderSubTab('generador',{mode:'morphing'});}}><AppIcon name="scale" size={12} style={{marginRight:4}} /> Comparar</button>
                              </div>
                            </div>
                            <div className="generator-candidate-context" data-testid="generator-candidate-context">
                              C:N objetivo {r.an.sp?.cn_optimal?.min}–{r.an.sp?.cn_optimal?.max}:1
                              {' · '}Humedad objetivo {r.an.moistureTarget??r.an.sp?.moisture?.ideal}%
                              {' · '}{calcTreatment(r.an,optTarget,{[optTarget]:r.an.sp})?.name}
                            </div>
                            <div className="opt-metrics">
                              {(()=>{
                                const tOpt=calcTreatment(r.an, optTarget, {[optTarget]:r.an.sp});
                                const eCost=tOpt?.energy?.cop_per_kg_seco||0;
                                const totalCost=Math.round(r.an.cost)+eCost;
                                return[
                                  {l:'C:N',v:`${r.an.cn.toFixed(1)}:1`},
                                  {l:'N%',v:`${r.an.avgN.toFixed(2)}%`},
                                  {l:'EB',v:(b=>`${b.low}–${b.high}%`)(ebBandFor(r.an))},
                                  {l:'Insumos + trat./kg seco',v:totalCost>0?`${totalCost.toLocaleString('es-CO')}`:'--',
                                   sub:eCost>0?`ing ${Math.round(r.an.cost).toLocaleString()}+proc ${eCost.toLocaleString()}`:null},
                                ];
                              })().map(m=>(
                                <div key={m.l} className="opt-met">
                                  <div className="opt-met-lbl">{m.l}</div>
                                  <div className="opt-met-val" style={{fontSize:m.v&&m.v.length>6?14:18}}>{m.v}</div>
                                  {m.sub&&<div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-micro)",color:'var(--ink-500)',lineHeight:1.3,marginTop:1}}>{m.sub}</div>}
                                </div>
                              ))}
                            </div>
                            {r.agronomicInsights?.length>0&&<div style={{marginTop:8,padding:'7px 10px',borderLeft:'3px solid var(--moss-500,var(--accent-olive))',fontSize:'var(--text-sm)',color:'var(--ink-600)'}}>
                              <b>Lectura agronómica · {r.evidenceClassification?.label||'Tier 3 · hipótesis/modelo'}:</b> {r.agronomicInsights.slice(0,2).map(x=>x.message).join(' ')}
                            </div>}
                            {/* Riesgo + bodega produce */}
                            <div style={{display:'flex',gap:0,background:'var(--paper-100)',borderTop:'1px solid var(--border-soft)'}}>
                              <div style={{flex:1,padding:'7px 10px',borderRight:'1px solid var(--border-soft)'}}>
                                <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-600)',marginBottom:2}}>Seguridad modelada</div>
                                <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-base)",fontWeight:700,color:r.riskScore>=80?'var(--accent-olive)':r.riskScore>=55?'var(--ochre-500)':'var(--status-error)'}}>{r.riskScore??'—'}/100</div>
                              </div>
                              {r.maxKgWet!=null&&(
                                <div style={{flex:2,padding:'7px 10px'}}>
                                  <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-600)',marginBottom:2}}>Bodega produce</div>
                                  <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-base)",fontWeight:700,color:'var(--slate-700,var(--accent-blue-grey))'}}>{r.maxKgWet>0?`hasta ${r.maxKgWet} kg húmedos`:'stock insuficiente'}</div>
                                </div>
                              )}
                            </div>
                            {r.an.cost>0&&(()=>{
                              const tOpt2=calcTreatment(r.an, optTarget, {[optTarget]:r.an.sp});
                              const eCost2=tOpt2?.energy?.cop_per_kg_seco||0;
                              const bags=[
                                {nom:'Bolsa 20×50',kgH:1.8},
                                {nom:'Bolsa 18×35',kgH:1.0},
                                {nom:'Punch bag',kgH:3.5},
                              ];
                              const hFactor=1-(r.an.moistureTarget??r.an.sp?.moisture?.ideal??65)/100;
                              return(
                                <div style={{display:'flex',gap:0,borderTop:'1px solid var(--border-soft)',borderBottom:'none'}}>
                                  {bags.map(b=>{
                                    const kgSeco=b.kgH*hFactor;
                                    const costBolsa=Math.round((r.an.cost+eCost2)*kgSeco);
                                    return(
                                      <div key={b.nom} style={{flex:1,padding:'5px 8px',borderRight:'1px solid var(--border-soft)',textAlign:'center',background:'var(--paper-50)'}}>
                                        <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-700)',marginBottom:2,letterSpacing:'var(--sim-tracking-label)',fontWeight:600}}>{b.nom}</div>
                                        <div style={{fontFamily:'var(--font-num)',fontSize:"var(--text-base)",color:'var(--coral-700)',fontWeight:700}}>${costBolsa.toLocaleString('es-CO')}</div>
                                        <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-600)',fontWeight:500}}>COP / bolsa · insumos + tratamiento</div>
                                      </div>
                                    );
                                  })}
                                </div>
                              );
                            })()}
                            {(()=>{
                              const t=calcTreatment(r.an, optTarget, {[optTarget]:r.an.sp});
                              if(!t) return null;
                              const tc=t.col==='autoclave'
                                ?{bg:'var(--status-error-bg)',br:'color-mix(in srgb, var(--status-error) 35%, var(--paper-50))',fg:'var(--brand-accent-text)',lbl:'Autoclave 121°C / 18.5–19 PSI'}
                                :t.col==='thermal'
                                ?{bg:'var(--status-attention-bg)',br:'var(--status-attention)',fg:'var(--status-attention-text)',lbl:'Pasteurización 65–75°C núcleo'}
                                :{bg:'var(--status-ok-bg)',br:'var(--status-ok-marker)',fg:'var(--status-ok)',icon:'',lbl:'CWLP — Cal en Frío pH≥12'};
                              return(
                                <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'5px 14px',background:tc.bg,borderTop:`1px solid ${tc.br}`}}>
                                  <span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:tc.fg,fontWeight:700}}>{tc.icon} {tc.lbl} · {t.time.split('(')[0].trim()}</span>
                                  <span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:tc.fg,opacity:.8}}>Spawn {t.spawn}%</span>
                                </div>
                              );
                            })()}
                          </div>
                        );
                      });
                      const nViable=optResults[optProfile].filter(SetasGeneratorPresentationApi.isViableRow).length;
                      const blockedCards=genCards.slice(nViable);
                      return(<>{genCards.slice(0,nViable)}{blockedCards.length>0&&(
                        <details data-testid="generator-blocked-group" className="generator-blocked-group" style={{marginTop:12,border:'1px dashed var(--border-soft)',borderRadius:'var(--sim-r-sm)',padding:'8px 12px'}}>
                          <summary style={{cursor:'pointer',fontFamily:'var(--font-body)',fontWeight:700,fontSize:'var(--text-sm)',color:'var(--status-error)'}}>{`Combinaciones descartadas — No ejecutar (${blockedCards.length})`}</summary>
                          {blockedCards}
                        </details>
                      )}</>);
                      })()}
                    </div>
                  )}
                  {!optRunning&&optResults&&!optResults.noStock&&optResults[optProfile]?.length===0&&(
                    <div style={{padding:'18px',fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--ink-700)',border:'1px dashed var(--border-soft)',borderRadius:'var(--sim-r-sm)',background:'var(--paper-100)'}}>
                      {(()=>{const d=optResults[`_diag_${optProfile}`]||{diag:optResults._diag?.diag};const diag=d?.diag;return diag?(
                        <div>
                          <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-sm)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--coral-700)',marginBottom:10}}>Sin combinaciones válidas — diagnóstico</div>
                          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'4px 16px',marginBottom:12}}>
                            {[
                              ['Stock en bodega',diag.stockIds],
                              ['Disponibles para especie (pool)',diag.poolSize],
                              ['Bases carbono compatibles',diag.bases],
                              ['Suplementos N compatibles',diag.supps],
                              ['Combinaciones evaluadas',diag.tried],
                              ['Resultados antes de filtros',diag.resultsRaw],
                              ['Límite suplementación',diag.suppLimit+'%'],
                              ['Perfil activo',OPT_PROFILES[diag.profileKey]?.label||diag.profileKey],
                            ].map(([lb,v])=>(
                              <div key={lb} style={{display:'flex',justifyContent:'space-between',padding:'3px 0',borderBottom:'1px solid var(--paper-300)'}}>
                                <span style={{color:'var(--ink-500)'}}>{lb}</span>
                                <span style={{fontWeight:700,color:Number(v)===0?'var(--coral-700)':'var(--ink-900)'}}>{v}</span>
                              </div>
                            ))}
                          </div>
                          {diag.error&&<p role="alert">No se pudo completar la búsqueda: {diag.error}</p>}
                          {(()=>{const why=!diag.error&&SetasGeneratorPresentationApi.explainEmptySearch(diag,OPT_PROFILES[diag.profileKey]?.label||diag.profileKey);return why?<p data-testid="generator-empty-reason" data-reason={why.code}>{why.message}</p>:null;})()}
                          {diag.rejectionReasons?.length>0&&<div data-testid="generator-rejection-reasons">
                            <strong>Restricciones encontradas en la búsqueda</strong>
                            <ul>{diag.rejectionReasons.slice(0,5).map(reason=><li key={reason.code}>{describeSearchRejection(reason.code,optimizerINGS)} <span>({reason.count} evaluaciones)</span></li>)}</ul>
                            <p>Un escenario puede incumplir varias restricciones. Este diagnóstico describe la búsqueda explorada, no demuestra que no exista otra fórmula.</p>
                          </div>}
                          {!diag.error&&!diag.rejectionReasons?.length&&!SetasGeneratorPresentationApi.explainEmptySearch(diag,OPT_PROFILES[diag.profileKey]?.label||diag.profileKey)&&<p>No se encontraron alternativas con este contexto. Revisar ingredientes habilitados, porcentajes fijados y perfil; volver a calcular después de cambiar una restricción.</p>}
                          {diag.bases>0&&<div style={{marginTop:8,lineHeight:1.6}}><b>Bases:</b> {diag.baseNames.join(', ')}</div>}
                          {diag.supps>0&&<div style={{marginTop:3,lineHeight:1.6}}><b>Suplementos:</b> {diag.suppNames.join(', ')}</div>}
                        </div>
                      ):(<div style={{textAlign:'center',padding:'20px 0',color:'var(--ink-500)'}}>Seleccionar especie y Calcular.</div>);})()}</div>
                  )}
                  {!optRunning&&optResults&&optResults.noStock&&(
                    <button type="button" onClick={()=>{goTab('inventario');setInvTab('compra');}} style={{width:'100%',font:'inherit',cursor:'pointer',textAlign:'center',padding:'32px 20px',fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--status-attention-text)',border:'1px dashed var(--status-attention)',borderRadius:'var(--sim-r-sm)',background:'var(--status-warn-bg)'}}>
                      Sin stock registrado. Agregar ingredientes en <strong>Bodega → Compra</strong>.
                    </button>
                  )}
                </div>
              </div>
  )}                              {formularMode==='manual'&&(
    <TargetCnPanel
      sKey={sKey}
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
      setGeneratorStatus={setGeneratorStatus}
      setGeneratorFocusTarget={setGeneratorFocusTarget}
      openBuilderSubTab={openBuilderSubTab}
      setLoadedFlash={setLoadedFlash}
      effectiveINGS={effectiveINGS}
      sp={sp}
      replaceDraft={replaceDraft}
      confirmReplaceDraft={confirmReplaceDraft}
    />
  )}
      </div>
    </>)}
  </section>
);
