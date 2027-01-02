'use strict';
// Un teléfono con tareas propias recibe por sincronización lotes de otro
// equipo. Antes no aparecía ninguna tarea de esos lotes en Hoy, y lo que ya se
// había hecho allá quedaba pendiente aquí.
// Ejecutar: node e2e/tareas-otro-equipo.browser.cjs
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
   const hace=d=>new Date(Date.now()-d*86400000).toISOString();
   const avance=(id,d)=>({id,seq:1,action:'advance_stage',type:'batch_event',operatorId:'otro',at:hace(d),payload:{to:'fruiting'}});
   const lote=(id,estado,lifecycleEvents=[])=>({id,codigo:id,especie:'Orellana Gris',estado,fechaMezcla:hace(20).slice(0,10),fechaInoculacion:hace(20).slice(0,10),numBolsas:1,createdAt:hace(20),lifecycleEvents});
   localStorage.setItem('sdp_bit_lotes',JSON.stringify([lote('PROPIO','incubacion'),lote('PENDIENTE','fructificacion',[avance('a1',5)]),lote('HECHO','fructificacion',[avance('a2',5),{id:'i2',seq:2,action:'inspection',type:'batch_event',operatorId:'otro',at:hace(3),payload:{observacion:'sin olores'}}]),{...lote('CUAR','cuarentena',[{type:'contamination_incident',batchId:'CUAR',pathogenName:'Moho Verde',decision:'quarantine',affectedBags:1,totalBags:1,at:hace(4)}]),codigo:'CUARENTENA-1'}]));
   localStorage.setItem('sdp_bit_bolsas',JSON.stringify(['PROPIO','PENDIENTE','HECHO','CUAR'].map(l=>({id:l+'-B01',loteId:l,codigo:l+'-B01',num:1,estado:'sana'}))));
   localStorage.setItem('sdp_bit_cosechas',JSON.stringify([{id:'c2',loteId:'HECHO',bolsaId:'HECHO-B01',codigo:'HECHO-B01',flush:1,fecha:hace(1).slice(0,10),createdAt:hace(1),pesoFresco:200}]));
   localStorage.setItem('sdp_lotes','[]');
   localStorage.setItem('sdp_bit_tasks',JSON.stringify([{id:'propia',objectId:'PROPIO',type:'inspection',objectType:'batch',dueAt:hace(-5),priority:'normal',reason:'prueba',status:'pending',generatedBy:null,completedByEventId:null}]));
  });
  page.setDefaultTimeout(8000);
  const url=`http://127.0.0.1:${server.address().port}/__harness.html`;
  const tareas=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('sdp_bit_tasks')||'[]').map(t=>`${t.objectId} ${t.type} ${t.status}`).sort());
  const esperado=['CUAR reinspection pending','HECHO harvest done','HECHO inspection done','PENDIENTE harvest pending','PENDIENTE inspection pending','PROPIO inspection pending'];
  await page.goto(url);
  await expect.poll(tareas).toEqual(esperado);
  await expect(page.locator('.home-cockpit')).toContainText('PENDIENTE');
  await expect(page.locator('.home-cockpit')).toContainText('Cosechar');
  if(process.env.SHOT) await page.screenshot({path:process.env.SHOT});
  await page.reload();
  await expect(page.locator('.home-cockpit')).toContainText('PENDIENTE');
  assert.deepEqual(await tareas(),esperado,'al recargar no se duplican');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  // La reinspección de un caso reportado en otro equipo se cumple desde aquí.
  const cockpit=page.locator('.home-cockpit');
  await expect(cockpit).toContainText('Reinspeccionar');
  await expect(cockpit).toContainText('Reinspección tras contaminación (Moho Verde): el lote pasó a cuarentena');
  await page.goto(url+'?view=bitacora');
  await page.setViewportSize({width:1280,height:900});
  await page.locator('.sdp-lote[data-lote-id="CUAR"]').first().click();
  await page.getByRole('button',{name:/^(Registrar inspección|Inspeccionar)/}).first().click();
  const insp=page.getByRole('dialog',{name:'Registrar inspección'});
  await insp.getByRole('textbox').fill('sin manchas nuevas');
  await insp.getByRole('button',{name:'Guardar inspección'}).click();
  await expect.poll(tareas).toContain('CUAR reinspection done');
  assert.deepEqual(errores,[]);
  console.log('OK e2e/tareas-otro-equipo: tareas de lotes sincronizados, cumplidas en otro equipo cerradas y sin duplicados');
 }finally{
  if(browser)await browser.close();
  server.close();
 }
})().catch(err=>{console.error(err);process.exit(1);});
