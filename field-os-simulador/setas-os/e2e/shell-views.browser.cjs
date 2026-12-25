'use strict';
// Vistas de views/ que reciben su estado de SimuladorShell por props:
// Cronograma, Catálogo y los tres paneles de Escenarios.
// SETAS_VIEW_DUMP=<archivo> guarda el HTML de cada estado para comparar dos versiones.
// Run: node e2e/shell-views.browser.cjs
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const { launchOptions } = require('../chromium-path.cjs');
const root=path.resolve(process.env.SETAS_VIEW_ROOT||path.join(__dirname,'..'));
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
  page.setDefaultTimeout(5000);
  const errors=[];const dump=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  await page.clock.setFixedTime(new Date('2026-12-25T15:00:00Z'));
  await page.addInitScript(()=>{
   if(sessionStorage.getItem('ready'))return;
   sessionStorage.setItem('ready','1');
   localStorage.setItem('sdp_seeded','1');
   localStorage.setItem('setas_global_workmode','investigacion');
   localStorage.setItem('setas_workmode','catalogo');
   const recipe=[{id:'paja_trigo',p:90},{id:'salvado_trigo',p:10}];
   localStorage.setItem('setas_formulator_draft_v1',JSON.stringify({version:1,recipe,sKey:'p_ostreatus_gris',hasPickedSpecies:true,lockedIds:[]}));
   localStorage.setItem('setas_v6',JSON.stringify([{id:1,name:'Receta guardada',sKey:'shiitake',date:'2026-12-01',recipe:[{id:'paja_trigo',p:80},{id:'salvado_trigo',p:20}]}]));
  });
  const open=view=>page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=${view}`);
  const snap=async(name,locator)=>{assert.deepEqual(errors,[],name);await expect(locator).toBeVisible();dump.push([name,await locator.innerHTML()]);};
  const button=(scope,name)=>scope.getByRole('button',{name});

  await open('schedule');
  const schedule=page.locator('.panel-schedule');
  await snap('cronograma',schedule);
  // Oculta hasta que lea pedidos reales: abrirla dejaba la aplicación en blanco.
  await expect(button(schedule,/Matriz B2B/)).toHaveCount(0);
  await page.locator('#sch-key').selectOption('shiitake');
  await page.locator('#sch-date').fill('2026-11-02');
  await page.locator('#sch-temp').fill('24');
  await expect(schedule).toContainText('Temp = 24°C');
  await snap('cronograma editado',schedule);
  await button(schedule,/Pronóstico de Cosecha/).click();
  await snap('pronóstico',schedule);
  await schedule.locator('input[type=number]').first().fill('10');
  await snap('pronóstico editado',schedule);
  console.log('PASS Cronograma: cronograma, pronóstico y edición.');

  await open('catalogo');
  const catalog=page.locator('.spp-sect-catalog');
  await expect(catalog).toContainText('Receta guardada');
  await snap('catálogo',catalog);
  await page.locator('.spp-card').nth(4).click();
  await snap('catálogo filtrado',catalog);
  await button(page,/Ver ficha completa/).click();
  await snap('ficha de especie',page.getByRole('dialog').last());
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await button(catalog,'Todas').click();
  await expect(catalog).toContainText('Receta guardada');
  console.log('PASS Catálogo: filtro, ficha de especie y recetario.');

  await open('formular');
  await page.locator('#formular-tab-generador').click();
  const generator=page.locator('#formular-panel-generador');
  await snap('escenarios',generator);
  await generator.locator('#opt-max-cost').fill('5000');
  await button(generator,'Calcular').click();
  await expect(page.locator('#generator-results-heading')).toBeVisible({timeout:20000});
  await expect(generator.locator('#gen-panel')).toHaveAttribute('aria-busy','false');
  await snap('escenarios calculados',generator);
  await button(generator,'Rescate').click();
  await snap('perfil rescate',generator);
  await button(generator,'Por objetivo C:N').click();
  await snap('objetivo C:N',generator);
  await generator.locator('#inv-base').selectOption({index:1});
  await generator.locator('#inv-supp').selectOption({index:1});
  await button(generator,/Calcular proporciones exactas/).click();
  await expect(button(generator,/Cargar en Mesa de Mezcla/)).toBeVisible();
  await snap('proporciones calculadas',generator);
  await page.locator('#formular-tab-comparar').click();
  await snap('comparar',generator);
  await generator.locator('input[type=range]').first().press('ArrowRight');
  await snap('comparar mezclado',generator);
  console.log('PASS Escenarios: automática, objetivo C:N y comparar.');
  if(process.env.SETAS_VIEW_DUMP)fs.writeFileSync(process.env.SETAS_VIEW_DUMP,JSON.stringify(dump));
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
