// Telemetría en vivo: bandas por sala, configuración y hook.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

// ── Telemetría en vivo: configuración, bandas y hook de suscripción ─────────
//
// Fuente única de bandas objetivo por sala. Antes vivían duplicadas: una copia
// dentro de `ClimateDashboardSection` (defaultTargets) y otra, con números
// distintos, incrustada en el strip de Hoy — la misma sala podía decir "EN
// RANGO" en Hoy y "fuera de banda" en Cámaras. Los límites `critical*` marcan
// el punto en que el motor de anomalías deja de esperar el dwell y avisa ya.
const ROOM_TARGET_BANDS = {
  martha_01: {
    temperature_c: { min: 14.0, max: 20.0, target: 17.0, criticalMin: 8.0, criticalMax: 26.0 },
    rh_pct:        { min: 85.0, max: 95.0, target: 90.0, criticalMin: 65.0, criticalMax: 99.0 },
    co2_ppm:       { min: 400,  max: 900,  target: 600,  criticalMax: 2500 },
  },
  cloudlab_844: {
    temperature_c: { min: 16.0, max: 22.0, target: 18.5, criticalMin: 10.0, criticalMax: 28.0 },
    rh_pct:        { min: 80.0, max: 92.0, target: 86.0, criticalMin: 60.0, criticalMax: 99.0 },
    co2_ppm:       { min: 450,  max: 1000, target: 700,  criticalMax: 2500 },
  },
  incubacion_01: {
    temperature_c: { min: 20.0, max: 24.0, target: 22.0, criticalMin: 12.0, criticalMax: 30.0 },
    rh_pct:        { min: 65.0, max: 80.0, target: 72.0, criticalMin: 45.0, criticalMax: 98.0 },
    co2_ppm:       { min: 400,  max: 1500, target: 800,  criticalMax: 5000 },
    // Temperatura de NÚCLEO del bloque. Hasta ahora la lectura entraba (el
    // puente la publica y el motor de anomalías ya sabe graduarla y sugerir
    // "Enfriar sustrato") pero ninguna sala declaraba banda, así que un núcleo a
    // 32 °C pasaba sin una sola alerta. Esto es lo que lo vuelve accionable.
    //
    // Sólo `max`, deliberadamente:
    //   · no hay `min` porque el piso de núcleo no está documentado en ninguna
    //     parte, y un mínimo inventado dispara alarmas falsas cada noche fría;
    //   · no hay `target` porque un núcleo no es una consigna — nadie regula el
    //     núcleo, se regula el aire (`temperature_c` arriba) y el núcleo es su
    //     consecuencia más el calor metabólico del micelio.
    //
    // 28 °C sale de knowledge_base (`incubation_core_temp_max_c`, ADR-0008) y
    // coincide en las dos especies que lo documentan, ostreatus y shiitake, así
    // que vale para esta sala sin importar cuál de las dos la ocupe.
    // `criticalMax: 30` es el inicio del rango de estrés térmico y aborto que
    // documenta 01_species/lentinula_edodes.md ("núcleo puede superar 30–32 °C");
    // se toma el extremo bajo porque es el lado seguro del rango.
    substrate_temperature_c: { max: 28.0, criticalMax: 30.0 },
  },
};

// Valores de respaldo por sala cuando todavía no ha entrado telemetría real.
// Se muestran SIEMPRE etiquetados como demo: un número inventado presentado
// como medición es peor que no mostrar nada.
const DEMO_ROOM_METRICS = {
  martha_01:     { temperature_c: 17.2, rh_pct: 91.5, co2_ppm: 680, substrate_temperature_c: 17.8 },
  cloudlab_844:  { temperature_c: 18.4, rh_pct: 88.0, co2_ppm: 750, substrate_temperature_c: 18.9 },
  incubacion_01: { temperature_c: 23.4, rh_pct: 72.0, co2_ppm: 1200, substrate_temperature_c: 24.8 },
};

