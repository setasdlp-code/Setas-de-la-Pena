// Escenarios locales. La vista no escribe en el borrador ni en Bodega.
const proposalMoney=value=>Number.isFinite(value)?(value<0?'−':'')+bestCOP(value):'Sin calcular';
const proposalFields=[
  ['sale','Venta por kg de seta'],['energy','Energía del lote'],
  ['labor','Trabajo del lote'],['other','Otros costos del lote'],
];

const ProposalAnalysis=({stock,sKey,spp,ingredients,invLotes,histRows,batch})=>{
  const [open,setOpen]=useState(false);
  const [selected,setSelected]=useState('');
  const [values,setValues]=useState({sale:'',energy:'',labor:'',other:''});
  const options=useMemo(()=>{
    const list=[];
    for(const p of [stock.produccion,stock.barata,...stock.frontier]){
      if(p&&!list.some(a=>a.key===p.key)) list.push(p);
    }
    return list;
  },[stock]);
  const pick=options.find(a=>a.key===selected)||options[0];
  const {recipe}=pick;
  const report=useMemo(()=>open?globalThis.SetasFormulationSensitivity.evaluateSensitivity({
    recipe,sKey,spp,ingredients,
  }):null,[open,recipe,sKey,spp,ingredients]);
  const history=useMemo(()=>open?globalThis.SetasFormulationHistory.evidence({
    sKey,recipe,rows:histRows,
  }):null,[open,sKey,recipe,histRows]);
  const passport=useMemo(()=>open?globalThis.SetasPassport.buildPassport({
    recipe,ingredients:INGS,invLotes,
  }):[],[open,recipe,invLotes]);
  const margin=globalThis.SetasFormulationMargin.evaluateMargin({
    batchCost:pick.batchCost,dryKg:batch.numBags*batch.kgPerBag*(1-batch.moisturePct/100),
    eb:pick.eb,band:pick.band,salePrice:values.sale,
    extraCosts:{energy:values.energy,labor:values.labor,other:values.other},
  });
  const priorities=globalThis.SetasFormulationPriorities.priorities({passport,report,margin});
  const nameOf=id=>ingredients.find(g=>g.id===id)?.name||id;
  return(
    <details className="best-frontier proposal-analysis" data-testid="proposal-analysis" onToggle={e=>{
      if(e.target===e.currentTarget) setOpen(e.currentTarget.open);
    }}>
      <summary>Evaluar el lote · Sensibilidad, margen y datos de origen</summary>
      {open&&<>
        <label>Propuesta de Bodega
          <select value={pick.key} onChange={e=>setSelected(e.target.value)}>
            {options.map((p,i)=><option key={p.key} value={p.key}>
              {i+1} · EB {p.eb.toLocaleString('es-CO',{maximumFractionDigits:1})}% · {p.costPerKgSeta==null?'Sin precio':bestCOP(p.costPerKgSeta)+'/kg de seta'}
            </option>)}
          </select>
        </label>
        <p data-testid="proposal-recipe"><strong>{bestRecipeText(recipe,nameOf)}</strong> · base seca</p>
        {pick.requiresAutoclave&&<p className="best-autoclave">Requiere autoclave sin habilitar</p>}
        <div className="proposal-grid">
          <section>
            <h4>Sensibilidad simulada</h4>
            {report?<>
              <strong>Mezcla {report.verdict} · {report.samples} simulaciones</strong>
              <p>EB simulada P10–P90 de {report.eb.p10.toLocaleString("es-CO")}% a {report.eb.p90.toLocaleString("es-CO")}%. El {Math.round(report.pError*100)}% de las simulaciones presentó alertas críticas.</p>
              <p>Se variaron pesaje y composición con tolerancias supuestas. La humedad quedó fuera. Estos percentiles son distintos de la banda B y requieren validación en campo.</p>
              {priorities.composition.length>0&&<>
                <h4>Qué revisar primero</h4>
                <p>Variación de EB en puntos al cambiar cada insumo por separado.</p>
                <ol>{priorities.composition.map((item,i)=><li key={i}>{item.name} · {item.spread.toLocaleString('es-CO')} pts</li>)}</ol>
              </>}
            </>:<p>Sin datos suficientes para evaluar sensibilidad.</p>}
            <h4>Antecedentes de Bitácora</h4>
            <p>{history.status==='matched'
              ?`${history.matches} ${history.matches===1?"lote":"lotes"} con receta similar · EB media ponderada ${history.mean.toLocaleString('es-CO',{maximumFractionDigits:1})}% · similitud ${Math.round(history.similarity*100)}%. Solo se comparan proporciones.`
              :({different:'Sin recetas similares entre los lotes elegibles.',empty:'Sin registros de esta especie.',excluded:'Sin cosechas finales elegibles.'})[history.status]}</p>
            {history.status!=='empty'&&<p>{history.summary}</p>}
          </section>
          <section>
            <h4>Margen estimado · COP</h4>
            <p>Insumos para {batch.numBags} bolsas · {proposalMoney(pick.batchCost)}. Se supone que se vende toda la cosecha fresca.</p>
            {pick.bags<batch.numBags&&<p>El lote requiere compras adicionales.</p>}
            {priorities.priceGaps.length>0&&<p>Revisar precios de Bodega en {priorities.priceGaps.join(', ')}.</p>}
            <div className="proposal-costs">
              {proposalFields.map(([key,label])=><label key={key}>{label}
                <input type="number" min="0" inputMode="numeric" value={values[key]} placeholder="Sin dato"
                  onChange={e=>setValues({...values,[key]:e.target.value})}/>
              </label>)}
            </div>
            <p>Escribe 0 si un costo no aplica. Los importes se conservan al comparar propuestas del mismo lote.</p>
            <dl aria-live="polite">
              <dt>Costo del lote</dt><dd>{proposalMoney(margin.totalCost)}</dd>
              <dt>Equilibrio por kg de seta</dt><dd>{proposalMoney(margin.breakEven)}</dd>
              <dt>Margen del lote</dt><dd data-testid="proposal-margin">{proposalMoney(margin.margin)}</dd>
            </dl>
            {margin.lowMargin!=null&&margin.highMargin!=null&&<p>Margen según banda B de {proposalMoney(margin.lowMargin)} a {proposalMoney(margin.highMargin)}. {priorities.crossesZero&&<strong>El lote puede pasar de pérdida a ganancia dentro de la banda.</strong>}</p>}
          </section>
        </div>
        <h4>Pasaportes de insumos</h4>
        <p>El precio promedio de Bodega sirve de referencia. El costo de la propuesta se calcula por orden de ingreso de los lotes.</p>
        {passport.map(g=><details key={g.id} className="proposal-passport">
          <summary>{g.name} · {g.p.toLocaleString('es-CO')}% · {g.lotCount} {g.lotCount===1?'lote disponible':'lotes disponibles'}</summary>
          <dl>{g.fields.map(f=><React.Fragment key={f.label}>
            <dt>{f.label}</dt><dd>{f.value}<small>{f.source}</small></dd>
          </React.Fragment>)}</dl>
        </details>)}
      </>}
    </details>
  );
};
