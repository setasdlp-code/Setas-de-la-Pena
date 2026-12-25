// Tablero de clima y salas. Es un hook: SimuladorShell lo llama en cada render para conservar su estado al cambiar de pestaña.
// El estado compartido vive en SimuladorShell y llega por parámetro.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const useClimateDashboardView=({props,serverClimateFeed,setServerClimateRetry,tab,setShowEsp32ConfigModal,setShowAutoclaveModal,setShowCoCultivationModal,setCoCultSelectedSpecies,setShowPostHarvestModal,ROOMS_CONFIG,selectedClimateRoom,setSelectedClimateRoom,climateTimeRange,setClimateTimeRange,setShowIoTHub,iotHubTriggerRef,injectedClimateReadings,liveTelemetry,bitLotes,bitBolsas,roomEvents,roomCycles,buildRoomNodeAutomation,cycleClock,cycleTargetsApi,effectiveRoomBands,renderRoomCyclePanel,roomEventId,pushRoomEvents,activeCulinaryKey,setActiveCulinaryKey,tempProj,setTempProj,rhProj,setRhProj,co2Proj,setCo2Proj})=>{
  const climateMath = typeof window !== 'undefined' ? window.SetasClimate : null;
  // Tablero de salas: toda la proyección (ocupación, ambiente, alertas,
  // próxima acción) la calcula SetasRoomState.buildRoomBoard — aquí sólo se
  // adapta la telemetría en vivo a la forma que ese módulo espera y se
  // pinta lo que devuelve, sin repetir ninguno de sus cálculos.
  const roomStateApi = typeof window !== 'undefined' ? window.SetasRoomState : null;
  const roomBoardNowMs = Date.now();
  const roomBoardTelemetry = {};
  Object.keys((liveTelemetry.snapshot && liveTelemetry.snapshot.rooms) || {}).forEach(roomId => {
    const sample = liveTelemetry.snapshot.rooms[roomId].sample || {};
    roomBoardTelemetry[roomId] = {
      latest: { temperature_c: sample.temperature_c, rh_pct: sample.rh_pct, co2_ppm: sample.co2_ppm },
      lastUpdateAt: sample.lastUpdateAt,
    };
  });
  const roomBoard = roomStateApi ? roomStateApi.buildRoomBoard({
    rooms: Object.values(ROOMS_CONFIG), lotes: bitLotes, bolsas: bitBolsas,
    events: roomEvents, telemetry: roomBoardTelemetry, nowMs: roomBoardNowMs,
  }) : [];
  let cameras=[];
  // TODO Stage 4: cámaras demo
  try{ cameras=JSON.parse(props.hoyCamarasJson||'[]'); }catch(e){ cameras=[]; }
  const room = ROOMS_CONFIG[selectedClimateRoom] || ROOMS_CONFIG.martha_01;
  const selectedCamera=cameras.find(c=>c.id===room.cameraId)||cameras[0]||null;
  const CAMERA_TO_ROOM={incub:'incubacion_01',martha:'martha_01',cloudlab:'cloudlab_844'};

  // Obtener lotes activos alojados en esta sala
  // Un lote sin sala no se atribuye a ninguna (antes caía en martha_01 y, con la
  // sala vacía, se tomaba el primer lote de la Bitácora): las bandas de clima se
  // evaluaban contra una especie que podía no estar en la sala.
  const lotesEnSala = roomStateApi ? roomStateApi.lotesInRoom(bitLotes, selectedClimateRoom) : [];
  const lotesSinSala = roomStateApi ? roomStateApi.lotesWithoutRoom(bitLotes) : [];
  const mainLote = lotesEnSala[0] || null;
  const activeSpeciesInRoom = Array.from(new Set(
    lotesEnSala.map(l => l.especie || l.speciesKey || l.sKey).filter(Boolean)
  ));
  const coCultRoomOpt = activeSpeciesInRoom.length > 1
    ? (typeof engineOptimizeChamberSetpoints === 'function'
        ? engineOptimizeChamberSetpoints(activeSpeciesInRoom)
        : (typeof SetasCoCultivation !== 'undefined' && typeof SetasCoCultivation.optimizeChamberSetpoints === 'function'
            ? SetasCoCultivation.optimizeChamberSetpoints(activeSpeciesInRoom)
            : null))
    : null;

  // Targets por sala desde la fuente única (ROOM_TARGET_BANDS): las mismas
  // bandas que evalúa el motor de umbrales del puente en vivo, para que el
  // dashboard y el cockpit de Hoy nunca discrepen sobre qué es "en rango".
  // Con un ciclo de sala activo, sus bandas reemplazan las fijas de la sala.
  const defaultTargets = effectiveRoomBands[selectedClimateRoom] || ROOM_TARGET_BANDS[selectedClimateRoom] || ROOM_TARGET_BANDS.martha_01;
  // Origen de cada banda efectiva. ROOM_TARGET_BANDS no tiene procedencia:
  // donde se usa como banda efectiva se declara "predeterminado de la app, sin fuente".
  const roomBandOrigins = (cycleTargetsApi && cycleTargetsApi.bandOrigins
    ? cycleTargetsApi.bandOrigins(ROOM_TARGET_BANDS, roomCycles, cycleClock)[selectedClimateRoom]
    : null) || {};

  // Datos de telemetría actuales.
  const demoRoom = DEMO_ROOM_METRICS[selectedClimateRoom] || DEMO_ROOM_METRICS.martha_01;
  const baseMetrics = { temp: demoRoom.temperature_c, rh: demoRoom.rh_pct, co2: demoRoom.co2_ppm, subTemp: demoRoom.substrate_temperature_c, timestamp: 'referencia de modelo · sin lectura de sonda' };
  // El shell entrega '—' cuando no hay sonda: solo cuentan lecturas numéricas.
  const physicalMetrics={};
  if(selectedCamera){
    [['temp','liveTemp'],['rh','liveHum'],['co2','liveCo2']].forEach(([k,src])=>{
      const v=Number(selectedCamera[src]);
      if(selectedCamera[src]!=null&&selectedCamera[src]!==''&&Number.isFinite(v)) physicalMetrics[k]=v;
    });
    if(Object.keys(physicalMetrics).length) physicalMetrics.timestamp='monitor de cámara';
  }
  const injected = injectedClimateReadings[selectedClimateRoom];

  // Telemetría real del puente (WebSocket / MQTT / Firestore), ya compensada
  // por altitud. Se arma métrica por métrica porque una sala puede tener sonda
  // de T°/HR en línea y todavía no la de CO₂.
  const roomLive = liveTelemetry.roomLive(selectedClimateRoom);
  const liveSample = (roomLive && roomLive.sample) || {};
  const liveMetrics = {};
  if (Number.isFinite(liveSample.temperature_c)) liveMetrics.temp = liveSample.temperature_c;
  if (Number.isFinite(liveSample.rh_pct)) liveMetrics.rh = liveSample.rh_pct;
  if (Number.isFinite(liveSample.co2_ppm)) liveMetrics.co2 = liveSample.co2_ppm;
  if (Number.isFinite(liveSample.substrate_temperature_c)) liveMetrics.subTemp = liveSample.substrate_temperature_c;
  const hasLiveMetrics = Object.keys(liveMetrics).length > 0;
  if (hasLiveMetrics) liveMetrics.timestamp = `${liveAgeLabel(roomLive.ageMs)} · ${(liveSample.sources||[]).join(' + ')||'en vivo'}`;

  // Prioridad: telemetría en vivo > webhook manual > monitor de cámara > demo.
  const currentMetrics = { ...baseMetrics, ...physicalMetrics, ...(injected||{}), ...liveMetrics };
  const liveRoomAlerts = liveTelemetry.roomAlerts(selectedClimateRoom);
  const co2Correction = liveSample.co2_correction || null;

  const CULINARY_PROFILES = {
    firme: {
      name: "Textura Firme / Carne Densa",
      gastronomy: "Evita que la seta quede babosa al saltear. Menos agua libre.",
      tempIdeal: 14.0,
      tempRange: [13.0, 15.0],
      rhIdeal: 82.0,
      rhRange: [80.0, 84.0],
      co2Ideal: 700,
      co2Max: 850,
      directives: "Reducir la temperatura para ralentizar la división celular y mantener la HR a 82% para evitar la absorción pasiva de agua.",
      morphology: "Sombrero de carne gruesa y compacta, cutícula resistente al calor. Ideal para sellar o asar a la parrilla."
    },
    gigante: {
      name: "Sombrero Gigante / Tipo Bistec",
      gastronomy: "Sombrero ultra expandido, ideal para rellenar o asar entero.",
      tempIdeal: 18.0,
      tempRange: [16.0, 20.0],
      rhIdeal: 91.0,
      rhRange: [88.0, 93.0],
      co2Ideal: 450,
      co2Max: 600,
      directives: "Activar FAE continuo para bajar el CO₂ al mínimo (< 500 ppm), estimulando la expansión del diámetro de los sombreros.",
      morphology: "Sombreros carnosos de gran diámetro (>12 cm), tallos cortos y delgados. Estructura celular delgada y expandida."
    },
    crujiente: {
      name: "Tallo Carnoso y Crujiente",
      gastronomy: "Fibras densas y crujientes al morder. Excelente para brochetas Yakitori.",
      tempIdeal: 17.0,
      tempRange: [15.0, 19.0],
      rhIdeal: 85.0,
      rhRange: [82.0, 88.0],
      co2Ideal: 1050,
      co2Max: 1200,
      directives: "Reducir ligeramente la extracción para acumular CO₂ (alrededor de 1000 ppm), induciendo al pie a estirarse en busca de oxígeno.",
      morphology: "Pie elongado y cilíndrico muy grueso, sombreros moderados. Textura al dente (crujiente)."
    },
    umami: {
      name: "Sabor Umami Concentrado",
      gastronomy: "Mayor concentración de glutamato natural. Sabor profundo a bosque.",
      tempIdeal: 11.5,
      tempRange: [10.0, 13.0],
      rhIdeal: 87.0,
      rhRange: [85.0, 90.0],
      co2Ideal: 600,
      co2Max: 750,
      directives: "Climatiza la carpa a temperaturas frías (10–13°C). El estrés por frío induce la producción de aminoácidos libres.",
      morphology: "Seta de coloración gris oscura intensa, sombreros pequeños y robustos. Perfil de sabor fuertemente umami."
    },
    conservacion: {
      name: "Máxima Vida Útil / Cap Seco",
      gastronomy: "Se conserva fresco por más días en nevera. No acumula mucílago.",
      tempIdeal: 15.0,
      tempRange: [14.0, 16.0],
      rhIdeal: 75.0,
      rhRange: [70.0, 78.0],
      co2Ideal: 650,
      co2Max: 800,
      directives: "Bajar la humedad al 75% en las últimas 48 horas antes de cosechar para endurecer y secar la superficie exterior del sombrero.",
      morphology: "Superficie del sombrero deshidratada y sellada contra la oxidación. Resistente a la manipulación en cocina."
    }
  };

  const [dragNode, setDragNode] = useState(null);

  const canvasRef = useRef(null);
  const ptCO2Proj = useRef({ x: 0, y: 0 });
  const ptTempProj = useRef({ x: 0, y: 0 });
  const ptHumProj = useRef({ x: 0, y: 0 });

  const handleCulinarySelect = (key) => {
    setActiveCulinaryKey(key);
    const p = CULINARY_PROFILES[key];
    setTempProj(p.tempIdeal);
    setRhProj(p.rhIdeal);
    setCo2Proj(p.co2Ideal);
  };

  const getMousePos = (canvas, e) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const checkHit = (pos, pt) => {
    const dx = pos.x - pt.x;
    const dy = pos.y - pt.y;
    return Math.sqrt(dx * dx + dy * dy) < 14;
  };

  const handleMouseDown = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pos = getMousePos(canvas, e);
    
    if (checkHit(pos, ptCO2Proj.current)) {
      setDragNode('co2');
    } else if (checkHit(pos, ptTempProj.current)) {
      setDragNode('temp');
    } else if (checkHit(pos, ptHumProj.current)) {
      setDragNode('rh');
    }
  };

  const handleMouseMove = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pos = getMousePos(canvas, e);
    
    if (dragNode) {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const rMax = 80;
      
      const dx = pos.x - cx;
      const dy = pos.y - cy;
      
      let angle = 0;
      if (dragNode === 'co2') angle = -Math.PI / 2;
      else if (dragNode === 'temp') angle = Math.PI / 6;
      else if (dragNode === 'rh') angle = 5 * Math.PI / 6;
      
      const ux = Math.cos(angle);
      const uy = Math.sin(angle);
      
      const proj = dx * ux + dy * uy;
      const v = Math.max(0, Math.min(1.0, proj / rMax));
      
      if (dragNode === 'co2') {
        const val = Math.round(300 + v * 1900);
        setCo2Proj(val);
      } else if (dragNode === 'temp') {
        const val = 8 + v * 24;
        setTempProj(Number((Math.round(val * 2) / 2).toFixed(1)));
      } else if (dragNode === 'rh') {
        const val = Math.round(40 + v * 59);
        setRhProj(val);
      }
    } else {
      if (checkHit(pos, ptCO2Proj.current) || checkHit(pos, ptTempProj.current) || checkHit(pos, ptHumProj.current)) {
        canvas.style.cursor = 'pointer';
      } else {
        canvas.style.cursor = 'default';
      }
    }
  };

  const handleTouchStart = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const touches = e.touches;
    if (!touches || touches.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const pos = {
      x: touches[0].clientX - rect.left,
      y: touches[0].clientY - rect.top
    };
    
    if (checkHit(pos, ptCO2Proj.current) || checkHit(pos, ptTempProj.current) || checkHit(pos, ptHumProj.current)) {
      e.preventDefault();
      if (checkHit(pos, ptCO2Proj.current)) setDragNode('co2');
      else if (checkHit(pos, ptTempProj.current)) setDragNode('temp');
      else if (checkHit(pos, ptHumProj.current)) setDragNode('rh');
    }
  };

  const handleTouchMove = (e) => {
    if (!dragNode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const touches = e.touches;
    if (!touches || touches.length === 0) return;
    e.preventDefault();
    
    const rect = canvas.getBoundingClientRect();
    const pos = {
      x: touches[0].clientX - rect.left,
      y: touches[0].clientY - rect.top
    };

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const rMax = 80;
    
    const dx = pos.x - cx;
    const dy = pos.y - cy;
    
    let angle = 0;
    if (dragNode === 'co2') angle = -Math.PI / 2;
    else if (dragNode === 'temp') angle = Math.PI / 6;
    else if (dragNode === 'rh') angle = 5 * Math.PI / 6;
    
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);
    
    const proj = dx * ux + dy * uy;
    const v = Math.max(0, Math.min(1.0, proj / rMax));
    
    if (dragNode === 'co2') {
      const val = Math.round(300 + v * 1900);
      setCo2Proj(val);
    } else if (dragNode === 'temp') {
      const val = 8 + v * 24;
      setTempProj(Number((Math.round(val * 2) / 2).toFixed(1)));
    } else if (dragNode === 'rh') {
      const val = Math.round(40 + v * 59);
      setRhProj(val);
    }
  };

  useEffect(() => {
    const handleMouseUpGlobal = () => {
      setDragNode(null);
    };
    window.addEventListener('mouseup', handleMouseUpGlobal);
    return () => {
      window.removeEventListener('mouseup', handleMouseUpGlobal);
    };
  }, []);

  const p = CULINARY_PROFILES[activeCulinaryKey];
  const errTemp = Math.abs(tempProj - p.tempIdeal) / 5.0;
  const errRH = Math.abs(rhProj - p.rhIdeal) / 15.0;
  const errCO2 = Math.abs(co2Proj - p.co2Ideal) / 500.0;
  const avgError = (errTemp + errRH + errCO2) / 3.0;
  const matchScore = Math.max(0, Math.min(100, Math.round((1.0 - avgError) * 100)));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const tk = (n, fb) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || fb;
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    
    ctx.clearRect(0, 0, w, h);
    
    ctx.strokeStyle = 'rgba(30, 29, 25, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 75, 0, 2 * Math.PI);
    ctx.stroke();

    const angles = [-Math.PI / 2, Math.PI / 6, 5 * Math.PI / 6];
    ctx.strokeStyle = 'rgba(30, 29, 25, 0.08)';
    ctx.lineWidth = 1;
    angles.forEach(ang => {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * 90, cy + Math.sin(ang) * 90);
      ctx.stroke();
    });

    ctx.fillStyle = tk('--text-metadata', '#6B6759');
    ctx.font = '9px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CO₂ (FAE)', cx, cy - 83);
    ctx.fillText('TEMP', cx + Math.cos(angles[1]) * 105, cy + Math.sin(angles[1]) * 105 - 2);
    ctx.fillText('HUM (VPD)', cx + Math.cos(angles[2]) * 105, cy + Math.sin(angles[2]) * 105 - 2);

    const rMax = 80;

    const vCO2Id = (p.co2Ideal - 300) / 1900;
    const vTempId = (p.tempIdeal - 8) / 24;
    const vHumId = (p.rhIdeal - 40) / 59;

    const ptCO2Id = { x: cx + Math.cos(angles[0]) * vCO2Id * rMax, y: cy + Math.sin(angles[0]) * vCO2Id * rMax };
    const ptTempId = { x: cx + Math.cos(angles[1]) * vTempId * rMax, y: cy + Math.sin(angles[1]) * vTempId * rMax };
    const ptHumId = { x: cx + Math.cos(angles[2]) * vHumId * rMax, y: cy + Math.sin(angles[2]) * vHumId * rMax };
    
    ctx.strokeStyle = 'rgba(30, 29, 25, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([2, 4]);
    ctx.beginPath();
    ctx.moveTo(ptCO2Id.x, ptCO2Id.y);
    ctx.lineTo(ptTempId.x, ptTempId.y);
    ctx.lineTo(ptHumId.x, ptHumId.y);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);

    const vCO2Act = (((currentMetrics.co2) || 600) - 300) / 1900;
    const vTempAct = (((currentMetrics.temp) || 16) - 8) / 24;
    const vHumAct = (((currentMetrics.rh) || 80) - 40) / 59;

    const ptCO2Act = { x: cx + Math.cos(angles[0]) * vCO2Act * rMax, y: cy + Math.sin(angles[0]) * vCO2Act * rMax };
    const ptTempAct = { x: cx + Math.cos(angles[1]) * vTempAct * rMax, y: cy + Math.sin(angles[1]) * vTempAct * rMax };
    const ptHumAct = { x: cx + Math.cos(angles[2]) * vHumAct * rMax, y: cy + Math.sin(angles[2]) * vHumAct * rMax };

    ctx.globalAlpha = 0.18; ctx.fillStyle = tk('--status-ok', '#2E3B2F'); 
    ctx.strokeStyle = tk('--status-ok', '#2E3B2F'); 
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(ptCO2Act.x, ptCO2Act.y);
    ctx.lineTo(ptTempAct.x, ptTempAct.y);
    ctx.lineTo(ptHumAct.x, ptHumAct.y);
    ctx.closePath();
    ctx.fill(); ctx.globalAlpha = 1;
    ctx.stroke();

    ctx.fillStyle = tk('--status-ok', '#2E3B2F');
    [ptCO2Act, ptTempAct, ptHumAct].forEach(pt => {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4, 0, 2 * Math.PI);
      ctx.fill();
    });

    const vCO2Proj = (co2Proj - 300) / 1900;
    const vTempProj = (tempProj - 8) / 24;
    const vHumProj = (rhProj - 40) / 59;

    ptCO2Proj.current = { x: cx + Math.cos(angles[0]) * vCO2Proj * rMax, y: cy + Math.sin(angles[0]) * vCO2Proj * rMax };
    ptTempProj.current = { x: cx + Math.cos(angles[1]) * vTempProj * rMax, y: cy + Math.sin(angles[1]) * vTempProj * rMax };
    ptHumProj.current = { x: cx + Math.cos(angles[2]) * vHumProj * rMax, y: cy + Math.sin(angles[2]) * vHumProj * rMax };

    ctx.strokeStyle = tk('--status-warn-text', '#866629'); 
    ctx.lineWidth = 2.5;
    ctx.setLineDash([4, 3]); 
    ctx.beginPath();
    ctx.moveTo(ptCO2Proj.current.x, ptCO2Proj.current.y);
    ctx.lineTo(ptTempProj.current.x, ptTempProj.current.y);
    ctx.lineTo(ptHumProj.current.x, ptHumProj.current.y);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]); 

    ctx.fillStyle = tk('--status-warn-text', '#866629');
    [ptCO2Proj.current, ptTempProj.current, ptHumProj.current].forEach(pt => {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4.5, 0, 2 * Math.PI);
      ctx.fill();
    });
  }, [tempProj, rhProj, co2Proj, currentMetrics.temp, currentMetrics.rh, currentMetrics.co2, activeCulinaryKey]);

  if (tab !== 'clima') return null;

  // Cálculos psicrométricos
  const vpd = climateMath ? climateMath.calcVPD(currentMetrics.temp, currentMetrics.rh) : 0.21;
  const dewPoint = climateMath ? climateMath.calcDewPoint(currentMetrics.temp, currentMetrics.rh) : 15.7;
  const climateHealth = climateMath ? climateMath.evalClimateHealth({
    tC: currentMetrics.temp,
    rhPct: currentMetrics.rh,
    co2Ppm: currentMetrics.co2,
    targets: defaultTargets
  }) : { severity: 'optimal', alerts: [] };

  // Series históricas según rango seleccionado
  const numPoints = climateTimeRange === '1h' ? 12 : climateTimeRange === '6h' ? 24 : 36;
  const baseTemp = currentMetrics.temp;
  const baseRh = currentMetrics.rh;
  const baseCo2 = currentMetrics.co2;

  const generatedTempSeries = Array.from({ length: numPoints }, (_, i) => {
    const noise = Math.sin(i * 0.4) * 0.6 + (Math.cos(i * 0.7) * 0.3);
    return Math.round((baseTemp + noise) * 10) / 10;
  });

  const generatedRhSeries = Array.from({ length: numPoints }, (_, i) => {
    const noise = Math.cos(i * 0.3) * 2.5 + (Math.sin(i * 0.8) * 1.2);
    return Math.round(Math.min(99, Math.max(70, baseRh + noise)) * 10) / 10;
  });

  const generatedCo2Series = Array.from({ length: numPoints }, (_, i) => {
    const noise = Math.sin(i * 0.5) * 80 + (Math.cos(i * 0.3) * 45);
    return Math.round(baseCo2 + noise);
  });

  const take=climateTimeRange==='1h'?6:(climateTimeRange==='6h'?12:24);
  const cameraSeries=(key,fallback)=>{
    const values=!injected&&Array.isArray(selectedCamera?.[key])?selectedCamera[key].slice(-take):[];
    return values.length>1?values:fallback;
  };
  // Serie real del buffer circular del puente. Solo sustituye a la curva del
  // shell (que es una senoide sembrada con el id de cámara) cuando hay al
  // menos dos puntos medidos: con uno solo no hay curva que dibujar, y una
  // línea plana falsa se lee como una cámara estable que nadie midió.
  const liveSeriesFor=(metric,fallback)=>{
    const values=(roomLive&&roomLive.series&&roomLive.series[metric])||[];
    return values.length>1?values.slice(-take):fallback;
  };
  const tempSeries=liveSeriesFor('temperature_c',cameraSeries('tempSeries',generatedTempSeries));
  const rhSeries=liveSeriesFor('rh_pct',cameraSeries('humSeries',generatedRhSeries));
  const co2Series=liveSeriesFor('co2_ppm',cameraSeries('co2Series',generatedCo2Series));
  const seriesAreLive=((roomLive&&roomLive.series&&roomLive.series.temperature_c)||[]).length>1;

  const tempMin = Math.min(...tempSeries);
  const tempMax = Math.max(...tempSeries);
  const rhMin = Math.min(...rhSeries);
  const rhMax = Math.max(...rhSeries);
  const co2Min = Math.min(...co2Series);
  const co2Max = Math.max(...co2Series);

  const CLIMATE_SCALE = { temp: [12, 24], rh: [70, 100], co2: [300, 1200] };
  const tempPoints = climateMath ? climateMath.generateSvgPolyline(tempSeries, null, { width: 500, height: 120, padding: 8, yMin: CLIMATE_SCALE.temp[0], yMax: CLIMATE_SCALE.temp[1] }) : '';
  const rhPoints = climateMath ? climateMath.generateSvgPolyline(rhSeries, null, { width: 500, height: 120, padding: 8, yMin: CLIMATE_SCALE.rh[0], yMax: CLIMATE_SCALE.rh[1] }) : '';
  const co2Points = climateMath ? climateMath.generateSvgPolyline(co2Series, null, { width: 500, height: 120, padding: 8, yMin: CLIMATE_SCALE.co2[0], yMax: CLIMATE_SCALE.co2[1] }) : '';
  // Bandas objetivo con la misma escala que generateSvgPolyline (alto 120,
  // padding 8), derivadas de las bandas de la sala — antes eran rectángulos
  // en píxeles fijos que solo coincidían por casualidad con martha_01.
  const climateY = (value, [lo, hi]) => {
    const v = Math.min(hi, Math.max(lo, Number(value)));
    return 112 - ((v - lo) / ((hi - lo) || 1)) * 104;
  };
  const climateBand = (band, scale) => {
    if (!band || !Number.isFinite(Number(band.min)) || !Number.isFinite(Number(band.max))) return null;
    const yTop = climateY(band.max, scale);
    const yBottom = climateY(band.min, scale);
    const target = Number.isFinite(Number(band.target)) ? climateY(band.target, scale) : null;
    return { y: yTop, height: Math.max(0, yBottom - yTop), target };
  };
  const tempBand = climateBand(defaultTargets.temperature_c, CLIMATE_SCALE.temp);
  const rhBand = climateBand(defaultTargets.rh_pct, CLIMATE_SCALE.rh);
  const co2LimitY = Number.isFinite(Number(defaultTargets.co2_ppm?.max)) ? climateY(defaultTargets.co2_ppm.max, CLIMATE_SCALE.co2) : null;

  // Severidad de room-state.js ('critical'|'warning'|'info') → vocabulario
  // ya usado por .os-live-alert en este archivo ('critico'|'alarma'|'aviso').
  const ROOM_ALERT_SEVERITY_CLASS = { critical: 'critico', warning: 'alarma', info: 'aviso' };
  return (
    <div className="climate-dashboard" data-testid="climate-dashboard">
      {roomBoard.length > 0 && (
        <section className="climate-overview" data-testid="room-board" aria-labelledby="room-board-title">
          <div className="climate-section-head">
            <div>
              <span className="climate-eyebrow">Estado en vivo</span>
              <h2 id="room-board-title">Tablero de salas</h2>
            </div>
          </div>
          <div className="climate-module-grid">
            {roomBoard.map(rs => {
              const isSelected = rs.roomId === selectedClimateRoom;
              return (
                <div
                  key={rs.roomId}
                  data-testid="room-card"
                  data-room-id={rs.roomId}
                  data-room-status={rs.status}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-label={`Sala ${rs.name}, ${rs.statusLabel}`}
                  onClick={() => setSelectedClimateRoom(rs.roomId)}
                  onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedClimateRoom(rs.roomId); } }}
                  className={`climate-module-card ${isSelected ? 'on' : ''}`}
                  style={{ minHeight: 48, cursor: 'pointer' }}
                >
                  <span className="climate-module-top">
                    <span>{rs.name}</span>
                    <b>{rs.statusLabel}</b>
                  </span>
                  <span className="climate-module-meta">
                    {rs.batchCount} lote{rs.batchCount === 1 ? '' : 's'} · {rs.bagsActive} bolsa{rs.bagsActive === 1 ? '' : 's'} activa{rs.bagsActive === 1 ? '' : 's'}
                    {rs.bagsIsolated > 0 ? ` · ${rs.bagsIsolated} bolsa${rs.bagsIsolated === 1 ? '' : 's'} aislada${rs.bagsIsolated === 1 ? '' : 's'}` : ''}
                  </span>
                  {rs.dominantStageLabel && (
                    <span className="climate-module-batches">Etapa dominante: {rs.dominantStageLabel}</span>
                  )}
                  {rs.environmentFreshness === 'none' && (
                    <span className="climate-module-alert" data-testid="room-card-env-freshness" data-freshness="none">Sin lecturas ambientales</span>
                  )}
                  {rs.environmentFreshness !== 'none' && (
                    <span className="climate-module-readings">
                      <span><small>Temp.</small><strong>{Number.isFinite(rs.environment.temperature_c) ? `${rs.environment.temperature_c}°` : '—'}</strong></span>
                      <span><small>HR</small><strong>{Number.isFinite(rs.environment.rh_pct) ? `${rs.environment.rh_pct}%` : '—'}</strong></span>
                      <span><small>CO₂</small><strong>{Number.isFinite(rs.environment.co2_ppm) ? rs.environment.co2_ppm : '—'}</strong></span>
                    </span>
                  )}
                  {rs.environmentFreshness === 'live' && (
                    <span className="climate-module-batches" data-testid="room-card-env-freshness" data-freshness="live">Lectura en vivo</span>
                  )}
                  {rs.environmentFreshness === 'stale' && (
                    <span className="climate-module-alert" data-testid="room-card-env-freshness" data-freshness="stale">Lectura vieja · {liveAgeLabel(rs.environmentAgeMin * 60000)}</span>
                  )}
                  {/* La tarjeta dice cada cosa UNA vez: la frescura ya tiene su
                      propia línea pegada a las lecturas, así que sus dos alertas
                      no se repiten aquí. Un dato dicho tres veces en una tarjeta
                      de campo se lee igual que si no estuviera. */}
                  {rs.alerts.filter(a => a.code !== 'sin_telemetria' && a.code !== 'telemetria_vieja').length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 10 }}>
                      {rs.alerts.filter(a => a.code !== 'sin_telemetria' && a.code !== 'telemetria_vieja').map(a => (
                        <div key={a.code} className={`os-live-alert os-live-alert--${ROOM_ALERT_SEVERITY_CLASS[a.severity] || 'aviso'}`} data-severity={a.severity} style={{ padding: '6px 8px' }}>
                          <span className="os-live-alert__dot" aria-hidden="true"></span>
                          <div className="os-live-alert__body">
                            <div className="os-live-alert__meta">{a.detail}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {rs.nextAction && (
                    <span className="climate-module-batches">{rs.nextAction.label}{rs.nextAction.reason && !rs.alerts.some(a => a.detail === rs.nextAction.reason) ? ` · ${rs.nextAction.reason}` : ''}</span>
                  )}
                  {rs.nextAction && rs.nextAction.action === 'sanitize_room' && (
                    <button
                      type="button"
                      className="inv-btn inv-btn-sec"
                      style={{ marginTop: 10, minHeight: 44, width: '100%' }}
                      onClick={e => {
                        // Sanitizar es la ÚNICA acción de sala que se declara a mano —
                        // el resto (vaciarse/ocuparse) se deriva de mover/cerrar/descartar
                        // el último lote (ver commitSheetAction).
                        e.stopPropagation();
                        const nowIso = new Date().toISOString();
                        const sanitizeOperatorId = props.operatorKey || (typeof window !== 'undefined' && window.__setasOperatorKey) || 'operador-local';
                        pushRoomEvents([{ id: roomEventId(rs.roomId, 'room_sanitized', nowIso), roomId: rs.roomId, type: 'room_sanitized', at: nowIso, operatorId: sanitizeOperatorId }]);
                      }}
                    >
                      Sanitizar sala
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
      <ServerClimateAlerts feed={serverClimateFeed} roomId={selectedClimateRoom} rooms={ROOMS_CONFIG} onRetry={()=>setServerClimateRetry(v=>v+1)}/>
      {renderRoomCyclePanel()}
      <section className="climate-overview" aria-labelledby="climate-overview-title">
        <div className="climate-section-head">
          <div>
            <span className="climate-eyebrow">
              Planta de Tenjo · {LIVE_CONNECTIVITY_LABEL[liveTelemetry.status.connectivity]||'—'}
              {liveTelemetry.status.activeSource?` · ${liveTelemetry.status.activeSource}`:''}
            </span>
            <h2 id="climate-overview-title">Módulos ambientales</h2>
          </div>
          <div className="climate-overview-actions">
          <button
            type="button"
            className="btn btn--sm btn--secondary"
            ref={iotHubTriggerRef}
            onClick={() => setShowIoTHub(true)}
            style={{display:'inline-flex',alignItems:'center',gap:5,padding:'4px 10px',fontSize:11}}
          >
            <AppIcon name="temp" size={13} />
            <span>Hub IoT & Firmware</span>
          </button>
            <span className="climate-live-label" data-live={hasLiveMetrics?'true':'false'}><i/> {cameras.length} nodos · {currentMetrics.timestamp}</span>
          </div>
        </div>
        {cameras.length>0?<div className="climate-module-grid" data-testid="salas-grid">
          {cameras.map(c=>{
            const configuredRoomId=c.room_id || c.roomId || c.id;
            const roomId=Object.hasOwn(ROOMS_CONFIG,configuredRoomId) ? configuredRoomId : (Object.hasOwn(CAMERA_TO_ROOM,c.id) ? CAMERA_TO_ROOM[c.id] : null);
            const cardLive = liveTelemetry.roomLive(roomId);
            const cardSample = (cardLive && cardLive.sample) || {};
            const cardHasLive = ['temperature_c','rh_pct','co2_ppm'].some(metric => Number.isFinite(cardSample[metric]));
            // Lotes/bolsas reales de la sala — mismo criterio que batch-sheet.js
            // (bagsActive excluye descartada/contaminada) para que Salas y Batch
            // Detail nunca discrepen sobre qué bolsa cuenta como activa.
            const roomBatches = bitLotes.filter(l => (l.sala===roomId || l.ubicacion===roomId) && !['completado','descartado'].includes(l.estado));
            const roomBagsList = bitBolsas.filter(b => roomBatches.some(l=>l.id===b.loteId));
            const roomBagsActive = roomBagsList.length
              ? roomBagsList.filter(b=>b.estado!=='descartada'&&b.estado!=='contaminada').length
              : roomBatches.reduce((sum,l)=>sum+(parseInt(l.numBolsas,10)||0),0);
            const roomBagsTotal = roomBagsList.length || roomBatches.reduce((sum,l)=>sum+(parseInt(l.numBolsas,10)||0),0);
            return <button key={c.id} type="button" data-testid="sensor-module-card" data-room-id={roomId || undefined} disabled={!roomId} className={`climate-module-card ${roomId===selectedClimateRoom?'on':''}`} onClick={()=>setSelectedClimateRoom(roomId)} aria-pressed={roomId===selectedClimateRoom}>
              <span className="climate-module-top"><span><i style={{background:c.estadoAccent}}/>{c.name}</span><b>{c.estadoLabel}</b></span>
              <span className="climate-module-meta">Zona {c.zona} · {c.sppName} · {c.count} activos</span>
              <span className="climate-module-readings">
                {[['temperature_c','Temp.','°C'],['rh_pct','HR','%'],['co2_ppm','CO₂',' ppm']].map(([metric,label,unit])=>(
                  <span key={metric} data-metric={metric}><small>{label}</small>
                    <strong>{Number.isFinite(cardSample[metric]) ? `${cardSample[metric]}${unit}` : '—'}</strong>
                    {Number.isFinite(cardSample[metric])
                      ? <ClimateMetricProvenance metric={metric} roomLive={cardLive}/>
                      : <span className="sdp-provenance">Sin lectura</span>}
                  </span>
                ))}
              </span>
              {!cardHasLive&&<span className="climate-module-reference">{roomId ? 'Sin telemetría conectada · sin lectura' : 'Módulo sin sala de sensores asignada'}</span>}
              <span className="climate-module-batches">{roomBatches.length} lote{roomBatches.length===1?'':'s'} · {roomBagsActive}/{roomBagsTotal} bolsas</span>
              <span className="climate-occupancy"><span><i style={{width:`${c.occupancy}%`,background:c.estadoAccent}}/></span><b>{c.occupancy}% ocupado</b></span>
              {c.hasLiveAlert&&<span className="climate-module-alert">{c.liveAlertNote}</span>}
            </button>;
          })}
        </div>:<div className="climate-empty">Sin cámaras configuradas para telemetría.</div>}
      </section>

      {/* Umbrales en vivo de la sala seleccionada. Son las mismas alertas que
          aparecen en Hoy — filtradas por dwell e histéresis, no el semáforo
          instantáneo — para que operario y cockpit vean exactamente lo mismo. */}
      {liveRoomAlerts.length>0 && (
        <section className="climate-live-alerts" data-testid="climate-live-alerts" aria-label="Alertas activas de la sala">
          {liveRoomAlerts.map(a=>(
            <div key={a.key} className={`os-live-alert os-live-alert--${a.severity}`} data-severity={a.severity}>
              <span className="os-live-alert__dot" aria-hidden="true"></span>
              <div className="os-live-alert__body">
                <div className="os-live-alert__title">{a.metricLabel} · {a.action}</div>
                <div className="os-live-alert__meta">{a.msg}</div>
              </div>
              <span className="os-live-alert__age">{liveAgeLabel(a.ageMs)}</span>
            </div>
          ))}
        </section>
      )}

      {/* Ficha del Ciclo y Sala */}
      <div className="climate-cycle-banner">
        <div>
          <div style={{fontFamily:'var(--font-mono)',fontSize:11,textTransform:'uppercase',letterSpacing:'0.06em',color:'var(--accent-terracotta-dark)'}}>
            {room.name} · {room.spec}
          </div>
          <div style={{fontFamily:'var(--font-display)',fontSize:16,fontWeight:700,color:'var(--ink-0)',marginTop:2}}>
            {mainLote ? `${mainLote.especie} · Lote ${mainLote.codigo}` : 'Sala en Acondicionamiento / Standby'}
          </div>
          <div style={{fontFamily:'var(--font-sans)',fontSize:12,color:'var(--ink-2)',marginTop:2}}>
            Nodo IoT: <code>{room.device}</code> · Sensores: {room.sensors} · Altitud: {room.altitude}
          </div>
          {lotesSinSala.length>0 && (
            <div data-testid="climate-lotes-sin-sala" role="status" style={{fontFamily:'var(--font-sans)',fontSize:12,color:'var(--accent-terracotta-dark)',marginTop:4}}>
              {lotesSinSala.length===1?'1 lote activo sin sala asignada':`${lotesSinSala.length} lotes activos sin sala asignada`} ({lotesSinSala.map(l=>l.codigo||l.id).join(', ')}): no se evalúan contra el clima de ninguna sala. Asignarles sala en Bitácora.
            </div>
          )}
          {roomLive && roomLive.health && (
            <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap',fontSize:11,fontFamily:'var(--font-mono)',color:'var(--ink-2)',marginTop:4}}>
              <span style={{fontWeight:700,color:roomLive.health.overallStatus==='healthy'?'var(--status-ok)':roomLive.health.overallStatus==='stale'?'var(--ink-2)':'var(--accent-terracotta)'}}>
                SALUD: {roomLive.health.overallStatus.toUpperCase()}
              </span>
              {roomLive.health.devices && Object.entries(roomLive.health.devices).map(([devId, d])=>(
                <span key={devId}>
                  {devId}: <strong style={{color:d.status==='healthy'?'var(--status-ok)':'var(--ink-1)'}}>{d.status.toUpperCase()}</strong>
                </span>
              ))}
            </div>
          )}
        </div>

        <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
          {selectedCamera&&<button type="button" className="climate-detail-btn" onClick={()=>props.onOpenCamara&&props.onOpenCamara(selectedCamera.id)}>Abrir ficha del módulo →</button>}
          <button
            type="button"
            onClick={() => setShowCoCultivationModal(true)}
            className="inv-btn inv-btn-sec"
            style={{ minHeight: 44, padding: '4px 12px', fontSize: 11, display: 'flex', alignItems: 'center', gap: 5, borderColor: 'var(--rule)', color: 'var(--ink-900)', fontWeight: 700 }}
            title="Analizar compatibilidad de especies e intersección de setpoints en la misma carpa"
          >
            <AppIcon name="sprout" size={13} style={{marginRight:4}} /> Co-Cultivo Multiespecie
          </button>
          <button
            type="button"
            onClick={() => setShowAutoclaveModal(true)}
            className="inv-btn inv-btn-sec"
            style={{ minHeight: 44, padding: '4px 12px', fontSize: 11, display: 'flex', alignItems: 'center', gap: 5, borderColor: 'var(--rule)', color: 'var(--ink-900)', fontWeight: 700 }}
            title="Simulador de ciclo de autoclave All American a 2.600 msnm (19.04 PSI / F0)"
          >
            <AppIcon name="flame" size={13} style={{marginRight:4}} /> Autoclave Tenjo (F₀)
          </button>
          <button
            type="button"
            onClick={() => setShowPostHarvestModal(true)}
            className="inv-btn inv-btn-sec"
            style={{ minHeight: 44, padding: '4px 12px', fontSize: 11, display: 'flex', alignItems: 'center', gap: 5, borderColor: 'var(--rule)', color: 'var(--ink-900)', fontWeight: 700 }}
            title="Predicción de vida útil, transpiración y empaque en frío"
          >
            <AppIcon name="snowflake" size={13} style={{marginRight:4}} /> Poscosecha & Frío
          </button>
          <button
            type="button"
            onClick={() => setShowEsp32ConfigModal(true)}
            className="inv-btn inv-btn-sec"
            style={{ minHeight: 44, padding: '4px 12px', fontSize: 11, display: 'flex', alignItems: 'center', gap: 5, borderColor: 'var(--rule)', color: 'var(--ink-900)', fontWeight: 700 }}
            title="Generar y descargar firmware ESPHome YAML para este cuarto de cultivo"
          >
            <AppIcon name="bolt" size={13} style={{marginRight:4}} /> Exportar ESPHome YAML
          </button>
          <div style={{
            padding:'6px 12px',
            borderRadius:'var(--sim-radius-sm)',
            background: climateHealth.severity === 'critical' ? 'var(--accent-terracotta-dim)' : 'var(--moss-100)',
            color: climateHealth.severity === 'critical' ? 'color-mix(in oklab, var(--accent-terracotta) 80%, black)' : 'var(--moss-800)',
            border: `1px solid ${climateHealth.severity === 'critical' ? 'color-mix(in oklab, var(--accent-terracotta) 80%, black)' : 'var(--moss-600)'}`,
            fontFamily:'var(--font-mono)',
            fontSize:11,
            fontWeight:700
          }}>
            {climateHealth.severity === 'critical' ? 'ALERTA AMBIENTAL' : '● CONDICIONES NOMINALES'}
          </div>
        </div>
      </div>

      {/* Asesor de Co-Cultivo Multiespecie en la Sala */}
      {coCultRoomOpt && (
        <section className="climate-live-alerts" data-testid="fruiting-cocultivation-advisor" aria-label="Asesor de Co-Cultivo Multiespecie">
          <div
            style={{
              width: '100%',
              padding: '14px 16px',
              borderRadius: 'var(--sim-radius-sm, 3px)',
              background: 'var(--paper-0)',
              border: `1.5px solid ${coCultRoomOpt.groupScore >= 75 ? 'var(--accent-olive)' : coCultRoomOpt.groupScore >= 55 ? 'var(--ochre-500)' : 'var(--coral-700)'}`,
              marginBottom: 12,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--accent-olive)' }}>
                  <AppIcon name="sprout" size={13} style={{marginRight:4}} /> Asesor de Co-Cultivo Multiespecie · Sala Compartida
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, color: 'var(--ink-0)', marginTop: 2 }}>
                  {activeSpeciesInRoom.join(' + ')} ({lotesEnSala.length} lotes activos en {room.name})
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12,
                    fontWeight: 800,
                    padding: '4px 10px',
                    borderRadius: 2,
                    background: coCultRoomOpt.groupScore >= 75 ? 'var(--moss-200)' : coCultRoomOpt.groupScore >= 55 ? 'var(--warning-tint)' : 'var(--coral-100)',
                    color: coCultRoomOpt.groupScore >= 75 ? 'var(--moss-700)' : coCultRoomOpt.groupScore >= 55 ? 'var(--ochre-700)' : 'var(--coral-700)',
                    border: `1px solid ${coCultRoomOpt.groupScore >= 75 ? 'var(--moss-600)' : coCultRoomOpt.groupScore >= 55 ? 'var(--ochre-500)' : 'var(--coral-500)'}`,
                  }}
                >
                  Compatibilidad Grupal: {coCultRoomOpt.groupScore}% · {coCultRoomOpt.verdict}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCoCultSelectedSpecies(activeSpeciesInRoom);
                    setShowCoCultivationModal(true);
                  }}
                  className="inv-btn inv-btn-sec"
                  style={{ minHeight: 44, padding: '6px 12px', fontSize: 11, fontWeight: 700 }}
                >
                  Ver Matriz Completa →
                </button>
              </div>
            </div>

            {/* Setpoints Minimax Pareto */}
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ink-2)', marginBottom: 6 }}>
              <AppIcon name="target" size={13} style={{marginRight:4}} /> Setpoints Pareto Minimax Recomendados para Co-Existencia:
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8, marginBottom: 10 }}>
              <div style={{ padding: '8px 10px', background: 'var(--paper-1)', border: '1px solid var(--border-hairline)', borderRadius: 2 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>T° Pareto</div>
                <div style={{ fontFamily: 'var(--font-num)', fontSize: 16, fontWeight: 700, color: 'var(--ink-0)' }}>{coCultRoomOpt.setpoints.tempC}°C</div>
              </div>
              <div style={{ padding: '8px 10px', background: 'var(--paper-1)', border: '1px solid var(--border-hairline)', borderRadius: 2 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>HR Pareto</div>
                <div style={{ fontFamily: 'var(--font-num)', fontSize: 16, fontWeight: 700, color: 'var(--ink-0)' }}>{coCultRoomOpt.setpoints.rhPct}%</div>
              </div>
              <div style={{ padding: '8px 10px', background: 'var(--paper-1)', border: '1px solid var(--border-hairline)', borderRadius: 2 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>CO₂ Límite</div>
                <div style={{ fontFamily: 'var(--font-num)', fontSize: 16, fontWeight: 700, color: 'var(--ink-0)' }}>{coCultRoomOpt.setpoints.co2Ppm} ppm</div>
              </div>
              <div style={{ padding: '8px 10px', background: 'var(--paper-1)', border: '1px solid var(--border-hairline)', borderRadius: 2 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>VPD Óptimo</div>
                <div style={{ fontFamily: 'var(--font-num)', fontSize: 16, fontWeight: 700, color: 'var(--ink-0)' }}>{coCultRoomOpt.setpoints.vpdKpa} kPa</div>
              </div>
            </div>

            {/* Cuellos de Botella Liebig */}
            {(coCultRoomOpt.bottlenecks.length > 0 || coCultRoomOpt.penalties.length > 0) && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--coral-700)' }}>
                  <AppIcon name="alert" size={13} color="var(--status-warn-marker)" style={{marginRight:4}} /> Cuellos de Botella Biológicos (Ley del Mínimo de Liebig):
                </div>
                {coCultRoomOpt.bottlenecks.map((b, idx) => (
                  <div key={`bn-${idx}`} style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--coral-700)', background: 'var(--coral-100)', padding: '4px 8px', borderRadius: 2, border: '1px solid var(--coral-300)' }}>
                    • {b}
                  </div>
                ))}
                {coCultRoomOpt.penalties.map((p, idx) => (
                  <div key={`pen-${idx}`} style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--ochre-700)', background: 'var(--ochre-100)', padding: '4px 8px', borderRadius: 2, border: '1px solid var(--ochre-300)' }}>
                    • {p}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Alertas Activas (diagnóstico instantáneo).
          Cuando el motor de umbrales en vivo ya tiene alertas para esta sala,
          esta lista se oculta: dice lo mismo pero sin dwell ni histéresis, así
          que con telemetría real mostraría dos veces el mismo problema — y la
          copia sin filtrar parpadearía mientras la filtrada se mantiene. */}
      {/* Sin lectura de sonda (ni manual) no se generan alertas: serían sobre valores de referencia. */}
      {liveRoomAlerts.length === 0 && climateHealth.alerts.length > 0 && (hasLiveMetrics || injected) && (
        <div style={{display:'flex',flexDirection:'column',gap:6}}>
          {climateHealth.alerts.map((al, idx) => (
            <div key={idx} style={{
              padding:'8px 12px',
              borderRadius:'var(--sim-radius-sm)',
              background: al.level === 'alert' ? 'var(--accent-terracotta-dim)' : 'var(--paper-2)',
              color: al.level === 'alert' ? 'color-mix(in oklab, var(--accent-terracotta) 80%, black)' : 'var(--ink-1)',
              border: `1px solid ${al.level === 'alert' ? 'var(--accent-terracotta)' : 'var(--line-0)'}`,
              fontSize: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}>
              <span>{al.level === 'alert' ? <AppIcon name="alert" size={13} color="var(--status-error)" /> : <AppIcon name="alert" size={13} color="var(--status-warn-marker)" />}</span>
              <span>{al.msg}</span>
            </div>
          ))}
        </div>
      )}

      {/* Provenance per metric; fallback values are model references, not readings. */}
      {['temperature_c','rh_pct','co2_ppm'].some(metric=>climateMetricProvenance({metric,roomLive,injected}).kind==='model')&&(
        <p role="status" data-testid="climate-model-warning" style={{fontSize:13,color:'var(--ink-1)'}}>
          Hay métricas sin lectura de sonda. Los valores del modelo y sus cálculos son referencias; no confirman las condiciones actuales de la sala.
        </p>
      )}
      {/* Ninguna banda está validada localmente: se dice de dónde sale la vigente. */}
      <p role="note" data-testid="climate-bands-provisional" data-band-origin={cycleTargetsApi&&cycleTargetsApi.activeCycleForRoom(roomCycles,selectedClimateRoom,cycleClock)?'cycle':'room'} style={{fontSize:13,color:'var(--ink-1)'}}>
        {cycleTargetsApi&&cycleTargetsApi.activeCycleForRoom(roomCycles,selectedClimateRoom,cycleClock)
          ?'Bandas provisionales: vienen del ciclo activo de la sala y aún no están validadas con lotes propios. Las alertas contra ellas son orientativas.'
          :'Bandas provisionales: son las fijas de la sala, sin especificación de lote aprobada. Las alertas contra ellas son orientativas.'}
      </p>
      {/* Origen de cada banda efectiva: la del ciclo con su fuente, o la fija de la sala,
          que no tiene procedencia (ROOM_TARGET_BANDS). */}
      <ul className="climate-band-origins" data-testid="climate-band-origins" aria-label="Origen de las bandas de la sala" style={{listStyle:'none',margin:'0 0 12px',padding:0,fontSize:'var(--text-md)',color:'var(--ink-1)',display:'flex',flexDirection:'column',gap:2}}>
        {[['temperature_c','Temperatura'],['rh_pct','Humedad relativa'],['co2_ppm','CO₂']].map(([metric,label])=>{
          const o=roomBandOrigins[metric];
          if(!o) return null;
          return <li key={metric} data-metric={metric} data-band-origin={o.origin}>
            <b>{label}:</b> {o.origin==='cycle'?`${o.sourceLabel} · ciclo activo`:`Banda ${o.sourceLabel}`}
          </li>;
        })}
      </ul>
      <RoomDeviceReadings roomLive={roomLive}/>
      <div className="climate-kpi-grid">
        {/* 1. Temperatura */}
        <div className="climate-kpi-card sdp-tele">
          <div className="climate-kpi-header">
            <span>Temperatura</span>
            <div style={{display:'flex',gap:6,alignItems:'center'}}>
              <ClimateMetricProvenance metric="temperature_c" roomLive={roomLive} injected={injected}/>
              <span>Target: {defaultTargets.temperature_c.target}°C</span>
            </div>
          </div>
          <div className="climate-kpi-value sdp-tele__v">
            <span>{currentMetrics.temp}</span>
            <span className="sdp-tele__u">°C</span>
          </div>
          <div className="climate-kpi-sub">
            <span>{climateTimeRange}: {tempMin}°C – {tempMax}°C</span>
            {Number.isFinite(currentMetrics.subTemp)&&climateMetricProvenance({metric:'substrate_temperature_c',roomLive,injected}).kind!=='model'?<>
              <span>Sustrato: {currentMetrics.subTemp}°C</span>
              <ClimateMetricProvenance metric="substrate_temperature_c" roomLive={roomLive} injected={injected}/>
            </>:<span data-testid="climate-substrate-missing">Sustrato: sin lectura · sin sensor de núcleo</span>}
          </div>
        </div>

        {/* 2. Humedad Relativa */}
        <div className="climate-kpi-card sdp-tele">
          <div className="climate-kpi-header">
            <span>Humedad Relativa</span>
            <div style={{display:'flex',gap:6,alignItems:'center'}}>
              <ClimateMetricProvenance metric="rh_pct" roomLive={roomLive} injected={injected}/>
              <span>Target: {defaultTargets.rh_pct.target}%</span>
            </div>
          </div>
          <div className="climate-kpi-value sdp-tele__v">
            <span>{currentMetrics.rh}</span>
            <span className="sdp-tele__u">%</span>
          </div>
          <div className="climate-kpi-sub">
            <span>{climateTimeRange}: {rhMin}% – {rhMax}% · Banda: [{defaultTargets.rh_pct.min}% - {defaultTargets.rh_pct.max}%]</span>
          </div>
        </div>

        {/* 3. CO2 NDIR con compensación barométrica a 745 hPa (Tenjo) */}
        {(() => {
          // `currentMetrics.co2` YA viene compensado cuando la lectura entró por
          // el puente en vivo — allí la corrección se aplica en el ingreso, antes
          // de buffers y umbrales. Volver a llamar a calcBarometricCO2Correction
          // aquí multiplicaría el factor 1.36 dos veces (700 ppm crudos se
          // mostrarían como 1.276 ppm) y dispararía alertas de CO₂ inexistentes.
          // Con dato en vivo se muestra la traza que trae la propia lectura; sin
          // él se sigue corrigiendo aquí, que es lo único que había antes.
          const ndirCorr = co2Correction
            ? { correctedPpm: co2Correction.correctedPpm, baroFactor: co2Correction.baroFactor, deltaPpm: co2Correction.deltaPpm, rawPpm: co2Correction.rawPpm, live: true }
            : climateMath && typeof climateMath.calcBarometricCO2Correction === 'function'
              ? Object.assign(climateMath.calcBarometricCO2Correction(currentMetrics.co2, liveTelemetry.config.pressureHpa || 745.0, currentMetrics.temp), { live: false })
              : { correctedPpm: currentMetrics.co2, baroFactor: 1.36, deltaPpm: Math.round(currentMetrics.co2 * 0.36), rawPpm: currentMetrics.co2, live: false };
          return (
            <div className="climate-kpi-card sdp-tele" data-testid="climate-co2-card" data-co2-live={ndirCorr.live?'true':'false'}>
              <div className="climate-kpi-header">
                <span>Dióxido de Carbono (NDIR)</span>
                <div style={{display:'flex',gap:6,alignItems:'center'}}>
                  <ClimateMetricProvenance metric="co2_ppm" roomLive={roomLive} injected={injected}/>
                  <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--accent-olive)' }}>Comp. 2.600m</span>
                </div>
              </div>
              <div className="climate-kpi-value sdp-tele__v">
                <span>{ndirCorr.correctedPpm}</span>
                <span className="sdp-tele__u">ppm compensados</span>
                <small style={{ fontSize: 11, color: 'var(--ink-2)', fontWeight: 400 }}>({ndirCorr.rawPpm} raw)</small>
              </div>
              <div className="climate-kpi-sub">
                <span>Beer-Lambert {(co2Correction&&co2Correction.pressureHpa)||liveTelemetry.config.pressureHpa||745} hPa: <strong>{ndirCorr.baroFactor}x</strong> (+{ndirCorr.deltaPpm} ppm) · Max: {defaultTargets.co2_ppm.max} ppm</span>
              </div>
            </div>
          );
        })()}

        {/* 4. VPD & Punto de Rocío */}
        <div className="climate-kpi-card sdp-tele">
          <div className="climate-kpi-header">
            <span>VPD & Psicrometría</span>
            <div style={{display:'flex',gap:6,alignItems:'center'}}>
              <span className="sdp-provenance">Estimado · derivado de T° y HR</span>
              <span style={{color: vpd >= 0.10 && vpd <= 0.50 ? 'var(--moss-700)' : 'var(--accent-terracotta)'}}>
                {vpd >= 0.10 && vpd <= 0.50 ? 'Transpiración en banda objetivo' : 'Fuera de Rango'}
              </span>
            </div>
          </div>
          <div className="climate-kpi-value sdp-tele__v">
            <span>{vpd}</span>
            <span className="sdp-tele__u">kPa</span>
          </div>
          <div className="climate-kpi-sub">
            <span>Punto de Rocío (Tdp): {dewPoint}°C · ΔT anti-rocío: {(currentMetrics.temp - dewPoint).toFixed(1)}°C</span>
          </div>
        </div>

        {/* 5. Ventilación Dinámica FAE & AC Infinity Extractor */}
        {(() => {
          // A substrate weight is not a measurement of active fungal biomass.
          const missing=[];
          if(!lotesEnSala.length) missing.push('Sin lote en la sala');
          if(lotesEnSala.some(l=>!Number.isFinite(l.biomasaActivaKg)||l.biomasaActivaKg<=0)) missing.push('Falta registrar la biomasa fúngica activa de cada lote');
          const speciesKeys=lotesEnSala.map(l=>[l.sKey,l.speciesKey,l.especieKey,l.recipeRef?.sKey].find(k=>k&&(SPP[k]||climateMath?.SPECIES_RESPIRATION_RATES?.[k]||climateMath?.SPECIES_KEY_ALIASES?.[k]))||(l.especie?Object.keys(SPP).find(k=>SPP[k].name===l.especie):null));
          if(speciesKeys.some(k=>!k)) missing.push('Falta identificar la especie de cada lote');
          if(climateMath?.SPECIES_RESPIRATION_RATES&&speciesKeys.some(k=>k&&!climateMath.SPECIES_RESPIRATION_RATES[k]&&!climateMath.SPECIES_KEY_ALIASES?.[k])) missing.push('El modelo FAE no tiene parámetros para la especie registrada');
          if(new Set(speciesKeys).size>1) missing.push('El modelo FAE no admite varias especies en una sala');
          if(!Number.isFinite(room.volumeM3)||room.volumeM3<=0) missing.push('Falta configurar el volumen de la sala');
          if(!Number.isFinite(room.fanRatedCfm)||room.fanRatedCfm<=0) missing.push('Falta configurar el caudal del extractor');
          if(!climateMath?.calcDynamicFAE) missing.push('Modelo FAE no disponible');
          const activeBiomassKg=lotesEnSala.reduce((sum,l)=>sum+(l.biomasaActivaKg||0),0);
          const faeCalc=missing.length?null:climateMath.calcDynamicFAE(activeBiomassKg,speciesKeys[0],{
            targetPpm:defaultTargets.co2_ppm.target, outdoorPpm:420,
            roomVolumeM3:room.volumeM3, fanRatedCfm:room.fanRatedCfm,
          });
          return <div className="climate-kpi-card" data-testid="room-fae" style={{gridColumn:'span 2'}}>
            <div className="climate-kpi-header"><span><AppIcon name="wind" size={13} style={{marginRight:4}} /> Ventilación Dinámica FAE (Extracción)</span></div>
            {faeCalc?<>
              <p className="sdp-provenance">Estimación del modelo · Biomasa declarada: {activeBiomassKg.toFixed(1)} kg · Volumen nominal: {room.volumeM3.toFixed(2)} m³ · CO₂ exterior supuesto: 420 ppm</p>
              <strong>{faeCalc.requiredCfm} CFM</strong> ({faeCalc.requiredM3h} m³/h · {faeCalc.effectiveAch} ACH)
              <p>{faeCalc.schedule.recommendation} · Duty Cycle: {faeCalc.dutyCyclePct}%</p>
            </>:<p role="status">{!lotesEnSala.length?'Sin lote en la sala. No se calcula ventilación.':missing.join('. ')+'. No se calcula ventilación.'}</p>}
          </div>;
        })()}
      </div>

      {/* Panel de Sintonizador Culinario & Vector de Balance de la Trinidad */}
      <div className="climate-chart-panel" style={{ marginTop: 16 }}>
        <div className="climate-chart-head">
          <div>
            <h3 style={{margin:0,fontFamily:'var(--font-display)',fontSize:15,color:'var(--ink-0)'}}>
              <AppIcon name="target" size={13} style={{marginRight:4}} /> Sintonizador Culinario & Vector de Balance de la Trinidad
            </h3>
            <div style={{fontFamily:'var(--font-sans)',fontSize:11,color:'var(--ink-2)',marginTop:2}}>
              Sintoniza el clima ideal de la carpa para efectos morfológicos culinarios con chefs
            </div>
          </div>
        </div>
        
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(min(280px, 100%), 1fr))',gap:20,marginTop:16}}>
          {/* Controles y Sliders */}
          <div style={{display:'flex',flexDirection:'column',gap:16}}>
            {/* Selector Culinario */}
            <div style={{display:'flex',flexDirection:'column',gap:6}}>
              <label htmlFor="active-culinary-profile" style={{display:'block',fontFamily:'var(--font-mono)',fontSize:11,fontWeight:800,color:'var(--ink-1)',textTransform:'uppercase'}}>
                Efecto Gastronómico Deseado:
              </label>
              <select 
                id="active-culinary-profile"
                name="active-culinary-profile"
                value={activeCulinaryKey} 
                onChange={(e) => handleCulinarySelect(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: 'var(--sim-radius-sm)',
                  border: '1px solid var(--line-0)',
                  background: 'var(--paper-0)',
                  color: 'var(--ink-0)',
                  fontFamily: 'var(--font-sans)',
                  fontSize: 13
                }}
              >
                <option value="firme">Textura Firme / Carne Densa (Salteados)</option>
                <option value="gigante">Sombrero Gigante / Tipo Bistec (Relleno)</option>
                <option value="crujiente">Tallo Carnoso y Crujiente (Yakitori)</option>
                <option value="umami">Sabor Umami Concentrado (Choque Frío)</option>
                <option value="conservacion">Máxima Vida Útil (Cap Seco)</option>
              </select>
              <span style={{fontSize:11,fontFamily:'var(--font-sans)',color:'var(--ink-1)',fontStyle:'italic'}}>
                {CULINARY_PROFILES[activeCulinaryKey].gastronomy}
              </span>
            </div>

            {/* Targets details */}
            <div style={{background:'var(--paper-2)',border:'1px solid var(--line-0)',borderRadius:'var(--sim-radius-sm)',padding:10,fontSize:11,fontFamily:'var(--font-mono)',color:'var(--ink-1)'}}>
              <div><strong>Target Fructificación:</strong> T: {CULINARY_PROFILES[activeCulinaryKey].tempIdeal.toFixed(1)}°C | HR: {CULINARY_PROFILES[activeCulinaryKey].rhIdeal.toFixed(0)}% | CO₂: {CULINARY_PROFILES[activeCulinaryKey].co2Ideal} ppm</div>
              <div style={{marginTop:4,fontFamily:'var(--font-sans)',fontSize:11,color:'var(--ink-1)'}}>{CULINARY_PROFILES[activeCulinaryKey].directives}</div>
            </div>

            {/* Match Score */}
            <div style={{display:'flex',flexDirection:'column',gap:4}}>
              <div style={{display:'flex',justifyContent:'space-between',fontFamily:'var(--font-mono)',fontSize:11,fontWeight:800,color:'var(--ink-1)',textTransform:'uppercase'}}>
                <span>Sintonía Culinaria (Match):</span>
                <span style={{fontWeight:700,color:matchScore >= 80 ? 'var(--accent-olive)' : matchScore >= 50 ? 'var(--accent-terracotta)' : 'var(--accent-rust)'}}>
                  {matchScore}%
                </span>
              </div>
              <div style={{width:'100%',height:8,background:'var(--paper-2)',borderRadius:999,overflow:'hidden',border:'1px solid var(--line-0)'}}>
                <div style={{
                  width:`${matchScore}%`,
                  height:'100%',
                  background: matchScore >= 80 ? 'var(--accent-olive)' : matchScore >= 50 ? 'var(--accent-terracotta)' : 'var(--accent-rust)',
                  transition:'width 0.3s ease'
                }} />
              </div>
            </div>

            {/* Sliders */}
            <div style={{display:'flex',flexDirection:'column',gap:12}}>
              {/* Temp Slider */}
              <div style={{display:'flex',flexDirection:'column',gap:4}}>
                <div style={{display:'flex',justifyContent:'space-between',fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)'}}>
                  <span>TEMP: {tempProj.toFixed(1)} °C</span>
                  <span>Meta: {CULINARY_PROFILES[activeCulinaryKey].tempIdeal.toFixed(1)}°C</span>
                </div>
                <input 
                  type="range" 
                  min="8" 
                  max="32" 
                  step="0.5" 
                  value={tempProj} 
                  onChange={e => setTempProj(parseFloat(e.target.value))}
                  id="climate-temp-projection" name="climate-temp-projection" aria-label="Proyección de temperatura (°C)" aria-valuetext={`${tempProj} °C`}
                  style={{width:'100%'}}
                />
              </div>
              
              {/* Hum Slider */}
              <div style={{display:'flex',flexDirection:'column',gap:4}}>
                <div style={{display:'flex',justifyContent:'space-between',fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)'}}>
                  <span>HUMEDAD: {rhProj.toFixed(0)} %</span>
                  <span>Meta: {CULINARY_PROFILES[activeCulinaryKey].rhIdeal.toFixed(0)}%</span>
                </div>
                <input 
                  type="range" 
                  min="40" 
                  max="99" 
                  step="1" 
                  value={rhProj} 
                  onChange={e => setRhProj(parseInt(e.target.value))}
                  id="climate-rh-projection" name="climate-rh-projection" aria-label="Proyección de humedad relativa (%)" aria-valuetext={`${rhProj} %`}
                  style={{width:'100%'}}
                />
              </div>

              {/* CO2 Slider */}
              <div style={{display:'flex',flexDirection:'column',gap:4}}>
                <div style={{display:'flex',justifyContent:'space-between',fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)'}}>
                  <span>CO₂: {co2Proj} ppm</span>
                  <span>Meta: {CULINARY_PROFILES[activeCulinaryKey].co2Ideal} ppm</span>
                </div>
                <input 
                  type="range" 
                  min="300" 
                  max="2200" 
                  step="25" 
                  value={co2Proj} 
                  onChange={e => setCo2Proj(parseInt(e.target.value))}
                  id="climate-co2-projection" name="climate-co2-projection" aria-label="Proyección de nivel de CO₂ (ppm)" aria-valuetext={`${co2Proj} ppm`}
                  style={{width:'100%'}}
                />
              </div>
            </div>

            {/* Directives & Morphology Text */}
            <div style={{fontSize:11,fontFamily:'var(--font-sans)',color:'var(--ink-1)',borderTop:'1px dashed var(--line-0)',paddingTop:8}}>
              <strong>Predicción de Morfología:</strong> {CULINARY_PROFILES[activeCulinaryKey].morphology}
            </div>

            {/* Regulator snap buttons */}
            <div style={{display:'grid',gridTemplateColumns:'repeat(3, 1fr)',gap:6,borderTop:'1px dashed var(--line-0)',paddingTop:10}}>
              <button 
                type="button" 
                onClick={() => setRhProj(CULINARY_PROFILES[activeCulinaryKey].rhIdeal)}
                style={{cursor:'pointer',minHeight:44,padding:'6px 4px',fontSize:11,fontFamily:'var(--font-mono)',letterSpacing:'.08em',textTransform:'uppercase',border:'1px solid var(--rule)',background:'var(--paper-50)',color:'var(--ink-900)',borderRadius:0}}
              >
                Nivelar Neb.
              </button>
              <button 
                type="button" 
                onClick={() => setCo2Proj(CULINARY_PROFILES[activeCulinaryKey].co2Ideal)}
                style={{cursor:'pointer',minHeight:44,padding:'6px 4px',fontSize:11,fontFamily:'var(--font-mono)',letterSpacing:'.08em',textTransform:'uppercase',border:'1px solid var(--rule)',background:'var(--paper-50)',color:'var(--ink-900)',borderRadius:0}}
              >
                Nivelar FAE
              </button>
              <button 
                type="button" 
                onClick={() => setTempProj(CULINARY_PROFILES[activeCulinaryKey].tempIdeal)}
                style={{cursor:'pointer',minHeight:44,padding:'6px 4px',fontSize:11,fontFamily:'var(--font-mono)',letterSpacing:'.08em',textTransform:'uppercase',border:'1px solid var(--rule)',background:'var(--paper-50)',color:'var(--ink-900)',borderRadius:0}}
              >
                Equilibrar T°
              </button>
            </div>
          </div>

          {/* Radar Canvas Plot */}
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',border:'1px solid var(--line-0)',background:'var(--paper-0)',padding:12,borderRadius:'var(--sim-radius-sm)'}}>
            <span style={{fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-2)',textTransform:'uppercase',marginBottom:8}}>
              Interactivo (arrastrar los puntos)
            </span>
            <canvas 
              role="img" aria-label="Comparación visual de temperatura, humedad y CO₂. La proyección se ajusta con los controles anteriores."
              ref={canvasRef} 
              width="220" 
              height="220" 
              style={{background:'var(--paper-1)',border:'1px solid var(--line-0)',borderRadius:4}}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
            />
            <div style={{marginTop:8,fontSize:11,fontFamily:'var(--font-sans)',color:'var(--ink-2)',textAlign:'center',maxWidth:240}}>
              Triángulo sólido: Sensores en vivo (Compensados).<br/>
              Línea discontinua: Proyección del simulador.
            </div>
          </div>
        </div>
      </div>

      {/* Panel de Gráficos de Series Temporales */}
      <div className="climate-chart-panel">
        <div className="climate-chart-head">
          <div>
            <h3 style={{margin:0,fontFamily:'var(--font-display)',fontSize:15,color:'var(--ink-0)'}}>
              <AppIcon name="chart" size={14} style={{marginRight:6}} /> Series Temporales de Telemetría Ambiental
            </h3>
            <div style={{fontFamily:'var(--font-sans)',fontSize:11,color:'var(--ink-2)',marginTop:2}} data-testid="climate-series-provenance" data-series-live={seriesAreLive?'true':'false'}>
              {seriesAreLive
                ? `Serie medida · ${((roomLive&&roomLive.series&&roomLive.series.temperature_c)||[]).length} muestras del buffer en vivo, comparadas con las bandas del RoomCycle activo`
                : 'Sin serie medida todavía · curva de referencia comparada con las bandas del RoomCycle activo'}
            </div>
          </div>

          <div className="climate-range-pills" role="group" aria-label="Intervalo de las series ambientales">
            {['1h', '6h', '24h'].map(rng => (
              <button
                key={rng}
                type="button"
                className={`climate-range-pill ${climateTimeRange === rng ? 'on' : ''}`}
                aria-pressed={climateTimeRange === rng}
                aria-label={`${rng === '1h' ? 'Última hora' : rng === '6h' ? 'Últimas 6 horas' : 'Últimas 24 horas'}`}
                onClick={() => setClimateTimeRange(rng)}
              >
                {rng}
              </button>
            ))}
          </div>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(min(280px, 100%), 1fr))',gap:14,marginTop:8}}>
          {/* Gráfico 1: Temperatura */}
          <div>
            <div style={{display:'flex',justifyContent:'space-between',fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)',marginBottom:4}}>
              <span>TEMPERATURA (°C)</span>
              <span>Banda: {defaultTargets.temperature_c.min}°C - {defaultTargets.temperature_c.max}°C</span>
            </div>
            <div className="climate-svg-wrap">
              <svg role="img" aria-label={`Temperatura: ${climateTimeRange} · ${seriesAreLive ? 'serie medida' : 'curva de referencia'}`} viewBox="0 0 500 120" preserveAspectRatio="none" style={{width:'100%',height:'100%',display:'block'}}>
                {/* Sombreado de banda óptima */}
                {tempBand && <rect data-testid="climate-band-temp" x="0" y={tempBand.y} width="500" height={tempBand.height} fill="color-mix(in srgb, var(--ink-700) 12%, transparent)" />}
                {tempBand && tempBand.target != null && <line x1="0" y1={tempBand.target} x2="500" y2={tempBand.target} stroke="color-mix(in srgb, var(--ink-700) 45%, transparent)" strokeDasharray="4 4" strokeWidth="1" />}
                <polyline fill="none" stroke="var(--ink-700)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={tempPoints} />
              </svg>
            </div>
          </div>

          {/* Gráfico 2: Humedad Relativa */}
          <div>
            <div style={{display:'flex',justifyContent:'space-between',fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)',marginBottom:4}}>
              <span>HUMEDAD RELATIVA (%RH)</span>
              <span>Banda: {defaultTargets.rh_pct.min}% - {defaultTargets.rh_pct.max}%</span>
            </div>
            <div className="climate-svg-wrap">
              <svg role="img" aria-label={`Humedad relativa: ${climateTimeRange} · ${seriesAreLive ? 'serie medida' : 'curva de referencia'}`} viewBox="0 0 500 120" preserveAspectRatio="none" style={{width:'100%',height:'100%',display:'block'}}>
                {/* Sombreado de banda óptima */}
                {rhBand && <rect data-testid="climate-band-rh" x="0" y={rhBand.y} width="500" height={rhBand.height} fill="color-mix(in srgb, var(--ink-700) 12%, transparent)" />}
                {rhBand && rhBand.target != null && <line x1="0" y1={rhBand.target} x2="500" y2={rhBand.target} stroke="color-mix(in srgb, var(--ink-700) 45%, transparent)" strokeDasharray="4 4" strokeWidth="1" />}
                <polyline fill="none" stroke="var(--ink-700)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={rhPoints} />
              </svg>
            </div>
          </div>

          {/* Gráfico 3: CO2 NDIR */}
          <div>
            <div style={{display:'flex',justifyContent:'space-between',fontFamily:'var(--font-mono)',fontSize:11,color:'var(--ink-1)',marginBottom:4}}>
              <span>CO₂ (PPM)</span>
              <span>Límite FAE: &lt; {defaultTargets.co2_ppm.max} ppm</span>
            </div>
            <div className="climate-svg-wrap">
              <svg role="img" aria-label={`CO₂: ${climateTimeRange} · ${seriesAreLive ? 'serie medida' : 'curva de referencia'}`} viewBox="0 0 500 120" preserveAspectRatio="none" style={{width:'100%',height:'100%',display:'block'}}>
                {co2LimitY != null && <line data-testid="climate-limit-co2" x1="0" y1={co2LimitY} x2="500" y2={co2LimitY} stroke="color-mix(in srgb, var(--ink-700) 55%, transparent)" strokeDasharray="4 4" strokeWidth="1" />}
                <polyline fill="none" stroke="var(--ink-700)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={co2Points} />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Actuadores: el control vive en el firmware del nodo (DEC-001); Setas OS solo lee estado.
          Relés comandados, alarmas y consigna salen del último node_status del nodo; sin
          estado recibido dice "sin datos del nodo" y sin perfil "sala sin automatización".
          No hay controles de escritura. */}
      <RoomAutomationPanel view={buildRoomNodeAutomation(selectedClimateRoom)}/>
    </div>
  );
};
