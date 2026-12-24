// Escala de colonización.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const ColonizationScaleSelector=({value=0,onChange,onQuickAction})=>{
  const steps=[10,20,30,40,50,60,70,80,90,100];
  return (
    <div className="col-scale-container" data-testid="colonization-scale-selector">
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <span style={{fontFamily:'var(--font-mono)',fontSize:11,fontWeight:700,letterSpacing:'.08em',textTransform:'uppercase',color:'var(--ink-700)'}}>
          Avance de Micelio: <strong style={{color:value>=80?'var(--moss-700)':'var(--ink-900)',fontSize:13}}>{value}%</strong>
        </span>
        <div style={{display:'flex',gap:4}}>
          <button
            type="button"
            className="inv-btn inv-btn-sec inv-btn-sm"
            style={{padding:'2px 8px',fontSize:11,minHeight:32}}
            onClick={()=>onChange(Math.max(10,(Number(value)||0)-10))}
            disabled={(Number(value)||0)<=10}
            title="Restar 10%"
          >
            -10%
          </button>
          <button
            type="button"
            className="inv-btn inv-btn-sec inv-btn-sm"
            style={{padding:'2px 8px',fontSize:11,minHeight:32}}
            onClick={()=>onChange(Math.min(100,(Number(value)||0)+10))}
            disabled={(Number(value)||0)>=100}
            title="Sumar 10%"
          >
            +10%
          </button>
        </div>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'repeat(10,1fr)',gap:3}}>
        {steps.map(step=>(
          <button
            key={step}
            type="button"
            className="col-step-chip"
            onClick={()=>onChange(step)}
            style={{
              fontWeight:value===step?800:500,
              background:value>=step?'var(--moss-600)':'var(--paper-200)',
              color:value>=step?'var(--paper-0)':'var(--ink-600)',
              border:value===step?'1px solid var(--ink-900)':'1px solid transparent',
            }}
            title={`Marcar ${step}% de colonización`}
          >
            {step}
          </button>
        ))}
      </div>

      <div style={{display:'flex',gap:6,flexWrap:'wrap',marginTop:4}}>
        <button
          type="button"
          className="inv-btn inv-btn-sec inv-btn-sm"
          style={{flex:1,minWidth:90,fontSize:11,display:'flex',alignItems:'center',justifyContent:'center',gap:4}}
          onClick={()=>onQuickAction('primordios')}
          title="Detectados primordios visibles (inicio de fructificación)"
        >
          <AppIcon name="sprout" size={12} color="var(--moss-600)" /> Primordios
        </button>
        <button
          type="button"
          className="inv-btn inv-btn-sec inv-btn-sm"
          style={{flex:1,minWidth:90,fontSize:11,display:'flex',alignItems:'center',justifyContent:'center',gap:4}}
          onClick={()=>onQuickAction('riego')}
          title="Verificación de humedad y niebla"
        >
          <AppIcon name="droplet" size={12} color="var(--accent-blue-grey)" /> Riego OK
        </button>
        <button
          type="button"
          className="inv-btn inv-btn-sec inv-btn-sm"
          style={{flex:1,minWidth:90,fontSize:11,display:'flex',alignItems:'center',justifyContent:'center',gap:4}}
          onClick={()=>onQuickAction('ventilacion')}
          title="Extracción y recambio de aire"
        >
          <AppIcon name="wind" size={12} color="var(--ink-500)" /> Ventilación
        </button>
      </div>
    </div>
  );
};