// Provenance belongs to each metric: a new T° packet cannot revive old CO₂.
// Camera props have no observation/source contract, so they remain model data.
const climateMetricProvenance=({metric,roomLive=null,injected=null})=>{
  const key={temperature_c:'temp',rh_pct:'rh',co2_ppm:'co2',substrate_temperature_c:'subTemp'}[metric];
  if(Number.isFinite(roomLive?.sample?.[metric])){
    const reading=roomLive.latest?.[metric];
    const entered=reading?.ingest_source==='manual'||reading?.source==='manual'||reading?.source==='iot_hub_webhook';
    const ageMs=Number.isFinite(roomLive.metricAgeMs?.[metric])?roomLive.metricAgeMs[metric]:null;
    const freshness=ageMs===null?'unknown':roomLive.freshMetrics?.[metric]===true?'fresh':'stale';
    return {kind:entered?'entered':'measured',label:entered?'Ingresado · prueba':'Medido',freshness,ageMs};
  }
  if(key&&Number.isFinite(injected?.[key])) return {kind:'entered',label:'Ingresado · prueba',freshness:'unknown',ageMs:null,recordedTime:injected.timestamp};
  return {kind:'model',label:'Modelo · sin lectura',freshness:'unknown',ageMs:null};
};

const ClimateMetricProvenance=({metric,roomLive,injected})=>{
  const p=climateMetricProvenance({metric,roomLive,injected});
  const age=p.kind==='model'?'':p.ageMs===null?(p.recordedTime?`Hora registrada: ${p.recordedTime}`:'Fecha de lectura desconocida'):
    `${p.freshness==='stale'?'Lectura antigua · ':''}${liveAgeLabel(p.ageMs)}`;
  return <span className="sdp-provenance" data-testid={`climate-provenance-${metric}`} data-provenance={p.kind} data-freshness={p.freshness} style={{display:'inline-flex',flexDirection:'column',whiteSpace:'normal'}}>
    <span>{p.label}</span>{age&&<span style={{fontWeight:400,textTransform:'none'}}>{age}</span>}
  </span>;
};

const LIVE_TELEMETRY_STORAGE_KEY = 'setas_live_telemetry_config';

// Tenjo está a 2.600 msnm: ~745 hPa. Es el default de toda la compensación NDIR.
const DEFAULT_LIVE_TELEMETRY_CONFIG = {
  websocketUrl: '',
  mqttUrl: '',
  mqttTopics: ['setas/+/+/#'],
  firestore: true,
  pressureHpa: 745,
};

// La configuración puede venir (1) inyectada por el shell/deploy en
// window.SETAS_LIVE_TELEMETRY, o (2) guardada por el operario desde el Hub IoT.
// Sin ninguna de las dos, el puente arranca solo con Firestore — que ya existe
// y no necesita que nadie abra un puerto.
function loadLiveTelemetryConfig() {
  const injected = (typeof window !== 'undefined' && window.SETAS_LIVE_TELEMETRY) || {};
  let stored = {};
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(LIVE_TELEMETRY_STORAGE_KEY) : null;
    stored = raw ? JSON.parse(raw) : {};
  } catch (e) { stored = {}; }
  return Object.assign({}, DEFAULT_LIVE_TELEMETRY_CONFIG, injected, stored);
}

function saveLiveTelemetryConfig(config) {
  try {
    writeLocal(LIVE_TELEMETRY_STORAGE_KEY, JSON.stringify(config || {}));
    return true;
  } catch (e) { return false; }
}

// Un transporte sin URL no se configura: `createLiveTelemetryBridge` lo marcaría
// como fallido y la píldora de estado mostraría un error que no es un error.
function buildLiveTransports(config) {
  const transports = [];
  if (config.websocketUrl) transports.push({ kind: 'websocket', url: config.websocketUrl });
  if (config.mqttUrl) transports.push({ kind: 'mqtt', url: config.mqttUrl, topics: config.mqttTopics });
  if (config.firestore !== false && typeof window !== 'undefined' && window.SetasFirebase && typeof window.SetasFirebase.subscribeToLiveClimate === 'function') {
    transports.push({ kind: 'firestore' });
  }
  return transports;
}

