'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { applyOptToRecipe } = require('./recipe-optimizer.js');
const jsx = require('./test-support/jsx-source.js').readJsxSource();
const start = jsx.indexOf('const peritoAdjustment=');
const end = jsx.indexOf('const PeritoChangePreview=', start);
assert.ok(start >= 0 && end > start, 'preview helper must exist');
const {peritoAdjustment,describePeritoChanges,peritoFirstStep} = vm.runInNewContext(
  `${jsx.slice(start, end)};({peritoAdjustment,describePeritoChanges,peritoFirstStep})`,
  { SetasScoring:require('./scoring.js'), applyOptToRecipe, SetasMassBalanceApi:require('./mass-balance.js') });
const describe = (recipe,apply,locks,ings) =>
  describePeritoChanges(recipe,peritoAdjustment(recipe,apply,locks,ings).next,ings);
const ingredients = [{ id: 'base', name: 'Base' }, { id: 'supp', name: 'Suplemento' }, { id: 'mineral', name: 'Mineral' }];
const recipe = [{ id: 'base', p: 80 }, { id: 'supp', p: 20 }];
test('preview includes rebalance and matches actual application without mutating inputs', () => {
  const original = JSON.stringify(recipe);
  const op = { mode: 'set', id: 'supp', value: 15 };
  const rows = describe(recipe, op, [], ingredients);
  assert.equal(rows.length, 2);
  assert.deepEqual(JSON.parse(JSON.stringify(rows)), [
    { id: 'base', name: 'Base', before: 80, after: 85 },
    { id: 'supp', name: 'Suplemento', before: 20, after: 15 },
  ]);
  assert.equal(JSON.stringify(recipe), original);
});
test('combined preview includes new ingredient and respects locks', () => {
  const ops = [{ mode: 'set', id: 'supp', value: 15 }, { mode: 'add', id: 'mineral', delta: 2 }];
  const result = applyOptToRecipe(recipe, ops, ['base'], ingredients);
  const rows = describe(recipe, ops, ['base'], ingredients);
  assert.ok(!rows.some(row => row.id === 'base'));
  assert.equal(rows.find(row => row.id === 'mineral').before, 0);
  for (const row of rows) assert.equal(row.after, result.find(r => r.id === row.id)?.p || 0);
  assert.equal(JSON.stringify(rows), JSON.stringify(describe(recipe, ops, ['base'], ingredients)));
});
test('no operation or unchanged proposal produces no changes', () => {
  assert.equal(describe(recipe, null, [], ingredients).length, 0);
  assert.equal(describe(recipe, { mode: 'set', id: 'supp', value: 20 }, [], ingredients).length, 0);
});
test('los ajustes con una fila fijada respetan los dos límites de balance', () => {
  for (const [value,valid] of [[19.4,false],[19.5,true],[20.5,true],[20.6,false],[26.1,false]]) {
    const op = {mode:'set',id:'supp',value};
    for (const apply of [op,[op,{mode:'set',id:'base',value:70}]]) {
      const result = peritoAdjustment(recipe,apply,['base'],ingredients);
      assert.equal(result.balanced,valid);
      assert.equal(result.total,80+value);
      assert.equal(result.next[0].p,80);
    }
  }
  assert.equal(recipe[1].p,20);
});

const setSupp=value=>({mode:'set',id:'supp',value});
const pick=(items,options={})=>peritoFirstStep({
  items,recipe,ingredients,lockedIds:[],stockIds:new Set(['base','supp']),
  evaluate:rows=>{
    const pct=rows.find(r=>r.id==='supp').p;
    const range={min:10,ideal:15,max:18};
    return {score:100-pct,an:{cn:pct,avgN:15,sp:{cn_optimal:range,n_optimal:range}}};
  },...options,
});
test('first step favors a combined fix but checks stock for both edits',()=>{
  const item={priority:'critical',apply:setSupp(19),comboApply:[setSupp(15),{mode:'add',id:'mineral',delta:2}]};
  const step=pick([item]);
  assert.equal(step.kind,'comboApply');
  assert.equal(step.resolved,1);
  assert.equal(step.missing[0].id,'mineral');
  assert.equal(pick([item],{useStock:true}).kind,'apply');
});
test('first step rejects a new critical, repeats, locked no-ops and score regressions',()=>{
  const item={priority:'critical',apply:setSupp(15)};
  assert.equal(pick([{...item,apply:setSupp(5)}]),null);
  assert.equal(pick([{...item,repeatedApply:1}]),null);
  assert.equal(pick([item],{lockedIds:['supp']}),null);
  assert.equal(pick([{...item,apply:setSupp(22)}]),null);
  assert.equal(pick([item],{evaluate:()=>null}),null);
});
test('critical items stay ahead of warnings and better fixes lead their group',()=>{
  const best={priority:'critical',apply:setSupp(15)};
  assert.equal(pick([{...best,apply:setSupp(19)},best,{priority:'warning',apply:setSupp(12)}]).item,best);
});
