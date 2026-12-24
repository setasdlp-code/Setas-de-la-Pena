// Matriz de co-cultivo e intersección climática.
// El estado vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const CoCultivationModal=({setShowCoCultivationModal,coCultSelectedSpecies,setCoCultSelectedSpecies})=>{
  const allProfiles = SPECIES_CLIMATE_PROFILES || {};
  const speciesList = Object.keys(allProfiles);

  const toggleSpecies = (key) => {
    setCoCultSelectedSpecies((prev) => {
      if (prev.includes(key)) {
        if (prev.length <= 1) return prev; // mínimo una especie
        return prev.filter((k) => k !== key);
      }
      return [...prev, key];
    });
  };

  const opt = typeof engineOptimizeChamberSetpoints === 'function'
    ? engineOptimizeChamberSetpoints(coCultSelectedSpecies)
    : null;

  return (
    <AccessibleModal
      onClose={() => setShowCoCultivationModal(false)}
      label="Matriz de Co-Cultivo e Intersección Climática · Cámara Multiespecie"
      dialogStyle={{ width: 'min(820px, 95vw)', padding: '22px 20px', background: 'var(--paper-0)', border: '1px solid var(--border-hairline)', borderRadius: 'var(--radius-md, 3px)' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-hairline)', paddingBottom: 12, marginBottom: 14 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--accent-olive)' }}>
            Intersección Climática 4D · Lógica Difusa Trapezoidal & Liebig
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--ink-0)', margin: '4px 0 2px 0' }}>
            <AppIcon name="sprout" size={13} style={{marginRight:4}} /> Optimizador de Co-Cultivo y Setpoints Pareto
          </h2>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>
            Determina la compatibilidad simultánea en la misma carpa y calcula los setpoints Minimax óptimos
          </div>
        </div>
        <button type="button" className="modal-icon-close" aria-label="Cerrar optimizador de co-cultivo" onClick={() => setShowCoCultivationModal(false)}><AppIcon name="close" size={12} /></button>
      </div>

      {/* Selector de Especies para la Carpa */}
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ink-1)', marginBottom: 6 }}>
          Seleccionar las especies que compartirán el cuarto / carpa:
        </label>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {speciesList.map((k) => {
            const sp = allProfiles[k];
            const isSelected = coCultSelectedSpecies.includes(k);
            return (
              <button
                key={k}
                type="button"
                onClick={() => toggleSpecies(k)}
                className={`inv-btn ${isSelected ? 'inv-btn-pri' : 'inv-btn-sec'}`}
                style={{
                  fontSize: 11,
                  padding: '5px 10px',
                  borderRadius: 20,
                  background: isSelected ? 'var(--accent-olive)' : 'var(--paper-1)',
                  borderColor: isSelected ? 'var(--accent-olive)' : 'var(--line-0)',
                  color: isSelected ? 'var(--text-inverse)' : 'var(--ink-0)',
                }}
              >
                {isSelected ? <AppIcon name="check" size={11} style={{marginRight:4}} /> : '+ '}{sp.name.split(' (')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Veredicto de Compatibilidad Grupal */}
      {opt && (
        <>
          <div style={{
            padding: '12px 14px',
            borderRadius: 'var(--sim-radius-sm)',
            background: opt.groupScore >= 70 ? 'var(--moss-100)' : opt.groupScore >= 50 ? 'var(--status-warn-bg)' : 'var(--accent-terracotta-dim)',
            border: `1px solid ${opt.groupScore >= 70 ? 'var(--moss-600)' : opt.groupScore >= 50 ? 'var(--status-warn)' : 'var(--accent-terracotta)'}`,
            color: opt.groupScore >= 70 ? 'var(--moss-800)' : opt.groupScore >= 50 ? 'var(--status-warn-text)' : 'var(--accent-rust)',
            marginBottom: 16
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700 }}>
                {opt.badge} {opt.verdict}
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 700 }}>
                Score de Co-Cultivo: {opt.groupScore}%
              </span>
            </div>
          </div>

          {/* Setpoints Minimax Pareto Recomendados */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ink-0)', marginBottom: 8 }}>
              <AppIcon name="target" size={13} style={{marginRight:4}} /> Setpoints de Compromiso Minimax para la Carpa:
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
              <div className="climate-kpi-card" style={{ padding: 10 }}>
                <div style={{ fontSize: 11, color: 'var(--ink-2)', fontFamily: 'var(--font-mono)' }}>Temperatura objetivo</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', fontSize: 20, fontWeight: 700, color: 'var(--ink-0)' }}>
                  {opt.setpoints.tempC}°C
                </div>
                <div style={{ fontSize: 11, color: 'var(--ink-2)' }}>Satisfacción: {opt.satisfaction?.temperatura || 100}%</div>
              </div>

              <div className="climate-kpi-card" style={{ padding: 10 }}>
                <div style={{ fontSize: 11, color: 'var(--ink-2)', fontFamily: 'var(--font-mono)' }}>Humedad Relativa</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', fontSize: 20, fontWeight: 700, color: 'var(--ink-0)' }}>
                  {opt.setpoints.rhPct}%
                </div>
                <div style={{ fontSize: 11, color: 'var(--ink-2)' }}>Satisfacción: {opt.satisfaction?.humedad || 100}%</div>
              </div>

              <div className="climate-kpi-card" style={{ padding: 10 }}>
                <div style={{ fontSize: 11, color: 'var(--ink-2)', fontFamily: 'var(--font-mono)' }}>CO₂ Máximo (Ppm)</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', fontSize: 20, fontWeight: 700, color: 'var(--ink-0)' }}>
                  {opt.setpoints.co2Ppm}
                </div>
                <div style={{ fontSize: 11, color: 'var(--ink-2)' }}>Satisfacción: {opt.satisfaction?.co2 || 100}%</div>
              </div>

              <div className="climate-kpi-card" style={{ padding: 10 }}>
                <div style={{ fontSize: 11, color: 'var(--ink-2)', fontFamily: 'var(--font-mono)' }}>Iluminación (Lux)</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', fontSize: 20, fontWeight: 700, color: 'var(--ink-0)' }}>
                  {opt.setpoints.lux} lx
                </div>
                <div style={{ fontSize: 11, color: 'var(--ink-2)' }}>Satisfacción: {opt.satisfaction?.luz || 100}%</div>
              </div>
            </div>
          </div>

          {/* Cuellos de Botella y Alertas Biológicas */}
          {(opt.bottlenecks?.length > 0 || opt.biologicalAlerts?.length > 0) && (
            <div style={{ background: 'var(--paper-2)', border: '1px solid var(--line-0)', borderRadius: 'var(--sim-radius-sm)', padding: 12, marginBottom: 16 }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--accent-terracotta)', marginBottom: 6 }}>
                <AppIcon name="alert" size={13} color="var(--status-warn-marker)" style={{marginRight:4}} /> Cuello de Botella de Liebig & Riesgos Biológicos Cruzados:
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 11.5, color: 'var(--ink-1)', lineHeight: 1.5 }}>
                {opt.bottlenecks?.map((b, idx) => (
                  <li key={`btn-${idx}`} style={{ marginBottom: 3, fontWeight: 600 }}>{b}</li>
                ))}
                {opt.biologicalAlerts?.map((a, idx) => (
                  <li key={`bio-${idx}`} style={{ marginBottom: 3 }}>{a}</li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-hairline)', paddingTop: 14 }}>
        <button type="button" onClick={() => setShowCoCultivationModal(false)} className="inv-btn inv-btn-pri" style={{ minHeight: 38, padding: '6px 16px' }}>
          Cerrar Optimizador
        </button>
      </div>
    </AccessibleModal>
  );
};
