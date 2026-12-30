// La ficha histórica solo lee lo que se guardó al planificar.
const catalogReviewFields={cost:'Costo de catálogo',cn:'Relación C:N',n:'Nitrógeno',c:'Carbono'};
const catalogReviewReasons={
  'no-claim':'Sin referencia estructurada', 'invalid-record':'Ficha incompleta',
  'missing-value':'Sin valor', 'missing-source':'Referencia incompleta',
  conflict:'Referencias en conflicto', 'invalid-date':'Fecha inconsistente', undated:'Sin fecha de verificación',
};
const catalogReviewMethods={measured:'medido',reported:'reportado',derived:'calculado',estimated:'estimado',literature:'literatura',legacy:'histórico'};
const CatalogReviewPanel=({recipe,now,snapshot})=>{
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
    {review.items.map(item=><details key={item.id} style={{borderTop:'1px solid var(--paper-200)'}}>
      <summary style={{cursor:'pointer',paddingBlock:12}}>{item.name}</summary>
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
