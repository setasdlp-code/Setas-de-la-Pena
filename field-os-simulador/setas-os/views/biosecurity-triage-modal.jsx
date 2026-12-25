// Triaje de bioseguridad y cuarentena de un lote.
// El estado vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const BiosecurityTriageModal=({setShowDiagModal,setDiagLoteId,setDiagBolsaId,setDiagImageBase64,setDiagResult,setDiagNotes,setDiagError,setShowTriageModal,triageLoteId,setTriageLoteId,triagePathogenKey,setTriagePathogenKey,triageAffectedBags,setTriageAffectedBags,triageLocation,setTriageLocation,triageDecision,setTriageDecision,triageNotes,setTriageNotes,setNoticeDlg,bitLotes,bitBolsas,updateBitLote,updateBitBolsa,workflow,loteLifecycleState,lifecycleLabel,requestLotTransition})=>{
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
};
