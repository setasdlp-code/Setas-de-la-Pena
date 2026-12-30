// Medición del Perito en la ficha del lote: qué falta para comparar su
// pronóstico con el resultado final, y los dos registros que lo completan
// (pesos reales de la mezcla y rendimiento cero confirmado).
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.
//
// El panel no guarda estado: la ficha se vuelve a crear en cada render del
// shell. Los formularios viven en LotMeasurementModal, que monta SimuladorShell.

const lotKg=n=>`${Number(n).toLocaleString('es-CO',{maximumFractionDigits:2})} kg`;

const LotMeasurementPanel=({lote,cosechas,onOpen,onClearZero,mobile=false})=>{
  const api=window.SetasEbForecast;
  if(!api?.measurementStatus) return null;
  const status=api.measurementStatus(lote,cosechas);
  const missing=status.steps.filter(s=>!s.done).length;
  return <section className="os-detail-panel hq-panel" data-testid="lot-measurement" data-category={status.category} style={{marginTop:mobile?14:0,marginBottom:12}}>
    <h2>Medición del Perito</h2>
    {status.evaluation?.forecast&&<p className="hq-note" style={{overflowWrap:'anywhere'}}>
      Modelo {String(status.evaluation.forecast.modelVersion||'sin versión')} · Compilación {String(status.evaluation.forecast.build||'sin registrar')}
    </p>}
    <p className="hq-note">{missing?`Faltan ${missing} de ${status.steps.length} registros para comparar el pronóstico con el resultado.`:'Registros completos para comparar el pronóstico con el resultado.'}</p>
    <ul className="hq-lines">
      {status.steps.map(s=><li key={s.code} data-step={s.code} data-done={s.done}><strong>{s.done?'Listo':'Falta'} · {s.label}.</strong> {s.detail}</li>)}
    </ul>
    <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:10}}>
      <button type="button" className="inv-btn inv-btn-sec" style={{minHeight:44}} onClick={()=>onOpen(lote.id,'dry')}>{lote.masaSecaRegistro?'Corregir pesos de la mezcla':'Registrar pesos de la mezcla'}</button>
      {status.canConfirmZero&&<button type="button" className="inv-btn inv-btn-sec" style={{minHeight:44}} onClick={()=>onOpen(lote.id,'zero')}>Confirmar que no produjo</button>}
      {status.zeroConflict&&<button type="button" className="inv-btn inv-btn-sec" style={{minHeight:44}} onClick={()=>onClearZero(lote.id)}>Quitar «no produjo»</button>}
    </div>
    <p className="hq-note hq-note--foot">Un solo lote no valida el modelo: sirve para detectar errores grandes.</p>
  </section>;
};

const LotMeasurementModal=({lote,mode,hasHarvests,onClose,onSave})=>{
  const items=lote.preparation?.items||[];
  const [rows,setRows]=useState(()=>(lote.masaSecaRegistro?.rows||(items.length
    ?items.map(i=>({ingredientId:i.ingredientId,name:i.name,kg:'',moisturePct:i.moisture.pct,moistureMeasured:i.moisture.source==='operator-measured'}))
    :(lote.recipeRef?.recipe||[]).map(r=>({ingredientId:r.id,name:INGS.find(g=>g.id===r.id)?.name||r.id,kg:'',moisturePct:INGS.find(g=>g.id===r.id)?.moisture??'',moistureMeasured:false})))).map(r=>({...r})));
  const [motivo,setMotivo]=useState('');
  const [error,setError]=useState('');
  const patch=(i,fields)=>{setRows(rs=>rs.map((r,k)=>k===i?{...r,...fields}:r));setError('');};
  const at=()=>new Date().toISOString();
  const submit=e=>{
    e.preventDefault();
    const result=mode==='zero'
      ?window.SetasBitacora.confirmZeroYield({motivo,at:at(),hasHarvests})
      :window.SetasBitacora.recordDryMass(lote,{rows,at:at(),hasHarvests});
    if(!result.ok){setError(result.error);return;}
    onSave(lote.id,result.fields);onClose();
  };
  if(mode==='zero') return <AccessibleModal onClose={onClose} label="Confirmar rendimiento cero" maxWidth={480}>
    <form onSubmit={submit}>
      <h2 style={{marginTop:0}}>¿El lote {lote.codigo||''} no produjo nada?</h2>
      <p>Se registrará una eficiencia biológica de 0 %. Si falta anotar una cosecha, cancela y regístrala primero.</p>
      <label className="inv-label" htmlFor="zero-reason">Motivo</label>
      <input id="zero-reason" className="inv-input" value={motivo} placeholder="Ej. todas las bolsas contaminadas" onChange={e=>{setMotivo(e.target.value);setError('');}}/>
      {error&&<p role="alert">{error}</p>}
      <div className="inv-modal-actions"><button type="submit" className="inv-btn inv-btn-pri">Confirmar que no produjo</button><button type="button" className="inv-btn inv-btn-sec" onClick={onClose}>Cancelar</button></div>
    </form>
  </AccessibleModal>;
  const preview=window.SetasBitacora.recordDryMass(lote,{rows,at:at(),hasHarvests});
  return <AccessibleModal onClose={onClose} label="Pesos reales de la mezcla" maxWidth={560}>
    <form onSubmit={submit}>
      <h2 style={{marginTop:0}}>Pesos reales de la mezcla{lote.codigo?` · ${lote.codigo}`:''}</h2>
      <p>Anota lo que marcó la báscula para todo el lote, sin agua ni semilla. Si sobró mezcla sin embolsar, descuéntala de cada insumo en la misma proporción.</p>
      {hasHarvests&&<p role="note">Este lote ya tiene cosechas. El registro quedará marcado como posterior a la primera cosecha.</p>}
      {rows.map((r,i)=><fieldset key={r.ingredientId} style={{border:'1px solid var(--border-soft)',borderRadius:'var(--r-xs)',padding:'8px 10px',margin:'0 0 10px'}}>
        <legend style={{fontWeight:700}}>{r.name}</legend>
        <div className="inv-row inv-row-2">
          <div><label className="inv-label" htmlFor={`dry-kg-${i}`}>Peso (kg)</label><input id={`dry-kg-${i}`} className="inv-input" type="number" inputMode="decimal" min="0" step="any" value={r.kg} onChange={e=>patch(i,{kg:e.target.value})}/></div>
          <div><label className="inv-label" htmlFor={`dry-m-${i}`}>Humedad (%)</label><input id={`dry-m-${i}`} className="inv-input" type="number" inputMode="decimal" min="0" max="99" step="any" value={r.moisturePct} onChange={e=>patch(i,{moisturePct:e.target.value})}/></div>
        </div>
        <label style={{display:'flex',alignItems:'center',gap:8,minHeight:44}}><input type="checkbox" checked={!!r.moistureMeasured} onChange={e=>patch(i,{moistureMeasured:e.target.checked})}/> Medí esta humedad</label>
      </fieldset>)}
      <p data-testid="dry-mass-preview" role="status">{preview.ok?`Masa seca: ${lotKg(preview.fields.peseSeco)} · planeada: ${preview.fields.masaSecaRegistro.plannedDryKg==null?'sin dato':lotKg(preview.fields.masaSecaRegistro.plannedDryKg)}`:'Masa seca: completa los pesos para calcularla.'}</p>
      {error&&<p role="alert">{error}</p>}
      <div className="inv-modal-actions"><button type="submit" className="inv-btn inv-btn-pri">Guardar pesos</button><button type="button" className="inv-btn inv-btn-sec" onClick={onClose}>Cancelar</button></div>
    </form>
  </AccessibleModal>;
};
