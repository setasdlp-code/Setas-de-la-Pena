// Impresión de etiquetas térmicas por lote, canastilla o bolsa.
// El estado vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const ThermalLabelModal=({setShowThermalModal,thermalLote,thermalSize,setThermalSize,thermalScope,setThermalScope,thermalBagStart,setThermalBagStart,thermalBagEnd,setThermalBagEnd,thermalCosechaItem,setNoticeDlg,SPP_CODE})=>{
  const lote = thermalLote;
  const totalBags = Math.max(1, lote.numBolsas || 12);
  const items = [];

  if (thermalScope === 'crate') {
    const crateCode = thermalCosechaItem?.crateCode || 'CAN-01';
    items.push({
      id: crateCode,
      badge: 'TARA 420 G',
      eyebrow: 'SETAS DE LA PEÑA',
      bagCode: 'CANASTILLA REUTILIZABLE',
      species: 'Canastilla Grado Alimentario',
      date: new Date().toISOString().split('T')[0],
      recipe: 'Báscula continua · Cosecha y pesaje',
      bagsText: `Tara fija 420 g · ${crateCode}`,
      qrUrl: `${PUBLIC_TRACE_BASE_URL}?crate=${encodeURIComponent(crateCode)}`
    });
  } else if (thermalScope === 'cosecha' && thermalCosechaItem) {
    const c = thermalCosechaItem;
    items.push({
      id: `CAN-${lote.codigo}-F${c.flush || 1}`,
      badge: `FLUSH #${c.flush || 1}`,
      eyebrow: 'COSECHA · TENJO',
      bagCode: `CANASTILLA · FLUSH #${c.flush || 1}`,
      species: lote.especie || 'Seta Fresca',
      date: c.fecha || new Date().toISOString().split('T')[0],
      recipe: `${c.pesoFresco} g (${(parseFloat(c.pesoFresco || 0) / 1000).toFixed(2)} kg) · Calidad ${c.calidad || 4}/5`,
      bagsText: `Lote ${lote.codigo} · Bolsa ${c.codigo || 'General'}`,
      qrUrl: `${PUBLIC_TRACE_BASE_URL}?codigo=${encodeURIComponent(lote.codigo)}&flush=${c.flush || 1}`
    });
  } else if (thermalScope === 'lote') {
    items.push({
      id: lote.codigo,
      badge: 'LOTE MAESTRO',
      eyebrow: 'SETAS DE LA PEÑA · TENJO',
      bagCode: 'LOTE MAESTRO',
      species: lote.especie || 'Sustrato colonizado',
      date: lote.fechaInoculacion || new Date().toISOString().split('T')[0],
      dateLabel: lote.fechaInoculacion ? 'INOCULACIÓN' : '',
      lotCode: lote.codigo,
      recipe: SPP_CODE[lote.recipeRef?.sKey] || lote.recipeRef?.name || 'Receta Estándar',
      bagsText: `${totalBags} bolsas`,
      qrUrl: `${PUBLIC_TRACE_BASE_URL}?codigo=${encodeURIComponent(lote.codigo)}`
    });
  } else {
    const start = thermalScope === 'custom' ? Math.max(1, Math.min(thermalBagStart, totalBags)) : 1;
    const end = thermalScope === 'custom' ? Math.max(start, Math.min(thermalBagEnd, totalBags)) : totalBags;
    for (let i = start; i <= end; i++) {
      const bagNum = String(i).padStart(2, '0');
      const bagId = `${lote.codigo}-B${bagNum}`;
      items.push({
        id: bagId,
        badge: `BOLSA #${bagNum} DE ${totalBags}`,
        eyebrow: 'SDP · TENJO',
        bagCode: `BOLSA #${bagNum} de ${totalBags}`,
        species: lote.especie || 'Sustrato colonizado',
        date: lote.fechaInoculacion || new Date().toISOString().split('T')[0],
      dateLabel: lote.fechaInoculacion ? 'INOCULACIÓN' : '',
      lotCode: lote.codigo,
        recipe: SPP_CODE[lote.recipeRef?.sKey] || lote.recipeRef?.name || 'Receta Estándar',
        bagsText: `Bolsa ${i}/${totalBags}`,
        qrUrl: `${PUBLIC_TRACE_BASE_URL}?codigo=${encodeURIComponent(bagId)}`
      });
    }
  }

  return (
    <AccessibleModal
      onClose={() => setShowThermalModal(false)}
      label="Generador de etiquetas térmicas"
      dialogStyle={{ width: 'min(580px, 95vw)', padding: '20px 18px', background: 'var(--paper-1)', border: '1px solid var(--border-hairline)', borderRadius: 'var(--radius-md, 3px)' }}
    >
        <style dangerouslySetInnerHTML={{__html: `
                  @media print {
                    @page {
                      size: ${thermalSize === '40x30' ? '40mm 30mm' : thermalSize === '50x70' ? '50mm 70mm' : '50mm 30mm'};
                      margin: 0 !important;
                    }
                    body {
                      margin: 0 !important;
                      padding: 0 !important;
                      background: #ffffff !important;
                    }
                    .thermal-print-roll {
                      background: #ffffff !important;
                    }
                    .thermal-card-print {
                      background: #ffffff !important;
                      color: #000000 !important;
                      border: none !important;
                      box-shadow: none !important;
                      filter: contrast(300%) grayscale(100%) !important;
                    }
                    .thermal-card-print * {
                      background: transparent !important;
                      color: #000000 !important;
                    }
                    .thermal-qr-img {
                      image-rendering: pixelated !important;
                    }
                  }
                `}} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, borderBottom: '1px solid var(--border-hairline)', paddingBottom: 10 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--ink-0)' }}>
              <AppIcon name="print" size={14} style={{marginRight:6}} /> Impresión Térmica · Rollo Adhesivo
            </div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 700, color: 'var(--ink-0)', marginTop: 2 }}>
              Lote {lote.codigo} · {lote.especie} {thermalScope === 'cosecha' ? '· Etiqueta Canastilla Cosecha' : ''}
            </div>
          </div>
          <button type="button" className="modal-icon-close" aria-label="Cerrar generador de etiquetas" onClick={() => setShowThermalModal(false)}><AppIcon name="close" size={12} /></button>
        </div>

        {/* CONTROLES DE CONFIGURACIÓN */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 14 }}>
          <div>
            <span id="thermal-format-label" style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--ink-2)', marginBottom: 4, textTransform: 'uppercase' }}>
              Formato de Impresión / Empaque
            </span>
            <div role="group" aria-labelledby="thermal-format-label" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: 6 }}>

              <button
                type="button"
                onClick={() => setThermalSize('40x30')}
                style={{ minHeight: 44, padding: '6px 8px', border: `1px solid ${thermalSize === '40x30' ? 'var(--accent-olive)' : 'var(--border-hairline)'}`, background: thermalSize === '40x30' ? 'var(--accent-olive-dim)' : 'var(--paper-0)', color: thermalSize === '40x30' ? 'var(--accent-olive)' : 'var(--ink-0)', fontFamily: 'var(--font-sans)', fontSize: 11, fontWeight: 700, borderRadius: 2, cursor: 'pointer' }}
              >
                40 × 30 mm
              </button>
              <button
                type="button"
                onClick={() => setThermalSize('50x30')}
                style={{ minHeight: 44, padding: '6px 8px', border: `1px solid ${thermalSize === '50x30' ? 'var(--accent-olive)' : 'var(--border-hairline)'}`, background: thermalSize === '50x30' ? 'var(--accent-olive-dim)' : 'var(--paper-0)', color: thermalSize === '50x30' ? 'var(--accent-olive)' : 'var(--ink-0)', fontFamily: 'var(--font-sans)', fontSize: 11, fontWeight: 700, borderRadius: 2, cursor: 'pointer' }}
              >
                50 × 30 mm
              </button>
              <button
                type="button"
                onClick={() => setThermalSize('50x70')}
                style={{ minHeight: 44, padding: '6px 8px', border: `1px solid ${thermalSize === '50x70' ? 'var(--accent-olive)' : 'var(--border-hairline)'}`, background: thermalSize === '50x70' ? 'var(--accent-olive-dim)' : 'var(--paper-0)', color: thermalSize === '50x70' ? 'var(--accent-olive)' : 'var(--ink-0)', fontFamily: 'var(--font-sans)', fontSize: 11, fontWeight: 700, borderRadius: 2, cursor: 'pointer' }}
              >
                50 × 70 mm
              </button>

            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)', marginTop: 4 }}>
              Formatos compatibles con la impresora Phomemo M110 (ancho máx. 52 mm). 50 × 70 mm: vertical, QR grande y receta.
            </div>
          </div>

          <div>
            <label htmlFor="thermal-scope" style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--ink-2)', marginBottom: 4, textTransform: 'uppercase' }}>
              Alcance de Impresión
            </label>
            <select
              id="thermal-scope"
              name="thermal-scope"
              className="inv-input"
              style={{ minHeight: 44, fontSize: 11 }}
              value={thermalScope}
              onChange={e => setThermalScope(e.target.value)}
            >
              <option value="all">Todas las bolsas (1 a {totalBags})</option>
              <option value="lote">Solo etiqueta maestra de lote</option>
              <option value="custom">Rango personalizado</option>
              <option value="cosecha">Etiqueta de Canastilla / Cosecha</option>
              <option value="crate">Canastilla Reutilizable (CAN-XX)</option>
            </select>
          </div>
        </div>

        {thermalScope === 'custom' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, background: 'var(--paper-0)', padding: '8px 10px', borderRadius: 2, border: '1px solid var(--border-hairline)' }}>
            <label htmlFor="thermal-bag-start" style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>Desde bolsa:</label>
            <input id="thermal-bag-start" name="thermal-bag-start" type="number" min={1} max={totalBags} value={thermalBagStart} onChange={e => setThermalBagStart(parseInt(e.target.value) || 1)} style={{ width: 68, minHeight: 44, fontSize: 11, textAlign: 'center' }} />
            <label htmlFor="thermal-bag-end" style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>Hasta:</label>
            <input id="thermal-bag-end" name="thermal-bag-end" type="number" min={thermalBagStart} max={totalBags} value={thermalBagEnd} onChange={e => setThermalBagEnd(parseInt(e.target.value) || totalBags)} style={{ width: 68, minHeight: 44, fontSize: 11, textAlign: 'center' }} />
          </div>
        )}

        {/* PREVIEW EN PANTALLA */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--ink-2)', textTransform: 'uppercase' }}>
              Vista Previa ({items.length} etiqueta{items.length === 1 ? '' : 's'})
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>
              Formato: {thermalSize === '40x30' ? '40×30 mm' : thermalSize === '50x70' ? '50×70 mm' : '50×30 mm'}
            </span>
          </div>

          <div className="thermal-preview-container">
            {items.map(item => <ThermalLabelCard key={item.id} item={item} size={thermalSize} />)}
          </div>
        </div>

        {/* BOTONES DE ACCIÓN */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, borderTop: '1px solid var(--border-hairline)', paddingTop: 12 }}>
          <button type="button" onClick={() => setShowThermalModal(false)} className="inv-btn inv-btn-sec" style={{ minHeight: 44, padding: '8px 14px' }}>
            Cancelar
          </button>
          <button
            type="button"
            onClick={async () => {
              // El Phomemo M110 es Bluetooth propietario (no AirPrint), así que
              // window.print() nunca lo detecta desde Safari/iOS — WebKit tampoco
              // expone Web Bluetooth. Este botón manda la etiqueta ya renderizada
              // directo al share sheet del sistema, para abrirla en PrintMaster
              // (la app de Phomemo) sin depender de una captura de pantalla manual.
              try {
                // Si IBM Plex Sans/Mono todavía no terminó de cargar, el canvas
                // dibuja en la fuente de sistema sin avisar — esperar aquí evita
                // compartir una etiqueta con la tipografía equivocada.
                if (document.fonts && document.fonts.ready) {
                  try { await document.fonts.ready; } catch (e) {}
                }
                if (thermalSize === '50x70') await loadThermalWordmark();
                const canvas = buildThermalShareCanvas(items, thermalSize);
                const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
                if (!blob) throw new Error('No se pudo generar la imagen de la etiqueta');
                const file = new File([blob], `etiquetas-${lote.codigo || 'lote'}.png`, { type: 'image/png' });
                if (navigator.canShare && navigator.canShare({ files: [file] })) {
                  await navigator.share({ files: [file], title: 'Etiquetas Setas OS', text: `Etiquetas de ${lote.codigo || ''} — ábrelas en PrintMaster para imprimir en el Phomemo M110.` });
                } else {
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url; a.download = file.name; a.click();
                  setTimeout(() => URL.revokeObjectURL(url), 4000);
                  setNoticeDlg({ title: 'Imagen descargada', msg: 'Este navegador no soporta compartir archivos directamente — la imagen se descargó. Ábrela desde Archivos/Fotos y compártela con PrintMaster.' });
                }
              } catch (e) {
                if (e && e.name === 'AbortError') return; // el operador cerró el share sheet
                setNoticeDlg({ title: 'No se pudo compartir la etiqueta', msg: e && e.message ? e.message : 'Intentar de nuevo o usar Imprimir.' });
              }
            }}
            className="inv-btn inv-btn-sec"
            style={{ minHeight: 44, padding: '8px 14px' }}
          >
            <AppIcon name="box" size={13} style={{marginRight:4}} /> Compartir
          </button>
          <button
            onClick={() => {
              try { window.print(); } catch (e) { console.error(e); }
            }}
            className="inv-btn inv-btn-pri"
            style={{ minHeight: 44, padding: '8px 18px', background: 'var(--accent-olive)', borderColor: 'var(--accent-olive)' }}
          >
            <AppIcon name="print" size={13} style={{marginRight:4}} /> Imprimir {items.length} etiqueta{items.length === 1 ? '' : 's'}
          </button>
        </div>

        {/* CONTENEDOR PARA IMPRESIÓN DIRECTA (oculto en pantalla por CSS, visible en @media print) */}
        <div className="thermal-print-roll">
          {items.map(item => <ThermalLabelCard key={item.id} item={item} size={thermalSize} print />)}
        </div>
    </AccessibleModal>
  );
};
