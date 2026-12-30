// Registro de cosecha por bolsa.
// El estado vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const HarvestCaptureModal=({cosechaAvanza,sinInocular,oleadaPara,isOnline,bitLotes,bitBolsas,syncQueue,bitActiveLoteId,setShowBitCosecha,bitCosechaForm,setBitCosechaForm,captureErrors,captureSaveError,validateCaptureField,captureErrorNode,validateCapture,clearHarvestCapture,remoteSyncNote,openThermalForCosecha,addBitCosecha})=>(
  <AccessibleModal onClose={()=>setShowBitCosecha(false)} label={bitCosechaForm._corrige?'Corregir cosecha':'Registrar cosecha'} backdropClassName="inv-modal-bg harvest-capture-backdrop" dialogClassName="inv-modal harvest-capture-dialog" dialogStyle={{width:'min(500px, calc(100vw - 24px))',maxHeight:'calc(100dvh - 32px)',overflowY:'auto'}}>
      <header className="harvest-capture-header">
        <h2 className="harvest-capture-title">{bitCosechaForm._corrige?'Corregir cosecha':'Registrar cosecha'}</h2>
        <p className="harvest-capture-context">Lote <span>{bitLotes.find(l=>l.id===(bitCosechaForm.loteId||bitActiveLoteId))?.codigo||bitCosechaForm.loteId||bitActiveLoteId}</span></p>
      </header>
      {captureSaveError&&<p role="alert">{captureSaveError}</p>}
      <p id="harvest-weight-help" className="harvest-capture-help">Peso en gramos (1000 g = 1 kg). Peso fresco es el total cosechado, descarte incluido. Cero registra una medición de 0 g; vacío no registra una medición.</p>
      <div className="inv-row inv-row-2" style={{marginBottom:12}}>
        <div><label className="inv-label" htmlFor="harvest-bag">Bolsa</label><select id="harvest-bag" aria-invalid={!!captureErrors["harvest-bag"]} aria-describedby={captureErrors["harvest-bag"]?"harvest-bag-error":undefined} onBlur={()=>validateCaptureField("harvest-bag")} name="harvestBag" className="inv-input" value={bitCosechaForm.bolsaId||''} onChange={e=>{const b=bitBolsas.find(x=>x.id===e.target.value);setBitCosechaForm(p=>({...p,bolsaId:e.target.value,codigo:b?.codigo||'',loteId:b?.loteId||p.loteId,flush:p._corrige?p.flush:oleadaPara(b?.loteId||p.loteId,b?.id).flush}));}}><option value="">— seleccionar —</option>{bitBolsas.filter(b=>b.loteId===(bitCosechaForm.loteId||bitActiveLoteId)).map(b=><option key={b.id} value={b.id}>{b.codigo}</option>)}</select>{captureErrorNode("harvest-bag")}</div>
        <div><label className="inv-label" htmlFor="harvest-flush">Oleada (flush) n.º</label><input id="harvest-flush" aria-invalid={!!captureErrors["harvest-flush"]} aria-describedby={captureErrors["harvest-flush"]?"harvest-flush-error":undefined} onBlur={()=>validateCaptureField("harvest-flush")} name="harvestFlush" type="number" inputMode="numeric" className="inv-input" min={1} value={bitCosechaForm.flush??''} onChange={e=>setBitCosechaForm(p=>({...p,flush:e.target.value}))}/>{captureErrorNode("harvest-flush")}</div>
      </div>
      {!bitCosechaForm._corrige&&sinInocular(bitLotes.find(l=>l.id===bitCosechaForm.loteId))&&<p className="harvest-capture-help" data-testid="harvest-sin-inocular">Este lote no tiene inoculación registrada. Comprobar que es el lote correcto.</p>}
      {!bitCosechaForm._corrige&&cosechaAvanza(bitLotes.find(l=>l.id===bitCosechaForm.loteId))&&<p className="harvest-capture-help" data-testid="harvest-avanza">Al guardar, el lote pasa a Fructificación.</p>}
      {bitCosechaForm._corrige?<p className="harvest-capture-help">Los valores anteriores quedan guardados en el registro.</p>:(()=>{const {previa}=oleadaPara(bitCosechaForm.loteId||bitActiveLoteId,bitCosechaForm.bolsaId);return previa&&<p className="harvest-capture-help" data-testid="harvest-previa">Última cosecha de esta bolsa: oleada {previa.flush}{previa.fecha?`, el ${previa.fecha}`:''}. Cambia el número solo si empezó otra oleada.</p>;})()}
      <div className="inv-row inv-row-2" style={{marginBottom:12}}>
        <div><label className="inv-label" htmlFor="harvest-date">Fecha</label><input id="harvest-date" aria-invalid={!!captureErrors["harvest-date"]} aria-describedby={captureErrors["harvest-date"]?"harvest-date-error":undefined} onBlur={()=>validateCaptureField("harvest-date")} name="harvestDate" type="date" className="inv-input" value={bitCosechaForm.fecha||''} onChange={e=>setBitCosechaForm(p=>({...p,fecha:e.target.value}))}/>{captureErrorNode("harvest-date")}</div>
        <div><label className="inv-label" htmlFor="harvest-weight">Peso fresco (g)</label><input id="harvest-weight" aria-invalid={!!captureErrors["harvest-weight"]} aria-describedby={captureErrors["harvest-weight"]?"harvest-weight-help harvest-weight-error":"harvest-weight-help"} onBlur={()=>validateCaptureField("harvest-weight")} name="harvestWeight" type="number" inputMode="numeric" className="inv-input" min={0} step={1} placeholder="Ej. 430…" value={bitCosechaForm.pesoFresco??''} onChange={e=>setBitCosechaForm(p=>({...p,pesoFresco:e.target.value}))}/>{captureErrorNode("harvest-weight")}</div>
      </div>
      <details data-testid="harvest-immersion" style={{marginBottom:12}}>
        <summary className="inv-label">Inmersión previa a esta oleada · opcional</summary>
        <p className="harvest-capture-help">Shiitake desde la 2ª oleada: 2–24 h en agua limpia a 7–15 °C (referencia de literatura, sin validar en finca). Pesar la bolsa antes y después.</p>
        <div className="inv-row inv-row-2" style={{marginBottom:8}}>
          <div><label className="inv-label" htmlFor="harvest-imm-h">Horas en agua</label><input id="harvest-imm-h" aria-invalid={!!captureErrors["harvest-imm-h"]} aria-describedby={captureErrors["harvest-imm-h"]?"harvest-imm-h-error":undefined} onBlur={()=>validateCaptureField("harvest-imm-h")} type="number" step="0.5" className="inv-input" min={0} max={72} value={bitCosechaForm.inmersionHoras??''} onChange={e=>setBitCosechaForm(p=>({...p,inmersionHoras:e.target.value}))}/>{captureErrorNode("harvest-imm-h")}</div>
          <div><label className="inv-label" htmlFor="harvest-imm-water">Agua °C</label><input id="harvest-imm-water" aria-invalid={!!captureErrors["harvest-imm-water"]} aria-describedby={captureErrors["harvest-imm-water"]?"harvest-imm-water-error":undefined} onBlur={()=>validateCaptureField("harvest-imm-water")} type="number" step="0.5" className="inv-input" min={0} max={40} value={bitCosechaForm.inmersionAguaC??''} onChange={e=>setBitCosechaForm(p=>({...p,inmersionAguaC:e.target.value}))}/>{captureErrorNode("harvest-imm-water")}</div>
        </div>
        <div className="inv-row inv-row-2" style={{marginBottom:8}}>
          <div><label className="inv-label" htmlFor="harvest-imm-before">Masa bolsa antes (g)</label><input id="harvest-imm-before" aria-invalid={!!captureErrors["harvest-imm-before"]} aria-describedby={captureErrors["harvest-imm-before"]?"harvest-imm-before-error":undefined} onBlur={()=>validateCaptureField("harvest-imm-before")} type="number" step="1" className="inv-input" min={0} value={bitCosechaForm.inmersionMasaAntesG??''} onChange={e=>setBitCosechaForm(p=>({...p,inmersionMasaAntesG:e.target.value}))}/>{captureErrorNode("harvest-imm-before")}</div>
          <div><label className="inv-label" htmlFor="harvest-imm-after">Masa bolsa después (g)</label><input id="harvest-imm-after" aria-invalid={!!captureErrors["harvest-imm-after"]} aria-describedby={captureErrors["harvest-imm-after"]?"harvest-imm-after-error":undefined} onBlur={()=>validateCaptureField("harvest-imm-after")} type="number" step="1" className="inv-input" min={0} value={bitCosechaForm.inmersionMasaDespuesG??''} onChange={e=>setBitCosechaForm(p=>({...p,inmersionMasaDespuesG:e.target.value}))}/>{captureErrorNode("harvest-imm-after")}</div>
        </div>
        {Number(bitCosechaForm.inmersionMasaAntesG)>0&&Number(bitCosechaForm.inmersionMasaDespuesG)>0&&<p className="harvest-capture-help" data-testid="harvest-immersion-gain">Agua absorbida: {Math.round(Number(bitCosechaForm.inmersionMasaDespuesG)-Number(bitCosechaForm.inmersionMasaAntesG))} g ({(100*(Number(bitCosechaForm.inmersionMasaDespuesG)/Number(bitCosechaForm.inmersionMasaAntesG)-1)).toLocaleString('es-CO',{minimumFractionDigits:1,maximumFractionDigits:1})} %)</p>}
      </details>
      <div style={{marginBottom:12}}><HarvestQualityFields idPrefix="harvest" defaultOpen={true} value={bitCosechaForm} onChange={patch=>setBitCosechaForm(p=>({...p,...patch}))} speciesKey={harvestSpeciesKeyOf(bitLotes.find(l=>l.id===(bitCosechaForm.loteId||bitActiveLoteId)))} netGrams={parseFloat(bitCosechaForm.pesoFresco)}/></div>
      <div style={{marginBottom:12}}><span className="inv-label">Puntaje global (heredado) · opcional, sin evaluar hasta seleccionar</span><div role="group" aria-label="Calidad de la cosecha" className="harvest-quality-options">{[1,2,3,4,5].map(n=>(<button key={n} aria-label={`${n} de 5 estrellas`} aria-pressed={(bitCosechaForm.calidad||0)===n} onClick={()=>setBitCosechaForm(p=>({...p,calidad:p.calidad===n?'':n}))} type="button" className="harvest-quality-choice" data-filled={(bitCosechaForm.calidad||0)>=n}>{n}</button>))}</div></div>
      {/* Fenotipo · phenotype_dictionary_v0.1. Todo opcional: es la
          variable de respuesta que falta para relacionar la exposición a
          CO₂ con la morfología, y ninguna fuente publicada trae la curva
          dosis-respuesta. Un campo obligatorio aquí se llenaría con
          cualquier cosa, y un dato inventado es peor que un hueco. */}
      <details style={{marginBottom:12,border:'1px solid var(--border-soft)',borderRadius:'var(--r-xs)',padding:'8px 10px'}}>
        <summary style={{fontFamily:'var(--font-body)',fontWeight:700,fontSize:'var(--text-sm)',color:'var(--ink-700)',cursor:'pointer'}}>Fenotipo · opcional (medición experimental)</summary>
        <p style={{fontFamily:'var(--font-body)',fontSize:'var(--text-xs)',color:'var(--ink-500)',margin:'6px 0 10px'}}>
          Vocabulario <code>phenotype_dictionary_v0.1</code>. Aún no canónico: estas medidas se usan para construir evidencia propia, no como objetivo de cultivo.
        </p>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:10}}>
          <div><label className="inv-label" htmlFor="harvest-cap-diameter">Diámetro de píleo (mm)</label><input id="harvest-cap-diameter" name="harvestCapDiameter" type="number" inputMode="numeric" className="inv-input" min={0} step={1} placeholder="Ej. 60…" value={bitCosechaForm.capDiameterMm??''} onChange={e=>setBitCosechaForm(p=>({...p,capDiameterMm:e.target.value}))}/></div>
          <div><label className="inv-label" htmlFor="harvest-stipe-length">Largo de estípite (mm)</label><input id="harvest-stipe-length" name="harvestStipeLength" type="number" inputMode="numeric" className="inv-input" min={0} step={1} placeholder="Ej. 30…" value={bitCosechaForm.stipeLengthMm??''} onChange={e=>setBitCosechaForm(p=>({...p,stipeLengthMm:e.target.value}))}/></div>
        </div>
        <div style={{marginBottom:10}}>
          <span className="inv-label">Códigos de defecto</span>
          <div role="group" aria-label="Códigos de defecto del fenotipo" style={{display:'flex',flexWrap:'wrap',gap:6,paddingTop:4}}>
            {['abort','surface_dryness','cracking_excess','yellowing','deformation','mechanical_damage','water_damage','bacterial_suspect','mold_suspect','overmature','undersized','other_declared'].map(code=>{
              const on=(bitCosechaForm.defectCodes||[]).includes(code);
              return (<button key={code} type="button" aria-pressed={on} onClick={()=>setBitCosechaForm(p=>{const cur=p.defectCodes||[];return {...p,defectCodes:on?cur.filter(c=>c!==code):[...cur,code]};})} style={{padding:'4px 9px',border:'1px solid var(--border-soft)',borderRadius:'var(--r-xs)',fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',cursor:'pointer',background:on?'var(--ochre-500)':'var(--paper-50)',color:on?'var(--paper-0)':'var(--ink-500)',transition:'background-color .1s,color .1s'}}>{code}</button>);
            })}
          </div>
        </div>
        <div>
          <label className="inv-label" htmlFor="harvest-phenotype-stage">Etapa de la observación</label>
          {/* Enum del diccionario de fenotipo, que NO es el de etapas de
              sala: uno describe el desarrollo del carpóforo, el otro el
              estado de la cámara. Se mantienen separados a propósito. */}
          <select id="harvest-phenotype-stage" name="harvestPhenotypeStage" className="inv-input" value={bitCosechaForm.phenotypeStage||''} onChange={e=>setBitCosechaForm(p=>({...p,phenotypeStage:e.target.value}))}>
            <option value="">— sin declarar —</option>
            {['initiation','early_development','maturation','harvest'].map(s=><option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </details>
      <div style={{marginBottom:16}}><label className="inv-label" htmlFor="harvest-observations">Observaciones</label><input id="harvest-observations" aria-invalid={!!captureErrors["harvest-observations"]} aria-describedby={captureErrors["harvest-observations"]?"harvest-observations-error":undefined} onBlur={()=>validateCaptureField("harvest-observations")} name="harvestObservations" autoComplete="off" className="inv-input" placeholder="Ej. buen racimo, amarillamiento leve…" value={bitCosechaForm.observaciones||''} onChange={e=>setBitCosechaForm(p=>({...p,observaciones:e.target.value}))}/>{captureErrorNode("harvest-observations")}</div>

      {/* Asesor de Poscosecha y Advertencia de Cadena de Frío */}
      {(() => {
        const harvestLote = bitLotes.find(l => l.id === (bitCosechaForm.loteId || bitActiveLoteId));
        const harvestSpecies = harvestLote ? (harvestLote.especie || harvestLote.speciesKey) : 'p_ostreatus_gris';
        const postHarvestShelfLife = typeof enginePredictShelfLife === 'function'
          ? enginePredictShelfLife(harvestSpecies, 4.0, 90.0)
          : (typeof SetasPostHarvest !== 'undefined' && typeof SetasPostHarvest.predictShelfLife === 'function'
              ? SetasPostHarvest.predictShelfLife(harvestSpecies, 4.0, 90.0)
              : null);
        const postHarvestCondensation = typeof engineAssessCondensationRiskOnUnpack === 'function'
          ? engineAssessCondensationRiskOnUnpack(4.0, 18.0, 75.0)
          : (typeof SetasPostHarvest !== 'undefined' && typeof SetasPostHarvest.assessCondensationRiskOnUnpack === 'function'
              ? SetasPostHarvest.assessCondensationRiskOnUnpack(4.0, 18.0, 75.0)
              : null);

        if (!postHarvestShelfLife && !postHarvestCondensation) return null;

        return (
          <div
            data-testid="harvest-postharvest-advisor"
            style={{
              padding: '10px 12px',
              borderRadius: 'var(--sim-radius-sm, 3px)',
              background: 'var(--paper-1)',
              border: '1px solid var(--border-hairline)',
              marginBottom: 14,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ink-1)', letterSpacing: '0.05em' }}>
                <AppIcon name="snowflake" size={14} style={{marginRight:6}} /> Poscosecha & Cadena de Frío ({postHarvestShelfLife?.speciesName || harvestSpecies})
              </span>
              {postHarvestShelfLife && (
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--moss-700)' }}>
                  Vida útil: ~{postHarvestShelfLife.marketableShelfLifeDays || postHarvestShelfLife.marketableDays} días a 4°C
                </span>
              )}
            </div>

            {postHarvestShelfLife && (
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--ink-0)', marginBottom: 6, lineHeight: 1.35 }}>
                <b>Factor limitante:</b> {postHarvestShelfLife.limitingFactor.replace(/_/g, ' ')} · Transpiración: {postHarvestShelfLife.transpiration.weightLossPctPerDay}%/día · VPD: {postHarvestShelfLife.transpiration.storageVpdKpa} kPa.
              </div>
            )}

            {postHarvestCondensation && (
              <div
                style={{
                  padding: '6px 8px',
                  borderRadius: 2,
                  background: postHarvestCondensation.condensationRisk ? 'var(--coral-100)' : 'var(--moss-tint)',
                  border: `1px solid ${postHarvestCondensation.condensationRisk ? 'var(--coral-500)' : 'var(--moss-600)'}`,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  color: postHarvestCondensation.condensationRisk ? 'var(--coral-700)' : 'var(--moss-700)',
                }}
              >
                <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
                  <span>{postHarvestCondensation.badge}</span>
                  <span>{postHarvestCondensation.verdict}</span>
                </div>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'inherit', lineHeight: 1.3 }}>
                  {postHarvestCondensation.recommendation} (Pto. Rocío: {postHarvestCondensation.ambientDewPoint}°C · ΔT: {postHarvestCondensation.deltaT}°C)
                </div>
              </div>
            )}
          </div>
        );
      })()}
      <div className="harvest-capture-save-note" id="harvest-save-note" role="status" aria-live="polite" aria-atomic="true">
        <p>{isOnline?'Con conexión':'Sin conexión'} · al guardar, la cosecha se conserva en este dispositivo y se encola para sincronizar.</p>
        {(()=>{
          const api=window.SetasSyncQueue;
          if(!api)return null;
          const stats=api.stats(syncQueue,Date.now());
          return <p>Cola de Bitácora: {stats.pending||stats.stuck?api.describeForOperator(stats):'sin envíos pendientes'}.</p>;
        })()}
        {remoteSyncNote()}
        <p>Borrador conservado en esta pestaña hasta guardar.</p>
      </div>
      <div className="inv-modal-actions harvest-capture-actions">
        <button
          type="button"
          onClick={()=>{
            if(!validateCapture('harvest'))return;
            if(!addBitCosecha(bitCosechaForm._corrige?bitCosechaForm:SetasBitacora.normalizeHarvestCapture(bitCosechaForm)))return;clearHarvestCapture();
            setShowBitCosecha(false);
          }}
          aria-describedby="harvest-save-note"
          className="inv-btn inv-btn-pri"
        >
          {bitCosechaForm._corrige?'Guardar corrección':'Guardar cosecha'}
        </button>
        <button type="button" onClick={()=>setShowBitCosecha(false)} className="inv-btn inv-btn-sec">Cancelar</button>
        {!bitCosechaForm._corrige&&<button
          type="button"
          onClick={()=>{
            if(!validateCapture('harvest'))return;
            const cData = SetasBitacora.normalizeHarvestCapture(bitCosechaForm);
            if(!addBitCosecha(cData))return;clearHarvestCapture();
            setShowBitCosecha(false);
            openThermalForCosecha(cData.loteId, cData);
          }}
          className="inv-btn inv-btn-sec"
          title="Guardar cosecha e imprimir inmediatamente la etiqueta de canastilla térmica"
        >
          Guardar y <AppIcon name="print" size={13} /> Canastilla
        </button>}

      </div>
  </AccessibleModal>
);
