// Escenarios · Comparar: mezcla gradual entre dos recetas.
// El estado vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const RecipeMorphPanel=({sKey,recipe,lockedIds,optTarget,optResults,optProfile,setNoticeDlg,peritoInventoryLoaded,morphTargetRecipe,morphAlpha,setMorphAlpha,openBuilderSubTab,effectiveINGS,sp,an,peritoEvaluate,opt,commitDraftEdit})=>{
  const sameSpecies = (morphTargetRecipe?.species || optTarget) === sKey;
  const activeCandidate = !sameSpecies ? [] : morphTargetRecipe?.rows || (optResults && optResults[optProfile] && optResults[optProfile][0]?.recipe) || [];
  const hasCandidate = activeCandidate && activeCandidate.length > 0;
  const hasBase = recipe && recipe.length > 0;
  const morphedRec = (hasBase && hasCandidate && engineMorphRecipes)
    ? engineMorphRecipes(recipe, activeCandidate, morphAlpha, lockedIds)
    : (recipe || []);
  // Mismo evaluador que el veredicto: con α=0 el score morfeado es
  // el del Perito, y cada mezcla usa sus propios objetivos.
  const evalMorph = (hasBase && hasCandidate) ? peritoEvaluate(morphedRec) : null;
  const anMorph = (hasBase && hasCandidate) ? (evalMorph?.an || null) : an;
  const scoreMorphObj = evalMorph ? evalMorph.scoreObj : opt;
  const scoreMorph = Math.round(scoreMorphObj?.score || 0);

  const trajectoryAnalysis = (hasBase && hasCandidate && engineAnalyzeMorphTrajectory)
    ? engineAnalyzeMorphTrajectory({
        recipeA: recipe,
        recipeB: activeCandidate,
        lockedIds,
        species: sp,
        analyzeFn: (r) => peritoEvaluate(r)?.an || null,
        requestedAlpha: morphAlpha,
      })
    : null;
  const isMorphFeasible = trajectoryAnalysis ? trajectoryAnalysis.isFeasibleAtRequestedAlpha : true;

  return (
    <section className="panel perito-morph-panel" style={{background:'var(--paper-50)',border:'1.5px solid var(--border-soft)',marginBottom:24,padding:20,borderRadius:'var(--r-md)'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:14,paddingBottom:10,borderBottom:'1px solid var(--border-soft)',flexWrap:'wrap',gap:12}}>
        <div>
          <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:'var(--text-micro)',letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:'var(--slate-700)'}}>
            Mezcla gradual entre dos recetas
          </div>
          <h2 style={{fontFamily:'var(--font-display)',fontSize:'var(--sim-text-lg)',fontWeight:700,color:'var(--ink-900)',margin:'2px 0 0'}}>
            <AppIcon name="scale" size={13} style={{marginRight:4}} /> Comparar y mezclar recetas
          </h2>
        </div>
      </div>

      {(!hasBase || !hasCandidate)?(
        <div style={{padding:'16px 20px',background:'var(--paper-100)',borderRadius:'var(--sim-r-sm)',fontFamily:'var(--font-mono)',fontSize:'var(--text-sm)',color:'var(--ink-600)'}}>
          {!hasBase
            ? 'Agregar ingredientes a la Mesa de Mezcla para comenzar la hibridación.'
            : !sameSpecies ? 'Comparación incompleta. Vuelve a elegir una alternativa para la especie activa.'
            : 'Calcular Escenarios o usar «Comparar» en una sugerencia del Perito para mezclar recetas.'}
        </div>
      ):(
        <div>
          <DraftComparison left={recipe} right={activeCandidate} evaluate={peritoEvaluate}
            ings={effectiveINGS} sKey={sKey} inventoryLoaded={peritoInventoryLoaded}/>
          {!isMorphFeasible&&trajectoryAnalysis&&(
            <div style={{margin:'0 0 14px',padding:'10px 14px',borderRadius:'var(--sim-r-sm)',background:'color-mix(in srgb, var(--status-error) 8%, transparent)',border:'1px solid color-mix(in srgb, var(--status-error) 30%, transparent)',fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)',color:'var(--status-error)'}}>
              <b><AppIcon name="alert" size={13} color="var(--status-error)" style={{marginRight:4}} /> Esta mezcla ({(morphAlpha*100).toFixed(0)} % de la candidata) no cumple los criterios agronómicos:</b> {trajectoryAnalysis.requestedViolations?.join(', ')}
              {trajectoryAnalysis.feasibleInterval&&(
                <div style={{marginTop:4,color:'var(--ink-800)'}}>
                  → Mezclas que sí cumplen para esta especie: <b>entre {(trajectoryAnalysis.feasibleInterval[0]*100).toFixed(0)} % y {(trajectoryAnalysis.feasibleInterval[1]*100).toFixed(0)} % de la candidata</b>
                </div>
              )}
            </div>
          )}
          <div style={{margin:'14px 0 20px',background:'var(--paper-100)',padding:16,borderRadius:'var(--sim-r-sm)',border:'1px solid var(--border-soft)'}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',marginBottom:8}}>
              <span style={{fontFamily:'var(--font-body)',fontWeight:700,fontSize:'var(--text-sm)',color:'var(--ink-900)'}}>
                Receta Activa en Mesa ({(100 - morphAlpha * 100).toFixed(0)}%)
              </span>
              <span style={{fontFamily:'var(--font-mono)',fontWeight:800,fontSize:'var(--text-md)',color:isMorphFeasible?'var(--moss-800)':'var(--status-error)'}}>
                {(morphAlpha*100).toFixed(0)} % candidata {!isMorphFeasible?'(fuera de criterio)':''}
              </span>
              <span style={{fontFamily:'var(--font-body)',fontWeight:700,fontSize:'var(--text-sm)',color:'var(--ink-900)'}}>
                Receta candidata ({(morphAlpha * 100).toFixed(0)}%)
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={morphAlpha}
              onChange={(e)=>setMorphAlpha(parseFloat(e.target.value)||0)}
              aria-label="Proporción de la receta candidata en la mezcla"
              style={{width:'100%',accentColor:'var(--moss-600)',cursor:'pointer'}}
            />
          </div>

          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(140px, 1fr))',gap:10,marginBottom:18}}>
            <div style={{padding:'8px 12px',background:'var(--paper-100)',borderRadius:'var(--sim-r-sm)',border:'1px solid var(--border-soft)',textAlign:'center'}}>
              <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:'var(--text-micro)',textTransform:'uppercase',color:'var(--ink-500)'}}>Score de la mezcla</div>
              <div style={{fontFamily:'var(--font-num)',fontSize:22,fontWeight:700,color:'var(--ink-900)'}}>{scoreMorph}/100</div>
            </div>
            <div style={{padding:'8px 12px',background:'var(--paper-100)',borderRadius:'var(--sim-r-sm)',border:'1px solid var(--border-soft)',textAlign:'center'}}>
              <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:'var(--text-micro)',textTransform:'uppercase',color:'var(--ink-500)'}}>EB de la mezcla</div>
              <div style={{fontFamily:'var(--font-num)',fontSize:22,fontWeight:700,color:'var(--moss-700)'}}>{anMorph?.eb?.toFixed(0)||'—'}%</div>
            </div>
            <div style={{padding:'8px 12px',background:'var(--paper-100)',borderRadius:'var(--sim-r-sm)',border:'1px solid var(--border-soft)',textAlign:'center'}}>
              <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:'var(--text-micro)',textTransform:'uppercase',color:'var(--ink-500)'}}>C:N de la mezcla</div>
              <div style={{fontFamily:'var(--font-mono)',fontSize:18,fontWeight:700,color:'var(--ink-900)',marginTop:2}}>{anMorph?.cn?.toFixed(1)||'—'}:1</div>
            </div>
            <div style={{padding:'8px 12px',background:'var(--paper-100)',borderRadius:'var(--sim-r-sm)',border:'1px solid var(--border-soft)',textAlign:'center'}}>
              <div style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:'var(--text-micro)',textTransform:'uppercase',color:'var(--ink-500)'}}>Costo / kg Seco</div>
              <div style={{fontFamily:'var(--font-mono)',fontSize:18,fontWeight:700,color:'var(--ink-900)',marginTop:2}}>${Math.round(anMorph?.cost||0).toLocaleString('es-CO')}</div>
            </div>
          </div>

          {(()=>{const rows=peritoDiffRows(recipe,morphedRec,effectiveINGS);return(
            <div data-testid="morph-changes" style={{margin:'0 0 20px',fontSize:'var(--text-sm)',minWidth:0}}>
              <p style={{margin:'0 0 4px'}}><strong>Cambios en el borrador</strong> · actual → mezcla</p>
              {rows.length?<PeritoChangeList rows={rows}/>:<p style={{margin:0}}>La mezcla es igual al borrador actual.</p>}
              <div style={{marginTop:10}}>
                <button
                  type="button"
                  className="btn pri"
                  style={{fontFamily:'var(--font-body)',fontWeight:700,fontSize:'var(--text-xs)',padding:'6px 14px',minHeight:44,maxWidth:'100%',whiteSpace:'normal',opacity:isMorphFeasible?1:0.6}}
                  title={!isMorphFeasible?'La receta actual en este punto de transición no cumple los criterios agronómicos':''}
                  onClick={()=>{
                    commitDraftEdit(morphedRec);
                    openBuilderSubTab('formular');
                    setNoticeDlg({msg:isMorphFeasible?'Mezcla aplicada en la Mesa de Mezcla':'Receta aplicada (Atención: se encuentra fuera de rango óptimo)'});
                  }}>
                  <AppIcon name="sprout" size={13} style={{marginRight:4}} /> Aplicar en Mesa de Mezcla {!isMorphFeasible?'(Atención: fuera de rango)':''}
                </button>
              </div>
            </div>
          );})()}

          <div style={{border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)',overflow:'auto'}}>
            <table style={{width:'100%',borderCollapse:'collapse',fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)'}}>
              <thead>
                <tr style={{background:'var(--paper-100)',borderBottom:'1px solid var(--border-soft)',textAlign:'left'}}>
                  <th style={{padding:'8px 12px'}}>Insumo</th>
                  <th style={{padding:'8px 12px',textAlign:'right'}}>Receta Activa</th>
                  <th style={{padding:'8px 12px',textAlign:'right',background:'rgba(77,98,53,.08)'}}>% en la mezcla</th>
                  <th style={{padding:'8px 12px',textAlign:'right'}}>Candidata</th>
                  <th style={{padding:'8px 12px',textAlign:'center'}}>Candado</th>
                </tr>
              </thead>
              <tbody>
                {morphedRec.map((mItem,mIdx)=>{
                  const ingDef=INGS.find(g=>g.id===mItem.id);
                  const pA=recipe.find(r=>r.id===mItem.id)?.p||0;
                  const pB=activeCandidate.find(r=>r.id===mItem.id)?.p||0;
                  const isLocked=lockedIds.includes(mItem.id);
                  return (
                    <tr key={mIdx} style={{borderBottom:'1px solid var(--border-soft)'}}>
                      <td style={{padding:'8px 12px',fontWeight:700}}>{ingDef?.name||mItem.id}</td>
                      <td style={{padding:'8px 12px',textAlign:'right',color:'var(--ink-600)'}}>{pA.toFixed(1)}%</td>
                      <td style={{padding:'8px 12px',textAlign:'right',fontWeight:800,color:'var(--moss-800)',background:'rgba(77,98,53,.05)'}}>{mItem.p.toFixed(1)}%</td>
                      <td style={{padding:'8px 12px',textAlign:'right',color:'var(--ink-600)'}}>{pB.toFixed(1)}%</td>
                      <td style={{padding:'8px 12px',textAlign:'center'}}>{isLocked?<AppIcon name="lock" size={12}/>:'—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