const LIVE_CONNECTIVITY_LABEL = {
  en_vivo: 'En vivo',
  degradado: 'Sin datos recientes',
  offline: 'Sin conexión',
  detenido: 'Detenido',
};
function useLiveTelemetry({ enabled = true, bands = ROOM_TARGET_BANDS, cycles = [], tickMs = 2000 } = {}) {
  const [config, setConfigState] = useState(loadLiveTelemetryConfig);
  const [snapshot, setSnapshot] = useState({ at: 0, rooms: {}, status: { connectivity: 'offline', transports: [], activeSource: null, altitudeM: 2600 } });
  const [alerts, setAlerts] = useState([]);
  // Lecturas que el contrato puso en cuarentena (fuera de rango físico). No
  // entran a las curvas ni a los umbrales, pero Hoy las informa por sensor
  // (today-exceptions.js): un sensor que reporta -45 °C es un problema de
  // hardware, no un dato que se pueda ignorar en silencio.
  const [rejected, setRejected] = useState([]);
  const rejectedRef = useRef([]);
  // Versión de rejectedRef: cambia con cada lectura nueva o poda; el tick solo
  // re-renderiza cuando cambió.
  const rejectedVersionRef = useRef({ current: 0, emitted: 0 });
  const bridgeRef = useRef(null);
  const engineRef = useRef(null);
  const signatureRef = useRef('');
  // Bandas y ciclos vigentes: cambian cuando se inicia, avanza o cierra un
  // ciclo de sala (room-cycle-targets.effectiveBands). Se aplican en caliente
  // al motor y al puente; los refs sirven para que un reinicio por cambio de
  // configuración arranque con lo último, no con lo del primer render.
  const bandsRef = useRef(bands);
  const cyclesRef = useRef(cycles);

  useEffect(() => {
    const bridgeLib = typeof window !== 'undefined' ? window.SetasLiveBridge : null;
    const anomalyLib = typeof window !== 'undefined' ? window.SetasAnomaly : null;
    const nodeAutomationApi = typeof window !== 'undefined' ? window.SetasNodeAutomation : null;
    if (!enabled || !bridgeLib || !anomalyLib) return undefined;

    const engine = anomalyLib.createAnomalyEngine({ bands: bandsRef.current });
    const bridge = bridgeLib.createLiveTelemetryBridge({
      transports: buildLiveTransports(config),
      factories: bridgeLib.browserFactories,
      pressureHpa: config.pressureHpa,
      cycles: cyclesRef.current,
      // Cada muestra pasa por los umbrales en el momento en que llega; lo que se
      // agrupa en el tick es el render, no la detección.
      onSample: (roomId, sample) => { engine.evaluate(roomId, sample); },
      onReading: (reading) => {
        if (!reading || !reading.rejected) return;
        rejectedVersionRef.current.current += 1;
        rejectedRef.current.push({
          roomId: reading.room_id || null,
          deviceId: reading.device_id || null,
          metric: reading.metric || null,
          value: reading.value != null ? reading.value : null,
          reasons: reading.quality_reasons || [],
          at: Date.now(),
        });
      },
    });

    engineRef.current = engine;
    bridgeRef.current = bridge;
    bridge.start();

    const pump = () => {
      engine.checkStale();
      // Solo la última hora y como máximo 500: Hoy informa conteos, no un archivo.
      const cutoff = Date.now() - 3600000;
      const version = rejectedVersionRef.current;
      const fresh = rejectedRef.current.filter(r => r.at >= cutoff).slice(-500);
      if (fresh.length !== rejectedRef.current.length) {
        rejectedRef.current = fresh;
        version.current += 1;
      }
      if (version.current !== version.emitted) {
        version.emitted = version.current;
        setRejected(fresh.slice());
      }
      const next = bridge.getSnapshot({ buckets: 24 });
      const activeAlerts = engine.activeAlerts();
      const signature = [
        next.status.connectivity,
        next.status.activeSource || '-',
        Object.values(next.rooms).map(r => `${r.id}@${r.sample && r.sample.lastUpdateAt}:${Object.entries(r.metricAgeMs||{}).map(([m,age])=>`${m}:${Number.isFinite(age)?liveAgeLabel(age):'?'}:${r.freshMetrics?.[m]}`).join(',')}`).join(','),
        activeAlerts.map(a => `${a.key}:${a.severity}`).join(','),
        // Estados de nodo: un estado nuevo, o que cruza el umbral de frescura o
        // de enlace (sensor-health), vuelve a pintar la ficha de sala y Hoy.
        Object.entries(next.nodeStatuses || {}).map(([roomId, rows]) => rows.map(row => {
          const ns = row.node_status || {};
          const link = nodeAutomationApi ? nodeAutomationApi.evaluateNodeLink(ns.observed_at, { now: Date.now() }) : null;
          return `${roomId}/${row.device_id}@${ns.observed_at}:${link ? link.state : '-'}:${ns.control_state}:${(ns.alarms || []).join('+')}`;
        }).join(',')).join(','),
      ].join('|');
      if (signature === signatureRef.current) return;
      signatureRef.current = signature;
      setSnapshot(next);
      setAlerts(activeAlerts);
    };

    pump();
    const timer = setInterval(pump, tickMs);
    return () => {
      clearInterval(timer);
      bridge.stop();
      bridgeRef.current = null;
      engineRef.current = null;
      signatureRef.current = '';
    };
  }, [enabled, config, tickMs]);

  // Inyección manual: el probador de webhooks del Hub IoT y cualquier pegado de
  // JSON entran por la misma puerta que los sockets, así que se compensan por
  // altitud y evalúan umbrales exactamente igual.
  const ingest = (packet) => {
    const bridge = bridgeRef.current;
    if (!bridge) return [];
    return bridge.ingest(packet, { source: 'manual' });
  };

  const setConfig = (next) => {
    const merged = Object.assign({}, config, next || {});
    saveLiveTelemetryConfig(merged);
    setConfigState(merged);
  };

  const applyBands = (next) => {
    bandsRef.current = next;
    if (engineRef.current && typeof engineRef.current.setBands === 'function') engineRef.current.setBands(next);
  };
  const applyCycles = (next) => {
    cyclesRef.current = next;
    if (bridgeRef.current && typeof bridgeRef.current.setCycles === 'function') bridgeRef.current.setCycles(next);
  };

  const roomsWithData = Object.keys(snapshot.rooms || {});
  return {
    applyBands,
    applyCycles,
    snapshot,
    alerts,
    rejected,
    config,
    setConfig,
    ingest,
    status: snapshot.status,
    hasLiveData: roomsWithData.length > 0,
    roomLive: (roomId) => (snapshot.rooms || {})[roomId] || null,
    // Último node_status de cada nodo de la sala (crudo, solo lectura). Vacío si
    // no llegó ninguno: la ficha dice "sin datos del nodo", nunca un valor por omisión.
    nodeStatusRows: (roomId) => ((snapshot.nodeStatuses || {})[roomId]) || [],
    roomAlerts: (roomId) => alerts.filter(a => a.roomId === roomId),
    getSeries: (roomId, metric, opts) => (bridgeRef.current ? bridgeRef.current.getSeries(roomId, metric, opts) : null),
  };
}

