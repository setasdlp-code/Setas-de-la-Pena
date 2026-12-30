'use strict';
// Registro del lote 1 para medir al Perito, con la receta aprobada (30 × 2 kg):
// planificar, anotar los pesos reales, cerrar sin cosechas, confirmar
// rendimiento cero y leer el informe desde un respaldo. Datos sintéticos.
// Ejecutar: node e2e/lot-measurement.browser.cjs
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const { launchOptions } = require('../chromium-path.cjs');
const {buildReport}=require('../perito-lot-report.js');
const root=path.resolve(__dirname,'..');
const RECETA=require('../substrate-catalog.js').PRESETS.shiitake_microlote_pellets_v1.i;
const INSUMOS=[...RECETA.map(r=>r.id),'spawn_grano','bolsa_pp_plana','bolsa_unicorn_microfiltro'];

(async()=>{
 const server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=path.resolve(root,`.${pathname}`);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  let body=fs.readFileSync(file);
  if(pathname==='/__harness.html')body=body.toString().replace('<script src="simulador-app.js">','<script src="formulator-api.js"></script><script src="simulador-app.js">');
  res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':'application/octet-stream');
  res.end(body);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch(launchOptions());
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  const errores=[];page.on('pageerror',e=>errores.push(e.message));
  await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
  await page.addInitScript(insumos=>{
   if(sessionStorage.getItem('fc_seeded')) return;
   sessionStorage.setItem('fc_seeded','1');
   localStorage.setItem('sdp_seeded','1');
   localStorage.setItem('sdp_lotes',JSON.stringify(insumos.map((id,i)=>({id:'fx-'+i,ingredienteId:id,activo:true,cantidadKgDisponible:200,
     unidad:id.startsWith('bolsa')?'ud':'kg',fechaIngreso:'2026-01-0'+(i+1),precioKg:2000}))));
   ['sdp_bit_lotes','sdp_bit_bolsas','sdp_bit_cosechas','sdp_inv_reservas'].forEach(k=>localStorage.setItem(k,'[]'));
   localStorage.setItem('setas_global_workmode','produccion');
  },INSUMOS);
  const url=`http://127.0.0.1:${server.address().port}/__harness.html?view=formular`;
  await page.goto(url);
  await page.waitForFunction(()=>window.SetasFormulatorAPI&&window.SetasFormulatorAPI.adapterType()==='native'&&window.SetasEbForecast);
  await page.selectOption('#form-species-context-select','shiitake');
  await page.evaluate(r=>window.SetasFormulatorAPI.applyRecipe(r),RECETA);

  const navegar=async v=>{await page.evaluate(v=>{window.SetasOSNavigation.navigate(window,v);window.dispatchEvent(new PopStateEvent('popstate'));},v);};
  await navegar('produccion');
  await page.locator('#prod-bags').fill('30');
  await page.locator('#prod-kg').fill('2');
  await page.locator('#prod-h').fill('60');
  await page.getByRole('button',{name:/Planificar lote/}).click();
  await page.getByRole('dialog',{name:'Planificar lote',exact:true}).getByRole('button',{name:/Confirmar y reservar/}).click();
  const leer=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('sdp_bit_lotes')||'[]')[0]);
  await expect.poll(async()=>!!(await leer())).toBe(true);
  assert.ok(Math.abs((await leer()).peseSeco-24)<0.001);
  const abrir=async()=>{
   await navegar('bitacora');
   const ok=page.locator('.inv-modal-bg').getByRole('button',{name:/^(Aceptar|Entendido|Cerrar)$/i});
   if(await ok.count()) await ok.first().click();
   const card=page.locator('.panel.sdp-lote[data-lote-id]').first();
   if(await card.count()) await card.click();
   const panel=page.getByTestId('lot-measurement').first();
   await expect(panel).toBeVisible();
   return panel;
  };
  let panel=await abrir();
  await expect(panel).toHaveAttribute('data-category','B');
  await expect(panel.locator('[data-step=forecast]')).toHaveAttribute('data-done','true');
  await expect(panel.locator('[data-step=dry-mass]')).toHaveAttribute('data-done','false');
  await panel.getByRole('button',{name:'Registrar pesos de la mezcla'}).click();
  let dlg=page.getByRole('dialog',{name:'Pesos reales de la mezcla'});
  // Sin pesos no guarda nada.
  await dlg.getByRole('button',{name:'Guardar pesos'}).click();
  await expect(dlg.getByRole('alert')).toContainText('Campo obligatorio');
  assert.ok(Math.abs((await leer()).peseSeco-24)<0.001);
  for(const [i,kg] of ['20','5','0.24'].entries()) await dlg.getByLabel('Peso (kg)').nth(i).fill(kg);
  await expect(dlg.getByTestId('dry-mass-preview')).toContainText('planeada: 24 kg');
  if(process.env.SHOTS) await page.screenshot({path:process.env.SHOTS+'/pesos.png'});
  await dlg.getByRole('button',{name:'Guardar pesos'}).click();
  await expect(dlg).toHaveCount(0);
  await expect(panel.locator('[data-step=dry-mass]')).toHaveAttribute('data-done','true');
  const pesado=await leer();
  assert.equal(pesado.dryWeightProvenance,'weighed-moisture-assumed');
  assert.ok(Math.abs(pesado.masaSecaRegistro.plannedDryKg-24)<0.001);
  assert.ok(pesado.forecastSnapshot,'el pronóstico debe seguir en el lote');

  // Cierre sin cosechas, en teléfono: el cero no se deduce, se confirma.
  await page.evaluate(()=>localStorage.setItem('sdp_bit_lotes',JSON.stringify(JSON.parse(localStorage.getItem('sdp_bit_lotes')).map(l=>({...l,estado:'cerrado'})))));
  await page.setViewportSize({width:390,height:844});
  await page.reload();
  await page.waitForFunction(()=>window.SetasEbForecast&&window.SetasOSNavigation);
  panel=await abrir();
  await expect(panel).toHaveAttribute('data-category','C');
  const sources=page.getByTestId('ux-v2-batch-detail-mobile').getByTestId('catalog-review');
  await sources.locator('summary').first().click();
  await sources.locator('summary').filter({hasText:/Weber Hickory/}).click();
  await expect(sources).toContainText('Sin fecha de verificación');
  assert.ok(await sources.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'desborde de las referencias en móvil');
  await sources.locator('summary').first().click();
  if(process.env.SHOTS){await panel.scrollIntoViewIfNeeded();await page.screenshot({path:process.env.SHOTS+'/panel-tel.png'});}
  const caja=await panel.boundingBox();
  assert.ok(caja.x>=0&&caja.x+caja.width<=390,'el panel se sale de la pantalla');
  await panel.getByRole('button',{name:'Confirmar que no produjo'}).click();
  dlg=page.getByRole('dialog',{name:'Confirmar rendimiento cero'});
  await dlg.getByRole('button',{name:'Confirmar que no produjo'}).click();
  await expect(dlg.getByRole('alert')).toContainText('Indica el motivo');
  await dlg.getByLabel('Motivo').fill('todas las bolsas contaminadas');
  await dlg.getByRole('button',{name:'Confirmar que no produjo'}).click();
  await expect(panel).toHaveAttribute('data-category','D');

  // El respaldo de la app alimenta el informe tal cual.
  const respaldo=await page.evaluate(()=>window.SetasPrototype.backup(localStorage));
  const {extractBitacora}=require('../build-ground-truth-corpus.js');
  const informe=buildReport(extractBitacora(respaldo,'respaldo'));
  assert.equal(informe.lots[0].actualEB,0);
  assert.deepEqual(informe.lots[0].missing,[]);
  assert.deepEqual(errores,[]);
  console.log('OK e2e/lot-measurement: pesos, cierre, cero confirmado e informe');
 }finally{
  if(browser)await browser.close();
  server.close();
 }
})().catch(err=>{console.error(err);process.exit(1);});
