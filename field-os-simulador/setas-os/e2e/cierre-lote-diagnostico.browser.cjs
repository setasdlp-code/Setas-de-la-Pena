'use strict';
// Cierre del lote y siguiente bolsa según las cosechas registradas, y rastro
// del diagnóstico por foto en la actividad.
// Ejecutar: node e2e/cierre-lote-diagnostico.browser.cjs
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
   localStorage.setItem('sdp_bit_lotes',JSON.stringify([lote('INC','fructificacion'),lote('MEZ','mezcla',{fechaInoculacion:null,lifecycleState:'mix_prepared'})]));
   localStorage.setItem('sdp_bit_bolsas',JSON.stringify([1,2,3,4].map(n=>({id:'INC-B0'+n,loteId:'INC',codigo:'INC-B0'+n,num:n,observaciones:n===3?'Condensación':'',estado:'sana',col25:null,col50:null,col100:null}))));
   localStorage.setItem('sdp_bit_cosechas','[]');
   localStorage.setItem('sdp_lotes','[]');
  });
  page.setDefaultTimeout(8000);
  await page.setViewportSize({width:1280,height:900});
  const leer=k=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'[]'),k);
  const lote=async id=>(await leer('sdp_bit_lotes')).find(l=>l.id===id);
  const abrir=async()=>{
   await page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=bitacora`);
   await page.locator('.sdp-lote[data-lote-id="INC"]').first().click();
  };
  const cosecha=page.getByRole('dialog',{name:'Registrar cosecha'});
  const registrar=async bolsa=>{
   await page.getByRole('button',{name:'+ Registrar cosecha'}).click();
   await expect(cosecha.locator('#harvest-bag')).toHaveValue(bolsa);
   await cosecha.locator('#harvest-weight').fill('100');
   await cosecha.getByRole('button',{name:'Guardar cosecha',exact:true}).click();
   await expect(cosecha).toHaveCount(0);
  };
  const cierre=page.getByRole('dialog',{name:'Finalizar lote'});
  const finalizar=async()=>{await abrir();await page.getByRole('button',{name:/Finalizar lote/i}).first().click();await expect(cierre).toBeVisible();};

  // Se propone la bolsa que falta, no siempre la primera.
  await abrir();
  await page.getByRole('button',{name:'Ver cosechas',exact:true}).click();
  await registrar('INC-B01');
  await registrar('INC-B02');
  await finalizar();
  await expect(cierre).toContainText('Quedan 2 bolsas sin ninguna cosecha registrada');
  await cierre.getByRole('button',{name:'Cancelar'}).click();

  // El diagnóstico por foto queda en la actividad; un estado desconocido no contamina.
  await page.evaluate(()=>{window.SetasAI={diagnoseContaminationImage:async()=>({patogeno:'Sin identificar',urgencia:'media',descripcion_visual:'Mancha',accion_recomendada:'Observar',estado_bolsa_sugerido:'contaminada | dudosa'})};});
  await page.getByRole('button',{name:'Registrar contaminación'}).first().click();
  await page.getByRole('button',{name:/Diagnosticar con Cámara/}).click();
  const diag=page.getByTestId('ai-contamination-diagnosis-modal');
  await diag.locator('select').nth(1).selectOption('INC-B04');
  await diag.locator('input[type=file]').setInputFiles({name:'m.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgo=','base64')});
  await diag.getByRole('button',{name:/Diagn/}).last().click();
  await diag.getByRole('button',{name:'Aplicar: INC-B04 pasa a Dudosa'}).click();
  await expect(diag).toHaveCount(0);
  assert.equal((await leer('sdp_bit_bolsas'))[3].estado,'dudosa');
  await expect.poll(async()=>(await lote('INC')).lifecycleEvents?.at(-1)?.payload?.nota).toBe('Diagnóstico por foto · Bolsa INC-B04: Sana → Dudosa. Sin identificar');
  await expect.poll(async()=>(await leer('sdp_bit_tasks')).filter(t=>t.type==='reinspection').length).toBe(1);

  // Con todas cosechadas, el cierre ya no avisa de bolsas pendientes.
  await abrir();
  await page.getByRole('button',{name:'Ver cosechas',exact:true}).click();
  await registrar('INC-B03');
  await registrar('INC-B04');
  await finalizar();
  await expect(cierre).not.toContainText('sin ninguna cosecha');
  assert.deepEqual(errores,[]);
  console.log('OK e2e/cierre-lote-diagnostico: bolsas pendientes según cosechas y diagnóstico en la actividad');
 }finally{
  if(browser)await browser.close();
  server.close();
 }
})().catch(err=>{console.error(err);process.exit(1);});
