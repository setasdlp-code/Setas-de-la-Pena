// La ficha histórica solo lee lo que se guardó al planificar.
const catalogReviewFields={cost:'Costo de catálogo',cn:'Relación C:N',n:'Nitrógeno',c:'Carbono'};
const catalogReviewReasons={
  'no-claim':'Sin referencia estructurada', 'invalid-record':'Ficha incompleta',
  'missing-value':'Sin valor', 'missing-source':'Referencia incompleta',
  conflict:'Referencias en conflicto', 'invalid-date':'Fecha inconsistente', undated:'Sin fecha de verificación',
};
const catalogReviewMethods={measured:'medido',reported:'reportado',derived:'calculado',estimated:'estimado',literature:'literatura',legacy:'histórico'};
const CatalogReviewPanel=({recipe,now,snapshot,prices,priceSource,loaded})=>{
  const review=recipe?window.SetasIngredientProvenance.captureCatalog(recipe,INGS,now):snapshot;
  if(review?.version!==1||!Array.isArray(review.items)||!review.items.length) return null;
  if(review.items.some(item=>typeof item?.name!=='string'||!Object.keys(catalogReviewFields).every(k=>{
    const f=item.fields?.[k];
    return f&&['fresh','stale','unknown'].includes(f.status)&&(f.value==null||Number.isFinite(f.value))&&
      (f.labels==null||(Array.isArray(f.labels)&&f.labels.every(label=>typeof label==='string')))&&
      (f.verifiedAt==null||typeof f.verifiedAt==='string');
  }))) return <p role="status">No se pudo leer el registro de fuentes de esta receta.</p>;
  const pending=review.items.reduce((n,item)=>n+Object.keys(catalogReviewFields).filter(k=>item.fields[k].status!=='fresh').length,0);
  return <details className="panel" data-testid="catalog-review" style={{minWidth:0,overflowWrap:'anywhere',marginBottom:10}}>
    <summary style={{cursor:'pointer',paddingBlock:12}}>
      <strong>Fuentes de la receta</strong> · {pending===1?'1 dato por revisar':pending+' datos por revisar'}
    </summary>
    <p>{recipe?'Consulta del catálogo':'Registro al planificar'} · {review.asOf}. El plazo de revisión es de {review.months} meses.
      {' '}La fecha indica cuándo se verificó el dato. Una estimación sigue siendo una estimación.</p>
    <p>El costo de catálogo es una referencia independiente de los precios y las reservas de Bodega.</p>
    {prices&&<p>El Perito calcula C:N y nutrientes a partir del catálogo. La eficiencia biológica es una estimación.
      {' '}Modelo {SetasSubstrateAnalysisApi.EB_MODEL_VERSION||'sin versión'} · Compilación {typeof __SETAS_BUILD__==='undefined'?'local':__SETAS_BUILD__}.</p>}
    {review.items.map(item=><details key={item.id} style={{borderTop:'1px solid var(--paper-200)'}}>
      <summary style={{cursor:'pointer',paddingBlock:12}}>{item.name}</summary>
      {prices&&<RecipePriceSource ingredient={prices.find(g=>g.id===item.id)} source={priceSource(item.id)} loaded={loaded}/>}
      <dl>{Object.keys(catalogReviewFields).map(key=>{
        const f=item.fields[key];
        const unit=key==='cost'?' COP/kg':key==='cn'?'':' %';
        return <React.Fragment key={key}>
          <dt><strong>{catalogReviewFields[key]}</strong> · {f.value==null?'—':f.value.toLocaleString('es-CO',{maximumFractionDigits:8})+unit}</dt>
          <dd style={{margin:'4px 0 12px'}}>
            {catalogReviewReasons[f.reason]||(f.status==='fresh'?'Verificación vigente':'Revisión vencida')}
            {f.verifiedAt&&' · '+f.verifiedAt}{catalogReviewMethods[f.method]&&' · '+catalogReviewMethods[f.method]}
            {f.labels?.map((label,i)=><div key={i}>{label}</div>)}
          </dd>
        </React.Fragment>;
      })}</dl>
    </details>)}
  </details>;
};

// El análisis activo usa effectiveINGS. La ficha capturada conserva únicamente el catálogo.
const RecipePriceSource=({ingredient,source,loaded})=>{
  const amount=ingredient?.cost;
  const origin=source==='Editado'?'Registro manual del operador':source==='Bodega'?'Bodega · promedio ponderado':'Catálogo';
  const missing=!Number.isFinite(amount)||(source==='Bodega'&&amount===0);
  return <p data-testid="recipe-price-source">
    {ingredient?.compositionStatus==='estimated'&&<strong>Composición estimada. </strong>}
    Precio del análisis · {origin} · {missing?'Sin precio registrado. El costo puede estar subestimado.':amount.toLocaleString('es-CO')+' COP/kg'}
    {!loaded&&' · Inventario pendiente de carga'}
  </p>;
};

