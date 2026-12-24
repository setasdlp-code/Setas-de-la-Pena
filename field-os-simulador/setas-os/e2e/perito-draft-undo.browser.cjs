'use strict';
// Deshacer devuelve el borrador completo (filas, contadores y por tanto la misma
// lista ordenada de sugerencias), nunca descarta lo escrito a mano y nunca cruza
// a otro borrador.
// Run: node e2e/perito-draft-undo.browser.cjs
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const root=path.resolve(__dirname,'..');

const LOTS=[
 ['aserrin_eucalipto',200,250],['salvado_trigo',40,1400],['retamo_espinoso',4,150],
 ['carbonato_calcio',5,900],['yeso',5,700],['aserrin_roble',200,400],
].map(([ingredienteId,kg,precio])=>({id:`L-${ingredienteId}`,compraId:'e2e',ingredienteId,cantidadKgTotal:kg,cantidadKgDisponible:kg,precioPorKgCOP:precio,fechaIngreso:'2026-10-01',activo:true}));
const BASE=[{id:'paja_trigo',p:97},{id:'borra_cafe',p:3}];

(async()=>{
 const server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=path.resolve(root,`.${pathname}`);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  let body=fs.readFileSync(file);
  if(pathname==='/__harness.html')body=body.toString().replace('<script src="simulador-app.js">','<script src="formulator-api.js"></script><script src="simulador-app.js">');
  res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':'application/octet-stream');res.end(body);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 const failures=[];
 try{
  browser=await chromium.launch({executablePath:process.env.SETAS_CHROMIUM_EXECUTABLE||undefined});

  const open=async()=>{
   const page=await browser.newPage({viewport:{width:1280,height:900}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
   await page.addInitScript(lots=>{
    localStorage.setItem('sdp_seeded','1');
    localStorage.setItem('setas_global_workmode','investigacion');
    localStorage.setItem('sdp_lotes',JSON.stringify(lots));
   },LOTS);
   await page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=formular`);
   await page.waitForFunction(()=>window.SetasFormulatorAPI?.adapterType()==='native');
   await page.selectOption('#form-species-context-select','p_ostreatus_gris');
   const panel=page.locator('#bl-perito');
   const getRecipe=()=>page.evaluate(()=>window.SetasFormulatorAPI.getRecipe().map(r=>({id:r.id,p:Number(r.p)})));
   const load=async recipe=>{await page.evaluate(r=>window.SetasFormulatorAPI.applyRecipe(r),recipe);await expect(panel.locator('.perito-item').first()).toBeAttached();};
   // Lista ordenada tal como la lee el operador, incluidas las notas de repetición.
   const suggestions=()=>panel.locator('.perito-item').allTextContents();
   const undoButton=panel.getByRole('button',{name:/^Deshacer \(\d+\)$/});
   const applySuggestion=async()=>{
    const before=await getRecipe();
    await panel.locator('button.pi-apply:enabled').first().evaluate(el=>el.click());
    await expect.poll(getRecipe).not.toEqual(before);
   };
   return {page,panel,errors,getRecipe,load,suggestions,undoButton,applySuggestion};
  };
  const scenario=async(name,fn)=>{
   const ctx=await open();
   try{await fn(ctx);assert.deepEqual(ctx.errors,[]);console.log(`PASS ${name}`);}
   catch(e){failures.push(name);console.log(`FAIL ${name}\n${String(e.message).split('\n').slice(0,14).join('\n')}`);}
   finally{await ctx.page.close();}
  };

  await scenario('(a) sugerencia y Deshacer dejan la misma lista ordenada de sugerencias',async({load,getRecipe,suggestions,undoButton,applySuggestion})=>{
   await load(BASE);
   const recipe=await getRecipe(),list=await suggestions();
   await applySuggestion();
   await undoButton.click();
   await expect.poll(getRecipe).toEqual(recipe);
   assert.deepEqual(await suggestions(),list);
  });

  await scenario('(b) dos ediciones y dos Deshacer restauran cada estado',async({load,getRecipe,suggestions,undoButton,applySuggestion})=>{
   await load(BASE);
   const r0=await getRecipe(),l0=await suggestions();
   await applySuggestion();
   const r1=await getRecipe(),l1=await suggestions();
   await applySuggestion();
   await expect(undoButton).toHaveText(/Deshacer \(2\)/);
   await undoButton.click();
   await expect.poll(getRecipe).toEqual(r1);
   assert.deepEqual(await suggestions(),l1);
   await undoButton.click();
   await expect.poll(getRecipe).toEqual(r0);
   assert.deepEqual(await suggestions(),l0);
   await expect(undoButton).toHaveCount(0);
  });

  await scenario('(c) un porcentaje escrito a mano no se descarta con Deshacer',async({page,load,getRecipe,undoButton,applySuggestion})=>{
   await load(BASE);
   await applySuggestion();
   const input=page.locator('input.rec-pct-input').first();
   await input.fill('41');
   const typed=await getRecipe();
   assert.equal(typed[0].p,41);
   await expect(undoButton).toHaveCount(0);
   assert.deepEqual(await getRecipe(),typed);
   // La siguiente edición registrada solo puede volver hasta lo escrito.
   await applySuggestion();
   await expect(undoButton).toHaveText(/Deshacer \(1\)/);
   await undoButton.click();
   await expect.poll(getRecipe).toEqual(typed);
   await expect(undoButton).toHaveCount(0);
  });

  await scenario('(d1) SetasFormulatorAPI.applyRecipe no deja Deshacer del borrador anterior',async({load,undoButton,applySuggestion})=>{
   await load(BASE);
   await applySuggestion();
   await expect(undoButton).toHaveCount(1);
   await load([{id:'guadua',p:70},{id:'borra_cafe',p:30}]);
   await expect(undoButton).toHaveCount(0);
   await load(BASE);
   await expect(undoButton).toHaveCount(0);
  });

  await scenario('(d2) importar JSON no deja Deshacer del borrador anterior',async({page,load,getRecipe,undoButton,applySuggestion})=>{
   await load(BASE);
   await applySuggestion();
   await expect(undoButton).toHaveCount(1);
   const chooser=page.waitForEvent('filechooser');
   await page.getByRole('button',{name:'Importar'}).evaluate(el=>el.click());
   await (await chooser).setFiles({name:'receta.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({especie:{key:'p_ostreatus_gris'},receta:[{id:'guadua',porcentaje:70},{id:'borra_cafe',porcentaje:30}]}))});
   await page.getByRole('button',{name:/^Confirmar$/}).click();
   await expect.poll(async()=>(await getRecipe()).map(r=>r.id).join()).toBe('guadua,borra_cafe');
   await expect(undoButton).toHaveCount(0);
  });

  await scenario('(d3) Formular con Stock no deja Deshacer del borrador anterior',async({page,load,getRecipe,undoButton,applySuggestion})=>{
   await load(BASE);
   await applySuggestion();
   await expect(undoButton).toHaveCount(1);
   const before=await getRecipe();
   await page.getByRole('button',{name:'Formular con Stock'}).evaluate(el=>el.click());
   await expect.poll(getRecipe,{timeout:20000}).not.toEqual(before);
   await expect(undoButton).toHaveCount(0);
  });

  await scenario('(e) Deshacer una edición posterior recupera el resumen de Auto-mejorar; ambos botones deshacen',async({panel,load,getRecipe,suggestions,undoButton,applySuggestion})=>{
   await load(BASE);
   const r0=await getRecipe(),l0=await suggestions();
   await panel.getByRole('button',{name:/Auto-mejorar/}).first().click();
   await panel.getByRole('button',{name:'Aplicar al borrador'}).click();
   const summary=panel.getByTestId('auto-improve-summary');
   await expect(summary).toHaveAttribute('data-steps',/^[1-9]\d*$/);
   const r1=await getRecipe(),text=await summary.textContent();
   await expect(undoButton).toHaveText(/Deshacer \(1\)/);
   await applySuggestion();
   await expect(summary).toHaveCount(0);
   await undoButton.click();
   await expect.poll(getRecipe).toEqual(r1);
   await expect(summary).toHaveText(text);
   await summary.getByRole('button',{name:'Deshacer Auto-mejorar'}).click();
   await expect.poll(getRecipe).toEqual(r0);
   assert.deepEqual(await suggestions(),l0);
   await expect(summary).toHaveCount(0);
   await expect(undoButton).toHaveCount(0);
  });

  await scenario('(f) balancear y aplicar la mezcla gradual son ediciones que se deshacen',async({page,panel,load,getRecipe,undoButton})=>{
   await load(BASE);
   const input=page.locator('input.rec-pct-input').first();
   await input.fill('90');
   const typed=await getRecipe();
   await page.getByTestId('formulator-next-action').first().evaluate(el=>el.click());
   await expect.poll(getRecipe).not.toEqual(typed);
   await expect(undoButton).toHaveText(/Deshacer \(1\)/);
   const balanced=await getRecipe();
   await panel.getByRole('button',{name:/Comparar/}).first().evaluate(el=>el.click());
   await page.getByRole('button',{name:/Aplicar en Mesa de Mezcla/}).click();
   await expect.poll(getRecipe).not.toEqual(balanced);
   await page.getByRole('button',{name:/^(Entendido|Aceptar|Cerrar|OK)$/}).first().click();
   await expect(undoButton).toHaveText(/Deshacer \(2\)/);
   await undoButton.click();
   await expect.poll(getRecipe).toEqual(balanced);
   await undoButton.click();
   await expect.poll(getRecipe).toEqual(typed);
  });

  assert.deepEqual(failures,[],`escenarios fallidos: ${failures.length}`);
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
