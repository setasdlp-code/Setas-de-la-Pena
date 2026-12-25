// Catálogo de especies y recetario.
// El estado vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const CatalogPanel=({hasPickedSpecies,sKey,setSKey,catalogModalOpen,setCatalogModalOpen,saved,goTab,dashFilter,setDashFilter,setShowTastingModal,setTastingSpeciesKey,openBuilderSubTab,loadR,requireAdmin,delR,setEbRealFor,effectiveINGS,sp,an,liveScoreFor,SPP_CODE})=>{
  // Catálogo de especies + Recetario fusionados en una sola vista (2026-09).
  // La clave de unión es `sKey`: cada receta guardada pertenece a una especie,
  // así que la especie seleccionada en la rejilla es también el filtro del
  // recetario, y `dashFilter==='all'` muestra el recetario completo.
  const recipesBySpp={};
  saved.forEach(e=>{(recipesBySpp[e.sKey]=recipesBySpp[e.sKey]||[]).push(e);});
  const focusKey=dashFilter==='all'?null:dashFilter;
  const focusSpp=focusKey?SPP[focusKey]:null;
  const shown=[...(focusKey?(recipesBySpp[focusKey]||[]):saved)].sort((a,b)=>(parseFloat(b.eb)||0)-(parseFloat(a.eb)||0));
  // La rejilla es alta: al elegir una especie desde una tarjeta hay que
  // llevar al operador hasta el recetario filtrado, o el clic parece no
  // hacer nada. Desde los chips (ya dentro de la sección) no se desplaza.
  const pickSpecies=(k,scroll)=>{
    setSKey(k);setDashFilter(k);
    if(!scroll) return;
    try{
      const el=document.getElementById('recetario-panel');
      if(!el) return;
      const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
    }catch(e){}
  };
  return(
  <div className="spp-sect spp-sect-catalog">
    <div className="catalog-hdr">
      <div>
        <span className="catalog-eyebrow">Especies</span>
        <h1 className="catalog-title">Catálogo de especies &amp; Recetario</h1>
      </div>
      <div className="catalog-hdr-stats">
        <span><b>{Object.keys(SPP).length}</b> especies</span>
        <span aria-hidden="true">·</span>
        <span><b>{saved.length}</b> receta{saved.length!==1?'s':''} guardada{saved.length!==1?'s':''}</span>
      </div>
    </div>
    <div className="spp-grid">
      {Object.entries(SPP).map(([k,d],idx)=>{
        const hasImg=!!IMG[k];
        const isOn=sKey===k;
        const num=String(idx+1).padStart(2,'0');
        const nRec=(recipesBySpp[k]||[]).length;
        return(
          <button key={k} className={`spp-card${(isOn&&hasPickedSpecies)?' on':''}${dashFilter===k?' is-filtering':''}`} aria-pressed={isOn&&hasPickedSpecies} onClick={()=>pickSpecies(k,true)}>
            <div style={{position:'relative',display:'flex',flexDirection:'column',flex:1,overflow:'hidden',borderRadius:'var(--r-xs)'}}>
            <div className="p-family-strip"><span>{SPP_FAMILY[k]||''}</span></div>
            <div className="p-arch-head">
              <div className="p-arch-left"><span className="p-arch-num">{num}</span><span className="p-arch-code">{SPP_CODE[k]}</span></div>
              <span className={`p-rec-badge${nRec===0?' is-empty':''}`} aria-label={`${nRec} receta${nRec===1?'':'s'} guardada${nRec===1?'':'s'}`}><b>{nRec}</b><span aria-hidden="true">rec</span></span>
            </div>
            {hasImg
              ?<div className="sdp-fig__frame p-img"><img src={IMG[k]} alt={d.name} width="320" height="240" loading="lazy" decoding="async"/></div>
              :<div className="p-svg" style={{marginLeft:16}}><SppSvg sKey={k} c={isOn?'var(--moss)':'var(--soil)'}/></div>
            }
            <div className="sdp-species p-body">
              <div className="sdp-species__common p-common">{d.name}</div>
              <div className="sdp-species__latin p-sci">{d.scientific}</div>
            </div>
            <div className="p-chips">
              <div className="p-chips-row p-chips-row1">
                <div className="p-chip"><span className="p-chip-ico"><IcoTherm/></span><span className="p-chip-txt"><span className="p-chip-lbl">Temp</span><span className="p-chip-val">{d.temp_fruit}</span></span></div>
                <div className="p-chip"><span className="p-chip-ico"><IcoDrop/></span><span className="p-chip-txt"><span className="p-chip-lbl">HR</span><span className="p-chip-val">{SPP_HR[k]}</span></span></div>
                <div className="p-chip"><span className="p-chip-ico"><IcoLayers/></span><span className="p-chip-txt"><span className="p-chip-lbl">Sustrato</span><span className="p-chip-val">{d.substrate||'Paja + Madera'}</span></span></div>
              </div>
              <div className="p-chips-row p-chips-row2">
                <div className="p-chip"><span className="p-chip-txt"><span className="p-chip-lbl">pH</span><span className="p-chip-val">{d.ph_optimal.min}–{d.ph_optimal.max}</span></span></div>
                <div className="p-chip"><span className="p-chip-txt"><span className="p-chip-lbl">C:N</span><span className="p-chip-val">{d.cn_optimal.min}–{d.cn_optimal.max}</span></span></div>
                <div className="p-chip p-chip-arr" aria-hidden="true"><IcoArrow/></div>
              </div>
            </div>
            </div>
          </button>
        );
      })}
    </div>

    <div className="catalog-eyebrow" aria-hidden="true">Recetario</div>

    {/* ---- RECETARIO: recetas guardadas de la especie seleccionada ---- */}
    <section className="recetario-sect" id="recetario-panel" aria-labelledby="recetario-title">
      <div className="recetario-hdr">
        <div>
          <span className="catalog-eyebrow">Recetario</span>
          <h2 className="recetario-title" id="recetario-title">
            {focusSpp?`Recetas de ${focusSpp.name}`:'Todas las recetas guardadas'}
            <span className="recetario-count">{shown.length}</span>
          </h2>
        </div>
        {focusSpp&&(
          <div className="recetario-hdr-actions">
            <button type="button" className="recetario-act" onClick={()=>{setSKey(focusKey);setCatalogModalOpen(true);}}>Ver ficha completa →</button>
            <button type="button" className="recetario-act is-primary" onClick={()=>{setSKey(focusKey);openBuilderSubTab('formular');goTab('formular');}}>Formular con {focusSpp.name}</button>
          </div>
        )}
      </div>

      {/* Resumen de la selección activa. Las métricas vienen de #218, que las
          movió aquí desde el panel "Finanzas & Rendimiento" de la home; al
          fusionar Catálogo y Recetario pasan a seguir el filtro de especie,
          porque el costo/kg varía demasiado entre especies para que un
          promedio global signifique algo (orellana ~$640 vs shiitake ~$1.730).
          Con "Todas" seleccionado siguen siendo las cifras de cartera de #218.
          El tile de ciclo se sustituyó por EB promedio: `sch` depende de
          `schKey`, el selector de la pestaña Cronograma, y no de estas
          recetas — mostraba un dato ajeno a la especie en pantalla. */}
      {shown.length > 0 && (() => {
        const costs = shown.map(e => {
          const needsA2 = !(e.cost > 0) || e.energyCopKg == null;
          const a2 = needsA2 ? analyze(e.recipe, e.sKey, effectiveINGS) : null;
          const costIngKg = e.cost > 0 ? e.cost : (a2 ? Math.round(a2.cost) : 0);
          const eDash = e.energyCopKg != null ? e.energyCopKg : (() => {
            const tr2 = a2 ? calcTreatment(a2, e.sKey, SPP) : null;
            const col = tr2?.col || (['shiitake','lions_mane','reishi','nameko'].includes(e.sKey)?'autoclave':'thermal');
            return energyCostPerKgSeco(col, e.sKey);
          })();
          return costIngKg + eDash;
        }).filter(c => c > 0);
        const avgCostKg = costs.length > 0 ? Math.round(costs.reduce((a,b)=>a+b, 0) / costs.length) : (an?.cost ? Math.round(an.cost) : 0);
        const avgBagCost = Math.round(avgCostKg * 1.5 * 0.35);
        const ebs = shown.map(e => parseFloat(e.eb)).filter(v => v > 0);
        const avgEb = ebs.length > 0 ? Math.round(ebs.reduce((a,b)=>a+b, 0) / ebs.length) : null;
        const tiles = [
          {lbl:'Fórmulas Guardadas', val:shown.length, unit:shown.length===1?'receta':'recetas'},
          {lbl:'Costo Promedio / kg', val:'$'+avgCostKg.toLocaleString('es-CO'), unit:'COP'},
          {lbl:'Bolsa Estándar (1.5 kg)', val:'$'+avgBagCost.toLocaleString('es-CO'), unit:'COP'},
          {lbl:'EB Promedio', val:avgEb!=null?avgEb+'%':'—', unit:avgEb==null?'sin dato':(ebs.length===shown.length?'eficiencia biológica':`sobre ${ebs.length} de ${shown.length}`)},
        ];
        return (
          <div className="recetario-kpis">
            <div className="recetario-kpis-lbl">Promedios · {focusSpp?focusSpp.name:'Todas las recetas'}</div>
            <div className="recetario-kpis-grid">
              {tiles.map(t => (
                <div key={t.lbl}>
                  <div className="recetario-kpi-lbl">{t.lbl}</div>
                  <div className="recetario-kpi-val">{t.val} <span>{t.unit}</span></div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}
      <div className="recetario-filters" role="group" aria-label="Filtrar recetas por especie">
        {['all',...Object.keys(SPP)].map(k=>{
          const n=k==='all'?saved.length:(recipesBySpp[k]||[]).length;
          return(
            <button key={k} className={`cat${dashFilter===k?' on':''}`} aria-pressed={dashFilter===k} onClick={()=>{k==='all'?setDashFilter('all'):pickSpecies(k,false);}}>
              {k==='all'?'Todas':SPP[k]?.name}<span className="cat-n">{n}</span>
            </button>
          );
        })}
      </div>

      {focusSpp&&(
        <div className="sdp-ficha recetario-ficha">
          <div className="sdp-ficha__hd" style={{background:'var(--paper-0)',padding:'12px 16px',borderBottom:'1px solid var(--border-hairline)'}}>
            <div className="sdp-species">
              <div className="sdp-species__common">{focusSpp.name}</div>
              <div className="sdp-species__latin" style={{fontFamily:'var(--font-editorial)',fontStyle:'italic'}}>{focusSpp.scientific}</div>
            </div>
            <div className="sdp-plateline">{SPP_CODE[focusKey]} · Tenjo · 2.600 m</div>
          </div>
          <div style={{display:'flex',gap:16,padding:'12px 16px',alignItems:'flex-start',flexWrap:'wrap'}}>
            {IMG[focusKey]&&<div className="sdp-fig__frame recetario-ficha-img" style={{width:100,height:75}}><img src={IMG[focusKey]} alt={focusSpp.name} width="100" height="75" loading="lazy" decoding="async"/></div>}
            <div className="recetario-ficha-body" style={{flex:1,minWidth:200}}>
              <p className="ed-lede ed-drop">{focusSpp.notes}</p>
            </div>
          </div>
          <div className="sdp-ficha__ft recetario-ficha-params">
            {[
              {l:'Temp',v:focusSpp.temp_fruit},
              {l:'HR',v:SPP_HR[focusKey]},
              {l:'C:N',v:`${focusSpp.cn_optimal.min}–${focusSpp.cn_optimal.max}`},
              {l:'pH',v:`${focusSpp.ph_optimal.min}–${focusSpp.ph_optimal.max}`},
              {l:'EB',v:`${focusSpp.eb_baseline}–${focusSpp.eb_optimal}%`},
              {l:'Dificultad',v:SPP_DIFFICULTY[focusKey]||'Media'},
            ].map(x=>(
              <div key={x.l} className="sdp-ficha__cell recetario-ficha-param"><span className="sdp-ficha__k">{x.l}</span><b className="sdp-ficha__v">{x.v}</b></div>
            ))}
          </div>
        </div>
      )}

      {saved.length===0
        ?<div className="rec-empty"><div className="rec-empty-hed">No hay recetas guardadas.</div><div className="rec-empty-sub">Crear una fórmula, validar sus parámetros y guardarla aquí.</div><button type="button" className="inv-btn inv-btn-pri" onClick={()=>goTab('formular')}>Crear primera receta</button></div>
        :shown.length===0
        ?<div className="rec-empty"><div className="rec-empty-hed">Sin recetas para {focusSpp?focusSpp.name:'esta especie'}.</div><div className="rec-empty-sub">Formular una mezcla para esta especie y guardarla para verla aquí.</div><button type="button" className="inv-btn inv-btn-pri" onClick={()=>{if(focusKey)setSKey(focusKey);openBuilderSubTab('formular');goTab('formular');}}>Formular ahora</button></div>
        :(
            <div className="dash-grid">
              {shown.map(e=>{
                const s2=SPP[e.sKey];
                const band=BANDS[e.sKey]||'var(--ink-700)';
                const eb=parseFloat(e.eb)||0;
                const sc=liveScoreFor(e);
                // Costo ingredientes + tratamiento: guardado, o recalculado al vuelo con el mismo motor (analyze/calcTreatment) para recetas antiguas
                const needsA2=!(e.cost>0)||e.energyCopKg==null;
                const a2=needsA2?analyze(e.recipe,e.sKey,effectiveINGS):null;
                const costIngKg=e.cost>0?e.cost:(a2?Math.round(a2.cost):0);
                // Costo energético: guardado (recetas nuevas) o derivado del tratamiento real de la receta (recetas antiguas)
                const eDash=e.energyCopKg!=null?e.energyCopKg:(()=>{
                  const tr2=a2?calcTreatment(a2, e.sKey, SPP):null;
                  const col=tr2?.col||(['shiitake','lions_mane','reishi','nameko'].includes(e.sKey)?'autoclave':'thermal');
                  return energyCostPerKgSeco(col,e.sKey);
                })();
                const costKg=costIngKg+eDash;
                const hFactor=e.sKey==='shiitake'||e.sKey==='lions_mane'||e.sKey==='reishi'?0.40:0.35;
                return(
                  <div key={e.id} data-recipe-id={e.id} className="sdp-receta dash-card" style={{borderTopColor:band}}>
                    <div className="dash-card-top sdp-receta__hd">
                      <div className="dash-card-name" style={{fontFamily:'var(--font-editorial)',fontWeight:700}}>{e.name}</div>
                      <div className="dash-card-spp sdp-plateline">{s2?.name} · {e.date}</div>
                    </div>
                    <div className="dash-card-body">
                      <div className="dash-kv">
                        <span className="dk">EB estimada</span>
                        <span className="dv" style={{color:eb>=100?'var(--moss-500)':eb>=80?'var(--ochre-500)':'var(--coral-500)'}}>{e.eb}%</span>
                      </div>
                      {sc>0&&<div className="dash-kv">
                        <span className="dk">Score</span>
                        <span className="dv" style={{color:sc>=80?'var(--moss-500)':sc>=60?'var(--ochre-500)':'var(--coral-500)'}}>{sc}<span style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--border-soft)'}}>/100</span></span>
                      </div>}
                      <div className="dash-kv">
                        <span className="dk">C:N</span>
                        <span className="dv">{e.cn}:1</span>
                      </div>
                      <div className="dash-kv">
                        <span className="dk">Ingredientes</span>
                        <span className="dv">{e.recipe.length}</span>
                      </div>
                      {costKg>0&&(
                        <div className="dash-kv">
                          <span className="dk">Costo total/kg</span>
                          <span className="dv" style={{color:'var(--ink-900)',fontFamily:'var(--font-num)',fontSize:"var(--text-base)"}} title={`Ingredientes: $${costIngKg.toLocaleString('es-CO')} + Energía proceso: $${eDash.toLocaleString('es-CO')}`}>${costKg.toLocaleString('es-CO')} COP{eDash>0&&<span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-500)',marginLeft:4}}>+${eDash.toLocaleString()}</span>}</span>
                        </div>
                      )}
                    </div>
                    {costKg>0&&(
                      <div style={{display:'flex',gap:0,borderTop:'1px solid var(--paper-300)'}}>
                        {[{nom:'20×50',kgH:1.8},{nom:'18×35',kgH:1.0},{nom:'Punch',kgH:3.5}].map(b=>(
                          <div key={b.nom} style={{flex:1,padding:'4px 6px',borderRight:'1px solid var(--paper-300)',textAlign:'center',background:'var(--paper-50)'}}>
                            <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-micro)",color:'var(--ink-500)',marginBottom:1}}>{b.nom}</div>
                            <div style={{fontFamily:'var(--font-num)',fontSize:"var(--text-sm)",color:'var(--ink-900)',fontWeight:700}}>${Math.round(costKg*b.kgH*hFactor).toLocaleString('es-CO')}</div>
                            <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-micro)",color:'var(--ink-500)'}}>COP/bolsa</div>
                          </div>
                        ))}
                      </div>
                    )}
                    <div style={{padding:'6px 16px 10px',background:'var(--paper-50)'}}>
                      <div style={{display:'flex',flexDirection:'column',gap:4}}>
                        {e.recipe.slice(0,4).map(r=>{
                          const g=INGS.find(i=>i.id===r.id);
                          return g?(
                            <div key={r.id} style={{display:'grid',gridTemplateColumns:'1fr auto',gap:2,alignItems:'center'}}>
                              <div style={{display:'flex',justifyContent:'space-between',fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--ink-700)'}}>
                                <span>{g.name.length>18?g.name.slice(0,18)+'…':g.name}</span>
                                <span style={{fontWeight:700}}>{r.p}%</span>
                              </div>
                              <div className="sdp-receta__prop" style={{gridColumn:'1 / -1'}}><span style={{width:`${r.p}%`}}></span></div>
                            </div>
                          ):null;
                        })}
                        {e.recipe.length>4&&<span style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",color:'var(--border-soft)',padding:'1px 3px'}}>+{e.recipe.length-4} más</span>}
                      </div>
                    </div>
                    <div style={{padding:'12px 16px',fontSize:'var(--text-sm)',lineHeight:1.5}} data-trial-outcome>
                      <div>{finiteEB(e.ebReal)!=null?`EB observada: ${finiteEB(e.ebReal)}%. `:''}{describeHistory(assessHistory([e]))}</div>
                      <button type="button" className="inv-btn inv-btn-sec" style={{minHeight:44,marginTop:8}} onClick={()=>setEbRealFor(e.id)}>Registrar resultado final</button>
                    </div>
                    <div className="dash-card-foot" style={{display:'flex',gap:6}}>
                      <button type="button" className="dash-sload" style={{background:'var(--paper-0)',color:'var(--accent-olive)',border:'1px solid var(--border-hairline)',padding:'4px 10px'}} onClick={()=>{setTastingSpeciesKey(e.sKey);setShowTastingModal(true);}} title="Abrir dossier gastronómico y maridaje"><AppIcon name="wine" size={12} style={{marginRight:4}} /> Cata</button>
                      <button className="dash-sload" style={{flex:1}} onClick={()=>{loadR(e);}}>Cargar</button>
                      <button type="button" className="dash-sdel" onClick={()=>requireAdmin(delR)(e.id)} aria-label={`Eliminar receta ${e.name}`}><AppIcon name="close" size={12} /></button>
                    </div>
                  </div>
                );
              })}
            </div>
          )
      }
    </section>

    {catalogModalOpen&&sp&&(()=>{
      const det=SPP_DETAILS[sKey]||{};
      const IcoAp=()=><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"><circle cx="6" cy="5" r="3"/><path d="M2 10c0-2 1.5-3 4-3s4 1 4 3"/></svg>;
      const IcoSab=()=><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"><path d="M6 2c-2.5 0-4 1.5-4 3.5 0 3 4 5.5 4 5.5s4-2.5 4-5.5C10 3.5 8.5 2 6 2z"/></svg>;
      const IcoUso=()=><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"><path d="M2 6h8M6 2v8"/><rect x="1" y="1" width="10" height="10" rx="1"/></svg>;
      return(
      <AccessibleModal onClose={()=>setCatalogModalOpen(false)} label={`Ficha de especie: ${sp.name}`} backdropClassName="cat-modal-bg" dialogClassName="cat-modal-box">
      <button className="cat-modal-close" onClick={()=>setCatalogModalOpen(false)} title="Cerrar" aria-label="Cerrar ficha de especie"><AppIcon name="close" size={12} /></button>
      <div className="spp-info-2col" style={{margin:0}}>
        {/* LEFT: Texto + franja de parámetros + CTA */}
        <div className="spp-info-left">
          <div className="spp-info-top" style={{background:'color-mix(in oklab,var(--moss-100) 40%,var(--paper-50))'}}>
            <div className="catalog-eyebrow" style={{marginBottom:10}}>
              Ficha de especie · {SPP_CODE[sKey]} · Tenjo
            </div>
            <div className="spp-info-sci">{sp.scientific}</div>
            <h2 className="spp-info-name">{sp.name}</h2>
            <div style={{display:'flex',flexDirection:'column',gap:12,marginBottom:12,paddingBottom:12,borderBottom:'1px solid color-mix(in oklab,var(--moss-400) 20%,transparent)'}}>
              <div style={{display:'flex',gap:12}}>
                <div style={{flex:1}}>
                  <div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",fontWeight:800,letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--moss-700)',marginBottom:4}}>Característica</div>
                  <div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-base)",lineHeight:1.4,color:'var(--ink-900)'}}>{sp.notes.split('.')[0]+'.'}</div>
                </div>
              </div>
            </div>
            {det.hechos&&(
              <div style={{display:'flex',flexDirection:'column',gap:10,marginTop:4}}>
                {det.hechos.map((h,i)=>(
                  <div key={i} style={{display:'flex',gap:10,alignItems:'flex-start'}}>
                    <span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",fontWeight:700,color:'var(--coral-500)',background:'color-mix(in oklab,var(--coral-200) 40%,var(--paper-50))',border:'1px solid var(--coral-200)',borderRadius:3,padding:'2px 6px',flexShrink:0,marginTop:1,lineHeight:1.6}}>{String(i+1).padStart(2,'0')}</span>
                    <p style={{fontFamily:'var(--font-body)',fontSize:"var(--text-sm)",lineHeight:1.65,color:'var(--ink-700)',margin:0,textWrap:'pretty'}}>{h}</p>
                  </div>
                ))}
              </div>
            )}
            {(()=>{
              const diffMap={'Baja':1,'Media':2,'Alta':3,'Muy alta':4};
              const diff=diffMap[SPP_DIFFICULTY[sKey]||'Media']||2;
              const bars=[
                {lbl:'Ef. Biológica',min:sp.eb_baseline,max:sp.eb_optimal,abs:150,unit:'%',color:'var(--coral-500)'},
                {lbl:'Spawn',min:sp.spawn_rate,max:sp.spawn_rate,abs:20,unit:'%',color:'var(--moss-600)'},
                {lbl:'C:N',min:sp.cn_optimal.min,max:sp.cn_optimal.max,abs:80,unit:'',color:'var(--bark-700)'},
                {lbl:'pH',min:sp.ph_optimal.min,max:sp.ph_optimal.max,abs:10,unit:'',color:'var(--ochre-500)'},
              ];
              return(
                <div style={{marginTop:20,padding:'14px 0 2px',borderTop:'1px solid color-mix(in oklab,var(--moss-400) 30%,transparent)'}}>
                  <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:'var(--moss-700)',marginBottom:8}}>Parámetros de cultivo</div>
                  <div style={{display:'flex',flexDirection:'column',gap:5}}>
                    {bars.map(b=>{
                      const lo=Math.min(b.min,b.max)/b.abs*100;
                      const hi=Math.max(b.min,b.max)/b.abs*100;
                      const w=Math.max(hi-lo,4);
                      return(
                        <div key={b.lbl} style={{display:'flex',alignItems:'center',gap:8}}>
                          <span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",fontWeight:700,color:'var(--ink-800)',width:90,flexShrink:0}}>{b.lbl}</span>
                          <div style={{flex:1,height:5,background:'var(--paper-300)',borderRadius:3,position:'relative',overflow:'hidden'}}>
                            <div style={{position:'absolute',left:`${lo}%`,width:`${w}%`,height:'100%',background:b.color,borderRadius:3,transition:'width .5s cubic-bezier(.32,.72,.36,1)'}}></div>
                          </div>
                          <span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-700)',width:54,textAlign:'right',flexShrink:0}}>{b.min===b.max?`${b.min}${b.unit}`:`${b.min}–${b.max}${b.unit}`}</span>
                        </div>
                      );
                    })}
                    <div style={{display:'flex',alignItems:'center',gap:8}}>
                      <span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",fontWeight:700,color:'var(--ink-800)',width:90,flexShrink:0}}>Dificultad</span>
                      <div style={{flex:1,display:'flex',gap:3}}>
                        {[1,2,3,4].map(d=>(
                          <div key={d} style={{flex:1,height:5,borderRadius:3,background:d<=diff?'var(--coral-500)':'var(--paper-300)',transition:'background .3s'}}></div>
                        ))}
                      </div>
                      <span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-700)',width:54,textAlign:'right',flexShrink:0}}>{SPP_DIFFICULTY[sKey]||'Media'}</span>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

        </div>
        {/* RIGHT: Ilustración full-bleed + CTA */}
        <div className="spp-info-center" style={{display:'flex',flexDirection:'column'}}>
          <div className="spp-img-wrap" style={{flex:1,position:'relative',minHeight:320}}>
            {IMG[sKey]&&<img src={IMG[sKey]} alt={sp.name} width="520" height="390" className="spp-info-img" style={{objectPosition:'center 65%'}} loading="lazy" decoding="async"/>}
          </div>
          <div className="spp-cta-row" style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
            <span className="spp-cta-note">Dificultad: {SPP_DIFFICULTY[sKey]||'Media'}</span>
            <button type="button" onClick={()=>{setTastingSpeciesKey(sKey);setShowTastingModal(true);}} className="spp-cta" style={{background:'var(--paper-0)',color:'var(--accent-olive)',border:'1px solid var(--border-hairline)'}}><AppIcon name="wine" size={12} style={{marginRight:4}} /> Ficha de Cata</button>
            <button onClick={()=>{setCatalogModalOpen(false);openBuilderSubTab('formular');goTab('formular');}} className="spp-cta">Formular con {sp.name} →</button>
          </div>
        </div>
      </div>
      </AccessibleModal>
      );
    })()}
  </div>
  );
};
