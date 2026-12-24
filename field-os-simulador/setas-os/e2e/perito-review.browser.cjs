'use strict';
// Auto-mejorar propone antes de aplicar: la revisión muestra lo que de verdad se
// verá al aplicar, cancelar no deja rastro y una propuesta vencida no se aplica.
// Run: node e2e/perito-review.browser.cjs
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const { launchOptions } = require('../chromium-path.cjs');
const root=path.resolve(__dirname,'..');

const lot=([ingredienteId,kg,precio])=>({id:`L-${ingredienteId}`,compraId:'e2e',ingredienteId,cantidadKgTotal:kg,cantidadKgDisponible:kg,precioPorKgCOP:precio,fechaIngreso:'2026-10-01',activo:true});
const LOTS=[
 ['paja_trigo',200,300],['borra_cafe',100,200],['aserrin_eucalipto',200,250],['salvado_trigo',40,1400],['retamo_espinoso',4,150],
 ['carbonato_calcio',5,900],['yeso',5,700],['aserrin_roble',200,400],
].map(lot);
const BASE=[{id:'paja_trigo',p:97},{id:'borra_cafe',p:3}];
const FIXTURES={
 'paja con borra':BASE,
 'filas reordenadas':[BASE[1],BASE[0]],
 'guadua con borra':[{id:'guadua',p:70},{id:'borra_cafe',p:30}],
 // pH estimado: advertencia para assessSeverity y crítico en la lista del Perito.
 'paja con roble':[{id:'paja_trigo',p:60},{id:'aserrin_roble',p:40}],
};
const STALE='La receta o los datos cambiaron. Volver a comparar.';

