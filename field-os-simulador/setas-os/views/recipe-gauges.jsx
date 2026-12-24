// Medidores de receta: EB y bandas objetivo.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

// ── NOVEL SIGNATURE VISUAL — inked "barómetro" of biological efficiency ──
const EBDial=({an,sp,forecast})=>{
  if(!an||!sp||!an.cn) return null;
  const eb=Math.max(0,forecast?.value??an.eb??0);
  const base=sp.eb_baseline, opt=sp.eb_optimal;
  const maxV=Math.max(160, Math.ceil((opt*1.2)/10)*10, forecast?.high||0);
  const cx=130, cy=112, R=90;
  const rad=d=>d*Math.PI/180;
  const ang=v=>135+(Math.min(Math.max(v,0),maxV)/maxV)*270;
  const pt=(v,r)=>[cx+r*Math.cos(rad(ang(v))), cy+r*Math.sin(rad(ang(v)))];
  const arc=(v0,v1,r)=>{const[x0,y0]=pt(v0,r);const[x1,y1]=pt(v1,r);const large=(ang(v1)-ang(v0))>180?1:0;return `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1}`;};
  const status=eb<base?'low':eb<=opt?'good':'high';
  const needleCol=status==='low'?'var(--coral-500)':status==='high'?'var(--status-ok)':'var(--accent-olive)';
  const stLabel=status==='low'?'Por debajo de la referencia':status==='high'?'Sobre la referencia':'Dentro de la referencia';
  const [nx,ny]=pt(eb,R-8);
  const ticks=[0,0.25,0.5,0.75,1].map(f=>Math.round((f*maxV)/5)*5);
  return (
    <div className="ebdial">
      <svg viewBox="0 0 260 200" width="100%" style={{maxWidth:288}}>
        <path d={arc(0,maxV,R)} fill="none" stroke="var(--paper-300)" strokeWidth="10" strokeLinecap="round"/>
        <path d={arc(base,opt,R)} fill="none" stroke="var(--status-ok-marker)" strokeWidth="10" strokeLinecap="round"/>
        <path d={arc(0,maxV,R+9)} fill="none" stroke="var(--ink-900)" strokeWidth="1"/>
        <path d={arc(0,maxV,R-9)} fill="none" stroke="var(--ink-900)" strokeWidth="0.7" opacity="0.45"/>
        {ticks.map((tv,i)=>{const[a0,b0]=pt(tv,R-9);const[a1,b1]=pt(tv,R+9);const[lx,ly]=pt(tv,R+24);return (
          <g key={i}>
            <line x1={a0} y1={b0} x2={a1} y2={b1} stroke="var(--ink-700)" strokeWidth="1.2"/>
            <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fontFamily="var(--font-mono)" fontSize="9.5" fill="var(--ink-500)">{tv}</text>
          </g>
        );})}
        <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={needleCol} strokeWidth="3" strokeLinecap="round" style={{transition:'transform .5s cubic-bezier(0.32,0.72,0.36,1)'}}/>
        <circle cx={cx} cy={cy} r="7" fill="var(--paper-50)" stroke="var(--ink-900)" strokeWidth="1.6"/>
        <circle cx={cx} cy={cy} r="2.4" fill="var(--ink-900)"/>
        <text x={cx} y={cy+36} textAnchor="middle" fontFamily="var(--font-num)" fontSize="32" fill="var(--brand-accent-text)">{ebBandFor(an,forecast).low}–{ebBandFor(an,forecast).high}</text>
        <text x={cx} y={cy+52} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="10" fill="var(--ink-400)">% RANGO ESTIMADO</text>
        <text x={cx} y={cy+66} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" fill="var(--ink-300)">central {eb.toFixed(0)}% · índice de fórmula {an.ebIndex}/100</text>
      </svg>
      <div className="ebdial-note">{stLabel} · referencia {base}–{opt}%</div>
    </div>
  );
};

