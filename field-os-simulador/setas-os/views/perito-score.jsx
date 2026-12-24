// Detalle del puntaje del Perito, evidencia y comparación de borradores.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

// Reconcile the returned components. Never infer an inactive ceiling or
// replicate the scoring engine's severity formula in the presentation.
const explainScore = result => {
  if (!result?.breakdown || !result.weights || !Number.isFinite(result.score)) return null;
  const raw = Object.entries(result.breakdown).reduce((sum,[key,value]) =>
    sum + value * (result.weights[key] || 0), 0);
  if (!Number.isFinite(raw)) return null;
  const rounded = Math.round(Math.max(0, Math.min(100, raw)));
  return { raw, rounded, limit: result.score < rounded ? result.score : null };
};
// Expone el resultado del evaluador activo, sin volver a puntuar en la vista.
const LiteratureEvidence=({species})=>{
  const data=typeof peritoLiteratureSummary!=='undefined'&&peritoLiteratureSummary[species];
  if(!data)return <p className="os-provenance-line">Sin comparación bibliográfica evaluable para esta especie en esta versión.</p>;
  const pp=value=>value.toLocaleString('es-CO',{maximumFractionDigits:2})+' pp';
  return <details className="perito-deep-details" data-testid="literature-evidence">
    <summary className="summary-tap">Evidencia publicada · {data.n} observaciones en {data.studies} estudios</summary>
    <div style={{padding:12,overflowWrap:'anywhere'}}>
      <p>Comparación exploratoria de la especie. La precisión en Tenjo sigue sin validarse.</p>
      <p>Error absoluto medio por caso <strong>{pp(data.mae)}</strong> · con igual peso por estudio <strong>{pp(data.studyMae)}</strong>.</p>
      <p>Predicción menos referencia en promedio {pp(data.signed)}. Un valor negativo indica subestimación en esta muestra.</p>
      <p>Dentro de la banda {data.inBand} de {data.n} · ancho medio {pp(data.width)}. Estas cifras en puntos porcentuales (pp) describen la muestra publicada.</p>
      <p>Mayor error absoluto observado {pp(data.maxAbsError)}. El error futuro puede ser mayor.</p>
      <strong>Resultados por horizonte</strong>
      <ul style={{paddingLeft:20}}>
        {Object.entries(data.byHorizon).map(([h,g])=><li key={h}>
          {h==='unknown'?'Horizonte desconocido':h+' cosecha'+(h==='1'?'':'s')} · {g.n} {g.n===1?'caso':'casos'} en {g.studies} {g.studies===1?'estudio':'estudios'} · error absoluto medio {pp(g.mae)} · dentro de la banda {g.inBand} de {g.n}.
        </li>)}
      </ul>
      {Object.values(data.byHorizon).some(g=>g.studies===1)&&<p>Los horizontes con un solo estudio carecen de réplica independiente. Las diferencias pueden deberse al estudio.</p>}
      <p>Para otros horizontes no hay comparación publicada en este catálogo.</p>
      {data.pairs>0&&<p>Orden coincidente en {data.agree} de {data.pairs} pares dentro de un mismo estudio. Los pares pueden compartir observaciones.</p>}
    </div>
  </details>;
};

const PeritoScoreDetails=({result,score,stockCheck,onReview,onInventory})=>{
  const trace=explainScore(result);
  if(!trace||result.score!==score)return null;
  const {breakdown,weights,stockDetail,costDetail}=result;
  const labels={nutrition:'Nutrición',yield:'Rendimiento estimado',cost:'Costo',risk:'Riesgo',treatment:'Tratamiento',massBalance:'Balance de masa',stock:'Existencias'};
  const fmt=n=>n.toLocaleString('es-CO',{maximumFractionDigits:2});
  const mode={presence:'Solo se comprobó la presencia de insumos.',unconstrained:'El índice se calculó sin restricción de existencias.',quantity:'El índice considera las cantidades registradas.',coverage:'El índice considera la cobertura indicada.'};
  return <details className="perito-deep-details" data-testid="perito-score-details" style={{marginBottom:12}}>
    <summary className="summary-tap">Cómo se calculó el índice · {score}/100</summary>
    <div style={{padding:12,overflowWrap:'anywhere'}}>
      <p data-testid="score-calculation"><strong>Suma ponderada {fmt(trace.raw)} · Redondeo {trace.rounded}</strong>
        {trace.limit!==null&&<> · Límite por alertas del modelo {trace.limit}</>}
        {' · '}Índice final <strong data-testid="score-final">{score}</strong></p>
      <p>El índice resume las reglas del modelo. No indica la probabilidad de éxito ni autoriza producción.</p>
      <ul style={{listStyle:'none',margin:0,padding:0,fontVariantNumeric:'tabular-nums'}}>
        {Object.entries(breakdown).map(([key,value])=>{
          const weight=weights[key]??0;
          return <li key={key} style={{display:'flex',flexWrap:'wrap',justifyContent:'space-between',gap:6,borderBottom:'1px solid var(--border-soft)',padding:'8px 0'}}>
            <span>{labels[key]||key}</span>
            <span>{fmt(value)} × {fmt(weight*100)} % = <strong>{fmt(value*weight)} pts</strong></span>
          </li>;
        })}
      </ul>
      <p>Los aportes se muestran redondeados. La suma usa la precisión completa.</p>
      <p><strong>Costo del índice</strong> · {costDetail.source==='inventory'?'Bodega':'Referencia de catálogo'}.</p>
      <p><strong>Existencias del índice</strong> · {mode[stockDetail.mode]||'Sin evaluar.'}</p>
      {stockCheck&&<p data-testid="score-stock-check"><strong>Lote tras reservas</strong> · {stockCheck.detail}</p>}
      <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
        <button type="button" className="inv-btn inv-btn-sec" onClick={onInventory}>Revisar Bodega</button>
        <button type="button" className="inv-btn inv-btn-sec" onClick={onReview}>Ver requisitos de preparación</button>
      </div>
    </div>
  </details>;
};

