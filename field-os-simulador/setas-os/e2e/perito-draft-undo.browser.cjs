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
const { launchOptions } = require('../chromium-path.cjs');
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
  browser=await chromium.launch(launchOptions());

  const open=async({saved=[],width=1280}={})=>{
   const page=await browser.newPage({viewport:{width,height:900}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
   await page.addInitScript(({lots,saved})=>{
    if(saved.length) localStorage.setItem('setas_v6',JSON.stringify(saved));
    localStorage.setItem('sdp_seeded','1');
    localStorage.setItem('setas_global_workmode','investigacion');
    localStorage.setItem('sdp_lotes',JSON.stringify(lots));
   },{lots:LOTS,saved});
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
   const dialog=page.getByRole('dialog',{name:'Reemplazar borrador',exact:true});
   const confirmButton=dialog.getByRole('button',{name:'Reemplazar borrador',exact:true});
   const species=()=>page.locator('#form-species-context-select').inputValue();
   const mesa=()=>page.locator('#formular-tab-mesa').evaluate(el=>el.click());
   // Aviso completo: cancelar no toca nada; confirmar reemplaza y corta Deshacer.
   const gate=async(trigger,{afterCancel=async()=>{},afterConfirm=mesa}={})=>{
    await load(BASE);
    await applySuggestion();
    await expect(undoButton).toHaveCount(1);
    const before=await getRecipe(),sp=await species();
    const button=await trigger();
    await button.evaluate(el=>el.click());
    await expect(dialog).toContainText('No se podrá deshacer: el historial de este borrador termina.');
    await expect(dialog.locator('li[data-ingredient-id]').first()).toBeVisible();
    assert.deepEqual(await getRecipe(),before,'no se reemplaza antes de confirmar');
    await dialog.getByRole('button',{name:'Cancelar'}).click();
    await expect(dialog).toHaveCount(0);
    await afterCancel(button);
    assert.deepEqual(await getRecipe(),before);
    await mesa();
    assert.equal(await species(),sp);
    await expect(undoButton).toHaveCount(1);
    await (await trigger()).evaluate(el=>el.click());
    await confirmButton.click();
    await expect(dialog).toHaveCount(0);
    await afterConfirm();
    await expect.poll(getRecipe).not.toEqual(before);
    await expect(undoButton).toHaveCount(0);
   };
   return {page,panel,errors,getRecipe,load,suggestions,undoButton,applySuggestion,dialog,confirmButton,species,mesa,gate};
  };
  const scenario=async(name,fn,options)=>{
   const ctx=await open(options);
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
   await page.getByRole('dialog',{name:'Reemplazar borrador'}).getByRole('button',{name:'Reemplazar borrador'}).click();
   await expect.poll(async()=>(await getRecipe()).map(r=>r.id).join()).toBe('guadua,borra_cafe');
   await expect(undoButton).toHaveCount(0);
  });

  await scenario('(d3) Formular con Stock no deja Deshacer del borrador anterior',async({page,load,getRecipe,undoButton,applySuggestion})=>{
   await load(BASE);
   await applySuggestion();
   await expect(undoButton).toHaveCount(1);
   const before=await getRecipe();
   await page.getByRole('button',{name:'Formular con Stock'}).evaluate(el=>el.click());
   const dialog=page.getByRole('dialog',{name:'Reemplazar borrador'});
   await expect(dialog).toBeVisible({timeout:20000});
   // El aviso de éxito llega solo después de confirmar.
   await expect(page.getByText('Receta formulada con stock de bodega')).toHaveCount(0);
   assert.deepEqual(await getRecipe(),before);
   await dialog.getByRole('button',{name:'Reemplazar borrador'}).click();
   await expect(page.getByText('Receta formulada con stock de bodega')).toBeVisible();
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
   // El diff se lee antes del botón que aplica.
   const changes=page.getByTestId('morph-changes');
   await expect(changes.locator('li[data-ingredient-id]').first()).toContainText('→');
   assert.ok(await changes.evaluate(el=>Boolean(el.querySelector('ul').compareDocumentPosition(el.querySelector('button'))&Node.DOCUMENT_POSITION_FOLLOWING)));
   await page.getByRole('button',{name:/Aplicar en Mesa de Mezcla/}).click();
   await expect.poll(getRecipe).not.toEqual(balanced);
   await page.getByRole('button',{name:/^(Entendido|Aceptar|Cerrar|OK)$/}).first().click();
   await expect(undoButton).toHaveText(/Deshacer \(2\)/);
   await undoButton.click();
   await expect.poll(getRecipe).toEqual(balanced);
   await undoButton.click();
   await expect.poll(getRecipe).toEqual(typed);
  });


  const SAVED=(extra={})=>({id:1,recipeId:'R-1',version:1,name:'Guardada E2E',sKey:'p_ostreatus_gris',date:'2026-12-01',recipe:[{id:'guadua',p:70},{id:'borra_cafe',p:30}],...extra});
  const goView=(page,view)=>page.evaluate(v=>{window.SetasOSNavigation.navigate(window,v);window.dispatchEvent(new PopStateEvent('popstate'));},view);
  const recetario=async page=>{
   await goView(page,'catalogo');
   return page.locator('[data-recipe-id="1"]').getByRole('button',{name:'Cargar',exact:true});
  };

  await scenario('(g1) «Usar esta receta» avisa, solo con teclado y sin perder el foco',async c=>{
   const {page,dialog,confirmButton,getRecipe,load,gate}=c;
   const trigger=async()=>{
    const best=page.getByTestId('best-bodega-panel');
    await best.evaluate(el=>{el.open=true;});
    return best.getByTestId('best-pick-use').first();
   };
   await gate(trigger);
   await load(BASE);
   const button=await trigger();
   await button.focus();
   await page.keyboard.press('Enter');
   await expect(dialog.getByRole('button',{name:'Cancelar'})).toBeFocused();
   await page.keyboard.press('Escape');
   await expect(dialog).toHaveCount(0);
   await expect(button).toBeFocused();
   assert.deepEqual(await getRecipe(),BASE);
   await page.keyboard.press('Enter');
   await page.keyboard.press('Tab');
   await expect(confirmButton).toBeFocused();
   await page.keyboard.press('Enter');
   await expect.poll(getRecipe).not.toEqual(BASE);
   await expect.poll(()=>page.evaluate(()=>document.activeElement===document.body)).toBe(false);
  });

  await scenario('(g2) el generador avisa en «Cargar en Mesa» y en «Planificar lote»',async({page,gate,load,getRecipe,applySuggestion,dialog,confirmButton,undoButton,mesa})=>{
   const calculate=name=>async()=>{
    await page.locator('#formular-tab-generador').evaluate(el=>el.click());
    const panel=page.locator('#gen-panel');
    const button=panel.getByRole('button',{name,exact:name==='Cargar en Mesa'}).and(panel.locator(':enabled')).first();
    if(!await button.count()) await panel.getByRole('button',{name:'Calcular',exact:true}).click();
    await expect(button).toBeVisible({timeout:30000});
    return button;
   };
   await gate(calculate('Cargar en Mesa'),{afterCancel:button=>expect(button).toBeVisible()});
   await load(BASE);
   const before=await getRecipe(),url=page.url();
   await (await calculate('Planificar lote')()).evaluate(el=>el.click());
   await dialog.getByRole('button',{name:'Cancelar'}).click();
   assert.equal(page.url(),url);
   assert.deepEqual(await getRecipe(),before);
   await (await calculate('Planificar lote')()).evaluate(el=>el.click());
   await confirmButton.click();
   await expect.poll(getRecipe).not.toEqual(before);
   await expect.poll(()=>new URL(page.url()).searchParams.get('view')).toBe('produccion');
  });

  await scenario('(g3) la receta inversa C:N avisa',async({page,gate})=>{
   await gate(async()=>{
    await page.locator('#formular-tab-generador').evaluate(el=>el.click());
    await page.getByRole('button',{name:'Por objetivo C:N'}).evaluate(el=>el.click());
    await page.locator('#inv-base').selectOption('paja_trigo');
    await page.locator('#inv-supp').selectOption('salvado_trigo');
    await page.getByRole('button',{name:/Calcular proporciones exactas/}).evaluate(el=>el.click());
    return page.getByRole('button',{name:/Cargar en Mesa de Mezcla/});
   });
  });

  await scenario('(g4) el recetario usa el mismo diálogo',async({page,gate})=>{
   const view=()=>new URL(page.url()).searchParams.get('view');
   await gate(()=>recetario(page),{afterCancel:async()=>{assert.equal(view(),'catalogo');await goView(page,'formular');}});
  },{saved:[SAVED()]});

  await scenario('(g5) la versión nueva conserva su único diálogo y no deja Deshacer',async({page,load,getRecipe,applySuggestion,undoButton,dialog,mesa})=>{
   await load(BASE);
   await applySuggestion();
   const before=await getRecipe();
   const version=page.getByRole('dialog',{name:'Receta aprobada — crear versión nueva'});
   await (await recetario(page)).evaluate(el=>el.click());
   await expect(version).toContainText('No se podrá deshacer: el historial de este borrador termina.');
   await expect(version.locator('li[data-ingredient-id="guadua"]')).toContainText('→ 70%');
   await version.getByRole('button',{name:'Cancelar'}).click();
   await expect(version).toHaveCount(0);
   assert.deepEqual(await getRecipe(),before);
   await goView(page,'formular');
   await expect(undoButton).toHaveCount(1);
   await (await recetario(page)).evaluate(el=>el.click());
   await page.getByRole('button',{name:'Crear versión 2'}).click();
   await expect(dialog).toHaveCount(0);
   await page.getByRole('button',{name:/^Aceptar$/}).click();
   await expect.poll(async()=>(await getRecipe()).map(r=>r.id).join()).toBe('guadua,borra_cafe');
   await expect(undoButton).toHaveCount(0);
  },{saved:[SAVED({status:'approved'})]});

  await scenario('(g6) preparar un brazo de ensayo avisa y cancelar no cambia de pestaña',async({page,gate,mesa})=>{
   const go=view=>goView(page,view);
   const recipe=[{id:'guadua',p:70},{id:'borra_cafe',p:30}];
   const trigger=async()=>{
    await page.evaluate(recipe=>{if(!SetasPrototype.read(localStorage,SetasPrototype.PLANS).length)SetasPrototype.savePlan(localStorage,{
     id:'gate-trial',title:'Ensayo E2E',hypothesis:'Aviso de reemplazo',speciesId:'p_ostreatus_gris',design:'exploratory',primaryMetric:'be_pct',status:'draft',
     control:{id:'control',label:'Referencia',plannedReplicates:1,batchIds:[],recipeVersionId:'g-v1',recipeSnapshot:{versionId:'g-v1',sKey:'p_ostreatus_gris',recipe}},treatments:[]});},recipe);
    await go('bitacora');
    const trials=page.getByRole('region',{name:'Ensayos y respaldos'});
    await trials.locator('details').filter({hasText:'Ensayo E2E'}).evaluate(el=>{el.open=true;});
    return trials.getByRole('button',{name:'Planificar lote de Referencia (0/1)',exact:true});
   };
   await gate(async()=>trigger(),{afterCancel:async button=>{await expect(button).toBeVisible();await go('formular');},afterConfirm:async()=>{await expect.poll(()=>new URL(page.url()).searchParams.get('view')).toBe('formular');}});
  });

  await scenario('(g7) Limpiar conserva su diálogo y no deja Deshacer',async({page,load,getRecipe,applySuggestion,undoButton,dialog})=>{
   await load(BASE);
   await applySuggestion();
   await page.getByTestId('recipe-edit-options').evaluate(el=>{el.open=true;});
   await page.getByRole('button',{name:'Limpiar receta'}).evaluate(el=>el.click());
   await expect(dialog).toHaveCount(0);
   await page.getByRole('dialog',{name:'Limpiar receta'}).getByRole('button',{name:'Limpiar',exact:true}).click();
   await expect.poll(getRecipe).toEqual([]);
   await expect(undoButton).toHaveCount(0);
  });

  await scenario('(g8) receta idéntica o borrador vacío no preguntan; otra especie sí',async({page,load,getRecipe,dialog,species})=>{
   const card=id=>page.locator(`[data-recipe-id="${id}"]`).getByRole('button',{name:'Cargar',exact:true});
   const open=async id=>{await goView(page,'catalogo');await card(id).evaluate(el=>el.click());};
   await open(1);
   await expect.poll(async()=>(await getRecipe()).length).toBe(2);
   await expect(dialog).toHaveCount(0);
   await open(1);
   await expect(page.locator('#formular-tab-mesa')).toHaveAttribute('aria-selected','true');
   await expect(dialog).toHaveCount(0);
   await open(2);
   await expect(dialog).toContainText('Cambia la especie');
   await expect(dialog).toContainText('Los porcentajes no cambian.');
   await dialog.getByRole('button',{name:'Cancelar'}).click();
   await goView(page,'formular');
   assert.equal(await species(),'p_ostreatus_gris');
  },{saved:[SAVED(),SAVED({id:2,recipeId:'R-2',name:'Misma mezcla, otra especie',sKey:'shiitake'})]});

  await scenario('(g9) receta y especie idénticas conservan historial y bloqueos',async({page,load,getRecipe,applySuggestion,undoButton,dialog})=>{
   await load(BASE);
   await page.locator('.rec-row .mix-lock-btn').nth(1).evaluate(el=>el.click());
   const locks=()=>page.evaluate(()=>[...window.SetasFormulatorAPI.getLockedIds()]);
   await expect.poll(async()=>(await locks()).length).toBe(1);
   await applySuggestion();
   await expect(undoButton).toHaveCount(1);
   const recipe=await getRecipe(),locked=await locks();
   const chooser=page.waitForEvent('filechooser');
   await page.getByRole('button',{name:'Importar'}).evaluate(el=>el.click());
   await (await chooser).setFiles({name:'igual.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({especie:{key:'p_ostreatus_gris'},receta:recipe.map(r=>({id:r.id,porcentaje:r.p}))}))});
   await page.waitForTimeout(500);
   await expect(dialog).toHaveCount(0);
   assert.deepEqual(await getRecipe(),recipe);
   assert.deepEqual(await locks(),locked);
   await expect(undoButton).toHaveCount(1);
   // El brazo de ensayo idéntico no toca el borrador, pero sí cambia de vista.
   await page.evaluate(recipe=>SetasPrototype.savePlan(localStorage,{id:'same-trial',title:'Ensayo igual',hypothesis:'Sin cambio',speciesId:'p_ostreatus_gris',design:'exploratory',primaryMetric:'be_pct',status:'draft',
    control:{id:'control',label:'Referencia',plannedReplicates:1,batchIds:[],recipeVersionId:'s-v1',recipeSnapshot:{versionId:'s-v1',sKey:'p_ostreatus_gris',recipe}},treatments:[]}),recipe);
   await goView(page,'bitacora');
   const trials=page.getByRole('region',{name:'Ensayos y respaldos'});
   await trials.locator('details').filter({hasText:'Ensayo igual'}).evaluate(el=>{el.open=true;});
   await trials.getByRole('button',{name:'Planificar lote de Referencia (0/1)',exact:true}).evaluate(el=>el.click());
   await expect.poll(()=>new URL(page.url()).searchParams.get('view')).toBe('formular');
   await expect(dialog).toHaveCount(0);
   await expect(undoButton).toHaveCount(1);
   assert.deepEqual(await locks(),locked);
  });

  assert.deepEqual(failures,[],`escenarios fallidos: ${failures.length}`);
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
