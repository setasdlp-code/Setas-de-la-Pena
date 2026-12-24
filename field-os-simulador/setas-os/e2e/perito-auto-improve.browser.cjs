'use strict';
// Auto-mejorar en la app real: con varios críticos avanza aunque el score de
// un solo ajuste quede igual, deja un resumen de lo que hizo y un solo
// "Deshacer" devuelve la receta anterior. Una alternativa disponible avanza y se puede deshacer.
// Run: node e2e/perito-auto-improve.browser.cjs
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
  if(pathname==='/__harness.html')body=body.toString().replace('<script src="simulador-app.js">','<script src="formulator-api.js"></script><script src="simulador-app.js">');
  res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':'application/octet-stream');res.end(body);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch(launchOptions());const page=await browser.newPage({viewport:{width:1280,height:900}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   localStorage.setItem('sdp_seeded','1');
   localStorage.setItem('setas_global_workmode','investigacion');
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=formular`);
  await page.waitForFunction(()=>window.SetasFormulatorAPI?.adapterType()==='native');
  await page.selectOption('#form-species-context-select','p_ostreatus_gris');
  const getRecipe=()=>page.evaluate(()=>window.SetasFormulatorAPI.getRecipe().map(r=>({id:r.id,p:Number(r.p)})));
  const panel=page.locator('#bl-perito');
  const scoreOf=async()=>Number(await panel.locator('span',{hasText:/^SCORE$/}).locator('xpath=preceding-sibling::span[1]').textContent());

  // Dos críticos (C:N alto + N bajo): Auto-mejorar avanza y es reversible.
  const original=[{id:'paja_trigo',p:97},{id:'borra_cafe',p:3}];
  await page.evaluate(recipe=>window.SetasFormulatorAPI.applyRecipe(recipe),original);
  await expect(panel.locator('.perito-item').first()).toBeVisible();
  const before=await getRecipe();
  // El asesor usa el mismo borrador, sin saltarse bloqueos o historial.
  const advisor=panel.getByTestId('perito-advisor');
  await advisor.evaluate(el=>{for(let p=el;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;});
  const propose=advisor.getByTestId('advisor-plan');
  const apply=advisor.getByTestId('advisor-apply');
  const lock=page.locator('.rec-row .mix-lock-btn').first();
  await propose.click();
  await expect(apply).toBeEnabled();
  await lock.click();
  await expect(apply).toHaveCount(0);
  await propose.click();
  await expect(apply).toBeDisabled();
  await expect(advisor).toContainText('Porcentaje fijado');
  assert.deepEqual(await getRecipe(),before);
  await lock.click();
  await propose.click();
  await expect(advisor).toContainText('Antes → después');
  await expect(advisor.locator('li[data-ingredient-id]').first()).toContainText('→');
  await apply.click();
  await expect.poll(getRecipe).not.toEqual(before);
  await panel.getByRole('button',{name:'Deshacer (1)',exact:true}).click();
  await expect.poll(getRecipe).toEqual(before);
  // Aislar las rutas de compra y sustitución del algoritmo de búsqueda.
  await page.evaluate(original=>{
    const recipe=original.map((r,i)=>({...r,p:original[1-i].p}));
    const option={id:'demo',name:'Simulación',recipe,resolves:[],pending:[],issues:[],adjustments:[],steps:[],
      pair:{recipe,second:{name:'Prueba'},pending:[]}};
    const api=window.SetasPeritoAdvisor;
    api.suggestPurchases=()=>({status:'ok',stockOnly:{},options:[option]});
    api.suggestSubstitutes=()=>({status:'ok',removed:original[0],options:[option]});
  },before);
  await advisor.getByTestId('advisor-only-stock').check();
  for(const locked of [true,false]){
    if(locked)await lock.click();
    for(const id of ['advisor-use-buy','advisor-use-buy-pair','advisor-use-sub']){
      if(id==='advisor-use-sub')await advisor.getByTestId('advisor-remove').selectOption(before[0].id);
      else await propose.click();
      const action=advisor.getByTestId(id);
      if(locked){await expect(action).toBeDisabled();continue;}
      await action.click();
      await expect.poll(getRecipe).not.toEqual(before);
      await panel.getByRole('button',{name:'Deshacer (1)',exact:true}).click();
      await expect.poll(getRecipe).toEqual(before);
    }
    if(locked)await lock.click();
  }
  await page.evaluate(()=>{window.SetasAI={suggestFormulationAdjustments:async()=>({diagnostico_agronomico:'Prueba local'})};});
  await panel.getByRole('button',{name:/Asistente IA/}).first().click();
  const modal=page.getByTestId('ai-formulation-advisor-modal');
  await modal.getByRole('button',{name:/Analizar Fórmula/}).click();
  await expect(modal).toContainText('Confianza no informada');
  await expect(modal).not.toContainText(/CONFIANZA: ALTA/i);
  await modal.locator('button').first().click();
  await expect(modal).toHaveCount(0);
  assert.deepEqual(await getRecipe(),before);
  await page.evaluate(()=>{window.SetasAI.suggestFormulationAdjustments=()=>new Promise(resolve=>{window.finishMock=resolve;});});
  await panel.getByRole('button',{name:/Asistente IA/}).first().click();
  await modal.getByRole('button',{name:/Analizar Fórmula/}).click();
  await modal.locator('input').fill('Nuevo objetivo');
  await page.evaluate(()=>window.finishMock({diagnostico_agronomico:'Resultado obsoleto',confianza:'alta'}));
  await expect(modal.getByRole('button',{name:/Analizar Fórmula/})).toBeEnabled();
  await expect(modal).not.toContainText('Resultado obsoleto');
  await modal.locator('button').first().click();
  const scoreBefore=await scoreOf();
  await panel.getByRole('button',{name:/Auto-mejorar/}).first().click();
  const summary=panel.getByTestId('auto-improve-summary');
  // Primero se revisa: nada cambia hasta aplicar.
  const review=panel.getByTestId('perito-review');
  const accept=review.getByRole('button',{name:'Aplicar al borrador'});
  await expect(review).toBeVisible();
  // Sin el módulo de disponibilidad cargado, la cobertura no se inventa.
  assert.deepEqual(await review.getByTestId('review-row-stock').locator('td').allTextContents(),['Sin verificar','Sin verificar']);
  await expect(summary).toHaveCount(0);
  assert.deepEqual(await getRecipe(),before);
  await accept.click();
  await expect(summary).toBeVisible();
  assert.ok(Number(await summary.getAttribute('data-steps'))>=1);
  await expect(summary).toContainText(/críticos 2 → [01]/);
  const after=await getRecipe();
  assert.notDeepEqual(after,before);
  assert.ok(await scoreOf()>=scoreBefore,'Auto-mejorar no debe bajar el score');
  await summary.getByRole('button',{name:'Deshacer Auto-mejorar'}).click();
  await expect.poll(getRecipe).toEqual(before);
  await expect(summary).toHaveCount(0);

  // La suplementación efectiva corregida permite una alternativa que antes se descartaba.
  const stuck=[{id:'guadua',p:70},{id:'borra_cafe',p:30}];
  await page.evaluate(recipe=>window.SetasFormulatorAPI.applyRecipe(recipe),stuck);
  await expect(panel.locator('.perito-item').first()).toBeVisible();
  const stuckBefore=await getRecipe();
  await panel.getByRole('button',{name:/Auto-mejorar/}).first().click();
  await accept.click();
  await expect(summary).toHaveAttribute('data-steps',/^[1-9]\d*$/);
  assert.notDeepEqual(await getRecipe(),stuckBefore);
  await summary.getByRole('button',{name:'Deshacer Auto-mejorar'}).click();
  await expect.poll(getRecipe).toEqual(stuckBefore);
  await panel.getByRole('button',{name:/Auto-mejorar/}).first().click();
  await accept.click();
  await expect(summary).toHaveAttribute('data-steps',/^[1-9]\d*$/);

  await page.setViewportSize({width:390,height:844});
  assert.ok(await summary.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'el resumen no debe desbordar en móvil');
  assert.deepEqual(errors,[]);
  console.log('PASS: Auto-mejorar avanza con varios críticos, resume lo aplicado, se deshace en un paso y aplica/deshace la alternativa de suplementación efectiva.');
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
