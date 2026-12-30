'use strict';
// Colonización de varias bolsas a la vez, constancia de riego y número de
// oleada propuesto. Antes el avance se anotaba también en las contaminadas,
// «Riego OK» no guardaba nada y cada cosecha contaba como oleada nueva.
// Ejecutar: node e2e/colonizacion-oleada.browser.cjs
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
   const lote=(id,estado,extra)=>({id,codigo:id,especie:'Orellana Gris',estado,fechaMezcla:'2026-12-01',fechaInoculacion:'2026-12-02',numBolsas:3,createdAt:'2026-12-01T12:00:00.000Z',...extra});
   const bolsa=(loteId,n,estado='sana')=>({id:`${loteId}-B0${n}`,loteId,codigo:`${loteId}-B0${n}`,num:n,estado,col25:null,col50:null,col100:null});
   localStorage.setItem('sdp_bit_lotes',JSON.stringify([lote('COL','incubacion'),lote('SEG','fructificacion'),
    lote('DES','fructificacion',{lifecycleEvents:[{id:'d1',seq:1,batchId:'DES',type:'batch_state_transition',from:'fruiting',to:'resting',operatorId:'o',at:'2026-12-22T15:00:00.000Z'}]})]));
   localStorage.setItem('sdp_bit_bolsas',JSON.stringify([bolsa('COL',1),bolsa('COL',2),bolsa('COL',3,'contaminada'),bolsa('SEG',1),bolsa('DES',1)]));
   localStorage.setItem('sdp_bit_cosechas',JSON.stringify(['SEG','DES'].map(l=>({id:'c'+l,loteId:l,bolsaId:l+'-B01',flush:1,fecha:'2026-12-20',pesoFresco:200}))));
   localStorage.setItem('sdp_lotes','[]');
  });
  const url=`http://127.0.0.1:${server.address().port}/__harness.html?view=bitacora`;
  const leer=k=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'[]'),k);
  const ficha=page.locator('[data-testid="ux-v2-batch-detail-mobile"]');
  const abrir=async id=>{
   await page.goto(url);
   await page.locator('.app-rail-mobile [data-dest="lotes"]').click();
   await page.locator(`.panel.sdp-lote[data-lote-id="${id}"]`).first().click();
   await ficha.waitFor({state:'visible'});
  };
  const col=page.getByRole('dialog',{name:'Registrar colonización'});
  page.setDefaultTimeout(8000);
  const guardar=async()=>{await col.getByRole('button',{name:'Guardar avance'}).click();await page.getByRole('dialog',{name:'Avance registrado'}).getByRole('button',{name:'Aceptar'}).click();};
  const bolsas=async()=>(await leer('sdp_bit_bolsas')).filter(b=>b.loteId==='COL').map(b=>[b.colonizationPct??null,b.col25,b.col50,b.col100]);
  const abrirCol=()=>ficha.getByRole('button',{name:/Registrar colonización/}).first().click();

  await abrir('COL');
  await abrirCol();
  await expect(col).toContainText('No se incluye 1 bolsa contaminada');
  await expect(col.getByRole('checkbox')).toHaveCount(2);
  await col.getByLabel('Fecha observada').fill('2026-12-01');
  await col.getByLabel('Avance (%)').fill('50');
  await col.getByRole('button',{name:'Guardar avance'}).click();
  await expect(col.getByRole('alert')).toContainText('anterior a la inoculación');
  await col.getByLabel('Fecha observada').fill('2026-12-15');
  await col.getByRole('checkbox',{name:/COL-B02/}).uncheck();
  if(process.env.SHOT_COL) await page.screenshot({path:process.env.SHOT_COL});
  await guardar();
  assert.deepEqual(await bolsas(),[[50,'2026-12-15','2026-12-15',null],[null,null,null,null],[null,null,null,null]]);
  await expect(ficha.locator('.sdp-timeline')).toContainText('50 % · 1 bolsa · 2026-12-15');

  // 100 % solo en una bolsa: no ofrece cambiar la etapa.
  await abrirCol();
  await col.getByLabel('Avance (%)').fill('100');
  await expect(col.getByLabel('Pasar el lote a fructificación')).toBeVisible();
  await col.getByRole('checkbox',{name:/COL-B02/}).uncheck();
  await expect(col.getByLabel('Pasar el lote a fructificación')).toHaveCount(0);
  await col.getByLabel('Fecha observada').fill('2026-12-20');
  await guardar();
  // Corrección a la baja: avisa y borra solo el hito que deja de cumplirse.
  await abrirCol();
  await col.getByLabel('Avance (%)').fill('60');
  await expect(col.getByTestId('col-baja')).toContainText('1 bolsa baja');
  await col.getByLabel('Fecha observada').fill('2026-12-21');
  await guardar();
  assert.deepEqual(await bolsas(),[[60,'2026-12-15','2026-12-15',null],[60,'2026-12-21','2026-12-21',null],[null,null,null,null]]);
  assert.equal((await leer('sdp_bit_lotes')).find(l=>l.id==='COL').estado,'incubacion');

  // La constancia de riego queda en la actividad.
  await page.setViewportSize({width:1280,height:900});
  await page.goto(url);
  await page.locator('.sdp-lote[data-lote-id="COL"]').first().click();
  await page.getByRole('button',{name:'Ver tabla de bolsas',exact:true}).click();
  await page.getByRole('button',{name:'Riego OK'}).click();
  await page.getByRole('dialog',{name:'Riego registrado'}).getByRole('button',{name:'Aceptar'}).click();
  const eventos=(await leer('sdp_bit_lotes')).find(l=>l.id==='COL').lifecycleEvents;
  assert.equal(eventos.length,4);
  assert.equal(eventos[3].payload.observacion,'Riego y humedad verificados');
  // Primordios confirma las activas, no la contaminada, y conserva el historial.
  await page.getByRole('button',{name:'Primordios',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'Primordios confirmados'})).toContainText('paso a fructificación registrado');
  const lote=(await leer('sdp_bit_lotes')).find(l=>l.id==='COL');
  assert.equal(lote.estado,'fructificacion');
  assert.equal(lote.lifecycleEvents.length,6);
  assert.deepEqual((await bolsas()).map(b=>b[0]),[100,100,null]);

  // Oleada propuesta.
  await page.setViewportSize({width:390,height:844});
  const cosecha=page.getByRole('dialog',{name:'Registrar cosecha',exact:true});
  for(const [id,oleada] of [['SEG','1'],['DES','2']]){
   await abrir(id);
   await ficha.getByRole('button',{name:/Registrar cosecha/i}).first().click();
   await expect(cosecha.locator('#harvest-flush')).toHaveValue(oleada);
   await expect(cosecha.getByTestId('harvest-previa')).toContainText('oleada 1, el 2026-12-20');
  }

  assert.deepEqual(errores,[]);
  console.log('OK e2e/colonizacion-oleada: avance por bolsas, riego en la actividad y oleada propuesta');
 }finally{
  if(browser)await browser.close();
  server.close();
 }
})().catch(err=>{console.error(err);process.exit(1);});
