'use strict';
// «Deshacer escenario» con React, el panel de Escenarios y el adaptador reales:
// solo se ofrece sobre el resultado exacto del escenario y en su misma especie.
// Run: node e2e/scenario-undo.browser.cjs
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
  if(pathname==='/__harness.html')body=body.toString()
   .replace('<script src="simulador-app.js">','<script src="formulator-api.js"></script><script src="simulador-app.js">')
   .replace('</body>','<script type="module" src="perito-scoring-hook.js"></script></body>');
  res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':'application/octet-stream');res.end(body);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch(launchOptions());
  const errors=[];
  const original=[{id:'paja_trigo',p:97},{id:'borra_cafe',p:3}];
  const rows=page=>page.evaluate(()=>window.SetasFormulatorAPI.getRecipe().map(r=>({id:r.id,p:Number(r.p)})));
  // Borrador original → «Aplicar» del primer escenario, con el panel ya al día.
  const open=async()=>{
   const page=await browser.newPage({viewport:{width:1280,height:900}});
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(recipe=>{
    localStorage.setItem('sdp_seeded','1');
    localStorage.setItem('setas_global_workmode','investigacion');
    localStorage.setItem('setas_workmode','catalogo');
    localStorage.setItem('setas_formulator_draft_v1',JSON.stringify({version:1,recipe:[{...recipe[0],p:96},recipe[1]],sKey:'p_ostreatus_gris',hasPickedSpecies:true,lockedIds:[]}));
   },original);
   await page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=formular`);
   await page.waitForFunction(()=>window.SetasFormulatorAPI?.adapterType()==='native');
   // El panel calcula con el primer cambio posterior a la carga de su módulo.
   await page.waitForFunction(()=>window.__setasPeritoScoringHooked);
   await page.locator('#bl-receta .rec-pct-input').first().fill('97');
   await expect.poll(()=>rows(page)).toEqual(original);
   const panel=page.locator('#perito-scenarios-v1');
   const undo=panel.locator('[data-scenario-action="undo"]');
   await expect(panel.locator('[data-scenario-action="apply"]').first()).toBeVisible();
   await expect(undo).toHaveCount(0);
   await panel.locator('[data-scenario-action="apply"]').first().click();
   await expect.poll(()=>rows(page)).not.toEqual(original);
   await expect(undo).toBeVisible();
   return {page,undo,applied:await rows(page)};
  };

  const plain=await open();
  await plain.undo.click();
  await expect.poll(()=>rows(plain.page)).toEqual(original);
  await expect(plain.undo).toHaveCount(0);
  await plain.page.close();
  console.log('PASS deshacer devuelve el borrador anterior al escenario.');

  const edited=await open();
  const field=edited.page.locator('#bl-receta .rec-pct-input').first();
  await field.fill(String(Number(await field.inputValue())+0.5));
  await expect.poll(()=>rows(edited.page)).not.toEqual(edited.applied);
  const kept=await rows(edited.page);
  await expect(edited.undo).toHaveCount(0);
  assert.equal((await edited.page.evaluate(()=>window.SetasFormulatorAPI.undoRecipe())).ok,false);
  assert.deepEqual(await rows(edited.page),kept);
  await edited.page.close();
  console.log('PASS un ajuste manual pequeño no se descarta.');

  const species=await open();
  await species.page.selectOption('#form-species-context-select','shiitake');
  await expect(species.undo).toHaveCount(0);
  const undone=await species.page.evaluate(()=>window.SetasFormulatorAPI.undoRecipe());
  assert.equal(undone.ok,false);
  assert.match(undone.message,/especie/);
  assert.deepEqual(await rows(species.page),species.applied);
  await species.page.close();
  console.log('PASS cambiar de especie retira «Deshacer escenario».');
  assert.deepEqual(errors,[]);
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
