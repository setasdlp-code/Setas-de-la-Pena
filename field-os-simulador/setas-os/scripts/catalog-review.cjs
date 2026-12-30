'use strict';
// Informe local de metadatos. No consulta fuentes externas ni actualiza el catálogo.
const { INGS } = require('../substrate-catalog.js');
const { captureCatalog, SENSITIVE_FIELDS } = require('../ingredient-provenance.js');
const date = process.argv[2] || new Date().toISOString().slice(0,10);
const ids = process.argv.slice(3);
if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
    new Date(date).toISOString().slice(0,10)!==date) throw Error('Usa una fecha válida AAAA-MM-DD');
const recipe = (ids.length ? ids : INGS.map(g=>g.id)).map(id=>({id,p:1}));
const review = captureCatalog(recipe,INGS,date);
const labels = {fresh:'Vigente',stale:'Vencida','no-claim':'Sin referencia',undated:'Sin fecha',
  'missing-value':'Sin valor','missing-source':'Fuente incompleta',conflict:'Conflicto',
  'invalid-record':'Ficha incompleta','invalid-date':'Fecha inconsistente'};
const state = f => labels[f.reason || f.status];
const counts = {};
for (const item of review.items) {
  for (const [key,f] of Object.entries(item.fields)) {
    const group = counts[state(f)] ||= {cost:0,cn:0,n:0,c:0};
    group[key]++;
  }
}
const row = values => '| '+values.join(' | ')+' |';
const out = [
  '# Revisión de fuentes del catálogo', '',
  review.asOf+' · '+review.items.length+' insumos · vigencia documental de '+review.months+' meses.', '',
  'Se revisan los campos estructurados del catálogo. Las notas libres, los precios de Bodega y las mediciones del lote se revisan por separado. Una fecha vigente no acredita una medición local.', '',
  '| Estado | Costo | C:N | N | C | Total |','|---|---:|---:|---:|---:|---:|',
  ...Object.entries(counts).map(([label,group])=>row([label,...Object.values(group),Object.values(group).reduce((a,b)=>a+b,0)])),
  '', '## Detalle por insumo', '',
  '| Insumo | Costo | C:N | N | C |','|---|---|---|---|---|',
  ...review.items.map(item=>row([item.name.replaceAll('|','\\|'),...SENSITIVE_FIELDS.map(k=>state(item.fields[k]))])),
];
console.log(out.join('\n'));
