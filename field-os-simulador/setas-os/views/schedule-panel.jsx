// Cronograma, pronóstico de cosecha y matriz B2B.
// El estado vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

// Rigorous lot‑level flush projection using dry mass balance and species profiles
function calculateLotFlushProjection(lot, options = {}) {
  if (typeof calculateLotYieldAndFlushes === 'function') {
    return calculateLotYieldAndFlushes(lot, options);
  }
  const bags = (lot?.bags || 0);
  const kgPerBag = (lot?.kgPerBag || 1.5);
  const moisture = (lot?.moisture || 65);
  const dryKg = bags * kgPerBag * (1 - moisture / 100);
  const eb = (lot?.eb || 90);
  const totalKg = dryKg * (eb / 100);
  return {
    totalKg,
    totalDryKg: dryKg,
    flush1: { pct: 0.6, kg: totalKg * 0.6 },
    flush2: { pct: 0.3, kg: totalKg * 0.3 },
    flush3: { pct: 0.1, kg: totalKg * 0.1 },
  };
}

// B2B commitments (array of weekly promises)
const b2bCommitments = [
  { semana: 'Semana 1', cliente: 'Restaurante Local Tenjo', speciesKey: 'p_ostreatus_gris', kgComprometidos: 15 },
  { semana: 'Semana 2', cliente: 'Bistró Sabana Norte', speciesKey: 'p_ostreatus_gris', kgComprometidos: 20 },
  { semana: 'Semana 3', cliente: 'Mercado Gourmet Chía', speciesKey: 'shiitake', kgComprometidos: 10 },
];

// Match weekly harvest projection against B2B commitments
function matchWeeklyCoverage(projection, commitments = b2bCommitments) {
  if (typeof SetasFlushForecast !== 'undefined' && typeof SetasFlushForecast.matchWeeklyCoverage === 'function') {
    return SetasFlushForecast.matchWeeklyCoverage(projection, commitments);
  }
  const totalProyectado = Array.isArray(projection)
    ? projection.reduce((acc, p) => acc + (p.totalKg || 0), 0)
    : (projection?.totalKg || 0);
  const totalComprometido = (commitments || []).reduce((acc, c) => acc + (c.kgComprometidos || 0), 0);
  const balance = totalProyectado - totalComprometido;
  const superavit = Math.max(0, balance);
  const deficit = Math.max(0, -balance);
  const cobertura = totalComprometido > 0 ? Math.min(100, Math.round((totalProyectado / totalComprometido) * 100)) : 100;
  return { superavit, deficit, cobertura, totalProyectado, totalComprometido };
}

// Recommendation when deficit detected with substrate and spawn weights
function sowingRecommendation(deficitKg, speciesKey = 'p_ostreatus_gris', options = {}) {
  if (typeof SetasFlushForecast !== 'undefined' && typeof SetasFlushForecast.calculateSowingRequirement === 'function') {
    const req = SetasFlushForecast.calculateSowingRequirement(deficitKg, speciesKey, options);
    return req.message || `Inocular ${req.bagsNeeded} bolsas adicionales para cubrir el déficit`;
  }
  const bagsNeeded = Math.ceil((deficitKg || 0) / (1.5 * 0.35 * 0.9));
  return `Inocular ${bagsNeeded} bolsas adicionales para cubrir el déficit de ${deficitKg} kg`;
}

