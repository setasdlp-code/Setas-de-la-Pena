'use strict';
// Cortes completos de la misma colección antes y después de importar.
// {catalog:[...], lotes:[...]} · no escribe, no restaura ni acepta cambios.
const {readFileSync} = require('node:fs');
const {isDeepStrictEqual: same} = require('node:util');
const {auditQuality, SENSITIVE_FIELDS} = require('../ingredient-provenance.js');

function collections(doc) {
  const root = doc?.data ?? doc;
  if (!root) return null;
  const lotes = root.lotes ?? root.bitLotes ?? root.collections?.sdp_bit_lotes;
  return {...root, ...(lotes != null ? {lotes} : {})};
}

function auditImport(before, after, asOf) {
  before = collections(before);
  after = collections(after);
  const now = new Date(asOf);
  if (!Number.isFinite(now.getTime()) || now.toISOString().slice(0,10) !== asOf)
    throw Error('Usa una fecha válida AAAA-MM-DD');
  const issues = [];
  const report = (id,field,code) => issues.push({id,field,code});
  const absent = x => x == null || (typeof x === 'string' && !x.trim());
  function compare(collection, check) {
    if (!(collection in before || collection in after)) return;
    function index(doc,side) {
      if (!Array.isArray(doc[collection])) throw Error('Falta la lista ' + collection + ' en ' + side);
      const rows = new Map();
      for (const row of doc[collection]) {
        if (!(collection === 'lotes' && Number.isSafeInteger(row?.id)) && (typeof row?.id !== 'string' || !row.id.trim())) throw Error('ID ausente en ' + side + ' · ' + collection);
        if (rows.has(String(row.id))) report(row.id,collection + '.' + side,'duplicate-id');
        rows.set(String(row.id),row);
      }
      return rows;
    }
    const previous = index(before,'antes'), imported = index(after,'después');
    for (const [id,old] of previous) {
      if (!imported.has(id)) report(id,collection,'missing-record');
      else check(id,old,imported.get(id));
    }
  }
  if (!before || !after || (!before.catalog && !before.lotes))
    throw Error('Se requieren cortes de catalog o lotes');
  compare('catalog',(id,a,b) => {
    for (const key of ['provenance','analysisProxyId','compositionStatus','compositionEstimate','units']) {
      if (a[key] != null && !same(a[key],b[key])) report(id,key,'provenance-changed');
    }
    for (const field of SENSITIVE_FIELDS) {
      if (absent(a[field]) && b[field] === 0) report(id,field,'missing-to-zero');
      else if (!same(a[field],b[field])) report(id,field,'value-changed');
    }
  });
  compare('lotes',(id,a,b) => {
    // No comparar el estado operativo mutable de un lote con su identidad original.
    for (const key of ['id','createdAt','forecastSnapshot','recipeRef','forecastRecordedAt','firstOutcomeAt','outcomeAvailableAt']) {
      if ((a[key] != null || ['id','createdAt','forecastSnapshot','recipeRef'].includes(key)) && !same(a[key],b[key])) report(id,key,'history-changed');
    }
    if (a.dryWeightProvenance != null && a.dryWeightProvenance !== b.dryWeightProvenance)
      report(id,'dryWeightProvenance','provenance-changed');
    if (absent(a.peseSeco) && b.peseSeco === 0) report(id,'peseSeco','missing-to-zero');
  });
  const quality = after.catalog ? auditQuality(after.catalog,now) : null;
  // Mostrar también alertas heredadas, sin confundirlas con cambios entre cortes.
  return {asOf,issues,catalogAlerts:quality?.issues || [],counts:quality?.counts || null};
}

module.exports = {auditImport};
if (require.main === module) {
  const read = path => JSON.parse(readFileSync(path,'utf8'));
  const [before,after,asOf] = process.argv.slice(2);
  const report = auditImport(read(before),read(after),asOf);
  console.log(JSON.stringify(report,null,2));
  if (report.issues.length || report.catalogAlerts.some(a => a.code !== 'orphan-source')) process.exitCode = 1;
}