(async()=>{
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost'),pathname=decodeURIComponent(url.pathname);
  const file=path.resolve(root,`.${pathname}`);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  let body=fs.readFileSync(file);
  if(pathname==='/__harness.html')body=body.toString().replace('<script src="simulador-app.js">','<script src="formulator-api.js"></script><script src="perito-readiness.js"></script><script src="perito-ui-bridge.js"></script><script src="simulador-app.js">');
  // Con ?hook=1 se cargan el enganche del puntaje y el puente de economía, como en el shell.
  if(pathname==='/__harness.html'&&url.searchParams.has('hook'))body=body.toString().replace('</body>','<script type="module" src="perito-scoring-hook.js"></script><script type="module" src="perito-economy-bridge.js"></script></body>');
  res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':'application/octet-stream');res.end(body);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 const failures=[];
 try{
  browser=await chromium.launch(launchOptions());

  const open=async(lots,viewport,{hook,prices}={})=>{
   const page=await browser.newPage({viewport});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
   await page.addInitScript(prices=>{
    if(prices) localStorage.setItem('setas_prices_v1',JSON.stringify(prices));
    window.addEventListener('setas-perito-model',e=>{window.__lastModel=e.detail.recipe;});
    window.addEventListener('setas-perito-economy',e=>{window.__lastEconomy=e.detail.recipe;});
   },prices||null);
   await page.addInitScript(lots=>{
    localStorage.setItem('sdp_seeded','1');
    localStorage.setItem('setas_global_workmode','investigacion');
    localStorage.setItem('sdp_lotes',JSON.stringify(lots));
   },lots);
   await page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=formular${hook?'&hook=1':''}`);
   await page.waitForFunction(()=>window.SetasFormulatorAPI?.adapterType()==='native');
   await page.selectOption('#form-species-context-select','p_ostreatus_gris');
   const panel=page.locator('#bl-perito');
   const review=panel.getByTestId('perito-review');
   const summary=panel.getByTestId('auto-improve-summary');
   const getRecipe=()=>page.evaluate(()=>window.SetasFormulatorAPI.getRecipe().map(r=>({id:r.id,p:Number(r.p)})));
   const load=async recipe=>{await page.evaluate(r=>window.SetasFormulatorAPI.applyRecipe(r),recipe);await expect(panel.locator('.perito-item').first()).toBeAttached();};
   const autoButton=panel.getByRole('button',{name:'Auto-mejorar',exact:true});
   const propose=async()=>{await autoButton.click();await expect(review).toBeVisible();};
   const applyButton=review.getByRole('button',{name:'Aplicar al borrador'});
   const cancelButton=review.getByRole('button',{name:'Cancelar'});
   const undoButton=panel.getByRole('button',{name:/^Deshacer \(\d+\)$/});
   const scoreOf=async()=>Number(await panel.locator('span',{hasText:/^SCORE$/}).locator('xpath=preceding-sibling::span[1]').textContent());
   const suggestions=()=>panel.locator('.perito-item').allTextContents();
   const panelCriticals=()=>panel.locator('.perito-item.pi-critical .pi-label').allTextContents();
   const rows=()=>review.locator('li[data-ingredient-id]').evaluateAll(els=>els.map(el=>({id:el.dataset.ingredientId,before:el.dataset.before,after:el.dataset.after})));
   const candidate=async()=>(await rows()).filter(r=>r.after!=='').map(r=>({id:r.id,p:Number(r.after)}));
   const cells=key=>review.getByTestId(`review-row-${key}`).locator('td').allTextContents();
   const storage=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
   const byId=list=>Object.fromEntries(list.map(r=>[r.id,r.p]));
   const setInput=(selector,value)=>page.locator(selector).evaluate((el,v)=>{
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,v);
    el.dispatchEvent(new Event('input',{bubbles:true}));
   },String(value));
   return {page,panel,review,summary,errors,getRecipe,load,autoButton,propose,applyButton,cancelButton,undoButton,scoreOf,suggestions,panelCriticals,rows,candidate,cells,storage,byId,setInput};
  };
  const scenario=async(name,fn,{lots=LOTS,viewport={width:1280,height:900},...options}={})=>{
   const ctx=await open(lots,viewport,options);
   try{await fn(ctx);assert.deepEqual(ctx.errors,[]);console.log(`PASS ${name}`);}
   catch(e){failures.push(name);console.log(`FAIL ${name}\n${String(e.message).split('\n').slice(0,14).join('\n')}`);}
   finally{await ctx.page.close();}
  };

  await scenario('proponer y cancelar (botón y Escape) no dejan rastro y devuelven el foco',async c=>{
   await c.load(BASE);
   const recipe=await c.getRecipe(),list=await c.suggestions(),stored=await c.storage();
   for(const close of [()=>c.cancelButton.click(),()=>c.page.keyboard.press('Escape')]){
    await c.propose();
    await expect(c.review.getByRole('heading',{name:'Revisar cambios'})).toBeFocused();
    assert.deepEqual(await c.getRecipe(),recipe);
    assert.deepEqual(await c.suggestions(),list);
    await close();
    await expect(c.review).toHaveCount(0);
    await expect(c.autoButton).toBeFocused();
    assert.deepEqual(await c.getRecipe(),recipe);
    assert.deepEqual(await c.suggestions(),list);
    await expect(c.undoButton).toHaveCount(0);
    await expect(c.summary).toHaveCount(0);
   }
   assert.deepEqual(await c.storage(),stored);
  });

  for(const [name,recipe] of Object.entries(FIXTURES)){
   await scenario(`aplicar (${name}): borrador, índice y alertas son los de la revisión`,async c=>{
    await c.load(recipe);
    const beforeScore=await c.scoreOf(),beforeCriticals=await c.panelCriticals(),list=await c.suggestions();
    await c.propose();
    const shown=await c.candidate();
    const [curScore,nextScore]=(await c.cells('score')).map(t=>Number(t.match(/\d+/)[0]));
    const [curCrit,nextCrit]=(await c.cells('criticals')).map(Number);
    const names=await c.review.getByTestId('review-criticals').locator('li').allTextContents();
    assert.equal(curScore,beforeScore);
    assert.equal(curCrit,beforeCriticals.length);
    assert.equal(nextCrit,names.length);
    await expect(c.review).toContainText('Aplicar modifica solo el borrador. No autoriza producción.');
    await expect(c.review.getByTestId('review-row-eb')).toContainText(/–\d+%/);
    await expect(c.review.getByTestId('review-row-eb')).toContainText(/Confianza (baja|media) · /);
    await c.applyButton.click();
    await expect(c.review).toHaveCount(0);
    await expect(c.summary).toHaveAttribute('data-steps',/^[1-9]\d*$/);
    await expect(c.summary).toBeFocused();
    assert.deepEqual(await c.getRecipe(),shown);
    assert.equal(await c.scoreOf(),nextScore);
    assert.deepEqual(await c.panelCriticals(),names);
    await expect(c.summary).toContainText(`Score ${curScore} → ${nextScore}`);
    const stated=(await c.summary.textContent()).match(/críticos (\d+) → (\d+)/).slice(1).map(Number);
    assert.deepEqual(stated,[curCrit,nextCrit],'críticos del resumen y de la lista');
    await expect(c.undoButton).toHaveText(/Deshacer \(1\)/);
    await c.summary.getByRole('button',{name:'Deshacer Auto-mejorar'}).click();
    await expect.poll(c.getRecipe).toEqual(recipe);
    assert.deepEqual(await c.suggestions(),list);
   });
  }

  await scenario('doble clic en Aplicar crea una sola entrada',async c=>{
   await c.load(BASE);
   await c.propose();
   await c.applyButton.dblclick();
   await expect(c.summary).toBeVisible();
   await expect(c.undoButton).toHaveText(/Deshacer \(1\)/);
   await c.undoButton.click();
   await expect.poll(c.getRecipe).toEqual(BASE);
   await expect(c.undoButton).toHaveCount(0);
  });

  await scenario('dos pulsaciones en el mismo evento aplican una sola vez',async c=>{
   await c.load(BASE);
   await c.propose();
   await c.applyButton.evaluate(el=>{el.click();el.click();});
   await expect(c.undoButton).toHaveText(/Deshacer \(1\)/);
  });

  const stale=async(c,change)=>{
   await c.load(BASE);
   await c.propose();
   await change();
   await expect(c.review.getByRole('alert')).toHaveText(STALE);
   await expect(c.applyButton).toHaveCount(0);
   await expect(c.summary).toHaveCount(0);
   const current=await c.getRecipe();
   await c.review.getByRole('button',{name:'Volver a comparar'}).click();
   await expect(c.review.getByRole('alert')).toHaveCount(0);
   assert.deepEqual(await c.getRecipe(),current);
  };
  await scenario('vencida por porcentaje',c=>stale(c,()=>c.page.locator('input.rec-pct-input').first().fill('90')));
  await scenario('vencida por bloqueo',c=>stale(c,()=>c.page.locator('.rec-row .mix-lock-btn').first().click()));
  await scenario('la fila bloqueada no cambia en la propuesta ni al aplicar',async c=>{
   await c.load(FIXTURES['guadua con borra']);
   await c.page.locator('.rec-row .mix-lock-btn').first().click();
   await c.propose();
   const row=(await c.rows()).find(r=>r.id==='guadua');
   assert.equal(row.after,row.before);
   await c.applyButton.click();
   assert.equal(c.byId(await c.getRecipe()).guadua,70);
  });
  await scenario('vencida por modo de Bodega',c=>stale(c,()=>c.page.getByRole('button',{name:'Bodega',exact:true}).and(c.page.locator('[aria-pressed="false"]')).first().evaluate(el=>el.click())));
  await scenario('vencida por tamaño de lote con receta idéntica',async c=>{
   await stale(c,()=>c.setInput('#bf-numbags',40));
   assert.deepEqual(await c.getRecipe(),BASE);
  });
  const inBodega=async(c,act)=>{
   await c.page.locator('.bodega-bar-refresh').evaluate(el=>el.click());
   await act();
   await c.page.goBack();
  };
  await scenario('vencida por existencias con receta idéntica',c=>stale(c,()=>inBodega(c,async()=>{
   await c.page.getByRole('row',{name:/Paja de trigo/}).getByRole('button',{name:/Editar/}).evaluate(el=>el.click());
   await c.page.getByRole('row',{name:/Guardar cambios|Paja de trigo/}).first().locator('input[type="number"]').first().fill('150');
   await c.page.getByRole('button',{name:'Guardar cambios de Paja de trigo'}).evaluate(el=>el.click());
  })));
  await scenario('vencida al pasar de cero registrado a inventario ausente',c=>stale(c,()=>inBodega(c,async()=>{
   await c.page.getByRole('button',{name:/^Eliminar Guadua.* del stock$/}).evaluate(el=>el.click());
   await c.page.getByRole('button',{name:/^(Eliminar|Confirmar)$/}).last().evaluate(el=>el.click());
  })),{lots:[...LOTS,lot(['guadua',0,300])]});

  await scenario('una propuesta nueva sustituye a la anterior',async c=>{
   await c.load(BASE);
   await c.propose();
   await c.page.locator('input.rec-pct-input').first().fill('95');
   await c.page.locator('input.rec-pct-input').nth(1).fill('5');
   await c.autoButton.click();
   await expect(c.review).toHaveCount(1);
   await expect(c.review.getByRole('alert')).toHaveCount(0);
   assert.equal((await c.rows()).find(r=>r.id==='paja_trigo').before,'95');
   const shown=await c.candidate();
   await c.applyButton.click();
   assert.deepEqual(await c.getRecipe(),shown);
   await expect(c.undoButton).toHaveText(/Deshacer \(1\)/);
  });

  await scenario('cambiar de especie o reemplazar el borrador cierra la revisión',async c=>{
   await c.load(BASE);
   await c.propose();
   await c.load(FIXTURES['guadua con borra']);
   await expect(c.review).toHaveCount(0);
   await c.load(BASE);
   await c.propose();
   await c.page.selectOption('#form-species-context-select','p_djamor_rosa');
   await expect(c.review).toHaveCount(0);
  });

  await scenario('sin mejora: resumen con data-steps="0" e historial intacto',async c=>{
   const stuck=[{id:'aserrin_roble',p:75},{id:'salvado_trigo',p:24},{id:'yeso',p:1}];
   await c.load(stuck);
   await c.autoButton.click();
   await expect(c.summary).toHaveAttribute('data-steps','0');
   await expect(c.review).toHaveCount(0);
   await expect(c.undoButton).toHaveCount(0);
   assert.deepEqual(await c.getRecipe(),stuck);
  });

  // Hoy ninguna especie cambia de humedad objetivo con la clase de sustrato; se
  // fuerza aquí porque al aplicar, esa humedad cambia sola y el resumen debe verse.
  await scenario('el resumen aparece aunque al aplicar cambie la humedad objetivo',async c=>{
   await c.page.evaluate(()=>{
    const api=window.SetasSpeciesTargets,original=api.applyToSpp;
    api.applyToSpp=(spp,sKey,recipe,ings)=>{
     const out=original(spp,sKey,recipe,ings);
     return{...out,[sKey]:{...out[sKey],moisture:{ideal:recipe.length>2?70:65,min:60,max:75}}};
    };
   });
   await c.load(BASE);
   await expect(c.page.locator('#bf-hobj')).toHaveValue('65');
   await c.propose();
   await c.applyButton.click();
   await expect(c.page.locator('#bf-hobj')).toHaveValue('70');
   await expect(c.summary).toBeFocused();
  });

  await scenario('el resumen no se muestra con otros bloqueos',async c=>{
   await c.load(BASE);
   await c.propose();
   await c.applyButton.click();
   await expect(c.summary).toBeVisible();
   const text=await c.summary.textContent();
   const lock=c.page.locator('.rec-row .mix-lock-btn').first();
   await lock.click();
   await expect(c.summary).toHaveCount(0);
   await lock.click();
   await expect(c.summary).toHaveText(text.replace('Deshacer Auto-mejorar',''));
  });

  const INGREDIENT_LOTS=[...LOTS,...[['harina_pescado',10,4000],['afrecho_cerveceria',10,800]].map(lot)];
  await scenario('costo: fuente rotulada y diferencia solo con la misma fuente única',async c=>{
   await c.load(BASE);
   await c.propose();
   const [cur,next]=await c.cells('cost');
   assert.match(cur,/^\$[\d.]+\/kg seco · Bodega$/);
   assert.match(next,/^\$[\d.]+\/kg seco · BodegaDiferencia: [+−]?\$[\d.]+\/kg seco$/);
   (await c.cells('stock')).forEach(t=>assert.match(t,/Cubre|faltante/));
  },{lots:INGREDIENT_LOTS});
  await scenario('costo: fuentes distintas se rotulan y no se restan',async c=>{
   await c.load(BASE);
   await c.propose();
   const [cur,next]=await c.cells('cost');
   assert.match(cur,/· Bodega$/);
   assert.match(next,/· Mixto$/);
  },{lots:LOTS.slice(0,2)});
  await scenario('costo: un ingrediente sin precio es «Sin datos»',async c=>{
   await c.load(BASE);
   await c.propose();
   assert.equal((await c.cells('cost'))[0],'Sin datos');
  },{lots:[...LOTS.filter(l=>l.ingredienteId!=='paja_trigo'),lot(['paja_trigo',10,0])]});

  await scenario('sin mejora: el resumen cuenta los críticos de la lista',async c=>{
   await c.load([{id:'aserrin_roble',p:75},{id:'salvado_trigo',p:24},{id:'yeso',p:1}]);
   const n=(await c.panelCriticals()).length;
   await c.autoButton.click();
   await expect(c.summary).toContainText(`${n} crítico`);
  });

  await scenario('los puentes del modelo quedan en el borrador al proponer, cancelar, vencer y recomparar, y en lo aplicado',async c=>{
   const economy=c.page.locator('#perito-economy-v1');
   const onDraft=async when=>{
    await c.page.waitForTimeout(600);
    const draft=await c.getRecipe();
    assert.deepEqual(await c.page.evaluate(()=>window.__lastModel),draft,`modelo ${when}`);
    assert.deepEqual(await c.page.evaluate(()=>window.__lastEconomy),draft,`economía ${when}`);
   };
   await c.load(BASE);
   await expect(economy).toBeAttached();
   await c.page.waitForTimeout(600);
   const shown=await economy.textContent();
   await c.propose();
   await onDraft('al proponer');
   assert.equal(await economy.textContent(),shown);
   await c.cancelButton.click();
   await onDraft('al cancelar');
   assert.equal(await economy.textContent(),shown);
   await c.propose();
   await c.page.locator('input.rec-pct-input').first().fill('90');
   await expect(c.review.getByRole('alert')).toHaveText(STALE);
   await onDraft('con propuesta vencida');
   await c.review.getByRole('button',{name:'Volver a comparar'}).click();
   await onDraft('al recomparar');
   await c.applyButton.click();
   await onDraft('al aplicar');
   await c.load([{id:'aserrin_roble',p:75},{id:'salvado_trigo',p:24},{id:'yeso',p:1}]);
   await c.autoButton.click();
   await expect(c.summary).toHaveAttribute('data-steps','0');
   await onDraft('sin cambio');
  },{hook:true});

  await scenario('los ajustes simples y combinados respetan el balance con filas fijadas',async c=>{
   await c.load(BASE);
   const lock=c.page.locator('.rec-row .mix-lock-btn').first();
   await lock.click();
   const card=c.panel.locator('.perito-item').filter({hasText:'C:N demasiado alto'}).first();
   const simple=card.locator('[aria-label^="Aplicar ajuste:"]');
   const combo=card.locator('[aria-label^="Aplicar corrección combinada:"]');
   await expect(simple).toBeDisabled();
   await expect(card.getByTestId('adjustment-unbalanced')).toContainText('117%');
   await expect(combo).toBeDisabled();
   await expect(card.getByTestId('combo-unbalanced')).toContainText('fila fijada');
   for(const button of [simple,combo]){
    await button.evaluate(el=>{el.disabled=false;el.click();});
    assert.deepEqual(await c.getRecipe(),BASE);
    await expect(c.undoButton).toHaveCount(0);
   }
   await expect(c.panel.locator('[aria-label="Aplicar ajuste: Centrar pH"]')).toBeEnabled();
   await lock.click();
   await expect(simple).toBeEnabled();
   await expect(card.getByTestId('adjustment-unbalanced')).toHaveCount(0);
   await simple.click();
   await expect(c.undoButton).toBeVisible();
   await c.undoButton.click();
   assert.deepEqual(await c.getRecipe(),BASE);
  });

  await scenario('una propuesta que no suma 100 % no se puede aplicar',async c=>{
   await c.load(BASE);
   for(const i of [0,1]) await c.page.locator('.rec-row .mix-lock-btn').nth(i).click();
   await c.propose();
   await expect(c.review.getByTestId('review-unbalanced')).toContainText('Balance de masa: 120%');
   await expect(c.applyButton).toBeDisabled();
   await c.applyButton.evaluate(el=>{el.disabled=false;el.click();});
   assert.deepEqual(await c.getRecipe(),BASE);
   await expect(c.undoButton).toHaveCount(0);
  });

  await scenario('con composición estimada no se puede volver a comparar y se dice por qué',async c=>{
   await c.load(BASE);
   await c.propose();
   await c.page.locator('button[aria-label^="Mostrar perfil de"][aria-label*="Hickory"]').evaluate(el=>el.click());
   await c.page.locator('.ing-item.expanded .add-btn').evaluate(el=>el.click());
   await expect.poll(async()=>(await c.getRecipe()).length).toBe(3);
   const again=c.review.getByRole('button',{name:'Volver a comparar'});
   await expect(again).toBeDisabled();
   await expect(c.review).toContainText('Composición estimada: conservar receta de referencia');
  });

  await scenario('costo: un precio editado en 0 es «Sin datos»',async c=>{
   await c.load(BASE);
   await c.propose();
   assert.equal((await c.cells('cost'))[0],'Sin datos');
  },{lots:LOTS.filter(l=>l.ingredienteId!=='paja_trigo'),prices:{paja_trigo:0}});

  await scenario('la marca de desplegable va separada del texto',async c=>{
   await c.load(BASE);
   await c.propose();
   const gaps=await c.review.locator('summary span[aria-hidden]').evaluateAll(els=>els.map(el=>parseFloat(getComputedStyle(el).marginLeft)));
   assert.ok(gaps.length===2&&gaps.every(g=>g>0),`márgenes ${gaps}`);
  });

  await scenario('a 360 px la revisión abierta no desborda',async c=>{
   await c.load(BASE);
   await c.propose();
   await c.review.locator('details').evaluateAll(els=>els.forEach(el=>{el.open=true;}));
   assert.ok(await c.review.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'desborde de la sección');
   assert.ok(await c.page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'desborde de página');
  },{viewport:{width:360,height:780}});

  // Búsquedas de escenarios del puente: se cuentan y deben acabar en el borrador.
  const countSearches=c=>c.page.evaluate(()=>{
   const engine=window.SetasPeritoScenarios,original=engine.searchScenarios;
   window.__searches=0;window.__failNext=false;
   window.SetasPeritoScenarios={...engine,searchScenarios:args=>{
    window.__searches++;
    if(window.__failNext){window.__failNext=false;throw Error('fallo provocado');}
    return original(args);
   }};
  });
  const searches=c=>c.page.evaluate(()=>new Promise(r=>setTimeout(()=>requestAnimationFrame(()=>setTimeout(()=>{const n=window.__searches;window.__searches=0;r(n);},50)),50)));
  const panelDraft=c=>c.page.evaluate(()=>window.__setasLastScenarios.baseline.recipe.map(r=>({id:r.id,p:Number(r.p)})));
  await scenario('el puente de escenarios busca una vez por ráfaga y termina en el borrador',async c=>{
   await c.load(BASE);
   await expect(c.page.locator('#perito-scenarios-v1')).toBeAttached({timeout:20000});
   await countSearches(c);
   await c.propose();
   const onPropose=await searches(c);
   await c.applyButton.click();
   const onApply=await searches(c);
   console.log(`   búsquedas: proponer ${onPropose}, aplicar ${onApply}`);
   assert.ok(onPropose>=1&&onPropose<=3,`proponer: ${onPropose}`);
   assert.ok(onApply>=1&&onApply<=3,`aplicar: ${onApply}`);
   await expect.poll(async()=>JSON.stringify(await panelDraft(c))).toBe(JSON.stringify(await c.getRecipe()));
  },{hook:true});
  await scenario('un fallo en la búsqueda no deja el puente detenido',async c=>{
   await c.load(BASE);
   await expect(c.page.locator('#perito-scenarios-v1')).toBeAttached({timeout:20000});
   await countSearches(c);
   await c.page.evaluate(()=>{window.__failNext=true;});
   await c.setInput('#bl-receta .rec-pct-input >> nth=0',90);
   await c.setInput('#bl-receta .rec-pct-input >> nth=1',10);
   assert.ok(await searches(c)>=1);
   await c.setInput('#bl-receta .rec-pct-input >> nth=0',95);
   await c.setInput('#bl-receta .rec-pct-input >> nth=1',5);
   assert.ok(await searches(c)>=1);
   await expect.poll(async()=>JSON.stringify(await panelDraft(c))).toBe(JSON.stringify(await c.getRecipe()));
   c.errors.splice(0,c.errors.length,...c.errors.filter(m=>!m.includes('fallo provocado')));
  },{hook:true});
  await scenario('el panel de escenarios avisa que aplicar termina Deshacer y recupera la receta',async c=>{
   await c.load(BASE);
   const box=c.page.locator('#perito-scenarios-v1');
   await expect(box.getByText('Aplicar un escenario termina el historial de Deshacer del Perito; «Deshacer escenario» recupera la receta anterior.')).toBeVisible({timeout:20000});
   await c.panel.locator('button.pi-apply:enabled').first().evaluate(el=>el.click());
   await expect(c.undoButton).toHaveCount(1);
   const before=await c.getRecipe();
   await expect.poll(async()=>JSON.stringify(await panelDraft(c))).toBe(JSON.stringify(before));
   await box.locator('[data-scenario-action="apply"]').first().click();
   await expect.poll(c.getRecipe).not.toEqual(before);
   await expect(c.undoButton).toHaveCount(0);
   await box.getByRole('button',{name:'↶ Deshacer escenario'}).click();
   await expect.poll(c.getRecipe).toEqual(before);
   await expect.poll(async()=>JSON.stringify(await panelDraft(c))).toBe(JSON.stringify(before));
  },{hook:true});

  assert.deepEqual(failures,[],`escenarios fallidos: ${failures.length}`);
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
