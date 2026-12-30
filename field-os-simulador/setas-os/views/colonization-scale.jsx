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

// Registro del avance en varias bolsas a la vez. El estado vive aquí; guardar
// lo hace registrarColonizacion en SimuladorShell.
const ColonizationModal=({lote,bolsas,pctInicial,puedeFructificar,onClose,onSave})=>{
  const api=window.SetasBitacora;
  const activas=api.bolsasEnColonizacion(bolsas);
  const excluidas=bolsas.length-activas.length;
  const [pct,setPct]=useState(String(pctInicial??(api.avanceColonizacion(bolsas)||'')));
  const [fecha,setFecha]=useState(fechaHoy());
  const [elegidas,setElegidas]=useState(()=>activas.map(b=>b.id));
  const [fructificar,setFructificar]=useState(true);
  const [error,setError]=useState('');
  const n=Number(pct);
  const seleccion=activas.filter(b=>elegidas.includes(b.id));
  const completo=n===100&&activas.every(b=>elegidas.includes(b.id)||api.pctColonizacion(b)>=100);
  const bajan=seleccion.filter(b=>api.pctColonizacion(b)>n).length;
  const submit=e=>{
    e.preventDefault();
    if(!seleccion.length) return setError('Elige al menos una bolsa.');
    if(pct===''||!Number.isInteger(n)||n<0||n>100) return setError('El avance debe ser un número entero entre 0 y 100.');
    if(!fecha||fecha>fechaHoy()) return setError('La fecha no puede estar vacía ni ser futura.');
    if(!api.isFechaColValida(fecha,lote.fechaInoculacion)) return setError(`La fecha no puede ser anterior a la inoculación (${lote.fechaInoculacion}).`);
    onSave({bolsaIds:seleccion.map(b=>b.id),pct:n,fecha,fructificar:completo&&puedeFructificar&&fructificar});
  };
  return <AccessibleModal onClose={onClose} label="Registrar colonización" dialogStyle={{width:'min(480px, calc(100vw - 24px))',maxHeight:'calc(100dvh - 32px)',overflowY:'auto',boxSizing:'border-box'}}>
    <form onSubmit={submit} noValidate>
      <h2 style={{marginTop:0}}>Registrar colonización · {lote.codigo||lote.id}</h2>
      <div className="inv-row inv-row-2" style={{marginBottom:12}}>
        <div><label className="inv-label" htmlFor="col-pct">Avance (%)</label><input id="col-pct" className="inv-input" type="number" inputMode="numeric" min="0" max="100" step="1" value={pct} onChange={e=>{setPct(e.target.value);setError('');}}/></div>
        <div><label className="inv-label" htmlFor="col-fecha">Fecha observada</label><input id="col-fecha" className="inv-input" type="date" max={fechaHoy()} value={fecha} onChange={e=>{setFecha(e.target.value);setError('');}}/></div>
      </div>
      <fieldset style={{border:'1px solid var(--border-soft)',padding:'8px 10px',margin:'0 0 12px',maxHeight:240,overflowY:'auto'}}>
        <legend>{seleccion.length} de {activas.length} bolsas</legend>
        {activas.length>1&&<button type="button" className="inv-btn inv-btn-sec" style={{minHeight:44}} onClick={()=>setElegidas(seleccion.length===activas.length?[]:activas.map(b=>b.id))}>{seleccion.length===activas.length?'Quitar todas':'Elegir todas'}</button>}
        {activas.map(b=><label key={b.id} style={{display:'flex',alignItems:'center',gap:8,minHeight:44}}><input type="checkbox" checked={elegidas.includes(b.id)} onChange={()=>{setElegidas(l=>l.includes(b.id)?l.filter(x=>x!==b.id):[...l,b.id]);setError('');}}/><span>{b.codigo||b.id} · {api.pctColonizacion(b)} %</span></label>)}
        {!activas.length&&<p>No hay bolsas activas en este lote.</p>}
      </fieldset>
      {excluidas>0&&<p>No se {excluidas===1?'incluye 1 bolsa contaminada o descartada':`incluyen ${excluidas} bolsas contaminadas o descartadas`}.</p>}
      {pct!==''&&bajan>0&&<p role="note" data-testid="col-baja">{bajan===1?'1 bolsa baja':`${bajan} bolsas bajan`} de avance. Se borran las fechas de los hitos que ya no alcanza{bajan===1?'':'n'}.</p>}
      {completo&&puedeFructificar&&<label style={{display:'flex',alignItems:'center',gap:8,minHeight:44}}><input type="checkbox" checked={fructificar} onChange={e=>setFructificar(e.target.checked)}/>Pasar el lote a fructificación</label>}
      {error&&<p role="alert">{error}</p>}
      <div className="inv-modal-actions"><button type="submit" className="inv-btn inv-btn-pri" style={{minHeight:44}} disabled={!activas.length}>Guardar avance</button><button type="button" className="inv-btn inv-btn-sec" style={{minHeight:44}} onClick={onClose}>Cancelar</button></div>
    </form>
  </AccessibleModal>;
};
