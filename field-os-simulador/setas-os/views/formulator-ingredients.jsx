// Selección de ingredientes del Formulador.
// El estado compartido vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const FormulatorIngredients=({hasPickedSpecies,sKey,recipe,search,setSearch,cat,setCat,goTab,priceOverrides,setPriceOverrides,showPrices,setShowPrices,pantryIds,setPantryIds,showCompatOnly,setShowCompatOnly,disabledIngIds,toggleDisabledIng,justAddedIds,flashAdded,usePantry,groupByRole,setGroupByRole,collapsedRoles,toggleRoleCollapse,setAllRoleGroups,setInvTab,effectiveINGS,fings,visibleIngredients,showRoleGroups,hasIngredientViewFilters,resetIngredientView,sp,stockMap,formularConStockBodega,addI})=>(
  <div className="panel" id="bl-ingredientes">
    <div className="ingredient-section-head">
      <div>
        <span className="ingredient-section-eyebrow">Paso 03 · Selección manual</span>
        <h2>Ingredientes</h2>
        <p>Buscar por nombre o etiqueta y agregar los insumos a la receta.</p>
      </div>
      <span className="ingredient-section-count" aria-live="polite">
        {visibleIngredients.length} de {effectiveINGS.length}
      </span>
    </div>
    <div className="ingredient-search-controls">
      <label className="ingredient-search-field">
        <span>Buscar ingrediente</span>
        <input name="ingredientSearch" type="search" className="search" aria-label="Buscar ingrediente o etiqueta" autoComplete="off" placeholder="Ej. aserrín, paja, calcio…" value={search} onChange={e=>setSearch(e.target.value)}/>
      </label>
      {search.length>0&&<button type="button" className="cat" onClick={()=>{setSearch('');document.querySelector('#bl-ingredientes input[name="ingredientSearch"]')?.focus();}}>Limpiar búsqueda</button>}
      <button type="button" className={`cat${showCompatOnly?' on':''}`} aria-pressed={showCompatOnly} disabled={!hasPickedSpecies} onClick={()=>setShowCompatOnly(v=>!v)} title={hasPickedSpecies?`Compatibles con ${sp.name}`:'Seleccionar una especie para filtrar compatibilidad'}>Solo compatibles</button>
    </div>
      <div className="bodega-bar" title="Abrir bodega / inventario">
      <button
        type="button"
        onClick={()=>goTab('inventario')}
        style={{display:'flex',alignItems:'center',gap:'inherit',flex:1,minWidth:0,background:'none',border:'none',padding:0,margin:0,font:'inherit',color:'inherit',textAlign:'left',cursor:'pointer'}}
      >
        <span className="bodega-bar-icon" aria-hidden="true" style={{color:pantryIds.length>0?'var(--accent-olive)':'var(--border-soft)',display:'flex',alignItems:'center'}}><IcoBox color={pantryIds.length>0?'var(--accent-olive)':'var(--border-soft)'}/></span>
        <div style={{flex:1,minWidth:0}}>
          <div className="bodega-bar-title">{pantryIds.length>0?pantryIds.length+' ingredientes en bodega':'Bodega vacía — sin stock registrado'}</div>
          {pantryIds.length>0&&<div className="bodega-bar-sub">{Object.values(stockMap).reduce((a,b)=>a+b,0).toFixed(1)} kg disponibles</div>}
        </div>
      </button>
      <div className="bodega-bar-right" style={{display:'flex',gap:6,alignItems:'center'}}>
        <button
          type="button"
          className="inv-btn inv-btn-pri inv-btn-sm"
          style={{display:'flex',alignItems:'center',gap:5,fontSize:11,padding:'5px 10px',whiteSpace:'nowrap'}}
          onClick={e=>{e.stopPropagation();formularConStockBodega();}}
          title="Formular automáticamente la mejor receta usando exclusivamente el stock disponible en bodega"
        >
          <AppIcon name="pantry" size={13} color="var(--paper-50)" /> Formular con Stock
        </button>
        <button className="bodega-bar-refresh" onClick={e=>{e.stopPropagation();goTab('inventario');}} title="Actualizar stock" aria-label="Actualizar stock">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a9 9 0 1 1-2.6-6.4M21 4v5h-5"/></svg>
        </button>
      </div>
    </div>
    {usePantry&&pantryIds.length>0&&(
      <div className="pantry-grid" style={{marginBottom:8}}>
        {pantryIds.slice(0,12).map(id=>{const g=INGS.find(i=>i.id===id);const kg=stockMap[id]||0;return g?(
          <button key={id} type="button" className="pantry-chip on" style={{borderColor:INGS.find(i=>i.id===id)?.cs?.includes(sKey)?'var(--moss-500)':undefined,background:INGS.find(i=>i.id===id)?.cs?.includes(sKey)?'color-mix(in oklab,var(--moss-500) 10%,var(--paper-50))':undefined}} title={INGS.find(i=>i.id===id)?.cs?.includes(sKey)?'Compatible con '+sp.name:undefined} aria-label={`Quitar ${g.name} de bodega`} onClick={()=>setPantryIds(prev=>prev.filter(x=>x!==id))}>{INGS.find(i=>i.id===id)?.cs?.includes(sKey)&&<span aria-hidden="true" style={{display:'inline-block',width:6,height:6,borderRadius:'50%',background:'var(--moss-500)',marginRight:4,verticalAlign:'middle',marginTop:-1}}/>}{g.name.length>18?g.name.slice(0,18)+'…':g.name}{kg>0&&<span className="pantry-chip-kg">{kg.toFixed(1)} kg</span>}<span aria-hidden="true" style={{display:'inline-flex',alignItems:'center',marginLeft:4}}><AppIcon name="close" size={10} /></span></button>
        ):null;})}
        {pantryIds.length>12&&<span className="pantry-chip" style={{opacity:0.5}}>+{pantryIds.length-12} más</span>}
      </div>
    )}
    <details className="ingredient-options" data-testid="ingredient-options">
      <summary>Más opciones{cat!=='all'?` · ${CATS[cat]}`:''}{showPrices?' · Precios abiertos':''}</summary>
      <div className="ingredient-options-body">
        <div className="cats" role="group" aria-label="Filtrar por categoría">
          {Object.entries(CATS).map(([k,l])=><button type="button" key={k} data-cat={k} className={`cat${cat===k?' on':''}`} aria-pressed={cat===k} onClick={()=>setCat(k)}>{l}</button>)}
        </div>
        <div className="ingredient-option-actions">
          <button type="button" className={`cat${groupByRole?' on':''}`} aria-pressed={groupByRole} onClick={()=>setGroupByRole(g=>!g)}>Agrupar por función</button>
          {showRoleGroups&&<button type="button" className="cat" onClick={()=>setAllRoleGroups(false)}>Expandir grupos</button>}
          {showRoleGroups&&<button type="button" className="cat" onClick={()=>setAllRoleGroups(true)}>Colapsar grupos</button>}
      <button className={`tog${showPrices?' on':''}`} aria-pressed={showPrices} onClick={()=>setShowPrices(!showPrices)} title="Editar precios por kg" style={{flexShrink:0,whiteSpace:'nowrap'}}>Precios</button>
        </div>
    {showPrices&&(
      <div style={{border:'1px solid var(--border-soft)',marginBottom:10,background:'var(--paper-50)'}}>
        <div style={{padding:'7px 12px',background:'var(--paper-200)',borderBottom:'1px solid var(--border-soft)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <span style={{fontFamily:"var(--font-body)",fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-700)',fontWeight:700}}>Precios por kg (COP) — se guardan localmente</span>
          {Object.keys(priceOverrides).length>0&&(
            <button onClick={()=>{setPriceOverrides({});try{removeLocal('setas_prices_v1');}catch(e){}}} style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",padding:'3px 8px',border:'1px solid var(--coral-500)',background:'none',color:'var(--coral-500)',cursor:'pointer'}}>Restaurar todo</button>
          )}
        </div>
        <div>
          {fings.filter(g=>g.cn>0||g.cost>0).map(ing=>{
            const isEdited=priceOverrides[ing.id]!==undefined;
            const orig=INGS.find(i=>i.id===ing.id)?.cost||0;
            return(
              <div key={ing.id} className="price-row">
                <div>
                  <div style={{fontSize:"var(--text-base)",fontWeight:500,color:'var(--ink-900)'}}>{ing.name}</div>
                  {isEdited&&<div style={{fontSize:"var(--text-sm)",color:'var(--ink-700)',fontFamily:"var(--font-mono)",fontWeight:500}}>Orig: ${orig}/kg</div>}
                </div>
                <input name={`ingredientPrice-${ing.id}`} type="number" min="0" step="100" inputMode="numeric" required
                  aria-label={`Precio ${ing.name} por kg`}
                  className={`price-inp${isEdited?' edited':''}`}
                  value={ing.cost}
                  onChange={e=>{
                    const v=Math.max(0,parseInt(e.target.value)||0);
                    const n={...priceOverrides,[ing.id]:v};
                    setPriceOverrides(n);
                    try{writeLocal('setas_prices_v1',JSON.stringify(n));}catch(err){}
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
    )}
      </div>
    </details>
    <div className="ingredient-view-toolbar">
      <span role="status" aria-live="polite" aria-atomic="true">{visibleIngredients.length} ingrediente{visibleIngredients.length===1?'':'s'} · {usePantry?'Bodega':'Catálogo'}{cat!=='all'?` · ${CATS[cat]}`:''}{showCompatOnly?` · Compatibles con ${sp.name}`:''}</span>
      <div>{hasIngredientViewFilters&&<button type="button" onClick={resetIngredientView}>Restablecer vista</button>}</div>
    </div>
    <div className={`ing-list${showRoleGroups?' is-grouped':' is-simple'}`}>
      {(()=>{
        const base=visibleIngredients;
        if(usePantry&&pantryIds.length===0){
          return <button type="button" className="ingredient-empty-action" onClick={()=>{goTab('inventario');setInvTab('compra');}}><strong>Bodega sin ingredientes disponibles.</strong><span>Registrar una compra o cambiar el origen a “Catálogo”.</span></button>;
        }
        if(base.length===0){
          return <div className="ingredient-no-results" role="status"><strong>No hay ingredientes para esta vista.</strong><span>Probar otra búsqueda o restablecer los filtros.</span><button type="button" onClick={resetIngredientView}>Restablecer vista</button></div>;
        }

        const renderIngRow=(ing)=>{
          const inR=recipe.find(r=>r.id===ing.id);
          const inPantry=pantryIds.includes(ing.id);
          const isCompat=ing.cs&&ing.cs.includes(sKey);
          return(
            <div key={ing.id} className={`ing-card-item${justAddedIds.includes(ing.id)?' ing-row-flash':''}`} style={{display:'flex',flexDirection:'column',opacity:disabledIngIds.includes(ing.id)?0.42:1,transition:'opacity .15s'}}>
              <div style={{position:'relative'}}>
                <IngredientItem ing={ing} onAdd={ing=>{if(!recipe.find(r=>r.id===ing.id)){addI(ing.id);flashAdded(ing.id);}}} stockKg={stockMap[ing.id]||0} isCompat={isCompat} spName={sp?.name}/>
                {ing.compositionStatus==='estimated'&&<small>Composición estimada · compatibilidad por analogía · pendiente de piloto</small>}
                {inPantry&&isCompat&&<div title="En bodega y compatible con esta especie" style={{position:'absolute',left:4,top:'50%',transform:'translateY(-50%)',width:7,height:7,borderRadius:'50%',background:'var(--moss-500)',boxShadow:'0 0 0 2px var(--paper-50)'}}/>}
              </div>
              <div style={{display:'flex',justifyContent:'flex-end',alignItems:'center',gap:6,padding:'4px 4px 6px'}}>
                <button className="qa-mini-btn" onClick={e=>{e.stopPropagation();toggleDisabledIng(ing.id);}}
                  title={disabledIngIds.includes(ing.id)?'Volver a usar en las sugerencias del Perito':'Excluir de las sugerencias del Perito'}
                  aria-label={disabledIngIds.includes(ing.id)?`Volver a usar ${ing.name} en las sugerencias del Perito`:`Excluir ${ing.name} de las sugerencias del Perito`}
                  style={{width:'clamp(13px,3vw,15px)',height:'clamp(13px,3vw,15px)',borderRadius:'50%',background:disabledIngIds.includes(ing.id)?'var(--coral-500)':'var(--border-soft)',color:disabledIngIds.includes(ing.id)?'var(--paper-0)':'rgba(26,20,16,.5)',border:'none',cursor:'pointer',fontSize:'clamp(7px,1.5vw,8px)',lineHeight:1,display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,flexShrink:0}}>
                  {disabledIngIds.includes(ing.id)?'⊘':'–'}
                </button>
                <span aria-hidden="true" style={{width:1,alignSelf:'stretch',minHeight:13,background:'var(--border-soft)',flexShrink:0}}/>
                <button className="qa-mini-btn" onClick={e=>{e.stopPropagation();setPantryIds(prev=>inPantry?prev.filter(x=>x!==ing.id):[...prev,ing.id]);}}
                  title={inPantry?'Quitar de bodega':'Agregar a bodega'}
                  aria-label={inPantry?`Quitar ${ing.name} de bodega`:`Agregar ${ing.name} a bodega`}
                  style={{width:'clamp(13px,3vw,15px)',height:'clamp(13px,3vw,15px)',borderRadius:'50%',background:inPantry?'var(--moss-500)':'var(--border-soft)',color:inPantry?'var(--paper-0)':'rgba(26,20,16,.5)',border:'none',cursor:'pointer',lineHeight:1,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                  <IcoBox color="currentColor" size={8}/>
                </button>
                {!inR&&(
                  <button className={'qa-mini-btn qa-add-btn'+(justAddedIds.includes(ing.id)?' qa-pulse':'')} onClick={e=>{e.stopPropagation();addI(ing.id);flashAdded(ing.id);}}
                    title="Agregar a receta"
                    aria-label={`Agregar ${ing.name} a la receta`}
                    style={{width:'clamp(13px,3vw,15px)',height:'clamp(13px,3vw,15px)',borderRadius:'50%',background:'var(--coral-500)',color:'var(--paper-0)',border:'none',cursor:'pointer',fontSize:'clamp(8px,1.8vw,9px)',lineHeight:1,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                    +
                  </button>
                )}
              </div>
            </div>
          );
        };

        if(!showRoleGroups){
          return base.map(renderIngRow);
        }

        const ROLE_GROUPS=[
          {
            key:'base_carbono',
            label:'Bases de Carbono',
            icon:IconSeed,
            desc:'Estructura primaria de lignina y celulosa (60–85% de la receta)',
            primary:g=>g.role==='base_carbono',
            fallback:g=>g.cat==='base'||g.cn>=40
          },
          {
            key:'suplemento_n',
            label:'Suplementos Nitrogenados',
            icon:IconNut,
            desc:'Aporte de proteína y arranque micelial (5–20% máx según especie)',
            primary:g=>g.role==='suplemento_n'||g.role==='suplemento_medio',
            fallback:g=>g.n>=1.4
          },
          {
            key:'aditivo',
            label:'Minerales y Tampones de pH',
            icon:IconScale,
            desc:'Estabilizadores de acidez, calcio y estructura (1–4%)',
            primary:g=>!!g.role?.startsWith('aditivo_'),
            fallback:g=>g.cat==='adit'||g.cn===0
          },
          {
            key:'aireador',
            label:'Aireadores y Estructurantes',
            icon:IconWind,
            desc:'Porosidad y difusión de oxígeno gaseoso',
            primary:g=>g.role==='aireador',
            fallback:g=>g.cat==='trop'||g.cat==='circ'
          },
          {
            key:'otro',
            label:'Otros Insumos',
            icon:IconSprout,
            desc:'Ingredientes complementarios aún no clasificados en los roles anteriores',
            primary:()=>false,
            fallback:()=>true
          }
        ];

        // Dos pasadas: el rol explícito del catálogo siempre gana sobre las
        // heurísticas de cat/cn — evita que un insumo con role='aireador' pero
        // cn===0 (o similar solape) caiga en el grupo equivocado solo por el
        // orden en que se evalúan los grupos.
        const roleAssignment={};
        ROLE_GROUPS.forEach(grp=>{
          base.forEach(g=>{ if(!roleAssignment[g.id]&&grp.primary(g)) roleAssignment[g.id]=grp.key; });
        });
        ROLE_GROUPS.forEach(grp=>{
          base.forEach(g=>{ if(!roleAssignment[g.id]&&grp.fallback(g)) roleAssignment[g.id]=grp.key; });
        });

        return ROLE_GROUPS.map(grp=>{
          const grpIngs=base.filter(g=>roleAssignment[g.id]===grp.key);
          if(grpIngs.length===0) return null;
          const isCollapsed=collapsedRoles[grp.key];
          const compatCount=grpIngs.filter(g=>g.cs&&g.cs.includes(sKey)).length;

          return(
            <section key={grp.key} className={`role-group-box${isCollapsed?' is-collapsed':''}`}>
              <button
                type="button"
                className="role-group-hdr"
                onClick={()=>toggleRoleCollapse(grp.key)}
                aria-expanded={!isCollapsed}
                aria-controls={`role-group-${grp.key}`}>
                <div className="role-group-heading">
                  <span className="role-group-icon" aria-hidden="true"><grp.icon size={18}/></span>
                  <div>
                    <div className="role-group-title">
                      {grp.label} <span>({grpIngs.length})</span>
                    </div>
                    <div className="role-group-desc">{grp.desc}</div>
                  </div>
                </div>
                <div className="role-group-summary">
                  <span className="role-group-compatible">
                    {compatCount} compatible{compatCount===1?'':'s'}
                  </span>
                  <span className="role-group-chevron" aria-hidden="true">⌄</span>
                </div>
              </button>
              <div id={`role-group-${grp.key}`} className="role-group-content" hidden={isCollapsed}>
                {grpIngs.map(renderIngRow)}
              </div>
            </section>
          );
        });
      })()}
    </div>
  </div>
);
