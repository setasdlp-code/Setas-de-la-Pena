'use strict';

// node perito-source-audit.cjs [--online]
// Transcripción manual de las fuentes primarias. La red solo comprueba la identidad
// de las páginas, nunca autentica cifras ni convierte literatura en datos locales.
const sources = [
  {
    trialId: '10.1371/journal.pone.0309787',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11575786/',
    study: 'El Sebaaly 2024',
    citation: 'El Sebaaly et al. 2024, PLoS One, PMC11575786',
    locator: 'Tabla 3, columna BE (%), ecuación 10',
    flushes: 2,
    caveat: 'El tipo de dispersión de ± no está identificado en la tabla.',
    observations: [
      ['sebaaly2024-roble-80-20', 'T1', 59.7],
      ['sebaaly2024-eucalipto-80-20', 'T2', 65.0],
      ['sebaaly2024-eucalipto-roble-40-40-20', 'T4', 74.1],
    ],
  },
  {
    trialId: '10.3390/fermentation11050245',
    url: 'https://www.mdpi.com/2311-5637/11/5/245',
    study: 'Zhou 2025',
    citation: 'Zhou et al. 2025, Fermentation 11(5):245',
    locator: '§3.2, primer párrafo, figura 2, ecuación 1',
    flushes: 5,
    caveat: 'La ecuación indica masa seca sin precisar el momento de la pesada.',
    observations: [['zhou2025-roble-78-20-yeso-cal', 'OS', 92.42]],
  },
];

function auditSources(data) {
  const errors = [];
  const gaps = [];
  const matched = [];
  const seen = new Set();
  const expected = new Map();
  for (const { observations, ...source } of sources) {
    for (const [id, armId, ebReported] of observations) {
      expected.set(id, { ...source, armId, ebReported });
    }
  }
  if (data?.schema !== 'setas.literature-eb-benchmark.v1') errors.push('schema');
  if (!Array.isArray(data?.entries)) errors.push('entries');
  for (const row of Array.isArray(data?.entries) ? data.entries : []) {
    const id = row?.id;
    if (typeof id !== 'string' || !id.trim() || seen.has(id)) {
      errors.push('ID vacío o duplicado: ' + id);
      continue;
    }
    seen.add(id);
    const ref = expected.get(id);
    if (!ref) {
      const excluded = row.useInMetrics === false && row.verification !== 'primary';
      (excluded ? gaps : errors).push(id + ': sin cotejo primario registrado');
      continue;
    }
    const fields = ['study', 'trialId', 'armId', 'flushes', 'ebReported']
      .filter(key => row[key] !== ref[key]);
    if (row.source?.split?.(';')[0] !== ref.citation) fields.push('source');
    if (!/^peso fresco \/ sustrato seco(?:[ ,]|$)/.test(row.ebBasis)) fields.push('ebBasis');
    if (row.verification !== 'primary') fields.push('verification');
    if (row.sKey !== 'shiitake') fields.push('sKey');
    if (typeof row.useInMetrics !== 'boolean') fields.push('useInMetrics');
    if (fields.length) errors.push(id + ': ' + fields.join(', '));
    else matched.push({ id, ...ref, useInMetrics: row.useInMetrics });
  }
  for (const id of expected.keys()) if (!seen.has(id)) errors.push(id + ': ausente');
  return { errors, gaps, matched, studies: new Set(matched.map(r => r.trialId)).size };
}

// Solo direcciones fijas del registro, nunca URLs proporcionadas por el catálogo.
async function checkLinks(request = fetch) {
  return Promise.all(sources.map(async ({ trialId, url }) => {
    try {
      const response = await request(url, { signal: AbortSignal.timeout(12000) });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const tags = (await response.text()).match(/<meta\b[^>]*>/gi) || [];
      const tag = tags.find(t => /\sname=["']citation_doi["']/i.test(t));
      const doi = tag?.match(/\scontent=["']([^"']+)["']/i)?.[1];
      if (!doi) throw new Error('Falta citation_doi');
      if (doi !== trialId) throw new Error('DOI distinto: ' + doi);
      return { url, doi, ok: true };
    } catch (error) {
      return { url, ok: false, reason: error.message };
    }
  }));
}

module.exports = { auditSources, checkLinks };
if (require.main === module) {
  const report = auditSources(require('./literature-eb-benchmark.json'));
  const online = process.argv.includes('--online');
  (online ? checkLinks() : Promise.resolve(null)).then(links => {
    console.log(JSON.stringify({ ...report, links }, null, 2));
    if (report.errors.length || links?.some(link => !link.ok)) process.exitCode = 1;
  });
}
