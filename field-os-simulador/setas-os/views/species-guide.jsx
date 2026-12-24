// Guía y recomendador de especies.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

// ── SPECIES GUIDE — guía de especie al inicio del constructor ──
const SpeciesGuide=({sKey,sp,recipe,onAddIngredient,onRemoveIngredient})=>{
  const [open,setOpen]=useState(false);
  const [showCompat,setShowCompat]=useState(false);
  if(!sp||!sKey) return null;
  const guia=SPP_SUBSTRATE_GUIDE[sKey]||[];
  const diff=SPP_DIFFICULTY[sKey]||'Media';
  const band=BANDS[sKey]||'var(--ink-700)';
  const recipeIds=new Set((recipe||[]).map(r=>r.id));
  const num=String(Object.keys(SPP).indexOf(sKey)+1).padStart(2,'0');
  const code=SPP_CODE[sKey]||'—';
  const family=SPP_FAMILY[sKey]||'';
  const img=IMG[sKey];

  const recIng=INGS.filter(i=>i.cs&&i.cs.includes(sKey)&&i.cn>0);
  const bycat={};
  recIng.forEach(i=>{
    const roleKey=['aditivo_ph','aditivo_estructura','aditivo_micronutriente','aditivo_arrancador'].includes(i.role)?'aditivo_correctores':i.role;
    if(!bycat[roleKey])bycat[roleKey]=[];
    bycat[roleKey].push(i);
  });
  const catOrder=['base_carbono','suplemento_n','suplemento_medio','aireador','aditivo_correctores'];
  const catLabels2={base_carbono:'Carbono',suplemento_n:'N alto',suplemento_medio:'N medio',aireador:'Aireación',aditivo_correctores:'Correctores'};
  const catEntries=catOrder.filter(k=>bycat[k]).map(k=>[k,bycat[k]]);

  if(!open) return(
    <button type="button" aria-expanded="false" style={{position:'sticky',top:54,zIndex:'var(--z-sticky-panel)',width:'100%',marginBottom:12,borderRadius:5,border:`1px solid color-mix(in oklab,${band} 30%,rgba(26,20,16,0.11))`,background:`color-mix(in oklab,${band} 5%,var(--paper-50))`,boxShadow:'0 1px 4px rgba(26,20,16,0.07)',cursor:'pointer',display:'flex',alignItems:'center',gap:10,padding:'8px 14px',font:'inherit',textAlign:'left'}} onClick={()=>setOpen(true)} title="Ver guía de especie">
      <div style={{width:20,height:4,borderRadius:2,background:band,flexShrink:0}}/>
      <span style={{display:'flex',alignItems:'center',gap:8,flex:1}}>
        <span style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-500)'}}>Guía de especie</span>
        <span style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:band,opacity:.8}}>ver ▼</span>
      </span>
      <span style={{fontFamily:'var(--font-display)',fontStyle:'italic',fontSize:"var(--text-md)",color:`color-mix(in oklab,${band} 85%,var(--ink-900))`}}>{sp.name}</span>
    </button>
  );

  return(
    <div style={{position:'sticky',top:54,zIndex:'var(--z-sticky-panel)',marginBottom:12,borderRadius:5,border:'1px solid rgba(26,20,16,0.11)',boxShadow:'0 1px 6px rgba(26,20,16,0.08)',background:'var(--paper-50)',overflow:'hidden'}}>
      {/* Franja lateral familia */}
      <div className="p-family-strip" style={{background:`color-mix(in oklab,${band} 10%,var(--paper-100))`,borderRight:`1px solid color-mix(in oklab,${band} 25%,transparent)`}}>
        <span style={{color:band}}>{family}</span>
      </div>
      <div style={{marginLeft:15}}>
        {/* Cabecera archival */}
        <button type="button" className="p-arch-head" aria-expanded="true" style={{marginLeft:0,cursor:'pointer',width:'100%',border:0,background:'transparent',font:'inherit',textAlign:'left'}} onClick={()=>setOpen(o=>!o)}>
          <div className="p-arch-left">
            <span className="p-arch-num" style={{color:band}}>{num}</span>
            <span className="p-arch-code">{code}</span>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <span style={{fontFamily:'var(--font-body)',fontWeight:800,fontSize:"var(--text-xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:band,opacity:.7}}>Guía de especie</span>
            <span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-400)'}}>▲</span>
          </div>
        </button>
        {/* Nombre + imagen — editorial full-bleed */}
        <div style={{position:'relative',borderBottom:'1px solid rgba(26,20,16,0.07)',overflow:'hidden',minHeight:img?140:70}}>
          {img&&<img src={img} alt={sp.name} width="320" height="240" loading="lazy" decoding="async" style={{position:'absolute',right:-10,top:'50%',transform:'translateY(-50%)',height:'160%',width:'auto',maxWidth:'55%',objectFit:'contain',objectPosition:'right center',filter:'saturate(.45) contrast(1.08)',mixBlendMode:'multiply',opacity:.55,pointerEvents:'none'}}/>}
          <div style={{padding:'14px 16px 16px',position:'relative',zIndex:'var(--z-local)',maxWidth:img?'60%':'100%'}}>
            <div style={{fontFamily:'var(--font-sci)',fontSize:"var(--text-sm)",fontStyle:'italic',color:'var(--ink-400)',marginBottom:3,letterSpacing:'var(--sim-tracking-label)'}}>{sp.scientific}</div>
            <div style={{fontFamily:'var(--font-display)',fontSize:36,color:`color-mix(in oklab,${band} 90%,var(--ink-900))`,lineHeight:.9,letterSpacing:'var(--sim-tracking-tight)',marginBottom:open?8:0}}>{sp.name}</div>
            {open&&sp.notes&&<div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-sm)",color:'var(--ink-600)',lineHeight:1.5,textWrap:'pretty',marginTop:5,maxWidth:300}}>{sp.notes}</div>}
          </div>
        </div>
        {open&&(
          <>
            {/* Chip-grid de parámetros */}
            <div className="p-chips" style={{marginLeft:0,paddingTop:0,borderTop:'none'}}>
              <div className="p-chips-row" style={{gridTemplateColumns:'1fr 1fr 1fr 1fr',borderBottom:'1px solid rgba(26,20,16,0.1)'}}>
                <div className="p-chip"><span className="p-chip-txt"><span className="p-chip-lbl">C:N</span><span className="p-chip-val">{sp.cn_optimal.min}–{sp.cn_optimal.max}</span></span></div>
                <div className="p-chip"><span className="p-chip-txt"><span className="p-chip-lbl">N%</span><span className="p-chip-val">{sp.n_optimal.min}–{sp.n_optimal.max}</span></span></div>
                <div className="p-chip"><span className="p-chip-txt"><span className="p-chip-lbl">pH</span><span className="p-chip-val">{sp.ph_optimal.min}–{sp.ph_optimal.max}</span></span></div>
                <div className="p-chip" style={{borderRight:'none'}}><span className="p-chip-txt"><span className="p-chip-lbl">Humedad</span><span className="p-chip-val">{sp.moisture.ideal}%</span></span></div>
              </div>
              <div className="p-chips-row" style={{gridTemplateColumns:'1fr 1fr 1fr 1fr'}}>
                <div className="p-chip"><span className="p-chip-txt"><span className="p-chip-lbl">Temp.</span><span className="p-chip-val">{sp.temp_fruit}</span></span></div>
                <div className="p-chip"><span className="p-chip-txt"><span className="p-chip-lbl">EB</span><span className="p-chip-val">{sp.eb_baseline}–{sp.eb_optimal}%</span></span></div>
                <div className="p-chip"><span className="p-chip-txt"><span className="p-chip-lbl">Dificultad</span><span className="p-chip-val">{diff}</span></span></div>
                <div className="p-chip" style={{borderRight:'none'}}><span className="p-chip-txt"><span className="p-chip-lbl">Spawn</span><span className="p-chip-val">{sp.spawn_rate}%</span></span></div>
              </div>
            </div>
            {/* Criterios */}
            {guia.length>0&&(
              <div className="sguide-section">
                <div className="sguide-section-lbl">Criterios de formulación</div>
                <div className="sguide-hechos">
                  {guia.map((h,i)=>(
                    <div key={i} className="sguide-hecho">
                      <span className="sguide-hecho-n">{i+1}.</span>
                      <span className="sguide-hecho-txt">{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

// ── v3: SpeciesRecommender — ranks all species for current recipe ──
const SpeciesRecommender=({recipe})=>{
  if(!recipe||!recipe.length) return null;
  const scores=Object.entries(SPP).map(([key,sp])=>{
    const a=analyze(recipe,key);
    return{key,sp,score:a?scoreAn(a).score:0,eb:a?a.eb:0};
  }).sort((a,b)=>b.score-a.score);
  const maxScore=scores[0]?.score||1;
  const bandColors=Object.fromEntries(Object.entries(BANDS));
  return(
    <div style={{padding:'14px 16px',background:'var(--paper-100)',border:'1px solid var(--border-soft)',marginBottom:16}}>
      <div style={{fontFamily:"var(--font-body)",fontSize:"var(--text-xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:'var(--ink-500)',marginBottom:10}}>Compatibilidad por especie</div>
      {scores.map(({key,sp,score,eb},i)=>{
        const col=bandColors[key]||'var(--ink-2)';
        return(
          <div key={key} className="spr-row">
            <div className="spr-rank">{i+1}</div>
            <div style={{width:10,height:10,background:col,borderRadius:'50%',flexShrink:0}}/>
            <div style={{flex:1,fontFamily:"var(--font-body)",fontSize:"var(--text-sm)",color:'var(--ink-900)'}}>{sp.name}</div>
            <div className="spr-bar">
              <div className="spr-fill" style={{width:`${maxScore>0?(score/maxScore)*100:0}%`,background:col}}/>
            </div>
            <div className="spr-score" style={{color:i===0?col:'var(--ink-900)'}}>{score}</div>
            <div style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",color:'var(--border-soft)',minWidth:48,textAlign:'right'}}>EB {eb.toFixed(0)}%</div>
          </div>
        );
      })}
    </div>
  );
};
