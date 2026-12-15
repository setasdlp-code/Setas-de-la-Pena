'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { auditSources, checkLinks } = require('./perito-source-audit.cjs');
const catalog = require('./literature-eb-benchmark.json');

test('cuatro observaciones cotejadas en dos estudios y una carencia explícita', () => {
  const report = auditSources(catalog);
  assert.deepEqual(report.errors, []);
  assert.equal(report.studies, 2);
  assert.equal(report.matched.length, 4);
  assert.equal(report.gaps.length, 1);
  assert.match(report.gaps[0], /xu2020/);
});

test('detecta alteraciones sin depender del orden de las filas', () => {
  const data = structuredClone(catalog);
  data.entries.reverse();
  assert.deepEqual(auditSources(data).errors, []);
  const row = data.entries.find(r => r.armId === 'T1');
  for (const field of ['study', 'trialId', 'armId', 'flushes', 'ebReported', 'source', 'ebBasis', 'verification']) {
    const saved = row[field];
    row[field] = null;
    assert.match(auditSources(data).errors[0], new RegExp(field));
    row[field] = saved;
  }
});

test('rechaza duplicados, pérdida de filas y activación sin cotejo', () => {
  const data = structuredClone(catalog);
  const active = data.entries.filter(r => r.useInMetrics);
  data.entries.splice(data.entries.indexOf(active[0]), 1, active[1]);
  data.entries.find(r => !r.useInMetrics).useInMetrics = true;
  const errors = auditSources(data).errors.join(' ');
  for (const pattern of [/duplicado/, /ausente/, /sin cotejo/]) assert.match(errors, pattern);
  assert.ok(auditSources(null).errors.length);
});

test('verifica el DOI de la página, sin aceptar citas incidentales', async () => {
  const links = await checkLinks(async url => {
    const doi = url.includes('pmc.') ? '10.1371/journal.pone.0309787' : '10.3390/fermentation11050245';
    return new Response('<meta content="' + doi + '" name="citation_doi">');
  });
  assert.equal(links.length, 2);
  assert.ok(links.every(link => link.ok));
  const failures = await checkLinks(async url => new Response(url.includes('pmc.')
    ? '<meta name="citation_reference" content="10.1371/journal.pone.0309787">'
    : '<meta name="citation_doi" content="10.1371/journal.pone.0309787">'));
  assert.ok(failures.every(link => !link.ok));
  const unavailable = await checkLinks(async () => new Response('', { status: 503 }));
  assert.ok(unavailable.every(link => link.reason === 'HTTP 503'));
});
