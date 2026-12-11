'use strict';
// Aceptación del flujo de trazabilidad por bolsa: dos bolsas de la misma tanda
// pasan por cargas distintas y el registro sigue visible tras recargar.
// Ejecutar: node e2e/bag-trace-acceptance.browser.cjs
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const root=path.resolve(__dirname,'..');

(async()=>{
 const server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=path.resolve(root,`.${pathname}`);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  let body=fs.readFileSync(file);
  if(pathname==='/simulador-app.js')body=body.toString().replace(
   'const { doc, getDoc } = await import("./vendor/firebase/firebase-firestore.js");',
   'const doc = () => ({}); const getDoc = async () => ({ exists: () => true, data: () => ({ rol: "produccion" }) });'
  );
  res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':'application/octet-stream');
  res.end(body);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.SETAS_CHROMIUM_EXECUTABLE||undefined});
  const page=await browser.newPage({viewport:{width:390,height:844}});
  page.setDefaultTimeout(6000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   if(sessionStorage.getItem('bag-trace-fixture-init'))return;
   sessionStorage.setItem('bag-trace-fixture-init','1');
   localStorage.setItem('sdp_seeded','1');
   localStorage.setItem('sdp_lotes','[]');
   localStorage.setItem('sdp_bit_lotes',JSON.stringify([{
    id:'PILOTO-BOLSA',codigo:'SHI-PILOTO-01',especie:'Shiitake',sKey:'shiitake',estado:'incubacion',
    numBolsas:2,fechaMezcla:'2026-12-01',fechaInoculacion:'2026-12-03',operador:'fixture',lifecycleEvents:[]
   }]));
   localStorage.setItem('sdp_bit_bolsas',JSON.stringify([
    {id:'BAG-07',loteId:'PILOTO-BOLSA',codigo:'SHI-PILOTO-01-B07',estado:'sana'},
    {id:'BAG-08',loteId:'PILOTO-BOLSA',codigo:'SHI-PILOTO-01-B08',estado:'sana'}
   ]));
   for(const key of ['sdp_bit_cosechas','sdp_bit_tasks','sdp_sync_queue'])localStorage.setItem(key,'[]');
   window.SetasFirebase={auth:{currentUser:{uid:'fixture-release',displayName:'Operario fixture'}}};
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=bitacora`);
  await page.locator('.app-rail-mobile [data-dest="lotes"]').click();
  const card=page.locator('.panel.sdp-lote[data-lote-id="PILOTO-BOLSA"]').first();
  await expect(card).toBeVisible();await card.click();
  const detail=page.locator('[data-testid="ux-v2-batch-detail-mobile"]');
  await expect(detail).toBeVisible();
  const trace=detail.getByTestId('bolsa-trace-panel');
  await expect(trace).toBeVisible();

  const selectBag=async(code)=>{
   const labels=trace.locator('label');
   const snapshot=await labels.allInnerTexts();
   if(!snapshot.some(text=>text.includes(code))) throw Error(`No está ${code}; campos visibles: ${snapshot.join(' | ')}`);
   const label=labels.filter({hasText:code});
   await label.locator('input[type="checkbox"]').check();
  };
  const enterDate=async(value)=>trace.getByLabel('Fecha',{exact:true}).fill(value);
  const save=()=>trace.getByRole('button',{name:'Guardar registro',exact:true}).click();

  // La tanda corresponde a las dos bolsas; se registran después cargas distintas.
  await trace.getByRole('button',{name:'Registrar tanda'}).click();
  await selectBag('B07');await selectBag('B08');
  await enterDate('2026-12-01');
  await trace.getByLabel('Pellets (kg)').fill('4');
  await trace.getByLabel('Salvado (kg)').fill('0.4');
  await trace.getByLabel('Cal (g)').fill('40');
  await trace.getByLabel('Agua (kg)').fill('5');
  await save();

  const registerLoad=async(code,date)=>{
   await trace.getByRole('button',{name:'Carga de autoclave'}).click();
   await expect(trace.getByRole('heading',{name:'Carga de autoclave'})).toBeVisible();
   await selectBag(code);
   await enterDate(date);
   // El código se calcula al abrir el formulario y se muestra antes de guardar.
   const shown=(await trace.getByTestId('carga-codigo').innerText()).replace('Código de la carga: ','').trim();
   assert.match(shown,new RegExp(`^SHI-PILOTO-01-C${date.slice(0,10).replace(/-/g,'')}-${date.slice(11,16).replace(':','')}-[0-9A-F]{4}$`));
   await save();
   return shown;
  };
  const codeC01=await registerLoad('B07','2026-12-02T10:00');
  const codeC02=await registerLoad('B08','2026-12-02T14:00');

  await trace.getByRole('button',{name:'Decisión de liberación'}).click();
  await expect(trace.getByRole('heading',{name:'Decisión de liberación'})).toBeVisible();
  await trace.locator('select').nth(0).selectOption({label:codeC01});
  await trace.locator('select').nth(1).selectOption('liberada');
  await trace.getByLabel('Fecha',{exact:true}).fill('2026-12-02');
  await trace.getByLabel('Nota').fill('Liberación fixture de C01');
  await save();
  const codeC03=await registerLoad('B07','2026-12-03T10:00'); // C03, posterior a la liberación de C01.

  // Dos cargas sobre B07: conflicto visible hasta que alguien lo resuelve.
  await trace.locator('button[aria-expanded]').filter({hasText:'B07'}).click();
  await expect(trace.getByTestId('bolsa-trace-detail')).toContainText('Conflicto de carga · pendiente de resolver');
  await expect(trace.getByTestId('bolsa-trace-detail')).toContainText(codeC03);
  await trace.locator('button[aria-expanded]').filter({hasText:'B07'}).click();
  await trace.getByRole('button',{name:'Corregir asignación'}).click();
  await selectBag('B07');
  await trace.locator('select').nth(0).selectOption('cargaId');
  const targets=await trace.locator('select').nth(1).locator('option').allInnerTexts();
  assert.deepEqual(targets.slice(1).sort(),[codeC01,codeC03].sort(),'solo se ofrecen las cargas en conflicto');
  await trace.locator('select').nth(1).selectOption({label:codeC03});
  await trace.getByLabel('Motivo de la corrección').fill('B07 entró en la carga del 3');
  await save();

  await trace.getByRole('button',{name:'Inoculación por fecha'}).click();
  await selectBag('B07');await selectBag('B08');await enterDate('2026-12-03');
  await trace.getByLabel('Lote de semilla usado').fill('SPW-261201-01');
  await save();
  await expect(trace).toContainText('2 de 2 inoculadas');

  const openBag=async(code)=>trace.locator('button[aria-expanded]').filter({hasText:code}).click();
  const bag07=trace.getByTestId('bolsa-trace-detail');
  await openBag('B07');
  await expect(bag07).toContainText('Tanda:');
  await expect(bag07).toContainText('Carga real:');
  await expect(bag07).toContainText('Inoculación: 2026-12-03');
  await expect(bag07).toContainText('Pendiente de liberación');
  await bag07.getByRole('button',{name:'Registrar posición'}).click();
  await trace.getByLabel('Posición').fill('Estante 2, izquierda');await save();
  await bag07.getByRole('button',{name:'Registrar pardeamiento'}).click();
  await trace.getByLabel('Observación de pardeamiento').fill('Pardeamiento leve en zona basal');
  await trace.getByLabel('Fecha',{exact:true}).fill('2026-12-04');await save();
  await expect(bag07).toContainText('Estante 2, izquierda');
  await expect(bag07).toContainText('Pardeamiento leve en zona basal');
  const cargaIds=await page.evaluate(()=>{
   const events=JSON.parse(localStorage.getItem('sdp_bit_lotes')).find(l=>l.id==='PILOTO-BOLSA').traceEvents;
   const cargas=events.filter(e=>e.type==='carga');
   const release=events.find(e=>e.type==='liberacion');
   return {c01:cargas[0]?.id,c02:cargas[1]?.id,c03:cargas[2]?.id,released:release?.data?.cargaId};
  });
  assert.ok(cargaIds.c01&&cargaIds.c02&&cargaIds.c03,'se registran las tres cargas');
  assert.equal(cargaIds.released,cargaIds.c01,'C01 queda liberada antes de registrar C03');
  const firstText=await bag07.innerText();
  const tanda07=firstText.match(/Tanda: ([^\n]+)/)?.[1];
  const carga07=firstText.match(/Carga real: ([^\n]+)/)?.[1];
  assert.ok(tanda07,'B07 debe mostrar su tanda');
  assert.equal(carga07,`${codeC03} · Pendiente de liberación`,'B07 debe mostrar C03 pendiente después de liberar C01');
  await trace.locator('button[aria-expanded]').filter({hasText:'B07'}).click();
  await openBag('B08');
  const bag08=trace.getByTestId('bolsa-trace-detail');
  await expect(bag08).toContainText('Pendiente de liberación');
  const secondText=await bag08.innerText();
  const tanda08=secondText.match(/Tanda: ([^\n]+)/)?.[1];
  const carga08=secondText.match(/Carga real: ([^\n]+)/)?.[1];
  assert.equal(tanda08,tanda07,'B07 y B08 deben pertenecer a la misma tanda');
  assert.ok(carga08&&carga08!==carga07,'cada bolsa debe mostrar su carga real distinta');

  await page.reload();
  await page.locator('.app-rail-mobile [data-dest="lotes"]').click();
  await expect(page.locator('.panel.sdp-lote[data-lote-id="PILOTO-BOLSA"]').first()).toBeVisible();
  await page.locator('.panel.sdp-lote[data-lote-id="PILOTO-BOLSA"]').first().click();
  const reopened=page.locator('[data-testid="ux-v2-batch-detail-mobile"]').getByTestId('bolsa-trace-panel');
  await expect(reopened).toBeVisible();
  await reopened.locator('button[aria-expanded]').filter({hasText:'B07'}).click();
  const reopenedBag=reopened.getByTestId('bolsa-trace-detail');
  await expect(reopenedBag).toContainText('2026-12-03');
  await expect(reopenedBag).toContainText('Pendiente de liberación');
  await expect(reopenedBag).toContainText('Estante 2, izquierda');
  await expect(reopenedBag).toContainText('Pardeamiento leve en zona basal');
  assert.equal((await reopenedBag.innerText()).match(/Carga real: ([^\n]+)/)?.[1],carga07,'la carga de B07 debe sobrevivir a la recarga');
  const history=reopened.getByRole('heading',{name:'Historial de trazabilidad'}).locator('..').locator('ol');
  await expect(history).toContainText('carga');
  await expect(history).toContainText('liberacion');
  // La carga de cada bolsa se deriva de las reclamaciones, no de cambios en
  // el historial; el historial conserva la corrección que resolvió B07.
  await expect(history).toContainText(`Corrección de carga · SHI-PILOTO-01-B07: ${codeC01} → ${codeC03} · Motivo: B07 entró en la carga del 3 · Operario fixture`);
  await reopened.locator('button[aria-expanded]').filter({hasText:'B07'}).click();
  await reopened.locator('button[aria-expanded]').filter({hasText:'B08'}).click();
  const reopenedBag08=reopened.getByTestId('bolsa-trace-detail');
  await expect(reopenedBag08).toContainText(codeC02);
  await expect(reopenedBag08).toContainText('Pendiente de liberación');
  await expect(reopenedBag08).toContainText(`Tanda: ${tanda07}`);
  await expect(reopenedBag08).toContainText('Inoculación: 2026-12-03');
  assert.deepEqual(errors,[]);
  console.log('OK E2E trazabilidad: B07/C01 liberada/C03 posterior, B08/C02 y mismo tanda; posición, observación e historial sobreviven la recarga.');

  // ── Escritorio: inocular sin trazas por bolsa registra un evento masivo y
  //    cierra por la ruta común; un lote sin bolsas avisa 0 de 0.
  const desk=await browser.newPage({viewport:{width:1280,height:800}});
  desk.setDefaultTimeout(6000);
  const deskErrors=[];desk.on('pageerror',e=>deskErrors.push(e.message));
  await desk.addInitScript(()=>{
   if(sessionStorage.getItem('desk-fixture-init'))return;
   sessionStorage.setItem('desk-fixture-init','1');
   localStorage.clear();
   localStorage.setItem('sdp_seeded','1');
   localStorage.setItem('sdp_lotes','[]');
   const base={especie:'Shiitake',sKey:'shiitake',estado:'enfriamiento',fechaMezcla:'2026-12-01',operador:'fixture',lifecycleEvents:[]};
   localStorage.setItem('sdp_bit_lotes',JSON.stringify([
    {...base,id:'DESK-1',codigo:'SHI-DESK-01',numBolsas:2},
    {...base,id:'DESK-0',codigo:'SHI-DESK-00',numBolsas:0},
   ]));
   localStorage.setItem('sdp_bit_bolsas',JSON.stringify([
    {id:'D1-01',loteId:'DESK-1',codigo:'SHI-DESK-01-B01',estado:'sana'},
    {id:'D1-02',loteId:'DESK-1',codigo:'SHI-DESK-01-B02',estado:'sana'},
   ]));
   for(const key of ['sdp_bit_cosechas','sdp_bit_tasks','sdp_sync_queue'])localStorage.setItem(key,'[]');
  });
  await desk.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=bitacora`);
  const inocularEscritorio=async(loteId)=>{
   await desk.locator(`.panel.sdp-lote[data-lote-id="${loteId}"]`).first().click();
   const d=desk.locator('[data-testid="ux-v2-batch-detail"]');
   await expect(d).toBeVisible();
   await d.getByRole('button',{name:/^Inocular/i}).first().click();
   if(loteId==='DESK-0')return; // sin bolsas: aviso directo, sin diálogo
   await desk.getByLabel('Lote de semilla usado').fill('SPW-DESK-01');
   await desk.getByRole('button',{name:'Registrar inoculación'}).click();
  };
  await inocularEscritorio('DESK-0');
  await expect(desk.locator('body')).toContainText('0 de 0 inoculadas. Registra primero las bolsas del lote para poder inocular.');
  await desk.locator('.inv-modal-bg').getByRole('button',{name:/^(Aceptar|Entendido|Cerrar)$/i}).first().click();
  await desk.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=bitacora`);
  await inocularEscritorio('DESK-1');
  await expect.poll(()=>desk.evaluate(()=>JSON.parse(localStorage.getItem('sdp_bit_lotes')).find(l=>l.id==='DESK-1').estado)).not.toBe('enfriamiento');
  const deskLote=await desk.evaluate(()=>JSON.parse(localStorage.getItem('sdp_bit_lotes')).find(l=>l.id==='DESK-1'));
  const bulk=(deskLote.traceEvents||[]).filter(e=>e.type==='inoculacion');
  assert.equal(bulk.length,1,'un solo evento de inoculación masivo');
  assert.deepEqual(bulk[0].bagIds.sort(),['D1-01','D1-02']);
  assert.equal(bulk[0].data.spawnLotId,'SPW-DESK-01');
  assert.equal(deskLote.lifecycleEvents.filter(e=>e.to==='inoculated'||e.payload?.to==='inoculated').length<=1,true,'un solo cierre en la bitácora local');
  assert.deepEqual(deskErrors,[]);
  console.log('OK E2E escritorio: inoculación masiva cierra por la ruta común; lote sin bolsas avisa 0 de 0.');

  // ── Segundo teléfono: su cierre quedó en cola sin señal; la sesión llega
  //    después de montar; el servidor responde content_mismatch (otro
  //    teléfono cerró primero). Primero aviso pendiente, luego autoría.
  const phone=await browser.newPage({viewport:{width:390,height:844}});
  phone.setDefaultTimeout(6000);
  const phoneErrors=[];phone.on('pageerror',e=>phoneErrors.push(e.message));
  await phone.addInitScript(()=>{
   if(!sessionStorage.getItem('phone-fixture-init')){
    sessionStorage.setItem('phone-fixture-init','1');
    localStorage.clear();
    localStorage.setItem('sdp_seeded','1');
    localStorage.setItem('sdp_lotes','[]');
    localStorage.setItem('sdp_bit_lotes',JSON.stringify([{id:'LOTE-X',codigo:'SHI-X-01',especie:'Shiitake',sKey:'shiitake',estado:'inoculado',lifecycleState:'inoculated',revision:4,operador:'fixture',lifecycleEvents:[]}]));
    localStorage.setItem('sdp_bit_bolsas','[]');
    for(const key of ['sdp_bit_cosechas','sdp_bit_tasks','sdp_sync_queue'])localStorage.setItem(key,'[]');
   }
   window.__setasFieldMockSync=true;
  });
  await phone.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=bitacora`);
  await phone.waitForFunction(()=>window.SetasFieldEventQueue&&window.SetasFieldEventSync);
  await phone.evaluate(async()=>{
   const Q=window.SetasFieldEventQueue,db=await Q.initializeQueue();
   const id='inoculate:LOTE-X';
   await Q.persistFieldEvent(db,{id,batchId:'LOTE-X',type:'batch_state_transition',schemaVersion:1,attachmentIds:[],expectedBatchRevision:3,operatorId:'phone-b',payload:{from:'cooling',to:'inoculated'}},{eventId:id,accountId:'phone-b',status:'retry_wait',attempts:1,nextAttemptAt:0},'phone-b');
   window.SetasFieldEventMockTransport={createMockTransport:()=>({transport:async()=>{throw Object.assign(new Error('content_mismatch'),{code:'content_mismatch'});}})};
   window.__acceptedDoc=null;
   window.SetasRemoteSyncDB={...(window.SetasRemoteSyncDB||{}),leerEventoAceptado:async()=>window.__acceptedDoc};
   // Sesión resuelta después de montar, sin evento 'online'.
   window.SetasFirebase={auth:{currentUser:{uid:'phone-b',displayName:'Teléfono B'}}};
   window.dispatchEvent(new CustomEvent('setas-auth-state',{detail:{authenticated:true}}));
  });
  await expect(phone.locator('body')).toContainText('Cierre registrado en otro dispositivo · verificación pendiente',{timeout:10000});
  const status=await phone.evaluate(async()=>{const Q=window.SetasFieldEventQueue,db=await Q.initializeQueue();return (await Q.recoverEventsByAccount(db,'phone-b'))[0].queueEntry.status;});
  assert.equal(status,'superseded');
  await phone.locator('.inv-modal-bg').getByRole('button',{name:/^(Aceptar|Entendido|Cerrar)$/i}).first().click();
  await phone.evaluate(()=>{
   const id='inoculate:LOTE-X';
   window.__acceptedDoc={id,batchId:'LOTE-X',payload:{to:'inoculated'},receipt:{eventId:id,acceptedAt:'2026-12-10T15:30:00.000Z'},operatorId:'phone-a',operatorName:'Teléfono A',acceptedAt:'2026-12-10T15:30:00.000Z'};
   window.dispatchEvent(new Event('online'));
  });
  await expect(phone.locator('body')).toContainText('El cierre de inoculación ya lo registró Teléfono A (phone-a) el 10/12/2026',{timeout:10000});
  assert.deepEqual(phoneErrors,[]);
  console.log('OK E2E segundo teléfono: sesión tardía drena la cola; cierre superado avisa pendiente y luego su autor.');
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
