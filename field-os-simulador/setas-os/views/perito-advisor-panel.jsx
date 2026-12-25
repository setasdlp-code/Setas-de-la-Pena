// Correcciones cuantificadas del asesor del Perito.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const advCOP=n=>`${n>0?'+':n<0?'−':''}$${Math.abs(Math.round(Number(n)||0)).toLocaleString('es-CO')}`;
const advSigned=n=>`${n>0?'+':n<0?'−':''}${Math.abs(Math.round((Number(n)||0)*10)/10).toLocaleString('es-CO')}`;
const AdvisorMetrics=({m})=>m?<span className="adv-metrics">C:N {m.cn} · N {m.avgN} % · pH {m.avgPh}</span>:null;

const PeritoAdvisorPanel=({recipe,sKey,ings,spp,stockMap,batchDryKg,lockedIds,batchKey,canEdit,onApply})=>{
  const [onlyStock,setOnlyStock]=useState(false);
  const [plan,setPlan]=useState(null);
  const [removeId,setRemoveId]=useState('');
  const [subs,setSubs]=useState(null);
  const [buys,setBuys]=useState(null);
  const [robust,setRobust]=useState(null);
  const recipeKey=(recipe||[]).map(r=>`${r.id}:${r.p}`).join('|');
  const consumed=React.useRef(false);
  React.useLayoutEffect(()=>{
    consumed.current=false;
    setPlan(null);setSubs(null);setBuys(null);setRobust(null);setRemoveId('');
  },[recipeKey,sKey,onlyStock,lockedIds,stockMap,batchKey,ings,spp,canEdit]);
  if(!SetasPeritoAdvisorApi||!(recipe||[]).length) return null;
  const stockIds=Object.keys(stockMap||{}).filter(k=>Number(stockMap[k])>0);
  const allowedIds=onlyStock?stockIds:null;
  const nameOf=id=>(ings||[]).find(g=>g.id===id)?.name||id;
  // Banda de EB de escala B, la misma que muestran todas las vistas (ebBandFor).
  const bandOf=rec=>{const b=ebBandFor(analyze(rec,sKey,ings,spp));return b?`${b.low}–${b.high} %`:'—';};
  const runPlan=()=>{setPlan(SetasPeritoAdvisorApi.planCorrections({recipe,sKey,ings,spp,allowedIds}));
    // Con solo Bodega, además: qué compra cambiaría la receta de forma significativa.
    setBuys(onlyStock&&SetasPeritoAdvisorApi.suggestPurchases?SetasPeritoAdvisorApi.suggestPurchases({recipe,sKey,ings,spp,stockIds,batchDryKg}):null);};
  // Robustez: Monte Carlo determinista (seed fija por receta) sobre analyze(); ~200 muestras, <300 ms.
  const runRobust=()=>{const t0=(typeof performance!=='undefined'?performance.now():Date.now());
    const r=SetasPeritoAdvisorApi.assessRobustness({recipe,sKey,ings,spp,seed:1});
    r.ms=Math.round((typeof performance!=='undefined'?performance.now():Date.now())-t0);setRobust(r);};
  const robustColor={'robusta':'var(--moss-700)','sensible':'var(--ochre-600)','frágil':'var(--coral-700)'};
  const robustText={'robusta':'Robusta: los problemas y la EB casi no cambian dentro de la incertidumbre de los datos.','sensible':'Sensible: dentro de la incertidumbre de los datos aparecen problemas o la EB se mueve de forma apreciable.','frágil':'Frágil: solo funciona en el punto exacto; con variaciones normales de pesaje o composición aparecen problemas críticos o la EB cae o se dispara.'};
  const provLabel={medida:'medida',catalogo:'de catálogo',estimada:'estimada'};
  const proposalButton=(next,testId,label,className='tog')=>{
    const before=new Map(recipe.map(r=>[r.id,Number(r.p)]));
    const after=new Map(next.map(r=>[r.id,Number(r.p)]));
    const changes=[...new Set([...before.keys(),...after.keys()])].filter(id=>before.get(id)!==after.get(id));
    const fixed=changes.filter(id=>lockedIds.includes(id));
    const valid=after.size===next.length&&next.every(r=>ings.some(g=>g.id===r.id)&&Number(r.p)>0)
      &&SetasMassBalanceApi.isMassBalancedTotal(SetasMassBalanceApi.totalPct(next));
    const reason=!canEdit?'Composición estimada. Se conserva el borrador.':
      fixed.length?'Porcentaje fijado: '+fixed.map(nameOf).join(', '):
      !valid?'Revisa la composición de la propuesta.':!changes.length?'Sin cambios.':'';
    return <div className="adv-adj">
      {changes.length>0&&<div>Antes → después<PeritoChangeList rows={peritoDiffRows(recipe,next,ings)}/></div>}
      {reason&&<div role="status">{reason}</div>}
      <button type="button" className={className} disabled={!!reason} data-testid={testId} onClick={()=>{
        if(reason||consumed.current)return;
        consumed.current=true;
        onApply(next.map(r=>({...r})));
      }}>{label}</button>
    </div>;
  };
  const runSubs=id=>{setRemoveId(id);setSubs(id?SetasPeritoAdvisorApi.suggestSubstitutes({recipe,sKey,ings,spp,removeId:id,allowedIds}):null);};
  const statusText={ok:'El modelo no detecta problemas que corregir.',resolved:'Con estos cambios el modelo ya no marca problemas.',partial:'Mejora parcial: quedan problemas que no se resuelven moviendo un insumo a la vez.',no_fix:'Ningún cambio de un insumo mejora la receta con los insumos permitidos.'};
  return(
    <div className="adv-panel" data-testid="perito-advisor">
      <div className="sec" style={{marginTop:8}}>Correcciones del Perito</div>
      <label className="adv-opt"><input type="checkbox" checked={onlyStock} onChange={e=>setOnlyStock(e.target.checked)} data-testid="advisor-only-stock"/> Solo insumos con existencias en Bodega</label>
      <div style={{display:'flex',gap:6,flexWrap:'wrap',margin:'6px 0',alignItems:'center'}}>
        <button type="button" className="tog" onClick={runPlan} data-testid="advisor-plan">Proponer correcciones</button>
        {SetasPeritoAdvisorApi.assessRobustness&&<button type="button" className="tog" onClick={runRobust} data-testid="advisor-robust">Evaluar robustez</button>}
        <label className="adv-opt">Si falta:{' '}
          <select value={removeId} onChange={e=>runSubs(e.target.value)} data-testid="advisor-remove">
            <option value="">elegir insumo</option>
            {recipe.filter(r=>Number(r.p)>0).map(r=><option key={r.id} value={r.id}>{nameOf(r.id)} ({Math.round(r.p)} %)</option>)}
          </select>
        </label>
      </div>
      {plan&&(<div className="dbox" data-testid="advisor-plan-result">
        <div className="dtxt">{statusText[plan.status]||''}</div>
        {plan.issuesBefore.length>0&&<ul className="adv-list">{plan.issuesBefore.map(i=>{const open=plan.issuesAfter.some(x=>x.code===i.code);return <li key={i.code}>{open?'Pendiente':'Resuelto'}: {i.label}</li>;})}</ul>}
        {plan.steps.length>0&&(<>
          <ol className="adv-steps">{plan.steps.map((st,i)=><li key={i}><strong>{st.text}</strong><br/><AdvisorMetrics m={st.after}/></li>)}</ol>
          <p className="adv-sum">EB estimada: {bandOf(recipe)} → <strong>{bandOf(plan.recipe)}</strong> (centro {advSigned(plan.ebDelta)} pts) · costo de insumos {advCOP(plan.costDelta)}/kg seco.</p>
          {proposalButton(plan.recipe,'advisor-apply','Aplicar correcciones','inv-btn inv-btn-pri')}
        </>)}
        <p className="adv-note">{plan.note}</p>
      </div>)}
      {robust&&robust.status==='ok'&&(<div className="dbox" data-testid="advisor-robust-result">
        <div className="dtxt"><strong style={{color:robustColor[robust.verdict]}} data-testid="advisor-robust-verdict">Receta {robust.verdict}</strong>. {robustText[robust.verdict]}</div>
        <p className="adv-sum">EB estimada con datos perturbados: <strong>{robust.eb.p10}–{robust.eb.p90} %</strong> (P10–P90; mediana {robust.eb.p50} %, punto exacto {robust.eb.base} %). {robust.samples} simulaciones, {robust.ms} ms.</p>
        {robust.problems.length>0?<ul className="adv-list" data-testid="advisor-robust-problems">{robust.problems.map(i=><li key={i.code}>{i.severity==='error'?'Crítico':'Aviso'} en {i.pct} % de las simulaciones: {i.label}{robust.baselineIssues.includes(i.code)?' (ya presente en el punto exacto)':''}</li>)}</ul>:<div className="dtxt">Ningún problema aparece en las simulaciones.</div>}
        {robust.mostInfluential&&<p className="adv-sum" data-testid="advisor-robust-top">Insumo que más pesa: <strong>{robust.mostInfluential.name}</strong> (composición {provLabel[robust.mostInfluential.provenance]}); por sí solo mueve la EB {robust.mostInfluential.ebSpread} pts (P10–P90).</p>}
        <p className="adv-note">Supuestos: pesaje ±{Math.round(robust.assumptions.weighRel*100)} % relativo (mín. ±{robust.assumptions.weighMinPp} pp); C y N ±{Math.round(robust.assumptions.tol.medida*100)} % si es medido, ±{Math.round(robust.assumptions.tol.catalogo*100)} % de catálogo sin trazar, ±{Math.round(robust.assumptions.tol.estimada*100)} % si es estimado. Humedad objetivo no simulada (el modelo no la usa en EB). {robust.note}</p>
      </div>)}
      {buys&&(<div className="dbox" data-testid="advisor-buys-result">
        <div className="dtxt"><strong>Compras clave</strong>{buys.status!=='ok'?': ningún insumo fuera de Bodega cambia la receta de forma significativa.':` (frente a lo mejor con Bodega, EB centro ${buys.stockOnly.eb??'—'} %):`}</div>
        {buys.status==='ok'&&<ul className="adv-steps">{buys.options.map(o=><li key={o.id}>
          <strong>Comprar {o.name}</strong> · incluir {o.pct} %{o.kg!=null?` (${o.kg.toLocaleString('es-CO')} kg secos para el lote)`:''} · EB est. {bandOf(o.recipe)} (centro {advSigned(o.ebGain)} pts) · costo de insumos {advCOP(o.costDelta)}/kg seco
          {o.resolves.length>0&&<div className="adv-adj">Resuelve: {o.resolves.join('; ')}</div>}
          {o.pending.length>0&&<div className="adv-adj">Queda: {o.pending.join('; ')}</div>}
          <div className="adv-adj">Receta: {o.steps.map(s=>s.text).join(' ')}</div>
          {proposalButton(o.recipe,'advisor-use-buy','Usar con la compra','tog')}
          {o.pair&&<div className="adv-adj" data-testid="advisor-buy-pair"><strong>Mejor aún, comprar también {o.pair.second.name}</strong> {o.pair.second.pct} %{o.pair.second.kg!=null?` (${o.pair.second.kg.toLocaleString('es-CO')} kg)`:''}: EB est. {bandOf(o.pair.recipe)} (centro {advSigned(o.pair.ebGain)} pts) · costo {advCOP(o.pair.costDelta)}/kg seco · {o.pair.pending.length?`queda: ${o.pair.pending.join('; ')}`:'sin problemas pendientes'}.{' '}{proposalButton(o.pair.recipe,'advisor-use-buy-pair','Usar con las dos compras','tog')}</div>}
        </li>)}</ul>}
        <p className="adv-note">{buys.note}</p>
      </div>)}
      {subs&&(<div className="dbox" data-testid="advisor-subs-result">
        {subs.status!=='ok'?<div className="dtxt">No hay sustituto de {nameOf(removeId)} que deje la receta sin problemas críticos{onlyStock?' con lo que hay en Bodega':''}.</div>:(<>
          <div className="dtxt">Sustitutos de {subs.removed.name} ({Math.round(subs.removed.p)} %){subs.sameRole?'':'; ninguno del mismo rol, se muestran de otro rol'}:</div>
          <ul className="adv-steps">{subs.options.map(o=><li key={o.id}>
            <strong>{o.name}</strong> · EB est. {bandOf(o.recipe)} (centro {advSigned(o.ebDelta)} pts) · costo de insumos {advCOP(o.costDelta)}/kg seco{o.issues.length?` · ${o.issues.length} aviso${o.issues.length===1?'':'s'}`:''}
            {o.adjustments.length>0&&<div className="adv-adj">Ajuste: {o.adjustments.map(a=>a.text).join(' ')}</div>}
            <div><AdvisorMetrics m={o.metrics}/>{' '}{proposalButton(o.recipe,'advisor-use-sub','Usar','tog')}</div>
          </li>)}</ul>
        </>)}
        <p className="adv-note">{subs.note}</p>
      </div>)}
    </div>
  );
};
