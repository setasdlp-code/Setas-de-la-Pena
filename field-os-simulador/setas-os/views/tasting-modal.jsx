// Ficha de cata por especie.
// El estado vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const TastingModal=({setShowTastingModal,tastingSpeciesKey})=>{
  const sKey = tastingSpeciesKey || 'p_ostreatus_gris';
  const gastro = SPECIES_GASTRONOMY[sKey] || SPECIES_GASTRONOMY.p_ostreatus_gris;
  const spInfo = SPP[sKey] || SPP.p_ostreatus_gris;

  return (
    <AccessibleModal
      onClose={() => setShowTastingModal(false)}
      label={`Dossier Gastronómico: ${gastro.title}`}
      dialogStyle={{ width: 'min(720px, 95vw)', padding: '24px 22px', background: 'var(--paper-0)', border: '1px solid var(--border-hairline)', borderRadius: 'var(--radius-md, 3px)' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid var(--accent-olive)', paddingBottom: 12, marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <img src={resolveLogo('_standalone_imgs/logo-sdlp.png')} alt="Setas de la Peña" width="60" height="32" style={{ width: 60, height: 'auto', maxHeight: 34, objectFit: 'contain' }} />
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--accent-olive)' }}>
              Ficha Técnica Comercial & Maridaje · Restaurantes de Alta Gama
            </div>
            <h2 style={{ fontFamily: 'var(--font-display, Georgia, serif)', fontSize: 22, fontWeight: 700, color: 'var(--ink-0)', margin: '4px 0 2px 0' }}>
              {gastro.title}
            </h2>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>
              {gastro.botanical} · Cultivo Agroecológico en Tenjo (2.592 m)
            </div>
          </div>
        </div>
        <button type="button" className="modal-icon-close" aria-label="Cerrar dossier de cata" onClick={() => setShowTastingModal(false)}><AppIcon name="close" size={12} /></button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18, marginBottom: 18 }}>
        {/* COLUMNA 1: PERFIL SENSORIAL & RADAR */}
        <div style={{ background: 'var(--paper-1)', padding: '16px 14px', borderRadius: 2, border: '1px solid var(--border-hairline)' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ink-2)', marginBottom: 10 }}>
            Notas de Cata & Organolépticas
          </div>
          <div style={{ marginBottom: 10 }}>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12, fontWeight: 700, color: 'var(--ink-0)' }}>Aroma:</div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-1)', lineHeight: 1.35 }}>{gastro.organoleptic.aroma}</div>
          </div>
          <div style={{ marginBottom: 10 }}>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12, fontWeight: 700, color: 'var(--ink-0)' }}>Sabor & Umami:</div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-1)', lineHeight: 1.35 }}>{gastro.organoleptic.flavor}</div>
          </div>
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12, fontWeight: 700, color: 'var(--ink-0)' }}>Textura en Boca:</div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-1)', lineHeight: 1.35 }}>{gastro.organoleptic.texture}</div>
          </div>

          {/* BARRAS DE INTENSIDAD */}
          <div style={{ borderTop: '1px dashed var(--border-hairline)', paddingTop: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 24px', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>Umami</span>
              <div className="tasting-radar-bar"><div className="tasting-radar-fill" style={{ width: `${(gastro.metrics.umami/5)*100}%` }} /></div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, textAlign: 'right' }}>{gastro.metrics.umami}/5</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 24px', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>Carnosidad</span>
              <div className="tasting-radar-bar"><div className="tasting-radar-fill" style={{ width: `${(gastro.metrics.meatiness/5)*100}%` }} /></div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, textAlign: 'right' }}>{gastro.metrics.meatiness}/5</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 24px', alignItems: 'center', gap: 6 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>Aromáticos</span>
              <div className="tasting-radar-bar"><div className="tasting-radar-fill" style={{ width: `${(gastro.metrics.aromatics/5)*100}%` }} /></div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, textAlign: 'right' }}>{gastro.metrics.aromatics}/5</span>
            </div>
          </div>
        </div>

        {/* COLUMNA 2: TÉCNICAS DE COCCIÓN Y MARIDAJE */}
        <div>
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ink-2)', marginBottom: 8 }}>
              Técnicas Sugeridas por el Chef
            </div>
            {gastro.cooking.map((c, i) => (
              <div key={i} style={{ marginBottom: 8, background: 'var(--paper-50)', padding: '8px 10px', borderRadius: 2, borderLeft: '3px solid var(--accent-olive)' }}>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12, fontWeight: 700, color: 'var(--ink-0)' }}>{c.method}</div>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--ink-1)', marginTop: 2 }}>{c.tip}</div>
              </div>
            ))}
          </div>

          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ink-2)', marginBottom: 8 }}>
              Armonía & Maridajes Recomendados
            </div>
            {gastro.pairings.map((p, i) => (
              <div key={i} style={{ marginBottom: 6, display: 'flex', gap: 6, alignItems: 'baseline' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--accent-olive)', minWidth: 70 }}>{p.category}:</span>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-0)' }}>{p.item}</span>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 12, padding: '8px 10px', background: 'var(--paper-1)', borderRadius: 2, border: '1px dashed var(--border-hairline)' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--ink-2)' }}>Presentación Óptima: </span>
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--ink-0)' }}>{gastro.presentation}</span>
          </div>
        </div>
      </div>

      {/* BOTONES */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-hairline)', paddingTop: 14 }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>
          Setas de la Peña · Sabana Centro · info@setasdelapena.co
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" onClick={() => setShowTastingModal(false)} className="inv-btn inv-btn-sec" style={{ minHeight: 44, padding: '8px 14px' }}>
            Cerrar
          </button>
          <button
            type="button"
            onClick={() => { try { window.print(); } catch(e) { console.error(e); } }}
            className="inv-btn inv-btn-pri"
            style={{ minHeight: 44, padding: '8px 18px', background: 'var(--accent-olive)', borderColor: 'var(--accent-olive)' }}
          >
            <AppIcon name="print" size={13} style={{marginRight:4}} /> Imprimir Ficha de Cata
          </button>
        </div>
      </div>
    </AccessibleModal>
  );
};
