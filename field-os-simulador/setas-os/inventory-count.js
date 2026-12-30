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

  // Movimiento que deja cambiar los kg con Editar sin declarar un conteo, o null
  // si los kg no cambian. No cuenta como conteo físico: nadie dijo cómo midió.
  const movimientoCorreccion = ({ ingredienteId, kgAntes, kgDespues, fecha, at }) => {
    const antes = round3(kgAntes);
    const despues = round3(kgDespues);
    if (antes === despues) return null;
    return {
      id: `mov_correccion_${at}_${ingredienteId}`, tipo: 'correccion_stock', ingredienteId,
      kgAntes: antes, kgDespues: despues, kgDiferencia: round3(despues - antes), fecha, timestamp: at,
    };
  };

  // Correcciones sin conteo, la más reciente primero.
  const historialCorrecciones = (movimientos = []) => movimientos
    .filter((m) => m && m.tipo === 'correccion_stock' && !m.deleted)
    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

  // Movimiento que deja pasar el stock de un insumo a otro con Editar. `kg` es lo
  // que se movió, ya corregido si también se cambió la cantidad.
  const movimientoReasignacion = ({ ingredienteId, nuevoId, kg, fecha, at }) => ({
    id: `mov_reasignacion_${at}_${ingredienteId}`, tipo: 'reasignacion_stock',
    ingredienteId, ingredienteNuevoId: nuevoId, kgMovidos: round3(kg), fecha, timestamp: at,
  });

  // Cambios de ingrediente, el más reciente primero.
  const historialReasignaciones = (movimientos = []) => movimientos
    .filter((m) => m && m.tipo === 'reasignacion_stock' && !m.deleted)
    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

  // Movimiento que deja cambiar el precio con Editar, o null si no cambia. El nuevo
  // se aplica a todos los lotes activos; `precioAntes` es el promedio que había.
  // Cero es «sin precio» (ver precioPonderado) y se guarda como null.
  const movimientoPrecio = ({ ingredienteId, precioAntes, precioNuevo, lotes = 1, fecha, at }) => {
    const antes = Math.round(Number(precioAntes) || 0) || null;
    const nuevo = Math.round(Number(precioNuevo) || 0) || null;
    if (antes === nuevo) return null;
    return {
      id: `mov_precio_${at}_${ingredienteId}`, tipo: 'cambio_precio', ingredienteId,
      precioAntes: antes, precioNuevo: nuevo, lotes, fecha, timestamp: at,
    };
  };

  // Cambios de precio, el más reciente primero.
  const historialPrecios = (movimientos = []) => movimientos
    .filter((m) => m && m.tipo === 'cambio_precio' && !m.deleted)
    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

  // Consumos de los lotes de producción, el más reciente primero. Los registra
  // inventory-consumption.js al preparar la mezcla, uno por lote de Bodega; aquí
  // se suman por lote de producción e insumo. Como en las entradas, un lote de
  // Bodega reasignado se muestra con su insumo actual.
  const resumenConsumos = (movimientos = [], lotes = []) => {
    const insumo = new Map(lotes.map((l) => [l.id, l.ingredienteId]));
    const filas = new Map();
    movimientos.filter((m) => m && m.tipo === 'consumo_lote' && !m.deleted).forEach((m) => {
      const ingredienteId = insumo.get(m.loteInventarioId) || m.ingredienteId;
      // El id del movimiento lleva el del lote; identifica al lote sin código.
      const lote = m.loteNum || /^mov_lote_(.+)_\d+$/.exec(m.id || '')?.[1] || null;
      const clave = `${m.timestamp}_${lote}_${ingredienteId}_${m.unidad || 'kg'}`;
      const f = filas.get(clave) || {
        id: clave, ingredienteId, lote, unidad: m.unidad || 'kg', fecha: m.fecha, timestamp: m.timestamp || 0, cantidad: 0,
      };
      filas.set(clave, { ...f, cantidad: round3(f.cantidad + (Number(m.kgMovidos) || 0)) });
    });
    return [...filas.values()].sort((a, b) => b.timestamp - a.timestamp);
  };

  // Movimientos que dejan los kg retirados al eliminar el stock de un insumo: uno
  // por lote, para que la diferencia con las compras tenga explicación.
  const movimientosBaja = (lotes, ingredienteId, { fecha, at }) => lotes
    .filter((l) => l.activo && l.ingredienteId === ingredienteId && l.cantidadKgDisponible > 0)
    .map((l) => ({
      id: `mov_baja_${at}_${l.id}`, tipo: 'baja_stock', ingredienteId, loteInventarioId: l.id,
      kgMovidos: round3(l.cantidadKgDisponible), nota: 'Stock eliminado desde Bodega', fecha, timestamp: at,
    }));

  // Bajas para mostrar, la más reciente primero: los lotes de Bodega retirados en
  // una misma acción se suman en una sola fila.
  const resumenBajas = (movimientos = []) => {
    const filas = new Map();
    movimientos.filter((m) => m && m.tipo === 'baja_stock' && !m.deleted).forEach((m) => {
      const clave = `${m.timestamp}_${m.ingredienteId}`;
      const f = filas.get(clave) || { id: clave, ingredienteId: m.ingredienteId, fecha: m.fecha, timestamp: m.timestamp || 0, kg: 0, lotes: 0 };
      filas.set(clave, { ...f, kg: round3(f.kg + (Number(m.kgMovidos) || 0)), lotes: f.lotes + 1 });
    });
    return [...filas.values()].sort((a, b) => b.timestamp - a.timestamp);
  };

  // Movimiento que deja el stock agregado a mano, con la forma de las entradas de
  // compra (purchases.js) y sin compra detrás.
  const movimientoEntradaManual = (lote, at) => ({
    id: `mov_${lote.id}`, loteId: lote.id, ingredienteId: lote.ingredienteId, tipo: 'entrada',
    cantidadKg: lote.cantidadKgTotal, fecha: lote.fechaIngreso, referencia: 'ajuste_manual', timestamp: at,
  });

  // Entradas de stock, la más reciente primero. Si el lote se reasignó a otro
  // insumo, se muestra el actual, igual que en la compra.
  const historialEntradas = (movimientos = [], lotes = []) => {
    const insumo = new Map(lotes.map((l) => [l.id, l.ingredienteId]));
    return movimientos
      .filter((m) => m && m.tipo === 'entrada' && !m.deleted)
      .map((m) => ({ ...m, ingredienteId: insumo.get(m.loteId) || m.ingredienteId }))
      .sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')) || (b.timestamp || 0) - (a.timestamp || 0));
  };

  // Conteos físicos, el más reciente primero.
  const historialConteos = (movimientos = []) => movimientos
    .filter((m) => m && m.tipo === 'conteo_fisico' && !m.deleted && METODOS_CONTEO[m.metodo])
    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

  // Último conteo físico de un insumo, o null si nunca se contó.
  const ultimoConteo = (ingredienteId, movimientos = []) => historialConteos(movimientos)
    .find((m) => m.ingredienteId === ingredienteId) || null;

  const api = {
    formatKg, parseCantidad, corregirExistencias, METODOS_CONTEO, movimientoConteo, movimientoCorreccion, historialCorrecciones, movimientoReasignacion, historialReasignaciones, movimientoPrecio, historialPrecios, resumenConsumos, movimientosBaja, resumenBajas, movimientoEntradaManual, historialEntradas, historialConteos, ultimoConteo,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof globalThis !== 'undefined') globalThis.SetasInventoryCount = api;
})();
