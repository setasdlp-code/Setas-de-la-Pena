'use strict';
// Modales de views/ que reciben su estado de SimuladorShell por props: abren,
// responden a sus controles, cierran y devuelven el foco.
// SETAS_MODAL_DUMP=<archivo> guarda el HTML de cada estado para comparar dos versiones.
// Run: node e2e/shell-modals.browser.cjs
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const { launchOptions } = require('../chromium-path.cjs');
const root=path.resolve(process.env.SETAS_MODAL_ROOT||path.join(__dirname,'..'));
const TYPES={'.js':'application/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml'};
(async()=>{
 const server=http.createServer((req,res)=>{
  const file=path.resolve(root,`.${decodeURIComponent(new URL(req.url,'http://localhost').pathname)}`);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',TYPES[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch(launchOptions());
  const page=await browser.newPage({viewport:{width:1280,height:900},timezoneId:'America/Bogota'});
  const errors=[];const dump={};
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  await page.addInitScript(()=>localStorage.setItem('sdp_seeded','1'));
  const open=view=>page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=${view}`);
  const check=async(name,trigger)=>{
   const depth=await page.getByRole('dialog').count();
   await trigger.click();
   await expect(page.getByRole('dialog')).toHaveCount(depth+1);
   const dialog=page.getByRole('dialog').last();
   await expect(dialog).toBeVisible();
   dump[name]=[await dialog.innerHTML()];
   // Cada control cambia el estado del shell y el modal lo refleja sin perder el foco.
   const inputs=dialog.locator('input[type="number"]:not([disabled]),input[type="range"]:not([disabled])');
   for(let i=0;i<await inputs.count();i++){
    const input=inputs.nth(i);const before=await input.inputValue();
    await input.focus();await input.press('ArrowUp');
    if(await input.inputValue()===before)await input.press('ArrowDown');
    assert.notEqual(await input.inputValue(),before,`${name}: el control ${i} no responde`);
    await expect(input).toBeFocused();
    dump[name].push(await dialog.innerHTML());
   }
   await page.keyboard.press('Escape');
   await expect(page.getByRole('dialog')).toHaveCount(depth);
   await expect(trigger).toBeFocused();
   console.log(`PASS ${name}: abre, ${dump[name].length-1} controles responden, cierra y devuelve el foco.`);
  };
  await open('clima');
  await check('autoclave',page.getByTitle(/^Simulador de ciclo de autoclave/));
  await check('co-cultivo',page.getByTitle(/^Analizar compatibilidad de especies/));
  await check('poscosecha',page.getByTitle(/^Predicción de vida útil/));
  await check('esp32',page.getByTitle(/^Generar y descargar firmware/));
  assert.match(dump.esp32[0],/\nesp32:\n {2}board: esp32dev\n/,'la sangría del YAML cambió');
  await open('catalogo');
  await page.locator('.spp-card').first().click();
  await page.getByRole('button',{name:/Ver ficha completa/}).click();
  await check('cata',page.getByRole('button',{name:/Ficha de Cata/}).first());
  assert.deepEqual(errors,[]);
  if(process.env.SETAS_MODAL_DUMP)fs.writeFileSync(process.env.SETAS_MODAL_DUMP,JSON.stringify(dump));
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
