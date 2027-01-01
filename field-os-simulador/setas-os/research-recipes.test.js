'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const library = require('./research-recipes.js');

const source = fs.readFileSync(path.join(__dirname, 'research-recipes.js'), 'utf8');
const authGate = fs.readFileSync(path.join(__dirname, 'firebase', 'auth-gate.js'), 'utf8');

class FakeNode {
  constructor(tag, text = '') {
    this.tagName = tag;
    this.textContent = text;
    this.children = [];
    this.dataset = {};
    this.style = {};
    this.attributes = {};
  }
  append(...nodes) { this.children.push(...nodes); }
  setAttribute(key, value) { this.attributes[key] = value; }
}

function fakeDocument() {
  const documentElement = new FakeNode('html');
  const panel = new FakeNode('section');
  panel.id = 'recetario-panel';
  documentElement.append(panel);
  const find = (node, id) => {
    if (node.id === id) return node;
    for (const child of node.children) {
      const match = find(child, id);
      if (match) return match;
    }
    return null;
  };
  return {
    documentElement,
    createElement: tag => new FakeNode(tag),
    createTextNode: value => new FakeNode('#text', value),
    getElementById: id => find(documentElement, id),
    panel,
  };
}

function walk(node) {
  return [node, ...node.children.flatMap(walk)];
}

test('guarda las formulaciones de investigación con porcentajes completos', () => {
  assert.equal(library.recipes.length, 13);
  assert.equal(new Set(library.recipes.map(recipe => recipe.id)).size, 13);
  for (const recipe of library.recipes) {
    assert.ok(Math.abs(recipe.ingredients.reduce((sum, ingredient) => sum + ingredient.pct, 0) - 100) < 1e-9);
    // Clase de evidencia explícita: estudio primario revisado por pares o avance
    // técnico institucional (p. ej. Cenicafé). Ambas se etiquetan como tales.
    assert.match(recipe.evidenceLevel, /Estudio primario revisado por pares|Avance técnico institucional/);
  }
});

test('shiitake conserva la fórmula publicada y su límite de incubación', () => {
  const recipe = library.recipes.find(item => item.id === 'lit-shiitake-acacia-tusa-arroz-2026');
  assert.ok(recipe);
  assert.deepEqual(recipe.ingredients.map(item => item.pct), [69, 15, 15, 1]);
  assert.equal(recipe.publicationDate, '2026-03-24');
  assert.match(recipe.phase, /no evaluó fructificación/);
  assert.match(recipe.limitation, /no valida esta mezcla/i);
});

test('melena de león conserva control, resultados por cepa y ambigüedad metodológica', () => {
  const recipe = library.recipes.find(item => item.speciesKey === 'lions_mane');
  assert.ok(recipe);
  assert.deepEqual(recipe.ingredients.map(item => item.pct), [83, 15, 1, 1]);
  assert.deepEqual(recipe.controlIngredients.map(item => item.pct), [90, 8, 1, 1]);
  assert.match(recipe.method, /confunde la comparación/i);
  assert.match(recipe.observedResult, /H9/);
  assert.match(recipe.observedResult, /H10/);
  assert.match(recipe.observedResult, /normalización y unidades/i);
  assert.match(recipe.testedConditions, /700–1000 ppm CO₂/);
});


test('guarda referencias recientes sin promoverlas a producción', () => {
  const cob = library.recipes.find(item => item.id === 'lit-hericium-olote-mahe1-2026');
  const control = library.recipes.find(item => item.id === 'lit-hericium-control-encino-olote-mahe1-2026');
  const rice = library.recipes.find(item => item.id === 'lit-hericium-arroz-integral-botella-2026');
  const proteome = library.recipes.find(item => item.id === 'lit-shiitake-808-stage-proteome-2026');
  assert.deepEqual(cob.ingredients.map(item => item.pct), [100]);
  assert.deepEqual(control.ingredients.map(item => item.pct), [50, 30, 20]);
  assert.deepEqual(rice.ingredients.map(item => item.pct), [46.15, 53.85]);
  assert.match(rice.formulaBasis, /60 g.*70 mL/i);
  assert.match(proteome.formulaBasis, /100,15% por redondeo/i);
  assert.match(cob.limitation, /no es una receta validada para Tenjo/i);
  assert.match(rice.limitation, /no sustentan claims clínicos/i);
  assert.match(proteome.limitation, /no convertir esta composición/i);
});

test('muestra la biblioteca en Recetario una sola vez con fuente y aviso de no producción', () => {
  const doc = fakeDocument();
  assert.equal(library.mount(doc), true);
  assert.equal(library.mount(doc), false);
  const nodes = walk(doc.documentElement);
  const section = doc.getElementById('setas-research-recipe-library');
  assert.ok(section);
  assert.equal(nodes.filter(node => node.id === 'setas-research-recipe-library').length, 1);
  assert.ok(nodes.some(node => /NO APROBADA PARA PRODUCCIÓN/.test(node.textContent)));
  const links = nodes.filter(node => node.tagName === 'a');
  assert.equal(links.length, 13);
  assert.ok(links.every(link => /^https:\/\//.test(link.href) && link.rel === 'noopener noreferrer'));
});

test('auth-gate carga la biblioteca y sus fórmulas no escriben en datos operativos', () => {
  assert.match(authGate, /"\.\.\/research-recipes\.js"/);
  assert.doesNotMatch(source, /(?:localStorage\s*\.\s*setItem|indexedDB|firebase|fetch\s*\()/i);
});
