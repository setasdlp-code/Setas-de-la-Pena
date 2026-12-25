// Bitácora: lotes, bolsas, cosechas, comparador y ficha.
// El estado compartido vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const BitacoraSection=({isMobileViewport,setHasPickedSpecies,sKey,recipe,saved,goTab,setSelectedTrial,setConfirmDlg,setNoticeDlg,bitLotes,publicSyncStatus,bitBolsas,bagPhotos,saveBagPhoto,removeBagPhoto,bitCosechas,syncQueue,setSyncQueue,bitTab,bitActiveLoteId,setBitActiveLoteId,goBitTab,bitDashView,setBitDashView,setShowBitNuevo,setBitNuevoForm,setShowBitCosecha,openHarvestCapture,setPublicTraceModalLoteId,remoteSyncNote,requireAdmin,balanced,replaceDraft,confirmReplaceDraft,lotCodeDuplicates,buildBitNuevoForm,openThermalForLote,openThermalForCosecha,openThermalForCrate,sincronizarFichasPublicas,updateBitLote,updateBitBolsa,deleteBitCosecha,deleteBitLote,resetForPilot,calcLoteStats,calcLoteScore,invOps,compressImageToDataURL,workflow,loteLifecycleState,openBatchSheetModal,batchSheetApi,fieldOperatorRole,requestLotTransition,BatchDetailV2,BatchDetailMobile})=>(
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
