// Simulador cinético del autoclave.
// El estado vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const AutoclaveModal=({setShowAutoclaveModal,autoclaveHoldMin,setAutoclaveHoldMin,autoclaveGaugePsi,setAutoclaveGaugePsi,autoclaveBagKg,setAutoclaveBagKg,autoclaveMoisturePct,setAutoclaveMoisturePct})=>{
  const cycle = typeof engineValidateAutoclaveCycle === 'function'
    ? engineValidateAutoclaveCycle({
        holdTimeMin: autoclaveHoldMin,
        gaugePressurePsi: autoclaveGaugePsi,
        bagKg: autoclaveBagKg,
        moisturePct: autoclaveMoisturePct,
        ambientPressureKpa: 74.5,
      })
    // Sin motor no hay dictamen: nunca presentar un ciclo como adecuado por defecto.
    : { f0Total: 0, isSterile: false, verdict: 'SIN DICTAMEN: motor de esterilización no disponible', riskLevel: 'alto', steamTemp: 0, peakCoreTemp: 0, logReductionStearothermophilus: 0, recommendations: [] };

  const comp15 = typeof engineCalcTimeCompFactorAt15Psi === 'function'
    ? engineCalcTimeCompFactorAt15Psi(74.5)
    : { factor: 2.84, tempAt15Psi: 116.57, lethalityLossPct: 64.8, requiredHoldMinFor60MinEquivalent: 170 };

  return (
    <AccessibleModal
      onClose={() => setShowAutoclaveModal(false)}
      label="Simulador Cinético de Autoclave All American 1941X · Altitud Tenjo"
      dialogStyle={{ width: 'min(780px, 95vw)', padding: '22px 20px', background: 'var(--paper-0)', border: '1px solid var(--border-hairline)', borderRadius: 'var(--radius-md, 3px)' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-hairline)', paddingBottom: 12, marginBottom: 14 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--accent-terracotta)' }}>
            Física Térmica en Altitud · All American 1941X (2.600 msnm / 74.5 kPa)
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--ink-0)', margin: '4px 0 2px 0' }}>
            <AppIcon name="flame" size={14} style={{marginRight:6}} /> Cinética de Autoclave & Integral F₀ de Esterilización
          </h2>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>
            Punto de ebullición local: 91.6°C · Presión requerida: 19.04 psig para vapor a 121.11°C
          </div>
        </div>
        <button type="button" className="modal-icon-close" aria-label="Cerrar simulador de autoclave" onClick={() => setShowAutoclaveModal(false)}><AppIcon name="close" size={12} /></button>
      </div>

      {/* Controles de Parámetros del Ciclo */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 16 }}>
        <div>
          <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>
            Presión Manómetro (psig)
          </label>
          <input
            type="number"
            step="0.1"
            min="10"
            max="22"
            value={autoclaveGaugePsi}
            onChange={(e) => setAutoclaveGaugePsi(parseFloat(e.target.value) || 0)}
            style={{ width: '100%', padding: '6px 10px', borderRadius: 'var(--sim-radius-sm)', border: '1px solid var(--line-0)', fontFamily: 'var(--font-mono)', fontSize: 13 }}
          />
          <span style={{ fontSize: 11, color: 'var(--ink-2)' }}>Tenjo requiere 19.04 psi</span>
        </div>

        <div>
          <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>
            Tiempo Meseta (min)
          </label>
          <input
            type="number"
            step="5"
            min="20"
            max="240"
            value={autoclaveHoldMin}
            onChange={(e) => setAutoclaveHoldMin(parseInt(e.target.value, 10) || 0)}
            style={{ width: '100%', padding: '6px 10px', borderRadius: 'var(--sim-radius-sm)', border: '1px solid var(--line-0)', fontFamily: 'var(--font-mono)', fontSize: 13 }}
          />
          <span style={{ fontSize: 11, color: 'var(--ink-2)' }}>90–120 min es referencia de manual, no un ciclo aprobado</span>
        </div>

        <div>
          <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>
            Peso de Bolsa (kg)
          </label>
          <input
            type="number"
            step="0.5"
            min="1.0"
            max="4.0"
            value={autoclaveBagKg}
            onChange={(e) => setAutoclaveBagKg(parseFloat(e.target.value) || 2.0)}
            style={{ width: '100%', padding: '6px 10px', borderRadius: 'var(--sim-radius-sm)', border: '1px solid var(--line-0)', fontFamily: 'var(--font-mono)', fontSize: 13 }}
          />
          <span style={{ fontSize: 11, color: 'var(--ink-2)' }}>Inercia térmica de núcleo</span>
        </div>

        <div>
          <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>
            Humedad Sustrato (%)
          </label>
          <input
            type="number"
            step="1"
            min="50"
            max="75"
            value={autoclaveMoisturePct}
            onChange={(e) => setAutoclaveMoisturePct(parseInt(e.target.value, 10) || 65)}
            style={{ width: '100%', padding: '6px 10px', borderRadius: 'var(--sim-radius-sm)', border: '1px solid var(--line-0)', fontFamily: 'var(--font-mono)', fontSize: 13 }}
          />
          <span style={{ fontSize: 11, color: 'var(--ink-2)' }}>Transferencia por vapor</span>
        </div>
      </div>

      {/* Botones de Presets */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="inv-btn inv-btn-sec"
          style={{ fontSize: 11, padding: '4px 10px' }}
          onClick={() => { setAutoclaveGaugePsi(19.04); setAutoclaveHoldMin(120); setAutoclaveBagKg(2.0); }}
        >
          <AppIcon name="check" size={13} color="var(--status-ok)" style={{marginRight:4}} /> Preset Profesional Tenjo (19.04 PSI · 120 min · 2.0 kg)
        </button>
        <button
          type="button"
          className="inv-btn inv-btn-sec"
          style={{ fontSize: 11, padding: '4px 10px' }}
          onClick={() => { setAutoclaveGaugePsi(19.04); setAutoclaveHoldMin(90); setAutoclaveBagKg(1.5); }}
        >
          <AppIcon name="check" size={13} color="var(--status-ok)" style={{marginRight:4}} /> Bolsa Pequeña (19.04 PSI · 90 min · 1.5 kg)
        </button>
        <button
          type="button"
          className="inv-btn inv-btn-sec"
          style={{ fontSize: 11, padding: '4px 10px', borderColor: 'var(--accent-terracotta)', color: 'var(--accent-terracotta)' }}
          onClick={() => { setAutoclaveGaugePsi(15.0); setAutoclaveHoldMin(60); setAutoclaveBagKg(2.0); }}
        >
          <AppIcon name="alert" size={13} color="var(--status-warn-marker)" style={{marginRight:4}} /> Simular Error Nivel del Mar (15 PSI sin corrección)
        </button>
      </div>

      {/* Procedencia: un modelo nunca sustituye la calificación PQ-1 medida */}
      <aside className="os-provenance-notice os-provenance-notice--estimated" data-testid="autoclave-sim-notice" aria-label="Procedencia del simulador" style={{ marginBottom: 12 }}>
        <p><strong>Simulación de modelo, no una corrida.</strong> El veredicto usa una penetración térmica modelada, la presión ambiente nominal de Tenjo y una meta F₀ de {cycle.targetF0} min que la matriz de commissioning dejó como antecedente. La ficha PQ-1 propone F₀ ≥ 15 min medidos en el punto frío en tres corridas consecutivas con indicadores válidos (propuesta del propietario, sin validar).</p>
        <p>Esta simulación no cierra G2 ni verifica el autoclave en Preparación. Las corridas reales se registran en Producción → Calificación del autoclave.</p>
      </aside>

      {/* Veredicto y Status */}
      <div style={{
        padding: '12px 14px',
        borderRadius: 'var(--sim-radius-sm)',
        background: cycle.riskLevel === 'seguro' ? 'var(--moss-100)' : cycle.riskLevel === 'moderado' ? 'var(--status-warn-bg)' : 'var(--accent-terracotta-dim)',
        border: `1px solid ${cycle.riskLevel === 'seguro' ? 'var(--moss-600)' : cycle.riskLevel === 'moderado' ? 'var(--status-warn)' : 'var(--accent-terracotta)'}`,
        color: cycle.riskLevel === 'seguro' ? 'var(--moss-800)' : cycle.riskLevel === 'moderado' ? 'var(--status-warn-text)' : 'var(--accent-rust)',
        marginBottom: 16
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700 }}>
            {cycle.badge} Modelo: {cycle.verdict}
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700 }}>
            F₀ simulado: {cycle.f0Total} min (meta del modelo: {cycle.targetF0} min)
          </span>
        </div>
      </div>

      {/* Grid de Métricas Térmicas */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10, marginBottom: 16 }}>
        <div className="climate-kpi-card" style={{ padding: 10 }}>
          <div style={{ fontSize: 11, color: 'var(--ink-2)', fontFamily: 'var(--font-mono)' }}>Temp. Vapor Saturado</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', fontSize: 18, fontWeight: 700, color: 'var(--ink-0)' }}>
            {cycle.steamTemp}°C
          </div>
          <div style={{ fontSize: 11, color: 'var(--ink-2)' }}>P. abs: {((autoclaveGaugePsi * 6.895) + 74.5).toFixed(1)} kPa</div>
        </div>

        <div className="climate-kpi-card" style={{ padding: 10 }}>
          <div style={{ fontSize: 11, color: 'var(--ink-2)', fontFamily: 'var(--font-mono)' }}>Temp. Pico Núcleo</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', fontSize: 18, fontWeight: 700, color: 'var(--ink-0)' }}>
            {cycle.peakCoreTemp}°C
          </div>
          <div style={{ fontSize: 11, color: 'var(--ink-2)' }}>Cold spot tras inercia Ball</div>
        </div>

        <div className="climate-kpi-card" style={{ padding: 10 }}>
          <div style={{ fontSize: 11, color: 'var(--ink-2)', fontFamily: 'var(--font-mono)' }}>Reducción G. stearo.</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', fontSize: 18, fontWeight: 700, color: cycle.logReductionStearothermophilus >= 6 ? 'var(--moss-800)' : 'var(--accent-rust)' }}>
            {cycle.logReductionStearothermophilus} D
          </div>
          <div style={{ fontSize: 11, color: 'var(--ink-2)' }}>Referencia de alimentos: ≥ 6D (D₁₂₁=1.8 min); no aprueba el lote</div>
        </div>

        <div className="climate-kpi-card" style={{ padding: 10 }}>
          <div style={{ fontSize: 11, color: 'var(--ink-2)', fontFamily: 'var(--font-mono)' }}>Reducción B. subtilis</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', fontSize: 18, fontWeight: 700, color: cycle.logReductionSubtilis >= 12 ? 'var(--moss-800)' : 'var(--accent-rust)' }}>
            {cycle.logReductionSubtilis} D
          </div>
          <div style={{ fontSize: 11, color: 'var(--ink-2)' }}>Previene sour rot bacteriano</div>
        </div>
      </div>

      {/* Alerta de Desviación Barométrica a 15 PSI */}
      <div style={{ background: 'var(--paper-2)', border: '1px solid var(--line-0)', borderRadius: 'var(--sim-radius-sm)', padding: 12, marginBottom: 16 }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--ink-0)', marginBottom: 4 }}>
          <AppIcon name="scale" size={13} style={{marginRight:4}} /> Comparativa Barométrica: 15.0 psig vs 19.04 psig en Tenjo (74.5 kPa)
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--ink-1)', lineHeight: 1.5 }}>
          A 2.600 msnm, un manómetro marcando <strong>15.0 psi</strong> solo genera <strong>{comp15.tempAt15Psi}°C</strong> reales. Esto causa una <strong>pérdida del {comp15.lethalityLossPct}%</strong> en la tasa de destrucción de endosporas, requiriendo <strong>{comp15.factor}x más tiempo ({comp15.requiredHoldMinFor60MinEquivalent} min)</strong> para igualar 60 min a 121°C. Calibrar siempre a 19.04 psi manométricos.
        </div>
      </div>

      {/* Recomendaciones Operativas */}
      {cycle.recommendations.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ink-1)', marginBottom: 6 }}>
            Recomendaciones Agronómicas:
          </div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 11.5, color: 'var(--ink-1)', lineHeight: 1.5 }}>
            {cycle.recommendations.map((rec, idx) => (
              <li key={idx} style={{ marginBottom: 3 }}>{rec}</li>
            ))}
          </ul>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-hairline)', paddingTop: 14 }}>
        <button type="button" onClick={() => setShowAutoclaveModal(false)} className="inv-btn inv-btn-pri" style={{ minHeight: 38, padding: '6px 16px' }}>
          Entendido / Cerrar Simulador
        </button>
      </div>
    </AccessibleModal>
  );
};
