// Confirmación del lanzamiento de un lote a producción.
// El estado vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const ProductionLaunchModal=({ROOMS_CONFIG,setShowProdLaunchModal,prodLaunchForm,setProdLaunchForm,bitLotes,launching,procedenciaHumedades,ejecutarLanzamientoProduccion})=>{
  const f = prodLaunchForm;
  const allInsumosOk = f.insumos.length > 0 && f.insumos.every(i => i.ok);
  const room = ROOMS_CONFIG[f.sala] || ROOMS_CONFIG.martha_01;

  return (
    <AccessibleModal
      id="prod-launch-modal"
      onClose={() => setShowProdLaunchModal(false)}
      label="Lanzador de producción de lote"
      dialogStyle={{width:680,maxWidth:'calc(100vw - 32px)'}}
    >
      <div className="prod-launch-modal" data-testid="prod-launch-modal">
        <h2 className="inv-modal-title"><AppIcon name="rocket" size={15} style={{marginRight:6}} /> Lanzador de Producción de Lote</h2>
        {/* Resumen Superior */}
        <div className="prod-launch-summary">
          <div className="prod-launch-stat">
            <span className="prod-launch-stat-lbl">Lote</span>
            <span className="prod-launch-stat-val" style={{fontFamily:'var(--font-mono)',fontSize:14}}>{f.codigo}</span>
          </div>
          <div className="prod-launch-stat">
            <span className="prod-launch-stat-lbl">Especie</span>
            <span className="prod-launch-stat-val" style={{fontSize:14}}>{f.especie}</span>
          </div>
          <div className="prod-launch-stat">
            <span className="prod-launch-stat-lbl">Tamaño</span>
            <span className="prod-launch-stat-val">{f.numBolsas} bolsas ({ (f.numBolsas * f.pesoHumedo).toFixed(1) } kg)</span>
          </div>
          <div className="prod-launch-stat">
            <span className="prod-launch-stat-lbl">Humedad</span>
            <span className="prod-launch-stat-val">{f.humedad}%</span>
          </div>
        </div>
        {(()=>{const h=procedenciaHumedades(f.plan&&f.plan.preparation);
          return h?<div data-testid="launch-humedad-procedencia" className={'os-provenance-notice'+(h.estimados.length?' os-provenance-notice--estimated':'')} style={{marginBottom:12}}>{h.texto}</div>:null;})()}

        <p>{f.plan.preparation.revision} · agua {f.plan.preparation.totals.waterToAddKg.toFixed(4)} L · pesaje {f.plan.preparation.weighing.resolutionG} g · Bodega a 1 g.</p>
        {/* Desglose de Insumos y Descuento en Bodega */}
        <div>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',marginBottom:6}}>
            <span style={{fontFamily:'var(--font-mono)',fontSize:11,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.05em',color:'var(--ink-1)'}}>
              <AppIcon name="box" size={14} style={{marginRight:6}} /> Insumos a Descontar de Bodega
            </span>
            <span style={{fontFamily:'var(--font-mono)',fontSize:11,color: allInsumosOk ? 'var(--moss-700)' : 'var(--coral-500)'}}>
              {allInsumosOk ? <span style={{display:'inline-flex',alignItems:'center',gap:4}}><AppIcon name="check" size={11} color="var(--moss-700)" /> Stock suficiente para todo el batch</span> : <span style={{display:'inline-flex',alignItems:'center',gap:4}}><AppIcon name="alert" size={11} color="var(--coral-500)" /> Algunos insumos requieren compra</span>}
            </span>
          </div>

          {f.plan?.shortfalls?.length > 0 && (
            <div style={{fontFamily:'var(--font-mono)',fontSize:11,color:'var(--coral-500)',background:'var(--status-error-bg)',border:'1px solid var(--coral-200)',borderRadius:'var(--sim-radius-sm)',padding:'8px 10px',marginBottom:8}}>
              <AppIcon name="alert" size={12} color="var(--coral-500)" style={{marginRight:4}} /> Faltan insumos en bodega: {f.plan.shortfalls.map(s => `${s.ingredientId} (${s.missing} ${s.unidad})`).join(', ')}. Se descontará lo disponible.
            </div>
          )}

          <div style={{border:'1px solid var(--border-hairline)',borderRadius:'var(--sim-radius-sm)',overflowX:'auto',WebkitOverflowScrolling:'touch'}}>
            <table className="prod-launch-table" style={{minWidth:360}}>
              <thead>
                <tr>
                  <th>Insumo</th>
                  <th style={{textAlign:'right'}}>Requerido</th>
                  <th style={{textAlign:'right'}}>Stock Actual</th>
                  <th style={{textAlign:'center'}}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {f.insumos.map((ins, i) => (
                  <tr key={i} style={{background: ins.ok ? 'transparent' : 'var(--status-error-bg)'}}>
                    <td style={{fontWeight:600}}>{ins.name}</td>
                    <td style={{textAlign:'right',fontFamily:'var(--font-num)'}}>{ins.krKg.toFixed(2)} {ins.unit || 'kg'}</td>
                    <td style={{textAlign:'right',fontFamily:'var(--font-num)',color: ins.ok ? 'var(--ink-1)' : 'var(--coral-500)'}}>
                      {ins.stockActual.toFixed(1)} {ins.unit || 'kg'}
                    </td>
                    <td style={{textAlign:'center',fontFamily:'var(--font-mono)',fontSize:11,fontWeight:700,color: ins.ok ? 'var(--moss-700)' : 'var(--coral-500)'}}>
                      {ins.ok ? <span style={{display:'inline-flex',alignItems:'center',gap:4}}><AppIcon name="check" size={12} color="var(--status-ok)" /> OK</span> : <span style={{display:'inline-flex',alignItems:'center',gap:4}}><AppIcon name="alert" size={12} color="var(--status-warn-marker)" /> Escaso</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Asignación de Sala Ambiental */}
        <div>
          <label htmlFor="prod-launch-sala" style={{fontFamily:'var(--font-mono)',fontSize:11,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.05em',color:'var(--ink-1)',display:'block',marginBottom:6}}>
            <AppIcon name="sprout" size={14} style={{marginRight:6}} /> Sala / Carpa de Destino
          </label>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
            {Object.values(ROOMS_CONFIG).map(r => (
              <button
                key={r.id}
                type="button"
                onClick={() => setProdLaunchForm(prev => ({ ...prev, sala: r.id }))}
                style={{
                  padding:'10px 12px',
                  border:`1.5px solid ${f.sala === r.id ? 'var(--moss-700)' : 'var(--border-hairline)'}`,
                  background: f.sala === r.id ? 'var(--paper-0)' : 'var(--paper-50)',
                  borderRadius:'var(--sim-radius-sm)',
                  textAlign:'left',
                  cursor:'pointer'
                }}
              >
                <div style={{fontFamily:'var(--font-display)',fontWeight:700,fontSize:13,color:'var(--ink-0)'}}>{r.name}</div>
                <div style={{fontFamily:'var(--font-sans)',fontSize:11,color:'var(--ink-2)',marginTop:2}}>{r.spec}</div>
              </button>
            ))}
          </div>
          {(() => {
            const targetRoom = ROOMS_CONFIG[f.sala] || ROOMS_CONFIG.martha_01;
            const targetRoomBatches = (typeof window!=='undefined' && window.SetasRoomState) ? window.SetasRoomState.lotesInRoom(bitLotes, f.sala) : [];
            const targetRoomSpecies = Array.from(new Set(targetRoomBatches.map(l => l.especie || l.speciesKey).filter(Boolean)));
            const assignedSpeciesList = Array.from(new Set([...targetRoomSpecies, f.especie].filter(Boolean)));
            const coCultAssignOpt = assignedSpeciesList.length > 1
              ? (typeof engineOptimizeChamberSetpoints === 'function'
                  ? engineOptimizeChamberSetpoints(assignedSpeciesList)
                  : (typeof SetasCoCultivation !== 'undefined' && typeof SetasCoCultivation.optimizeChamberSetpoints === 'function'
                      ? SetasCoCultivation.optimizeChamberSetpoints(assignedSpeciesList)
                      : null))
              : null;

            if (!coCultAssignOpt) return null;

            return (
              <div
                data-testid="room-assignment-cocultivation-advisor"
                style={{
                  marginTop: 10,
                  padding: '12px 14px',
                  borderRadius: 'var(--sim-radius-sm, 3px)',
                  background: 'var(--paper-0)',
                  border: `1.5px solid ${coCultAssignOpt.groupScore >= 75 ? 'var(--accent-olive)' : 'var(--ochre-500)'}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent-olive)' }}>
                    <AppIcon name="sprout" size={13} style={{marginRight:4}} /> Asesor de Co-Cultivo al Asignar {targetRoom.name}: {assignedSpeciesList.join(' + ')}
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 2,
                      background: coCultAssignOpt.groupScore >= 75 ? 'var(--moss-200)' : 'var(--warning-tint)',
                      color: coCultAssignOpt.groupScore >= 75 ? 'var(--moss-700)' : 'var(--ochre-700)',
                    }}
                  >
                    Compatibilidad: {coCultAssignOpt.groupScore}% · {coCultAssignOpt.verdict}
                  </span>
                </div>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--ink-1)', marginBottom: 8, lineHeight: 1.35 }}>
                  La sala <b>{targetRoom.name}</b> ya cuenta con lotes de <b>{targetRoomSpecies.join(', ')}</b>. Para asegurar la coexistencia fisiológica, se calculan los siguientes setpoints Minimax de compromiso:
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 6, marginBottom: 8 }}>
                  <div style={{ padding: '6px 8px', background: 'var(--paper-1)', border: '1px solid var(--border-hairline)', borderRadius: 2 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)', display: 'block' }}>T° Pareto</span>
                    <strong style={{ fontFamily: 'var(--font-num)', fontSize: 14 }}>{coCultAssignOpt.setpoints.tempC}°C</strong>
                  </div>
                  <div style={{ padding: '6px 8px', background: 'var(--paper-1)', border: '1px solid var(--border-hairline)', borderRadius: 2 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)', display: 'block' }}>HR Pareto</span>
                    <strong style={{ fontFamily: 'var(--font-num)', fontSize: 14 }}>{coCultAssignOpt.setpoints.rhPct}%</strong>
                  </div>
                  <div style={{ padding: '6px 8px', background: 'var(--paper-1)', border: '1px solid var(--border-hairline)', borderRadius: 2 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)', display: 'block' }}>CO₂ Límite</span>
                    <strong style={{ fontFamily: 'var(--font-num)', fontSize: 14 }}>{coCultAssignOpt.setpoints.co2Ppm} ppm</strong>
                  </div>
                  <div style={{ padding: '6px 8px', background: 'var(--paper-1)', border: '1px solid var(--border-hairline)', borderRadius: 2 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)', display: 'block' }}>VPD Óptimo</span>
                    <strong style={{ fontFamily: 'var(--font-num)', fontSize: 14 }}>{coCultAssignOpt.setpoints.vpdKpa} kPa</strong>
                  </div>
                </div>
                {(coCultAssignOpt.bottlenecks.length > 0 || coCultAssignOpt.penalties.length > 0) && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {coCultAssignOpt.bottlenecks.map((b, idx) => (
                      <div key={`abn-${idx}`} style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--coral-700)', background: 'var(--coral-100)', padding: '4px 6px', borderRadius: 2 }}>
                        <AppIcon name="alert" size={12} color="var(--coral-700)" style={{marginRight:4}} /> Alerta Liebig: {b}
                      </div>
                    ))}
                    {coCultAssignOpt.penalties.map((p, idx) => (
                      <div key={`apen-${idx}`} style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--ochre-700)', background: 'var(--ochre-100)', padding: '4px 6px', borderRadius: 2 }}>
                        • {p}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        {/* Opciones Adicionales */}
        <div style={{display:'flex',flexDirection:'column',gap:8,padding:'10px 12px',background:'var(--paper-1)',borderRadius:'var(--sim-radius-sm)'}}>
          <label style={{display:'flex',alignItems:'center',gap:8,cursor:'pointer',fontFamily:'var(--font-sans)',fontSize:12,color:'var(--ink-0)'}}>
            <input
              type="checkbox"
              checked={f.printQr}
              onChange={e => setProdLaunchForm(prev => ({ ...prev, printQr: e.target.checked }))}
              style={{width:16,height:16,accentColor:'var(--moss-700)'}}
            />
            <span><AppIcon name="print" size={14} style={{marginRight:6}} /> <b>Imprimir etiquetas térmicas con códigos QR</b> para las {f.numBolsas} bolsas inmediatamente tras crear.</span>
          </label>
        </div>

        {/* Botones de Cierre */}
        <div className="inv-modal-actions" style={{borderTop:'1px solid var(--border-hairline)',paddingTop:12}}>
          <button
            type="button"
            onClick={() => setShowProdLaunchModal(false)}
            className="inv-btn inv-btn-sec"
            style={{minHeight:44,padding:'8px 16px'}}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={ejecutarLanzamientoProduccion}
            disabled={launching}
            className="btn-launch-prod"
            style={{minHeight:44,padding:'8px 20px'}}
          >
            {launching ? 'Lanzando…' : <><AppIcon name="rocket" size={14} style={{marginRight:6}} /> Confirmar y Lanzar Producción</>}
          </button>
        </div>
      </div>
    </AccessibleModal>

  );
};
