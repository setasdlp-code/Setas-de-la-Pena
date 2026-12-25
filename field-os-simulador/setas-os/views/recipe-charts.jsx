// Gráficas del Formulador.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const PasteGuide=({tr,recipe,numBags,kgBag})=>{
  if(!tr) return null;
  const wet=(numBags*kgBag).toFixed(1);
  const guides={
    autoclave:[
      {n:1,t:'Empacar las bolsas',d:`Llenar cada bolsa PP hasta ${kgBag} kg de sustrato húmedo. Cerrar con filtro 0.2 µm o algodón + papel kraft + cinta autoclave. Sin comprimir.`},
      {n:2,t:'Cargar el autoclave',d:'Apilar las bolsas sin sobrecargar. Dejar espacio para circulación de vapor. Colocar indicador de esterilización (tira o pellet).' },
      {n:3,t:'Purga de aire',d:'Al iniciar, abrir la válvula de purga 2–3 min para expulsar el aire frío. El vapor debe salir continuo antes de cerrar.'},
      {n:4,t:'Esterilizar',d:`Mantener 121°C / 18.5–19 PSI manométricos durante 90–120 min. A 2.580 msnm 15 PSI NO alcanzan 121°C reales — usar 18.5–19 PSI manométricos, o validar con sensor de núcleo que el sustrato llegue a 121°C real.`},
      {n:5,t:'Enfriar (crítico)',d:`Dejar enfriar dentro del autoclave apagado. Sacar las bolsas cuando estén a <35°C (mínimo 4–6 h). Nunca abrir en caliente — la condensación abre los poros y contamina.`},
      {n:6,t:'Inocular en condiciones estériles',d:`Usar cámara de flujo laminar o caja SAB. Alcohol 70% en todas las superficies. Spawn rate: ${tr.spawn}%. Sellar inmediatamente.`},
    ],
    thermal:[
      {n:1,t:'Preparar el baño de pasteurización',d:`Calentar agua para sumergir ${wet} kg de sustrato. Usar termómetro calibrado de pincho. En Tenjo (2.580 msnm) el agua hierve a ~91°C: el calor llega más lento al núcleo, por eso se trabaja por tiempo extendido y se mide el centro de la masa, no solo el agua.`},
      {n:2,t:'Sumergir el sustrato',d:'Introducir el sustrato en bolsas o costales permeables. Asegurar que todo quede bajo el agua con un peso. Sin burbujas de aire atrapadas.'},
      {n:3,t:'Pasteurizar por núcleo',d:`Sostener el NÚCLEO del sustrato entre 65–75°C durante 6–8 h (base 5–6 h +25% por altitud). Clavar el termómetro en el centro de la masa y verificar cada 20 min — el agua puede estar más caliente que el núcleo. No superar 80°C: por encima se esteriliza de más y se pierde la microbiota protectora.`},
      {n:4,t:'Enfriar tapado',d:'Escurrir y dejar enfriar en lugar limpio tapado con plástico. No mover hasta que esté <30°C (mínimo 3–4 h en ambiente Tenjo 14°C).'},
      {n:5,t:'Prueba de campo',d:'Apretar un puñado — debe caer máximo 1–2 gotas de agua. Si chorrea, escurrir más. Si no sale nada, agregar agua.'},
      {n:6,t:'Inocular',d:`Spawn rate: ${tr.spawn}%. Mezclar bien o distribuir en capas. Cerrar con polyfil o filtro. Registrar fecha y lote.`},
    ],
    cwlp:[
      {n:1,t:'Preparar la solución de cal',d:`Disolver 150–200 g de cal hidratada por cada 100 L de agua. Mezclar bien y verificar pH ≥ 12 con tira indicadora (pH 12–13 es el rango activo contra patógenos). A 2.580 msnm CWLP funciona igual que a nivel del mar — independiente de temperatura.`},
      {n:2,t:'Sumergir el sustrato',d:`Introducir ${wet} kg de sustrato. Usar pesos para mantenerlo sumergido. Todo debe estar en contacto con la solución — sin partes secas.`},
      {n:3,t:'Tiempo de inmersión',d:'Mantener sumergido 18–24 horas. No es necesario calentar. La alcalinidad (no el calor) es el agente sanitizante.'},
      {n:4,t:'Escurrir y neutralizar',d:'Sacar y escurrir bien. Si el pH final del sustrato es >9, enjuagar brevemente con agua limpia. El pH objetivo del sustrato escurrido es 7–8.'},
      {n:5,t:'Punto de campo',d:'Misma prueba: 1–2 gotas al apretar. En Tenjo el aire seco acelera el secado — a veces hay que agregar agua después del escurrido.'},
      {n:6,t:'Inocular',d:`Spawn rate: ${tr.spawn}%. Inocular máximo 2–3 h después de escurrir. Tiempo de exposición al aire aumenta riesgo de recontaminación.`},
    ],
  };
  const steps=guides[tr.col]||[];
  return(
    <div style={{marginTop:14,background:'var(--paper-200)',border:'1px solid var(--border-soft)',padding:'var(--fos-space-4)'}}>
      <div className="sec">Guía de {tr.name} · Tenjo 2.580 msnm</div>
      {steps.map(st=>(
        <div key={st.n} style={{display:'flex',gap:14,marginBottom:12,paddingBottom:12,borderBottom:'1px solid var(--paper-300)'}}>
          <div style={{fontFamily:"var(--font-num)",fontSize:28,fontWeight:300,color:'var(--coral-500)',lineHeight:1,minWidth:32,paddingTop:2}}>{st.n}</div>
          <div>
            <div style={{fontFamily:"var(--font-body)",fontSize:"var(--text-xs)",letterSpacing:'var(--tracking-button)',textTransform:'uppercase',color:'var(--ink-900)',marginBottom:4}}>{st.t}</div>
            <div style={{fontSize:"var(--text-base)",color:'var(--ink-700)',lineHeight:1.55}}>{st.d}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

const RadarChart=({an,cAn,sKey,cmpKey})=>{
  if(!an||!an.sp) return null;
  const spA=an.sp,spB=cAn&&cAn.sp?cAn.sp:spA;
  const norm=(v,min,max)=>Math.min(1,Math.max(0,(v-min)/(max-min||1)));
  const axes=[
    {label:'C:N',va:norm(an.cn,spA.cn_optimal.min,spA.cn_optimal.max*(1+0.3)),vb:cAn?norm(cAn.cn,spB.cn_optimal.min,spB.cn_optimal.max*(1+0.3)):0,inv:true},
    {label:'N%',va:norm(an.avgN,spA.n_optimal.min*0.5,spA.n_optimal.max*1.3),vb:cAn?norm(cAn.avgN,spB.n_optimal.min*0.5,spB.n_optimal.max*1.3):0,inv:false},
    {label:'EB%',va:norm(an.eb,spA.eb_baseline*0.5,spA.eb_optimal*1.1),vb:cAn?norm(cAn.eb,spB.eb_baseline*0.5,spB.eb_optimal*1.1):0,inv:false},
    {label:'Costo',va:1-norm(an.cost,0,3000),vb:cAn?1-norm(cAn.cost,0,3000):0,inv:false},
    {label:'pH',va:an.sp.ph_optimal?norm(an.avgPh,an.sp.ph_optimal.min,an.sp.ph_optimal.max):0.5,vb:cAn&&cAn.sp&&cAn.sp.ph_optimal?norm(cAn.avgPh,cAn.sp.ph_optimal.min,cAn.sp.ph_optimal.max):0.5,inv:false},
    {label:'Digest.',va:norm(an.avgDig,0,10),vb:cAn?norm(cAn.avgDig,0,10):0,inv:false},
  ];
  const N=axes.length;const cx=150,cy=150,r=100;
  const angle=(i)=>((i*2*Math.PI)/N)-Math.PI/2;
  const pt=(i,v)=>[cx+r*v*Math.cos(angle(i)),cy+r*v*Math.sin(angle(i))];
  const rings=[0.25,0.5,0.75,1];
  const polyA=axes.map((ax,i)=>pt(i,ax.va)).map(p=>p.join(',')).join(' ');
  const polyB=axes.map((ax,i)=>pt(i,ax.vb)).map(p=>p.join(',')).join(' ');
  const [fullscreen,setFullscreen]=React.useState(false);
  
  const RadarSVG=({size=260})=>(
    <svg viewBox="0 0 300 300" width={size} height={size} style={{overflow:'visible'}}>
      {rings.map(rv=>(
        <polygon key={rv} points={axes.map((_,i)=>pt(i,rv).join(',')).join(' ')}
          fill="none" stroke="var(--border-soft)" strokeWidth={rv===1?1.5:0.8} strokeDasharray={rv<1?'3,3':'none'}/>
      ))}
      {axes.map((_,i)=>(
        <line key={i} x1={cx} y1={cy} x2={pt(i,1)[0]} y2={pt(i,1)[1]} stroke="var(--border-soft)" strokeWidth="0.8"/>
      ))}
      <polygon points={polyA} fill="rgba(184,97,77,0.15)" stroke="var(--coral-700)" strokeWidth="2" strokeLinejoin="round"/>
      {cAn&&<polygon points={polyB} fill="rgba(42,90,139,0.12)" stroke="var(--accent-blue-grey)" strokeWidth="2" strokeLinejoin="round" strokeDasharray="5,3"/>}
      {axes.map((ax,i)=>{const p=pt(i,1.18);const ta=Math.cos(angle(i))>0.1?'start':Math.cos(angle(i))<-0.1?'end':'middle';return(
        <text key={i} x={p[0]} y={p[1]} textAnchor={ta} dominantBaseline="middle"
          fontFamily="var(--font-body)" fontSize="9" fill="var(--ink-500)" letterSpacing=".08em" textTransform="uppercase">
          {ax.label}
        </text>
      );})}
      {axes.map((ax,i)=>{const pa=pt(i,ax.va);return(
        <circle key={i} cx={pa[0]} cy={pa[1]} r="3.5" fill="var(--coral-700)"/>
      );})}
      {cAn&&axes.map((ax,i)=>{const pb=pt(i,ax.vb);return(
        <circle key={i} cx={pb[0]} cy={pb[1]} r="3" fill="none" stroke="var(--accent-blue-grey)" strokeWidth="2"/>
      );})}
      <circle cx={cx} cy={cy} r="3" fill="var(--border-soft)"/>
      <rect x="6" y="6" width="10" height="10" fill="rgba(184,97,77,0.3)" stroke="var(--coral-700)" strokeWidth="1.5"/>
      <text x="20" y="14" fontFamily="var(--font-mono)" fontSize="9" fill="var(--ink-900)">Receta A</text>
      {cAn&&<><rect x="6" y="22" width="10" height="2" fill="none" stroke="var(--accent-blue-grey)" strokeWidth="2" strokeDasharray="4,2"/><text x="20" y="27" fontFamily="var(--font-mono)" fontSize="9" fill="var(--ink-900)">Receta B</text></>}
    </svg>
  );
  
  if(fullscreen) return(
    <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,.8)',zIndex:'var(--z-overlay)',display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:20}}>
      <button onClick={()=>setFullscreen(false)} aria-label="Cerrar vista de radar" style={{position:'absolute',top:20,right:20,fontSize:28,background:'none',border:'none',color:'var(--paper-0)',cursor:'pointer',minWidth:44,minHeight:44}}><AppIcon name="close" size={12} /></button>
      <RadarSVG size={600}/>
      <div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-base)",color:'var(--paper-0)',textAlign:'center'}}>Esc o Cerrar para salir</div>
    </div>
  );
  
  return(
    <div style={{display:'flex',flexDirection:'column',alignItems:'center',padding:'var(--fos-space-5) 0 var(--fos-space-4)',background:'var(--paper-200)',marginBottom:14}}>
      <RadarSVG size={260}/>
      <button onClick={()=>setFullscreen(true)} style={{marginTop:12,fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",fontWeight:700,padding:'var(--fos-space-2) var(--fos-space-3)',background:'var(--coral-500)',color:'var(--paper-0)',border:'none',borderRadius:'var(--sim-r-sm)',cursor:'pointer',letterSpacing:'var(--sim-tracking-label)'}}><AppIcon name="target" size={12} style={{marginRight:4}} /> Pantalla completa</button>
    </div>
  );
};

// Colores de gráficos (DS-2026 domain.color.viz): identidad u orden, nunca estado.
const VIZ_ORDINAL=['var(--viz-ordinal-1, #1D4868)','var(--viz-ordinal-2, #3A73A0)','var(--viz-ordinal-3, #7FAAD0)'];
const NitrogenChart=({recipe})=>{
  if(!recipe||!recipe.length) return null;
  const items=recipe.map(r=>{
    const g=INGS.find(i=>i.id===r.id);
    if(!g||!g.cn||!g.n) return null;
    const contrib=g.n*(parseFloat(r.p)||0)/100;
    return contrib>0?{name:g.name,contrib}:null;
  }).filter(Boolean).sort((a,b)=>b.contrib-a.contrib);
  const total=items.reduce((s,i)=>s+i.contrib,0);
  if(!total||items.length===0) return null;
  // Barras ordenadas, un solo color: el nombre está junto a cada barra, así
  // que el color no tiene que identificar al ingrediente (antes: 10 colores
  // cíclicos sin significado, y se repetían).
  return(
    <div style={{marginBottom:20,background:'var(--paper-100)',border:'1px solid var(--border-soft)',padding:'14px 16px'}}>
      <div style={{fontFamily:"var(--font-body)",fontSize:"var(--text-xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:'var(--ink-500)',marginBottom:10}}>Contribución de Nitrógeno por ingrediente</div>
      <div role="list" data-testid="nitrogen-bars" style={{display:'grid',gridTemplateColumns:'minmax(0,auto) 1fr auto',alignItems:'center',gap:'6px 10px'}}>
        {items.map((it,i)=>{
          const share=it.contrib/total;
          return(
            <div role="listitem" key={i} style={{display:'contents'}}>
              <span title={it.name} style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--ink-700)',fontWeight:500,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',maxWidth:180}}>{it.name}</span>
              <div aria-hidden="true" style={{height:8,background:'var(--paper-200)',borderRadius:2,overflow:'hidden'}}>
                <div style={{height:'100%',width:`${share*100}%`,background:'var(--ink-700)',borderRadius:'0 2px 2px 0',transition:'width .35s'}}/>
              </div>
              <strong style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--ink-900)',textAlign:'right'}}>{(share*100).toFixed(1)}%</strong>
            </div>
          );
        })}
      </div>
      <div style={{marginTop:9,fontFamily:"var(--font-mono)",fontSize:"var(--text-xs)",color:'var(--ink-600)',borderTop:'1px solid var(--paper-300)',paddingTop:7}}>
        N absoluto en sustrato: {total.toFixed(3)} g/100g (masa seca)
      </div>
    </div>
  );
};

// ── v3: FlushChart — projected yield per flush ──
const FlushChart=({an,sKey,forecast})=>{
  if(!an||!an.eb||an.eb<10) return null;
  const eb=an.eb;
  const {low:ebLow,high:ebHigh}=ebBandFor(an,forecast);
  const speciesKey=sKey||an?.sp?.id||an?.speciesKey||'p_ostreatus_gris';
  const profile=(typeof getSpeciesFlushProfile==='function'&&getSpeciesFlushProfile(speciesKey))
    ||(typeof SPECIES_FLUSH_PROFILES!=='undefined'&&SPECIES_FLUSH_PROFILES[speciesKey]);
  const fProfile=profile?.flushes||[
    {flushNumber:1,pct:0.55,daysAfterInoc:35,label:'1ª Cosecha'},
    {flushNumber:2,pct:0.30,daysAfterInoc:55,label:'2ª Cosecha'},
    {flushNumber:3,pct:0.15,daysAfterInoc:75,label:'3ª Cosecha'}
  ];
  // Oleadas tienen orden (1ª > 2ª > 3ª): rampa ordinal de un tono, no colores
  // de estado — verde/ocre se leían como «bien»/«alerta».
  const flushes=fProfile.map((f,i)=>({
    label:`${f.flushNumber||i+1}ª`,
    sub:'Cosecha',
    pct:f.pct,
    days:f.daysAfterInoc?`~${f.daysAfterInoc} d`:`${35+i*20} d`,
    color:VIZ_ORDINAL[Math.min(i,VIZ_ORDINAL.length-1)],
  }));
  const maxPct=Math.max(...flushes.map(f=>f.pct),0.01);
  return(
    <div style={{marginBottom:16,background:'var(--paper-50,var(--paper-100))',border:'1px solid var(--border-soft)',overflow:'hidden'}}>
      {/* Header */}
      <div style={{padding:'10px 14px 8px',borderBottom:'1px solid var(--border-soft)',display:'flex',justifyContent:'space-between',alignItems:'baseline'}}>
        <span style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:'var(--ink-400)',fontWeight:600}}>Proyección de cosechas · {profile?.name||'Biomasa'}</span>
        <span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-600)',fontWeight:700}}>EB {ebLow}–{ebHigh}%</span>
      </div>
      {/* Flush columns */}
      <div style={{display:'flex',gap:0}}>
        {flushes.map((f,i)=>{
          const val=(eb*f.pct);
          const barH=Math.round((f.pct/maxPct)*72);
          return(
            <div key={i} style={{flex:1,borderRight:i<flushes.length-1?'1px solid var(--border-soft)':'none',padding:'12px 12px 10px',position:'relative',display:'flex',flexDirection:'column',alignItems:'flex-start',gap:4}}>
              {/* ordinal label */}
              <div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:'var(--ink-500)',fontWeight:700}}>{f.label} {f.sub}</div>
              {/* big number */}
              <div style={{fontFamily:'var(--font-mono)',fontSize:28,fontWeight:700,lineHeight:1,color:'var(--ink-900)',letterSpacing:'var(--sim-tracking-tight)'}}>{val.toFixed(0)}<span style={{fontSize:"var(--text-base)",fontWeight:400,opacity:.7}}>%</span></div>
              {/* kg/kg */}
              <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-500)',letterSpacing:'var(--sim-tracking-label)'}}>{(val/100).toFixed(2)} kg/kg</div>
              {/* bar visual */}
              <div style={{width:'100%',marginTop:6,height:4,background:'rgba(0,0,0,.07)',borderRadius:2,overflow:'hidden'}}>
                <div style={{height:'100%',width:`${(f.pct/maxPct)*100}%`,background:f.color,borderRadius:2,transition:'width .6s cubic-bezier(.4,0,.2,1)'}}/>
              </div>
              {/* days */}
              <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-400)',marginTop:1}}>{f.days}</div>
            </div>
          );
        })}
      </div>
      {/* Footer */}
      <div style={{padding:'6px 14px',borderTop:'1px solid var(--border-soft)',fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-400)',background:'var(--paper-100)'}}>
        Distribución {flushes.map(f=>Math.round(f.pct*100)).join('/')}% · ±{Math.round((ebHigh-ebLow)/2/eb*100)}% incertidumbre · por kg sustrato seco
      </div>
    </div>
  );
};

