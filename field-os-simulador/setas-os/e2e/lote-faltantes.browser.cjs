'use strict';
// Un lote planificado con faltantes quedaba bloqueado para siempre: aunque
// llegara la compra había que replanificarlo. Ahora la autorización dice qué
// falta y, cuando alcanza, avisa si deja corto a otro lote planificado.
// Ejecutar: node e2e/lote-faltantes.browser.cjs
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
   const lote=(id,codigo,extra)=>({id,codigo,especie:'Orellana Gris',estado:'planificado',fechaMezcla:'2026-12-30',fechaInoculacion:'2026-12-30',numBolsas:1,pesoHumedo:1,createdAt:'2026-12-29T12:00:00.000Z',recipeRef:{id:'r1'},...extra});
   localStorage.setItem('sdp_bit_lotes',JSON.stringify([
    lote('L1','FALTA-01',{ingredientLots:[{ingredientId:'paja_trigo',lotId:'p1',quantity:1,unidad:'kg'}],ingredientShortfalls:[{ingredientId:'paja_trigo',needed:2,available:1,missing:1,unidad:'kg'}],
     lifecycleEvents:[{id:'n1',seq:1,batchId:'L1',type:'batch_event',action:'note',operatorId:'o',at:'2026-12-31T01:30:00.000Z',payload:{nota:'nota de noche'}}]}),
    lote('L2','OTRO-01')]));
   localStorage.setItem('sdp_bit_bolsas',JSON.stringify([{id:'B1',loteId:'L1',codigo:'FALTA-01-B01',num:1,estado:'sana'}]));
   localStorage.setItem('sdp_bit_cosechas','[]');
   localStorage.setItem('sdp_lotes',JSON.stringify([{id:'p1',ingredienteId:'paja_trigo',activo:true,cantidadKgDisponible:1,unidad:'kg',fechaIngreso:'2026-12-01'}]));
   localStorage.setItem('sdp_inv_reservas',JSON.stringify([['L1',1],['L2',1.5]].map(([b,kg])=>({id:`RSV_${b}_paja_trigo`,batchId:b,ingredienteId:'paja_trigo',kg,status:'held'}))));
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=bitacora`);
  const ficha=page.locator('[data-testid="ux-v2-batch-detail-mobile"]');
  const dlg=page.getByRole('dialog',{name:'Autorizar ensayo controlado'});
  const abrir=async()=>{
   await page.locator('.app-rail-mobile [data-dest="lotes"]').click();
   await page.locator('.panel.sdp-lote[data-lote-id="L1"]').first().click();
   await ficha.waitFor({state:'visible'});
  };
  const preparar=async()=>{await ficha.getByRole('button',{name:/Preparar mezcla/i}).first().click();await dlg.waitFor({state:'visible'});};
  await abrir();
  // 01:30 UTC del 31 son las 8:30 p. m. del 30 en Tenjo.
  await expect(ficha.locator('.sdp-timeline')).toContainText('2026-12-30 20:30');
  await preparar();
  const autorizar=dlg.getByRole('button',{name:/Autorizar, descontar/});
  await expect(dlg.getByTestId('release-faltantes')).toContainText('1 kg de Paja de trigo');
  await expect(autorizar).toBeDisabled();
  if(process.env.SHOT_FALTA) await page.screenshot({path:process.env.SHOT_FALTA});

  // Llega la compra.
  await page.evaluate(()=>localStorage.setItem('sdp_lotes',JSON.stringify([...JSON.parse(localStorage.getItem('sdp_lotes')),{id:'p2',ingredienteId:'paja_trigo',activo:true,cantidadKgDisponible:2,unidad:'kg',fechaIngreso:'2026-12-20'}])));
  await page.reload();
  // Los 0,5 kg que quedan libres se reservan para el lote al que le faltaba.
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('sdp_inv_reservas')).map(r=>[r.batchId,r.kg]))).toEqual([['L1',1.5],['L2',1.5]]);
  await abrir();
  await preparar();
  await expect(dlg.getByTestId('release-faltantes')).toHaveCount(0);
  await expect(dlg.getByTestId('release-comprometidos')).toContainText('0,5 kg de Paja de trigo');
  await dlg.getByLabel('Equipo disponible').fill('Equipo de prueba');
  await dlg.getByLabel('Protocolo a ejecutar').fill('Protocolo de prueba');
  await dlg.getByLabel('Responsable que autoriza').fill('Operador');
  for(const c of await dlg.getByRole('checkbox').all()) await c.check();
  await autorizar.click();
  const leer=k=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'[]'),k);
  await expect.poll(async()=>(await leer('sdp_lotes')).map(l=>l.cantidadKgDisponible)).toEqual([0,1]);
  const l1=(await leer('sdp_bit_lotes')).find(l=>l.id==='L1');
  assert.deepEqual(l1.ingredientLots.map(a=>[a.lotId,a.quantity]),[['p1',1],['p2',1]]);
  assert.deepEqual(l1.ingredientShortfalls,[]);
  assert.ok(l1.lifecycleEvents.some(e=>e.action==='prepare_mix'));

  assert.deepEqual(errores,[]);
  console.log('OK e2e/lote-faltantes: la compra completa el lote y la autorización avisa de faltantes y reservas');
 }finally{
  if(browser)await browser.close();
  server.close();
 }
})().catch(err=>{console.error(err);process.exit(1);});
