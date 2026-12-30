// Paneles de producción: observaciones de bolsa, preparación y ensayos de prototipo.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

// Prototype plans and portable records. Suggestions never become observations.
// Observation drafts are separate from durable bag records and survive panel remounts.
// Al teclear el año el navegador emite fechas intermedias (0002, 0020…): solo se
// guarda una fecha completa, y el borrado o una fecha rara al salir del campo.
function BagDateInput({value,onSave,...rest}) {
  const [text,setText]=useState(value);
  useEffect(()=>{setText(value);},[value]);
  const save=v=>{if(v!==value&&!onSave(v))setText(value);};
  return <input {...rest} type="date" value={text} onChange={e=>{const v=e.target.value;setText(v);if(v>='2000')save(v);}} onBlur={e=>save(e.target.value)}/>;
}
function BagObservationEditor({bolsa,onSave}) {
  const key='setas_bag_observation_draft:'+bolsa.id;
  const [text,setText]=useState(()=>{try{return sessionStorage.getItem(key)??(bolsa.observaciones||'');}catch{return bolsa.observaciones||'';}});
  const [error,setError]=useState('');
  // Si el triaje o el diagnóstico agregan una nota y no hay borrador, se muestra.
  const anterior=useRef(bolsa.observaciones||'');
  useEffect(()=>{const previo=anterior.current,actual=bolsa.observaciones||'';anterior.current=actual;setText(t=>t===previo?actual:t);},[bolsa.observaciones]);
  const dirty=text!==(bolsa.observaciones||'');
  const discard=()=>{try{sessionStorage.removeItem(key);}catch{setError('No se pudo eliminar el borrador. El texto se conserva; reintentar la cancelación.');return;}setText(bolsa.observaciones||'');setError('');};
  const save=()=>{
    if(!onSave(bolsa.id,{observaciones:text},{silent:true})){setError('No se pudo guardar. El texto sigue aquí; liberar almacenamiento y reintentar.');return;}
    setError('');try{sessionStorage.removeItem(key);}catch{}
  };
  return <div className="bag-observation-editor">
    <input name={`bagObservations-${bolsa.id}`} aria-label={`Observaciones de la bolsa ${bolsa.codigo}`} type="text" value={text} autoComplete="off" aria-describedby={`bag-observation-status-${bolsa.id}`} onChange={e=>{const value=e.target.value;setText(value);setError('');try{sessionStorage.setItem(key,value);}catch{setError('El borrador no se pudo respaldar. Mantener esta pantalla abierta hasta guardarlo.');}}} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();save();}if(e.key==='Escape'){e.preventDefault();discard();}}}/>
    <span id={`bag-observation-status-${bolsa.id}`} role={error?'alert':'status'}>{error||(dirty?'Borrador sin guardar':'Registro local · sincronización independiente')}</span>
    {dirty&&<div><button type="button" className="inv-btn inv-btn-pri" onClick={save} aria-label={`Guardar observaciones de ${bolsa.codigo}`}>{error?'Reintentar':'Guardar'}</button><button type="button" className="inv-btn inv-btn-sec" onClick={discard} aria-label={`Cancelar observaciones de ${bolsa.codigo}`}>Cancelar</button></div>}
  </div>;
}

