// Vista previa de la etiqueta térmica.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

function ThermalLabelCard({ item, size, print = false }) {
  const [fontsReady, setFontsReady] = React.useState(false);
  React.useEffect(() => {
    let active = true;
    if (document.fonts) Promise.all([
      document.fonts.load('700 18px "Gaya Patched"'),
      document.fonts.load('700 12px "IBM Plex Mono"')
    ]).then(() => { if (active) setFontsReady(true); }).catch(() => {});
    return () => { active = false; };
  }, []);
  const vertical = size === '50x70';
  const text = vertical ? thermalVerticalText(item) : null;
  return <div className={`${print ? 'thermal-card-print' : 'thermal-card-preview'} thermal-card-${size}`} style={thermalCardTypeVars(size)} data-fonts-ready={fontsReady}>
    <div className="thermal-aside"><img className="thermal-qr-img" src={generateQrSvgDataUrl(item.qrUrl)} alt={`QR ${item.id}`} width="96" height="96" /></div>
    <div className="thermal-divider" />
    <div className="thermal-body">
      <div className="thermal-eyebrow">{vertical ? <img className="thermal-wordmark" src={THERMAL_WORDMARK_URL} alt="Setas de la Peña" /> : item.eyebrow || 'SETAS DE LA PEÑA · TENJO'}</div>
      <div className="thermal-species" style={vertical ? {fontSize: text.species.size} : undefined}>{vertical ? text.species.lines.join('\n') : item.species}</div>
      {item.badge && <div className="thermal-badge" style={vertical ? {fontSize: text.badge.size} : undefined}>{item.badge}</div>}
      <div className="thermal-code" style={vertical ? {fontSize: text.code.size} : undefined}>{vertical ? text.code.lines.join('\n') : item.id}</div>
      <div className="thermal-meta"><div>
        {vertical && item.dateLabel && <span className="thermal-date-label">{item.dateLabel}</span>}
        <span className="thermal-date-value" style={vertical ? {fontSize: text.date.size} : undefined}>{vertical ? formatThermalDate(item.date) : item.date}</span>
      </div></div>
    </div>
  </div>;
}
