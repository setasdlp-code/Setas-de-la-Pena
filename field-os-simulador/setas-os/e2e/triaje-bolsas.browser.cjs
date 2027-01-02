'use strict';
// Triaje de contaminación: marca las bolsas elegidas, guarda la nota donde se
// lee, conserva el total del lote y no inventa el costo de la pérdida.
// Ejecutar: node e2e/triaje-bolsas.browser.cjs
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
   const lote=(id,estado,extra)=>({id,codigo:'COD-'+id,especie:'Orellana Gris',estado,fechaMezcla:'2026-12-01',fechaInoculacion:'2026-12-02',numBolsas:4,createdAt:'2026-12-01T12:00:00.000Z',...extra});
   localStorage.setItem('sdp_bit_lotes',JSON.stringify([lote('INC','incubacion'),lote('MEZ','mezcla',{fechaInoculacion:null,lifecycleState:'mix_prepared'})]));
   localStorage.setItem('sdp_bit_bolsas',JSON.stringify([1,2,3,4].map(n=>({id:'INC-B0'+n,loteId:'INC',codigo:'INC-B0'+n,num:n,observaciones:n===3?'Condensación':'',estado:'sana',col25:null,col50:null,col100:null}))));
   localStorage.setItem('sdp_bit_cosechas','[]');
   localStorage.setItem('sdp_lotes','[]');
  });
  page.setDefaultTimeout(8000);
  await page.setViewportSize({width:1280,height:900});
  const leer=k=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'[]'),k);
  const lote=async id=>(await leer('sdp_bit_lotes')).find(l=>l.id===id);
  const triaje=page.getByTestId('biosecurity-triage-modal');
  const confirmar=triaje.getByRole('button',{name:/Confirmar/});
  const abrir=async()=>{
   await page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=bitacora`);
   await page.locator('.sdp-lote[data-lote-id="INC"]').first().click();
   await page.getByRole('button',{name:'Registrar contaminación'}).first().click();
  };
  const estados=async()=>(await leer('sdp_bit_bolsas')).map(b=>b.estado);

  // Sin elegir bolsa no se escribe nada.
  await abrir();
  await confirmar.click();
  await expect(triaje.getByRole('alert')).toContainText('Seleccionar las bolsas');
  assert.deepEqual(await estados(),['sana','sana','sana','sana']);

  await triaje.getByRole('checkbox',{name:'Bolsa INC-B03'}).check();
  await expect(triaje.getByRole('alert')).toHaveCount(0);
  await expect(triaje).toContainText('Sin costo registrado');
  await triaje.getByPlaceholder(/Detalles sobre olor/).fill('mancha verde');
  if(process.env.SHOT_TRIAJE) await page.screenshot({path:process.env.SHOT_TRIAJE+'-escritorio.png'});
  await page.setViewportSize({width:360,height:780});
  assert.ok(await triaje.evaluate(el=>el.scrollWidth<=el.clientWidth),'el triaje desborda a 360 px');
  const caja=page.getByRole('dialog',{name:/Triaje de Bioseguridad/});
  assert.ok(await caja.evaluate(el=>el.scrollWidth<=el.clientWidth),'el contenido se sale del diálogo a 360 px');
  assert.ok((await triaje.locator('.triage-bags label').first().boundingBox()).height>=48);
  if(process.env.SHOT_TRIAJE) await page.screenshot({path:process.env.SHOT_TRIAJE+'-movil.png'});
  await page.setViewportSize({width:1280,height:900});
  await confirmar.click();
  await expect(page.getByRole('dialog',{name:'Bioseguridad Aplicada'})).toContainText('INC-B03');
  await expect(page.getByRole('dialog',{name:'Bioseguridad Aplicada'})).toContainText('Reinspección en Hoy');
  const reins=async()=>(await leer('sdp_bit_tasks')).filter(t=>t.type==='reinspection');
  await expect.poll(async()=>(await reins()).map(t=>[t.objectId,t.status])).toEqual([['INC','pending']]);
  assert.deepEqual(await estados(),['sana','sana','contaminada','sana']);
  const b03=(await leer('sdp_bit_bolsas'))[2];
  assert.match(b03.observaciones,/^Condensación · .*Moho Verde: bolsas retiradas.*mancha verde$/);
  const l=await lote('INC');
  assert.equal(l.numBolsas,4);
  const ev=l.lifecycleEvents.find(e=>e.type==='contamination_incident');
  assert.deepEqual(ev.bagCodes,['INC-B03']);
  assert.equal(ev.lossCostCop,null);

  // La nota se lee en la tabla y un segundo reporte solo ofrece las bolsas sanas.
  await page.getByRole('button',{name:'Aceptar'}).click();
  await page.getByRole('button',{name:'Ver tabla de bolsas',exact:true}).click();
  await expect(page.getByLabel('Observaciones de la bolsa INC-B03')).toHaveValue(/mancha verde/);
  await abrir();
  await expect(triaje.getByRole('checkbox')).toHaveCount(3);
  await expect(triaje.getByRole('checkbox',{name:'Bolsa INC-B03'})).toHaveCount(0);
  assert.deepEqual(errores,[]);
  console.log('OK e2e/triaje-bolsas: marca las bolsas elegidas, conserva notas y total, sin costo inventado');
 }finally{
  if(browser)await browser.close();
  server.close();
 }
})().catch(err=>{console.error(err);process.exit(1);});
