'use strict';
// Datos posibles en Bitácora: fecha y etapa de la cosecha, rastro del estado de
// cada bolsa y fechas de colonización tecleadas sin avisos a mitad de escritura.
// Ejecutar: node e2e/bitacora-datos-validos.browser.cjs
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
   localStorage.setItem('sdp_bit_lotes',JSON.stringify([lote('INC','incubacion'),lote('MEZ','mezcla',{fechaInoculacion:null,lifecycleState:'mix_prepared'})]));
   localStorage.setItem('sdp_bit_bolsas',JSON.stringify(['INC','MEZ'].map(l=>({id:l+'-B01',loteId:l,codigo:l+'-B01',num:1,estado:'sana',col25:null,col50:null,col100:null}))));
   localStorage.setItem('sdp_bit_cosechas','[]');
   localStorage.setItem('sdp_lotes','[]');
  });
  page.setDefaultTimeout(8000);
  await page.setViewportSize({width:1280,height:900});
  const leer=k=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'[]'),k);
  const lote=async id=>(await leer('sdp_bit_lotes')).find(l=>l.id===id);
  const abrir=async(id,boton)=>{
   await page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=bitacora`);
   await page.locator(`.sdp-lote[data-lote-id="${id}"]`).first().click();
   await page.getByRole('button',{name:boton,exact:true}).click();
  };
  const cosecha=page.getByRole('dialog',{name:'Registrar cosecha'});
  const guardar=cosecha.getByRole('button',{name:'Guardar cosecha',exact:true});

  // Tabla de bolsas: el cambio de estado queda en la actividad del lote.
  await abrir('INC','Ver tabla de bolsas');
  await page.getByLabel('Estado de la bolsa INC-B01').selectOption('dudosa');
  await expect.poll(async()=>(await lote('INC')).lifecycleEvents?.at(-1)?.payload?.nota).toBe('Bolsa INC-B01: Sana → Dudosa');
  await page.getByLabel('Estado de la bolsa INC-B01').selectOption('sana');

  // Fecha tecleada: se guarda completa, sin avisos intermedios.
  const col=page.getByLabel('Col 25% de la bolsa INC-B01');
  const guardada=async()=>(await leer('sdp_bit_bolsas')).find(b=>b.id==='INC-B01').col25;
  await col.focus();
  await page.keyboard.type('12102026');
  await expect.poll(guardada).toBe('2026-12-10');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  // Una fecha anterior a la inoculación se avisa y no reemplaza la guardada.
  await col.fill('2026-11-01');
  await expect(page.getByRole('dialog',{name:'Fecha inválida'})).toBeVisible();
  await page.getByRole('button',{name:'Aceptar'}).click();
  await expect(col).toHaveValue('2026-12-10');
  assert.equal(await guardada(),'2026-12-10');

  // Sin inoculación registrada se avisa, pero no se impide: hay ensayos sin esa fecha.
  await abrir('MEZ','Ver cosechas');
  await page.getByRole('button',{name:'+ Registrar cosecha'}).click();
  await expect(cosecha.getByTestId('harvest-sin-inocular')).toBeVisible();
  await expect(cosecha.getByTestId('harvest-avanza')).toHaveCount(0);
  await cosecha.getByRole('button',{name:'Cancelar',exact:true}).click();

  // En incubación: fecha imposible rechazada; la válida pasa el lote a fructificación.
  await abrir('INC','Ver cosechas');
  await page.getByRole('button',{name:'+ Registrar cosecha'}).click();
  await expect(cosecha.getByTestId('harvest-avanza')).toBeVisible();
  await expect(cosecha.getByTestId('harvest-sin-inocular')).toHaveCount(0);
  await cosecha.locator('#harvest-weight').fill('120');
  await cosecha.locator('#harvest-date').fill('2026-12-01');
  await guardar.click();
  await expect(cosecha.locator('#harvest-date-error')).toContainText('2026-12-02');
  if(process.env.SHOT_COSECHA) await page.screenshot({path:process.env.SHOT_COSECHA});
  await cosecha.locator('#harvest-date').fill('2026-12-20');
  await guardar.click();
  await expect(cosecha).toHaveCount(0);
  assert.equal((await leer('sdp_bit_cosechas')).length,1);
  const inc=await lote('INC');
  assert.equal(inc.estado,'fructificacion');
  assert.ok(inc.lifecycleEvents.some(ev=>JSON.stringify(ev).includes('Cosecha registrada')));
  assert.deepEqual(errores,[]);
  console.log('OK e2e/bitacora-datos-validos: fechas posibles, etapa al cosechar y rastro del estado de las bolsas');
 }finally{
  if(browser)await browser.close();
  server.close();
 }
})().catch(err=>{console.error(err);process.exit(1);});
