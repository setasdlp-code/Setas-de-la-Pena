// Resumen fijo de la receta activa en el Formulador.
// El estado compartido vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const FormulatorLiveDashboard=({recipe,normMode,setNormMode,lockedIds,setLockedIds,balanceMode,setBalanceMode,isOnline,showLiveChips,setShowLiveChips,setConfirmDlg,setShowOptimizer,focusIngredientCatalog,openBuilderSubTab,histStats,sp,an,balanced,rowIssue,preparationBalanceError,tr,opt,replaceDraft,updP,remI,toggleLock})=>(
  <div className="sim-live-dashboard" id="sim-live-dash">
    {recipe.length===0 ? (
      <div>
        <div className="live-dash-bar">
          <div className="live-dash-left">
            <span className="live-dash-species" title="Aún no hay ingredientes en la receta">
              Receta activa
            </span>
            <span style={{fontFamily:'var(--font-mono)',fontSize:'11px',padding:'1px 4px',borderRadius:2,background:'rgba(77,98,53,.15)',color:'color-mix(in oklab, var(--moss-700) 80%, black)',fontWeight:700,textTransform:'uppercase'}}>
              sin ingredientes
            </span>
          </div>
        </div>
        <div className="live-dash-tray" id="bl-receta" tabIndex={-1}>
          <div className="rec-empty">
            <div className="rec-empty-hed">Sin ingredientes aún.</div>
            <div className="rec-empty-sub">Añadir insumos manualmente o generar una primera mezcla.</div>
            <div className="recipe-start-actions">
              <button type="button" className="rec-empty-action" onClick={focusIngredientCatalog}>Elegir ingredientes</button>
              <button type="button" className="rec-empty-action is-secondary" onClick={()=>{setShowOptimizer(true);openBuilderSubTab('generador');}}>Abrir Generador</button>
            </div>
          </div>
        </div>
      </div>
    ) : (()=>{
      const sm2=PERITO_STATUS[opt?.status]||PERITO_STATUS.sin_receta;
      const limiter=peritoMainLimiter(opt,an);
      const ebVal=an?blendEBWithHistory(an,histStats):0;
      const ebOpt=sp?.eb_optimal||100;
      const ebBase=sp?.eb_baseline||80;
      const ebOk=ebVal>=ebOpt;
      const ebMid=ebVal>=ebBase;
      const ebColor=ebOk?'var(--moss-700)':(ebMid?'var(--status-warn-text)':'var(--brand-accent-text)');
      const issue=rowIssue?.detail||preparationBalanceError;
      const totColor=balanced?'var(--moss-700)':'var(--brand-accent-text)';
      const totalText=Number((an?.tot||0).toFixed(2));

      return(
        <div>
          {/* Fila única ultra-compacta (~38px) */}
          <div className="live-dash-bar">
            {/* Especie y modo */}
            <div className="live-dash-left">
              <span className="live-dash-species" title="Ingredientes y evaluación de la receta activa">
                Receta activa
              </span>
              <span style={{fontFamily:'var(--font-mono)',fontSize:'11px',padding:'1px 5px',borderRadius:2,background:'rgba(77,98,53,.15)',color:'color-mix(in oklab, var(--moss-700) 80%, black)',fontWeight:700,textTransform:'uppercase',letterSpacing:'0.08em'}}>
                evaluación en vivo
              </span>
            </div>

            {/* Métricas clave en micro-píldoras */}
            <div className="live-dash-metrics">
              {/* Score Perito */}
              <button
                onClick={()=>document.getElementById('bl-perito')?.scrollIntoView({behavior:'smooth',block:'start'})}
                className="live-dash-pill"
                style={{background:sm2.bg||'var(--paper-100)',borderColor:`${sm2.badge}40`,cursor:'pointer'}}
                aria-label={`Score Perito: ${Math.round(opt?.score||0)} de 100, ${sm2.label}. Ver análisis completo`}
                title={`Score Perito: ${Math.round(opt?.score||0)}/100 · ${sm2.label}\nClick para ver análisis completo`}>
                <IconTarget size={11} color={sm2.badge} />
                <span style={{color:sm2.badge,fontWeight:800}}>{Math.round(opt?.score||0)}</span>
              </button>

              {/* EB */}
              <div className="live-dash-pill" title={`Eficiencia Biológica Estimada: ${Math.round(ebVal)}% (Meta: ${ebOpt}%)`}>
                <span className="live-dash-pill-label">EB estimada</span>
                <span style={{color:ebColor}}>{Math.round(ebVal)}%</span>
              </div>

              {/* Masa Total % */}
              <div
                className="live-dash-pill"
                style={{background:balanced?'rgba(77,98,53,.08)':'rgba(168,67,42,.08)',borderColor:`${totColor}40`}}
                title={issue||`Balance de masa: ${totalText}% (ideal 100%)`}>
                <span style={{color:totColor,display:'inline-flex',alignItems:'center',gap:3}}>
                  {totalText}%
                  {balanced ? <IconCheck size={10} color={totColor} /> : <IconAlert size={10} color={totColor} />}
                </span>
              </div>
            </div>

            <div className="live-dash-context" aria-label="Indicadores de composición y costo de catálogo">
              <LiveRangeBand label="C:N" value={an?.cn} min={sp?.cn_optimal?.min} max={sp?.cn_optimal?.max} ideal={sp?.cn_optimal?.ideal} scaleMin={10} scaleMax={90} digits={1}/>
              <LiveRangeBand label="N" unit="%" value={an?.avgN} min={sp?.n_optimal?.min} max={sp?.n_optimal?.max} ideal={sp?.n_optimal?.ideal} scaleMin={0} scaleMax={3.5} digits={2}/>
              <LiveRangeBand label="pH" value={an?.avgPh} min={sp?.ph_optimal?.min} max={sp?.ph_optimal?.max} scaleMin={4} scaleMax={9} digits={1}/>
              <span className="live-dash-cost">Catálogo <b>${an?.cost!=null?Math.round(an.cost).toLocaleString('es-CO'):'—'}</b>/kg seco</span>
            </div>

            {/* Región viva para lectores de pantalla: anuncia cambios de estado
                que hoy solo se comunican por color (score/EB/balance de masa). */}
            <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
              {`Score Perito ${Math.round(opt?.score||0)} de 100, ${sm2.label}. `}
              {`Eficiencia biológica estimada ${Math.round(ebVal)} por ciento${ebOk?', meta alcanzada':(ebMid?', por debajo de la meta':', por debajo de la línea base')}. `}
              {issue||`Balance de masa ${totalText} por ciento${balanced?', correcto':', requiere ajuste al 100 por ciento'}.`}
            </div>

            {/* Acciones compactas */}
            <div className="live-dash-actions">
              <button
                onClick={()=>setShowLiveChips(!showLiveChips)}
                className="live-dash-btn live-dash-recipe-toggle"
                style={{background:showLiveChips?'var(--paper-300)':'var(--paper-100)'}}
                aria-label={`${recipe.length} insumos en receta. ${showLiveChips?'Ocultar receta editable':'Ver y editar receta'}`}
                aria-expanded={showLiveChips}
                aria-controls="bl-receta"
                title={showLiveChips?'Ocultar receta editable':'Ver y editar receta'}>
                <IconRecipe size={11} color="var(--ink-700)" />
                <span>{recipe.length}</span>
                {showLiveChips ? <IconChevronUp size={9} color="var(--ink-700)" /> : <IconChevronDown size={9} color="var(--ink-700)" />}
              </button>

            </div>
          </div>

          {/* Bandeja expandible: receta editable, gauges de balance e hipervínculos */}
          {(
            <div className="live-dash-tray" id="bl-receta" hidden={!showLiveChips} tabIndex={-1}
              aria-describedby={issue?'recipe-composition-issue':undefined}>
              {/* Sub-navegación rápida */}
              <div className="live-dash-secondary-nav">
                <div className="live-dash-jumps">
                  {[
                    {id:'bl-ingredientes',l:'Insumos',icon:IconSprout},
                    {id:'bl-receta',l:'Receta',icon:IconRecipe},
                    {id:'bl-perito',l:'Perito',icon:IconTarget},
                    {id:'bl-batch',l:'Lote',icon:IconBox},
                    ...(tr?[{id:'bl-tratamiento',l:'Tratamiento',icon:IconFlame}]:[]),
                  ].map(s=>{
                    const IconComp=s.icon;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        className="live-dash-jump"
                        onClick={()=>{const target=document.getElementById(s.id);if(target?.tagName==='DETAILS')target.open=true;target?.scrollIntoView({behavior:'smooth',block:'start'});}}>
                        <IconComp size={11} color="var(--ink-600)" />
                        <span>{s.l}</span>
                      </button>
                    );
                  })}
                </div>
                <div className={`offline-status-chip ${isOnline?'is-online':'is-offline'}`} style={{fontSize:'11px',padding:'2px 6px'}}>
                  <span className="offline-status-dot"></span>
                  <span>{isOnline ? 'En línea' : 'Sin conexión'}</span>
                </div>
              </div>

              {/* Observación perito si aplica */}
              {limiter&&(
                <div className="live-dash-limiter" style={{marginBottom:6,padding:'3px 8px',background:sm2.bg||'var(--paper-100)',borderRadius:2,fontSize:'11px',fontFamily:'var(--font-mono)',color:sm2.txt,display:'flex',alignItems:'center',justifyContent:'space-between',gap:6}}>
                  <span style={{display:'inline-flex',alignItems:'center',gap:5}}>
                    <IconAlert size={11} color={sm2.txt} />
                    <span>{limiter}</span>
                  </span>
                  <button onClick={()=>document.getElementById('bl-perito')?.scrollIntoView({behavior:'smooth',block:'start'})} style={{background:'none',border:'none',color:sm2.txt,fontWeight:700,fontSize:'11px',cursor:'pointer',textDecoration:'underline'}}>Ver dictamen</button>
                </div>
              )}

              <details className="recipe-edit-options" data-testid="recipe-edit-options">
                <summary>Opciones de edición{normMode?' · Auto-ajustar activo':''}</summary>
                <div className="recipe-edit-options-body">
                  <label className="recipe-balance-strategy">
                    <span>Estrategia al balancear 100%</span>
                    <select name="balanceStrategy" aria-label="Estrategia de balanceo" className="bal-mode" value={balanceMode} onChange={e=>setBalanceMode(e.target.value)}>
                      <option value="proportional">Proporcional</option>
                      <option value="equal">Igualando</option>
                      <option value="last">Al último</option>
                    </select>
                  </label>
                  <p>El botón de siguiente paso aplica esta estrategia y respeta los porcentajes bloqueados.</p>
                  <button type="button" className={`tog${normMode?' on':''}`} aria-pressed={normMode} onClick={()=>setNormMode(!normMode)}>Auto-ajustar al editar</button>
                  <p>Al cambiar un porcentaje, redistribuye los demás proporcionalmente sin cambiar los bloqueados.</p>
                  <button type="button" className="tog" onClick={()=>setConfirmDlg({title:'Limpiar receta',msg:'¿Limpiar la receta activa? Se perderán los ingredientes y porcentajes actuales.',danger:true,confirmLabel:'Limpiar',onConfirm:()=>replaceDraft([],{lockedIds:[]})})}>Limpiar receta</button>
                </div>
              </details>

              {/* Receta editable: ingredientes con % ajustable, lock y remove */}
              {issue&&!rowIssue?.ingredientId&&<p className="recipe-composition-issue" id="recipe-composition-issue">{issue}</p>}
              <div style={{border:'1px solid var(--paper-300)'}}>
                {recipe.map(r=>{const g=INGS.find(i=>i.id===r.id);if(!g) return null;const isLocked=lockedIds.includes(r.id);
                  const invalid=rowIssue?.ingredientId===r.id;
                  const gName=(g.name||'').toLowerCase();
                  const roleMatch=(it)=>{
                    const txt=(it.action||'').replace(/<[^>]+>/g,'').toLowerCase();
                    if(txt.includes(gName)) return true;
                    const isCarbBase=g.role==='base_carbono', isNSupp=g.role==='suplemento_n'||g.n>=1.5;
                    if((it.icon==='↓C:N'||it.icon==='↑N')&&isNSupp) return true;
                    if((it.icon==='↑C:N'||it.icon==='↓N')&&isCarbBase) return true;
                    return false;
                  };
                  const rowFlag=(recipe.length>0&&opt?.items)?(opt.items.find(it=>it.priority==='critical'&&roleMatch(it))||opt.items.find(it=>it.priority==='warning'&&roleMatch(it))):null;
                  return(
                  <div key={r.id} className={`rec-row${isLocked?' rec-locked':''}${!balanced&&!isLocked?' is-adjustable':''}`} style={{display:'flex',alignItems:'center',gap:6,padding:'6px 10px',borderBottom:'1px solid var(--paper-300)',flexWrap:'wrap'}}>
                    <button type="button" className={`lock-btn mix-lock-btn${isLocked?' on':''}`} onClick={()=>toggleLock(r.id)}
                      aria-describedby={invalid&&isLocked?'recipe-composition-issue':undefined}
                      aria-label={isLocked?`Desbloquear porcentaje de ${g?.name||''}`:`Fijar porcentaje de ${g?.name||''}`} title={isLocked?'Desbloquear (incluir en auto-ajuste)':'Fijar este % (excluir del auto-ajuste)'} style={{flexShrink:0}}>
                      <span aria-hidden="true">{isLocked?'●':'○'}</span>
                    </button>
                    <div style={{flex:'1 1 100px',minWidth:0,display:'flex',alignItems:'center',gap:4}} title={`${g.name} · C:N ${g.cn||'—'} · N ${g.n||'—'}%${rowFlag?` · ${rowFlag.label}`:''}`}>
                      <span style={{fontSize:"var(--text-sm)",fontWeight:500,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{g.name}</span>
                      {rowFlag&&<span aria-hidden="true" style={{color:rowFlag.priority==='critical'?'var(--coral-500)':'var(--status-warn-text)',fontWeight:700,fontSize:"var(--text-xs)",flexShrink:0,display:'inline-flex',alignItems:'center'}}><AppIcon name="alert" size={11} color="currentColor" /></span>}
                      <span className="sr-only">C:N {g.cn||'—'} · N {g.n||'—'}%{rowFlag?`, ${rowFlag.label}`:''}</span>
                    </div>
                    <div className="mix-steppers" role="group" aria-label={`Ajustar porcentaje de ${g.name}`}>
                      {[-5,-1].map(delta=><button key={delta} type="button" className="mix-step-btn" disabled={isLocked||Number(r.p)<=0} onClick={()=>updP(r.id,Math.max(0,Math.min(100,(parseFloat(r.p)||0)+delta)))}>{delta}%</button>)}
                      <label className="mix-number-wrap">
                        <span className="sr-only">Porcentaje de {g.name}</span>
                        <input type="number" min="0" max="100" step=".5" inputMode="decimal" required value={r.p} onChange={e=>!isLocked&&updP(r.id,parseFloat(e.target.value)||0)} readOnly={isLocked}
                          aria-invalid={invalid||undefined} aria-describedby={invalid?'recipe-composition-issue':undefined}
                          aria-label={`Porcentaje de ${g?.name||'ingrediente'} (numérico)`} data-ingredient-id={r.id} className="rec-pct-input mix-num-input"/>
                        <span aria-hidden="true">%</span>
                      </label>
                      {[1,5].map(delta=><button key={delta} type="button" className="mix-step-btn" disabled={isLocked||Number(r.p)>=100} onClick={()=>updP(r.id,Math.max(0,Math.min(100,(parseFloat(r.p)||0)+delta)))}>+{delta}%</button>)}
                    </div>
                    <button type="button" className="rem mix-remove-btn" onClick={()=>{remI(r.id);setLockedIds(l=>l.filter(x=>x!==r.id));}} aria-label={`Quitar ${g?.name||'ingrediente'} de la receta`} style={{flexShrink:0}}><AppIcon name="close" size={12} /></button>
                    {invalid&&<p className="recipe-composition-issue" id="recipe-composition-issue">{issue}</p>}
                  </div>
                );})}
              </div>
              {an&&<div className={`tbar ${balanced?'ok':(rowIssue||an.tot<EB_PENALTY_BALANCE_BAND.min||an.tot>EB_PENALTY_BALANCE_BAND.max)?'err':'warn'}`}><span>Total</span><span style={{fontWeight:600}}>{formatRecipeTotal(an.tot)}% / 100%</span></div>}
              {normMode&&recipe.length>0&&(
                <div className="norm-bar">
                  <span>⇌</span>
                  <span>Auto-ajustar activo — al cambiar un %, los demás se reescalan proporcionalmente</span>
                  {lockedIds.length>0&&<span style={{marginLeft:'auto',opacity:.8}}>● {lockedIds.length} fijado{lockedIds.length!==1?'s':''}</span>}
                </div>
              )}
            </div>
          )}
        </div>
      );
    })()}
  </div>
);
