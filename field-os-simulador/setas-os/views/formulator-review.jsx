// Receta activa y revisión del Formulador.
// El estado compartido vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const FormulatorReview=({hasPickedSpecies,sKey,recipe,numBags,setNumBags,kgBag,setKgBag,spawnCost,setSpawnCost,hObj,setHObj,showGuide,setShowGuide,showBatch,setShowBatch,saved,setSaved,saveName,setSaveName,flash,saveSyncErr,tab,goTab,vegPrice,setVegPrice,lockedIds,setShowAIFormModal,setAiFormResult,setAiFormError,globalMode,phoneCompact,setPromptDlg,setNoticeDlg,showFlush,setShowFlush,showCompChart,setShowCompChart,showSpeciesRec,setShowSpeciesRec,peritoInventoryLoaded,setMorphTargetRecipe,focusActiveRecipe,openBuilderSubTab,saveR,effectiveINGS,optimizerINGS,histStats,effectiveSPP,sp,an,moistureTouched,compositionComparison,hasCompositionEstimate,captureCompositionPrediction,balanced,balMsg,optimalAn,dg,tr,readyForProduction,productionBlockMsg,bd,stockMap,ebForecast,peritoEvaluate,substrateClassInfo,opt,productionReadiness,openProductionReadiness,realCostPerKg,modelAccuracy,similarTrial,recipeHistory,review,commitDraftEdit,replaceDraft,confirmReplaceDraft,applyOptStep,canUndoDraft,undoLastRec,autoImprove,applyReview,cancelReview,recompareReview,reviewStale,autoImproveSummary,firstStep,peritoItemKeys,openProdLauncher,formNextLabel,runFormNextAction,exportR})=>(
  <div className="builder-right">
  <section className="form-unified-review" id="formulator-review" aria-labelledby="formulator-review-title">
    <header className="form-review-header">
      <div>
        <span className="ingredient-section-eyebrow">Revisión de la receta activa</span>
        <h2 id="formulator-review-title" tabIndex={-1}>Revisión y preparación</h2>
        <p>Balance, compatibilidad, bodega y tratamiento en una sola revisión.</p>
      </div>
      <button type="button" className="inv-btn inv-btn-sec" onClick={openProductionReadiness}>Ver preparación para producción</button>
    </header>
    {recipe.length>0?(
      <div className="form-review-checks" aria-label="Comprobaciones de receta" aria-live="polite">
        {(()=>{
          const undocumented=hasPickedSpecies?recipe.filter(r=>effectiveINGS.find(g=>g.id===r.id)?.compositionStatus==='estimated'||!effectiveINGS.find(g=>g.id===r.id)?.cs?.includes(sKey)):[];
          const checks=[
            {id:'balance',label:'Balance de masa',status:balanced?'verified':'blocked',detail:`${an?.tot?.toFixed(1)||'0'}% / 100%${balanced?' · Composición cerrada':` · ${balMsg}`}`,action:'recipe'},
            {id:'compatibility',label:'Compatibilidad documentada',status:!hasPickedSpecies||undocumented.length?'unknown':'verified',detail:!hasPickedSpecies?'Seleccionar una especie.':undocumented.length?`Sin compatibilidad documentada con ${sp.name}: ${undocumented.map(r=>effectiveINGS.find(g=>g.id===r.id)?.name||r.id).join(', ')}.`:`Todos los ingredientes tienen compatibilidad documentada con ${sp.name}.`,action:'recipe'},
            ...productionReadiness.checks.filter(c=>['model','stock','moisture','equipment'].includes(c.id)),
          ];
          const labels={verified:'Comprobado',blocked:'Requiere atención',unknown:'Por verificar'};
          return checks.map(check=><article key={check.id} className={`form-review-check is-${check.status}`} data-testid={`form-review-${check.id}`}>
            <h3>{check.label}</h3><span className="form-review-status">{labels[check.status]}</span><p>{check.detail}</p>
            {check.id==='equipment'&&tr&&<p>Recomendación del modelo: {tr.name} · {tr.temp} · {tr.time}.</p>}
            {check.status!=='verified'&&<button type="button" onClick={()=>{
              if(check.action==='recipe'){focusActiveRecipe();return;}
              if(check.action==='recommendations'){const panel=document.getElementById('bl-perito');panel?.scrollIntoView({block:'start'});if(panel){panel.setAttribute('tabindex','-1');panel.focus({preventScroll:true});}return;}
              if(check.action==='inventory'){goTab('inventario');return;}
              openProductionReadiness();
            }}>{check.action==='recipe'?'Editar receta':check.action==='recommendations'?'Revisar ajustes':check.action==='inventory'?'Revisar bodega':'Revisar preparación'}</button>}
          </article>);
        })()}
      </div>
    ):<p className="form-review-empty">Agregar ingredientes para revisar la receta. La revisión se actualiza con cada cambio.</p>}
    {<PeritoPanel
      sKey={sKey}
      recipe={recipe}
      numBags={numBags}
      kgBag={kgBag}
      hObj={hObj}
      saved={saved}
      setSaved={setSaved}
      goTab={goTab}
      lockedIds={lockedIds}
      setShowAIFormModal={setShowAIFormModal}
      setAiFormResult={setAiFormResult}
      setAiFormError={setAiFormError}
      phoneCompact={phoneCompact}
      setPromptDlg={setPromptDlg}
      setNoticeDlg={setNoticeDlg}
      showFlush={showFlush}
      setShowFlush={setShowFlush}
      showCompChart={showCompChart}
      setShowCompChart={setShowCompChart}
      showSpeciesRec={showSpeciesRec}
      setShowSpeciesRec={setShowSpeciesRec}
      peritoInventoryLoaded={peritoInventoryLoaded}
      setMorphTargetRecipe={setMorphTargetRecipe}
      openBuilderSubTab={openBuilderSubTab}
      effectiveINGS={effectiveINGS}
      optimizerINGS={optimizerINGS}
      histStats={histStats}
      effectiveSPP={effectiveSPP}
      sp={sp}
      an={an}
      compositionComparison={compositionComparison}
      hasCompositionEstimate={hasCompositionEstimate}
      captureCompositionPrediction={captureCompositionPrediction}
      dg={dg}
      tr={tr}
      stockMap={stockMap}
      ebForecast={ebForecast}
      peritoEvaluate={peritoEvaluate}
      substrateClassInfo={substrateClassInfo}
      opt={opt}
      productionReadiness={productionReadiness}
      openProductionReadiness={openProductionReadiness}
      realCostPerKg={realCostPerKg}
      modelAccuracy={modelAccuracy}
      similarTrial={similarTrial}
      recipeHistory={recipeHistory}
      review={review}
      commitDraftEdit={commitDraftEdit}
      applyOptStep={applyOptStep}
      canUndoDraft={canUndoDraft}
      undoLastRec={undoLastRec}
      autoImprove={autoImprove}
      applyReview={applyReview}
      cancelReview={cancelReview}
      recompareReview={recompareReview}
      reviewStale={reviewStale}
      autoImproveSummary={autoImproveSummary}
      firstStep={firstStep} peritoItemKeys={peritoItemKeys}
      formNextLabel={formNextLabel}
      runFormNextAction={runFormNextAction}
    />}
    <details className="review-details" data-testid="form-review-gauges">
      <summary>Medidores y comparación del modelo</summary>
      <RecipeGauges an={an} sp={sp} sKey={sKey} optimalAn={optimalAn} historical={histStats} forecast={ebForecast}/>
    </details>
{recipe.length>0&&(
<details className="form-support-details" data-testid="formulator-provenance-details">
  <summary>Resumen y procedencia de la receta</summary>
{/* La línea de procedencia sale del DATO, no de una cadena escrita a
    mano: antes "BE estimada" decía "Hipótesis" viniera de un modelo
    teórico o de uno mezclado con el historial real de la finca, y
    "Costo/kg" declaraba "COP / kg seco", que es una unidad y no una
    procedencia. Una etiqueta fija que no sigue al dato es peor que
    no tener etiqueta: afirma algo que puede ser falso. */}
{/* 5.3 Franja de resumen de receta con líneas de procedencia (5.4) */}
{recipe.length>0&&(
  <section className="form-summary-strip" aria-label="Resumen de receta activa">
    <div className="form-summary-cell">
      <span className="form-summary-k">Especie</span>
      <span className="form-summary-v">{hasPickedSpecies?(sp?.name||'—'):'—'}</span>
      <span className="os-provenance-line">Manual</span>
    </div>
    <div className="form-summary-cell">
      <span className="form-summary-k">Objetivo</span>
      <span className="form-summary-v">{globalMode==='produccion'?'Producción':'Investigación'}</span>
      <span className="os-provenance-line">Modo activo</span>
    </div>
    <div className="form-summary-cell">
      <span className="form-summary-k">Peso total</span>
      <span className="form-summary-v">{an?.tot!=null?`${an.tot.toFixed(1)}%`:'0%'}</span>
      <span className="os-provenance-line">Calculado</span>
    </div>
    <div className="form-summary-cell">
      <span className="form-summary-k">C:N</span>
      <span className="form-summary-v">{an?.cn>0?`${an.cn.toFixed(1)}:1`:'—'}</span>
      {(()=>{const p=an?.cn>0?procedenciaNutriente('cn'):procedenciaSinMatrizNutritiva();return <span className="os-provenance-line" data-testid="prov-cn" title={p.title||undefined}>{p.texto}</span>;})()}
    </div>
    <div className="form-summary-cell">
      <span className="form-summary-k">Humedad objetivo</span>
      <span className="form-summary-v">{an?.moistureTarget!=null?`${an.moistureTarget}%`:'—'}</span>
      <span className="os-provenance-line" title="Es la humedad a la que se apunta, no una medición del sustrato">{['Objetivo',SetasSpeciesTargetsApi.targetSourceLabel(an?.targets,'moisture'),bd?`agua a añadir ${bd.agua.toFixed(1)} kg`:null].filter(Boolean).join(' · ')}</span>
    </div>
    <div className="form-summary-cell">
      <span className="form-summary-k">BE estimada</span>
      <span className="form-summary-v">{an?.eb!=null?`${Math.round(blendEBWithHistory(an,histStats))}%`:'—'}</span>
      <span className="os-provenance-line" data-testid="prov-eb">{(()=>{
        const prov=typeof window!=='undefined'?window.SetasProvenance:null;
        if(!prov) return 'Estimado';
        // El número que se muestra pasa por blendEBWithHistory, así que
        // la etiqueta tiene que decir si de verdad entró historial de la
        // finca. Y con cuántos lotes: un origen sin tamaño de muestra no
        // le sirve a nadie para decidir. No se pinta ningún nivel de
        // confianza aquí porque la banda de predicción la calcula
        // scoring.js y no está en alcance en esta franja — inventarle un
        // nivel sería exactamente el defecto que esto viene a corregir.
        const conHistorial=!!(histStats&&histStats.n>0&&histStats.avg!=null&&histStats.weight>0);
        const d=prov.describe({vocabulary:'ebType',value:conHistorial?'model+field-data':'heuristic-model'});
        if(!d) return 'Estimado';
        const muestra=conHistorial
          ? ` (n=${histStats.n}${Number.isFinite(histStats.similarity)?` · similitud ${histStats.similarity.toLocaleString('es-CO',{minimumFractionDigits:2,maximumFractionDigits:2})}`:''})`
          : '';
        return `${d.label} · ${d.detail}${muestra}`;
      })()}</span>
    </div>
    <div className="form-summary-cell">
      <span className="form-summary-k">Costo/kg</span>
      <span className="form-summary-v" title="COP por kg seco">{an?.cost!=null?`$${Math.round(an.cost).toLocaleString('es-CO')}`:'—'}</span>
      {/* El valor de esta celda es an.cost, SIEMPRE precio de catálogo; el
          costo real de bodega (realCostPerKg) se muestra aparte cuando
          se separan, en vez de dejar creer que el de arriba lo es. */}
      <span className="os-provenance-line" data-testid="prov-costo">{procedenciaCosto(an?.cost,realCostPerKg).texto}</span>
    </div>
    <div className="form-summary-cell">
      <span className="form-summary-k">Revisión</span>
      <span className="form-summary-v" style={{fontSize:'var(--text-xs)'}}>
        Perito {Math.round(opt?.score||0)}/100
      </span>
      <span className="os-provenance-line">Perito · Requiere revisión</span>
    </div>
  </section>
)}

</details>
)}
  {recipe.length>0&&<div className="panel panel-accent" id="bl-receta-summary">
    {/* ── HEADER EDITORIAL ── */}
    <div className="form-section-head">
      <div>
        <h2 className="form-section-title">Lote y guardado</h2>
        <span className="form-section-count">({recipe.length})</span>
      </div>
    </div>
    {recipe.length>0&&(
      <div className="bwrap" id="bl-batch">
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:13}}>
          <h3 className="form-subsection-title">Batch</h3>
          <button className={`tog${showBatch?' on':''}`} aria-pressed={showBatch} onClick={()=>setShowBatch(!showBatch)}>{showBatch?'Ocultar':'Calcular'}</button>
        </div>
        <div className="bgrid bgrid-batch">
          <div className="bf"><label htmlFor="bf-numbags">Nº bolsas</label><input id="bf-numbags" type="number" min="1" max="500" inputMode="numeric" required value={numBags} onChange={e=>setNumBags(parseInt(e.target.value)||1)}/></div>
          <div className="bf"><label htmlFor="bf-kgbag">kg / bolsa</label><input id="bf-kgbag" type="number" min=".5" max="5" step=".1" inputMode="decimal" required value={kgBag} onChange={e=>setKgBag(parseFloat(e.target.value)||1)}/></div>
          <div className="bf"><label htmlFor="bf-hobj">Humedad obj. % △</label><input id="bf-hobj" type="number" min="55" max="80" inputMode="numeric" required value={hObj} onChange={e=>{moistureTouched.current.hObj=true;setHObj(parseInt(e.target.value)||67);}} style={{borderColor:moistureInTargetRange(hObj,an?.targets?.moisture)?'var(--moss-500)':'var(--coral-500)'}}/></div>
          <div className="bf"><label htmlFor="bf-spawncost">Costo spawn ($/kg)</label><input id="bf-spawncost" type="number" min="0" step="1000" inputMode="numeric" required value={spawnCost} onChange={e=>setSpawnCost(parseInt(e.target.value)||0)}/></div>
          <div className="bf"><label htmlFor="bf-vegprice">Precio venta ($/kg )</label><input id="bf-vegprice" type="number" min="0" step="1000" inputMode="numeric" required value={vegPrice??''} placeholder={String(DEFAULT_FRESH_PRICES[sKey]||22000)} onChange={e=>setVegPrice(e.target.value===''?null:Number(e.target.value))}/></div>
          <div className="bf bf-total"><label htmlFor="bf-total">Total</label><input id="bf-total" readOnly value={`${(numBags*kgBag).toFixed(1)} kg`} style={{fontWeight:700,color:'var(--coral-500)'}}/></div>
        </div>
        {showBatch&&bd&&(
          <div>
            {bd.items.map((it,i)=>(
              <div key={i} className="brow">
                <span className="bn">{it.name}</span>
                <div style={{display:'flex',gap:11,alignItems:'center'}}>
                  {it.cost>0&&<span className="bc">${Math.round(it.cost).toLocaleString()}</span>}
                  <span className="bq">{it.unit}</span>
                </div>
              </div>
            ))}
            <div className="brow" style={{borderTop:'2px solid var(--border-soft)',marginTop:4,paddingTop:8}}>
              <span className="bn" style={{color:'var(--status-info)',fontWeight:600}}> Agua a agregar (obj. {bd.hObj}%)</span>
              <span className="bq" style={{background:'color-mix(in srgb, var(--status-info) 10%, var(--paper-50))',border:'1px solid var(--status-info)',color:'var(--status-info)'}}>{bd.agua.toFixed(2)} L</span>
            </div>
            <div className="brow" style={{borderTop:'1px solid var(--paper-300)',marginTop:4,paddingTop:8}}>
              <span className="bn"> Spawn ({an?.dynSpawn||8}% · {bd.spawn.toFixed(2)} kg)</span>
              <div style={{display:'flex',gap:8,alignItems:'center'}}>
                <span className="bc">${Math.round(bd.spawnCostTotal).toLocaleString()}</span>
                <span className="bq" style={{background:'var(--status-ok-bg)',border:'1px solid var(--status-ok-marker)',color:'var(--status-ok)'}}>{bd.spawn.toFixed(2)} kg</span>
              </div>
            </div>
            <div className="btots btots-4">
              <div className="btot"><div className="bv">{bd.wet.toFixed(1)} kg</div><div className="bl">Sustrato</div></div>
              <div className="btot"><div className="bv">${Math.round(bd.cost).toLocaleString()}</div><div className="bl">Insumos</div></div>
              <div className="btot"><div className="bv">${Math.round(bd.spawnCostTotal).toLocaleString()}</div><div className="bl">Spawn</div></div>
              <div className="btot" style={{background:'var(--coral-500)'}}><div className="bv">${Math.round(bd.totalCost).toLocaleString()}</div><div className="bl">Total COP</div></div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginTop:8}}>
              <div style={{background:'var(--paper-100)',padding:'8px 12px',border:'1px solid var(--border-soft)'}}>
                <div style={{fontFamily:"var(--font-body)",fontSize:"var(--text-xs)",textTransform:'uppercase',letterSpacing:'var(--tracking-button)',color:'var(--ink-500)',marginBottom:3}}>Costo por bolsa</div>
                <div style={{fontFamily:"var(--font-num)",fontSize:22,fontWeight:600,color:'var(--coral-500)'}}>${Math.round(bd.costPerBag).toLocaleString()}</div>
              </div>
              <div style={{background:'var(--paper-100)',padding:'8px 12px',border:'1px solid var(--border-soft)'}}>
                <div style={{fontFamily:"var(--font-body)",fontSize:"var(--text-xs)",textTransform:'uppercase',letterSpacing:'var(--tracking-button)',color:'var(--ink-500)',marginBottom:3}}>Costo / kg sustrato</div>
                <div style={{fontFamily:"var(--font-num)",fontSize:22,fontWeight:600,color:'var(--coral-500)'}}>${Math.round(bd.cost/bd.wet).toLocaleString()}</div>
              </div>
            </div>
            {bd.freshPriceKg>0&&an&&an.eb>0&&(()=>{
              const yieldKg=bd.dry*(an.eb/100);
              const revenue=yieldKg*bd.freshPriceKg;
              const margin=revenue-bd.totalCost;
              const marginPct=revenue>0?((margin/revenue)*100).toFixed(1):0;
              const positive=margin>=0;
              return(
                <div style={{marginTop:8,border:`1px solid ${positive?'var(--moss-500)':'var(--coral-500)'}`,background:positive?'var(--status-ok-bg)':'var(--status-error-bg)'}}>
                  <div style={{padding:'8px 12px',borderBottom:`1px solid ${positive?'var(--moss-500)':'var(--coral-500)'}`,fontFamily:"var(--font-body)",fontSize:"var(--text-xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:positive?'var(--moss-500)':'var(--coral-500)'}}>Proyección de ingresos · EB {an.eb.toFixed(0)}%</div>
                  <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:1,background:positive?'var(--moss-500)':'var(--coral-500)'}}>
                    {[
                      {l:'Cosecha est.',v:`${yieldKg.toFixed(1)} kg`},
                      {l:'Ingresos brutos',v:`$${Math.round(revenue).toLocaleString()}`},
                      {l:`Margen ${marginPct}%`,v:`$${Math.round(margin).toLocaleString()}`,bold:true,good:positive},
                    ].map((cell,i)=>(
                      <div key={i} style={{background:'var(--paper-50)',padding:'10px 12px',textAlign:'center'}}>
                        <div style={{fontFamily:"var(--font-body)",fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-500)',marginBottom:4}}>{cell.l}</div>
                        <div style={{fontFamily:"var(--font-num)",fontSize:20,fontWeight:600,color:cell.bold?(cell.good?'var(--moss-500)':'var(--coral-500)'):'var(--ink-900)'}}>{cell.v}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{padding:'6px 12px',fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--ink-700)',fontWeight:500}}>Precio venta ${bd.freshPriceKg.toLocaleString()}/kg · Costo total ${Math.round(bd.totalCost).toLocaleString()} COP · Sin contar labor ni servicios · EB sobre materia seca (${bd.dry.toFixed(1)} kg de ${bd.wet.toFixed(1)} kg húmedos).</div>
                </div>
              );
            })()}
            <div style={{marginTop:12,paddingTop:10,borderTop:'1px solid var(--border-soft)',display:'flex',justifyContent:'flex-end'}}>
              <button
                type="button"
                className="btn-launch-prod"
                onClick={openProdLauncher}
                disabled={!readyForProduction}
                title={readyForProduction ? `Lanzar producción de ${numBags} bolsas de ${kgBag} kg con descuento automático de inventario` : productionBlockMsg}
              >
                <AppIcon name="rocket" size={14} style={{marginRight:6}} /> Lanzar Producción de Lote ({numBags} bolsas · {(numBags*kgBag).toFixed(1)} kg)
              </button>
            </div>
          </div>
        )}
      </div>
    )}
    {recipe.length>0&&<div className="act-row no-print">
      <button className="btn" onClick={()=>window.print()}>Imprimir ficha</button>
      <button className="btn pri" onClick={exportR}><span aria-hidden="true">↓</span> Exportar .txt</button>
      <button className="btn" onClick={()=>{
        if(typeof html2pdf==='undefined'){setNoticeDlg({msg:'html2pdf no disponible.'});return;}
        const el=document.querySelector('.print-panel');
        if(!el){setNoticeDlg({msg:'Generar análisis primero.'});return;}
        html2pdf().set({margin:10,filename:`receta_${sKey}_${new Date().toISOString().slice(0,10)}.pdf`,html2canvas:{scale:2},jsPDF:{format:'a4',orientation:'portrait'}}).from(el).save();
      }}><span aria-hidden="true">↓</span> PDF</button>
      <button className="btn" onClick={()=>{
        if(!recipe.length){setNoticeDlg({msg:'No hay receta.'});return;}
        const p={version:'1.0',predictionSnapshot:captureCompositionPrediction(),exportedAt:new Date().toISOString(),especie:{key:sKey,nombre:an?.sp?.name},receta:recipe.map(r=>{const g=INGS.find(i=>i.id===r.id);return{id:r.id,nombre:g?.name,porcentaje:r.p};}),analisis:an?{cn:an.cn,n:an.avgN,eb:compositionComparison?ebForecast.value:an.eb,...(compositionComparison?{rawModelEB:an.eb}:{}),costo:an.cost,score:opt?.score||0}:null,tratamiento:tr?{metodo:tr.name,temp:tr.temp,tiempo:tr.time}:null};
        const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)],{type:'application/json'}));a.download=`receta_${sKey}_${new Date().toISOString().slice(0,10)}.json`;a.click();
      }}><span aria-hidden="true">↓</span> JSON</button>
      <button className="btn" onClick={()=>{
        const input=document.createElement('input');input.type='file';input.accept='.json';
        input.onchange=e=>{
          const file=e.target.files[0];if(!file) return;
          const reader=new FileReader();
          reader.onload=ev=>{
            try{
              const p=JSON.parse(ev.target.result);
              if(p.receta&&p.especie){
                const next=p.receta.map(r=>({id:r.id,p:r.porcentaje}));
                const nextSKey=p.especie.key&&SPP[p.especie.key]?p.especie.key:undefined;
                confirmReplaceDraft(next,{sKey:nextSKey,intro:`Importar «${file.name}».`},()=>replaceDraft(next,{sKey:nextSKey}));
              } else {setNoticeDlg({msg:'JSON inválido — no contiene los campos receta/especie.'});}
            } catch(err){setNoticeDlg({msg:'Error al leer el archivo JSON. Verificar que sea un archivo exportado desde el simulador.'});}
          };
          reader.readAsText(file);
        };
        input.click();
      }}><span aria-hidden="true">↑</span> Importar</button>
    </div>}
    
