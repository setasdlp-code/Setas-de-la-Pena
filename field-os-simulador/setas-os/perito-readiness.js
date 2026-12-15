'use strict';
// Presentation assessment only. Does not change scoring, biological rules or
// authorize production. Inputs belong to one explicit Formulador revision.
(function () {
  const number = value => Number.isFinite(value) ? value :
    typeof value === 'string' && value.trim() && Number.isFinite(Number(value)) ? Number(value) : null;
  const assessReadiness = (input, model, history) => {
    const recipe = input.recipe || [];
    const ingredients = new Map((input.ingredients || []).map(g => [g.id, g]));
    const ids = new Set(recipe.map(r => r.id));
    const validRows = recipe.length > 0 && ids.size === recipe.length && recipe.every(r => ingredients.has(r.id) && number(r.p) !== null && number(r.p) > 0);
    const total = recipe.reduce((sum, r) => sum + (number(r.p) || 0), 0);
    // Same acceptance tolerance as SetasFormulatorAPI.validateRecipe.
    const balanceApi = globalThis.SetasMassBalance || (typeof require === 'function' ? require('./mass-balance.js') : null);
    const balanced = validRows && !!balanceApi?.isMassBalancedTotal(total);
    const checks = [];
    const add = (id, label, status, detail, action, actionLabel) => checks.push({id,label,status,detail,action,actionLabel});
    add('species','Especie',input.species?.confirmed === true ? 'ready' : 'unknown',input.species?.confirmed === true ? 'Especie seleccionada para esta receta.' : 'Confirmar la especie antes de evaluar la preparación del lote.','species','Elegir especie');
    let ingredientId = null;
    const compositionDetail = () => {
      if (!recipe.length) return 'Añade al menos un ingrediente.';
      if (ids.size !== recipe.length) return 'Combina las filas repetidas de cada ingrediente.';
      const unknown = recipe.find(row => !ingredients.has(row.id));
      if (unknown) return 'Revisa el ingrediente sin identificar en la fila ' + (recipe.indexOf(unknown) + 1) + '.';
      const invalid = recipe.find(row => !(number(row.p) > 0));
      if (invalid) ingredientId = invalid.id;
      if (invalid) return `Ingresa un porcentaje mayor que cero para ${ingredients.get(invalid.id).name || invalid.id}.`;
      return balanceApi?.describeBalance(total) || 'No se pudo verificar el balance de masa.';
    };
    add('composition','Composición',balanced ? 'ready' : 'blocked',compositionDetail(),'recipe','Revisar receta');
    if (ingredientId) checks[checks.length-1].ingredientId = ingredientId;
    const safety = model?.dimensions?.safety?.status;
    add('model','Evaluación del modelo',safety === 'hold' ? 'blocked' : safety === 'approved' ? 'ready' : 'unknown',safety === 'hold' ? 'El modelo detecta restricciones que requieren corrección.' : safety === 'approved' ? 'Sin bloqueo en esta evaluación. No equivale a aprobación de producción.' : 'Revisar las advertencias y recomendaciones de esta receta.','recommendations','Ver recomendaciones');
    const preparation=input.preparation;
    const hasPreparationContract=Object.prototype.hasOwnProperty.call(input,'preparation');
    add('preparation','Especificación de preparación',preparation?.schemaVersion===1?'ready':hasPreparationContract?'blocked':'unknown',preparation?`${preparation.revision} · base seca · báscula ${preparation.weighing.resolutionG} g. Pesos planificados; confirmar las mediciones.`:'Falta una especificación válida para estas cantidades.','batch','Revisar preparación');
    const wetKg = number(input.batch?.wetKg);
    const moisture = number(input.batch?.targetMoisturePct);
    const batchKnown = wetKg > 0 && moisture !== null && moisture >= 0 && moisture <= 92;
    add('batch','Tamaño y humedad objetivo',batchKnown ? 'ready' : 'unknown',batchKnown ? `${wetKg} kg húmedos · humedad objetivo ${moisture}%.` : 'Falta un tamaño de lote o una humedad objetivo válidos.','batch','Revisar lote');
    const stockMap = input.inventory?.stockKgById;
    const quantityKnown = (!hasPreparationContract||!!preparation) && balanced && batchKnown && input.inventory?.available === true && stockMap && recipe.every(r => {
      const m = number(input.ingredientMoistureById?.[r.id]);
      const stock = number(stockMap[r.id] ?? 0);
      return m !== null && m >= 0 && m <= 92 && stock !== null && stock >= 0;
    });
    let stock = null;
    if (quantityKnown) {
      const rows = recipe.map(r => {
        const requiredWetKg = preparation ? preparation.items.find(i=>i.ingredientId===r.id).inventoryKg : wetKg * (1 - moisture / 100) * Number(r.p) / 100 / (1 - Number(input.ingredientMoistureById[r.id]) / 100);
        const availableWetKg = Number(stockMap[r.id] ?? 0);
        return {id:r.id,name:ingredients.get(r.id).name || r.id,requiredWetKg,availableWetKg,missingWetKg:Math.max(0,requiredWetKg-availableWetKg)};
      });
      stock = {rows,limiting:rows.filter(r => r.missingWetKg > 0.000001)};
    }
    add('stock','Bodega',!stock ? 'unknown' : stock.limiting.length ? 'blocked' : 'ready',!stock ? 'No se puede verificar cobertura: revisar cantidades, tamaño del lote y humedad de ingredientes.' : stock.limiting.length ? `${stock.limiting.length} ingrediente(s) con faltantes para este lote.` : 'Las cantidades registradas cubren este lote; confirmar existencias físicas.','inventory','Revisar Bodega');
    if(preparation){
      const estimates=preparation.items.filter(i=>i.moisture.source!=='operator-measured').length;
      add('moisture-provenance','Humedad de ingredientes',estimates?'unknown':'ready',estimates?`${estimates} ingrediente(s) usan estimación de catálogo; no son mediciones del lote.`:'Valores de humedad ingresados por el operador para esta preparación.','batch','Revisar preparación');
      if(preparation.totals.waterExcessKg>0)add('water-excess','Exceso de agua','blocked',`Los ingredientes aportan ${preparation.totals.waterExcessKg.toFixed(3)} kg de agua por encima del objetivo calculado. No se puede retirar agua agregando menos.`,'batch','Revisar preparación');
    }
    // A recommended treatment is not evidence of available equipment or a
    // validated cycle. Current recipe state has no recorded process signoff.
    add('process','Proceso disponible','unknown','El tratamiento recomendado no confirma equipo disponible ni un ciclo validado para esta carga.','process','Revisar tratamiento');
    add('evidence','Evidencia de producción',history?.matched && history.n > 0 ? 'ready' : 'unknown',history?.matched && history.n > 0 ? `${history.n} registro(s) seleccionado(s) por similitud de receta; revisar también el proceso y las condiciones.` : history?.n > 0 ? 'Hay historial, pero sin recetas suficientemente similares; la estimación es una extrapolación.' : 'Sin historial comparable con EB real. La estimación sigue siendo teórica.','history','Revisar Recetario');
    add('approval','Aprobación humana','unknown','No hay una aprobación humana vinculada a esta versión de la receta. Un índice favorable no autoriza producción.','history','Revisar Recetario');
    return {inputRevision:input.inputRevision,preparationRevision:preparation?.revision??null,status:checks.some(c=>c.status==='blocked')?'blocked':checks.some(c=>c.status==='unknown')?'verify':'ready',checks,stock};
  };
  const api = {assessReadiness};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  globalThis.SetasPeritoReadiness = api;
})();
