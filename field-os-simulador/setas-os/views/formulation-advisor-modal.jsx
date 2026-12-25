// Asistente de fórmula con IA.
// El estado vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const FormulationAdvisorModal=({sKey,recipe,setShowAIFormModal,aiFormGoal,setAiFormGoal,aiFormLoading,setAiFormLoading,aiFormResult,setAiFormResult,aiFormError,setAiFormError,setNoticeDlg,openBuilderSubTab,effectiveINGS,sp,an,blendedEB,aiRequest,realCostPerKg})=>{
  const handleRunAISuggestions = async () => {
    const request=++aiRequest.current;
    setAiFormLoading(true);
    setAiFormError('');
    setAiFormResult(null);
    try {
      if (window.SetasAI && typeof window.SetasAI.suggestFormulationAdjustments === 'function') {
        const res = await window.SetasAI.suggestFormulationAdjustments({
          currentRecipe: recipe,
          analysis: { cn: an?.cn, n: an?.avgN, be: blendedEB || an?.eb, cost: realCostPerKg || an?.cost, risk: an?.trichoderma ? 'critico' : 'normal' },
          targetKey: sKey,
          anomalyOrGoal: aiFormGoal,
          speciesName: sp?.name || sKey,
          knownIngredients: effectiveINGS
        });
        if(request===aiRequest.current)setAiFormResult(res);
      } else {
        throw new Error('Servicio de IA no activo en este navegador.');
      }
    } catch (err) {
      if(request===aiRequest.current)setAiFormError(err?.message || 'Error al comunicarse con la IA de Perito.');
    } finally {
      if(request===aiRequest.current)setAiFormLoading(false);
    }
  };

  const handleApplyAISuggestions = () => {
    setShowAIFormModal(false);
    openBuilderSubTab('generador');
    if (aiFormResult?.meta_cn_sugerida) {
      setNoticeDlg({
        title: 'Recomendación IA de Perito Registrada',
        msg: `Meta sugerida de C:N: ${aiFormResult.meta_cn_sugerida}. ${aiFormResult.ajuste_suplementacion || ''}`
      });
    }
  };

  return (
    <div className="inv-modal-bg" style={{zIndex:'var(--z-modal-system)'}} onClick={()=>setShowAIFormModal(false)}>
      <div className="os-diag-modal" data-testid="ai-formulation-advisor-modal" style={{maxWidth:620}} onClick={e=>e.stopPropagation()}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
          <div>
            <div style={{fontFamily:'var(--font-mono)',fontSize:11,color:'var(--moss-700)',textTransform:'uppercase',letterSpacing:'0.06em'}}>
              Perito Asistente Gemini · Setas OS
            </div>
            <h2 style={{margin:'2px 0 0',fontFamily:'var(--font-display)',fontSize:18,color:'var(--ink-0)'}}>
              <AppIcon name="wand" size={13} style={{marginRight:4}} /> Asistente IA de Formulaciones y Diagnóstico Agronómico
            </h2>
          </div>
          <button type="button" style={{background:'none',border:'none',fontSize:20,cursor:'pointer',color:'var(--ink-2)'}} onClick={()=>setShowAIFormModal(false)} aria-label="Cerrar modal"><AppIcon name="close" size={12} /></button>
        </div>

        <div style={{padding:'10px 12px',background:'var(--paper-1)',borderRadius:'var(--sim-radius-sm)',border:'1px solid var(--border-hairline)',marginBottom:12}}>
          <div style={{fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)',marginBottom:4}}>
            <b>Estado actual:</b> {sp?.name || sKey} · C:N {an?.cn?.toFixed(1) || '--'} · N {an?.avgN?.toFixed(2) || '--'}% · EB {((blendedEB || an?.eb) || 0).toFixed(0)}%
          </div>
          <label style={{display:'block',fontFamily:'var(--font-sans)',fontSize:12,color:'var(--ink-0)',fontWeight:600,marginTop:8,marginBottom:4}}>
            ¿Cuál es el objetivo o problema observacional en la granja? (opcional)
          </label>
          <input
            type="text"
            placeholder="ej. Elevar C:N a 28, reducir costo por kg, o evitar Trichoderma en Orellana"
            value={aiFormGoal}
            onChange={e=>setAiFormGoal(e.target.value)}
            style={{width:'100%',padding:'8px 10px',fontFamily:'var(--font-sans)',fontSize:12,border:'1px solid var(--border-hairline)',borderRadius:'var(--sim-radius-sm)'}}
          />
        </div>

        {!aiFormResult && (
          <button
            type="button"
            disabled={aiFormLoading}
            onClick={handleRunAISuggestions}
            style={{
              width:'100%',
              minHeight:42,
              background:aiFormLoading?'var(--ink-500)':'var(--moss-700)',
              color:'var(--paper-50)',
              border:'none',
              borderRadius:'var(--sim-radius-sm)',
              fontFamily:'var(--font-sans)',
              fontSize:13,
              fontWeight:700,
              cursor:aiFormLoading?'not-allowed':'pointer'
            }}
          >
            {aiFormLoading ? <><AppIcon name="clock" size={14} style={{marginRight:6}} /> Generando dictamen con Gemini...</> : <><AppIcon name="wand" size={14} style={{marginRight:6}} /> Analizar Fórmula & Proponer Ajustes</>}
          </button>
        )}

        {aiFormError && (
          <div style={{marginTop:10,padding:'8px 12px',background:'color-mix(in srgb, var(--status-error) 10%, transparent)',border:'1px solid var(--status-error)',borderRadius:'var(--sim-radius-sm)',fontSize:12,color:'var(--status-error)'}}>
            <AppIcon name="alert" size={12} color="var(--status-error)" style={{marginRight:4}} /> {aiFormError}
          </div>
        )}

        {aiFormResult && (
          <div style={{marginTop:12}}>
            <div style={{padding:'12px',background:'rgba(56,89,51,.06)',border:'1px solid rgba(56,89,51,.2)',borderRadius:'var(--sim-radius-sm)',marginBottom:12}}>
              <div style={{fontFamily:'var(--font-mono)',fontSize:11,textTransform:'uppercase',color:'var(--moss-700)',fontWeight:700,marginBottom:4}}>
                Opinión de IA · {['alta','media','baja'].includes(aiFormResult.confianza)?'Confianza declarada por la IA: '+aiFormResult.confianza:'Confianza no informada'}
              </div>
              <div style={{fontFamily:'var(--font-sans)',fontSize:13,color:'var(--ink-0)',lineHeight:1.4,marginBottom:8}}>
                {aiFormResult.diagnostico_agronomico}
              </div>
              {aiFormResult.meta_cn_sugerida && (
                <div style={{fontFamily:'var(--font-mono)',fontSize:12,color:'var(--moss-700)',fontWeight:700}}>
                  <AppIcon name="target" size={14} style={{marginRight:6}} /> Meta C:N Sugerida: {aiFormResult.meta_cn_sugerida}
                </div>
              )}
              {aiFormResult.ajuste_suplementacion && (
                <div style={{fontFamily:'var(--font-sans)',fontSize:12,color:'var(--ink-1)',marginTop:4}}>
                  <AppIcon name="wand" size={14} style={{marginRight:6}} /> <b>Suplementación:</b> {aiFormResult.ajuste_suplementacion}
                </div>
              )}
            </div>

            <div style={{display:'flex',gap:8}}>
              <button
                type="button"
                onClick={handleApplyAISuggestions}
                style={{
                  flex:1,
                  minHeight:42,
                  background:'var(--moss-700)',
                  color:'var(--paper-50)',
                  border:'none',
                  borderRadius:'var(--sim-radius-sm)',
                  fontFamily:'var(--font-sans)',
                  fontSize:12,
                  fontWeight:700,
                  cursor:'pointer'
                }}
              >
                <AppIcon name="sparkles" size={14} style={{marginRight:6}} /> Abrir Generador de Escenarios Perito con este Dictamen
              </button>
              <button
                type="button"
                onClick={()=>setShowAIFormModal(false)}
                style={{
                  minHeight:42,
                  padding:'0 14px',
                  background:'var(--paper-1)',
                  color:'var(--ink-0)',
                  border:'1px solid var(--border-hairline)',
                  borderRadius:'var(--sim-radius-sm)',
                  fontFamily:'var(--font-sans)',
                  fontSize:12,
                  fontWeight:600,
                  cursor:'pointer'
                }}
              >
                Cerrar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