{/* viejo optimizador colapsado eliminado — reemplazado por Perito de Receta */}

{recipe.length>0&&(
      <div>
      <div className="sbar">
        <input name="recipeName" aria-label="Nombre de la receta" autoComplete="off" placeholder="Nombre de la receta…" value={saveName} onChange={e=>setSaveName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&saveR()} maxLength={60}/>
        <button className={`sbtn${flash?' fl':''}`} onClick={saveR} disabled={!saveName.trim()||!readyForProduction} title={readyForProduction?'':productionBlockMsg}>{flash?<><AppIcon name="check" size={11} style={{marginRight:4}} /> Guardada</>:'Guardar'}</button>
        {recipe.length>0&&an&&<button className="btn-launch-prod" type="button" onClick={openProdLauncher} disabled={!readyForProduction} title={readyForProduction?'Lanzar producción de lote con descuento en bodega y asignación de sala':productionBlockMsg} style={{padding:'7px 14px',fontSize:'12px',display:'inline-flex',alignItems:'center',gap:6}}><AppIcon name="rocket" size={13} /> Lanzar Lote</button>}
        {saveSyncErr&&<span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--status-error)',display:'inline-flex',alignItems:'center',gap:4}} title={saveSyncErr}><AppIcon name="alert" size={11} color="var(--status-error)" /> sin sincronizar</span>}
      </div>
      {!readyForProduction&&(
        <div role="status" aria-live="polite" style={{marginTop:6,display:'flex',alignItems:'center',gap:10,flexWrap:'wrap',fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--status-error)'}}>
          <span style={{display:'inline-flex',alignItems:'center',gap:4}}><AppIcon name="alert" size={11} color="var(--status-error)" /> {productionBlockMsg}</span>
          {!balanced&&<button type="button" onClick={runFormNextAction} style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",padding:'5px 10px',background:'var(--coral-500)',color:'var(--paper-50)',border:'none',cursor:'pointer',display:'inline-flex',alignItems:'center',gap:4}}><AppIcon name="sparkles" size={11} color="var(--paper-50)" /> {formNextLabel}</button>}
        </div>
      )}
      </div>
    )}
  </div>}
{tab==='formular'&&tr&&recipe.length>0&&(
  <details className="panel treatment-section review-details" id="bl-tratamiento"><summary>Tratamiento recomendado · {tr.name}</summary><div>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16,paddingBottom:13,borderBottom:'1px solid var(--paper-300)'}}>
      <div className="sec" style={{marginBottom:0,borderBottom:'none'}}>Tratamiento recomendado</div>
      <button className={`tog${showGuide?' on':''}`} aria-pressed={showGuide} onClick={()=>setShowGuide(!showGuide)}>{showGuide?'Ocultar guía':'Ver guía paso a paso'}</button>
    </div>
    <div className={`tcard ${tr.col}`}>
      <div className="tttl">{tr.name}</div>
      <div className="tparams">{[tr.temp,tr.time,`Spawn ${tr.spawn}%`].map((p,i)=><span key={i} className="tp">{p}</span>)}</div>
      <div className="twhy">{tr.reasons.map((r,i)=><span key={i}>{r}</span>)}</div>
      <div className="tproc">{tr.prep}</div>
      {tr.alt&&<div style={{marginTop:10,fontSize:"var(--text-sm)",color:'var(--ink-500)',background:'var(--paper-200)',border:'1px solid var(--paper-300)',padding:'6px 10px',borderLeft:'2px solid var(--border-soft)'}}>{tr.alt}</div>}
      {tr.energy&&(
        <div style={{marginTop:10,display:'flex',gap:12,alignItems:'center',padding:'7px 10px',background:'rgba(0,0,0,.04)',borderRadius:'var(--r-xs)',borderTop:'1px solid rgba(0,0,0,.08)'}}>
          <AppIcon name="bolt" size={14} />
          <div style={{flex:1}}>
            <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",fontWeight:700}}>
              {tr.energy.cop_per_kg_humedo>0
                ?`Consumo eléctrico estimado: ${tr.energy.kwh_per_kg} kWh/kg húmedo · $${tr.energy.cop_per_kg_humedo.toLocaleString('es-CO')} COP/kg húmedo · $${(tr.energy.cop_per_kg_seco||0).toLocaleString('es-CO')} COP/kg seco`
                :'Sin consumo eléctrico — proceso en frío'}
            </div>
            <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",opacity:.7,marginTop:2}}>{tr.energy.detalle}</div>
          </div>
          {an&&an.cost>0&&tr.energy.cop_per_kg_seco>0&&(
            <div style={{textAlign:'right',flexShrink:0}}>
              <div style={{fontFamily:'var(--font-num)',fontSize:"var(--text-md)",fontWeight:700}}>${(Math.round(an.cost)+tr.energy.cop_per_kg_seco).toLocaleString('es-CO')}</div>
              <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-2xs)",opacity:.7}}>COP/kg total</div>
            </div>
          )}
        </div>
      )}
    </div>
    {showGuide&&<PasteGuide tr={tr} recipe={recipe} numBags={numBags} kgBag={kgBag}/>}
  </div></details>
)}

  </section>





  </div>
);
