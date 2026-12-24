// ── Revisar cambios: propuesta de Auto-mejorar antes de aplicarla ──
// Solo declaraciones (reglas en jsx-sources.cjs). Los números de cada columna
// los calcula el Formulador con los mismos evaluadores que verá el operador
// tras aplicar; aquí solo se redactan y se pintan.
const PERITO_REVIEW_STALE='La receta o los datos cambiaron. Volver a comparar.';
const PERITO_ESTIMATED_REASON='Composición estimada: conservar receta de referencia';

// Todas las filas de ambas recetas; null = el ingrediente no está en ese lado.
const peritoReviewRows=(current,next,ingredients)=>{
  const changes=new Map(SetasPeritoDraft.diffRecipeRows(current,next).map(row=>[row.id,row]));
  return [...new Set([...current,...next].map(r=>r.id))].map(id=>{
    const same=current.filter(r=>r.id===id).reduce((sum,r)=>sum+(Number(r.p)||0),0);
    return {kind:'same',before:same,after:same,...changes.get(id),id,name:ingredients.find(g=>g.id===id)?.name||id};
  });
};

// COP/kg seco (an.cost) con la fuente de sus precios. Sin precio en algún
// ingrediente no hay cifra: un 0 implícito la subestimaría.
const peritoReviewCost=(recipe,an,ingredients,sourceOf)=>{
  const used=recipe.filter(r=>Number(r.p)>0);
  const priced=used.every(r=>{
    const g=ingredients.find(i=>i.id===r.id);
    // Un 0 de Bodega o escrito a mano es un precio sin cargar. El 0 del catálogo
    // es un dato declarado (SMS generado en la finca) y se conserva.
    return Number.isFinite(g?.cost)&&(sourceOf(r.id)==='Catálogo'||g.cost>0);
  });
  if(!used.length||!priced||!Number.isFinite(an?.cost)) return {value:null,source:null};
  const sources=new Set(used.map(r=>sourceOf(r.id)));
  return {value:Math.round(an.cost),source:sources.size===1?[...sources][0]:'Mixto'};
};

// Cobertura de Bodega sin `preparation`: las dos recetas usan la misma fórmula.
const peritoReviewStock=input=>{
  const assessment=globalThis.SetasPeritoReadiness?.assessReadiness(input,null,null);
  const check=assessment?.checks.find(c=>c.id==='stock');
  if(!check||check.status==='unknown') return 'Sin verificar';
  if(check.status==='ready') return 'Cubre el lote';
  const short=assessment.stock.limiting;
  return `${short.length} con faltante: ${short.map(r=>`${r.name} (${r.missingWetKg.toFixed(2)} kg)`).join(', ')}`;
};

const peritoReviewMoney=value=>`$${Math.round(value).toLocaleString('es-CO')}`;
const peritoReviewCostText=cost=>cost.value==null?'Sin datos':`${peritoReviewMoney(cost.value)}/kg seco · ${cost.source}`;
// Solo se restan cifras de una única fuente, y la misma en ambos lados.
const peritoReviewCostDiff=(current,next)=>{
  if(current.value==null||next.value==null||current.source!==next.source||current.source==='Mixto') return null;
  const diff=next.value-current.value;
  return `Diferencia: ${diff>0?'+':diff<0?'−':''}${peritoReviewMoney(Math.abs(diff))}/kg seco`;
};
const PeritoReviewEb=({eb})=>eb?<>
  <div>{eb.central}% · rango {eb.low}–{eb.high}%</div>
  <div style={{color:'var(--ink-600)'}}>Confianza {eb.confidence==='medium'?'media':'baja'} · {eb.history?`${eb.history.n} lote${eb.history.n===1?'':'s'} · peso histórico ${Math.round(eb.history.weight*100)}%`:'modelo heurístico'}</div>
</>:'Sin datos';
const peritoReviewPct=value=>value==null?'—':`${Number(value.toFixed(2))}%`;
const PERITO_REVIEW_KIND={added:' (añadido)',removed:' (retirado)',changed:'',same:' (sin cambio)'};

// Misma lista de cambios en la revisión, el asesor, Morphing y el aviso de reemplazo.
const peritoDiffRows=(current,next,ingredients)=>SetasPeritoDraft.diffRecipeRows(current,next)
  .map(row=>({...row,name:ingredients.find(g=>g.id===row.id)?.name||row.id}));
const PeritoChangeList=({rows})=>(
  <ul style={{margin:0,paddingLeft:18}}>{rows.map(row=><li key={row.id} data-ingredient-id={row.id} data-before={row.before??''} data-after={row.after??''} style={{overflowWrap:'anywhere'}}>{row.name}: {peritoReviewPct(row.before)} → {peritoReviewPct(row.after)}{PERITO_REVIEW_KIND[row.kind]}</li>)}</ul>
);

// Contenido del diálogo que precede a todo reemplazo del borrador.
const PeritoReplaceWarning=({rows,intro,speciesChange})=>(
  <>
    {intro&&<p style={{margin:'0 0 8px'}}>{intro}</p>}
    {speciesChange&&<p style={{margin:'0 0 8px'}}>Cambia la especie: {speciesChange}.</p>}
    {rows.length
      ?<><p style={{margin:'0 0 4px'}}>Porcentaje en base seca · actual → nuevo.</p><PeritoChangeList rows={rows}/></>
      :<p style={{margin:0}}>Los porcentajes no cambian.</p>}
    <p style={{margin:'8px 0 0'}}><strong>No se podrá deshacer: el historial de este borrador termina.</strong></p>
  </>
);

const peritoUnbalancedAdvice=hasLockedRows=>`No se puede aplicar: ${hasLockedRows?'liberar una fila fijada':'balancear primero el borrador'} y volver a comparar.`;

