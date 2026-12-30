// Ficha del lote en teléfono.
// El estado compartido vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const BatchDetailMobileView=({lote,isModal = false,openLotMeasurement,clearZeroYield,setQrSelectedLoteId,setShowFieldActionModal,ROOMS_CONFIG,autoclaveQual,liveTelemetry,bitBolsas,bitCosechas,syncQueue,setSyncQueue,traceInoculationRequest,setTraceInoculationRequest,goBitTab,setShowBitCosecha,openHarvestCapture,setPublicTraceModalLoteId,roomCycles,remoteSyncNote,cycleClock,cycleTargetsApi,effectiveRoomBands,encolarSync,exportarSyncPendientes,workflow,loteLifecycleState,lifecycleLabel,actionLabel,operatorRole,PeritoContextPanel,buildSheetFor,maybeCloseInoculation,saveLotTraceEvent,traceActor,openRegistrarBolsas,runBatchAction,renderProcessData,renderProductionCalendar})=>{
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

      <CatalogReviewPanel snapshot={lote.recipeRef?.catalogReview}/>
      <LotMeasurementPanel mobile lote={lote} cosechas={(bitCosechas || []).filter(c => c.loteId === lote.id)} onOpen={openLotMeasurement} onClearZero={clearZeroYield} />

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
