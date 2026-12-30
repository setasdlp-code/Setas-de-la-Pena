'use strict';

/**
 * @file inventory-count.js — Corrección de existencias y conteo físico de Bodega.
 *
 * Lógica pura (patrón UMD): sin red, DOM ni localStorage. Vive aparte de
 * inventario.js porque ese archivo no se carga en el navegador (ver la nota en
 * simulador-app.jsx sobre stockActual/precioPonderado).
 */

(function () {
  const round3 = (x) => Math.round(x * 1000) / 1000;

  // kg con gramos: 2.345 → "2.345", 0.238 → "0.238", 10 → "10.0". Con un solo
  // decimal, 238 g de cal se leían como 0.2 kg.
  const formatKg = (kg) => (Number(kg) || 0).toFixed(3).replace(/0{1,2}$/, '');

  // Cantidad escrita por el operador. Vacío, texto o negativo devuelven null: no
  // son un cero, y guardarlos como tal borraría existencias.
  const parseCantidad = (texto) => {
    const t = String(texto ?? '').trim().replace(',', '.');
    if (!/^\d*\.?\d+$|^\d+\.$/.test(t)) return null;
    return round3(Number(t));
  };

  // Corrige las existencias de un insumo. Solo cambia lo que recibe: sin `kg` no
  // toca cantidades y sin `precio` conserva el de cada lote. No muta `lotes`.
  //   kg      total físico del insumo; se reparte entre sus lotes activos en
  //           proporción a lo que tenía cada uno, y la suma da exactamente `kg`.
  //   nuevoId reasigna los lotes a otro insumo. La corrección se aplica antes, así
  //           que lo que ya tuviera el destino se conserva.
  const corregirExistencias = (lotes, ingredienteId, { kg, precio, nuevoId, loteId, fecha } = {}) => {
    let updated = [...lotes];
    const activos = updated.filter((l) => l.activo && l.ingredienteId === ingredienteId);
    const antes = round3(activos.reduce((s, l) => s + (l.cantidadKgDisponible || 0), 0));
    if (kg != null && activos.length === 0) {
      updated.push({
        id: loteId, compraId: 'ajuste_manual', ingredienteId, cantidadKgTotal: kg,
        precioPorKgCOP: precio ?? 0, fechaIngreso: fecha, cantidadKgDisponible: kg, activo: true,
      });
    } else if (activos.length > 0) {
      const nuevos = new Map();
      if (kg != null && Math.abs(kg - antes) >= 0.0005) {
        let resto = kg;
        activos.forEach((l, i) => {
          const parte = antes > 0 ? (l.cantidadKgDisponible || 0) / antes : 1 / activos.length;
          const suyo = i === activos.length - 1 ? round3(resto) : Math.min(round3(resto), round3(kg * parte));
          nuevos.set(l.id, suyo);
          resto -= suyo;
        });
      }
      updated = updated.map((l) => {
        if (!l.activo || l.ingredienteId !== ingredienteId) return l;
        const disponible = nuevos.has(l.id) ? nuevos.get(l.id) : l.cantidadKgDisponible;
        return {
          ...l,
          cantidadKgDisponible: disponible,
          cantidadKgTotal: Math.max(l.cantidadKgTotal || 0, disponible || 0),
          ...(precio != null ? { precioPorKgCOP: precio } : {}),
        };
      });
    }
    if (nuevoId && nuevoId !== ingredienteId) {
      updated = updated.map((l) => (l.ingredienteId === ingredienteId ? { ...l, ingredienteId: nuevoId } : l));
    }
    return updated;
  };

  // Métodos de conteo. «etiqueta» y «a_ojo» no son una medición: se muestran como
  // dato provisional.
  const METODOS_CONTEO = Object.freeze({
    bascula: { label: 'Báscula', texto: 'con báscula', provisional: false },
    conteo: { label: 'Conteo', texto: 'por conteo', provisional: false },
    etiqueta: { label: 'Peso de etiqueta', texto: 'por etiqueta', provisional: true },
    a_ojo: { label: 'A ojo', texto: 'a ojo', provisional: true },
  });

  // Movimiento que deja un conteo físico. Se registra aunque coincida con el
  // libro: que alguien lo comprobó también es un dato.
  const movimientoConteo = ({ ingredienteId, kgAntes, kgContado, metodo, fecha, at }) => {
    if (!METODOS_CONTEO[metodo]) throw new Error(`Método de conteo desconocido: ${metodo}`);
    if (!Number.isFinite(kgContado) || kgContado < 0) throw new Error('El conteo requiere kg');
    return {
      id: `mov_conteo_${at}_${ingredienteId}`, tipo: 'conteo_fisico', ingredienteId, metodo,
      kgAntes: round3(kgAntes), kgContado: round3(kgContado), kgDiferencia: round3(kgContado - kgAntes),
      fecha, timestamp: at,
    };
  };

  // Último conteo físico de un insumo, o null si nunca se contó.
  const ultimoConteo = (ingredienteId, movimientos = []) => movimientos
    .filter((m) => m && m.tipo === 'conteo_fisico' && m.ingredienteId === ingredienteId && !m.deleted && METODOS_CONTEO[m.metodo])
    .reduce((u, m) => (!u || (m.timestamp || 0) > (u.timestamp || 0) ? m : u), null);

  const api = {
    formatKg, parseCantidad, corregirExistencias, METODOS_CONTEO, movimientoConteo, ultimoConteo,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof globalThis !== 'undefined') globalThis.SetasInventoryCount = api;
})();
