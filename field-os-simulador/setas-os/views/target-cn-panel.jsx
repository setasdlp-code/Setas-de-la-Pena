// Escenarios · Por objetivo C:N: proporciones exactas de dos ingredientes.
// El estado vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const TargetCnPanel=({sKey,goTab,invBase,setInvBase,invSupp,setInvSupp,invAer,setInvAer,invMin,setInvMin,invAerPct,setInvAerPct,invTargetCN,setInvTargetCN,invResult,setInvResult,setGeneratorStatus,setGeneratorFocusTarget,openBuilderSubTab,setLoadedFlash,effectiveINGS,sp,replaceDraft,confirmReplaceDraft})=>(
  <div className="panel panel-accent">
              <div className="sec">Formulación por Objetivo C:N</div>
              <div style={{marginBottom:16,padding:'8px 12px',background:'var(--paper-200)',border:'1px solid var(--paper-300)',fontFamily:"var(--font-body)",fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-500)',lineHeight:1.6}}>
                Seleccionar dos ingredientes y un C:N objetivo — el sistema calcula las proporciones exactas.
              </div>
              {sp&&(
                <div className="manual-species-summary" style={{display:'flex',gap:24,marginBottom:16,paddingBottom:12,borderBottom:'1px solid var(--border-soft)'}}>
                  <div>
                    <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-2xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:'var(--ink-500)',marginBottom:2}}>Especie activa</div>
                    <div style={{fontFamily:'var(--font-display)',fontStyle:'italic',fontSize:"var(--text-md)",color:'var(--ink-900)'}}>{sp.name}</div>
                  </div>
                  <div>
                    <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-2xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:'var(--ink-500)',marginBottom:2}}>C:N ideal</div>
                    <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-md)",color:'var(--ink-900)'}}>{sp.cn_optimal.ideal}:1</div>
                  </div>
                  <div>
                    <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-2xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:'var(--ink-500)',marginBottom:2}}>Rango</div>
                    <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-md)",color:'var(--ink-900)'}}>{sp.cn_optimal.min}–{sp.cn_optimal.max}</div>
                  </div>
                  <div>
                    <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-2xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:'var(--ink-500)',marginBottom:2}}>N objetivo</div>
                    <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-md)",color:'var(--ink-900)'}}>{sp.n_optimal.min}–{sp.n_optimal.max}%</div>
                  </div>
                </div>
              )}
              <div className="inv-grid">
                <div className="inv-field">
                  <label htmlFor="inv-base">Ingrediente base (carbono)</label>
                  <select id="inv-base" name="manualBaseIngredient" value={invBase} onChange={e=>setInvBase(e.target.value)}>
                    <option value="">— Seleccionar —</option>
                    {INGS.filter(g=>g.role==='base_carbono'&&g.cn>0&&g.n>0&&g.cs.includes(sKey)).map(g=>(
                      <option key={g.id} value={g.id}>{g.name} · C:N {g.cn}:1 · N {g.n}%</option>
                    ))}
                  </select>
                </div>
                <div className="inv-field">
                  <label htmlFor="inv-supp">Suplemento nitrógeno</label>
                  <select id="inv-supp" name="manualNitrogenSupplement" value={invSupp} onChange={e=>setInvSupp(e.target.value)}>
                    <option value="">— Seleccionar —</option>
                    {INGS.filter(g=>['suplemento_n','suplemento_medio'].includes(g.role)&&g.cn>0&&g.n>0&&g.cs.includes(sKey)).map(g=>(
                      <option key={g.id} value={g.id}>{g.name} · C:N {g.cn}:1 · N {g.n}%</option>
                    ))}
                  </select>
                </div>
                <div className="inv-field">
                  <label htmlFor="inv-aer">Aireador (opcional)</label>
                  <select id="inv-aer" name="manualAerator" value={invAer} onChange={e=>setInvAer(e.target.value)}>
                    <option value="">— Ninguno —</option>
                    {INGS.filter(g=>g.role==='aireador'&&g.cs.includes(sKey)).map(g=>(
                      <option key={g.id} value={g.id}>{g.name}</option>
                    ))}
                  </select>
                </div>
                <div className="inv-field">
                  <label htmlFor="inv-min">Mineral / corrector pH (%)</label>
                  <input id="inv-min" name="manualMineralPct" type="number" min="0" max="10" step="0.5" inputMode="decimal" autoComplete="off" required value={invMin} onChange={e=>setInvMin(parseFloat(e.target.value)||0)}/>
                </div>
                {invAer&&(
                  <div className="inv-field">
                    <label htmlFor="inv-aerpct">Aireador fijo (%)</label>
                    <input id="inv-aerpct" name="manualAeratorPct" type="number" min="5" max="25" step="1" inputMode="numeric" autoComplete="off" required value={invAerPct} onChange={e=>setInvAerPct(parseInt(e.target.value)||10)}/>
                  </div>
                )}
              </div>
              <div style={{marginBottom:18}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',marginBottom:8}}>
                  <span style={{fontFamily:"var(--font-body)",fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-500)'}}>C:N objetivo</span>
                  <span style={{fontFamily:"var(--font-num)",fontSize:28,fontWeight:600,color:sp&&invTargetCN>=sp.cn_optimal.min&&invTargetCN<=sp.cn_optimal.max?'var(--moss-500)':'var(--coral-500)'}}>{invTargetCN}:1</span>
                </div>
                <input name="manualTargetCN" type="range" min="10" max="120" step="1" value={invTargetCN} onChange={e=>setInvTargetCN(parseInt(e.target.value))} aria-label="Relación C:N objetivo" aria-valuetext={`${invTargetCN}:1`} style={{width:'100%',accentColor:'var(--coral-500)',marginBottom:6}}/>
                {sp&&(
                  <div style={{position:'relative',height:4,background:'var(--paper-300)',borderRadius:2}}>
                    <div style={{position:'absolute',left:`${((sp.cn_optimal.min-10)/110)*100}%`,width:`${((sp.cn_optimal.max-sp.cn_optimal.min)/110)*100}%`,height:'100%',background:'rgba(77,98,53,.35)',borderRadius:2}}/>
                    <div style={{position:'absolute',left:`${((sp.cn_optimal.ideal-10)/110)*100}%`,width:2,height:'220%',top:'-60%',background:'var(--moss-500)',borderRadius:1}}/>
                  </div>
                )}
                <div style={{display:'flex',justifyContent:'space-between',marginTop:7,fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",color:'var(--border-soft)'}}>
                  <span>10</span>
                  {sp&&<span style={{color:'var(--moss-500)'}}>óptimo {sp.cn_optimal.min}–{sp.cn_optimal.max}</span>}
                  <span>120</span>
                </div>
              </div>
              <button className="btn pri" style={{width:'100%',padding:13,fontSize:"var(--text-sm)",letterSpacing:'var(--tracking-button)'}} disabled={!invBase||!invSupp}
                onClick={()=>{
                  setGeneratorStatus('Calculando proporciones…');
                  const reportManualError=message=>{
                    setGeneratorStatus('');
                    setInvResult({error:message});
                    setGeneratorFocusTarget('manual-result-message');
                  };
                  const bI=INGS.find(i=>i.id===invBase);
                  const sI=INGS.find(i=>i.id===invSupp);
                  if(!bI||!sI) return;
                  const T=invTargetCN, pMin=invMin, pAer=invAer?invAerPct:0;
                  const pRem=100-pMin-pAer;
                  if(pRem<=2){reportManualError('Los porcentajes fijos superan 98%. Reducir mineral o aireador.');return;}
                  const bDry=1-Math.min(0.92,Math.max(0,(bI.moisture||0)/100));
                  const sDry=1-Math.min(0.92,Math.max(0,(sI.moisture||0)/100));
                  const cb=bI.c*bDry, nb=bI.n*bDry, cs=sI.c*sDry, ns=sI.n*sDry;
                  const denom=(cb-cs)-T*(nb-ns);
                  if(Math.abs(denom)<0.001){reportManualError('Ingredientes demasiado similares en C:N. Elegir una base de mayor C:N o un suplemento con más N.');return;}
                  const ps=pRem*(cb-T*nb)/denom;
                  const pb=pRem-ps;
                  if(ps<0||pb<0||ps>pRem){
                    const cnMin=Math.min(bI.cn,sI.cn).toFixed(0), cnMax=Math.max(bI.cn,sI.cn).toFixed(0);
                    reportManualError(`C:N ${T}:1 no alcanzable con estos ingredientes. Rango posible: ${cnMin}–${cnMax}:1`);
                    return;
                  }
                  const res=[];
                  res.push({id:invBase,p:Math.round(pb*10)/10});
                  res.push({id:invSupp,p:Math.round(ps*10)/10});
                  if(invAer&&pAer>0) res.push({id:invAer,p:pAer});
                  if(pMin>0) res.push({id:'carbonato_calcio',p:pMin});
                  const anRes=analyze(res,sKey,effectiveINGS);
                  setInvResult({recipe:res,an:anRes});
                  setGeneratorStatus('Proporciones calculadas. Revisar el resultado antes de cargarlo en Mesa de Mezcla.');
                  setGeneratorFocusTarget('manual-result-heading');
                }}
              >⇌ Calcular proporciones exactas</button>
              {invResult&&(
                <div className="inv-result">
                  {invResult.error
                    ?<div id="manual-result-message" tabIndex={-1} role="alert" style={{color:'var(--coral-500)',fontFamily:"var(--font-num)",fontSize:18,fontStyle:'italic',lineHeight:1.5}}>{invResult.error}</div>
                    :(<>
                      <h3 id="manual-result-heading" tabIndex={-1} className="sec" style={{marginTop:0}}>Resultado</h3>
                      <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:14}}>
                        {invResult.recipe.map(r=>{
                          const g=INGS.find(i=>i.id===r.id);
                          return g?(
                            <div key={r.id} style={{padding:'10px 16px',background:'var(--paper-50)',border:'1px solid var(--border-soft)',minWidth:100,textAlign:'center'}}>
                              <div style={{fontFamily:"var(--font-body)",fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-500)',marginBottom:4}}>{g.name.length>18?g.name.slice(0,18)+'…':g.name}</div>
                              <div style={{fontFamily:"var(--font-num)",fontSize:32,fontWeight:300,color:'var(--coral-500)',lineHeight:1}}>{r.p}<span style={{fontSize:"var(--text-base)",color:'var(--ink-500)',marginLeft:1}}>%</span></div>
                            </div>
                          ):null;
                        })}
                      </div>
                      {invResult.an&&(
                        <div className="manual-result-metrics" style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:6,marginBottom:14}}>
                          {[
                            {l:'C:N logrado',v:`${invResult.an.cn.toFixed(1)}:1`,ok:sp&&invResult.an.cn>=sp.cn_optimal.min&&invResult.an.cn<=sp.cn_optimal.max},
                            {l:'Nitrógeno',v:`${invResult.an.avgN.toFixed(2)}%`,ok:sp&&invResult.an.avgN>=sp.n_optimal.min&&invResult.an.avgN<=sp.n_optimal.max},
                            {l:'EB esperada',v:(b=>`${b.low}–${b.high}%`)(ebBandFor(invResult.an)),ok:invResult.an.eb>=90},
                            {l:'Costo/kg seco',v:`$${Math.round(invResult.an.cost).toLocaleString('es-CO')}`,neutral:true},
                          ].map((m,i)=>(
                            <div key={i} title={m.neutral?COST_NO_TARGET_TITLE:undefined} style={{background:'var(--paper-50)',border:`1px solid ${!m.neutral&&m.ok?'var(--moss-500)':'var(--border-soft)'}`,padding:'10px 12px',textAlign:'center'}}>
                              <div style={{fontFamily:"var(--font-body)",fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-500)',marginBottom:4}}>{m.l}</div>
                              <div style={{fontFamily:"var(--font-num)",fontSize:20,fontWeight:600,color:m.neutral?'var(--ink-700)':m.ok?'var(--moss-500)':'var(--coral-500)'}}>{m.v}</div>
                            </div>
                          ))}
                        </div>
                      )}
                      <button className="btn pri" style={{width:'100%',minHeight:44}} onClick={()=>confirmReplaceDraft(invResult.recipe,{},()=>{replaceDraft(invResult.recipe,{sKey});openBuilderSubTab('formular');goTab('formular');setLoadedFlash(true);setTimeout(()=>setLoadedFlash(false),2200);})}><AppIcon name="bowl" size={13} style={{marginRight:6}} /> Cargar en Mesa de Mezcla</button>
                    </>)
                  }
                </div>
              )}
            </div>
);
