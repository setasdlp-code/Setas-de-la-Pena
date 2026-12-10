'use strict';
// Casos fijos del reporte de paridad de flujos (flow-parity-report.js).
//
// Los casos son datos de entrada: recetas base por especie, modos de inventario y
// modos de historial. No cambian con la revisión que se mide; así dos revisiones
// reciben exactamente la misma entrada y cualquier diferencia viene del modelo.
//
// Las recetas de eryngii recorren la suplementación efectiva 20, 25, 25,1, 26, 40
// y 55 %: son los dos lados del umbral de 25 % de supplementation_max, que decide
// a la vez el tope de suplemento y la exigencia de autoclave (Paso 2 del plan).

const eryngii = (salvado) => ([
  { id: 'paja_trigo', p: Math.round((98 - salvado) * 100) / 100 },
  { id: 'salvado_trigo', p: salvado },
  { id: 'carbonato_calcio', p: 1 },
  { id: 'yeso', p: 1 },
]);

// `core: true` → se corre con historial vacío Y simulado, en ambos inventarios.
const CASES = [
  { id: 'gris-80-20', sKey: 'p_ostreatus_gris', core: true, recipe: [{ id: 'paja_trigo', p: 80 }, { id: 'salvado_trigo', p: 20 }] },
  { id: 'gris-salvado-50', sKey: 'p_ostreatus_gris', recipe: [{ id: 'paja_trigo', p: 50 }, { id: 'salvado_trigo', p: 50 }] },
  // Insumo marcado "PROHIBIDO" (aserrín de pino fresco): comportamiento ante incompatibles.
  { id: 'gris-pino', sKey: 'p_ostreatus_gris', recipe: [{ id: 'paja_trigo', p: 50 }, { id: 'aserrin_pino', p: 30 }, { id: 'salvado_trigo', p: 20 }] },
  { id: 'eryngii-s20', sKey: 'p_eryngii', recipe: eryngii(20) },
  { id: 'eryngii-s25', sKey: 'p_eryngii', core: true, recipe: eryngii(25) },
  { id: 'eryngii-s25.1', sKey: 'p_eryngii', recipe: eryngii(25.1) },
  { id: 'eryngii-s26', sKey: 'p_eryngii', core: true, recipe: eryngii(26) },
  { id: 'eryngii-s40', sKey: 'p_eryngii', recipe: eryngii(40) },
  { id: 'eryngii-s55', sKey: 'p_eryngii', recipe: eryngii(55) },
  { id: 'shiitake-80-20', sKey: 'shiitake', core: true, recipe: [{ id: 'aserrin_roble', p: 80 }, { id: 'salvado_trigo', p: 20 }] },
  { id: 'melena-80-20', sKey: 'lions_mane', recipe: [{ id: 'aserrin_roble', p: 80 }, { id: 'salvado_trigo', p: 20 }] },
  { id: 'rosa-80-20', sKey: 'p_djamor_rosa', recipe: [{ id: 'paja_trigo', p: 80 }, { id: 'salvado_trigo', p: 20 }] },
];

// Bodega: lotes activos de los insumos de la receta más los de uso común. Sin
// precios propios: el costo cae al del catálogo, igual que un lote sin costo.
const BODEGA_IDS = ['paja_trigo', 'salvado_trigo', 'aserrin_roble', 'aserrin_eucalipto', 'afrecho_cerveceria',
  'borra_cafe', 'carbonato_calcio', 'yeso', 'cascarilla_arroz', 'aserrin_pino'];
const bodegaLots = (recipe) => {
  const ids = [...new Set([...recipe.map((r) => r.id), ...BODEGA_IDS])];
  return ids.map((id, i) => ({ id: `lote-${i}`, ingredienteId: id, cantidadKgDisponible: 40, activo: true }));
};

const INVENTORIES = ['catalogo', 'bodega'];
const HISTORIES = ['vacio', 'simulado'];

// Historial simulado: 24 pruebas guardadas de la misma especie con recetas
// vecinas a la del caso (desplaza hasta ±2 pp entre los dos primeros insumos),
// EB real 60–84 y resultado confirmado. n ≥ 20 y fechas de hoy: ejercita las
// rutas de calibración (weightedCalibration) y de confianza de ranking.
const simulatedTrials = (c, today) => Array.from({ length: 24 }, (_, i) => {
  const shift = (i % 5) - 2;
  const recipe = c.recipe.map((r, k) => ({ id: r.id, p: Math.round((r.p + (k === 0 ? shift : k === 1 ? -shift : 0)) * 100) / 100 }));
  return {
    id: `sim-${c.id}-${i}`, source: 'trial', sKey: c.sKey, recipe,
    ebReal: 60 + ((i * 7) % 25), outcome: { status: 'completed-success', verified: true }, fecha: today,
  };
});

// Claves de localStorage que la interfaz tendría para (caso, inventario, historial).
const seedFor = (c, inventory, history, today) => {
  const seed = {};
  if (inventory === 'catalogo') seed.setas_workmode = 'catalogo';
  else seed.sdp_lotes = bodegaLots(c.recipe);
  if (history === 'simulado') seed.setas_v6 = simulatedTrials(c, today);
  return seed;
};

// Entradas de runHybridRecipeSearch que dependen del inventario.
const stockInputsFor = (c, inventory) => {
  if (inventory === 'catalogo') return { useStock: false, invLotes: [], stockMap: {} };
  const lots = bodegaLots(c.recipe);
  return { useStock: true, invLotes: lots, stockMap: Object.fromEntries(lots.map((l) => [l.ingredienteId, l.cantidadKgDisponible])) };
};

// Lista de corridas: núcleo con ambos historiales; resto solo con historial vacío.
const planRuns = ({ quick = false, only = null } = {}) => {
  const runs = [];
  CASES.filter((c) => !only || only.includes(c.id)).forEach((c) => {
    const inventories = quick ? ['catalogo'] : INVENTORIES;
    const histories = c.core ? HISTORIES : ['vacio'];
    if (quick && !c.core) return;
    ['A', 'B'].forEach((flow) => inventories.forEach((inventory) => histories.forEach((history) => {
      runs.push({ key: `${c.id}|${flow}|${inventory}|${history}`, caseId: c.id, flow, inventory, history });
    })));
  });
  return runs;
};

module.exports = { CASES, INVENTORIES, HISTORIES, seedFor, stockInputsFor, planRuns, simulatedTrials, bodegaLots };