// ── v3: CompositionChart — stacked bar by role ──
const CompositionChart=({recipe})=>{
  if(!recipe||!recipe.length) return null;
  const ROLE_LABELS={base_carbono:'Base C',suplemento_n:'Supl. N',suplemento_medio:'Supl. Medio',aireador:'Aireador',aditivo_ph:'pH',aditivo_estructura:'Estructura',aditivo_micronutriente:'Micronut.',aditivo_arrancador:'Arrancador'};
  const ROLE_COLORS={base_carbono:'var(--role-base-carbono)',suplemento_n:'var(--role-suplemento-n)',suplemento_medio:'var(--role-suplemento-medio)',aireador:'var(--role-aireador)',aditivo_ph:'var(--role-aditivo-ph)',aditivo_estructura:'var(--role-aditivo-estructura)',aditivo_micronutriente:'var(--role-aditivo-micronutriente)',aditivo_arrancador:'var(--role-aditivo-arrancador)'};
  const groups={};
  recipe.forEach(r=>{
    const g=INGS.find(i=>i.id===r.id);
    if(!g) return;
    const role=g.role||'base_carbono';
    groups[role]=(groups[role]||0)+(parseFloat(r.p)||0);
  });
  const total=Object.values(groups).reduce((s,v)=>s+v,0);
  if(!total) return null;
  const entries=Object.entries(groups).sort((a,b)=>b[1]-a[1]);
  return(
    <div style={{marginBottom:16,padding:'14px 16px',background:'var(--paper-100)',border:'1px solid var(--border-soft)'}}>
      <div style={{fontFamily:"var(--font-body)",fontSize:"var(--text-xs)",letterSpacing:'var(--sim-tracking-wide)',textTransform:'uppercase',color:'var(--ink-500)',marginBottom:10}}>Composición por función</div>
      <div style={{height:18,display:'flex',borderRadius:2,overflow:'hidden',border:'1px solid rgba(0,0,0,.07)',marginBottom:10}}>
        {entries.map(([role,val],i)=>(
          <div key={i} title={`${ROLE_LABELS[role]||role}: ${val.toFixed(1)}%`}
            style={{width:`${(val/total)*100}%`,background:ROLE_COLORS[role]||'var(--ink-2)',transition:'width .4s'}}/>
        ))}
      </div>
      <div style={{display:'flex',flexWrap:'wrap',gap:'4px 14px'}}>
        {entries.map(([role,val],i)=>(
          <div key={i} style={{display:'flex',alignItems:'center',gap:5}}>
            <div style={{width:9,height:9,background:ROLE_COLORS[role]||'var(--ink-2)',flexShrink:0,border:'1px solid rgba(0,0,0,.1)'}}/>
            <span style={{fontFamily:"var(--font-mono)",fontSize:"var(--text-sm)",color:'var(--ink-700)',fontWeight:500}}>
              {ROLE_LABELS[role]||role}&nbsp;<strong style={{color:'var(--ink-900)'}}>{val.toFixed(1)}%</strong>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