// Both endpoints use the current evaluator, independently of the blend slider.
const DraftComparison=({left,right,evaluate,ings,sKey,inventoryLoaded})=>{
  const [simulation,setSimulation]=useState(null);
  const api=globalThis.SetasPeritoWorkbench;
  const ea=evaluate(left),eb=evaluate(right);
  if(!api?.compareDrafts||!ea||!eb)return <p>Comparación incompleta. Revisa las dos recetas.</p>;
  const describe=(e,rows)=>{
    const stockMode=e.scoreObj.stockDetail?.mode||'none';
    const costSource=e.scoreObj.costDetail?.source||null;
    const cost=rows.every(r=>Number.isFinite(ings.find(x=>x.id===r.id)?.cost))&&Number.isFinite(e.an.cost)?e.an.cost:null;
    const pending=[];
    if(!inventoryLoaded)pending.push('Inventario sin cargar');
    if(stockMode==='unconstrained'||stockMode==='none')pending.push('Existencias sin comprobar');
    if(stockMode==='presence')pending.push('Solo presencia, falta comprobar cantidades');
    if(cost===null)pending.push('Precio incompleto');
    if(CompositionScenarios.hasEstimatedComposition(rows,ings))pending.push('Composición estimada');
    return {context:sKey,model:SetasSubstrateAnalysisApi.EB_MODEL_VERSION||'modelo-local',
      score:e.score,criticals:SetasScoring.assessSeverity(e.an).criticals,cost,costSource,stockMode,rows,pending};
  };
  const a=describe(ea,left),b=describe(eb,right);
  const diff=api.compareDrafts(a,b);
  const fmt=(n,signed=false)=>Number.isFinite(n)?(signed&&n>0?'+':'')+n.toLocaleString('es-CO',{maximumFractionDigits:2}):'—';
  const measures=[['Índice',a.score,b.score,diff.scoreDelta],['Críticos',a.criticals,b.criticals,diff.criticalDelta],
    ['COP/kg seco',a.cost,b.cost,diff.costDelta]];
  const run=()=>{
    const results=[ea,eb].map(e=>SetasPeritoAdvisorApi.assessRobustness({recipe:e.recipe,sKey,ings,spp:e.spp,seed:1}));
    setSimulation({ea,eb,results});
  };
  const sensitivity=simulation?.ea===ea&&simulation.eb===eb?simulation.results:null;
  const download=()=>{
    const report=api.buildRehearsal({a,b,sensitivity,build:typeof __SETAS_BUILD__==='undefined'?'local':__SETAS_BUILD__,at:new Date().toISOString()});
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
    link.download='ensayo-perito.json';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  };
  return <section data-testid="draft-comparison" aria-label="Diferencias entre recetas" style={{overflowWrap:'anywhere'}}>
    <h3>A · Borrador frente a B · Alternativa</h3>
    <p>Ambas se evalúan con el contexto actual, antes de mezclar. La diferencia es B menos A.</p>
    <div style={{overflowX:'auto'}}>
      <table className="inv-table" style={{width:'100%',minWidth:0}}>
        <thead><tr><th scope="col">Indicador</th><th scope="col">A</th><th scope="col">B</th><th scope="col">Cambio</th></tr></thead>
        <tbody>{measures.map(([name,x,y,d])=><tr key={name}><th scope="row">{name}</th><td>{fmt(x)}</td><td>{fmt(y)}</td><td>{fmt(d,true)}</td></tr>)}</tbody>
      </table>
    </div>
    <p>Costo de referencia del catálogo efectivo. Las reservas se comprueban en Preparación.</p>
    {measures.some(row=>row[3]===null)&&<strong>Comparación incompleta. El guion indica un dato ausente o sin base común.</strong>}
    {[a,b].map((d,i)=>d.pending.length>0&&<p key={i}><b>{i?'B':'A'} · Pendiente</b> · {d.pending.join(' · ')}</p>)}
    <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
      {SetasPeritoAdvisorApi?.assessRobustness&&<button type="button" className="btn" onClick={run}>Comparar sensibilidad</button>}
      <button type="button" className="btn" onClick={download}>Descargar ensayo JSON</button>
    </div>
    <p className="os-provenance-line">Simulación local. El informe sustituye identificadores de insumos y conserva porcentajes y costos agregados. No registra lotes.</p>
    {sensitivity&&<div role="status">
      <strong>Dispersión simulada · semilla 1</strong>
      <p>Variación supuesta de pesaje y composición. Los percentiles P10–P90 no son la banda de predicción de campo.</p>
      {sensitivity.map((r,i)=><p key={i}>{i?'B':'A'} · {r.status==='ok'?
        `${r.samples} simulaciones · EB ${fmt(r.eb.p10)}–${fmt(r.eb.p90)} % · ${r.verdict}`:'Sin estimación'}</p>)}
    </div>}
  </section>;
};
