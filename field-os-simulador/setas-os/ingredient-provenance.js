'use strict';

// Datos de referencia del catálogo, independientes de los precios de inventario.
(function () {
// Formas (JSDoc, no TypeScript — el resto del repo es JS plano):
//
// @typedef {'cost'|'cn'|'n'|'c'} SensitiveField
// @typedef {'high'|'medium'|'low'|'unknown'} Confidence
// @typedef {'invoice'|'supplier_quote'|'supplier_datasheet'|'measurement'|
//           'literature'|'official_dataset'|'internal_record'|'legacy'|'other'} SourceType
// @typedef {'measured'|'reported'|'literature'|'derived'|'estimated'|'legacy'} Method
//
// @typedef {Object} EvidenceSource
// @property {SourceType} type
// @property {string} label
// @property {string} [organization]
// @property {string} [location]
// @property {string} [observedAt]  ISO YYYY-MM-DD — fecha de la evidencia (factura, cotización, medición, publicación)
// @property {string} [url]
// @property {string} [reference]   factura, DOI, boletín, código interno...
// @property {string} [notes]
//
// @typedef {Object} FieldClaim
// @property {SensitiveField[]} fields
// @property {string[]} sourceIds
// @property {Confidence} confidence
// @property {Method} method
// @property {string} [verifiedAt]  ISO YYYY-MM-DD — última vez que se confirmó que el valor sigue siendo aceptable
// @property {string} [verifiedBy]
//
// @typedef {Object} IngredientProvenance
// @property {1} version
// @property {Record<string, EvidenceSource>} sources
// @property {FieldClaim[]} claims

const SENSITIVE_FIELDS = ['cost', 'cn', 'n', 'c'];

const REVIEW_MONTHS = 6;
const dayMs = 86400000;

function day(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === value ? date : null;
}

function reviewField(ingredient, field, months, now) {
  const unknown = reason => ({status:'unknown', reason});
  if (!Number.isFinite(ingredient?.[field])) return unknown('missing-value');
  const p = ingredient.provenance;
  if (!p) return unknown('no-claim');
  if (p.version !== 1 || !Array.isArray(p.claims)) return unknown('invalid-record');
  const claims = p.claims.filter(c => Array.isArray(c?.fields) && c.fields.includes(field));
  if (!claims.length) return unknown('no-claim');
  if (claims.length !== 1) return unknown('conflict');
  const { verifiedAt, sourceIds, method } = claims[0];
  if (!Array.isArray(sourceIds) || !sourceIds.length) return unknown('missing-source');
  const labels = [];
  const verified = day(verifiedAt);
  for (const id of sourceIds) {
    const source = p.sources?.[id];
    if (!source || typeof source.label !== 'string' || !source.label.trim()) return unknown('missing-source');
    const observed = day(source.observedAt);
    if (source.observedAt != null && (!observed || observed > now || (verified && observed > verified))) return unknown('invalid-date');
    labels.push([source.label, source.reference, source.url].filter(x=>typeof x==='string' && x.trim()).join(' · '));
  }
  const evidence = { labels, method:typeof method==='string' ? method : null };
  if (!verifiedAt) return { ...evidence, ...unknown('undated') };
  if (!verified || verified > now || !Number.isFinite(now.getTime()) || !Number.isInteger(months) || months < 0)
    return { ...evidence, ...unknown('invalid-date') };
  // El día de vencimiento se incluye. El 31 se ajusta al último día del mes.
  const end = new Date(Date.UTC(verified.getUTCFullYear(), verified.getUTCMonth()+months+1, 0));
  end.setUTCDate(Math.min(verified.getUTCDate(),end.getUTCDate()));
  return { ...evidence, verifiedAt, status:now.getTime() >= end.getTime()+dayMs ? 'stale' : 'fresh' };
}

function fieldVerificationStatus(ingredient, field, maxAgeMonths, now = new Date()) {
  return reviewField(ingredient, field, maxAgeMonths, now).status;
}

function reviewItem(g, id, now) {
  const fields = Object.fromEntries(SENSITIVE_FIELDS.map(key => [key, {
    value: Number.isFinite(g?.[key]) ? g[key] : null,
    ...reviewField(g, key, REVIEW_MONTHS, now)
  }]));
  return {id, name:g?.name || id, fields};
}

function captureCatalog(recipe, catalog, at) {
  const now = new Date(at);
  const byId = new Map(catalog.map(g=>[g.id,g]));
  const ids = [...new Set(recipe.filter(r=>r?.id && Number(r.p)>0).map(r=>r.id))];
  const items = ids.map(id => reviewItem(byId.get(id), id, now));
  return {version:1,asOf:now.toISOString().slice(0,10),months:REVIEW_MONTHS,items};
}

/**
 * @param {*} ingredient
 * @param {number} maxAgeMonths
 * @param {Date} [now]
 */
function auditIngredient(ingredient, maxAgeMonths, now = new Date()) {
  const status = Object.fromEntries(
    SENSITIVE_FIELDS.map(field => [field, fieldVerificationStatus(ingredient, field, maxAgeMonths, now)])
  );
  return {
    status,
    staleFields: SENSITIVE_FIELDS.filter(f => status[f] === 'stale'),
    unknownFields: SENSITIVE_FIELDS.filter(f => status[f] === 'unknown'),
    needsVerification: SENSITIVE_FIELDS.some(f => status[f] !== 'fresh'),
  };
}

/**
 * @param {Array} ingredients
 * @param {number} maxAgeMonths
 * @param {Date} [now]
 */
function auditCatalog(ingredients, maxAgeMonths, now = new Date()) {
  return ingredients.map(g => ({ id: g.id, ...auditIngredient(g, maxAgeMonths, now) }));
}

// Diagnóstico de solo lectura. La vigencia del catálogo no cambia el scoring.
// V1 usa unidades implícitas. Si la importación declara unidades, deben coincidir.
const units = { cost:'COP/kg', cn:'C:N', n:'%', c:'%' };
const problems = {
  'missing-source':'Referencia ausente o sin identificación',
  'missing-value':'Valor ausente o no numérico',
  'invalid-date':'Fecha inválida, futura o anterior a la evidencia',
  'invalid-record':'Ficha o afirmación incompleta',
  conflict:'Afirmaciones superpuestas o valor contradictorio',
  'ambiguous-unit':'Unidad ambigua o distinta de la esperada',
  'unsupported-measurement':'Medición atribuida a una estimación o sin fuente de medición',
  'duplicate-id':'Identificador repetido',
  'orphan-source':'Fuente sin vínculo a una afirmación'
};
const list = value => Array.isArray(value) ? value : [];
const named = value => typeof value === 'string' && !!value.trim();

function auditQuality(ingredients, now = new Date()) {
  const counts = { fresh:0, stale:0, undated:0, unreferenced:0, invalid:0 };
  const issues = [], reviews = [], seen = new Set();
  const ids = new Set(ingredients.map(g => g?.id));
  const items = ingredients.map((g,index) => {
    const id = named(g?.id) ? g.id : '#' + (index+1);
    const warn = (field, code, detail) => issues.push({
      id, field, code, message:problems[code] + (detail ? ' · ' + detail : '')
    });
    if (!named(g?.id)) warn('id','invalid-record');
    if (seen.has(id)) warn('id','duplicate-id');
    seen.add(id);
    if (g?.analysisProxyId && !ids.has(g.analysisProxyId)) warn('analysisProxyId','missing-source',g.analysisProxyId);

    const p = g?.provenance;
    const claims = list(p?.claims);
    const sources = new Map(Object.entries(p?.sources || {}));
    const used = new Set();
    for (const claim of claims) {
      const fields = list(claim?.fields), refs = list(claim?.sourceIds);
      const name = fields.join(', ') || 'claims';
      if (!fields.length || fields.some(f => !named(f) || !Object.hasOwn(g,f))) warn(name,'invalid-record');
      if (new Set(fields).size !== fields.length || new Set(refs).size !== refs.length) warn(name,'duplicate-id');
      for (const ref of refs) used.add(ref);
    }
    for (const [ref,source] of sources) {
      if (!used.has(ref)) warn('sources','orphan-source',ref);
      if (!named(ref) || !named(source?.label)) warn('sources','missing-source',ref);
      if (!used.has(ref) && source?.observedAt != null && (!day(source.observedAt) || day(source.observedAt) > now))
        warn('sources','invalid-date',ref);
    }

    const item = reviewItem(g,id,now);
    for (const field of SENSITIVE_FIELDS) {
      const entry = item.fields[field];
      const reason = entry.reason;
      const bucket = reason === 'no-claim' ? 'unreferenced' : reason === 'undated' ? 'undated'
        : reason ? 'invalid' : entry.status;
      counts[bucket]++;
      if (bucket === 'invalid') warn(field,reason);
      const matches = claims.filter(c => list(c?.fields).includes(field));
      const declared = [g?.units?.[field], ...matches.map(c =>
        Object.hasOwn(c.units || {},field) ? c.units[field] : c.unit)];
      if (declared.some(u => u !== undefined && u !== units[field])) warn(field,'ambiguous-unit',units[field]);
      for (const claim of matches) {
        const refs = list(claim.sourceIds);
        if (reason !== 'missing-source' && (!refs.length || refs.some(ref => !named(ref) || !sources.has(ref))))
          warn(field,'missing-source');
        if (reason !== 'conflict' && Object.hasOwn(claim.values || {},field) && claim.values[field] !== entry.value)
          warn(field,'conflict');
        const proxy = field !== 'cost' && (g.analysisProxyId || g.compositionEstimate || g.compositionStatus === 'estimated');
        if (claim.method === 'measured' && (proxy || !refs.some(ref => sources.get(ref)?.type === 'measurement')))
          warn(field,'unsupported-measurement');
        if (entry.verifiedAt) reviews.push({id,field,verifiedAt:entry.verifiedAt,
          verifiedBy:named(claim.verifiedBy) ? claim.verifiedBy : null,labels:entry.labels,method:entry.method});
      }
    }
    return item;
  });
  reviews.sort((a,b) => b.verifiedAt.localeCompare(a.verifiedAt));
  return {counts,items,issues,reviews};
}

const api = { SENSITIVE_FIELDS, fieldVerificationStatus, auditIngredient, auditCatalog, captureCatalog, auditQuality };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else globalThis.SetasIngredientProvenance = api;
})();