const CatalogQualityPanel=({now,lots,harvests})=>{
  const [open,setOpen]=useState(false);
  return <details className="panel" data-testid="catalog-quality" style={{minWidth:0,overflowWrap:'anywhere',marginBottom:10}}
    onToggle={e=>{if(e.target===e.currentTarget)setOpen(e.currentTarget.open);}}>
    <summary style={{cursor:'pointer',paddingBlock:12}}><strong>Calidad documental</strong> · Catálogo y Bitácora</summary>
    {open&&<CatalogQualityBody now={now} lots={lots} harvests={harvests}/>}
  </details>;
};

const CatalogQualityBody=({now,lots,harvests})=>{
  const [filter,setFilter]=useState('undated');
  const audit=useMemo(()=>window.SetasIngredientProvenance?.auditQuality?.(INGS,new Date(now)),[now]);
  if(!audit)return <p role="status">Auditoría del catálogo no disponible.</p>;
  const {counts,items,issues,reviews}=audit;
  const total=items.length*Object.keys(catalogReviewFields).length;
  const names=new Map(items.map(item=>[item.id,item.name]));
  const groups={fresh:'Vigentes',undated:'Sin fecha',stale:'Vencidos',unreferenced:'Sin referencia estructurada',invalid:'Otros pendientes'};
  const group=f=>f.status!=='unknown'?f.status:f.reason==='no-claim'?'unreferenced':f.reason==='undated'?'undated':'invalid';
  const rows=items.flatMap(item=>Object.entries(item.fields).filter(([,f])=>group(f)===filter)
    .map(([key,f])=>({name:item.name,key,f})));
  return <div>
    <p><strong>{counts.fresh} de {total} campos vigentes</strong> · {items.length} insumos · {total-counts.fresh} pendientes al {new Date(now).toISOString().slice(0,10)}.
      {' '}Una referencia vigente no acredita una medición local ni la precisión del modelo.</p>
    <label>Consultar campos por estado
      <select aria-label="Estado documental" value={filter} onChange={e=>setFilter(e.target.value)} style={{display:'block',maxWidth:'100%',minHeight:44,marginBlock:8}}>
        {Object.entries(groups).map(([k,label])=><option key={k} value={k}>{label} ({counts[k]})</option>)}
      </select>
    </label>
    <div role="status">{rows.length} campos · {groups[filter]}</div>
    {rows.length>0&&<ul tabIndex={0} aria-label="Campos del catálogo" style={{maxHeight:'35vh',overflowY:'auto',paddingInlineStart:20}}>
      {rows.map(({name,key,f},i)=><li key={i} style={{marginBottom:8}}>
        <strong>{name}</strong> · {catalogReviewFields[key]} · {catalogReviewReasons[f.reason]||f.verifiedAt}
        {f.method&&' · '+(catalogReviewMethods[f.method]||f.method)}
        {f.labels?.map((label,j)=><div key={j}>{label}</div>)}
      </li>)}
    </ul>}
    <details>
      <summary style={{cursor:'pointer',paddingBlock:12}}>Contradicciones ({issues.filter(i=>i.code==='conflict').length}) y otras alertas ({issues.filter(i=>i.code!=='conflict').length})</summary>
      <p>Se revisan las afirmaciones estructuradas. Las notas libres requieren revisión humana.</p>
      {issues.length?<ul>{issues.map((issue,i)=><li key={i}>{names.get(issue.id)||issue.id} · {catalogReviewFields[issue.field]||issue.field} · {issue.message}</li>)}</ul>
        :<p>Sin alertas en las referencias estructuradas.</p>}
    </details>
    <details>
      <summary style={{cursor:'pointer',paddingBlock:12}}>Historial de revisiones ({reviews.length})</summary>
      <p>Última verificación conservada por campo. Las fichas de lote muestran el registro al planificar.</p>
      <ul>{reviews.map((r,i)=>
        <li key={i}>{r.verifiedAt} · {names.get(r.id)||r.id} · {catalogReviewFields[r.field]} · {r.verifiedBy||'Sin responsable registrado'}</li>)}</ul>
    </details>
    <AnalysisReadiness lots={lots} harvests={harvests}/>
  </div>;
};

const AnalysisReadiness=({lots,harvests})=>{
  const counts=useMemo(()=>{
    const api=window.SetasEbForecast;
    if(!lots||!api?.measurementStatus)return null;
    const byLot=new Map();
    for(const row of harvests){
      if(!byLot.has(row.loteId))byLot.set(row.loteId,[]);
      byLot.get(row.loteId).push(row);
    }
    const totals={A:0,B:0,C:0,D:0,E:0};
    for(const lot of lots)totals[api.measurementStatus(lot,byLot.get(lot.id)||[]).category]++;
    return totals;
  },[lots,harvests]);
  return <section aria-label="Preparación para análisis">
    <strong>Preparación para análisis · Bitácora</strong>
    {!counts?<p>Recuento no disponible.</p>:!lots.length?<p>Sin lotes para comparar.</p>:<>
      <p>Sin pronóstico válido ({counts.A}) · Abiertos o descartados ({counts.B}) · Cerrados sin resultado evaluable ({counts.C})</p>
      <p>Comparaciones retrospectivas ({counts.D}) · Prospectivas verificadas ({counts.E})</p>
      <p>Consulta Medición del Perito en cada lote. Este recuento local requiere verificación externa de la cronología para el análisis prospectivo.</p>
    </>}
  </section>;
};
