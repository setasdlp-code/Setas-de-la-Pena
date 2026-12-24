// Fisiología poscosecha y cadena de frío.
// El estado vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const PostHarvestModal=({setShowPostHarvestModal,postHarvestSelectedSpecies,setPostHarvestSelectedSpecies,postHarvestTemp,setPostHarvestTemp,postHarvestRh,setPostHarvestRh,postHarvestBatchKg,setPostHarvestBatchKg,postHarvestPackaged,setPostHarvestPackaged})=>{
  const allPostProfiles = SPECIES_POSTHARVEST_PROFILES || {};
  const spKeys = Object.keys(allPostProfiles);

  const slResult = typeof enginePredictShelfLife === 'function'
    ? enginePredictShelfLife(postHarvestSelectedSpecies, postHarvestTemp, postHarvestRh, { isPackaged: postHarvestPackaged })
    : null;

  const resp = typeof engineCalcPostHarvestRespiration === 'function'
    ? engineCalcPostHarvestRespiration(postHarvestSelectedSpecies, postHarvestTemp, postHarvestBatchKg)
    : null;

  return (
    <AccessibleModal
      onClose={() => setShowPostHarvestModal(false)}
      label="Fisiología Poscosecha y Cadena de Frío · Shelf-Life Predictor"
      dialogStyle={{ width: 'min(800px, 95vw)', padding: '22px 20px', background: 'var(--paper-0)', border: '1px solid var(--border-hairline)', borderRadius: 'var(--radius-md, 3px)' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-hairline)', paddingBottom: 12, marginBottom: 14 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--status-info)' }}>
            Modelado Cinético Q₁₀ & Respiración Poscosecha · Setas de la Peña
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--ink-0)', margin: '4px 0 2px 0' }}>
            <AppIcon name="snowflake" size={14} style={{marginRight:6}} /> Fisiología Poscosecha & Degradación en Cadena de Frío
          </h2>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>
            Predicción de vida útil, pérdida de peso por transpiración cuticular y empaque MAP microperforado
          </div>
        </div>
        <button type="button" className="modal-icon-close" aria-label="Cerrar poscosecha" onClick={() => setShowPostHarvestModal(false)}><AppIcon name="close" size={12} /></button>
      </div>

      {/* Controles de Entrada */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 16 }}>
        <div>
          <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>
            Especie Cosechada:
          </label>
          <select
            value={postHarvestSelectedSpecies}
            onChange={(e) => setPostHarvestSelectedSpecies(e.target.value)}
            style={{ width: '100%', padding: '6px 10px', borderRadius: 'var(--sim-radius-sm)', border: '1px solid var(--line-0)', fontFamily: 'var(--font-sans)', fontSize: 12 }}
          >
            {spKeys.map((k) => (
              <option key={k} value={k}>{allPostProfiles[k].name}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>
            Temp. Almacenamiento (°C): {postHarvestTemp}°C
          </label>
          <input
            type="range"
            min="2"
            max="22"
            step="0.5"
            value={postHarvestTemp}
            onChange={(e) => setPostHarvestTemp(parseFloat(e.target.value))}
            style={{ width: '100%' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--ink-2)' }}>
            <span>2°C Frío</span>
            <span>10°C Nevera</span>
            <span>18°C Sabana</span>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>
            Humedad Almacén (%): {postHarvestRh}%
          </label>
          <input
            type="range"
            min="65"
            max="98"
            step="1"
            value={postHarvestRh}
            onChange={(e) => setPostHarvestRh(parseInt(e.target.value, 10))}
            style={{ width: '100%' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--ink-2)' }}>
            <span>70% Seco</span>
            <span>90% Objetivo</span>
            <span>98% Saturado</span>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>
            Masa Lote (kg) / Empaque:
          </label>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="number"
              step="5"
              min="1"
              max="500"
              value={postHarvestBatchKg}
              onChange={(e) => setPostHarvestBatchKg(parseFloat(e.target.value) || 1)}
              style={{ width: 80, padding: '4px 8px', borderRadius: 'var(--sim-radius-sm)', border: '1px solid var(--line-0)', fontFamily: 'var(--font-mono)', fontSize: 12 }}
            />
            <label style={{ fontSize: 11, display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={postHarvestPackaged}
                onChange={(e) => setPostHarvestPackaged(e.target.checked)}
              />
              BOPP Microperf.
            </label>
          </div>
        </div>
      </div>

      {/* Resultados de Vida Útil */}
      {slResult && (
        <>
          <div style={{
            padding: '12px 14px',
            borderRadius: 'var(--sim-radius-sm)',
            background: slResult.marketableShelfLifeDays >= 6 ? 'var(--moss-100)' : slResult.marketableShelfLifeDays >= 3 ? 'var(--status-warn-bg)' : 'var(--accent-terracotta-dim)',
            border: `1px solid ${slResult.marketableShelfLifeDays >= 6 ? 'var(--moss-600)' : slResult.marketableShelfLifeDays >= 3 ? 'var(--status-warn)' : 'var(--accent-terracotta)'}`,
            color: slResult.marketableShelfLifeDays >= 6 ? 'var(--moss-800)' : slResult.marketableShelfLifeDays >= 3 ? 'var(--status-warn-text)' : 'var(--accent-rust)',
            marginBottom: 16
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700 }}>
                  {slResult.statusBadge} Vida Útil Comercial Estimada: <strong>{slResult.marketableShelfLifeDays} días</strong>
                </span>
                <div style={{ fontSize: 11, marginTop: 2 }}>
                  Factor limitante: <strong>{slResult.limitingFactor.replace(/_/g, ' ')}</strong>
                </div>
              </div>
              <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
                <div>Transpiración: {slResult.transpiration.weightLossPctPerDay}% peso/día</div>
                <div>VPD almacén: {slResult.transpiration.storageVpdKpa} kPa</div>
              </div>
            </div>
          </div>

          {/* Comparativa 3 Escenarios Térmicos */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ink-0)', marginBottom: 6 }}>
              <AppIcon name="chart" size={14} style={{marginRight:6}} /> Vida Útil según Régimen Térmico:
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              <div className="climate-kpi-card" style={{ padding: 10, background: 'var(--moss-100)', borderColor: 'var(--moss-600)' }}>
                <div style={{ fontSize: 11, color: 'var(--moss-800)', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>Cuarto Frío (4°C)</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', fontSize: 20, fontWeight: 700, color: 'var(--moss-800)' }}>
                  {slResult.scenariosComparison.cuartoFrio_4C} días
                </div>
                <div style={{ fontSize: 11, color: 'var(--moss-800)' }}>Baseline de cadena ideal</div>
              </div>

              <div className="climate-kpi-card" style={{ padding: 10 }}>
                <div style={{ fontSize: 11, color: 'var(--ink-2)', fontFamily: 'var(--font-mono)' }}>Nevera (10°C)</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', fontSize: 20, fontWeight: 700, color: 'var(--ink-0)' }}>
                  {slResult.scenariosComparison.neveraDomestica_10C} días
                </div>
                <div style={{ fontSize: 11, color: 'var(--ink-2)' }}>Refrigeración doméstica</div>
              </div>

              <div className="climate-kpi-card" style={{ padding: 10, background: 'var(--accent-terracotta-dim)', borderColor: 'var(--accent-terracotta)' }}>
                <div style={{ fontSize: 11, color: 'var(--accent-rust)', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>Ambiente Sabana (18°C)</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', fontSize: 20, fontWeight: 700, color: 'var(--accent-rust)' }}>
                  {slResult.scenariosComparison.ambienteSabana_18C} días
                </div>
                <div style={{ fontSize: 11, color: 'var(--accent-rust)' }}>Pérdida: -{slResult.scenariosComparison.lossRatioAmbienteVsFrio}% vida</div>
              </div>
            </div>
          </div>

          {/* Respiración & Calor Vital */}
          {resp && (
            <div style={{ background: 'var(--paper-2)', border: '1px solid var(--line-0)', borderRadius: 'var(--sim-radius-sm)', padding: 12, marginBottom: 16 }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--ink-0)', marginBottom: 4 }}>
                <AppIcon name="bolt" size={14} style={{marginRight:6}} /> Fisiología Respiratoria & Carga Térmica (Lote {postHarvestBatchKg} kg):
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--ink-1)', lineHeight: 1.5, flexWrap: 'wrap', gap: 10 }}>
                <span>Tasa respiratoria: <strong>{resp.respirationMgKgH} mg CO₂/kg·h</strong> ({resp.accelerationFactor}x vs 4°C)</span>
                <span>Calor vital emitido: <strong>{resp.totalVitalHeatWatts} Watts</strong> ({resp.vitalHeatWattsPerKg} W/kg)</span>
              </div>
            </div>
          )}

          {/* Especificación de Empaque MAP */}
          <div style={{ background: 'var(--paper-1)', border: '1px solid var(--border-hairline)', borderRadius: 'var(--sim-radius-sm)', padding: 12, marginBottom: 16 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--status-info)', marginBottom: 4 }}>
              <AppIcon name="box" size={14} style={{marginRight:6}} /> Especificación Técnica de Empaque en Atmósfera Modificada (MAP):
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-1)', lineHeight: 1.5 }}>
              <strong>Material:</strong> {slResult.packagingRecommendation.type} · <strong>OTR Objetivo:</strong> {slResult.packagingRecommendation.targetOtr} · <strong>Aditivo:</strong> Anti-fog obligatorio.
              <div style={{ marginTop: 4, color: 'var(--ink-2)', fontSize: 11 }}>
                {slResult.packagingRecommendation.guidance}
              </div>
            </div>
          </div>
        </>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-hairline)', paddingTop: 14 }}>
        <button type="button" onClick={() => setShowPostHarvestModal(false)} className="inv-btn inv-btn-pri" style={{ minHeight: 38, padding: '6px 16px' }}>
          Cerrar Poscosecha
        </button>
      </div>
    </AccessibleModal>
  );
};
