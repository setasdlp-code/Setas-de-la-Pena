'use strict';
// Hoja de producción, cosecha, triaje, diagnóstico y asistente de fórmula:
// paneles de views/ que reciben su estado de SimuladorShell por props.
// SETAS_CAPTURE_DUMP=<archivo> guarda el HTML de cada estado para comparar dos versiones.
// Run: node e2e/shell-capture.browser.cjs
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const { launchOptions } = require('../chromium-path.cjs');
const root=path.resolve(process.env.SETAS_CAPTURE_ROOT||path.join(__dirname,'..'));
const TYPES={'.js':'application/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml'};
(async()=>{
 const server=http.createServer((req,res)=>{
  const file=path.resolve(root,`.${decodeURIComponent(new URL(req.url,'http://localhost').pathname)}`);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',TYPES[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch(launchOptions());
  const page=await browser.newPage({viewport:{width:1280,height:900},timezoneId:'America/Bogota'});
  page.setDefaultTimeout(5000);page.setDefaultNavigationTimeout(90000);
  const errors=[];const dump=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  await page.clock.setFixedTime(new Date('2026-12-25T15:00:00Z'));
  await page.addInitScript(()=>{
   if(sessionStorage.getItem('ready'))return;
   sessionStorage.setItem('ready','1');
   localStorage.setItem('sdp_seeded','1');
   localStorage.setItem('setas_global_workmode','investigacion');
   localStorage.setItem('setas_formulator_draft_v1',JSON.stringify({version:1,recipe:[{id:'paja_trigo',p:80},{id:'salvado_trigo',p:20}],sKey:'p_ostreatus_gris',hasPickedSpecies:true,lockedIds:[]}));
   localStorage.setItem('sdp_bit_lotes',JSON.stringify([{id:'l1',codigo:'LOTE-VISTAS',especie:'Orellana Gris',sKey:'p_ostreatus_gris',estado:'incubando',lifecycleState:'incubation',sala:'Sala 1',numBolsas:10,pesoHumedo:2,fechaInoculacion:'2026-12-01',operador:'Prueba'}]));
   localStorage.setItem('sdp_bit_bolsas',JSON.stringify(Array.from({length:10},(_,i)=>({id:'b'+i,loteId:'l1',codigo:'LOTE-VISTAS-B'+String(i+1).padStart(2,'0'),estado:'sana',colonizacion:40,obs:''}))));
   localStorage.setItem('sdp_bit_cosechas','[]');
  });
  const open=view=>page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=${view}`);
  const snap=async(name,locator)=>{assert.deepEqual(errors,[],name);await expect(locator).toBeVisible();dump.push([name,await locator.innerHTML()]);};
  const button=(scope,name)=>scope.getByRole('button',{name});
  const stored=key=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'[]'),key);
  const openLot=async()=>{await open('bitacora');await page.locator('.sdp-lote').filter({hasText:'LOTE-VISTAS'}).first().click();};

  await open('produccion');
  await page.locator('#prod-bags').fill('10');await page.locator('#prod-kg').fill('1');await page.locator('#prod-h').fill('60');
  const sheet=page.locator('.prod-sheet[data-preparation-revision]');
  await snap('hoja de producción',sheet);
  const step=sheet.locator('input[type=checkbox]').first();
  await step.check();await expect(step).toBeChecked();
  await snap('hoja con paso marcado',sheet);
  console.log('PASS Hoja de producción: se dibuja y marca pasos.');

  await openLot();
  await button(page,'Ver tabla de bolsas').first().click();
  await button(page,'Registrar cosecha para la bolsa LOTE-VISTAS-B01').click();
  const harvest=page.getByRole('dialog',{name:'Registrar cosecha',exact:true});
  await snap('cosecha',harvest);
  await button(harvest,'Guardar cosecha').click();
  await expect(harvest.locator('[aria-invalid=true]').first()).toBeFocused();
  await snap('cosecha con error',harvest);
  const weight=harvest.getByLabel('Peso fresco (g)',{exact:true});
  await weight.fill('');await weight.pressSequentially('430');await expect(weight).toBeFocused();
  await snap('cosecha con peso',harvest);
  await page.keyboard.press('Escape');await expect(harvest).toHaveCount(0);
  assert.deepEqual(await stored('sdp_bit_cosechas'),[]);
  console.log('PASS Cosecha: valida, conserva el foco y cerrar no guarda.');

  await open('formular');
  await page.evaluate(()=>{window.SetasAI={
   suggestFormulationAdjustments:async()=>({diagnostico_agronomico:'Prueba local',confianza:'media',meta_cn_sugerida:'32:1',ajuste_suplementacion:'Sin cambio'}),
   diagnoseContaminationImage:async()=>({patogeno:'Moho verde',urgencia:'alta',descripcion_visual:'Mancha verde',posible_causa:'Prueba',accion_recomendada:'Aislar',estado_bolsa_sugerido:'contaminada'}),
  };});
  await button(page,/Asistente IA/).first().click();
  const advisor=page.getByTestId('ai-formulation-advisor-modal');
  await snap('asistente',advisor);
  await advisor.locator('input').pressSequentially('Subir C:N');await expect(advisor.locator('input')).toBeFocused();
  await button(advisor,/Analizar Fórmula/).click();
  await expect(advisor).toContainText('Prueba local');
  await snap('asistente con dictamen',advisor);
  await button(advisor,/Abrir Generador/).click();
  await expect(advisor).toHaveCount(0);
  await expect(page.locator('#formular-panel-generador')).toBeVisible();
  console.log('PASS Asistente de fórmula: analiza y abre Escenarios.');

  await openLot();
  await page.evaluate(()=>{window.SetasAI={diagnoseContaminationImage:async()=>({patogeno:'Moho verde',urgencia:'alta',descripcion_visual:'Mancha verde',posible_causa:'Prueba',accion_recomendada:'Aislar',estado_bolsa_sugerido:'contaminada'})};});
  const triage=page.getByTestId('biosecurity-triage-modal');
  const report=button(page,/Registrar contaminación/i).first();
  await report.click();
  await snap('triaje',triage);
  await triage.locator('input[type=radio]').nth(1).check();
  await triage.locator('input[type=text]').first().fill('Estante 2');
  await snap('triaje editado',triage);
  await button(triage,/Diagnosticar con Cámara/).click();
  await expect(triage).toHaveCount(0);
  const diagnosis=page.getByTestId('ai-contamination-diagnosis-modal');
  await snap('diagnóstico',diagnosis);
  await diagnosis.locator('input[type=file]').first().setInputFiles({name:'muestra.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64')});
  await expect(diagnosis.locator('img')).toBeVisible();
  await button(diagnosis,/Gemini/).last().click();
  await expect(diagnosis).toContainText('Mancha verde');
  await snap('diagnóstico con resultado',diagnosis);
  await button(diagnosis,/Aplicar/).click();
  await expect(diagnosis).toHaveCount(0);
  assert.equal((await stored('sdp_bit_bolsas')).filter(b=>b.estado==='contaminada').length,1);
  dump.push(['bolsas tras diagnóstico',JSON.stringify(await stored('sdp_bit_bolsas'))]);
  console.log('PASS Diagnóstico: foto, resultado y dictamen sobre una sola bolsa.');

  await openLot();
  await report.click();
  await button(triage,/Confirmar/).click();
  await expect(triage.getByRole('alert')).toContainText('Seleccionar las bolsas');
  await triage.getByRole('checkbox').first().check();
  await button(triage,/Confirmar/).click();
  await expect(triage).toHaveCount(0);
  assert.equal((await stored('sdp_bit_bolsas')).filter(b=>b.estado==='contaminada').length,2);
  dump.push(['bolsas tras triaje',JSON.stringify(await stored('sdp_bit_bolsas'))]);
  assert.deepEqual(errors,[]);
  console.log('PASS Triaje: abre el diagnóstico y confirma la merma.');
  if(process.env.SETAS_CAPTURE_DUMP)fs.writeFileSync(process.env.SETAS_CAPTURE_DUMP,JSON.stringify(dump));
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
