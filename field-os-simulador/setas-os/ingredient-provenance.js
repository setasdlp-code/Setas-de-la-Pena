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

function captureCatalog(recipe, catalog, at) {
  const now = new Date(at);
  const byId = new Map(catalog.map(g=>[g.id,g]));
  const ids = [...new Set(recipe.filter(r=>r?.id && Number(r.p)>0).map(r=>r.id))];
  const items = ids.map(id => {
    const g = byId.get(id);
    const fields = Object.fromEntries(SENSITIVE_FIELDS.map(key=>[key,{
      value:Number.isFinite(g?.[key]) ? g[key] : null,
      ...reviewField(g,key,REVIEW_MONTHS,now)
    }]));
    return {id,name:g?.name || id,fields};
  });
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

const api = { SENSITIVE_FIELDS, fieldVerificationStatus, auditIngredient, auditCatalog, captureCatalog };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else globalThis.SetasIngredientProvenance = api;
})();
