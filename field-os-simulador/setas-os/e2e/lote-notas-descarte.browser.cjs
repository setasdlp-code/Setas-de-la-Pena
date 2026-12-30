'use strict';
// Nota de campo, problema y descarte desde la ficha del lote. Los dos primeros
// caían en un aviso genérico y no guardaban nada; descartar, que es definitivo,
// se ejecutaba al primer toque y sin motivo.
// Ejecutar: node e2e/lote-notas-descarte.browser.cjs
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
  // El rol sale de usuarios/{uid}.rol: descartar exige producción o dirección.
  await page.route('**/vendor/firebase/firebase-firestore.js',route=>route.fulfill({contentType:'application/javascript',
   body:"export const doc=()=>({});export const getDoc=async()=>({exists:()=>true,data:()=>({rol:'produccion'})});"}));
  await page.addInitScript(()=>{
   window.SetasFirebase={app:{options:{projectId:'e2e'}},db:{},auth:{currentUser:{uid:'op',getIdToken:async()=>'t'}}};
   if(localStorage.getItem('sdp_seeded')) return;
   localStorage.setItem('sdp_seeded','1');
   localStorage.setItem('setas_global_workmode','produccion');
   localStorage.setItem('sdp_bit_lotes',JSON.stringify([{id:'L1',codigo:'NOTA-01',especie:'Orellana Gris',estado:'planificado',fechaMezcla:'2026-12-30',fechaInoculacion:'2026-12-30',numBolsas:1,pesoHumedo:1,createdAt:'2026-12-29T12:00:00.000Z'}]));
   localStorage.setItem('sdp_bit_bolsas',JSON.stringify([{id:'B1',loteId:'L1',codigo:'NOTA-01-B01',num:1,estado:'sana'}]));
   localStorage.setItem('sdp_bit_cosechas','[]');
   localStorage.setItem('sdp_inv_reservas',JSON.stringify([{id:'RSV_L1_yeso',batchId:'L1',ingredienteId:'yeso',kg:1,status:'held'}]));
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=bitacora`);
  const abrir=async()=>{
   await page.locator('.app-rail-mobile [data-dest="lotes"]').click();
   await page.locator('.panel.sdp-lote[data-lote-id="L1"]').first().click();
   await page.locator('[data-testid="ux-v2-batch-detail-mobile"]').waitFor({state:'visible'});
  };
  await abrir();
  const ficha=page.locator('[data-testid="ux-v2-batch-detail-mobile"]');
  const eventos=()=>page.evaluate(()=>(JSON.parse(localStorage.getItem('sdp_bit_lotes'))[0].lifecycleEvents||[]).map(e=>[e.action,e.type,e.payload||{},e.reason||null]));
  await expect(ficha).not.toContainText('Mezcla preparada');

  await ficha.getByRole('button',{name:'Nota de campo',exact:true}).click();
  const nota=page.getByRole('dialog',{name:'Nota de campo'});
  await expect(nota.getByRole('button',{name:'Guardar nota'})).toBeDisabled();
  await nota.getByLabel(/Nota/).fill('Bolsas en el estante 2');
  await nota.getByRole('button',{name:'Guardar nota'}).click();
  await expect(ficha.locator('.sdp-timeline')).toContainText('Bolsas en el estante 2');
  assert.deepEqual((await eventos()).map(e=>[e[0],e[2].nota]),[['note','Bolsas en el estante 2']]);

  // Descartar: cancelar no cambia nada, y sin motivo no se puede confirmar.
  const descartar=ficha.getByRole('button',{name:'Descartar lote',exact:true});
  await descartar.click();
  const dlg=page.getByRole('dialog',{name:'Descartar lote'});
  await expect(dlg).toContainText('NOTA-01 queda descartado y no se puede reactivar');
  await expect(dlg).toContainText('insumos reservados vuelven a estar disponibles');
  await expect(dlg.getByRole('button',{name:'Descartar lote'})).toBeDisabled();
  if(process.env.SHOT_DESCARTE) await page.screenshot({path:process.env.SHOT_DESCARTE});
  await dlg.getByRole('button',{name:'Cancelar'}).click();
  assert.equal((await eventos()).length,1,'cancelar no registra nada');
  await descartar.click();
  await dlg.getByLabel('Motivo del descarte').fill('Mezcla con exceso de agua');
  await dlg.getByRole('button',{name:'Descartar lote'}).click();
  await expect.poll(async()=>JSON.stringify((await eventos()).slice(1))).toContain('Mezcla con exceso de agua');

  assert.deepEqual(errores,[]);
  console.log('OK e2e/lote-notas-descarte: la nota se guarda y se ve; descartar pide motivo y se puede cancelar');
 }finally{
  if(browser)await browser.close();
  server.close();
 }
})().catch(err=>{console.error(err);process.exit(1);});