// This feed is separate from browser-only threshold warnings: it reflects the
// scheduled server check even if nobody had the app open.
function ServerClimateAlerts({feed,roomId,rooms,onOpenRoom,onRetry}) {
  const records=feed.records.filter(a=>!roomId||a.roomId===roomId);
  const open=records.filter(a=>a.status==='open'&&a.recordType!=='episode');
  const history=Array.from(new Map(records.filter(a=>a.status==='resolved'&&a.openedAt!=null)
    .map(a=>[`${a.alertId||a.id}:${a.openedAt}`,a])).values())
    .sort((a,b)=>(b.resolvedAt||0)-(a.resolvedAt||0));
  const date=value=>value==null?'—':new Date(typeof value?.toMillis==='function'?value.toMillis():value).toLocaleString('es-CO',{timeZone:'America/Bogota',dateStyle:'short',timeStyle:'short'});
  const row=a=><li key={a.id}>
    <strong>{rooms[a.roomId]?.name||a.roomId} · {a.kind==='sensor_stale'?'Sensor sin lecturas':'Clima fuera de banda'}</strong>
    <p>{a.detail}</p>
    <span className="server-climate-alerts-meta">{a.status==='open'?'Abierta':'Resuelta'} · Inicio: {date(a.openedAt)}{a.status==='resolved'?` · Cierre: ${date(a.resolvedAt)}`:''} · Ciclo: {a.cycleId||'—'}</span>
    {!roomId&&<button type="button" className="inv-btn inv-btn-sec" style={{minHeight:44,marginLeft:8}} onClick={()=>onOpenRoom(a.roomId)}>Ver sala</button>}
  </li>;
  return <section className="server-climate-alerts" data-testid={roomId?'room-server-alerts':'today-server-alerts'} aria-label="Alertas de clima del servidor">
    <span className="server-climate-alerts-eyebrow">Registro del servidor</span>
    <h2 className="server-climate-alerts-title">Alertas de clima del servidor</h2>
    {feed.error?<div role="alert"><p>No se pudieron leer las alertas de clima. {feed.error==='permission-denied'?'Tu sesión no tiene permiso para consultar estas alertas.':'Revisar la conexión y reintentar.'}</p><button type="button" className="inv-btn inv-btn-sec" onClick={onRetry} style={{minHeight:44}}>Reintentar lectura</button></div>:feed.loading?<p role="status" className="server-climate-alerts-empty">Cargando alertas…</p>:<>
      <p className="sdp-provenance">{feed.fromCache?'Copia local · pendiente de confirmar con el servidor':'Registro del servidor'} · No sustituye una lectura actual de la sala.</p>
      <h3 className="server-climate-alerts-sub">Abiertas ({open.length})</h3>
      {open.length?<ul className="server-climate-alerts-list">{open.map(row)}</ul>:<p className="server-climate-alerts-empty">Sin alertas abiertas{feed.fromCache?' en la copia local':''}.</p>}
      <details><summary>Historial ({history.length})</summary>
        <p>Se conservan los episodios cerrados desde la actualización del registro. Los episodios anteriores que ya fueron sobrescritos no se pueden recuperar.</p>
        {history.length?<ul className="server-climate-alerts-list">{history.map(row)}</ul>:<p>Sin episodios cerrados registrados.</p>}
      </details>
    </>}
  </section>;
}

// Lectura manual de superficie por bolsa (termómetro infrarrojo). Es un dato
// comparativo, no temperatura de núcleo; el historial solo crece.
function BagSurfaceEditor({bolsa,onSave,operador}) {
  const [temp,setTemp]=useState('');
  const [air,setAir]=useState('');
  const [error,setError]=useState('');
  const lecturas=Array.isArray(bolsa.lecturasSuperficie)?bolsa.lecturasSuperficie:[];
  const last=lecturas[lecturas.length-1]||null;
  const save=()=>{
    const result=window.SetasBitacora.appendSurfaceReading(bolsa,{tempC:temp,airC:air,operador});
    if(!result.ok){setError(result.error);return;}
    if(!onSave(bolsa.id,{lecturasSuperficie:result.lecturasSuperficie},{silent:true})){setError('No se pudo guardar. Los valores siguen aquí; reintentar.');return;}
    setTemp('');setAir('');setError('');
  };
  return <div className="bag-observation-editor bag-surface-editor" data-testid={`bag-surface-${bolsa.codigo}`}>
    <span data-testid="bag-surface-last">{last?`${last.tempC} °C${last.deltaC===null?'':` · ${last.deltaC>=0?'+':''}${last.deltaC} °C vs aire`} · ${new Date(last.at).toLocaleString('es-CO',{dateStyle:'short',timeStyle:'short'})} · ${lecturas.length} lectura${lecturas.length===1?'':'s'}`:'Sin lecturas de superficie'}</span>
    <div>
      <input name={`bagSurfaceTemp-${bolsa.id}`} aria-label={`Temperatura de superficie de la bolsa ${bolsa.codigo} en grados Celsius`} type="number" inputMode="decimal" step="0.1" placeholder="Superficie °C" value={temp} autoComplete="off" onChange={e=>{setTemp(e.target.value);setError('');}} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();save();}}}/>
      <input name={`bagSurfaceAir-${bolsa.id}`} aria-label={`Temperatura del aire junto a la bolsa ${bolsa.codigo} en grados Celsius, opcional`} type="number" inputMode="decimal" step="0.1" placeholder="Aire °C (opcional)" value={air} autoComplete="off" onChange={e=>{setAir(e.target.value);setError('');}} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();save();}}}/>
    </div>
    {error&&<span role="alert">{error}</span>}
    {temp!==''&&<div><button type="button" className="inv-btn inv-btn-pri" onClick={save} aria-label={`Registrar superficie de ${bolsa.codigo}`}>Registrar</button></div>}
  </div>;
}

