'use strict';

// ingredients debe ser el catálogo original (INGS), sin sustituciones de precio.
(function () {
  const commonJS = typeof module !== 'undefined' && module.exports;
  const inventory = commonJS ? require('./inventario.js') : null;
  const labels = { cost: 'Precio de catálogo', cn: 'C:N', n: 'Nitrógeno', c: 'Carbono' };
  // ingredient-provenance.js solo se distribuye en CommonJS.
  const sensitive = commonJS ? require('./ingredient-provenance.js').SENSITIVE_FIELDS : Object.keys(labels);
  const methods = {
    measured: 'Medido', reported: 'Reportado', literature: 'Literatura',
    derived: 'Derivado', estimated: 'Estimado', legacy: 'Registro histórico',
  };
  const number = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 4 });
  const numeric = value => typeof value === 'number' || (typeof value === 'string' && value.trim())
    ? Number(value) : NaN;

  function catalogField(ingredient, key) {
    const raw = numeric(ingredient[key]);
    if (!Number.isFinite(raw) || raw < 0 || ((key === 'cn' || key === 'cost') && !raw)) return null;
    // En aditivos minerales el catálogo usa la terna 0/0/0 por convención.
    if (key !== 'cost' && ingredient.cn === 0 && ingredient.n === 0 && ingredient.c === 0) return null;
    const provenance = ingredient.provenance;
    const claim = provenance?.claims?.find(c => c.fields.includes(key));
    const sources = (claim?.sourceIds || []).map(id => provenance.sources?.[id]);
    const measured = claim?.method === 'measured' && sources.some(s => s?.type === 'measurement' && s.label);
    const method = claim?.method === 'measured' && !measured ? null : methods[claim?.method];
    const source = [method || 'Catálogo', ...sources.map(s => s?.label)].filter(Boolean).join(' · ');
    const suffix = key === 'cost' ? ' COP/kg' : key === 'cn' ? ':1' : ' % MS';
    return { label: labels[key], value: number.format(raw) + suffix, source, measured };
  }

  function buildPassport({ recipe = [], ingredients = [], invLotes = [], moistureOverrides = {} } = {}) {
    const catalog = new Map(ingredients.map(g => [g.id, g]));
    return recipe.filter(r => r?.id && Number.isFinite(numeric(r.p)) && r.p > 0).map(({ id, p }) => {
      const g = catalog.get(id) || {};
      const fields = sensitive.map(key => catalogField(g, key)).filter(Boolean);
      const override = numeric(moistureOverrides[id]);
      const measured = override >= 0 && override <= 92; // mismo límite que buildPreparationSnapshot
      const humidity = measured ? override : numeric(g.moisture);
      if (humidity >= 0 && humidity <= 92) {
        fields.push({ label: 'Humedad', value: number.format(humidity) + ' %',
          source: measured ? 'Medida por el operador' : 'Estimación de catálogo', measured });
      }

      const lots = invLotes.filter(l => l?.activo && l.ingredienteId === id && l.cantidadKgDisponible > 0)
        .map(l => ({ ...l, cantidadKgDisponible: numeric(l.cantidadKgDisponible), precioPorKgCOP: numeric(l.precioPorKgCOP) }));
      const priced = lots.length && lots.every(l => Number.isFinite(l.precioPorKgCOP) && l.precioPorKgCOP > 0);
      // El JSX registra SetasInventario al arrancar, después de cargar este módulo.
      const price = priced ? (inventory || globalThis.SetasInventario).precioPonderado(id, lots) : null;
      const missingPrice = !Number.isFinite(price);
      fields.push({ label: 'Precio en Bodega', value: missingPrice ? 'Sin dato' : number.format(price) + ' COP/kg',
        source: !lots.length ? 'Sin existencias' : missingPrice ? 'Falta precio de lote' : 'Promedio ponderado de Bodega',
        measured: false });
      return { id, name: g.name || id, p: Number(p), fields, lotCount: lots.length, missingPrice };
    });
  }

  const api = { buildPassport };
  if (commonJS) module.exports = api;
  globalThis.SetasPassport = api;
})();
