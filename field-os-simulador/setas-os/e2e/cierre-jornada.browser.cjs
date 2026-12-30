'use strict';
// Cierre de jornada: cosechas y tareas del turno, nota legible que sobrevive a la
// recarga, y pronóstico de oleadas solo donde hay oleadas por venir.
// Ejecutar: node e2e/cierre-jornada.browser.cjs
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
  res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':'application/octet-stream');
  res.end(fs.readFileSync(file));
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch(launchOptions());
  const page=await browser.newPage({viewport:{width:390,height:844}});
  page.setDefaultNavigationTimeout(90000);
  const errores=[];page.on('pageerror',e=>errores.push(e.message));
  await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
  await page.addInitScript(()=>{
   if(localStorage.getItem('sdp_seeded')) return;
   localStorage.setItem('sdp_seeded','1');
   localStorage.setItem('setas_global_workmode','produccion');
   const lote=(id,estado,extra)=>({id,codigo:'COD-'+id,especie:'Orellana Gris',estado,fechaMezcla:'2026-12-01',fechaInoculacion:'2026-12-02',numBolsas:1,createdAt:'2026-12-01T12:00:00.000Z',...extra});
   localStorage.setItem('sdp_bit_lotes',JSON.stringify([lote('FRU','fructificacion'),lote('MEZ','mezcla',{fechaInoculacion:null,lifecycleState:'mix_prepared'}),lote('CER','completado')]));
   localStorage.setItem('sdp_bit_bolsas',JSON.stringify(['FRU','MEZ','CER'].map(l=>({id:l+'-B01',loteId:l,codigo:l+'-B01',num:1,estado:'sana',col25:null,col50:null,col100:null}))));
   const ahora=new Date().toISOString();
   localStorage.setItem('sdp_bit_cosechas',JSON.stringify([
    {id:'hoy',loteId:'FRU',bolsaId:'FRU-B01',codigo:'FRU-B01',flush:1,fecha:'2026-12-20',pesoFresco:350,createdAt:ahora},
    {id:'antes',loteId:'FRU',bolsaId:'FRU-B01',codigo:'FRU-B01',flush:1,fecha:'2026-12-10',pesoFresco:900,createdAt:'2026-12-10T12:00:00.000Z'}]));
   localStorage.setItem('sdp_lotes','[]');
   const t=(id,extra)=>({id,objectId:'FRU',type:'inspection',objectType:'batch',dueAt:'2026-12-05T12:00:00.000Z',priority:'normal',reason:'prueba',status:'done',generatedBy:null,completedByEventId:'x',...extra});
   localStorage.setItem('sdp_bit_tasks',JSON.stringify([t('vieja',{completedAt:'2026-12-05T12:00:00.000Z'}),t('nueva',{completedAt:ahora}),t('venc',{status:'pending'})]));
  });
  page.setDefaultTimeout(8000);
  await page.setViewportSize({width:1280,height:900});
  const base=`http://127.0.0.1:${server.address().port}/__harness.html?view=`;
  const abrir=async()=>{await page.goto(base+'home');await page.getByTestId('open-day-close').first().click();};
  await abrir();
  const rep=page.getByTestId('day-close-report');
  await expect(rep).toContainText('Eventos registrados: 1');
  await expect(rep).toContainText('Peso cosechado: 0,35 kg');
  await expect(rep).toContainText('Tareas completadas en el turno: 1');
  await expect(page.getByTestId('day-close-last')).toHaveCount(0);
  await page.getByRole('button',{name:'Confirmar cierre'}).click();
  const nota=page.getByTestId('day-close-handoff-note');
  await expect(nota).toHaveValue(/Inspección: 1 \(COD-FRU\)/);
  assert.doesNotMatch(await nota.inputValue(),/inspection|T\d\d:\d\d:\d\d/);
  assert.ok((await nota.boundingBox()).height>=200,'la nota se lee sin una caja de tres líneas');
  if(process.env.SHOT_CIERRE) await page.screenshot({path:process.env.SHOT_CIERRE});
  // La nota sigue disponible para quien entra después.
  await abrir();
  const ultimo=page.getByTestId('day-close-last');
  await ultimo.locator('summary').click();
  await expect(ultimo).toContainText('Peso cosechado: 0,350 kg');

  const ficha=async id=>{
   await page.goto(base+'bitacora');
   await page.locator(`.sdp-lote[data-lote-id="${id}"]`).first().click();
   await page.getByRole('button',{name:'Ver cosechas',exact:true}).waitFor();
  };
  await ficha('FRU');
  await expect(page.getByTestId('batch-harvest-forecast')).toHaveCount(1);
  await expect(page.getByTestId('forecast-sin-inoculacion')).toHaveCount(0);
  await ficha('MEZ');
  await expect(page.getByTestId('forecast-sin-inoculacion')).toHaveCount(1);
  await ficha('CER');
  await expect(page.getByTestId('batch-harvest-forecast')).toHaveCount(0);
  assert.deepEqual(errores,[]);
  console.log('OK e2e/cierre-jornada: turno con cosechas, nota guardada y pronóstico solo en lotes activos');
 }finally{
  if(browser)await browser.close();
  server.close();
 }
})().catch(err=>{console.error(err);process.exit(1);});
