'use strict';
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const { launchOptions } = require('../chromium-path.cjs');
const root=path.resolve(__dirname,'..');
(async()=>{
 const server=http.createServer((req,res)=>{
  const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':'application/octet-stream');res.end(fs.readFileSync(file));
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch(launchOptions());
  for(const [width,height] of [[1366,900],[390,844],[320,568]]){
   const context=await browser.newContext({viewport:{width,height}});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
   await page.addInitScript(()=>{
    localStorage.setItem('sdp_seeded','1');localStorage.setItem('setas_global_workmode','investigacion');localStorage.setItem('sdp_lotes','[]');
    localStorage.setItem('setas_formulator_draft_v1',JSON.stringify({version:1,recipe:[{id:'paja_trigo',p:80},{id:'salvado_trigo',p:20}],sKey:'p_ostreatus_gris',hasPickedSpecies:true,lockedIds:[]}));
   });
   await page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=formular`);
   const heading=page.locator('.formulator-heading');
   const name=page.getByRole('textbox',{name:'Nombre de la receta'});
   const readDraft=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('setas_formulator_draft_v1')));
   await expect(heading).toContainText('Recuperado');
   await page.evaluate(()=>{
     const write=Storage.prototype.setItem;
     Storage.prototype.setItem=function(k,v){
       if(k===window.failKey) throw new DOMException('Sin espacio','QuotaExceededError');
       // Production's model bridge enriches the first saved row during setItem.
       if(k==='setas_v6'){
         const rows=JSON.parse(v);
         rows[0].modelSnapshot={source:'fixture'};
         v=JSON.stringify(rows);
       }
       write.call(this,k,v);
     };
     window.failKey='setas_formulator_draft_v1';
   });
   await name.fill('Primer lote');
   await expect(heading).toContainText('Autoguardado en pausa');
   assert.notEqual((await readDraft()).saveName,'Primer lote');
   await page.evaluate(()=>window.failKey='setas_v6');
   await heading.getByText('Reintentar guardado').click();
   await expect(heading).toContainText('Guardado en este navegador');
   assert.equal((await readDraft()).saveName,'Primer lote');
   const download=page.waitForEvent('download');
   await heading.getByText('Descargar borrador').click();
   const copy=fs.readFileSync(await (await download).path());
   await name.fill('Otra versión');
   await heading.locator('input').setInputFiles({name:'copia.json',mimeType:'application/json',buffer:copy});
   await page.getByRole('button',{name:'Restaurar copia'}).click();
   await expect(name).toHaveValue('Primer lote');
   const save=page.locator('.sbar .sbtn');
   await save.click({timeout:4000});
   await expect(page.getByText('No se guardó el cambio en el Recetario')).toBeVisible();
   await expect(name).toHaveValue('Primer lote');
   assert.equal(await page.evaluate(()=>localStorage.getItem('setas_v6')),null);
   await page.keyboard.press('Escape');
   await page.evaluate(()=>window.failKey=null);
   await save.click({timeout:4000});
   await expect(name).toHaveValue('');
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('setas_v6'))[0].name),'Primer lote');
   if(width===1366){
     await name.fill('Segunda copia');
     await name.press('Enter');
     await expect(name).toHaveValue('');
     assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('setas_v6'))[1].modelSnapshot.source),'fixture');
   }
   const other=await page.context().newPage();
   await other.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
   await other.goto(page.url());
   await other.getByRole('textbox',{name:'Nombre de la receta'}).fill('Segunda pestaña');
   await expect(heading).toContainText('Otra pestaña');
   await name.fill('Sin sobrescribir');
   assert.equal((await readDraft()).saveName,'Segunda pestaña');
   assert.ok(await heading.evaluate(el=>el.scrollWidth<=el.clientWidth));
   if(width===1366){
     await other.evaluate(()=>localStorage.setItem('setas_v6','[]'));
     await save.click();
     await expect(page.getByText(/El Recetario cambió/)).toBeVisible();
     assert.equal(await page.evaluate(()=>localStorage.getItem('setas_v6')),'[]');
     await other.evaluate(()=>localStorage.setItem('setas_formulator_draft_v1','{broken'));
     await other.reload();
     await expect(other.locator('.formulator-heading')).toContainText('incompatible');
     assert.equal(await other.evaluate(()=>localStorage.getItem('setas_formulator_draft_v1')),'{broken');
   }
   assert.deepEqual(errors,[]);
   await page.context().close();
   console.log('PASS draft recovery and recipe persistence',width);
  }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