const PeritoReviewTable=({label,rows})=>(
  <table aria-label={label} style={{width:'100%',tableLayout:'fixed',borderCollapse:'collapse',fontSize:'var(--text-sm)',margin:'8px 0'}}>
    <colgroup><col style={{width:'28%'}}/><col/><col/></colgroup>
    <thead><tr>{['Indicador','Actual','Propuesta'].map(h=><th key={h} scope="col" style={{textAlign:'left',padding:'4px 6px 4px 0',borderBottom:'1px solid var(--border-soft)',color:'var(--ink-600)'}}>{h}</th>)}</tr></thead>
    <tbody>{rows.map(row=><tr key={row.key} data-testid={`review-row-${row.key}`}>
      <th scope="row" style={{textAlign:'left',verticalAlign:'top',padding:'4px 6px 4px 0',borderBottom:'1px solid var(--border-soft)',overflowWrap:'break-word'}}>{row.label}</th>
      {[row.current,row.next].map((value,i)=><td key={i} style={{verticalAlign:'top',padding:'4px 6px 4px 0',borderBottom:'1px solid var(--border-soft)',fontVariantNumeric:'tabular-nums',overflowWrap:'break-word',hyphens:'auto'}}>{value}</td>)}
    </tr>)}</tbody>
  </table>
);

// summary-tap oculta el marcador nativo: sin la flecha no parece desplegable.
const PeritoReviewMore=({title,children})=>(
  <details style={{fontSize:'var(--text-sm)'}}>
    <summary className="summary-tap" style={{cursor:'pointer',fontWeight:700}}>{title}<span aria-hidden="true" style={{marginLeft:6}}>▾</span></summary>
    {children}
  </details>
);

const PeritoReview=({review,stale,recompareBlocked,hasLockedRows,onApply,onCancel,onRecompare})=>{
  if(!review) return null;
  const {current,next,rows}=review;
  const costDiff=peritoReviewCostDiff(current.cost,next.cost);
  const onKeyDown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();onCancel();}};
  const tap={minHeight:44};
  // Misma regla que el asesor: lo que no suma 100 % no se aplica.
  const balanced=SetasMassBalanceApi.isMassBalancedTotal(review.total);
  return(
    <section data-testid="perito-review" aria-labelledby="perito-review-title" onKeyDown={onKeyDown} style={{marginBottom:12,padding:12,border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)',background:'var(--paper-100)',minWidth:0}}>
      <h3 id="perito-review-title" tabIndex={-1} style={{margin:'0 0 8px',fontSize:'var(--text-base)'}}>Revisar cambios</h3>
      {stale?<p role="alert" className="os-provenance-notice os-provenance-notice--estimated">{PERITO_REVIEW_STALE}</p>:<>
        <div data-testid="review-criticals" style={{fontSize:'var(--text-sm)'}}>
          {next.criticals.length
            ?<><strong>Alertas críticas que quedan ({next.criticals.length})</strong><ul style={{margin:'4px 0',paddingLeft:18}}>{next.criticals.map((label,i)=><li key={i}>{label}</li>)}</ul></>
            :<strong>La propuesta no deja alertas críticas.</strong>}
        </div>
        <PeritoReviewTable label="Actual y propuesta" rows={[
          {key:'criticals',label:'Alertas críticas',current:current.criticals.length,next:next.criticals.length},
          {key:'stock',label:'Cobertura de Bodega',current:current.stock,next:next.stock},
          {key:'cost',label:'Costo estimado',current:peritoReviewCostText(current.cost),next:<>{peritoReviewCostText(next.cost)}{costDiff&&<div>{costDiff}</div>}</>},
        ]}/>
        <PeritoReviewMore title="Ver cambios por ingrediente">
          <p style={{margin:'4px 0',color:'var(--ink-600)'}}>Porcentaje en base seca · actual → propuesto. Incluye la redistribución.</p>
          <PeritoChangeList rows={rows}/>
        </PeritoReviewMore>
        <PeritoReviewMore title="Comparación ampliada">
          <PeritoReviewTable label="Índice y EB estimada" rows={[
            {key:'score',label:'Índice',current:`${current.score}/100`,next:`${next.score}/100`},
            {key:'eb',label:'EB estimada',current:<PeritoReviewEb eb={current.eb}/>,next:<PeritoReviewEb eb={next.eb}/>},
          ]}/>
          <p style={{margin:'4px 0',color:'var(--ink-600)'}}>Comparación del modelo; no garantiza rendimiento en producción.</p>
        </PeritoReviewMore>
        {!balanced&&<p data-testid="review-unbalanced" className="os-provenance-notice os-provenance-notice--estimated">{SetasMassBalanceApi.describeBalance(review.total)} {peritoUnbalancedAdvice(hasLockedRows)}</p>}
        <p style={{margin:'8px 0',fontSize:'var(--text-sm)'}}>Aplicar modifica solo el borrador. No autoriza producción.</p>
      </>}
      {stale&&recompareBlocked&&<p style={{margin:'8px 0',fontSize:'var(--text-sm)'}}>{recompareBlocked}</p>}
      <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:8}}>
        {stale
          ?<button type="button" className="inv-btn inv-btn-pri" style={tap} disabled={!!recompareBlocked} onClick={onRecompare}>Volver a comparar</button>
          :<button type="button" className="inv-btn inv-btn-pri" style={tap} disabled={!balanced} onClick={onApply}>Aplicar al borrador</button>}
        <button type="button" className="inv-btn inv-btn-sec" style={tap} onClick={onCancel}>Cancelar</button>
      </div>
    </section>
  );
};