// Lecturas por nodo dentro de una sala: cada sensor conserva su valor, su
// posición declarada y su antigüedad. La diferencia entre posiciones solo usa
// lecturas vigentes.
function RoomDeviceReadings({roomLive}) {
  const devices=Object.values((roomLive&&roomLive.devices)||{});
  if(!devices.length) return null;
  const metrics=[['temperature_c','T°','°C'],['rh_pct','HR','%'],['co2_ppm','CO₂',' ppm']];
  const fmt=(value,unit)=>`${Math.round(value*10)/10}${unit}`;
  const spread=(roomLive&&roomLive.spread)||{};
  return <div data-testid="room-device-readings" style={{margin:'12px 0',overflowX:'auto'}}>
    <table className="inv-table" style={{fontSize:13}}>
      <caption style={{textAlign:'left',fontWeight:700,padding:'4px 0'}}>Lecturas por sensor</caption>
      <thead><tr><th scope="col">Sensor</th><th scope="col">Posición</th>{metrics.map(([m,l])=><th key={m} scope="col">{l}</th>)}</tr></thead>
      <tbody>
        {devices.map(d=><tr key={d.id} data-device-id={d.id}>
          <th scope="row" style={{fontFamily:'var(--font-mono)',fontWeight:400}}>{d.id}</th>
          <td>{d.position||'Sin declarar'}</td>
          {metrics.map(([m,,u])=>{
            const r=d.latest[m];
            if(!r) return <td key={m} data-metric={m}>—</td>;
            const stale=d.freshMetrics[m]!==true;
            return <td key={m} data-metric={m} data-freshness={stale?'stale':'fresh'}>{fmt(r.value,u)}{stale&&<span style={{display:'block',fontSize:11,color:'var(--ink-2)'}}>antigua · {liveAgeLabel(d.metricAgeMs[m])}</span>}</td>;
          })}
        </tr>)}
        {devices.length>1&&<tr data-testid="room-device-spread">
          <th scope="row" colSpan={2}>Diferencia entre posiciones</th>
          {metrics.map(([m,,u])=><td key={m} data-metric={m}>{spread[m]?fmt(spread[m].delta,u):'—'}</td>)}
        </tr>}
      </tbody>
    </table>
  </div>;
}

