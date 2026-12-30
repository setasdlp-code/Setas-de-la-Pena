// Diálogos genéricos y su accesibilidad (foco, Escape).
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

// ── Modales genéricos: reemplazan window.confirm/prompt/alert en el flujo de recetas ──
const useDialogA11y=(onClose)=>{
  const dialogRef=React.useRef(null);
  const closeRef=React.useRef(onClose);
  closeRef.current=onClose;
  React.useEffect(()=>{
    const previous=document.activeElement;
    const dialog=dialogRef.current;
    if(!dialog) return;
    const selector='button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const focusables=()=>Array.from(dialog.querySelectorAll(selector));
    const preferred=dialog.querySelector('[data-autofocus]')||focusables()[0]||dialog;
    preferred.focus();
    const onKeyDown=e=>{
      if(e.key==='Escape'){e.preventDefault();closeRef.current();return;}
      if(e.key!=='Tab') return;
      const items=focusables();
      if(!items.length){e.preventDefault();dialog.focus();return;}
      const first=items[0],last=items[items.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    };
    dialog.addEventListener('keydown',onKeyDown);
    return()=>{dialog.removeEventListener('keydown',onKeyDown);if(previous&&typeof previous.focus==='function')previous.focus();};
  },[]);
  return dialogRef;
};
const AccessibleModal=({onClose,label,title,ariaLabel,children,backdropClassName='inv-modal-bg',dialogClassName='inv-modal',dialogStyle,width,maxWidth,id})=>{
  const dialogRef=useDialogA11y(onClose);
  const resolvedLabel=label||ariaLabel||title;
  const mergedStyle={
    ...(width?{width}:{}),
    ...(maxWidth?{maxWidth}:{}),
    ...dialogStyle
  };
  return(
    <div className={backdropClassName} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
      <div id={id} onKeyDown={e=>{if(['Nueva prueba experimental','Registrar cosecha'].includes(resolvedLabel)&&e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();e.currentTarget.querySelector('.inv-btn-pri')?.click();}}} ref={dialogRef} tabIndex={-1} className={dialogClassName} role="dialog" aria-modal="true" aria-label={resolvedLabel} style={Object.keys(mergedStyle).length>0?mergedStyle:undefined}>
        {children}
      </div>
    </div>
  );
};
const ConfirmModal=({dlg,onClose})=>{
  const dialogRef=useDialogA11y(onClose);
  return(
  <div className="inv-modal-bg" onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
    <div ref={dialogRef} tabIndex={-1} className="inv-modal" role="dialog" aria-modal="true" aria-label={dlg.title||'Confirmar'} style={{width:'min(420px, calc(100vw - 24px))',boxSizing:'border-box'}}>
      <div className="inv-modal-title">{dlg.title||'Confirmar'}</div>
      <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'var(--ink-700)',marginBottom:18,lineHeight:1.5}}>{dlg.msg}</div>
      <div className="inv-modal-actions">
        <button onClick={onClose} className="inv-btn inv-btn-sec">Cancelar</button>
        <button onClick={()=>{dlg.onConfirm();onClose();}} className={`inv-btn ${dlg.danger?'inv-btn-danger':'inv-btn-pri'}`}>{dlg.confirmLabel||'Confirmar'}</button>
      </div>
    </div>
  </div>
  );
};
const PromptModal=({dlg,onClose})=>{
  const[val,setVal]=React.useState(dlg.defaultValue||'');
  const dialogRef=useDialogA11y(onClose);
  const submit=()=>{if(!val.trim())return;dlg.onSubmit(val.trim());onClose();};
  return(
    <div className="inv-modal-bg" onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
      <div ref={dialogRef} tabIndex={-1} className="inv-modal" role="dialog" aria-modal="true" aria-label={dlg.title||'Nombre'} style={{width:'min(420px, calc(100vw - 24px))',boxSizing:'border-box'}}>
        <div className="inv-modal-title">{dlg.title||'Nombre'}</div>
        {dlg.msg&&<p>{dlg.msg}</p>}
        {dlg.label&&<label className="inv-label" htmlFor="setas-prompt-input">{dlg.label}</label>}
        <input data-autofocus id="setas-prompt-input" name="promptValue" className="inv-input" value={val} placeholder={dlg.placeholder||''} autoComplete="off" onChange={e=>setVal(e.target.value)} onKeyDown={e=>e.key==='Enter'&&submit()} style={{marginBottom:18}}/>
        <div className="inv-modal-actions">
          <button onClick={onClose} className="inv-btn inv-btn-sec">Cancelar</button>
          <button onClick={submit} disabled={!val.trim()} className={`inv-btn ${dlg.danger?'inv-btn-danger':'inv-btn-pri'}`}>{dlg.confirmLabel||'Guardar'}</button>
        </div>
      </div>
    </div>
  );
};
// Mover un lote de sala es una operación física: hay que declarar A DÓNDE.
// Antes esta acción sólo cambiaba la sala seleccionada del panel de clima y
// navegaba allí, sin dejar rastro — el lote aparecía en otra sala sin que
// nadie pudiera decir cuándo ni quién lo movió. El destino se elige entre las
// salas reales, con botones de 48 px porque se pulsa con guantes.
const MoveRoomModal=({dlg,onClose})=>{
  const dialogRef=useDialogA11y(onClose);
  const destinos=dlg.rooms.filter(r=>r.id!==dlg.currentRoomId);
  return(
  <div className="inv-modal-bg" onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
    <div ref={dialogRef} tabIndex={-1} className="inv-modal" role="dialog" aria-modal="true" aria-label="Mover lote de sala" data-testid="move-room-modal" style={{width:'min(420px, calc(100vw - 24px))',boxSizing:'border-box'}}>
      <div className="inv-modal-title">Mover {dlg.loteCodigo}</div>
      <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'var(--ink-700)',marginBottom:14,lineHeight:1.5}}>
        Ahora en <strong>{dlg.currentRoomName||'sala sin asignar'}</strong>. ¿A qué sala pasa?
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:8,marginBottom:18}}>
        {destinos.length===0&&<div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'var(--ink-500)'}}>No hay otra sala configurada.</div>}
        {destinos.map(r=>(
          <button key={r.id} type="button" className="inv-btn inv-btn-sec" data-room-id={r.id}
            style={{minHeight:48,textAlign:'left',display:'flex',flexDirection:'column',alignItems:'flex-start',gap:2,padding:'8px 12px'}}
            onClick={()=>{dlg.onSelect(r.id);onClose();}}>
            <span style={{fontWeight:600}}>{r.name}</span>
            {r.spec&&<span style={{fontSize:'var(--text-xs)',color:'var(--ink-500)'}}>{r.spec}</span>}
          </button>
        ))}
      </div>
      <div className="inv-modal-actions">
        <button onClick={onClose} className="inv-btn inv-btn-sec">Cancelar</button>
      </div>
    </div>
  </div>
  );
};
const NoticeModal=({dlg,onClose})=>{
  const dialogRef=useDialogA11y(onClose);
  return(
  <div className="inv-modal-bg" onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
    <div ref={dialogRef} tabIndex={-1} className="inv-modal" role="dialog" aria-modal="true" aria-label={dlg.title||'Aviso'} style={{width:'min(420px, calc(100vw - 24px))',boxSizing:'border-box'}}>
      <div className="inv-modal-title">{dlg.title||'Aviso'}</div>
      <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'var(--ink-700)',marginBottom:18,lineHeight:1.5}}>{dlg.msg}</div>
      <div className="inv-modal-actions">
        <button onClick={onClose} className="inv-btn inv-btn-pri">Aceptar</button>
      </div>
    </div>
  </div>
  );
};

