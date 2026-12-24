'use strict';
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const { launchOptions } = require('../chromium-path.cjs');
const {expectDesktopWorkspace,expectDesktopIngredientScroll,expectMobileWorkspace}=require('./formulator-layout-contract.cjs');
const root=path.resolve(__dirname,'..');

(async()=>{
 const server=http.createServer((req,res)=>{
  const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
  const type=path.extname(file);
  res.setHeader('Content-Type',({'.js':'application/javascript','.css':'text/css','.html':'text/html'})[type]||'application/octet-stream');
  let body=fs.readFileSync(file);
  if(path.basename(file)==='__harness.html') body=body.toString().replace('<script src="simulador-app.js">','<script src="formulator-api.js"></script><script src="simulador-app.js">');
  res.end(body);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  browser=await chromium.launch(launchOptions());
  const errors=[];
  const open=async(recipe,lockedIds=[],confirmed=true)=>{
   const page=await browser.newPage({viewport:{width:1366,height:900}});
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
   await page.addInitScript(({recipe,lockedIds,confirmed})=>{
    localStorage.setItem('sdp_seeded','1');
    localStorage.setItem('setas_formulator_draft_v1',JSON.stringify({version:1,recipe,sKey:'p_ostreatus_gris',hasPickedSpecies:confirmed,lockedIds}));
   },{recipe,lockedIds,confirmed});
   await page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=formular`);
   await expect(page.locator('#bl-ingredientes')).toBeVisible();
   await page.waitForFunction(()=>window.SetasFormulatorAPI?.adapterType()==='native');
   return page;
  };
  const empty=await open([]);
  await empty.getByRole('button',{name:'Catálogo',exact:true}).first().click();
  await empty.getByTestId('form-review-gauges').locator('summary').click();
  await expectDesktopWorkspace(empty);
  await empty.getByRole('button',{name:'Agregar Paja de trigo a la receta',exact:true}).click({timeout:10000});
  await expect(empty.locator('.rec-pct-input').first()).toHaveValue('10');
  await empty.close();
  console.log('PASS empty recipe accepts a catalog ingredient.');

  const keyboard=await open([]);
  await keyboard.getByRole('button',{name:'Catálogo',exact:true}).first().click();
  const keyboardAdd=keyboard.getByRole('button',{name:'Agregar Paja de trigo a la receta',exact:true});
  await keyboardAdd.focus();
  await expect(keyboardAdd).toBeFocused();
  await keyboard.keyboard.press('Enter');
  await expect(keyboard.locator('#bl-receta .rec-pct-input')).toHaveValue('10');
  await expect(keyboard.locator('.sim-live-dashboard')).toContainText('Paja de trigo');
  await expect(keyboardAdd).toHaveCount(0);
  await keyboard.close();
  console.log('PASS keyboard activation adds a catalog ingredient exactly once.');

  const initial=[{id:'aserrin_eucalipto',p:13.3333},{id:'paja_trigo',p:1},{id:'cascarilla_arroz',p:1},{id:'salvado_trigo',p:1}];
  const balance=await open(initial,['aserrin_eucalipto']);
  await balance.getByTestId('formulator-next-action').click();
  const recipe=await balance.evaluate(()=>SetasFormulatorAPI.getRecipe());
  assert.equal(recipe[0].p,13.3333);
  assert.ok(Math.abs(recipe.reduce((s,r)=>s+r.p,0)-100)<1e-6);
  await balance.locator('#bl-perito').getByRole('button',{name:/^Deshacer \(/}).click();
  assert.deepEqual(await balance.evaluate(()=>SetasFormulatorAPI.getRecipe()),initial);
  await balance.close();
  console.log('PASS precise balance preserves fixed values and can be undone.');

  const layoutProbe=await open([{id:'paja_trigo',p:100}]);
  await layoutProbe.getByRole('button',{name:'Catálogo',exact:true}).first().click();
  await layoutProbe.getByTestId('form-review-gauges').locator('summary').click();
  await expectDesktopWorkspace(layoutProbe);
  await expectDesktopIngredientScroll(layoutProbe);
  // Negative controls: the shared contract must reject actual regressions,
  // rather than merely stop checking the old single-column assumptions.
  const stacked=await layoutProbe.addStyleTag({content:'.sim-root .builder-wrap .form-recipe-workspace{grid-template-columns:1fr!important;grid-template-areas:"active-head" "ingredients" "review"!important}'});
  try { await assert.rejects(()=>expectDesktopWorkspace(layoutProbe)); }
  finally { await stacked.evaluate(el=>el.remove()); }
  const unbounded=await layoutProbe.addStyleTag({content:'.sim-root .form-recipe-workspace>.builder-left{overflow:visible!important}'});
  try { await assert.rejects(()=>expectDesktopIngredientScroll(layoutProbe)); }
  finally { await unbounded.evaluate(el=>el.remove()); }
  const roleHeaders=layoutProbe.locator('.role-group-hdr');
  const firstRole=roleHeaders.nth(0);
  const secondRole=roleHeaders.nth(1);
  await firstRole.click();
  await expect(firstRole).toHaveAttribute('aria-expanded','false');
  await expect(secondRole).toHaveAttribute('aria-expanded','true');
  await secondRole.click();
  await expect(firstRole).toHaveAttribute('aria-expanded','false');
  await expect(secondRole).toHaveAttribute('aria-expanded','false');
  await firstRole.click();
  await expect(firstRole).toHaveAttribute('aria-expanded','true');
  await expect(secondRole).toHaveAttribute('aria-expanded','false');
  await layoutProbe.setViewportSize({width:390,height:844});
  await expectMobileWorkspace(layoutProbe);
  await layoutProbe.close();
  console.log('PASS desktop columns, bounded sidebar wheel scroll, independent groups and mobile page flow.');

  const ownership=await open([{id:'paja_trigo',p:100}]);
  const untouched=await ownership.evaluate(()=>{
   const snapshot=SetasFormulatorAPI.getRecipe();
   snapshot[0].p=1;
   return SetasFormulatorAPI.getRecipe();
  });
  assert.deepEqual(untouched,[{id:'paja_trigo',p:100}]);
  assert.equal(await ownership.evaluate(async()=>{
   const target=[{id:' paja_trigo ',pct:80},{id:'salvado_trigo',pct:20}];
   const result=await SetasFormulatorAPI.applyRecipe(target);
   target[0].pct=1;
   if(result.ok) result.recipe[0].p=2;
   return result.ok;
  }),true);
  await expect.poll(()=>ownership.evaluate(()=>SetasFormulatorAPI.getRecipe().map(({id,p})=>({id,p}))))
   .toEqual([{id:'paja_trigo',p:80},{id:'salvado_trigo',p:20}]);
  await expect(ownership.locator('.rec-pct-input').first()).toHaveValue('80');
  assert.equal((await ownership.evaluate(()=>SetasFormulatorAPI.undoRecipe())).ok,true);
  await expect.poll(()=>ownership.evaluate(()=>SetasFormulatorAPI.getRecipe())).toEqual([{id:'paja_trigo',p:100}]);
  await ownership.close();
  console.log('PASS native recipe snapshots, canonical input and undo preserve actual React state.');

  const fixed=await open([{id:'aserrin_eucalipto',p:80},{id:'salvado_trigo',p:10}],['aserrin_eucalipto','salvado_trigo']);
  await fixed.getByTestId('formulator-next-action').click();
  await expect(fixed.getByRole('dialog')).toContainText('Todos los porcentajes están fijados');
  assert.equal((await fixed.evaluate(()=>SetasFormulatorAPI.getRecipe())).reduce((s,r)=>s+r.p,0),90);
  await fixed.close();
  console.log('PASS impossible balance explains the lock blocker and preserves the draft.');

  const page=await open([{id:'bagazo_caña',p:97},{id:'pulpa_cafe',p:3}]);
  const next=page.getByTestId('formulator-next-action');
  await expect(next).toHaveText('Corregir receta');
  await next.click();
  assert.ok(await page.evaluate(()=>!!document.activeElement.closest('#bl-perito')));
  await page.getByRole('tab',{name:'Escenarios',exact:true}).click();
  await expect(page.locator('#bl-perito')).toHaveCount(0);
  await expect(page.locator('#gen-panel')).toBeVisible();
  console.log('PASS critical recipes route to the single diagnosis; scenarios remain a separate exploration.');

  // An impossible budget must explain the cost rejection, not invent a
  // supplementation cause. Changing the budget invalidates the old result.
  await page.getByRole('button',{name:'Catálogo',exact:true}).click();
  const cost=page.locator('#opt-max-cost');
  await cost.fill('1');
  await page.getByRole('button',{name:'Calcular',exact:true}).click();
  const reasons=page.getByTestId('generator-rejection-reasons');
  await expect(reasons).toContainText('Supera el costo máximo');
  await expect(reasons).not.toContainText('Tus bases requieren más suplementación');
  await cost.fill('');
  await expect(reasons).toHaveCount(0);
  await page.getByRole('button',{name:'Calcular',exact:true}).click();
  await expect(page.locator('.opt-result').first()).toBeVisible();
  await expect(page.getByTestId('generator-candidate-context').first()).toContainText('C:N objetivo');
  await page.getByRole('button',{name:'Rescate',exact:true}).click();
  await expect(page.locator('.generator-status')).toContainText('Rescate');
  await page.getByRole('button',{name:'Producción',exact:true}).click();
  await expect(page.locator('.generator-status')).toContainText('Producción');
  await page.setViewportSize({width:390,height:844});
  assert.ok(await page.locator('.sim-root').evaluate(el=>el.scrollWidth<=el.clientWidth),'generator reflows on mobile');
  await page.locator('#gen-panel-title').scrollIntoViewIfNeeded();
  await page.screenshot({path:'/tmp/setas-formulator-decisions-mobile.png'});
  await cost.fill('1');
  await expect(page.locator('.opt-result')).toHaveCount(0);
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('PASS actual rejection reasons, fresh candidates with own targets, stale-result invalidation and mobile reflow.');
  const unconfirmed=await open([{id:'paja_trigo',p:100}],[],false);
  await unconfirmed.getByRole('tab',{name:'Escenarios',exact:true}).click();
  await expect(unconfirmed.getByRole('button',{name:'Calcular',exact:true})).toBeDisabled();
  await unconfirmed.locator('#form-species-context-select').selectOption('p_ostreatus_gris');
  await expect(unconfirmed.getByRole('button',{name:'Calcular',exact:true})).toBeEnabled();
  await unconfirmed.close();
  assert.deepEqual(errors,[]);
  console.log('PASS Generator requires and focuses an explicit species selection.');
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
