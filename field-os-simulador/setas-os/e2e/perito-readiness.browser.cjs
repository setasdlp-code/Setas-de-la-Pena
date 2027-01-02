'use strict';
// Local integration harness: real React, scoring and native adapter; no Firebase
// account or production writes. Run: node e2e/perito-readiness.browser.cjs
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const { launchOptions } = require('../chromium-path.cjs');
const root=path.resolve(__dirname,'..');
(async()=>{
 const server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=path.resolve(root,`.${pathname}`);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  let body=fs.readFileSync(file);
  if(pathname==='/__harness.html')body=body.toString().replace('<script src="simulador-app.js">','<script src="formulator-api.js"></script><script src="perito-readiness.js"></script><script src="perito-ui-bridge.js"></script><script src="simulador-app.js">');
  res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':'application/octet-stream');res.end(body);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch(launchOptions());const page=await browser.newPage({viewport:{width:1280,height:900}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   localStorage.setItem('sdp_seeded','1');
   localStorage.setItem('sdp_lotes',JSON.stringify([{id:'stock',ingredienteId:'paja_trigo',activo:true,cantidadKgDisponible:100}]));
   localStorage.setItem('setas_global_workmode','investigacion');
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=formular`);
  await page.waitForFunction(()=>window.SetasFormulatorAPI?.adapterType()==='native');
  await page.selectOption('#form-species-context-select','p_ostreatus_gris');
  const original=[{id:'paja_trigo',p:80},{id:'salvado_trigo',p:20}];
  await page.evaluate(recipe=>window.SetasFormulatorAPI.applyRecipe(recipe),original);
  const assessment=page.locator('#perito-model-v2');await expect(assessment).toBeVisible();
  await expect(assessment).toHaveAttribute('data-readiness','blocked');
  // Región persistente, fuera del bloque que se repinta; muda en el primer render.
  const live=page.locator('#perito-model-live');
  await expect(live).toHaveCount(1);
  await expect(live).toHaveAttribute('aria-live','polite');
  assert.equal(await live.evaluate(el=>Boolean(el.closest('#perito-model-v2'))),false);
  await page.waitForTimeout(1200);
  await expect(live).toHaveText('');
  await page.evaluate(()=>{const region=document.getElementById('perito-model-live');window.__said=[];new MutationObserver(()=>{if(region.textContent)window.__said.push(region.textContent);}).observe(region,{childList:true,characterData:true,subtree:true});});
  // Escribir sin mover el foco del panel, como una actualización del borrador.
  const type=(index,values)=>page.evaluate(async({index,values})=>{
   const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
   for(const value of values){const input=document.querySelectorAll('#bl-receta .rec-pct-input')[index];set.call(input,value);input.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,120));}
  },{index,values});
  await assessment.locator('[data-perito-detail="checks"] summary').click();
  await expect(assessment.locator('[data-readiness-check="approval"]')).toHaveAttribute('data-status','unknown');
  const row=page.locator('#bl-receta .rec-pct-input').nth(1);
  await row.fill('0');
  const review=assessment.locator('[data-readiness-check="composition"] button');
  await expect(review).toBeVisible();
  // Solo teclado: comprobación señalada → campo → de vuelta a la revisión.
  await review.focus();
  await page.keyboard.press('Enter');
  await expect(row).toBeFocused();
  await expect(live).toContainText('Nuevo: Composición');
  await page.evaluate(()=>{window.__said.length=0;});
  // Varias pulsaciones seguidas dan un solo anuncio, por nombre de comprobación.
  await type(1,['5','2','20']);
  await expect(live).toContainText('Resuelto: Composición');
  await expect(live).toContainText(/Quedan? \d+ por resolver\./);
  assert.equal((await page.evaluate(()=>window.__said)).length,1);
  // Al repintar, el foco sigue en el control equivalente y no en body.
  const summary=assessment.locator('[data-perito-detail="checks"] summary');
  await summary.focus();
  await type(1,['0']);
  await expect(assessment.locator('[data-readiness-check="composition"]')).toHaveAttribute('data-status','blocked');
  await expect(summary).toBeFocused();
  await expect(live).toContainText('Nuevo: Composición');
  await review.focus();
  await type(1,['1']);
  await expect(review).toBeFocused();
  // La comprobación se resuelve: su botón ya no existe y el foco pasa al título.
  await type(1,['20']);
  await expect(assessment.locator('h3')).toBeFocused();
  await type(1,['0']);
  await expect(review).toBeVisible();
  // Fila retirada: un ingrediente que ya no está lleva el foco a la lista.
  const revisionNow=()=>page.evaluate(()=>window.__setasPeritoInput.inputRevision);
  const go=async ingredientId=>page.evaluate(({ingredientId,inputRevision})=>window.dispatchEvent(new CustomEvent('setas-perito-navigate',{detail:{action:'recipe',ingredientId,inputRevision}})),{ingredientId,inputRevision:await revisionNow()});
  await go('guadua');
  await expect(page.locator('#bl-receta:not([hidden])')).toBeFocused();
  await page.evaluate(()=>window.dispatchEvent(new CustomEvent('setas-perito-navigate',
    {detail:{action:'recipe',inputRevision:-1,ingredientId:'salvado_trigo'}})));
  await expect(page.locator('#bl-receta:not([hidden])')).toBeFocused();
  await page.evaluate(recipe=>window.SetasFormulatorAPI.applyRecipe(recipe),original);
  await expect(assessment.locator('[data-readiness-check="composition"]')).toHaveAttribute('data-status','ready');
  const revision=await assessment.getAttribute('data-recipe-revision');
  await page.locator('#bl-perito .pi-apply:not([disabled])').first().click();
  await expect(assessment).not.toHaveAttribute('data-recipe-revision',revision);
  const changed=await page.evaluate(()=>window.SetasFormulatorAPI.getRecipe());assert.notDeepEqual(changed,original);
  await page.getByRole('button',{name:/^Deshacer \(/}).click();
  await expect.poll(()=>page.evaluate(()=>window.SetasFormulatorAPI.getRecipe())).toEqual(original);
  await expect.poll(()=>page.evaluate(()=>window.__setasPeritoAssessment.inputRevision)).toEqual(await page.evaluate(()=>window.__setasPeritoInput.inputRevision));
  await page.evaluate(()=>window.dispatchEvent(new CustomEvent('setas-perito-navigate',{detail:{action:'batch'}})));
  await page.locator('#bf-numbags').fill('60');
  await expect.poll(()=>page.evaluate(()=>window.__setasPeritoInput.batch.wetKg)).toBe(90);
  await expect.poll(()=>page.evaluate(()=>window.__setasPeritoAssessment.assessment.stock.rows[0].requiredWetKg)).toBeGreaterThan(20);
  await page.locator('#bf-hobj').fill('60');
  await expect.poll(()=>page.evaluate(()=>window.__setasPeritoInput.batch.targetMoisturePct)).toBe(60);
  await page.selectOption('#form-species-context-select','shiitake');
  await expect(assessment).toContainText('Shiitake');
  await page.waitForTimeout(1200);
  await expect(live).toHaveText('');
  await expect(live).toHaveCount(1);
  // Sumar 100 no hace válida una fila en cero. En móvil, las acciones de
  // ambos paneles deben señalar la misma fila sin alterar bloqueos ni stock.
  await page.setViewportSize({width:390,height:844});
  const first=page.locator('#bl-receta .rec-pct-input').first();
  await first.fill('100');await row.fill('0');
  const next=page.getByTestId('formulator-next-action');
  const composition=assessment.locator('[data-readiness-next="composition"]');
  const message=page.locator('#recipe-composition-issue');
  await expect(composition).toContainText(await message.innerText());
  await expect(composition.getByRole('button')).toHaveText('Corregir porcentaje');
  await composition.getByRole('button').press('Enter');
  await expect(row).toBeFocused();await expect(row).toBeInViewport();
  const lock=page.locator('#bl-receta .rec-row').nth(1).locator('.lock-btn');
  await lock.press('Enter');
  await expect(next).toHaveText('Revisar bloqueo');
  await expect(composition).toContainText('Desbloquear');
  await expect(lock).toHaveAccessibleDescription(await message.innerText());
  const snapshot=()=>page.evaluate(()=>({
    recipe:window.SetasFormulatorAPI.getRecipe(),locks:[...window.SetasFormulatorAPI.getLockedIds()],
    revision:window.__setasPeritoInput.inputRevision,stock:localStorage.getItem('sdp_lotes'),
  }));
  const beforeNavigation=await snapshot();
  for(const action of [next,composition.getByRole('button')]){
   await action.press('Enter');
   await expect(lock).toBeFocused();await expect(lock).toBeInViewport();
   await expect(row).toHaveAttribute('readonly','');
   assert.deepEqual(await snapshot(),beforeNavigation);
  }
  await lock.press('Enter');
  await row.fill('20');await first.fill('79.8');
  await expect(assessment.locator('[data-readiness-check="composition"]')).toHaveAttribute('data-status','ready');
  const prep=assessment.locator('[data-readiness-check="preparation"]');
  await expect(prep).toContainText('±0,15%');
  await prep.getByRole('button').press('Enter');
  await expect(page.locator('#bl-receta')).toBeFocused();
  await next.press('Enter');
  await expect(prep).toHaveAttribute('data-status','ready');
  await expect(message).toHaveCount(0);
  await page.setViewportSize({width:1280,height:900});
  // Fila duplicada (solo posible al importar): sin campo inequívoco, foco en la lista.
  const chooser=page.waitForEvent('filechooser');
  await page.getByRole('button',{name:'Importar'}).evaluate(el=>el.click());
  await (await chooser).setFiles({name:'dup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({especie:{key:'shiitake'},receta:[{id:'paja_trigo',porcentaje:50},{id:'paja_trigo',porcentaje:50}]}))});
  await page.getByRole('dialog',{name:'Reemplazar borrador'}).getByRole('button',{name:'Reemplazar borrador'}).click();
  await expect(page.locator('#bl-receta .rec-pct-input')).toHaveCount(2);
  await expect(page.getByTestId('form-review-balance')).toContainText('filas repetidas');
  await next.press('Enter');
  await expect(page.locator('#bl-receta:not([hidden])')).toBeFocused();
  await page.evaluate(()=>window.dispatchEvent(new CustomEvent('setas-perito-navigate',{detail:{action:'recipe',ingredientId:'paja_trigo',inputRevision:window.__setasPeritoInput.inputRevision}})));
  await expect(page.locator('#bl-receta:not([hidden])')).toBeFocused();
  await page.setViewportSize({width:390,height:844});
  await expect(assessment).toBeVisible();
  assert.ok(await assessment.evaluate(el=>el.scrollWidth<=el.clientWidth),'readiness panel must not overflow on mobile');
  if(process.env.SETAS_PERITO_SCREENSHOT)await assessment.screenshot({path:process.env.SETAS_PERITO_SCREENSHOT});
  // Action links use the application's canonical navigation.
  await assessment.locator('[data-perito-action="inventory"]').first().click();
  await expect.poll(()=>page.evaluate(()=>new URL(location.href).searchParams.get('view'))).toBe('inventario');
  assert.deepEqual(errors,[]);
  console.log('PASS: real React recipe apply/undo, fresh assessment, batch/moisture/species changes, mobile layout and Bodega navigation.');
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
