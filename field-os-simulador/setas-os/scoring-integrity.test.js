'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const SCORING_PATH = path.join(__dirname, 'scoring.js');
// Reference updated for ADR-0007 prediction-band corrections: confidence caps
// at medium without independent validation; weak history retains the width floor.
// Central EB, weights, dimensions, severity and scenario ranking are unchanged.
// Updated again for the autoclave_threshold split (plan Paso 2, 2026-12-09): the
// three autoclave-requirement reads (scoreRisk, scoreTreatment, suppUnsafe) take
// `autoclave_threshold` and fall back to `supplementation_max`, so no species
// changes behavior until the catalog defines the field (autoclave-threshold.test.js).
// Updated for C5 (2026-12-09, approved by the owner): an estimated pH (phSource 'estimated')
// no longer penalizes scoreRisk or counts as a critical / in severity; phLow/phHigh marks are kept.
// Updated for C0b (2026-12-09, approved by the owner): detectSeverity's ebWarn uses
// suppEffectiveP against autoclave_threshold (fallback supplementation_max).
const EXPECTED_SHA256 = '090630eda0b7eba239226f6c2546ce61d0f69f72f163157cfa67d2ceeb1861d4';

test('ADR-0004: scoring.js es estrictamente inmutable y coincide con el hash SHA-256 de referencia', () => {
  assert.ok(fs.existsSync(SCORING_PATH), 'scoring.js debe existir en field-os-simulador/setas-os/');
  const content = fs.readFileSync(SCORING_PATH);
  const actualHash = crypto.createHash('sha256').update(content).digest('hex');
  assert.equal(
    actualHash,
    EXPECTED_SHA256,
    `Violación de ADR-0004: scoring.js fue modificado. Hash actual: ${actualHash}, esperado: ${EXPECTED_SHA256}`
  );
});

test('ADR-0004: scoring.js exporta SetasScoring con métodos canónicos puros', () => {
  const Scoring = require('./scoring.js');
  assert.ok(Scoring, 'SetasScoring debe estar definido');
  assert.equal(typeof Scoring.scoreRecipe, 'function', 'scoreRecipe debe ser función');
  assert.equal(typeof Scoring.assessSeverity, 'function', 'assessSeverity debe ser función');
  assert.equal(typeof Scoring.detectSeverity, 'function', 'detectSeverity debe ser función');
});