// ── BAND GAUGES ──────────────────────────────────────────────────────────────────────────
const BandGauge=({label,unit,min,max,ideal,value,reference,scaleMin,scaleMax,color='var(--accent-olive)',warnColor='var(--brand-accent-text)',provenance})=>{
  const sMin=scaleMin??min*0.5;
  const sMax=scaleMax??max*1.5;
  const range=sMax-sMin;
  const toPos=v=>Math.max(0,Math.min(100,((v-sMin)/range)*100));
  const bandLeft=toPos(min);
  const bandW=toPos(max)-bandLeft;
  const idealPos=toPos(ideal);
  const valPos=value!=null?toPos(value):null;
  const inRange=value!=null&&value>=min&&value<=max;
  const cursorCol=inRange?color:warnColor;
  const fmtVal=v=>typeof v==='number'?(v<10?v.toFixed(2):v.toFixed(1)):'—';
  return (
    <div className="bg-row">
      <div className="bg-header">
        <span className="bg-label">{label}</span>
        <span className="bg-val" style={{color:cursorCol}}>{fmtVal(value)}{unit}</span>
      </div>
      <div className="bg-track">
        <div className="bg-band" style={{left:`${bandLeft}%`,width:`${bandW}%`,background:`color-mix(in srgb, ${color} 16%, transparent)`}}/>
        <div className="bg-ideal" style={{left:`${idealPos}%`,background:`${color}66`}}/>
        {reference!=null&&<div style={{position:'absolute',left:`${toPos(reference)}%`,top:0,bottom:0,width:'1.5px',background:'rgba(191,169,139,0.7)',borderLeft:'1.5px dashed rgba(191,169,139,0.8)',pointerEvents:'none'}} title={`Referencia óptima: ${reference}${unit}`}/>}
        {valPos!=null&&<div className="bg-cursor" style={{left:`${valPos}%`,background:cursorCol,boxShadow:`0 0 0 1.5px ${cursorCol}`}}/>}
      </div>
      <div className="bg-foot">
        <span>{min}{unit}</span>
        <span style={{color:`${color}99`}}>ideal {ideal}{unit}</span>
        <span>{max}{unit}</span>
      </div>
      {provenance&&<span className="os-provenance-line" title={provenance.title||undefined}>{provenance.texto}</span>}
    </div>
  );
};

