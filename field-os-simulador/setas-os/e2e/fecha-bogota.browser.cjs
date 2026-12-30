'use strict';
// Lo que se registra de noche en Tenjo lleva la fecha de ese día. En UTC ya es
// mañana desde las 7 p. m.; aquí el reloj marca las 8:30 p. m. del 30.
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const { launchOptions } = require('../chromium-path.cjs');
const root=path.resolve(__dirname,'..');
const HOY='2026-12-30';

(async()=>{
 const server=http.createServer((req,res)=>{
  const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',({'.js':'application/javascript','.css':'text/css','.html':'text/html'})[path.extname(file)]||'application/octet-stream');
  res.end(fs.readFileSync(file));
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  browser=await chromium.launch(launchOptions());
  const page=await browser.newPage({viewport:{width:1366,height:900},timezoneId:'America/Bogota'});
  page.setDefaultTimeout(30000);page.setDefaultNavigationTimeout(90000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.clock.setFixedTime(new Date('2026-12-31T01:30:00Z'));
  await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  await page.addInitScript(()=>{
   if(localStorage.getItem('sdp_seeded')) return;
   const set=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
   localStorage.setItem('sdp_seeded','1');
   set('sdp_lotes',[{id:'yeso',compraId:'e2e',ingredienteId:'yeso',cantidadKgTotal:2,cantidadKgDisponible:2,precioPorKgCOP:700,fechaIngreso:'2026-10-01',activo:true}]);
   set('sdp_bit_lotes',[{id:'L1',codigo:'SDP-261101-SHI-R01',especie:'Shiitake',estado:'fructificacion',numBolsas:1,fechaInoculacion:'2026-11-01',createdAt:'2026-11-01T10:00:00.000Z'}]);
   set('sdp_bit_bolsas',[{id:'B1',loteId:'L1',codigo:'SDP-261101-SHI-R01-B01',estado:'sana'}]);
   set('sdp_bit_cosechas',[]);
  });
  const base=`http://127.0.0.1:${server.address().port}/__harness.html?view=`;
  const read=key=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'[]'),key);

  await page.goto(base+'inventario');
  await page.locator('.inventory-stock-table tbody tr').filter({hasText:'Yeso'}).getByRole('button',{name:/Editar/}).click();
  await page.locator('select[name="stockCount-yeso"]').selectOption('conteo');
  await page.getByRole('button',{name:/^Guardar cambios de/}).click();
  assert.equal((await read('sdp_movimientos'))[0].fecha,HOY,'fecha del conteo');
  await page.getByRole('button',{name:/Agregar ingrediente al stock/}).click();
  await page.locator('select[name="newStockIngredient"]').selectOption('yeso');
  await page.locator('input[name="newStockKg"]').fill('1');
  await page.getByRole('button',{name:'Guardar',exact:true}).click();
  assert.equal((await read('sdp_lotes')).at(-1).fechaIngreso,HOY,'fecha de ingreso del stock');

  await page.goto(base+'bitacora');
  await page.locator('.sdp-lote').filter({has:page.getByText('SDP-261101-SHI-R01',{exact:true})}).first().click();
  await page.getByRole('button',{name:'Ver tabla de bolsas',exact:true}).click();
  await page.getByRole('button',{name:/Registrar cosecha para la bolsa/}).first().click();
  await expect(page.getByRole('dialog',{name:'Registrar cosecha',exact:true}).locator('input[type="date"]')).toHaveValue(HOY);

  // Abrir y cancelar no deja la fecha pegada para el día siguiente; un peso ya
  // escrito sí se conserva.
  const dialogo=page.getByRole('dialog',{name:'Registrar cosecha',exact:true});
  const abrir=()=>page.getByRole('button',{name:/Registrar cosecha para la bolsa/}).first().click();
  await dialogo.getByRole('button',{name:'Cancelar',exact:true}).click();
  await page.clock.setFixedTime(new Date('2027-01-01T01:30:00Z'));
  await abrir();
  await expect(dialogo.locator('input[type="date"]')).toHaveValue('2026-12-31');
  await dialogo.getByLabel('Peso fresco (g)',{exact:true}).fill('430');
  await dialogo.getByRole('button',{name:'Cancelar',exact:true}).click();
  await abrir();
  await expect(dialogo.getByLabel('Peso fresco (g)',{exact:true})).toHaveValue('430');
  assert.deepEqual(errors,[]);
  console.log('PASS fecha de Bogotá: conteo, ingreso de stock y cosecha registrados de noche llevan la fecha del día.');
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});
