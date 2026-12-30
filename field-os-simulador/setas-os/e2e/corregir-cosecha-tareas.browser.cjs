'use strict';
// Corregir una cosecha guardada y cerrar las tareas de Hoy con el registro que
// las cumple. Antes solo se podía borrar la cosecha, y las tareas seguían
// pendientes aunque el lote ya estuviera cosechado, inspeccionado o cerrado.
// Ejecutar: node e2e/corregir-cosecha-tareas.browser.cjs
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
   const lote=(id,estado)=>({id,codigo:id,especie:'Orellana Gris',estado,fechaMezcla:'2026-12-01',fechaInoculacion:'2026-12-02',numBolsas:1,createdAt:'2026-12-01T12:00:00.000Z'});
   localStorage.setItem('sdp_bit_lotes',JSON.stringify([lote('FRU','fructificacion'),lote('INC','incubacion'),lote('CER','completado')]));
   localStorage.setItem('sdp_bit_bolsas',JSON.stringify(['FRU','INC','CER'].map(l=>({id:l+'-B01',loteId:l,codigo:l+'-B01',num:1,estado:'sana',col25:null,col50:null,col100:null}))));
   localStorage.setItem('sdp_bit_cosechas',JSON.stringify([{id:'c1',loteId:'FRU',bolsaId:'FRU-B01',codigo:'FRU-B01',flush:2,fecha:'2026-12-20',pesoFresco:200}]));
   localStorage.setItem('sdp_lotes','[]');
   const dia=86400000,t=(id,objectId,type,d)=>({id,objectId,type,objectType:'batch',dueAt:new Date(Date.now()+d*dia).toISOString(),priority:'normal',reason:'prueba',status:'pending',generatedBy:null,completedByEventId:null});
   localStorage.setItem('sdp_bit_tasks',JSON.stringify([t('insp-hoy','FRU','inspection',-1),t('insp-luego','FRU','inspection',5),t('cosecha','FRU','harvest',2),t('col','INC','colonization_check',6),t('insp-inc','INC','inspection',-2),t('cerrado','CER','inspection',-3)]));
  });
  page.setDefaultTimeout(8000);
  const url=`http://127.0.0.1:${server.address().port}/__harness.html?view=bitacora`;
  const leer=k=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'[]'),k);
  const tareas=async()=>Object.fromEntries((await leer('sdp_bit_tasks')).map(t=>[t.id,t.status]));
  const ficha=page.locator('[data-testid="ux-v2-batch-detail-mobile"]');
  const abrir=async id=>{
   await page.goto(url);
   await page.locator('.app-rail-mobile [data-dest="lotes"]').click();
   await page.locator(`.panel.sdp-lote[data-lote-id="${id}"]`).first().click();
   await ficha.waitFor({state:'visible'});
  };
  await abrir('FRU');
  await expect.poll(tareas).toEqual({'insp-hoy':'pending','insp-luego':'pending',cosecha:'pending',col:'pending','insp-inc':'pending',cerrado:'cancelled'});

  // Cosechar cierra la cosecha programada, no las inspecciones.
  await ficha.getByRole('button',{name:/Registrar cosecha/i}).first().click();
  const nueva=page.getByRole('dialog',{name:'Registrar cosecha',exact:true});
  await nueva.locator('#harvest-weight').fill('150');
  await nueva.getByRole('button',{name:'Guardar cosecha',exact:true}).click();
  await expect.poll(async()=>(await tareas()).cosecha).toBe('done');
  assert.equal((await tareas())['insp-hoy'],'pending');

  // Al 100 % se cierran la verificación futura y la inspección vencida.
  await abrir('INC');
  await ficha.getByRole('button',{name:/Registrar colonización/}).first().click();
  const col=page.getByRole('dialog',{name:'Registrar colonización'});
  await col.getByLabel('Avance (%)').fill('100');
  await col.getByRole('button',{name:'Guardar avance'}).click();
  await expect(page.getByRole('dialog',{name:'Avance registrado'})).toContainText('Paso a fructificación registrado');
  await expect.poll(async()=>{const t=await tareas();return [t.col,t['insp-inc']];}).toEqual(['done','done']);
  assert.ok((await leer('sdp_bit_tasks')).some(t=>t.objectId==='INC'&&t.type==='harvest'&&t.status==='pending'));

  // Inspección desde escritorio: guarda lo observado y cierra solo la vencida.
  await page.setViewportSize({width:1280,height:900});
  await page.goto(url);
  await page.locator('.sdp-lote[data-lote-id="FRU"]').first().click();
  await page.getByRole('button',{name:/^(Registrar inspección|Inspeccionar)/}).first().click();
  const insp=page.getByRole('dialog',{name:'Registrar inspección'});
  await insp.getByRole('textbox').fill('racimos parejos');
  await insp.getByRole('button',{name:'Guardar inspección'}).click();
  await expect.poll(async()=>{const t=await tareas();return [t['insp-hoy'],t['insp-luego']];}).toEqual(['done','pending']);
  assert.equal((await leer('sdp_bit_lotes')).find(l=>l.id==='FRU').lifecycleEvents.at(-1).payload.observacion,'racimos parejos');

  // Corregir la oleada y el peso conserva el registro y lo anterior.
  await page.getByRole('button',{name:'Ver cosechas',exact:true}).click();
  await page.getByRole('button',{name:'Corregir cosecha de FRU-B01, flush 2'}).first().click();
  const cor=page.getByRole('dialog',{name:'Corregir cosecha'});
  await expect(cor.locator('#harvest-weight')).toHaveValue('200');
  await cor.locator('#harvest-flush').fill('1');
  await cor.locator('#harvest-weight').fill('210');
  if(process.env.SHOT_COR) await page.screenshot({path:process.env.SHOT_COR});
  await cor.getByRole('button',{name:'Guardar corrección'}).click();
  await expect(cor).toHaveCount(0);
  const cosechas=await leer('sdp_bit_cosechas');
  assert.equal(cosechas.length,2);
  const c1=cosechas.find(c=>c.id==='c1');
  assert.deepEqual([c1.flush,c1.pesoFresco,c1._corrige],[1,210,undefined]);
  assert.deepEqual([c1.correcciones[0].antes.flush,c1.correcciones[0].antes.pesoFresco],[2,200]);
  await expect(page.getByTestId('harvest-row-corregida')).toHaveCount(1);
  // En teléfono también se llega a la tabla, sin desplazar la página de lado.
  await page.setViewportSize({width:360,height:800});
  await abrir('FRU');
  await page.getByRole('button',{name:'Cosechas',exact:true}).click();
  await expect(page.getByRole('button',{name:/Corregir cosecha/})).toHaveCount(2);
  if(process.env.SHOT_TAB) await page.screenshot({path:process.env.SHOT_TAB});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));

  assert.deepEqual(errores,[]);
  console.log('OK e2e/corregir-cosecha-tareas: corrección con historial y tareas cerradas por su registro');
 }finally{
  if(browser)await browser.close();
  server.close();
 }
})().catch(err=>{console.error(err);process.exit(1);});
