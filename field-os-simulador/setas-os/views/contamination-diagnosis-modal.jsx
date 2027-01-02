// Diagnóstico visual de contaminación con IA.
// El estado vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const ContaminationDiagnosisModal=({registrarEnActividad,bagStateLabels,setShowDiagModal,diagLoteId,setDiagLoteId,diagBolsaId,setDiagBolsaId,diagImageBase64,setDiagImageBase64,diagImageMime,setDiagImageMime,diagRunning,setDiagRunning,diagResult,setDiagResult,diagNotes,setDiagNotes,diagError,setDiagError,setNoticeDlg,bitLotes,bitBolsas,updateBitLote,updateBitBolsa,fileToBase64,extraerJSON,workflow,loteLifecycleState,requestLotTransition})=>{
  const currentLote = bitLotes.find(l => l.id === diagLoteId) || bitLotes[0];
  const bolsasDelLote = currentLote ? bitBolsas.filter(b => b.loteId === currentLote.id) : [];
  const currentBolsa = bolsasDelLote.find(b => b.id === diagBolsaId) || bolsasDelLote[0];

  const handleFileSelect = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setDiagError('La imagen supera los 10 MB. Comprimirla o tomar una foto de menor resolución.');
      return;
    }
    try {
      const b64 = await fileToBase64(file);
      setDiagImageBase64(b64);
      setDiagImageMime(file.type || 'image/jpeg');
      setDiagError('');
      setDiagResult(null);
    } catch (err) {
      setDiagError('Error al cargar la fotografía.');
    }
  };

  const handleRunDiagnosis = async () => {
    if (!diagImageBase64) {
      setDiagError('Seleccionar o tomar una fotografía primero.');
      return;
    }
    setDiagRunning(true);
    setDiagError('');
    try {
      if (window.SetasAI && typeof window.SetasAI.diagnoseContaminationImage === 'function') {
        const diag = await window.SetasAI.diagnoseContaminationImage({
          base64Data: diagImageBase64,
          mimeType: diagImageMime,
          speciesName: currentLote?.especie || '',
          stage: currentLote?.estado || '',
          roomName: currentLote?.sala || '',
          notes: diagNotes
        });
        setDiagResult(diag);
        setDiagRunning(false);
        return;
      }
      if (window.claude && typeof window.claude.complete === 'function') {
        const prompt = `Eres el experto micólogo de Setas de la Peña en Tenjo. Analiza esta foto de una bolsa de cultivo de ${currentLote?.especie || 'hongos'}. Emite un JSON estricto: {"patogeno":"nombre","tipo":"hongo_competidor|moho_parasito|bacteria|micelio_sano|estres_ambiental","urgencia":"critica|alta|media|baja|ninguna","confianza":"alta|media|bajo","descripcion_visual":"...","accion_recomendada":"...","posible_causa":"...","estado_bolsa_sugerido":"contaminada|dudosa|descartada|sana"}`;
        const fileBlock = { type: 'image', source: { type: 'base64', media_type: diagImageMime, data: diagImageBase64 } };
        const resp = await window.claude.complete({
          messages: [{ role: 'user', content: [fileBlock, { type: 'text', text: prompt }] }]
        });
        setDiagResult(extraerJSON(resp));
        setDiagRunning(false);
        return;
      }
      throw new Error('Servicio de IA no configurado en este navegador.');
    } catch (err) {
      setDiagError(err.message || 'No se pudo completar el diagnóstico.');
      setDiagRunning(false);
    }
  };

  // La IA puede devolver un estado que la app no conoce: en ese caso se deja
  // «Dudosa» para que una persona lo revise, no se da por contaminada.
  const sugerido = String(diagResult?.estado_bolsa_sugerido || '').trim().toLowerCase();
  const nuevoEstado = bagStateLabels[sugerido] ? sugerido : 'dudosa';
  const nombreEstado = e => bagStateLabels[e] || 'Sin evaluar';

  const handleApplyVerdict = () => {
    if (!currentBolsa || !diagResult) return;
    const anotacion = `[IA Gemini] ${diagResult.patogeno} (${diagResult.urgencia}): ${diagResult.accion_recomendada}`;

    const pideReinspeccion = ['dudosa', 'aislada', 'contaminada'].includes(nuevoEstado);
    const guardada = updateBitBolsa(currentBolsa.id, {
      estado: nuevoEstado,
      observaciones: SetasBitacora.agregarObservacion(currentBolsa, anotacion)
    });

    if (!guardada) { setDiagError('No se pudo guardar el cambio en la bolsa. Reintentar.'); return; }
    const loteConNota = registrarEnActividad(currentLote, 'note', {
      nota: `Diagnóstico por foto · Bolsa ${currentBolsa.codigo}: ${nombreEstado(currentBolsa.estado)} → ${nombreEstado(nuevoEstado)}. ${diagResult.patogeno || ''}`.trim(),
      // Hoy deriva de aquí la reinspección en todos los equipos (task-engine.js).
      ...(pideReinspeccion ? { reinspeccion: true } : {})
    });

    if (workflow && currentLote) {
      const fromState = loteLifecycleState(currentLote);
      const contBags = bolsasDelLote.filter(b => b.id !== currentBolsa.id && b.estado === 'contaminada').length + (nuevoEstado === 'contaminada' ? 1 : 0);
      const contPct = bolsasDelLote.length ? Math.round((contBags / bolsasDelLote.length) * 100) : 0;
      
      // Sólo cuarentena puede ir a descartado; desde las demás etapas la
      // contaminación masiva lleva a cuarentena. Sin esta elección,
      // transitionEvent lanzaba y el modal quedaba abierto.
      const massTarget = contPct < 50 ? null
        : workflow.canTransition(fromState, 'discarded') ? 'discarded'
        : workflow.canTransition(fromState, 'quarantine') ? 'quarantine'
        : null;
      if (massTarget) {
        const evt = workflow.transitionEvent({
          batchId: currentLote.id,
          from: fromState,
          to: massTarget,
          operatorId: currentLote.operador || 'operador-local',
          reason: `Contaminación masiva detectada por IA: ${diagResult.patogeno} (${contPct}%)`
        });
        // El descarte se encola como cualquier otra transición. Escribir
        // lifecycleState aquí lo rechazaban las reglas, y como
        // updateBitLote guarda primero en local y sincroniza después, el
        // fallo aterrizaba en un aviso lateral: el lote se veía
        // descartado en el teléfono y seguía activo en el servidor, donde
        // otro operario lo encontraba disponible.
        const conEvento = { ...loteConNota, lifecycleEvents: [...loteConNota.lifecycleEvents, evt] };
        updateBitLote(currentLote.id, { lifecycleEvents: conEvento.lifecycleEvents });
        requestLotTransition(conEvento, massTarget, { from: fromState, logged: true });
      }
    }

    setShowDiagModal(false);
    setNoticeDlg({
      title: 'Dictamen Aplicado',
      msg: `Bolsa ${currentBolsa.codigo} queda como ${nombreEstado(nuevoEstado)}. ${diagResult.accion_recomendada}`
    });
  };

  return (
    <div className="inv-modal-bg" style={{zIndex:'var(--z-modal-system)'}} onClick={()=>setShowDiagModal(false)}>
      <div className="os-diag-modal" data-testid="ai-contamination-diagnosis-modal" onClick={e=>e.stopPropagation()}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
          <div>
            <div style={{fontFamily:'var(--font-mono)',fontSize:11,color:'var(--accent-terracotta)',textTransform:'uppercase',letterSpacing:'0.06em'}}>
              Microbiología & Sanidad · Setas OS
            </div>
            <h2 style={{margin:'2px 0 0',fontFamily:'var(--font-display)',fontSize:18,color:'var(--ink-0)'}}>
              <AppIcon name="scan" size={14} style={{marginRight:6}} /> Diagnóstico Visual de Contaminaciones
            </h2>
          </div>
          <button
            type="button"
            style={{background:'none',border:'none',fontSize:20,cursor:'pointer',color:'var(--ink-2)'}}
            onClick={()=>setShowDiagModal(false)}
            aria-label="Cerrar diagnóstico"
          >
            ×
          </button>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:12}}>
          <div>
            <label style={{display:'block',fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)',marginBottom:2}}>Lote</label>
            <select
              style={{width:'100%',padding:'6px 8px',fontFamily:'var(--font-sans)',fontSize:12,border:'1px solid var(--border-hairline)',borderRadius:'var(--sim-radius-sm)'}}
              value={currentLote?.id||''}
              onChange={e=>{
                setDiagLoteId(e.target.value);
                const b=bitBolsas.find(x=>x.loteId===e.target.value);
                setDiagBolsaId(b?.id||'');
                setDiagResult(null);
              }}
            >
              {bitLotes.map(l=><option key={l.id} value={l.id}>{l.codigo} — {l.especie}</option>)}
            </select>
          </div>
          <div>
            <label style={{display:'block',fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)',marginBottom:2}}>Bolsa Específica</label>
            <select
              style={{width:'100%',padding:'6px 8px',fontFamily:'var(--font-sans)',fontSize:12,border:'1px solid var(--border-hairline)',borderRadius:'var(--sim-radius-sm)'}}
              value={currentBolsa?.id||''}
              onChange={e=>setDiagBolsaId(e.target.value)}
            >
              {bolsasDelLote.map(b=><option key={b.id} value={b.id}>{b.codigo} ({nombreEstado(b.estado)})</option>)}
            </select>
          </div>
        </div>

        <div style={{marginBottom:12}}>
          <label style={{display:'block',fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)',marginBottom:4}}>Fotografía de la Bolsa / Síntoma</label>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            style={{fontFamily:'var(--font-sans)',fontSize:12,width:'100%'}}
            onChange={handleFileSelect}
          />
          {diagImageBase64 && (
            <img
              src={`data:${diagImageMime};base64,${diagImageBase64}`}
              alt="Muestra de bolsa"
              className="os-diag-preview"
            />
          )}
        </div>

        <div style={{marginBottom:12}}>
          <label style={{display:'block',fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)',marginBottom:2}}>Observaciones del Operario (opcional)</label>
          <input
            type="text"
            placeholder="Ej. Olor agrio, manchas circulares, 3 días de incubación..."
            style={{width:'100%',boxSizing:'border-box',padding:'6px 8px',fontFamily:'var(--font-sans)',fontSize:12,border:'1px solid var(--border-hairline)',borderRadius:'var(--sim-radius-sm)'}}
            value={diagNotes}
            onChange={e=>setDiagNotes(e.target.value)}
          />
        </div>

        {diagError && (
          <div style={{padding:'8px 12px',background:'var(--status-error-bg)',color:'var(--status-error)',borderRadius:'var(--sim-radius-sm)',fontSize:12,marginBottom:12}}>
            <AppIcon name="alert" size={12} color="var(--status-error)" style={{marginRight:4}} /> {diagError}
          </div>
        )}

        <button
          type="button"
          style={{
            width:'100%',
            minHeight:44,
            cursor:(!diagImageBase64||diagRunning)?'not-allowed':'pointer',
            background:(!diagImageBase64||diagRunning)?'var(--paper-2)':'var(--accent-terracotta)',
            color:(!diagImageBase64||diagRunning)?'var(--ink-2)':'var(--paper-50)',
            border:'none',
            borderRadius:'var(--radius-md)',
            fontFamily:'var(--font-sans)',
            fontSize:13,
            fontWeight:700,
            display:'flex',
            alignItems:'center',
            justifyContent:'center',
            gap:8
          }}
          disabled={!diagImageBase64||diagRunning}
          onClick={handleRunDiagnosis}
        >
          {diagRunning ? <><AppIcon name="clock" size={13} style={{marginRight:4}} /> Analizando imagen con Gemini 2.5 Flash...</> : <><AppIcon name="search" size={13} style={{marginRight:4}} /> Diagnosticar con Gemini AI</>}
        </button>

        {diagResult && (
          <div className="os-diag-result-card">
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <span style={{fontFamily:'var(--font-display)',fontSize:15,fontWeight:700,color:'var(--ink-0)'}}>
                {diagResult.patogeno}
              </span>
              <span className={`os-diag-urgency-${diagResult.urgencia}`} style={{padding:'3px 8px',borderRadius:2,fontSize:11,fontWeight:700,textTransform:'uppercase',fontFamily:'var(--font-mono)'}}>
                Urgencia: {diagResult.urgencia}
              </span>
            </div>

            <div style={{fontSize:12,color:'var(--ink-1)',lineHeight:1.4}}>
              <strong>Signos visibles:</strong> {diagResult.descripcion_visual}
            </div>

            {diagResult.posible_causa && (
              <div style={{fontSize:11,color:'var(--ink-2)'}}>
                <strong>Posible causa:</strong> {diagResult.posible_causa}
              </div>
            )}

            <div className="os-diag-protocol-box">
              <strong>Protocolo Inmediato:</strong>
              <div style={{marginTop:2}}>{diagResult.accion_recomendada}</div>
            </div>

            <div style={{display:'flex',gap:8,marginTop:6}}>
              <button
                type="button"
                style={{
                  flex:1,
                  minHeight:42,
                  cursor:'pointer',
                  background:'var(--moss-700)',
                  color:'var(--paper-50)',
                  border:'none',
                  borderRadius:'var(--sim-radius-sm)',
                  fontFamily:'var(--font-sans)',
                  fontSize:12,
                  fontWeight:700
                }}
                disabled={!currentBolsa}
                onClick={handleApplyVerdict}
              >
                <AppIcon name="trace" size={14} style={{marginRight:6}} /> {currentBolsa ? `Aplicar: ${currentBolsa.codigo} pasa a ${nombreEstado(nuevoEstado)}` : 'El lote no tiene bolsas registradas'}
              </button>
              <button
                type="button"
                style={{
                  minHeight:42,
                  padding:'0 14px',
                  cursor:'pointer',
                  background:'var(--paper-1)',
                  color:'var(--ink-0)',
                  border:'1px solid var(--border-hairline)',
                  borderRadius:'var(--sim-radius-sm)',
                  fontFamily:'var(--font-sans)',
                  fontSize:12,
                  fontWeight:600
                }}
                onClick={()=>setShowDiagModal(false)}
              >
                Cerrar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