// Banda compacta para la barra en vivo del Formulador: valor, rango óptimo de
// la especie y posición, legibles de un vistazo sin bajar hasta bl-perito.
// Solo dos estados (dentro / fuera, con dirección): no introduce umbrales
// agronómicos nuevos, usa los mismos min/max que BandGauge y el Perito.
const LiveRangeBand=({label,unit='',value,min,max,ideal,scaleMin,scaleMax,digits=1})=>{
  const has=typeof value==='number'&&Number.isFinite(value)&&value>0&&min!=null&&max!=null;
  const pos=v=>Math.max(0,Math.min(100,((v-scaleMin)/(scaleMax-scaleMin))*100));
  const state=!has?'none':value<min?'low':value>max?'high':'ok';
  const stateLabel={ok:'En rango',low:'Bajo',high:'Alto',none:'—'}[state];
  const fmtN=v=>Number(v).toFixed(digits); // mismo formato que BandGauge y los límites del catálogo
  return (
    <div className={`live-range is-${state}`} role="group"
      aria-label={has?`${label} ${fmtN(value)}${unit}, rango ${min}–${max}${unit}${ideal!=null?`, ideal ${ideal}${unit}`:''}: ${stateLabel}`:`${label} sin dato`}>
      <div className="live-range-head">
        <span className="live-range-label">{label}</span>
        <b className="live-range-val">{has?`${fmtN(value)}${unit}`:'—'}</b>
        <span className="live-range-state">{stateLabel}</span>
      </div>
      <div className="live-range-track" aria-hidden="true">
        {min!=null&&max!=null&&<span className="live-range-band" style={{left:`${pos(min)}%`,width:`${pos(max)-pos(min)}%`}}/>}
        {ideal!=null&&<span className="live-range-ideal" style={{left:`${pos(ideal)}%`}}/>}
        {has&&<span className="live-range-dot" style={{left:`${pos(value)}%`}}/>}
      </div>
      <span className="live-range-limits" aria-hidden="true">{min}–{max}{unit}</span>
    </div>
  );
};
const FlushEBNote=({an,sKey,forecast})=>{
  const p=SetasFlushModelApi?.PARAMS?.[sKey];
  const [n,setN]=useState(null);
  if(!an||!p) return null;
  // Con historial la banda ya refleja las oleadas reales de esos lotes: no se reescala.
  if(forecast?.history) return (<div data-testid="flush-eb" style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-700)',marginTop:-4,marginBottom:8,paddingLeft:2}}>Rango calibrado con lotes propios: refleja las oleadas que se cosecharon; no se ajusta por oleadas.</div>);
  const k=n??p.refFlushes, f=SetasFlushModelApi.flushFactor(sKey,k), b=ebBandFor(an,forecast);
  return (<div data-testid="flush-eb" style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-700)',marginTop:-4,marginBottom:8,paddingLeft:2,display:'flex',gap:6,alignItems:'center',flexWrap:'wrap'}}>
    <label htmlFor="flush-eb-n">Oleadas a cosechar</label>
    <select id="flush-eb-n" className="inv-input" style={{width:'auto',padding:'2px 6px'}} value={k} onChange={e=>setN(Number(e.target.value))}>{[1,2,3,4,5].map(i=><option key={i} value={i}>{i}</option>)}</select>
    <span>→ EB {Math.round(b.low*f)}–{Math.round(b.high*f)} % (rango base = {p.refFlushes} oleadas · confianza {p.confidence} · sin validar)</span>
  </div>);
};
const RecipeGauges=({an,sp,sKey,optimalAn,historical,forecast})=>{
  if(!sp||!an||!an.cn) return (
    <aside className="bg-wrap recipe-live-evaluation is-empty" id="recipe-live-evaluation" aria-labelledby="recipe-live-title">
      <div className="bg-eyebrow" id="recipe-live-title">Evaluación en vivo</div>
      <div className="recipe-live-empty">
        <span aria-hidden="true"><IconTarget size={22}/></span>
        <strong>Aún no hay una fórmula que evaluar</strong>
        <span>Al agregar el primer ingrediente aparecen aquí C:N, nitrógeno y EB estimada.</span>
      </div>
    </aside>
  );
  const hasHist=historical&&historical.n>0&&historical.avg!=null&&historical.weight>0;
  const blendedEB=blendEBWithHistory(an,historical);
  return (
    <aside className="bg-wrap recipe-live-evaluation" id="recipe-live-evaluation" aria-labelledby="recipe-live-title">
      <div className="bg-eyebrow" id="recipe-live-title">Evaluación en vivo</div>
      {/* C:N y N repiten aquí la misma línea de procedencia que .mgrid, sin
          repetir la nota completa (prov-nutrientes): esta aside se pinta en la
          misma pantalla, justo debajo del panel bl-perito que ya la muestra —
          duplicarla ahí sería la misma frase dos veces seguidas. */}
      <BandGauge label="C:N" unit=":1"
        min={sp.cn_optimal.min} max={sp.cn_optimal.max} ideal={sp.cn_optimal.ideal}
        value={an.cn} scaleMin={10} scaleMax={90}
        color="var(--accent-olive)" warnColor="var(--brand-accent-text)"
        provenance={procedenciaNutriente('cn')}/>
      <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-700)',marginTop:-6,marginBottom:8,paddingLeft:2,fontWeight:500}}>Calculado en base seca · corrige H₂O por insumo</div>
      <BandGauge label="N" unit="%"
        min={sp.n_optimal.min} max={sp.n_optimal.max} ideal={sp.n_optimal.ideal}
        value={an.avgN} scaleMin={0} scaleMax={3.5}
        color="var(--accent-blue-grey)" warnColor="var(--brand-accent-text)"
        provenance={procedenciaNutriente('n')}/>
      <BandGauge label="EB estimado" unit="%"
        min={sp.eb_baseline} max={sp.eb_optimal} ideal={sp.eb_optimal}
        value={an?Math.round(blendedEB):null}
        reference={optimalAn?Math.round(optimalAn.eb):null}
        scaleMin={0} scaleMax={Math.max(200,Math.ceil(sp.eb_optimal*1.4/10)*10,forecast?.high||0)}
        color="var(--brand-accent-text)" warnColor="var(--accent-terracotta)"/>
      {an&&<div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-700)',marginTop:-6,marginBottom:8,paddingLeft:2,fontWeight:500}}>Rango {ebBandFor(an,forecast).low}–{ebBandFor(an,forecast).high}% · índice de fórmula {an.ebIndex}/100 · la aguja es el valor central</div>}
      <FlushEBNote an={an} sKey={sKey} forecast={forecast}/>
      <div style={{marginTop:2,padding:'8px 10px',borderRadius:6,background:hasHist?'rgba(122,142,96,0.12)':'rgba(0,0,0,0.04)',border:'1px solid '+(hasHist?'var(--accent-olive)':'var(--border-soft)')}}>
        {hasHist?(
          <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-800)',lineHeight:1.5}}>
            <b>Proyección ajustada con {historical.n} lote{historical.n>1?'s':''} real{historical.n>1?'es':''}{historical.matched?' con receta similar':''}</b> · EB histórica {historical.avg.toFixed(0)}% ({historical.subs.join(', ')}) · mezcla {Math.round(historical.weight*100)}% histórico / {Math.round((1-historical.weight)*100)}% fórmula
          </div>
        ):(
          <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-700)',lineHeight:1.5}}>
            Estimación teórica — sin lotes previos de {sp.name} en el registro para proyectar EB real.
          </div>
        )}
      </div>
    </aside>
  );
};