function ReadinessEvidenceForm({check,onSave,autoclaveConfigs=[]}) {
  const [form,setForm]=useState({requirementId:check.id,status:'unknown',reviewer:check.record?.reviewer||'',reference:check.record?.reference||'',notes:'',details:{}});
  const [error,setError]=useState('');
  const set=(key,value)=>setForm(p=>({...p,[key]:value}));
  const detail=(key,value)=>setForm(p=>({...p,details:{...p.details,[key]:value}}));
  const fields={spawn:[['strainId','ID de cepa'],['supplier','Proveedor de semilla'],['thermalClass','Clase térmica documentada de la cepa']],equipment:[['equipmentId','Equipo identificado'],['protocol','Protocolo y carga validados']],sensors:[['deviceIds','IDs de los sensores / nodos (separados por coma)'],['calibrationReference','Registro de calibración o verificación cruzada']]}[check.id]||[];
  return <form className="readiness-evidence-form" aria-label={`Evidencia: ${check.label}`} onSubmit={event=>{event.preventDefault();try{onSave(form);setError('');}catch(e){setError(e.message);}}}>
    <label>Resultado de la revisión<select value={form.status} onChange={e=>set('status',e.target.value)}><option value="unknown">Sin verificar</option><option value="verified">Verificado con evidencia</option><option value="blocked">Bloqueado</option></select></label>
    <label>Responsable de la revisión<input value={form.reviewer} onChange={e=>set('reviewer',e.target.value)} required/></label>
    <label>Referencia de evidencia<input placeholder="Registro, informe o URL" value={form.reference} onChange={e=>set('reference',e.target.value)} required={form.status==='verified'}/></label>
    {fields.map(([key,label])=><label key={key}>{label}<input value={form.details[key]||''} onChange={e=>detail(key,e.target.value)} required={form.status==='verified'}/></label>)}
    {check.id==='equipment'&&<>
      <label>Corrida del autoclave (ID del ciclo) · obligatoria si se esteriliza<input value={form.details.cycleId||''} onChange={e=>detail('cycleId',e.target.value)}/></label>
      <label>Bioindicador de la corrida<select value={form.details.bioindicatorResult||''} onChange={e=>detail('bioindicatorResult',e.target.value)}>
        <option value="">No aplica (pasteurización o cal)</option>
        <option value="sin_crecimiento">Sin crecimiento</option>
        <option value="con_crecimiento">Con crecimiento</option>
        <option value="pendiente">Pendiente de lectura</option>
      </select></label>
      <label>Configuración de carga calificada (Calificación del autoclave) · obligatoria si se esteriliza<select value={form.details.qualificationConfigId||''} onChange={e=>detail('qualificationConfigId',e.target.value)}>
        <option value="">{autoclaveConfigs.length?'Seleccionar':'Sin configuraciones registradas'}</option>
        {autoclaveConfigs.map(c=><option key={c.configurationId} value={c.configurationId}>{c.configurationId} · {c.status==='released'?'calificada':'sin calificar'}</option>)}
      </select></label>
    </>}
    {check.id==='room'&&<>
      <label>Capacidad documentada de la sala (bolsas)<input type="number" min="1" step="1" value={form.details.capacityBags||''} onChange={e=>detail('capacityBags',e.target.value)} required={form.status==='verified'}/></label>
      <label className="readiness-check"><input type="checkbox" checked={!!form.details.sanitized} onChange={e=>detail('sanitized',e.target.checked)}/> Verifiqué limpieza y condiciones físicas de la sala.</label>
      <label className="readiness-check"><input type="checkbox" checked={!!form.details.targetsReviewed} onChange={e=>detail('targetsReviewed',e.target.checked)}/> Revisé las condiciones aprobadas para la especie, cepa y etapa.</label>
    </>}
    <label>Observaciones / motivo<textarea value={form.notes} onChange={e=>set('notes',e.target.value)} required={form.status!=='verified'}/></label>
    {error&&<p role="alert">{error}</p>}
    <button type="submit" className="inv-btn inv-btn-sec">Guardar revisión de {check.label}</button>
  </form>;
}