// Severidad agregada de una lista de alertas → vocabulario de la UI existente
// ('critical' / 'warning' / 'optimal', el mismo que devuelve evalClimateHealth).
function liveSeverityOf(alerts) {
  if (!alerts || !alerts.length) return 'optimal';
  if (alerts.some(a => a.severity === 'critico')) return 'critical';
  if (alerts.some(a => a.severity === 'alarma')) return 'critical';
  return 'warning';
}

// Presentation policy for the compact room strip. It intentionally consumes
// the bridge's per-metric freshness rather than re-evaluating cultivation
// thresholds in the UI.
function liveClimatePresentation({ hasAnyLive, completeFresh, alerts }) {
  const alertSeverity = hasAnyLive ? liveSeverityOf(alerts) : 'optimal';
  const severity = alertSeverity === 'critical' || alertSeverity === 'warning'
    ? alertSeverity
    : completeFresh ? 'optimal'
    : hasAnyLive ? 'partial'
    : 'unknown';
  return {
    severity,
    badge: severity === 'critical' ? 'Alerta' : severity === 'warning' ? 'Vigilar' : completeFresh ? 'En rango' : hasAnyLive ? 'Lectura parcial' : 'Sin lectura',
    statusClass: severity === 'critical' ? 'fos-status--error' : severity === 'warning' ? 'fos-status--attention' : completeFresh ? 'fos-status--within-target' : 'fos-status--pending',
  };
}

// "hace 45 s" / "hace 3 min" — la frescura del dato es parte del dato.
function liveAgeLabel(ms) {
  if (!Number.isFinite(ms)) return 'sin datos';
  if (ms < 60000) return `hace ${Math.max(1, Math.round(ms / 1000))} s`;
  if (ms < 3600000) return `hace ${Math.round(ms / 60000)} min`;
  return `hace ${Math.round(ms / 3600000)} h`;
}
