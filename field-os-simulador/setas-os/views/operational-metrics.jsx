// Métricas operativas.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

function OperationalMetrics({data,loaded,error,role,onReview,onBitacora}){
  const api=window.SetasOperationalMetrics,nav=window.SetasOSNavigation;
  const [section,setSection]=React.useState(()=>api.normalizeTab(new URLSearchParams(location.search).get('metricsTab')));
  const [editing,setEditing]=React.useState(null),[reason,setReason]=React.useState(''),[message,setMessage]=React.useState('');
  React.useEffect(()=>{const pop=()=>setSection(api.normalizeTab(new URLSearchParams(location.search).get('metricsTab')));window.addEventListener('popstate',pop);return()=>window.removeEventListener('popstate',pop);},[]);
  // Shell links may change only the subtab while the React view stays mounted.
  React.useEffect(()=>{const change=()=>setSection(api.normalizeTab(new URLSearchParams(location.search).get('metricsTab')));window.addEventListener('setas-metrics-route',change);return()=>window.removeEventListener('setas-metrics-route',change);},[]);
  const choose=value=>{setSection(value);nav.navigate(window,'metricas',{metricsTab:value});setEditing(null);setMessage('');};
  const labels={eventos:'Eventos',rendimiento:'Rendimiento',trabajo:'Trabajo',supervision:'Supervisión',salidas:'Cosechas',conocimiento:'Conocimiento'};
  const fmt=n=>n==null?'—':n.toLocaleString('es-CO',{maximumFractionDigits:2});
  const canReview=!!window.SetasFirebase?.auth?.currentUser?.uid&&['produccion','direccion'].includes(role);
  const submit=decision=>{try{onReview(editing,decision,reason);setMessage('Revisión guardada en este dispositivo y encolada para sincronizar.');setEditing(null);setReason('');}catch(e){setMessage(e.message);}};
  return <section data-testid="operational-metrics" className="ops-metrics">
    <header className="ops-metrics-intro">
      <p className="ops-metrics-meta">Registros de Bitácora disponibles en este dispositivo · Todos los ciclos · {new Date().toLocaleDateString('es-CO',{timeZone:'America/Bogota'})}</p>
      <p className="ops-metrics-note">Las cifras corresponden a los registros locales y pueden cambiar al sincronizar otros dispositivos.</p>
    </header>
    <nav aria-label="Secciones de Métricas" className="ops-metrics-tabs">{api.TABS.map(key=><button key={key} type="button" className="ops-metrics-tab" aria-pressed={section===key} onClick={()=>choose(key)}>{labels[key]}</button>)}</nav>
    {error?<p role="alert" className="ops-metrics-alert">No se pudieron leer los registros de Bitácora. Revisar el almacenamiento antes de continuar; no se muestran métricas incompletas.</p>:!loaded?<p role="status" className="ops-metrics-note">Cargando Bitácora.</p>:<>
      <div className="ops-metrics-stats"><span><strong>{data.lots.length}</strong> lotes</span><span><strong>{data.harvests.length}</strong> cosechas válidas</span><span><strong>{fmt(data.freshKg)}</strong> kg cosechados registrados</span><span><strong>{data.eligibility.eligibleN}</strong> ciclos finales elegibles</span></div>
      {data.lots.length===0&&<p className="ops-metrics-empty">No hay lotes registrados. Los resultados se calculan con registros de Bitácora.</p>}
      <div className="ops-metrics-body">
      {section==='rendimiento'&&<>
        <h2>Rendimiento observado</h2><p data-testid="metrics-mean" className="ops-metrics-figure">EB media por lote final: <strong>{fmt(data.meanEB)}{data.meanEB==null?'':' %'}</strong></p>
        <p>EB = masa fresca cosechada ÷ masa seca del sustrato × 100. La media asigna el mismo peso a cada lote final elegible; los ciclos parciales se muestran aparte.</p>
        <p>Meta y umbral de alerta: pendientes de conciliación. <a href="https://github.com/setasdlp-code/Setas-de-la-Pena/blob/main/knowledge_base/metadata/kpis.yaml" target="_blank" rel="noreferrer">Metadatos de KPI</a> y <a href="https://github.com/setasdlp-code/Setas-de-la-Pena/blob/main/knowledge_base/CANON.md" target="_blank" rel="noreferrer">CANON</a> contienen referencias que deben reconciliarse. No se evalúa aceptación con una meta provisional.</p>
        <div className="ops-metrics-table-wrap"><table className="inv-table ops-metrics-table"><caption>Resultados por lote · Fuente: Bitácora</caption><thead><tr>{['Lote / especie','Masa seca kg','Masa fresca kg','EB %','Resultado'].map(t=><th key={t} scope="col">{t}</th>)}</tr></thead><tbody>{data.rows.length===0?<tr><td colSpan={5} className="ops-metrics-table-empty">Sin lotes con cosecha registrada.</td></tr>:data.rows.map(r=><tr key={r.loteId}><th scope="row">{r.codigo||r.loteId}<br/><small>{r.sKey||'Especie sin referencia'}</small></th><td>{fmt(r.dryKg)}</td><td>{fmt(r.freshKg)}</td><td>{fmt(r.be)}</td><td>{r.eligible?'Final elegible':r.exclusionReason?r.reasonLabel:'Parcial; excluido de la media'}</td></tr>)}</tbody></table></div>
      </>}
      {section==='eventos'&&<><h2>Eventos registrados</h2><p>Cosechas y eventos del historial de los lotes; no incluye sesiones de trabajo sin registro canónico.</p>{!data.events.length&&<p className="ops-metrics-empty">No hay eventos registrados.</p>}<ul className="ops-metrics-list">{data.events.map((e,i)=><li key={`${e.eventKey}:${i}`}>{e.type} · {e.batchId} · {SetasBitacora.bogotaMoment(e.at)||'Fecha no registrada'}{e.operatorId?` · ${e.operatorId}`:''}</li>)}</ul></>}
      {section==='trabajo'&&<><h2>Trabajo</h2><p className="ops-metrics-empty">No hay una fuente canónica de horas de trabajo conectada a Métricas. Horas y productividad por hora: sin datos.</p></>}
      {section==='supervision'&&<><h2>Supervisión de registros</h2><p>La revisión documenta el hallazgo; la corrección del registro se realiza en Bitácora.</p>{!canReview&&<p className="ops-metrics-note">Para revisar se requiere una sesión de Producción o Dirección.</p>}{!data.issues.length&&<p className="ops-metrics-empty">No hay hallazgos en los registros disponibles.</p>}
        {data.issues.map(i=><article key={i.id} data-anomaly-id={i.id} className="ops-metrics-issue"><h3>{i.label}</h3><p>{i.review?`${i.review.payload.decision} · ${i.review.operatorId} · ${SetasBitacora.bogotaMoment(i.review.at)} · ${i.review.payload.reason}`:'Pendiente de revisión'}</p>{canReview&&i.reviewable&&<button type="button" className="btn" onClick={()=>{setEditing(i);setReason('');setMessage('');}}>Revisar hallazgo</button>}{editing?.id===i.id&&<div className="ops-metrics-review"><label>Motivo de la revisión<textarea aria-label="Motivo de la revisión" value={reason} onChange={e=>setReason(e.target.value)}/></label><div className="ops-metrics-actions"><button type="button" className="btn pri" disabled={!reason.trim()} onClick={()=>submit('validado')}>Validar observación</button><button type="button" className="btn" disabled={!reason.trim()} onClick={()=>submit('corregir')}>Marcar para corregir</button></div></div>}</article>)}
        <h3>Historial de revisiones</h3>{!data.reviews.length&&<p className="ops-metrics-empty">Sin revisiones registradas.</p>}<ul className="ops-metrics-list">{data.reviews.map(e=><li key={e.id}>{e.payload.anomalyId} · {e.payload.decision} · {e.operatorId} · {SetasBitacora.bogotaMoment(e.at)} · {e.payload.reason}</li>)}</ul>
      </>}
      {section==='salidas'&&<><h2>Cosechas registradas</h2><p>Estas masas corresponden a cosechas. No representan ventas ni despachos.</p>{!data.harvests.length&&<p className="ops-metrics-empty">No hay cosechas válidas registradas.</p>}<ul className="ops-metrics-list">{data.harvests.map(c=><li key={c.id}>{c.loteId} · {c.id} · {c.pesoFresco} {c.unit||'g'} · {c.fecha||'Fecha no registrada'}</li>)}</ul></>}
      {section==='conocimiento'&&<><h2>Evidencia para conocimiento</h2><p>{data.eligibility.eligibleN} resultados finales elegibles en Bitácora. No se promueven automáticamente a instrucciones de cultivo.</p><p>Los registros parciales y los datos inválidos no se utilizan como resultados finales. La evidencia y el cierre de cada lote están en Bitácora.</p></>}
      </div>
      <div className="ops-metrics-actions"><button type="button" className="btn" onClick={onBitacora}>Abrir Bitácora</button></div>
    </>}
    {message&&<p role="status" className="ops-metrics-note">{message}</p>}
  </section>;
}