const SchedulePanel=({schDate,setSchDate,schKey,setSchKey,schSubTab,setSchSubTab,schTemp,setSchTemp,fcBags,setFcBags,fcKgBag,setFcKgBag,fcMoisture,setFcMoisture,fcDeficitTarget,setFcDeficitTarget,an,sch})=>(
  <div className="panel panel-accent panel-schedule">
    {/* Subtab navigation */}
    <div style={{display:'flex',gap:6,borderBottom:'1.5px solid var(--border-soft)',paddingBottom:10,marginBottom:16}}>
      <button
        type="button"
        onClick={()=>setSchSubTab('cronograma')}
        style={{
          fontFamily:'var(--font-body)',fontWeight:700,fontSize:"var(--text-sm)",
          padding:'7px 16px',borderRadius:'var(--sim-r-sm)',
          background:schSubTab==='cronograma'?'var(--paper-100)':'transparent',
          color:schSubTab==='cronograma'?'var(--ink-900)':'var(--ink-500)',
          border:schSubTab==='cronograma'?'1.5px solid var(--accent-olive)':'1px solid transparent',
          cursor:'pointer'
        }}
      >
        <AppIcon name="clock" size={14} style={{marginRight:6}} /> Cronograma & Cinética
      </button>
      <button
        type="button"
        onClick={()=>setSchSubTab('forecast')}
        style={{
          fontFamily:'var(--font-body)',fontWeight:700,fontSize:"var(--text-sm)",
          padding:'7px 16px',borderRadius:'var(--sim-r-sm)',
          background:schSubTab==='forecast'?'var(--paper-100)':'transparent',
          color:schSubTab==='forecast'?'var(--ink-900)':'var(--ink-500)',
          border:schSubTab==='forecast'?'1.5px solid var(--accent-olive)':'1px solid transparent',
          cursor:'pointer'
        }}
      >
        <AppIcon name="mushroom" size={14} style={{marginRight:6}} /> Pronóstico de Cosecha & Oleadas
      </button>
      <button
        type="button"
        onClick={()=>setSchSubTab('b2b')}
        style={{
          fontFamily:'var(--font-body)',fontWeight:700,fontSize:"var(--text-sm)",
          padding:'7px 16px',borderRadius:'var(--sim-r-sm)',
          background:schSubTab==='b2b'?'var(--paper-100)':'transparent',
          color:schSubTab==='b2b'?'var(--ink-900)':'var(--ink-500)',
          border:schSubTab==='b2b'?'1.5px solid var(--accent-olive)':'1px solid transparent',
          cursor:'pointer'
        }}
      >
        <AppIcon name="globe" size={14} style={{marginRight:6}} /> Matriz B2B & Cobertura
      </button>
    </div>

    {/* Subtab 1: Cronograma con Cinética Térmica Tenjo */}
    {schSubTab==='cronograma'&&(
      <div>
        <div className="schctrl">
          <div className="schctl"><label htmlFor="sch-date">Fecha de inoculación</label><input id="sch-date" type="date" value={schDate} onChange={e=>setSchDate(e.target.value)}/></div>
          <div className="schctl"><label htmlFor="sch-key">Especie</label><select id="sch-key" value={schKey} onChange={e=>setSchKey(e.target.value)}>{Object.entries(SPP).map(([k,v])=><option key={k} value={k}>{v.name}</option>)}</select></div>
          <div className="schctl">
            <label htmlFor="sch-temp">Temp. Incubación (°C)</label>
            <div style={{display:'flex',gap:4}}>
              <input id="sch-temp" type="number" min="8" max="32" step="1" value={schTemp} onChange={e=>setSchTemp(parseFloat(e.target.value)||16)} style={{width:65}}/>
              <button type="button" onClick={()=>setSchTemp(16)} title="Tenjo ambiente" style={{fontSize:"var(--text-xs)",padding:'2px 6px',cursor:'pointer',background:schTemp===16?'var(--accent-olive)':'var(--paper-100)',color:schTemp===16?'var(--paper-50)':'var(--ink-700)',border:'1px solid var(--border-soft)'}}>16° Tenjo</button>
              <button type="button" onClick={()=>setSchTemp(24)} title="Cámara térmica" style={{fontSize:"var(--text-xs)",padding:'2px 6px',cursor:'pointer',background:schTemp===24?'var(--accent-olive)':'var(--paper-100)',color:schTemp===24?'var(--paper-50)':'var(--ink-700)',border:'1px solid var(--border-soft)'}}>24° Control</button>
            </div>
          </div>
          {an&&<div style={{padding:'9px 13px',border:'1px solid var(--border-soft)',background:'var(--paper-100)',fontSize:"var(--text-sm)",color:'var(--coral-500)',fontFamily:"var(--font-mono)",alignSelf:'flex-end'}}>EB {an.eb.toFixed(0)}% → tiempos ajustados</div>}
        </div>

        {/* Badge cinético térmico Q10 */}
        {sch&&(
          <div style={{margin:'10px 0 14px',padding:'8px 14px',borderRadius:'var(--sim-r-sm)',background:sch.thermalDelayPct>15?'color-mix(in srgb, var(--status-error) 8%, transparent)':'rgba(77,98,53,.08)',border:`1px solid ${sch.thermalDelayPct>15?'color-mix(in srgb, var(--status-error) 25%, transparent)':'rgba(77,98,53,.25)'}`,fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:sch.thermalDelayPct>15?'var(--coral-700)':'var(--moss-700)',display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
            <span><AppIcon name="temp" size={14} style={{marginRight:6}} /> <b>Cinética Térmica Q10 (2.0):</b> Temp = {sch.ambientTemp}°C · Factor cinético: <b>{sch.thermalFactor.toFixed(2)}x</b> {sch.thermalDelayPct>0?`(+${sch.thermalDelayPct}% tiempo)`:sch.thermalDelayPct<0?`(${sch.thermalDelayPct}% tiempo)`:'(estándar 24°C)'}</span>
            {sch.coldWarn&&<span style={{color:'var(--coral-600)',fontWeight:700}}>{sch.coldWarn}</span>}
          </div>
        )}

        {sch&&(<>
          <div className="schsum">
            <div className="ssc"><div className="ssv">{sch.inc} días</div><div className="ssl">Incubación {sch.thermalDelayPct>20?`(+${sch.thermalDelayPct}% Tenjo)`:''}</div></div>
            <div className="ssc"><div className="ssv" style={{fontSize:20,fontWeight:400,paddingTop:5}}>{sch.first}</div><div className="ssl">Primera cosecha (1ª Oleada {sch.f1Pct}%)</div></div>
            <div className="ssc"><div className="ssv">{sch.tot} días</div><div className="ssl">Ciclo completo (3 Oleadas)</div></div>
          </div>
          <div className="tl">
            {sch.evts.map(e=>(
              <div key={e.key} className={`tle ${e.type}`}>
                <div className="tle-dt">Día {e.day} · {e.ds}</div>
                <div className="tle-t">{e.title}</div>
                <div className="tle-d">{e.detail}</div>
              </div>
            ))}
          </div>
          <div className="lnote">Tiempos calibrados para Tenjo, Cundinamarca (2.600 m.s.n.m., ambiente sin calefacción: 14–16°C vs cámara 22–24°C). Ajustados por cinética Arrhenius Q10 y EB estimada.</div>
        </>)}
      </div>
    )}

    {/* Subtab 2: Pronóstico de Cosecha & Oleadas */}
    {schSubTab==='forecast'&&(()=>{
      const curEb = an?.eb || 90;
      const proj = calculateLotFlushProjection({
        bags: fcBags,
        kgPerBag: fcKgBag,
        moisture: fcMoisture,
        sKey: schKey,
        eb: curEb,
        ambientTemp: schTemp
      });
      const dryMixCost = an?.cost || 1200;
      const costPerFreshKg = curEb > 0 ? (dryMixCost / (curEb / 100)) : 0;
      const sowReq = (typeof calculateSowingRequirement === 'function')
        ? calculateSowingRequirement(fcDeficitTarget, schKey, { kgPerBag: fcKgBag, moisture: fcMoisture, eb: curEb })
        : null;

      return(
        <div>
          <div style={{fontFamily:'var(--font-display)',fontSize:"var(--sim-text-lg)",fontWeight:700,marginBottom:12}}>
            Calculadora de Producción por Oleada (Balance de Materia Seca Estricto)
          </div>
          <div style={{display:'flex',gap:12,flexWrap:'wrap',marginBottom:16,padding:12,background:'var(--paper-50)',border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)'}}>
            <div style={{display:'flex',flexDirection:'column',gap:4}}>
              <label style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",fontWeight:700}}>Número de bolsas</label>
              <input type="number" min="1" max="10000" value={fcBags} onChange={e=>setFcBags(parseInt(e.target.value,10)||1)} style={{width:90,padding:'5px 8px'}}/>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:4}}>
              <label style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",fontWeight:700}}>Peso húmedo / bolsa (kg)</label>
              <input type="number" min="0.5" max="10" step="0.1" value={fcKgBag} onChange={e=>setFcKgBag(parseFloat(e.target.value)||1.5)} style={{width:90,padding:'5px 8px'}}/>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:4}}>
              <label style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",fontWeight:700}}>Humedad sustrato (%)</label>
              <input type="number" min="40" max="85" step="1" value={fcMoisture} onChange={e=>setFcMoisture(parseFloat(e.target.value)||65)} style={{width:80,padding:'5px 8px'}}/>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:4}}>
              <label style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",fontWeight:700}}>Especie</label>
              <select value={schKey} onChange={e=>setSchKey(e.target.value)} style={{padding:'5px 8px'}}>
                {Object.entries(SPP).map(([k,v])=><option key={k} value={k}>{v.name}</option>)}
              </select>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:4,justifyContent:'flex-end'}}>
              <span style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-500)'}}>
                EB objetivo: <b>{curEb.toFixed(0)}%</b> · Materia seca/bolsa: <b>{(fcKgBag * (1 - fcMoisture / 100)).toFixed(2)} kg</b>
              </span>
            </div>
          </div>

          {/* Resultados del lote */}
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:12,marginBottom:16}}>
            <div style={{padding:12,background:'var(--paper-100)',border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)'}}>
              <div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",color:'var(--ink-500)',textTransform:'uppercase',fontWeight:700}}>Sustrato Total</div>
              <div style={{fontFamily:'var(--font-mono)',fontSize:22,fontWeight:700,color:'var(--ink-900)',marginTop:4}}>{(fcBags * fcKgBag).toFixed(1)} <span style={{fontSize:14}}>kg húmedo</span></div>
              <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-500)',marginTop:2}}>{proj.totalDryKg} kg materia seca (base real de EB)</div>
            </div>
            <div style={{padding:12,background:'rgba(77,98,53,.07)',border:'1px solid var(--accent-olive)',borderRadius:'var(--sim-r-sm)'}}>
              <div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",color:'var(--moss-800)',textTransform:'uppercase',fontWeight:700}}>Cosecha Total Proyectada</div>
              <div style={{fontFamily:'var(--font-mono)',fontSize:22,fontWeight:700,color:'var(--moss-800)',marginTop:4}}>{proj.totalKg} <span style={{fontSize:14}}>kg fresco</span></div>
              <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--moss-700)',marginTop:2}}>~{(proj.totalKg / fcBags).toFixed(2)} kg fresco / bolsa</div>
            </div>
            <div style={{padding:12,background:'var(--paper-100)',border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)'}}>
              <div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",color:'var(--ink-500)',textTransform:'uppercase',fontWeight:700}}>Costo Sustrato / kg Hongo</div>
              <div style={{fontFamily:'var(--font-mono)',fontSize:22,fontWeight:700,color:'var(--coral-600)',marginTop:4}}>${Math.round(costPerFreshKg).toLocaleString('es-CO')} <span style={{fontSize:12}}>COP/kg</span></div>
              <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-500)',marginTop:2}}>Mezcla seca: ${Math.round(dryMixCost).toLocaleString('es-CO')}/kg ÷ ({curEb.toFixed(0)}% EB)</div>
            </div>
          </div>

          {/* Desglose de oleadas */}
          <div style={{marginBottom:18}}>
            <div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",fontWeight:700,textTransform:'uppercase',color:'var(--ink-500)',marginBottom:8}}>Desglose de Oleadas (Matriz Biológica Específica)</div>
            <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
              <div style={{flex:1,minWidth:140,padding:12,background:'rgba(184,97,77,.08)',border:'1px solid var(--coral-500)',borderRadius:'var(--sim-r-sm)'}}>
                <div style={{fontWeight:700,color:'var(--coral-500)',fontSize:"var(--text-sm)"}}>1ª Oleada (Fl. 1)</div>
                <div style={{fontSize:24,fontFamily:'var(--font-mono)',fontWeight:700,color:'var(--coral-500)',marginTop:4}}>{proj.flush1.kg} kg</div>
                <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-600)',marginTop:2}}>{Math.round(proj.flush1.pct * 100)}% de la cosecha</div>
              </div>
              <div style={{flex:1,minWidth:140,padding:12,background:'rgba(77,98,53,.07)',border:'1px solid var(--accent-olive)',borderRadius:'var(--sim-r-sm)'}}>
                <div style={{fontWeight:700,color:'var(--accent-olive)',fontSize:"var(--text-sm)"}}>2ª Oleada (Fl. 2)</div>
                <div style={{fontSize:24,fontFamily:'var(--font-mono)',fontWeight:700,color:'var(--accent-olive)',marginTop:4}}>{proj.flush2.kg} kg</div>
                <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-600)',marginTop:2}}>{Math.round(proj.flush2.pct * 100)}% de la cosecha</div>
              </div>
              <div style={{flex:1,minWidth:140,padding:12,background:'rgba(160,120,40,.07)',border:'1px solid var(--ochre-500)',borderRadius:'var(--sim-r-sm)'}}>
                <div style={{fontWeight:700,color:'var(--ochre-500)',fontSize:"var(--text-sm)"}}>3ª Oleada (Fl. 3)</div>
                <div style={{fontSize:24,fontFamily:'var(--font-mono)',fontWeight:700,color:'var(--ochre-500)',marginTop:4}}>{proj.flush3.kg} kg</div>
                <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-600)',marginTop:2}}>{Math.round(proj.flush3.pct * 100)}% de la cosecha</div>
              </div>
            </div>
          </div>

          {/* Calculadora Inversa: Requerimiento de Siembra */}
          <div style={{padding:14,background:'var(--paper-100)',border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)'}}>
            <div style={{fontFamily:'var(--font-display)',fontSize:"var(--text-base)",fontWeight:700,marginBottom:6}}>Recomendación de Siembra para Déficit Comercial</div>
            <div style={{display:'flex',alignItems:'center',gap:10,flexWrap:'wrap',marginBottom:8}}>
              <label style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",fontWeight:700}}>Meta de cosecha requerida (kg):</label>
              <input type="number" min="1" max="5000" value={fcDeficitTarget} onChange={e=>setFcDeficitTarget(parseFloat(e.target.value)||25)} style={{width:90,padding:'4px 8px'}}/>
            </div>
            {sowReq&&(
              <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)",color:'var(--ink-800)',background:'var(--paper-50)',padding:'10px 12px',borderRadius:'var(--sim-r-sm)',border:'1px solid var(--border-soft)'}}>
                <AppIcon name="wand" size={14} style={{marginRight:6}} /> <b>Plan de inoculación:</b> {sowingRecommendation(fcDeficitTarget, schKey, { kgPerBag: fcKgBag, moisture: fcMoisture, eb: curEb })}
              </div>
            )}
          </div>
        </div>
      );
    })()}

    {/* Subtab 3: Matriz B2B & Cobertura */}
    {schSubTab==='b2b'&&(()=>{
      const curEb = an?.eb || 90;
      const currentLotProj = calculateLotFlushProjection({
        bags: fcBags,
        kgPerBag: fcKgBag,
        moisture: fcMoisture,
        sKey: schKey,
        eb: curEb
      });
      const coverage = matchWeeklyCoverage(currentLotProj, b2bCommitments);
      const statusIcon = coverage.superavit > 0 ? superavit : coverage.deficit > 0 ? deficit : cobertura;

      return(
        <div>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12,flexWrap:'wrap',gap:8}}>
            <div style={{fontFamily:'var(--font-display)',fontSize:"var(--sim-text-lg)",fontWeight:700}}>
              Matriz B2B: Oferta Semanal Proyectada vs Compromisos Comerciales
            </div>
            <div style={{padding:'6px 12px',borderRadius:'var(--sim-r-sm)',background:'var(--paper-100)',border:'1px solid var(--border-soft)',fontFamily:'var(--font-mono)',fontSize:"var(--text-sm)"}}>
              Estado general: {statusIcon} <b>{coverage.cobertura}% de cobertura</b>
            </div>
          </div>

          {/* Resumen numérico */}
          <div style={{display:'flex',gap:12,marginBottom:16,flexWrap:'wrap'}}>
            <div style={{flex:1,minWidth:150,padding:12,background:'var(--paper-100)',border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)'}}>
              <div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",color:'var(--ink-500)',textTransform:'uppercase',fontWeight:700}}>Cosecha Disponible Proyectada</div>
              <div style={{fontFamily:'var(--font-mono)',fontSize:22,fontWeight:700,color:'var(--ink-900)',marginTop:4}}>{coverage.totalProyectado} kg</div>
            </div>
            <div style={{flex:1,minWidth:150,padding:12,background:'var(--paper-100)',border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)'}}>
              <div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",color:'var(--ink-500)',textTransform:'uppercase',fontWeight:700}}>Compromisos B2B Restaurantes</div>
              <div style={{fontFamily:'var(--font-mono)',fontSize:22,fontWeight:700,color:'var(--ink-900)',marginTop:4}}>{coverage.totalComprometido} kg</div>
            </div>
            <div style={{flex:1,minWidth:150,padding:12,background:coverage.superavit>0?'rgba(77,98,53,.08)':'color-mix(in srgb, var(--status-error) 8%, transparent)',border:`1px solid ${coverage.superavit>0?'var(--accent-olive)':'var(--coral-500)'}`,borderRadius:'var(--sim-r-sm)'}}>
              <div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-xs)",color:coverage.superavit>0?'var(--moss-800)':'var(--coral-600)',textTransform:'uppercase',fontWeight:700}}>
                {coverage.superavit>0?'Superávit Comercial':'Déficit Comercial'}
              </div>
              <div style={{fontFamily:'var(--font-mono)',fontSize:22,fontWeight:700,color:coverage.superavit>0?'var(--moss-800)':'var(--coral-600)',marginTop:4}}>
                {coverage.superavit>0?`+${coverage.superavit} kg`:`-${coverage.deficit} kg`}
              </div>
            </div>
          </div>

          {/* Tabla de pedidos B2B */}
          <div style={{border:'1px solid var(--border-soft)',borderRadius:'var(--sim-r-sm)',overflow:'hidden',marginBottom:16}}>
            <table style={{width:'100%',borderCollapse:'collapse',fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)"}}>
              <thead>
                <tr style={{background:'var(--paper-100)',borderBottom:'1px solid var(--border-soft)',textAlign:'left'}}>
                  <th style={{padding:'8px 12px'}}>Semana</th>
                  <th style={{padding:'8px 12px'}}>Cliente B2B</th>
                  <th style={{padding:'8px 12px'}}>Especie</th>
                  <th style={{padding:'8px 12px',textAlign:'right'}}>Compromiso</th>
                </tr>
              </thead>
              <tbody>
                {b2bCommitments.map((c,i)=>(
                  <tr key={i} style={{borderBottom:i<b2bCommitments.length-1?'1px solid var(--border-soft)':'none'}}>
                    <td style={{padding:'8px 12px',fontWeight:700}}>{c.semana}</td>
                    <td style={{padding:'8px 12px'}}>{c.cliente}</td>
                    <td style={{padding:'8px 12px'}}>{SPP[c.speciesKey]?.name || c.speciesKey}</td>
                    <td style={{padding:'8px 12px',textAlign:'right',fontWeight:700}}>{c.kgComprometidos} kg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Alerta de siembra en caso de déficit */}
          {coverage.deficit>0&&(
            <div style={{padding:14,background:'color-mix(in srgb, var(--status-error) 8%, transparent)',border:'1px solid var(--coral-500)',borderRadius:'var(--sim-r-sm)'}}>
              <div style={{fontFamily:'var(--font-body)',fontSize:"var(--text-sm)",fontWeight:700,color:'var(--coral-700)',marginBottom:4,display:'flex',alignItems:'center',gap:6}}>
                <span>{deficit}</span> Déficit comercial proyectado: {coverage.deficit} kg de hongo fresco
              </div>
              <div style={{fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--ink-800)'}}>
                <b>Acción requerida:</b> {sowingRecommendation(coverage.deficit, schKey, { kgPerBag: fcKgBag, moisture: fcMoisture, eb: curEb })}
              </div>
            </div>
          )}
          {coverage.superavit>0&&(
            <div style={{padding:12,background:'rgba(77,98,53,.08)',border:'1px solid var(--accent-olive)',borderRadius:'var(--sim-r-sm)',fontFamily:'var(--font-mono)',fontSize:"var(--text-xs)",color:'var(--moss-800)'}}>
              <span>{superavit}</span> Cobertura plena ({coverage.cobertura}%). Cuentas con {coverage.superavit} kg de superávit para nuevos clientes o venta directa en granja Tenjo.
            </div>
          )}
        </div>
      );
    })()}
  </div>
);
