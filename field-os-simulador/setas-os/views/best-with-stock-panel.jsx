// Panel «Mejor con Bodega».
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

// ── Mejor con Bodega (diseño 2026-11-05): dos recetas desde Bodega y qué
//    conseguir para mejorar. Orden de producto, no inferencia de campo
//    (ADR-0004); la banda de EB es la de escala B tal como la calcula scoring.
const BEST_CONF_LABEL={low:'baja',medium:'media',high:'alta'};
const bestCOP=n=>`$${Math.round(Math.abs(Number(n)||0)).toLocaleString('es-CO')}`;
const bestKg=n=>`${(Math.round(Number(n)*10)/10).toLocaleString('es-CO')} kg`;
const bestRecipeText=(recipe,nameOf)=>(recipe||[]).filter(r=>Number(r.p)>0).slice().sort((a,b)=>b.p-a.p).map(r=>`${nameOf(r.id)} ${Number(r.p).toLocaleString("es-CO")}%`).join(' · ');
const BestPickCard=({testid,title,pick,other,which,api,nameOf,stockKg,batch,onUse})=>{
  const bags=api.bagsCovered(pick.recipe,batch.ingredients,stockKg,batch);
  const short=api.shortfall(pick.recipe,batch.ingredients,stockKg,batch);
  const reason=other?api.reasonLine(pick,other,which):'';
  return(
    <article className="best-pick" data-testid={testid} data-recipe-ids={pick.recipe.map(r=>r.id).join(',')}>
      <header className="best-pick-head">
        <span className="best-pick-title">{title}</span>
        {pick.requiresAutoclave&&<span className="best-autoclave" data-testid="best-autoclave-badge">requiere autoclave (no habilitado)</span>}
      </header>
      <p className="best-pick-recipe">{bestRecipeText(pick.recipe,nameOf)} · base seca</p>
      <p className="best-pick-metrics">
        <strong>EB est. {Math.round(pick.band.low)}–{Math.round(pick.band.high)} · confianza {BEST_CONF_LABEL[pick.band.confidence]||pick.band.confidence} (escala B)</strong>
        {pick.atModelCap&&<span> · al tope del modelo</span>}
      </p>
      <p className="best-pick-metrics">
        {pick.costPerKgSeta!=null?<span>{bestCOP(pick.costPerKgSeta)}/kg seta · {({physical:'Bodega FIFO',mixed:'Bodega + catálogo',catalog:'catálogo'})[pick.costProvenance]}</span>:<span>sin precio: {pick.unpricedIds.map(nameOf).join(', ')}</span>}
        <span> · alcanza para {bags} bolsa{bags===1?'':'s'}</span>
      </p>
      {pick.batchCost!=null&&<p className="best-pick-metrics">
        Insumos del lote: {bestCOP(pick.batchCost)}
        {pick.costRange&&<span> · Según la banda de EB: {bestCOP(pick.costRange.low)}–{bestCOP(pick.costRange.high)}/kg de seta</span>}
      </p>}
      {short.length>0&&<p className="best-pick-short">Para {batch.numBags} bolsas faltan: {short.map(s=>`${nameOf(s.id)} ${bestKg(s.kg)}`).join(', ')}</p>}
      {reason&&<p className="best-pick-reason">{reason}</p>}
      <button type="button" className="inv-btn inv-btn-pri best-pick-use" data-testid="best-pick-use" onClick={()=>onUse(pick.recipe)}>Usar esta receta</button>
    </article>
  );
};
const BestFrontier=({options,nameOf,api,batch,stockKg,onUse})=>{
  const [index,setIndex]=useState(0);
  const base=options[0], pick=options[index];
  const overlap=pick.band.low<=base.band.high && base.band.low<=pick.band.high;
  return(
    <details className="best-frontier" data-testid="best-frontier">
      <summary>Comparar costo y eficiencia biológica · {options.length} opciones</summary>
      <p>Cada paso muestra la siguiente mejora de EB estimada al aumentar el costo de insumos por kg de seta.</p>
      <label>Opción {index+1} de {options.length}
        <input type="range" min="0" max={options.length-1} value={index} onChange={e=>setIndex(Number(e.target.value))}
          aria-valuetext={`${bestCOP(pick.costPerKgSeta)} por kg de seta, EB estimada ${pick.eb.toFixed(1)}%`}/>
      </label>
      <div className="best-scale"><span>Menor costo</span><span>Mayor EB con precio</span></div>
      <p aria-live="polite">{index===0?'Referencia de menor costo':
        `+${bestCOP(pick.costPerKgSeta-base.costPerKgSeta)}/kg de seta · +${(pick.eb-base.eb).toFixed(1)} puntos de EB frente a la más barata.`}
        {index>0&&overlap&&' Las bandas se superponen. La ventaja es incierta.'}</p>
      <BestPickCard testid="best-option" title={`EB estimada ${pick.eb.toFixed(1)} %`} pick={pick}
        api={api} nameOf={nameOf} stockKg={stockKg} batch={batch} onUse={onUse}/>
    </details>
  );
};
const MejorConBodegaPanel=({histRows,recipe,lockedIds,sKey,spp,ingredients,invLotes,stockMap,numBags,kgBag,hObj,onUse,startOpen=true})=>{
  // Abierto sin receta; con receta cargada arranca plegado para dejar la Mesa a la vista.
  const [open,setOpen]=useState(startOpen);
  const [state,setState]=useState({status:'idle',sKey:null,result:null,error:''});
  const seed=lockedIds.length?recipe:null;
  const reqRef=useRef(0);
  const batchRef=useRef(null);
  const batch={numBags:Number(numBags)||0,kgPerBag:Number(kgBag)||0,moisturePct:Number(hObj)||0,ingredients};
  batchRef.current=batch;
  useEffect(()=>{
    const id=++reqRef.current;
    setState({status:'loading',sKey,result:null,error:''});
    // Diferido: la búsqueda corre en el hilo principal (~0,5 s en laptop) y no
    // debe bloquear el primer render del Formulador.
    const t=setTimeout(()=>{
      try{
        const api=globalThis.SetasFormuladorBest;
        if(!api?.computeBestWithBodega) throw new Error('SetasFormuladorBest no disponible');
        const result=api.computeBestWithBodega({
          search:runHybridRecipeSearch,recipe:seed||[],lockedIds,
          sKey,spp,ingredients,invLotes,stockMap,calcTreatment,batch:batchRef.current,
        });
        if(reqRef.current===id) setState({status:'done',sKey,result,batch:batchRef.current,error:''});
      }catch(e){
        if(reqRef.current===id) setState({status:'error',sKey,result:null,error:e?.message||String(e)});
      }
    },0);
    return()=>clearTimeout(t);
  },[sKey,spp,ingredients,invLotes,stockMap,seed,lockedIds]);
  const api=globalThis.SetasFormuladorBest;
  const byId=new Map((ingredients||[]).map(g=>[g.id,g]));
  const nameOf=id=>byId.get(id)?.name||id;
  const spName=spp?.[sKey]?.name||'esta especie';
  const ready=state.status==='done'&&state.sKey===sKey&&state.result;
  const r=ready?state.result:null;
  const plan=useMemo(()=>{
    if(!r) return null;
    const prev=state.batch;
    if(prev.numBags===batch.numBags&&prev.kgPerBag===batch.kgPerBag&&prev.moisturePct===batch.moisturePct) return r;
    return api.planBatch({...r,ingredients,invLotes,batch});
  },[r,state.batch,api,ingredients,invLotes,batch.numBags,batch.kgPerBag,batch.moisturePct]);
  const s=plan?.stock;
  const improvementsNow=plan?.improvements||[];
  return(
    <details className="best-bodega" data-testid="best-bodega-panel" open={open} onToggle={e=>setOpen(e.currentTarget.open)} aria-busy={!ready&&state.status!=='error'}>
      <summary className="best-bodega-head">
        <h3 id="best-bodega-title">Mejor receta con Bodega</h3>
        <span>{!open&&s?.produccion
          ?`${s.fullCount?"":"Cobertura parcial · "}Más producción: EB est. ${Math.round(s.produccion.band.low)}–${Math.round(s.produccion.band.high)}${s.produccion.costPerKgSeta!=null?` · ${bestCOP(s.produccion.costPerKgSeta)}/kg seta`:''}`
          :`Lote planeado: ${batch.numBags} bolsas × ${batch.kgPerBag} kg`}</span>
      </summary>
      {state.status==='error'&&state.sKey===sKey?<p className="best-bodega-status" role="alert">No se pudo calcular la mejor receta: {state.error}</p>
      :!ready?<p className="best-bodega-status" role="status">Calculando la mejor receta con Bodega…</p>
      :<>
        {lockedIds.length>0&&<p className="best-bodega-status">Se mantienen los porcentajes fijados de {lockedIds.map(nameOf).join(', ')}.</p>}
        {s.produccion&&<p className="best-coverage" role="status">{s.fullCount
          ?`${s.fullCount} de ${s.totalCount} mezclas evaluadas en Bodega cubren las ${batch.numBags} bolsas. Se comparan solo esas mezclas.`
          :`Ninguna mezcla evaluada cubre el lote. Se comparan las de mayor cobertura (${s.maxBags} de ${batch.numBags} bolsas). Los costos incluyen los faltantes estimados.`}</p>}
        {(r.noStock||!s.produccion)
          ?<p className="best-bodega-status">{lockedIds.length?'Sin mezcla en Bodega que conserve los porcentajes fijados.':`Bodega no tiene insumos compatibles con ${spName}.`}</p>
          :<div className="best-picks">
            {s.same
              ?<BestPickCard testid="best-pick-produccion" title="Más producción y más barata (con Bodega)" pick={s.produccion} other={s.barata} which="produccion" api={api} nameOf={nameOf} stockKg={r.stockKg} batch={batch} onUse={onUse}/>
              :<>
                <BestPickCard testid="best-pick-produccion" title="Más producción (con Bodega)" pick={s.produccion} other={s.barata} which="produccion" api={api} nameOf={nameOf} stockKg={r.stockKg} batch={batch} onUse={onUse}/>
                {s.barata
                  ?<BestPickCard testid="best-pick-barata" title="Más barata por kg de seta (con Bodega)" pick={s.barata} other={s.produccion} which="barata" api={api} nameOf={nameOf} stockKg={r.stockKg} batch={batch} onUse={onUse}/>
                  :<article className="best-pick" data-testid="best-pick-barata"><span className="best-pick-title">Más barata por kg de seta (con Bodega)</span><p className="best-pick-metrics">Ninguna receta segura tiene todos sus insumos con precio{s.unpricedIds?.length?`. Sin precio: ${s.unpricedIds.map(nameOf).join(', ')}`:''}.</p></article>}
              </>}
          </div>}
        {s.frontier.length>1&&<BestFrontier key={JSON.stringify([sKey,batch.numBags,batch.kgPerBag,batch.moisturePct])}
          options={s.frontier} nameOf={nameOf} api={api} batch={batch} stockKg={r.stockKg} onUse={onUse}/>}
        {s.produccion&&<ProposalAnalysis key={JSON.stringify(["analysis",sKey,batch.numBags,batch.kgPerBag,batch.moisturePct])}
          stock={s} sKey={sKey} spp={spp} ingredients={ingredients} invLotes={invLotes} histRows={histRows} batch={batch}/>}
        {improvementsNow.length>0&&(
          <div className="best-improvements" data-testid="best-improvements">
            <h4>Para mejorar, conseguir…</h4>
            {!r.noStock&&<p className="best-improvements-note">Solo sugerencias que piden hasta {api.MAX_NEW_INGREDIENTS} insumos que Bodega no tiene.</p>}
            <ul>
              {improvementsNow.map(it=>{
                const toBuy=it.toBuy;
                const gain=it.kind==='eb'
                  ?(it.deltaEb!=null?`EB +${Math.round(it.deltaEb)} pts`:`EB est. ${Math.round(it.annotated.band.low)}–${Math.round(it.annotated.band.high)}`)
                  :`${bestCOP(it.deltaCostPerKgSeta)} menos por kg de seta`;
                return(
                  <li key={it.annotated.key} className="best-improvement" data-testid="best-improvement" data-recipe-ids={it.annotated.recipe.map(x=>x.id).join(',')}>
                    <span className="best-improvement-buy">+ {toBuy.map(t=>`${nameOf(t.id)} ${bestKg(t.kg)}`).join(', ')}</span>
                    <span className="best-improvement-gain">→ {gain}{it.annotated.costPerKgSeta!=null?` · ${bestCOP(it.annotated.costPerKgSeta)}/kg seta`:''}</span>
                    {it.annotated.requiresAutoclave&&<span className="best-autoclave" data-testid="best-autoclave-badge">requiere autoclave (no habilitado)</span>}
                    <button type="button" className="inv-btn inv-btn-sec best-pick-use" onClick={()=>onUse(it.annotated.recipe)}>Usar esta receta</button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </>}
    </details>
  );
};
