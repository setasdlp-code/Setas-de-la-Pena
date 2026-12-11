// Captura de trazabilidad del piloto. Los datos se guardan mediante la misma
// cola local que Bitácora; este panel solo recoge observaciones del operario.
function bolsaTraceLocalDateTime(date=new Date()) {
  const pad=n=>String(n).padStart(2,'0');
  return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
// Fecha y hora de registro en hora de Bogotá (el `at` se guarda en UTC).
function bolsaTraceAt(value) {
  if (!value) return '';
  const d = new Date(value);
  return Number.isFinite(d.getTime()) ? d.toLocaleString('es-CO',{timeZone:'America/Bogota',dateStyle:'short',timeStyle:'short'}) : String(value);
}
function BolsaTracePanel({lote, bolsas, onEvent, qualificationEvents, onHarvest, inoculationRequest, canRelease, onCancelInoculation, roomId, onRegisterBags}) {
  const [mode, setMode] = React.useState('');
  const [selected, setSelected] = React.useState([]);
  const [form, setForm] = React.useState({});
  const [openBag, setOpenBag] = React.useState('');
  const [error, setError] = React.useState('');
  const [roomVersion, setRoomVersion] = React.useState(0);
  // UUID de la carga: se genera al abrir el formulario y es el mismo id del
  // evento, así el código mostrado antes de guardar es el que se persiste.
  const [cargaUuid, setCargaUuid] = React.useState('');
  React.useEffect(()=>{if(inoculationRequest?.loteId===lote.id){setMode('inoculacion');setSelected([]);setForm({fecha:bolsaTraceLocalDateTime().slice(0,10),spawnLotId:lote.spawnLotId||''});setError('');document.querySelector('[data-testid=bolsa-trace-panel]')?.scrollIntoView({block:'start'});}},[inoculationRequest?.nonce,lote.id]);
  const api = window.SetasBolsaTrace;
  if (!api) return null;
  const trace = api.project(lote, bolsas);
  const bags = trace.bags || [];
  const tandas = trace.tandas || [];
  const cargas = trace.cargas || [];
  const asArray = value => Array.isArray(value) ? value : Object.values(value || {});
  const allBags = asArray(bags), allTandas = asArray(tandas), allCargas = asArray(cargas);
  let roomRecords=[]; try { roomRecords=api.roomLogs(JSON.parse(localStorage.getItem('sdp_registro_incubadora_v1')||'[]'),roomId||''); } catch (_) {}
  const find = (list, id) => list.find(item => item.id === id);
  const value = (v) => v === undefined || v === null || v === '' ? 'Sin registrar' : String(v);
  const start = (kind, ids = []) => { setMode(kind); setSelected(ids); setForm({fecha:bolsaTraceLocalDateTime().slice(0,kind==='carga'||kind==='sala'?16:10),salaId:kind==='sala'?(roomId||''):'',...(kind==='inoculacion'?{spawnLotId:lote.spawnLotId||''}:{})}); setCargaUuid(kind==='carga'?globalThis.crypto.randomUUID():''); setError(''); };
  const status = api.inoculationStatus ? api.inoculationStatus(lote, bolsas) : {activeIds:[],inoculatedIds:[],pendingIds:[]};
  const bagLabel = id => allBags.find(b=>b.id===id)?.codigo || id;
  const loteCodigo = lote.codigo || lote.id;
  // Destinos de corrección de carga: las cargas en conflicto de las bolsas
  // seleccionadas; si ninguna está en conflicto, todas las cargas.
  const conflictIds = Array.from(new Set(selected.flatMap(id => allBags.find(b=>b.id===id)?.cargaConflicto || [])));
  // Referencia legible de una carga o tanda; sin código capturado se dice y
  // se muestra el id corto para poder distinguirla.
  const refLabel = (field, id) => {
    const rec = find(field==='tandaId'?allTandas:allCargas, id);
    if (rec?.codigo) return rec.codigo;
    return field==='cargaId' ? `código no registrado en la captura (${String(id).slice(0,8)})` : String(id).slice(0,8);
  };
  const correctionLine = h => {
    const d = h.data || {};
    const prev = String(d.previousIds||'').split(',').map(x=>x.trim()).filter(Boolean);
    const before = id => prev.length ? prev : asArray(h.changes).filter(c=>c.bagId===id).map(c=>c.before).filter(Boolean);
    const kind = d.field==='tandaId' ? 'Corrección de tanda' : 'Corrección de carga';
    const bagsTxt = (h.bagIds||[]).map(id=>{const pv=before(id);return `${bagLabel(id)}: ${pv.length?pv.map(x=>refLabel(d.field,x)).join(', '):'Sin registrar'} → ${refLabel(d.field,d.targetId)}`;}).join('; ');
    return `${bolsaTraceAt(h.at)} · ${kind} · ${bagsTxt} · Motivo: ${d.reason||'Sin registrar'} · ${h.actor?.name||h.actor?.uid||''}`;
  };
  const cargaTargets = conflictIds.length ? allCargas.filter(c => conflictIds.includes(c.id)) : allCargas;
  let configs = [];
  try { const state=SetasAutoclaveQualification.foldEvents(qualificationEvents || []); configs=Object.values(state.configurations || {}).filter(c=>SetasAutoclaveQualification.assessRelease(state,{configurationId:c.id}).status==='released'); } catch (_) {}
  const field = (key, label, type='text') => <label style={{display:'block',margin:'8px 0'}}>{label}<input className="inv-input" type={type} value={form[key] ?? ''} onChange={e=>setForm({...form,[key]:e.target.value})}/></label>;
  const toggle = id => setSelected(selected.includes(id) ? selected.filter(x=>x!==id) : [...selected,id]);
  const submit = () => {
    try {
      if (['tanda','carga','inoculacion','posicion','pardeamiento','correccion'].includes(mode) && !selected.length) throw Error('Selecciona al menos una bolsa.');
      if (['tanda','carga','inoculacion','pardeamiento','sala'].includes(mode) && !form.fecha) throw Error('Registra la fecha.');
      if (mode === 'correccion' && (!form.field || !form.targetId || !form.reason)) throw Error('Selecciona el campo, el destino y registra el motivo.');
      if (mode === 'correccion' && selected.some(id=>{const b=allBags.find(x=>x.id===id);return !b?.[form.field] && !(form.field==='cargaId' && b?.cargaConflicto);})) throw Error('Solo se pueden corregir bolsas con una asignación anterior registrada.');
      if (mode === 'liberacion' && (!form.cargaId || !form.decision || !form.nota)) throw Error('Selecciona la carga y la decisión, y registra la nota.');
      if (mode === 'inoculacion' && !form.spawnLotId?.trim()) throw Error('Registra el lote de semilla usado.');
      if (mode === 'posicion' && !form.posicion) throw Error('Registra la posición.');
      if (mode === 'pardeamiento' && !form.observacion) throw Error('Registra la observación.');
      const data = {...form};
      if (mode === 'correccion' && form.field === 'cargaId') {
        const prev = conflictIds.length ? conflictIds : selected.map(id=>allBags.find(b=>b.id===id)?.cargaId).filter(Boolean);
        const others = Array.from(new Set(prev)).filter(id=>id!==form.targetId);
        if (others.length) data.previousIds = others.join(',');
      }
      onEvent(mode, selected, data, mode === 'carga' ? {id: cargaUuid} : {}); if(mode==='sala') setRoomVersion(roomVersion+1); setMode('');
    } catch (e) { setError(e.message); }
  };
  return <section className="os-detail-panel" data-testid="bolsa-trace-panel" style={{marginTop:14}}>
    <h2>Trazabilidad por bolsa</h2>
    <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
      <button type="button" className="sdp-btn sdp-btn--secondary sdp-btn--field" onClick={()=>start('tanda')}>Registrar tanda</button>
      <button type="button" className="sdp-btn sdp-btn--secondary sdp-btn--field" onClick={()=>start('carga')}>Carga de autoclave</button>
      <button type="button" className="sdp-btn sdp-btn--secondary sdp-btn--field" onClick={()=>start('inoculacion')}>Inoculación por fecha</button>
      <button type="button" className="sdp-btn sdp-btn--secondary sdp-btn--field" onClick={()=>start('sala')}>Registro de incubadora</button>
      <button type="button" className="sdp-btn sdp-btn--secondary sdp-btn--field" onClick={()=>start('correccion')}>Corregir asignación</button>
      {canRelease && <button type="button" className="sdp-btn sdp-btn--secondary sdp-btn--field" onClick={()=>start('liberacion')}>Decisión de liberación</button>}
    </div>
    {mode && <div role="region" aria-label="Registro de trazabilidad" style={{marginTop:12}}>
      <h3>{({tanda:'Registrar tanda',carga:'Carga de autoclave',inoculacion:'Inoculación por fecha',sala:'Registro de incubadora',correccion:'Corregir asignación',liberacion:'Decisión de liberación',posicion:'Posición',pardeamiento:'Pardeamiento'})[mode]}</h3>
      {['tanda','carga','inoculacion','posicion','pardeamiento','correccion'].includes(mode) && <fieldset><legend>Selecciona las bolsas</legend><div style={{display:'flex',flexWrap:'wrap',gap:8}}>{allBags.map(b=><label key={b.id} style={{padding:6}}><input type="checkbox" checked={selected.includes(b.id)} onChange={()=>toggle(b.id)}/> {b.codigo || b.id}</label>)}</div></fieldset>}
      {['tanda','carga','inoculacion','pardeamiento','sala','liberacion'].includes(mode) && field('fecha','Fecha',mode==='carga'||mode==='sala'?'datetime-local':'date')}
      {mode==='tanda' && <>{field('pelletsKg','Pellets (kg)','number')}{field('salvadoKg','Salvado (kg)','number')}{field('calG','Cal (g)','number')}{field('aguaKg','Agua (kg)','number')}{field('ph','pH','number')}{field('metodoPh','Método de pH')}{field('nota','Desvío o nota')}</>}
      {mode==='carga' && <>{field('presion','Presión','number')}{field('mantenimientoMin','Tiempo de mantenimiento (min)','number')}{field('indicador','Indicador')}{field('desvio','Desvío')}<label>Configuración calificada (opcional)<select className="inv-input" value={form.configId||''} onChange={e=>setForm({...form,configId:e.target.value})}><option value="">Sin referencia</option>{configs.map(c=><option key={c.id} value={c.id}>{c.name||c.id}</option>)}</select></label><p>Toda carga queda pendiente de liberación hasta una decisión humana explícita.</p>{form.fecha && cargaUuid && api.cargaCode && <p data-testid="carga-codigo">Código de la carga: <strong>{api.cargaCode(loteCodigo, form.fecha, cargaUuid)}</strong></p>}</>}
      {mode==='inoculacion' && <><p>Marca únicamente las bolsas inoculadas en esta fecha.</p>{field('spawnLotId','Lote de semilla usado')}</>}
      {mode==='posicion' && field('posicion','Posición')}
      {mode==='pardeamiento' && field('observacion','Observación de pardeamiento')}
      {mode==='sala' && <>{field('salaId','Incubadora / sala')}{field('aireMin','Aire control mínimo (°C)','number')}{field('aireMax','Aire control máximo (°C)','number')}{field('inkbird','Aire Inkbird (°C)','number')}{field('nucleo','Núcleo testigo (°C)','number')}{field('releAlarma','Relé / alarma')}{field('observacion','Observación')}{field('accion','Acción')}<p>El núcleo testigo es una medición manual independiente.</p></>}
      {mode==='correccion' && <><label>Campo<select className="inv-input" value={form.field||''} onChange={e=>setForm({...form,field:e.target.value,targetId:''})}><option value="">Seleccionar</option><option value="tandaId">Tanda</option><option value="cargaId">Carga</option></select></label><label>Asignar a<select className="inv-input" value={form.targetId||''} onChange={e=>setForm({...form,targetId:e.target.value})}><option value="">Seleccionar</option>{(form.field==='tandaId'?allTandas:cargaTargets).map(x=><option key={x.id} value={x.id}>{x.codigo||x.id}</option>)}</select></label>{field('reason','Motivo de la corrección')}</>}
      {mode==='liberacion' && <><label>Carga<select className="inv-input" value={form.cargaId||''} onChange={e=>setForm({...form,cargaId:e.target.value})}><option value="">Seleccionar</option>{allCargas.map(c=><option key={c.id} value={c.id}>{c.codigo||c.id}</option>)}</select></label><label>Decisión humana<select className="inv-input" value={form.decision||''} onChange={e=>setForm({...form,decision:e.target.value})}><option value="">Seleccionar</option><option value="liberada">Liberada</option><option value="rechazada">Rechazada</option></select></label>{field('nota','Nota de la decisión')}</>}
      {error && <p role="alert">{error}</p>}<div style={{display:'flex',gap:8}}><button type="button" className="sdp-btn sdp-btn--primary sdp-btn--field" onClick={submit}>Guardar registro</button><button type="button" className="sdp-btn sdp-btn--secondary sdp-btn--field" onClick={()=>{setMode('');if(mode==='inoculacion')onCancelInoculation();}}>Cancelar</button></div>
    </div>}
    <h3>Lotes por fecha de inoculación · {status.inoculatedIds.length} de {status.activeIds.length} inoculadas</h3>{asArray(trace.lots).map(group=><p key={group.id}>{group.fecha}: {group.bagIds.map(id=>allBags.find(b=>b.id===id)?.codigo||id).join(', ')}</p>)}<p>Pendientes de inoculación: {status.pendingIds.map(bagLabel).join(', ')||'Ninguna'}</p>
    <h3>Registro de incubadora</h3>{roomRecords.length===0?<p>Sin registros para esta sala en este dispositivo.</p>:<ol>{roomRecords.map(r=><li key={r.id}>{r.data.fecha} · Aire mín/máx: {value(r.data.aireMin)} / {value(r.data.aireMax)} °C · Inkbird: {value(r.data.inkbird)} · Núcleo testigo: {value(r.data.nucleo)} · Relé/alarma: {value(r.data.releAlarma)} · Observación: {value(r.data.observacion)} · Acción: {value(r.data.accion)}</li>)}</ol>}
    <h3>Historial de trazabilidad</h3>{asArray(trace.history).length===0?<p>Sin registros.</p>:<ol>{asArray(trace.history).map((h,i)=>h.type==='correccion'?<li key={h.id||i}>{correctionLine(h)}</li>:<li key={h.id||i}>{bolsaTraceAt(h.at)} · {h.type||''} · {h.actor?.name||h.actor?.uid||''} {asArray(h.changes).map(c=><span key={c.bagId+c.field}> {c.bagId}: {c.field} {value(c.before)} → {value(c.after)}.</span>)}</li>)}</ol>}
    <h3>Bolsas</h3>{!allBags.length && <p>Este lote no tiene bolsas registradas.</p>}{onRegisterBags && <button type="button" className="sdp-btn sdp-btn--secondary sdp-btn--field" onClick={onRegisterBags}>Registrar bolsas</button>}{allBags.map(b=>{const tanda=find(allTandas,b.tandaId), carga=find(allCargas,b.cargaId);return <div key={b.id} style={{borderTop:'1px solid var(--border-hairline)',padding:'8px 0'}}><button type="button" className="inv-table-link" aria-expanded={openBag===b.id} onClick={()=>setOpenBag(openBag===b.id?'':b.id)}>{b.codigo||b.id}</button><button type="button" className="sdp-btn sdp-btn--secondary sdp-btn--field" aria-label={`Registrar cosecha para la bolsa ${b.codigo||b.id}`} onClick={()=>onHarvest(b)}>+ Cosecha</button>{openBag===b.id && <div data-testid="bolsa-trace-detail"><p>Tanda: {value(tanda?.codigo||tanda?.id||b.tandaId)}<br/>Carga real: {b.cargaConflicto ? <>Conflicto de carga · pendiente de resolver ({b.cargaConflicto.map(id=>{const c=find(allCargas,id);return c?.codigo||id;}).join(', ')})</> : <>{value(carga?.codigo||carga?.id||b.cargaId)} {carga && <>· {carga.estadoLiberacion === 'liberada' ? 'Liberada' : carga.estadoLiberacion === 'rechazada' ? 'Rechazada' : 'Pendiente de liberación'}</>}{carga?.codigoNoRegistrado && <> · código no registrado en la captura</>}</>}<br/>Inoculación: {value(b.inoculadaEn)}<br/>Posición: {value(b.posicion)}<br/>Observaciones: {value(b.observaciones)}</p><p>Cargas registradas: {asArray(trace.history).filter(h=>h.type==='carga' && (h.bagIds||[]).includes(b.id)).map(h=>`${h.data?.fecha || h.at}: ${h.id}`).join(' · ') || 'Sin registrar'}</p><p>Pardeamiento: {asArray(b.pardeamiento).map(p=>`${p.fecha||''}: ${p.observacion||''}`).join(' · ')||'Sin registrar'}</p><button type="button" className="sdp-btn sdp-btn--secondary sdp-btn--field" onClick={()=>start('posicion',[b.id])}>Registrar posición</button> <button type="button" className="sdp-btn sdp-btn--secondary sdp-btn--field" onClick={()=>start('pardeamiento',[b.id])}>Registrar pardeamiento</button> </div>}</div>})}

  </section>;
}
