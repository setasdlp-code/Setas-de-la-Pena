# ADR-0004: Production evidence is Perito context, never an input to ranking

Status: Accepted
Date: 2026-08-29 (recorded 2026-08-30)

## Context

Once the farm accumulates real cycle outcomes, the obvious move is to feed them back
into recipe scoring. That move infers causality from observational data: production
batches have no control arm, no randomization, and confounded conditions.

## Decision

`SetasPeritoScenarios.searchScenarios()` is wrapped at runtime to attach
`context.historicalEvidence` and `context.productionLearning`. Production evidence is
**contextual only**. This boundary does not modify:

- `scoring.js`
- the source of `perito-scenarios.js`
- `historyCalibration`
- ranking weights or Escenario selection

Any future calibration change must be separately validated against ground-truth
production fixtures before it may influence ranking.

## Consequences

- Perito can *explain* using real outcomes without its recommendations drifting on
  confounded data.
- Improving predictions from production data is gated on a real fixture corpus and an
  explicit, separately-reviewed decision.
- Scenario ordering is a regression surface: a change that alters ranking while
  claiming to be display-only violates this ADR.

## Related — amended 2026-08-30 after ADR-0007

ADR-0007 records a pre-existing exception discovered after this boundary was drawn.
It is worth stating precisely, because the unqualified reading of this ADR is wrong.

This ADR's "does not modify" list describes what the **production learning bridge**
leaves untouched. It was never a claim that no observational data reaches the user's
screen. A separate, older path already did: `historyCalibration` feeds
`scoring.js` `buildUncertainty()`, where farm history sets `ebConfidence` and thereby
the width of the EB interval a user sees. That path predates this vertical and was
inherited, not introduced by it.

So the boundary this ADR draws is narrower than "production evidence never affects
output":

- **Holds.** Production evidence does not enter ranking, Escenario selection, scoring
  weights, or evidence confidence (Scale A). That is the boundary and it is intact.
- **Does not hold.** Observational history may narrow the displayed EB prediction
  band (Scale B). ADR-0007 ratified this deliberately, under promotion criteria,
  rather than treating it as a violation to be closed.

The Consequences below should be read with that carve-out. "Recommendations do not
drift on confounded data" is about *ranking and evidence weight*, not about interval
width, which is governed by ADR-0007.

## Amendment (2026-12-09): history also reaches the ranking

The "Holds" bullet above is narrower than it reads. Reading `scoring.js` shows a
second path from batch history into the ranking:

- `ctx.blendedEB` (history blended with the model EB) → `resolveCalibration()` →
  `scoreYield()`, which carries weight 0.15 in `DEFAULT_WEIGHTS`; and
- `rankingConfidenceScore(calibration)`, which feeds the ranking's confidence term.

So history does move the ranking, not only the interval width. Today the effect is
nil because there are 0 batches with `ebReal`; it becomes real as the corpus grows.
This amendment records the fact; it does not decide whether to keep it. Whether
history should stay in the ranking, or be limited to the displayed band, is the
owner's decision (open).

Also recorded: `scoring.js` was edited on 2026-12-09 for the `autoclave_threshold`
split (the three autoclave-requirement reads fall back to `supplementation_max`, so
no species changes behavior until the catalog defines the field). The SHA-256 in
`scoring-integrity.test.js` was updated with that change.

Further `scoring.js` edits on 2026-12-09, approved by the owner (hash updated each time):

- **C0b.** `detectSeverity`'s `ebWarn` compares `suppEffectiveP` (not `suppP`) with the
  autoclave threshold (fallback `supplementation_max`).
- **C5.** With `an.phSource === 'estimated'` (strict comparison; fixtures without
  `phSource` are unchanged) the estimated pH no longer penalizes `scoreRisk`, no longer
  enters `severity`, and `phLow`/`phHigh` count as warnings, not criticals. The marks
  themselves are kept: they feed the Perito's mineral suggestions. `scoreNutrition`
  still reads the estimated `avgPh` (weight 0.15) and was left alone.

## Source

`PRODUCTION_LEARNING_LOOP_V1.md`, "Perito integration boundary" and
"Explicit non-goals"; `production-learning-bridge.js:122-138`.