function ProductionReadinessDashboard({assessment,input,rooms,onRoomChange,onAction,onSave,error}) {
  const [message,setMessage]=useState('');
  useEffect(()=>setMessage(''),[assessment.scope]);
  const labels={verified:'Verificado',blocked:'Bloqueado',unknown:'Sin verificar'};
  const manual=SetasProductionReadiness.MANUAL_IDS;
  const exportReport=()=>{
    const report={schema:'setas.readiness-report.v1',generatedAt:new Date().toISOString(),scope:'pre-production-documentation',species:input.speciesKey,roomId:input.roomId,lotCode:input.lotCode,assessment};
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='preparacion-produccion-'+(input.lotCode||'plan')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  return <section id="production-readiness" className="production-readiness no-print" aria-labelledby="production-readiness-title" data-testid="production-readiness-dashboard">
    <header className="readiness-header"><div><span className="readiness-kicker">Antes de producir</span><h2 id="production-readiness-title">Preparación para producción</h2><p>{input.lotCode||'Plan sin código'} · {input.speciesName||'Especie pendiente'} · {assessment.preparationRevision||'Cantidades pendientes'}</p></div><button type="button" className="inv-btn inv-btn-sec" onClick={exportReport}>Exportar informe</button></header>
    <div className={`readiness-summary is-${assessment.status}`} role="status" aria-live="polite" aria-atomic="true">
      <strong>{assessment.status==='verified'?'Requisitos documentados · revisar autorización del ensayo':'Requisitos pendientes antes de producir'}</strong>
      <span>{assessment.counts.verified} verificados · {assessment.counts.blocked} bloqueados · {assessment.counts.unknown} sin verificar</span>
    </div>
    <p className="readiness-boundary">Este panel reúne la evidencia del plan. La autorización y el registro de ejecución se realizan en Bitácora; el índice del Perito no valida el proceso físico.</p>
    <div className="readiness-context"><label>Sala prevista<select aria-label="Sala prevista para preparación" value={input.roomId} onChange={e=>onRoomChange(e.target.value)}>{rooms.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label>{assessment.next&&<p><strong>Siguiente requisito:</strong> {assessment.next.label}. {assessment.next.detail}</p>}</div>
    {error&&<p role="alert">{error} No se puede registrar una nueva revisión hasta recuperar estos datos.</p>}
    <p className="readiness-local-note">Las revisiones se guardan en este equipo y se sincronizan con los demás cuando hay señal. También se incluyen en el respaldo de ensayos, y el informe permite compartir esta evaluación.</p>
    {message&&<p role="status">{message}</p>}
    <div className="readiness-grid">{assessment.checks.map(check=><article key={check.id} className={`readiness-card is-${check.status}`} data-testid={`readiness-${check.id}`}>
      <div className="readiness-card-heading"><h3>{check.label}</h3><span className="readiness-status">{labels[check.status]}</span></div><p>{check.detail}</p>
      {check.record&&<p className="readiness-record">Registro de {check.record.reviewer} · {new Date(check.record.at).toLocaleString('es-CO',{timeZone:'America/Bogota'})}</p>}
      {check.id==='spawn'&&assessment.spawnLots.length>0&&<p>Lotes de semilla asignados: {assessment.spawnLots.map(l=>l.lotId).join(', ')}</p>}
      {check.id==='equipment'&&SetasProductionReadiness.requiresBioindicator(input)&&<button type="button" className="inv-btn inv-btn-sec" onClick={()=>{window.dispatchEvent(new CustomEvent('setas-open-panel',{detail:'autoclave-qualification'}));const el=document.getElementById('autoclave-qualification');if(el){el.scrollIntoView({block:'start'});el.focus({preventScroll:true});}}}>Abrir calificación del autoclave</button>}
      {manual.includes(check.id)?<details><summary>Registrar evidencia de {check.label}</summary><ReadinessEvidenceForm check={check} autoclaveConfigs={Object.values(input.autoclaveReleases||{})} onSave={form=>{if(error)throw Error(error);onSave(form);setMessage(`Revisión de ${check.label} guardada para este plan.`);}}/></details>
        :<button type="button" className="inv-btn inv-btn-sec" onClick={()=>onAction(check.action)}>Revisar {check.action==='recipe'?'Formulador':check.action==='batch'?'cantidades':check.action==='inventory'?'Bodega':'Perito'}</button>}
    </article>)}</div>
    <p className="readiness-boundary">El primer piloto puede no tener historial comparable. El rendimiento sigue siendo una estimación hasta cerrar ciclos con mediciones reales.</p>
  </section>;
}

function PrototypeTrialsPanel({saved,active,onPrepare,onReload}) {
  const [open,setOpen]=useState(false),[step,setStep]=useState(1),[message,setMessage]=useState(''),[error,setError]=useState('');
  const [form,setForm]=useState(()=>{try{return JSON.parse(sessionStorage.getItem('sdp_experiment_draft')||'{}');}catch{return {};}});
  const [plans,setPlans]=useState(()=>{try{return SetasPrototype.read(localStorage,SetasPrototype.PLANS);}catch{return [];}});
  const [importData,setImportData]=useState(null),[preview,setPreview]=useState(null);
  const set=(key,value)=>setForm(prev=>{const next={...prev,[key]:value};try{sessionStorage.setItem('sdp_experiment_draft',JSON.stringify(next));}catch{setError('El borrador no pudo guardarse en esta pestaña.');}return next;});
  const recipes=[...(active?[{...active,id:'active',name:'Fórmula activa'}]:[]),...saved].filter(r=>r.recipe?.length&&r.sKey);
  const selected=id=>recipes.find(r=>String(r.id)===id);
  const metrics={be_pct:'Eficiencia biológica (%)',contamination_pct:'Contaminación (%)',colonization_days:'Colonización (días)',total_fresh_kg:'Cosecha total (kg)'};
  const save=()=>{try{
    const a=selected(form.control),b=selected(form.treatment),comparison=form.design==='comparison';
    if(!a||comparison&&(!b||a.sKey!==b.sKey))throw Error('Seleccionar recetas de la misma especie.');
    const id='EXP_'+crypto.randomUUID();
    const arm=(r,key)=>({id:key,label:key==='control'?'Referencia':'Variante',plannedReplicates:Number(form.replicates??1),batchIds:[],recipeVersionId:id+':'+key,recipeSnapshot:{versionId:id+':'+key,sKey:r.sKey,recipe:r.recipe,name:r.name}});
    SetasPrototype.savePlan(localStorage,{id,title:form.title?.trim(),hypothesis:form.hypothesis?.trim(),speciesId:a.sKey,design:comparison?'comparison':'exploratory',primaryMetric:form.metric||'be_pct',status:'draft',control:arm(a,'control'),treatments:comparison?[arm(b,'treatment')]:[],fixedFactors:{notes:form.fixed||''},plannedAt:new Date().toISOString()});
    setPlans(SetasPrototype.read(localStorage,SetasPrototype.PLANS));setOpen(false);setMessage('Plan guardado. Aún no se crearon lotes ni se descontó inventario.');setError('');
  }catch(e){setError(e.message);}};
  const exportData=async()=>{try{
    await downloadPrototypeBackup('setas-ensayos-');setMessage('Respaldo exportado. Conserva también una copia fuera de este equipo.');setError('');
  }catch(e){setError(e.message);}};
  const loadFile=async event=>{try{const file=event.target.files?.[0];if(!file)return;const data=JSON.parse(await file.text());setPreview(SetasPrototype.validateBackup(data));setImportData(data);setError('');}catch(e){setImportData(null);setPreview(null);setError(e.message);}finally{event.target.value='';}};
  const restore=()=>{try{SetasPrototype.restore(localStorage,importData);onReload();}catch(e){setError(e.message);}};
  return <section className="prototype-panel" aria-label="Ensayos y respaldos">
    <div className="prototype-actions"><button type="button" className="inv-btn inv-btn-sec" onClick={()=>setOpen(!open)}>Planificar ensayo</button><button type="button" className="inv-btn inv-btn-sec" onClick={exportData}>Exportar respaldo</button></div>
    {open&&<div role="region" aria-label="Plan del ensayo"><h3>Paso {step} de 3 · {step===1?'Propósito':step===2?'Recetas y unidades':'Revisar'}</h3>
      <p>Un lote preparado de forma independiente es una unidad experimental. Varias bolsas del mismo lote no equivalen a réplicas independientes.</p>
      {step===1&&<><label>Nombre del ensayo<input value={form.title||''} onChange={e=>set('title',e.target.value)}/></label><label>Pregunta / hipótesis<textarea value={form.hypothesis||''} onChange={e=>set('hypothesis',e.target.value)}/></label><label>Diseño<select value={form.design||'exploratory'} onChange={e=>set('design',e.target.value)}><option value="exploratory">Exploratorio · una receta</option><option value="comparison">Comparación · referencia y variante</option></select></label><label>Medida principal<select value={form.metric||'be_pct'} onChange={e=>set('metric',e.target.value)}>{Object.entries(metrics).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label></>}
      {step===2&&<><label>Receta de referencia<select value={form.control||''} onChange={e=>set('control',e.target.value)}><option value="">Seleccionar</option>{recipes.map(r=><option value={r.id} key={r.id}>{r.name}</option>)}</select></label>{form.design==='comparison'&&<label>Receta variante<select value={form.treatment||''} onChange={e=>set('treatment',e.target.value)}><option value="">Seleccionar</option>{recipes.map(r=><option value={r.id} key={r.id}>{r.name}</option>)}</select></label>}<label>Lotes independientes por grupo<input type="number" min="1" step="1" value={form.replicates??'1'} onChange={e=>set('replicates',e.target.value)}/></label><label>Condiciones que se mantendrán iguales<textarea value={form.fixed||''} onChange={e=>set('fixed',e.target.value)}/></label></>}
      {step===3&&<p>{form.title||'Sin nombre'} · {form.hypothesis||'Sin pregunta'} · {metrics[form.metric||'be_pct']} · {form.replicates||'1'} lote(s) por grupo · {selected(form.control)?.name||'Sin referencia'}{form.design==='comparison'?' / '+(selected(form.treatment)?.name||'Sin variante'):''}. Se conservará una copia de cada receta. Este plan no demuestra causalidad ni autoriza ejecución.</p>}
      <div className="prototype-actions">{step>1&&<button type="button" className="inv-btn inv-btn-sec" onClick={()=>setStep(step-1)}>Anterior</button>}{step<3?<button type="button" className="inv-btn inv-btn-pri" onClick={()=>setStep(step+1)}>Continuar</button>:<button type="button" className="inv-btn inv-btn-pri" onClick={save}>Guardar plan</button>}</div>
    </div>}
    {plans.map(plan=><details key={plan.id}><summary>{plan.title} · {plan.status==='draft'?'Planificado':'En ejecución'}</summary><p>{plan.hypothesis}</p>{[plan.control,...plan.treatments].map(arm=><button type="button" key={arm.id} className="inv-btn inv-btn-sec" disabled={arm.batchIds.length>=arm.plannedReplicates} onClick={()=>onPrepare(plan,arm)}>Planificar lote de {arm.label} ({arm.batchIds.length}/{arm.plannedReplicates})</button>)}</details>)}
    <details><summary>Restaurar respaldo en espacio vacío</summary><p>Se restauran registros locales. Los envíos pendientes quedan archivados para revisión, sin reenvío ni descuento automático.</p><label>Archivo de respaldo<input type="file" accept=".json,application/json" onChange={loadFile}/></label>{preview&&<><p>{preview.batches} lotes · {preview.bags} bolsas · {preview.harvests} cosechas · {preview.pending} pendientes para revisar.</p><button type="button" className="inv-btn inv-btn-sec" onClick={restore}>Confirmar restauración local</button><button type="button" className="inv-btn inv-btn-sec" onClick={()=>{setImportData(null);setPreview(null);}}>Cancelar importación</button></>}</details>
    {error&&<p role="alert">{error}</p>}{message&&<p role="status">{message}</p>}
  </section>;
}
// Descarga el respaldo completo del espacio local (incluye los eventos de campo
// pendientes). Lanza si no se pudo armar: quien llama decide si aborta.
async function downloadPrototypeBackup(prefix){
  let db;
  try{
    if(window.SetasFieldEventQueue)db=await window.SetasFieldEventQueue.initializeQueue();
    const data=await SetasPrototype.backup(localStorage,{db,accountId:window.SetasFirebase?.auth?.currentUser?.uid||null});
    // Las fotos de bolsas viven en IndexedDB: se reinyectan para que el
    // respaldo siga llevándolas. Al restaurar, la migración las devuelve allí.
    const photoStore=window.SetasBagPhotos?window.SetasBagPhotos.createStore():null;
    if(photoStore&&photoStore.available&&data.collections&&data.collections.sdp_bit_bolsas){
      data.collections.sdp_bit_bolsas=window.SetasBagPhotos.withPhotos(data.collections.sdp_bit_bolsas,await photoStore.getAll());
    }
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download=prefix+fechaHoy()+'.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    return data;
  }finally{db?.close();}
}
function PilotResetPanel({counts,onReset}) {
  const confirmWord=SetasPrototype.PILOT_RESET_CONFIRM;
  const [typed,setTyped]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const run=async()=>{setBusy(true);setError('');try{await onReset(typed);}catch(e){setError(e.message);setBusy(false);}};
  return <details className="prototype-panel" aria-label="Reiniciar para el piloto">
    <summary>Reiniciar para el piloto de producción</summary>
    <p>Borra en todos los dispositivos los {counts.lotes} lotes de prueba, con sus {counts.bolsas} bolsas y {counts.cosechas} cosechas, y su ficha pública de QR. Vacía la cola de tareas, el registro del turno y la nota de relevo, y libera las reservas de Bodega de esos lotes.</p>
    <p>No toca inventario, compras, proveedores ni telemetría. Primero se descarga un respaldo; si el respaldo falla, no se borra nada. No se puede deshacer desde la app.</p>
    <label>Escribe {confirmWord} para confirmar<input value={typed} onChange={e=>setTyped(e.target.value)} autoComplete="off" disabled={busy}/></label>
    <div className="prototype-actions"><button type="button" className="inv-btn inv-btn-pri" disabled={busy||typed.trim()!==confirmWord} onClick={run}>{busy?'Reiniciando…':'Descargar respaldo y reiniciar'}</button></div>
    {error&&<p role="alert">{error}</p>}
  </details>;
}
function PrototypeReleaseDialog({lote,stock,onClose,onAuthorize}) {
  const [form,setForm]=useState({equipment:'',protocol:lote.tratamiento||'',reviewer:'',acknowledged:false,legacyReviewed:false,qualificationAck:false}),[error,setError]=useState('');
  const set=(key,value)=>setForm(p=>({...p,[key]:value}));
  // Esterilizar en autoclave: se muestra si el ciclo está calificado (G1–G4) para
  // esta carga. Autorizar sigue siendo decisión humana, pero sin calificación hay
  // que reconocerlo y queda en el registro (quality_control.md: no es inoculación productiva).
  const autoclave=useMemo(()=>{
    if(!/autoclave/i.test(String(lote.tratamiento||'')))return null;
    try{return SetasAutoclaveQualification.bestReleaseForLoad(SetasAutoclaveQualification.readEvents(localStorage),{plannedBags:lote.preparation?.target?.bags,plannedWetKgPerBag:lote.preparation?.target?.kgPerBag});}
    catch(e){return {status:'unknown',detail:e.message,configurationId:null};}
  },[lote]);
  const {faltantes=[],comprometidos=[]}=stock||{};
  const listaInsumos=(filas,campo)=>filas.map(f=>`${f[campo].toLocaleString('es-CO',{maximumFractionDigits:3})} ${f.unidad} de ${nombreInsumo(f.ingredientId)}`).join(', ');
  const confirm=()=>{try{
    if(autoclave&&autoclave.status!=='released'&&!form.qualificationAck)throw Error('Confirmar que el ciclo del autoclave no está calificado para esta carga.');
    const {qualificationAck,...releaseForm}=form;
    const record=SetasPrototype.release(lote,{...releaseForm,at:new Date().toISOString()});
    onAuthorize(autoclave?{...record,autoclaveQualification:autoclave}:record);
  }catch(e){setError(e.message);}};
  return <AccessibleModal label="Autorizar ensayo controlado" onClose={onClose} dialogStyle={{width:'min(580px, calc(100vw - 24px))',maxHeight:'calc(100dvh - 32px)',overflowY:'auto'}}><section className="prototype-panel"><h3>Preparar {lote.codigo}</h3><p>Autorización de esta preparación experimental y confirmación del consumo de sus insumos. No valida rendimiento ni habilita producción rutinaria. Sin historial, las estimaciones siguen siendo teóricas.</p><p>Especificación: {lote.preparation?.revision||'lote antiguo sin especificación versionada'}.</p>
    {faltantes.length>0&&<p role="alert" data-testid="release-faltantes"><strong>Faltan insumos en Bodega:</strong> {listaInsumos(faltantes,'faltante')}. Registra la compra o el conteo y vuelve a abrir esta ventana.</p>}
    {!faltantes.length&&comprometidos.length>0&&<p role="note" data-testid="release-comprometidos"><strong>Otro lote planificado quedará corto:</strong> le faltarán {listaInsumos(comprometidos,'falta')}.</p>}
    <label>Equipo disponible<input value={form.equipment} onChange={e=>set('equipment',e.target.value)}/></label><label>Protocolo a ejecutar<input value={form.protocol} onChange={e=>set('protocol',e.target.value)}/></label><label>Responsable que autoriza<input value={form.reviewer} onChange={e=>set('reviewer',e.target.value)}/></label>{autoclave&&<p role="note" data-testid="release-autoclave-qualification"><strong>Autoclave · {autoclave.status==='released'?'ciclo calificado':'ciclo sin calificar'}.</strong> {autoclave.detail}{autoclave.status!=='released'?' Un lote con este ciclo es un ensayo, no inoculación productiva.':''}</p>}{autoclave&&autoclave.status!=='released'&&<label className="prototype-check"><input type="checkbox" checked={form.qualificationAck} onChange={e=>set('qualificationAck',e.target.checked)}/> Entiendo que el ciclo del autoclave no está calificado para esta carga.</label>}{!lote.preparation&&<label className="prototype-check"><input type="checkbox" checked={form.legacyReviewed} onChange={e=>set('legacyReviewed',e.target.checked)}/> Revisé receta, cantidades y proceso de este lote antiguo.</label>}<label className="prototype-check"><input type="checkbox" checked={form.acknowledged} onChange={e=>set('acknowledged',e.target.checked)}/> Revisé equipo, insumos y advertencias; acepto las incertidumbres para este ensayo.</label>{error&&<p role="alert">{error}</p>}<div className="prototype-actions"><button type="button" className="inv-btn inv-btn-sec" onClick={onClose}>Cancelar</button><button type="button" className="inv-btn inv-btn-pri" disabled={faltantes.length>0} onClick={confirm}>Autorizar, descontar y registrar</button></div></section></AccessibleModal>;
}
