// Hoja de producción imprimible del lote.
// El estado vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const ProductionSheet=({sKey,prodBags,prodKg,prodH,prodDate,prodMoist,prodLoteNum,checkedSteps,setCheckedSteps,prodBagType,effectiveINGS,an,tr,preparation,preparedBatch,prodRows,ebForecast,opt})=>{
  const ptr=tr;
  const pb=preparedBatch;
  const psch=calcSchedule(sKey,prodDate,an?.eb);
  const spn=preparation.spawn.pct;
  if(!pb)return null;
  const resG=preparation.weighing.resolutionG;
  const rows=prodRows;
  const dryR=preparation.totals.dryKg;
  const kgComR=preparation.totals.asReceivedKg;
  const recipeR=rows.filter(x=>x.g).map(x=>({id:x.g.id,p:dryR>0?(x.masaSecaR/dryR*100):0}));
  const anR=analyze(recipeR,sKey,effectiveINGS)||an;
  const aguaInhR=preparation.totals.intrinsicWaterKg;
  const aguaTotR=aguaInhR+preparation.totals.waterToAddKg;
  const aguaR=preparation.totals.waterToAddKg;
  const cnDrift=Math.abs(anR.cn-an.cn);
  const trSteps={
    autoclave:`Esterilizar en autoclave a ${ptr?.temp||'121°C/18.5–19 PSI'} durante ${ptr?.time||'90–120 min'}. Purgar aire al inicio. A 2.600 msnm, 15 PSI no alcanza 121°C real — usar 18.5–19 PSI manométricos o sensor de núcleo.`,
    thermal:`Pasteurizar sosteniendo el núcleo del sustrato a 65–75°C por ${ptr?.time||'6–8 h'} (factor +25% por altitud, agua ~91°C a 2.580 msnm). Medir el centro de la masa con termómetro de pincho, no solo el agua.`,
    cwlp:`Inmersión en cal hidratada (150–200 g/100 L, pH≥12) por ${ptr?.time||'18–24 h'}. No requiere calor.`,
  };
  const steps=[
    `Pesar los ingredientes según la tabla (báscula ${resG} g · total seco ${dryR.toFixed(2)} kg). Verificar cada peso.`,
    `Mezclar en seco hasta color y textura homogéneos.`,
    `Hidratar: añadir ${aguaR.toFixed(2)} L de agua limpia. Humedad objetivo ${prodH}%. Prueba de puño: al apretar caen 1–2 gotas.`,
    trSteps[ptr?.col]||'Aplicar tratamiento térmico/químico recomendado.',
    `Escurrir y enfriar a <25°C (mín. 4–6 h) en superficie limpia tapada.`,
    `Inocular spawn ${spn}% (${pb.spawn.toFixed(2)} kg) con manos/superficies desinfectadas (alcohol 70%). ${ptr?.col==='autoclave'?'Usar flujo laminar o caja SAB.':''}`,
    `Embolsar ${prodBags} bolsas × ${prodKg} kg. Cerrar con filtro. Rotular lote y fecha (${prodDate}).`,
    `Incubar en oscuridad${an.sp?.temp_fruit?` · fructificación ${an.sp.temp_fruit}`:''}. Seguir cronograma de abajo.`,
  ];
  const fechas=psch?psch.evts.filter(e=>['in','c1','pr','f1'].includes(e.key)).map(e=>[e.title,`${e.ds} · día ${e.day}`]):[];
  // Progreso del checklist en pantalla — la hoja sigue siendo un documento imprimible
  // de una sola página (uso en campo/papel), así que esto se agrega como ayuda de
  // navegación no impresa en vez de partirla en pasos/wizard.
  const totalChecks=rows.length+steps.length;
  const doneChecks=rows.reduce((s,_,i)=>s+(checkedSteps['ing_'+i]?1:0),0)+steps.reduce((s,_,i)=>s+(checkedSteps['step_'+i]?1:0),0);
  const psSections=[
    {id:'ps-sec-1',l:'1 · Pesado'},
    ...(ptr?[{id:'ps-sec-2',l:'2 · Tratamiento'}]:[]),
    {id:'ps-sec-3',l:'3 · Procedimiento'},
    ...(fechas.length>0?[{id:'ps-sec-4',l:'4 · Fechas'}]:[]),
  ];
  return(
  <div>
    <div className="no-print" style={{display:'flex',alignItems:'center',gap:14,flexWrap:'wrap',padding:'8px 12px',background:'var(--paper-100)',border:'1px solid var(--border-soft)',borderBottom:'none',position:'sticky',top:0,zIndex:'var(--z-sticky-sub)'}}>
      <div style={{display:'flex',gap:6,flexWrap:'wrap',flex:1}}>
        {psSections.map(s=>(
          <button key={s.id} onClick={()=>{const target=document.getElementById(s.id);if(target?.tagName==='DETAILS')target.open=true;target?.scrollIntoView({behavior:'smooth',block:'start'});}} style={{fontFamily:'var(--font-body)',fontSize:11,fontWeight:700,letterSpacing:'.06em',textTransform:'uppercase',padding:'6px 10px',background:'var(--paper-50)',color:'var(--ink-700)',border:'1px solid var(--border-soft)',borderRadius:'var(--r-xs)',cursor:'pointer',whiteSpace:'nowrap'}}>{s.l}</button>
        ))}
      </div>
      <div style={{display:'flex',alignItems:'center',gap:8,flexShrink:0}}>
        <div style={{width:70,height:6,background:'var(--paper-300)',borderRadius:3,overflow:'hidden'}}>
          <div style={{width:`${totalChecks>0?Math.round(doneChecks/totalChecks*100):0}%`,height:'100%',background:doneChecks===totalChecks&&totalChecks>0?'var(--moss-600,var(--accent-olive))':'var(--coral-500)',transition:'width .2s'}}></div>
        </div>
        <span style={{fontFamily:'var(--font-mono)',fontSize:11,fontWeight:700,color:'var(--ink-700)',whiteSpace:'nowrap'}}>{doneChecks}/{totalChecks} pasos</span>
      </div>
    </div>
  <div className="panel prod-sheet" data-preparation-revision={preparation.revision} style={{padding:'26px 28px'}}>
    {/* Encabezado */}
    <div className="ps-head" style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',borderBottom:'2px solid var(--ink-900)',paddingBottom:12,marginBottom:16}}>
      <div>
        <div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:'var(--ink-500)'}}>Setas de la Peña · Tenjo 2.600 msnm</div>
        <div style={{fontFamily:'var(--font-serif)',fontSize:28,fontWeight:700,color:'var(--ink-900)',lineHeight:1.1,marginTop:2}}>Hoja de Producción</div>
        <div style={{fontFamily:'var(--font-serif)',fontSize:"var(--sim-text-lg)",color:'var(--ink-900)',marginTop:2}}>{an.sp?.name} · <i style={{fontFamily:'var(--font-serif)'}}>{an.sp?.scientific}</i></div>
      </div>
      <div className="ps-head-right" style={{textAlign:'right',fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'var(--ink-500)'}}>
        <div>Fecha lote: <b style={{color:'var(--ink-900)'}}>{prodDate}</b></div>
        <div>{prodBags} bolsas × {prodKg} kg = {pb.wet.toFixed(1)} kg húmedo objetivo</div>
        <div data-preparation-revision={preparation.revision}>Preparación v1 · {preparation.revision}</div>
        <div>Receta en base seca · pesos de insumos tal como se reciben · báscula {resG} g · Bodega redondea a 1 g.</div>
        <div>Spawn: {preparation.spawn.pct}% del sustrato húmedo objetivo, adicional al sustrato.</div>
        <div>Mezcla calculada tras redondeo: {preparation.totals.preparedWetKg.toFixed(4)} kg · agua a añadir {aguaR.toFixed(4)} L. Cantidades planificadas, no mediciones de ejecución.</div>
        <div>{(()=>{const bt=BAG_TYPES.find(b=>b.id===prodBagType);return bt?<span>{bt.icon} {bt.name.split('·')[0].trim()} · {bt.dim}</span>:null;})()}</div>
        <div style={{fontWeight:700,color:'var(--ink-900)'}}>{'N.\u00ba '+(prodLoteNum||'___________')}</div>
      </div>
    </div>
    {/* KPIs */}
    <div className="ps-kpi" style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:1,background:'var(--border-soft)',border:'1px solid var(--border-soft)',borderRadius:'var(--r-xs)',overflow:'hidden',marginBottom:14}}>
      {[
        ['C:N',an.cn.toFixed(1)+':1','relaci\u00f3n'],
        ['Nitr\u00f3geno',an.avgN.toFixed(2)+'%','total'],
        ['Ef. biol\u00f3gica',ebBandFor(an,ebForecast).low+'\u2013'+ebBandFor(an,ebForecast).high+'%','estimada'],
        ['Score',(opt?.score!=null?opt.score:'0')+'/100','perito'],
        ['Costo/kg','$'+Math.round(an.cost).toLocaleString('es-CO'),'estimado'],
      ].map(([l,v,s])=>(
        <div key={l} style={{background:'var(--paper-50)',padding:'10px 6px',textAlign:'center'}}>
          <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-2xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-700)',marginBottom:3}}>{l}</div>
          <div style={{fontFamily:'var(--font-num)',fontSize:20,color:'var(--ink-900)',lineHeight:1,marginBottom:2}}>{v}</div>
          <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-2xs)",color:'var(--ink-400)'}}>{s}</div>
        </div>
      ))}
    </div>

    {/* Costeo Unitario y Margen Real */}
    <div className="economic-summary-card" style={{marginBottom: 20}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',flexWrap:'wrap',gap:8}}>
        <div>
          <div style={{fontFamily:'var(--font-mono)',fontSize:11,fontWeight:700,letterSpacing:'.08em',textTransform:'uppercase',color:'var(--ink-2)'}}>
            <AppIcon name="scale" size={14} style={{marginRight:6}} /> Análisis Económico & Rentabilidad por Bolsa
          </div>
          <div style={{fontFamily:'var(--font-sans)',fontSize:12,color:'var(--ink-1)',marginTop:2}}>
            Costeo unitario real en Tenjo para bolsa de {prodKg} kg húmedo al {prodH}% H₂O
          </div>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:6}}>
          <span style={{fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-2)'}}>Precio venta fresco:</span>
          <span style={{fontFamily:'var(--font-mono)',fontSize:11,fontWeight:700,color:'var(--ink-0)'}}>${Math.round(pb.freshPriceKg).toLocaleString('es-CO')} COP/kg</span>
        </div>
      </div>

      <div className="economics-metric-grid">
        <div className="econ-metric-box">
          <span className="econ-metric-label">Costo por Bolsa</span>
          <span className="econ-metric-value">${Math.round(pb.costPerBag).toLocaleString('es-CO')}</span>
          <span className="econ-metric-sub">Sustrato + Spawn + Autoclave + Bolsa</span>
        </div>
        <div className="econ-metric-box">
          <span className="econ-metric-label">Cosecha Estimada</span>
          <span className="econ-metric-value">{pb.projectedFreshKgPerBag.toFixed(2)} kg</span>
          <span className="econ-metric-sub">Hongo fresco (EB {Math.round(pb.ebRate*100)}%)</span>
        </div>
        <div className="econ-metric-box">
          <span className="econ-metric-label">Costo / kg Fresco</span>
          <span className="econ-metric-value">${Math.round(pb.productionCostPerKgFresh).toLocaleString('es-CO')}</span>
          <span className="econ-metric-sub">Costo unitario de cosecha</span>
        </div>
        <div className="econ-metric-box" style={{background:'var(--accent-olive-dim)',borderColor:'var(--accent-olive)'}}>
          <span className="econ-metric-label" style={{color:'var(--accent-olive)'}}>Margen Bruto / Bolsa</span>
          <span className="econ-metric-value" style={{color:'var(--accent-olive)'}}>+${Math.round(pb.projectedGrossMarginPerBag).toLocaleString('es-CO')}</span>
          <span className="econ-metric-sub" style={{fontWeight:700,color:'var(--accent-olive)'}}>{pb.projectedMarginPct.toFixed(1)}% margen</span>
        </div>
      </div>

      <div className="econ-pills-row">
        <span className="econ-pill"><span className="econ-dot" style={{background:'var(--accent-blue-grey)'}}></span>Sustrato: ${Math.round(pb.costBreakdownPerBag.sustrato).toLocaleString('es-CO')}/bolsa</span>
        <span className="econ-pill"><span className="econ-dot" style={{background:'var(--accent-olive)'}}></span>Micelio: ${Math.round(pb.costBreakdownPerBag.spawn).toLocaleString('es-CO')}/bolsa</span>
        <span className="econ-pill"><span className="econ-dot" style={{background:'var(--accent-terracotta)'}}></span>Tratamiento Térmico: ${Math.round(pb.costBreakdownPerBag.energia).toLocaleString('es-CO')}/bolsa</span>
        <span className="econ-pill"><span className="econ-dot" style={{background:'var(--accent-mushroom)'}}></span>Bolsa PP: ${Math.round(pb.costBreakdownPerBag.consumibles).toLocaleString('es-CO')}/bolsa</span>
      </div>
    </div>

    {/* Tabla de pesado — kg comerciales reales (báscula) por balance de masas */}
    <div id="ps-sec-1" style={{display:'flex',alignItems:'baseline',gap:10,marginBottom:8,scrollMarginTop:52}}>
      <span style={{fontFamily:'var(--font-num)',fontSize:22,color:'var(--coral-500)',lineHeight:1,flexShrink:0}}>1</span>
      <div>
        <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-900)'}}>Pesado de ingredientes</div>
        <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-500)',marginTop:1}}>báscula · res. {resG} g</div>
      </div>
    </div>
    <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-500)',marginBottom:8}}>Masa seca tras redondeo: <b style={{color:'var(--ink-900)'}}>{dryR.toFixed(2)} kg</b> · objetivo seco: {preparation.target.dryKg.toFixed(3)} kg. Gramos redondeados a la báscula ({resG} g). La humedad del insumo del día se edita en los controles de preparación. Vacío: usa referencia del catálogo para el cálculo, no registra una medición.</div>
    <div className="ps-tbl-wrap">
    <table className="prod-tbl" style={{marginBottom:8}}>
      <thead><tr><th>Ingrediente</th><th style={{textAlign:'right'}}>%</th><th style={{textAlign:'center',width:62}}>H₂O%</th><th style={{textAlign:'right'}}>Gramos</th><th style={{textAlign:'right'}}>Kg</th><th style={{textAlign:'right'}}>Seco kg</th><th style={{textAlign:'center',width:46}}>Hecho</th></tr></thead>
      <tbody>
        {/* La procedencia sale de preparation.items[i].moisture.source,
            que es el campo canónico, y no de releer el control de
            entrada: dos formas de deducir el mismo hecho acaban
            discrepando y aquí se imprime para pesar en la mesa. */}
        {rows.map((x,i)=>{const id=x.r.id;
          const provApi=typeof window!=='undefined'?window.SetasProvenance:null;
          const src=preparation.items[i]&&preparation.items[i].moisture&&preparation.items[i].moisture.source;
          const dProv=provApi?provApi.describe({vocabulary:'moisture',value:src}):null;
          const ov=dProv?dProv.kind===provApi.KINDS.measured:(prodMoist[id]!=null&&prodMoist[id]!=='');return(
          <tr key={i}>
            <td>{x.g?x.g.name:id}{ov?<span style={{color:'var(--coral-500)',fontSize:"var(--text-xs)"}}> · medido</span>:null}</td>
            <td className="num">{parseFloat(x.r.p).toFixed(1)}</td>
            <td style={{textAlign:'center'}}>
              {preparation.items[i].moisture.pct}% · {ov?'medido':'estimación catálogo'}
            </td>
            <td className="num">{x.grR.toLocaleString('es-CO',{maximumFractionDigits:3})}</td>
            <td className="num">{x.grR>=500?(x.grR/1000).toFixed(2):'—'}</td>
            <td className="num" style={{color:'var(--ink-500)'}}>{x.masaSecaR.toFixed(2)}</td>
            <td style={{textAlign:'center'}}><input name={`ingredientDone-${id}`} type="checkbox" aria-label={`${x.g?x.g.name:id} pesado`} checked={!!checkedSteps['ing_'+i]} onChange={e=>setCheckedSteps(prev=>({...prev,['ing_'+i]:e.target.checked}))} style={{accentColor:'var(--coral-500)',width:14,height:14,cursor:'pointer'}}/></td>
          </tr>
        );})}
        <tr className="tot"><td>Total a pesar (húmedo comercial)</td><td className="num">100</td><td></td><td className="num">{Math.round(kgComR*1000).toLocaleString()}</td><td className="num">{kgComR.toFixed(2)}</td><td className="num">{dryR.toFixed(2)}</td><td></td></tr>
      </tbody>
    </table>
    </div>
    {/* C:N efectivo tras redondeo / humedad real */}
    <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:cnDrift>0.5?'var(--coral-600)':'var(--ink-500)',marginBottom:16,padding:'5px 9px',background:cnDrift>0.5?'var(--coral-tint)':'var(--paper-50)',border:`1px solid ${cnDrift>0.5?'var(--coral-300)':'var(--paper-300)'}`}}>
      C:N teórico {an.cn.toFixed(1)} → <b style={{color:'var(--ink-900)'}}>efectivo {anR.cn.toFixed(1)}</b> · N {anR.avgN.toFixed(2)}% · EB ~{anR.eb.toFixed(0)}%{cnDrift>0.5?' · el redondeo desvía el C:N: considera un lote más grande':' · desvío despreciable a esta resolución'}
    </div>
    {/* Agua / spawn / húmedo */}
    <div className="ps-3col" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10,marginBottom:18}}>
      {[
        ['Agua neta a inyectar',`${aguaR.toFixed(2)} L`,`req. ${aguaTotR.toFixed(1)} L − ${aguaInhR.toFixed(1)} L ya en insumos`],
        [`Spawn (${spn}%)`,`${pb.spawn.toFixed(2)} kg`,`micelio en grano · ${spn}% del húmedo objetivo`],
        ['Sustrato húmedo objetivo',`${pb.wet.toFixed(1)} kg`,`${prodBags} bolsas × ${prodKg} kg · ${prodH}% H₂O`],
      ].map(([l,v,s])=>(
        <div key={l} style={{border:'1px solid var(--paper-300)',padding:'10px 12px',background:'var(--paper-50)'}}>
          <div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",letterSpacing:'var(--sim-tracking-label)',textTransform:'uppercase',color:'var(--ink-700)',marginBottom:3,fontWeight:700}}>{l}</div>
          <div style={{fontFamily:'var(--font-num)',fontSize:20,fontWeight:600,color:'var(--ink-900)'}}>{v}</div>
          <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-600)',marginTop:1,fontWeight:500}}>{s}</div>
        </div>
      ))}
    </div>
    {/* Tratamiento */}
    {ptr&&(
      <div id="ps-sec-2" style={{border:'1px solid var(--paper-300)',padding:'10px 14px',marginBottom:18,background:'var(--paper-50)',scrollMarginTop:52}}>
        <div style={{display:'flex',alignItems:'baseline',gap:10,marginBottom:6}}>
          <span style={{fontFamily:'var(--font-num)',fontSize:20,color:'var(--coral-500)',lineHeight:1,flexShrink:0}}>2</span>
          <span style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-900)'}}>Tratamiento — {ptr.name}</span>
        </div>
        <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'var(--ink-900)'}}>{ptr.temp} · {ptr.time} · Spawn {ptr.spawn}%</div>
        {ptr.reasons?.length>0&&<div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-500)',marginTop:4}}>{ptr.reasons.join(' · ')}</div>}
      </div>
    )}
    {/* Pasos */}
    <div id="ps-sec-3" style={{display:'flex',alignItems:'baseline',gap:10,marginBottom:8,scrollMarginTop:52}}>
      <span style={{fontFamily:'var(--font-num)',fontSize:22,color:'var(--coral-500)',lineHeight:1,flexShrink:0}}>3</span>
      <span style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-900)'}}>Procedimiento</span>
    </div>
    <div style={{marginBottom:18}}>
      {steps.map((t,i)=>(
        <div key={i} className="prod-step" style={{opacity:checkedSteps['step_'+i]?0.4:1,transition:'opacity .2s'}}>
          <input name={`procedureStep-${i}`} type="checkbox" aria-label={`Paso ${i+1} completado: ${t}`} checked={!!checkedSteps['step_'+i]} onChange={e=>setCheckedSteps(prev=>({...prev,['step_'+i]:e.target.checked}))} style={{accentColor:'var(--coral-500)',width:14,height:14,cursor:'pointer',flexShrink:0,marginTop:3}}/>
          <div className="prod-step-n">{i+1}</div>
          <div className="prod-step-t" style={{textDecoration:checkedSteps['step_'+i]?'line-through':'none'}}>{t}</div>
        </div>
      ))}
    </div>
    {/* Fechas */}
    {fechas.length>0&&(
      <div id="ps-sec-4" style={{scrollMarginTop:52}}>
        <div style={{display:'flex',alignItems:'baseline',gap:10,marginBottom:8}}>
          <span style={{fontFamily:'var(--font-num)',fontSize:22,color:'var(--coral-500)',lineHeight:1,flexShrink:0}}>4</span>
          <div>
            <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-900)'}}>Fechas clave</div>
            <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-500)',marginTop:1}}>estimadas · EB {an.eb.toFixed(0)}%</div>
          </div>
        </div>
        <div className="ps-fechas-wrap"><div className="ps-fechas" style={{display:'grid',gridTemplateColumns:`repeat(${fechas.length},1fr)`,gap:1,background:'var(--paper-300)',border:'1px solid var(--paper-300)'}}>
          {fechas.map(([l,v])=>(
            <div key={l} style={{background:'var(--paper-0)',padding:'8px 6px',textAlign:'center'}}>
              <div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-2xs)",letterSpacing:'var(--sim-tracking-label)',textTransform:'uppercase',color:'var(--ink-500)',marginBottom:2}}>{l}</div>
              <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'var(--ink-900)'}}>{v}</div>
            </div>
          ))}
        </div></div>
      </div>
    )}
    <div style={{marginTop:20,paddingTop:14,borderTop:'2px solid var(--ink-900)'}}>
      <div className="ps-sig" style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:20,marginBottom:18}}>
        {[['Operario'],['Hora inicio'],['Verificado por']].map(([l])=>(
          <div key={l}>
            <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-700)',marginBottom:6}}>{l}</div>
            <div style={{borderBottom:'1px solid var(--ink-600)',height:26}}></div>
          </div>
        ))}
      </div>
      <div>
        <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-700)',marginBottom:6}}>Observaciones del lote</div>
        <div style={{borderBottom:'1px solid var(--paper-400)',height:22,marginBottom:10}}></div>
        <div style={{borderBottom:'1px solid var(--paper-400)',height:22}}></div>
      </div>
      <div style={{marginTop:14,fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-400)',textAlign:'right',letterSpacing:'var(--sim-tracking-label)'}}>Setas de la Pe\u00f1a · Tenjo 2.600 msnm · simulador v9.1</div>
    </div>
  </div>
  </div>
  );
};
