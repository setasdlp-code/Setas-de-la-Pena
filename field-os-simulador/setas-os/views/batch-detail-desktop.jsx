// Ficha del lote en escritorio.
// El estado compartido vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const BatchDetailDesktopView=({lote,props,openLotMeasurement,clearZeroYield,setQrSelectedLoteId,setShowFieldActionModal,setShowThermalModal,setThermalLote,setThermalScope,setThermalBagEnd,ROOMS_CONFIG,bitBolsas,bitCosechas,syncQueue,setSyncQueue,goBitTab,setPublicTraceModalLoteId,roomCycles,remoteSyncNote,cycleClock,openThermalForLote,exportarSyncPendientes,calcLoteStats,workflow,loteLifecycleState,lifecycleLabel,lifecycleColor,actionLabel,operatorRole,PeritoContextPanel,buildSheetFor,runBatchAction,renderProcessData,renderProductionCalendar})=>{
  const stats=calcLoteStats(lote.id);
  const sheet=buildSheetFor(lote);
  const state=sheet?sheet.state:loteLifecycleState(lote);
  const isAdmin=props.isAdmin===true||props.isAdmin==='true';
  // Las acciones salen de la ficha (estado + permisos + bloqueos). Sin la ficha
  // se cae a la máquina de estados desnuda, nunca a un menú genérico.
  const actions=sheet?sheet.actions:(workflow?workflow.validActions(state,operatorRole).map(a=>({action:a,label:actionLabel[a]||a,blockedBy:null})):[]);
  const bolsas=bitBolsas.filter(b=>b.loteId===lote.id);const cosechas=bitCosechas.filter(c=>c.loteId===lote.id);
  const events=sheet
    ?sheet.timeline.map((e,i)=>({id:e.eventId||e.bagId||e.cosechaId||`${e.type}-${i}`,title:e.title,meta:[SetasBitacora.bogotaMoment(e.at),e.meta].filter(Boolean).join(' · '),kind:e.provenance}))
    :[...cosechas.map(c=>({id:c.id,title:`Cosecha · flush ${c.flush}`,meta:`${c.fecha} · ${c.pesoFresco} g`,kind:'measured'})),...bolsas.filter(b=>b.col100).map(b=>({id:b.id,title:`Colonización completa · ${b.codigo}`,meta:b.col100,kind:'manual'}))];
  return <article className="os-batch-detail-v2" data-testid="ux-v2-batch-detail" data-batch-state={state} data-batch-completeness={sheet?sheet.completenessPct:null}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10,gap:8,flexWrap:'wrap'}}>
      <button className="os-action os-detail-back" type="button" onClick={()=>goBitTab('bit_dash')}>Volver a lotes</button>
      <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
        <button className="os-action" type="button" onClick={()=>goBitTab('bit_bolsas',true)}>Ver tabla de bolsas</button>
        <button className="os-action" type="button" onClick={()=>goBitTab('bit_cosechas',true)}>Ver cosechas</button>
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
      // Un lote terminado no tiene oleadas por venir.
      if (!flushesForecast || ['closed','discarded','failed'].includes(loteLifecycleState(lote))) return null;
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

          {flushesForecast.inocAsumida&&<p data-testid="forecast-sin-inoculacion" style={{margin:'0 0 10px',fontSize:'var(--text-sm)',color:'var(--ink-1)'}}>Este lote no tiene fecha de inoculación: las fechas suponen que se inocula hoy.</p>}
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
    <CatalogReviewPanel snapshot={lote.recipeRef?.catalogReview}/>
    <LotMeasurementPanel lote={lote} cosechas={cosechas} onOpen={openLotMeasurement} onClearZero={clearZeroYield}/>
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
