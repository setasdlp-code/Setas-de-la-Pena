'use strict';
// SETAS OS — transiciones del borrador del Formulador.
//
// Deshacer tiene que devolver el borrador completo: filas, contadores de sesión
// (usageCounts y appliedIcons entran a generateOptimizer y cambian qué sugiere)
// y el resumen de Auto-mejorar. La frontera se decide por contenido: cada
// entrada recuerda qué receta produjo (afterKey) y solo se ofrece deshacer si
// esa es la receta en pantalla. Así una edición a mano sin registrar nunca se
// pierde. Módulo puro: no muta entradas ni guarda estado.
(function () {
  const EPSILON = 0.000001;

  const copy = (value) => {
    if (Array.isArray(value)) return value.map(copy);
    if (!value || typeof value !== 'object') return value;
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, copy(v)]));
  };
  const deepFreeze = (value) => {
    if (value && typeof value === 'object') {
      Object.values(value).forEach(deepFreeze);
      Object.freeze(value);
    }
    return value;
  };

  const recipeKey = (recipe) => JSON.stringify((recipe || []).map((r) => [r.id, Number(r.p) || 0]));

  const diffRecipeRows = (before, after) => {
    // Filas repetidas (un JSON importado puede traerlas) suman: no se colapsan.
    const toMap = (recipe) => (recipe || []).reduce(
      (map, r) => map.set(r.id, (map.get(r.id) || 0) + (Number(r.p) || 0)),
      new Map(),
    );
    const a = toMap(before);
    const b = toMap(after);
    return [...new Set([...a.keys(), ...b.keys()])].flatMap((id) => {
      const row = { id, before: a.has(id) ? a.get(id) : null, after: b.has(id) ? b.get(id) : null };
      if (row.before === null) return [{ ...row, kind: 'added' }];
      if (row.after === null) return [{ ...row, kind: 'removed' }];
      return Math.abs(row.after - row.before) > EPSILON ? [{ ...row, kind: 'changed' }] : [];
    });
  };

  const count = (counters, keys) => keys.reduce(
    (next, key) => ({ ...next, [key]: (next[key] || 0) + 1 }),
    { ...counters },
  );

  const canUndo = (history, recipe) => history.length > 0
    && history[history.length - 1].afterKey === recipeKey(recipe);

  const commitEdit = ({ history, state, next, icons = [], ingredientIds = [], summary = null }) => {
    const afterKey = recipeKey(next);
    if (afterKey === recipeKey(state.recipe)) return { changed: false, history, state };
    // Una edición sin registrar en medio corta la cadena: lo anterior ya no es alcanzable.
    const kept = canUndo(history, state.recipe) ? history : [];
    return {
      changed: true,
      history: [...kept, deepFreeze({ state: copy(state), afterKey })],
      state: {
        recipe: copy(next),
        usageCounts: count(state.usageCounts, ingredientIds),
        appliedIcons: count(state.appliedIcons, icons),
        summary,
      },
    };
  };

  const undoEdit = ({ history, recipe }) => (canUndo(history, recipe)
    ? { history: history.slice(0, -1), state: copy(history[history.length - 1].state) }
    : null);

  // Huella por valores de todo lo que entra a una propuesta o a su presentación.
  // El orden de las claves, de un Set o de un Map no importa; el de un arreglo
  // sí (las filas de la receta). Clave ausente, 0, null y NaN se distinguen.
  const canonical = (value) => {
    if (value === undefined) return 'u';
    if (typeof value === 'number') return Number.isFinite(value) ? String(value) : `n:${value}`;
    if (value instanceof Set) return `S[${[...value].map(canonical).sort().join()}]`;
    if (value instanceof Map) return canonical(Object.fromEntries(value));
    if (Array.isArray(value)) return `[${value.map(canonical).join()}]`;
    if (value && typeof value === 'object') {
      return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join()}}`;
    }
    return JSON.stringify(value);
  };
  const contextKey = (input) => canonical(input);

  const api = { contextKey, recipeKey, diffRecipeRows, commitEdit, canUndo, undoEdit };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof globalThis !== 'undefined') globalThis.SetasPeritoDraft = api;
})();