// Se abre en vez de dejar editar una receta 'approved'/'retired' directamente
// (recipe-lifecycle.js assertEditable). La fricción es deliberada — cambiar
// una receta en producción tiene que notarse — así que no hay "editar de
// todos modos", solo "crear la versión siguiente".
const NewRecipeVersionModal=({recipe,warning,onClose,onConfirm})=>{
  const lifecycle=typeof window!=='undefined'?window.SetasRecipeLifecycle:null;
  const identity=lifecycle?lifecycle.recipeIdentity(recipe):{recipeId:recipe.recipeId||recipe.name,version:recipe.version||1};
  const label=lifecycle?(lifecycle.LIFECYCLE_LABELS[recipe.status]||recipe.status):recipe.status;
  return(
    <AccessibleModal onClose={onClose} label="Receta aprobada — crear versión nueva" dialogStyle={{width:'min(460px, calc(100vw - 24px))',boxSizing:'border-box'}}>
      <div className="inv-modal-title">Receta aprobada</div>
      <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'var(--ink-700)',marginBottom:18,lineHeight:1.5}}>
        «{recipe.name}» está <b>{label}</b> ({identity.recipeId} v{identity.version}) y no se puede editar directamente: cambiarla en sitio haría que los lotes ya producidos con ella dejen de poder compararse honestamente. Crear la versión siguiente a partir de ella — nace en borrador, y esta versión aprobada sigue intacta para los lotes que ya la usan.
        {warning&&<div style={{marginTop:12,paddingTop:12,borderTop:'1px solid var(--border-soft)'}}>{warning}</div>}
      </div>
      <div className="inv-modal-actions">
        <button onClick={onClose} className="inv-btn inv-btn-sec" style={{minHeight:44}}>Cancelar</button>
        <button onClick={onConfirm} className="inv-btn inv-btn-pri" style={{minHeight:44}}>Crear versión {identity.version+1}</button>
      </div>
    </AccessibleModal>
  );
};
