'use strict';
// Aceptación (390 × 844) de las correcciones de auditoría de la trazabilidad
// por bolsa, con la función REAL acceptFieldEvent contra un Firestore en
// memoria. «Dos teléfonos» = dos contextos de navegador (localStorage propio)
// que comparten el mismo Firestore y la misma acceptFieldEvent.
//
//  1. Conflicto de carga entre dos teléfonos (sin conexión), sincronizado en
//     ambos órdenes y resuelto hacia cada lado.
//  2. Códigos de carga estables con `fecha` idéntica, en ambos órdenes.
//  3. Cierre por la ruta común: bolsa contaminada, acción de escritorio y dos
//     teléfonos que inoculan por separado.
//  4. Inoculación en dos días desde las dos entradas y respuesta perdida.
// Ejecutar: node e2e/bag-trace-audit.browser.cjs
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const { launchOptions } = require('../chromium-path.cjs');
const root=path.resolve(__dirname,'..');

// functions/shared es generado (npm run functions:sync) y no está en el repo.
const SHARED=['field-events-model.js','field-event-contracts.js','setas-os-workflow.js','batch-sheet.js'];
fs.mkdirSync(path.join(root,'functions','shared'),{recursive:true});
for(const f of SHARED)fs.copyFileSync(path.join(root,f),path.join(root,'functions','shared',f));
const {createAcceptFieldEvent}=require('../functions/accept-field-event.js');

const PROJECT='e2e-auditoria';
const LOTE='LOTE-T';
const clone=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x));
const COLECCIONES=['bitacora_lotes','bitacora_bolsas','bitacora_cosechas','inventario_asientos','inventario_movimientos','inventario_compras','inventario_proveedores','inventario_reservas','room_cycles','production_readiness','autoclave_qualification','thermal_mapping','registro_incubadora','field_events','contenedores'];

class FakeFirestore{
  constructor(){this.cols=Object.fromEntries(COLECCIONES.map(c=>[c,new Map()]));}
  set(c,id,data,merge){const m=this.cols[c];const prev=m.get(String(id));m.set(String(id),clone(merge&&prev?{...prev,...data}:data));}
  docs(c){return [...this.cols[c].values()].map(clone);}
  apply(type,a){
    const noFoto=b=>{const {foto,...rest}=b;return rest;};
    switch(type){
      case 'guardarLote':return ['bitacora_lotes',this.set('bitacora_lotes',a[0].id,a[0])];
      case 'actualizarLote':{
        const prev=this.cols.bitacora_lotes.get(String(a[0]))||{};
        const f={...a[1]};
        // arrayUnion de producción para traceEvents y lifecycleEvents.
        for(const k of ['traceEvents','lifecycleEvents']){
          if(Array.isArray(f[k])){const ids=new Set((prev[k]||[]).map(e=>e.id));f[k]=[...(prev[k]||[]),...f[k].filter(e=>!ids.has(e.id))];}
        }
        return ['bitacora_lotes',this.set('bitacora_lotes',a[0],f,true)];
      }
      case 'guardarBolsas':a[0].forEach(b=>this.set('bitacora_bolsas',b.id,noFoto(b)));return ['bitacora_bolsas'];
      case 'actualizarBolsa':return ['bitacora_bolsas',this.set('bitacora_bolsas',a[0],noFoto(a[1]),true)];
      case 'guardarCosecha':return ['bitacora_cosechas',this.set('bitacora_cosechas',a[0].id,a[0])];
      case 'crearDocumento':{const [c,id]=a[0].split('/');this.set(c,id,a[1]);return [c];}
      case 'actualizarDocumento':{const [c,id]=a[0].split('/');this.set(c,id,a[1],true);return [c];}
      case 'crearAsientoInventario':if(!this.cols.inventario_asientos.has(a[0].id))this.set('inventario_asientos',a[0].id,a[0]);return ['inventario_asientos'];
      default:throw new Error('operación desconocida '+type);
    }
  }
  admin(){
    return {
      collection:c=>({doc:id=>({c,id:String(id)})}),
      runTransaction:async fn=>{
        const writes=[];
        const tx={
          get:async ref=>{const d=this.cols[ref.c].get(ref.id);return {exists:d!==undefined,data:()=>clone(d)};},
          set:(ref,data,opts)=>{writes.push([ref,data,opts]);},
        };
        const out=await fn(tx);
        for(const [ref,data,opts] of writes)this.set(ref.c,ref.id,data,opts&&opts.merge);
        return out;
      },
    };
  }
  lote(){return clone(this.cols.bitacora_lotes.get(LOTE));}
  inoculateEvents(){return this.docs('field_events').filter(e=>e.payload&&e.payload.to==='inoculated');}
}

const seedLote={id:LOTE,codigo:'SHI-T-01',especie:'Shiitake',sKey:'shiitake',estado:'enfriamiento',lifecycleState:'cooling',revision:3,numBolsas:2,fechaMezcla:'2026-12-01',operador:'fixture',lifecycleEvents:[]};
const seedBolsas=[
  {id:'T-07',loteId:LOTE,codigo:'SHI-T-01-B07',estado:'sana'},
  {id:'T-08',loteId:LOTE,codigo:'SHI-T-01-B08',estado:'sana'},
];

(async()=>{
 const server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=path.resolve(root,`.${pathname}`);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  let body=fs.readFileSync(file);
  // Transporte callable real (no el simulado) y rol «producción» sin Firestore.
  if(pathname==='/__harness.html')body=body.toString()
    .replace('<script src="simulador-app.js">','<script src="formulator-api.js"></script><script src="simulador-app.js">')
    .replace('<script>window.__setasFieldMockSync = true;</script>','');
  if(pathname==='/simulador-app.js')body=body.toString().replace(
   'const { doc, getDoc } = await import("./vendor/firebase/firebase-firestore.js");',
   'const doc = () => ({}); const getDoc = async () => ({ exists: () => true, data: () => ({ rol: "produccion" }) });'
  );
  res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':'application/octet-stream');
  res.end(body);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base=`http://127.0.0.1:${server.address().port}/__harness.html?view=bitacora`;
 let browser;
 const errors=[];

 // Un «mundo»: un Firestore y N teléfonos (contextos) que lo comparten.
 const newWorld=({bolsas=seedBolsas,lote=seedLote}={})=>{
  const db=new FakeFirestore();
  db.set('bitacora_lotes',lote.id,lote);
  for(const b of bolsas)db.set('bitacora_bolsas',b.id,b);
  const accept=createAcceptFieldEvent({db:db.admin(),resolveRole:async()=>'produccion'});
  const w={db,phones:[],hold:false,acceptCalls:[],rechazos:[],loseNextResponse:false,bolsas,lote};
  w.deliver=async(phone,c)=>phone.page.evaluate(({c,docs})=>{const f=window.__subs&&window.__subs[c];if(f)f({coleccion:c,docs,fromCache:false,at:Date.now()});},{c,docs:db.docs(c)}).catch(()=>{});
  w.broadcast=async cols=>{if(w.hold)return;for(const p of w.phones){if(p.offline)continue;for(const c of cols)await w.deliver(p,c);}};
  w.open=async(name,{width=390,height=844}={})=>{
   const uid='op_'+name;
   const ctx=await browser.newContext({viewport:{width,height}});
   const page=await ctx.newPage();
   page.setDefaultTimeout(8000);
   const phone={name,uid,ctx,page,offline:false,displayName:'Operario '+name};
   w.phones.push(phone);
   page.on('pageerror',e=>errors.push(`${name}: ${e.message}`));
   await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.hostname===`us-central1-${PROJECT}.cloudfunctions.net`&&url.pathname==='/acceptFieldEvent'){
     if(phone.offline){await route.abort('internetdisconnected');return;}
     const envelope=JSON.parse(route.request().postData()).data;
     try{
      const result=await accept(envelope,{uid});
      w.acceptCalls.push({uid,id:envelope.event.id,to:envelope.event.payload?.to});
      if(w.loseNextResponse){w.loseNextResponse=false;await route.abort('connectionreset');return;}
      await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({result})});
      setTimeout(()=>w.broadcast(['bitacora_lotes']),0);
     }catch(err){
      w.acceptCalls.push({uid,id:envelope.event.id,to:envelope.event.payload?.to,rejected:err.code});
      w.rechazos.push(err.code||err.message);
      await route.fulfill({status:400,contentType:'application/json',body:JSON.stringify({error:{message:err.message,details:{code:err.code}}})});
     }
     return;
    }
    return url.hostname==='127.0.0.1'?route.continue():route.abort();
   });
   await page.exposeFunction('__remoteWrite',async(type,args)=>{
    if(phone.offline)throw new Error('sin conexión');
    const [c]=db.apply(type,args);setTimeout(()=>w.broadcast([c]),0);return {ok:true};
   });
   await page.exposeFunction('__remoteSubscribe',async c=>{if(!phone.offline)setTimeout(()=>w.deliver(phone,c),0);});
   await page.exposeFunction('__readAccepted',async id=>{
    const d=db.cols.field_events.get(id);
    return d?{...clone(d),acceptedAt:d.receipt.acceptedAt}:null;
   });
   await page.addInitScript(({project,uid,displayName,lote,bolsas})=>{
    if(!sessionStorage.getItem('audit-init')){
     sessionStorage.setItem('audit-init','1');
     localStorage.clear();
     localStorage.setItem('sdp_seeded','1');
     localStorage.setItem('sdp_lotes','[]');
     localStorage.setItem('sdp_bit_lotes',JSON.stringify([lote]));
     localStorage.setItem('sdp_bit_bolsas',JSON.stringify(bolsas));
     for(const k of ['sdp_bit_cosechas','sdp_bit_tasks','sdp_sync_queue'])localStorage.setItem(k,'[]');
    }
    window.SetasFirebase={app:{options:{projectId:project}},auth:{currentUser:{uid,displayName,getIdToken:async()=>'token-e2e'}}};
    const wr=type=>(...args)=>window.__remoteWrite(type,JSON.parse(JSON.stringify(args)));
    window.__subs={};
    window.SetasBitacoraDB=Object.fromEntries(['guardarLote','actualizarLote','guardarBolsas','actualizarBolsa','guardarCosecha','eliminarCosecha','eliminarLoteCascade'].map(t=>[t,wr(t)]));
    window.SetasRemoteSyncDB={
     ...Object.fromEntries(['crearDocumento','actualizarDocumento','eliminarDocumento','crearAsientoInventario'].map(t=>[t,wr(t)])),
     suscribirColeccion:(c,onData)=>{window.__subs[c]=onData;window.__remoteSubscribe(c);return ()=>{delete window.__subs[c];};},
     leerEventoAceptado:id=>window.__readAccepted(id),
    };
   },{project:PROJECT,uid,displayName:phone.displayName,lote,bolsas});
   await page.goto(base);
   return phone;
  };
  return w;
 };

 const queueLen=p=>p.page.evaluate(()=>JSON.parse(localStorage.getItem('sdp_sync_queue')||'[]').length);
 const goOnline=async(w,p)=>{
  p.offline=false;
  // El planificador de sincronización puede volver a encolar, durante un
  // drenaje en curso, una operación que ya estaba en la cola; esa copia queda
  // en localStorage pero no en la memoria del drenador hasta reiniciar la app.
  // Se imita lo que haría el operario: reabrir la app y dejar que drene.
  for(let ronda=0;ronda<3;ronda++){
   for(let i=0;i<20;i++){
    await p.page.evaluate(()=>window.dispatchEvent(new Event('online')));
    await p.page.waitForTimeout(150);
    if(await queueLen(p)===0)return;
   }
   await p.page.reload();
   await p.page.waitForFunction(()=>window.SetasSyncQueue&&document.querySelector('.app-rail-mobile, .app-rail'));
  }
  throw Error(`la cola de ${p.name} no se vació: ${await p.page.evaluate(()=>localStorage.getItem('sdp_sync_queue'))}`);
 };
 const settle=async(w)=>{await w.broadcast(['bitacora_lotes','bitacora_bolsas']);for(const p of w.phones)await p.page.waitForTimeout(150);};
 const lotePhone=(p)=>p.page.evaluate(id=>JSON.parse(localStorage.getItem('sdp_bit_lotes')).find(l=>l.id===id),LOTE);
 const traceOf=async p=>(await lotePhone(p)).traceEvents||[];

 const cerrarAvisos=async p=>{
  for(let i=0;i<3;i++){
   const ok=p.page.locator('.inv-modal-bg').getByRole('button',{name:/^(Aceptar|Entendido|Cerrar)$/i});
   if(!(await ok.count()))return;
   await ok.first().click();
  }
 };
 // Abre la ficha móvil del lote y devuelve el panel de trazabilidad.
 const abrir=async p=>{
  await cerrarAvisos(p);
  await p.page.locator('.app-rail-mobile [data-dest="lotes"]').click();
  const card=p.page.locator(`.panel.sdp-lote[data-lote-id="${LOTE}"]`).first();
  await card.waitFor({state:'visible'});await card.click();
  const detail=p.page.locator('[data-testid="ux-v2-batch-detail-mobile"]');
  await detail.waitFor({state:'visible'});
  const trace=detail.getByTestId('bolsa-trace-panel');
  await expect(trace).toBeVisible();
  return {detail,trace};
 };
 const selectBag=async(trace,code)=>trace.locator('label').filter({hasText:code}).locator('input[type="checkbox"]').check();
 const save=trace=>trace.getByRole('button',{name:'Guardar registro',exact:true}).click();
 const registrarCarga=async(p,bag,fecha)=>{
  const {trace}=await abrir(p);
  await trace.getByRole('button',{name:'Carga de autoclave'}).click();
  await selectBag(trace,bag);
  await trace.getByLabel('Fecha',{exact:true}).fill(fecha);
  const shown=(await trace.getByTestId('carga-codigo').innerText()).replace('Código de la carga: ','').trim();
  await save(trace);
  await expect(trace.getByRole('region',{name:'Registro de trazabilidad'})).toHaveCount(0);
  return shown;
 };
 const abrirBolsa=async(trace,code)=>{
  await trace.locator('button[aria-expanded]').filter({hasText:code}).click();
  return trace.getByTestId('bolsa-trace-detail');
 };
 const closeAll=async w=>{for(const p of w.phones)await p.ctx.close();w.phones.length=0;};
 const cargaEvents=ev=>ev.filter(e=>e.type==='carga');

 try{
  browser=await chromium.launch(launchOptions());

  // ── 1. Conflicto de carga entre dos teléfonos ─────────────────────────────
  for(const [orden,resuelve,haciaNueve] of [['AB','A',true],['BA','B',false]]){
   const w=newWorld();
   const A=await w.open('A'),B=await w.open('B');
   A.offline=true;B.offline=true;
   const codigo09=await registrarCarga(A,'B07','2026-12-02T09:00');
   const codigo12=await registrarCarga(B,'B07','2026-12-02T12:00');
   assert.notEqual(codigo09,codigo12);
   // A libera la de 09:00 (aún sin conexión).
   {
    const {trace}=await abrir(A);
    await trace.getByRole('button',{name:'Decisión de liberación'}).click();
    await trace.locator('select').nth(0).selectOption({label:codigo09});
    await trace.locator('select').nth(1).selectOption('liberada');
    await trace.getByLabel('Fecha',{exact:true}).fill('2026-12-02');
    await trace.getByLabel('Nota de la decisión').fill('Liberada tras revisar el indicador');
    await save(trace);
   }
   const id09=cargaEvents(await traceOf(A))[0].id,id12=cargaEvents(await traceOf(B))[0].id;
   // Sincroniza en el orden indicado.
   const [first,second]=orden==='AB'?[A,B]:[B,A];
   await goOnline(w,first);await goOnline(w,second);await settle(w);
   const server=w.db.lote();
   assert.deepEqual(cargaEvents(server.traceEvents).map(e=>e.id).sort(),[id09,id12].sort(),`orden ${orden}: el servidor tiene las dos cargas`);
   for(const p of [A,B]){
    await p.page.reload();
    const {trace}=await abrir(p);
    const detail=await abrirBolsa(trace,'B07');
    await expect(detail).toContainText('Conflicto de carga · pendiente de resolver');
    await expect(detail).toContainText(codigo09);await expect(detail).toContainText(codigo12);
    await expect(trace).toContainText('liberacion');
   }
   // Resuelve el teléfono indicado hacia la carga elegida.
   const R=resuelve==='A'?A:B,O=resuelve==='A'?B:A;
   const destino=haciaNueve?codigo09:codigo12,otra=haciaNueve?codigo12:codigo09;
   {
    const {trace}=await abrir(R);
    await trace.getByRole('button',{name:'Corregir asignación'}).click();
    await selectBag(trace,'B07');
    await trace.locator('select').nth(0).selectOption('cargaId');
    const opciones=await trace.locator('select').nth(1).locator('option').allInnerTexts();
    assert.deepEqual(opciones.slice(1).sort(),[codigo09,codigo12].sort(),'solo las dos cargas en conflicto');
    await trace.locator('select').nth(1).selectOption({label:destino});
    await trace.getByLabel('Motivo de la corrección').fill(`Confirmado en campo: B07 entró en la carga de ${haciaNueve?'09:00':'12:00'}`);
    await save(trace);
    const detail=await abrirBolsa(trace,'B07');
    await expect(detail).not.toContainText('Conflicto de carga');
    await expect(detail).toContainText(`Carga real: ${destino}`);
    await expect(detail).toContainText(haciaNueve?'Liberada':'Pendiente de liberación');
    // Las dos referencias, en la bolsa; quién resolvió, en el historial.
    await expect(detail).toContainText(id09);await expect(detail).toContainText(id12);
    const hist=trace.getByRole('heading',{name:'Historial de trazabilidad'}).locator('..').locator('ol');
    // Historial: las dos referencias (anterior → nueva), motivo y quién.
    const linea=hist.locator('li').filter({hasText:'Corrección de carga'});
    await expect(linea).toHaveCount(1);
    await expect(linea).toContainText(`B07: ${otra} → ${destino}`);
    await expect(linea).toContainText(`Motivo: Confirmado en campo: B07 entró en la carga de ${haciaNueve?'09:00':'12:00'}`);
    await expect(linea).toContainText(R.displayName);
   }
   // El evento persistido conserva motivo, las dos referencias y al autor.
   await goOnline(w,R);await settle(w);
   const fix=(w.db.lote().traceEvents||[]).find(e=>e.type==='correccion');
   assert.ok(fix,'la corrección llegó al servidor');
   assert.equal(fix.data.field,'cargaId');
   assert.equal(fix.data.targetId,haciaNueve?id09:id12,'destino');
   assert.equal(fix.data.previousIds,haciaNueve?id12:id09,'la otra referencia queda en el evento');
   assert.match(fix.data.reason,/Confirmado en campo/);
   assert.deepEqual(fix.actor,{uid:R.uid,name:R.displayName},'quién resolvió');
   // El otro teléfono recibe la resolución y ya no ve conflicto.
   await O.page.reload();
   {
    const {trace}=await abrir(O);
    const detail=await abrirBolsa(trace,'B07');
    await expect(detail).not.toContainText('Conflicto de carga');
    await expect(detail).toContainText(`Carga real: ${destino}`);
    void otra;
   }
   await closeAll(w);
   console.log(`OK 1. conflicto de carga, sincroniza ${orden}, resuelve ${R.name} hacia ${haciaNueve?'09:00':'12:00'}`);
  }

  // ── 2. Códigos de carga estables con fecha idéntica ───────────────────────
  for(const orden of ['AB','BA']){
   const w=newWorld();
   const A=await w.open('A'),B=await w.open('B');
   A.offline=true;B.offline=true;
   const codigoA=await registrarCarga(A,'B07','2026-12-02T10:00');
   const codigoB=await registrarCarga(B,'B08','2026-12-02T10:00');
   assert.notEqual(codigoA,codigoB,'misma fecha, códigos distintos por el sufijo del identificador');
   assert.equal(codigoA.slice(0,-4),codigoB.slice(0,-4),'misma fecha y hora, solo difiere el sufijo');
   const [first,second]=orden==='AB'?[A,B]:[B,A];
   await goOnline(w,first);await goOnline(w,second);await settle(w);
   for(const p of [A,B]){
    await p.page.reload();
    const {trace}=await abrir(p);
    const d07=await abrirBolsa(trace,'B07');
    await expect(d07).toContainText(`Carga real: ${codigoA} · Pendiente de liberación`);
    const d08=await abrirBolsa(trace,'B08');
    await expect(d08).toContainText(`Carga real: ${codigoB} · Pendiente de liberación`);
    const codes=cargaEvents(await traceOf(p)).map(e=>e.data.codigo).sort();
    assert.deepEqual(codes,[codigoA,codigoB].sort(),`${p.name}: el código persistido es el mostrado antes de confirmar`);
   }
   await closeAll(w);
   console.log(`OK 2. códigos estables con fecha idéntica, sincroniza ${orden}`);
  }

  // ── 3a. Bolsa pendiente pasa a contaminada: el lote cierra una vez ────────
  {
   const w=newWorld();
   const A=await w.open('A');
   const {trace}=await abrir(A);
   await trace.getByRole('button',{name:'Inoculación por fecha'}).click();
   await trace.getByLabel('Lote de semilla usado').fill('SPW-T-01');
   await selectBag(trace,'B07');
   await save(trace);
   await expect(trace).toContainText('1 de 2 inoculadas');
   await A.page.waitForTimeout(600);
   assert.equal(w.db.inoculateEvents().length,0,'con una bolsa pendiente no hay cierre');
   // B08 pasa a contaminada. La ficha móvil no ofrece cambiar el estado de una
   // bolsa; la tabla de bolsas solo está en la ficha de escritorio, así que el
   // mismo teléfono se abre ancho (tableta/escritorio) para ese único paso.
   await A.page.setViewportSize({width:1280,height:800});
   await A.page.reload();
   await cerrarAvisos(A);
   await A.page.locator(`.panel.sdp-lote[data-lote-id="${LOTE}"]`).first().click();
   await A.page.locator('[data-testid="ux-v2-batch-detail"]').getByRole('button',{name:'Ver tabla de bolsas',exact:true}).click();
   await A.page.getByLabel('Estado de la bolsa SHI-T-01-B08').selectOption('contaminada');
   await expect.poll(()=>w.db.inoculateEvents().length,{message:'el lote no cerró al contaminarse la última pendiente'}).toBe(1);
   await A.page.waitForTimeout(500);
   assert.equal(w.db.inoculateEvents().length,1,'se cierra una sola vez');
   assert.equal(w.db.lote().revision,4);
   assert.equal(w.db.lote().lifecycleState,'inoculated');
   await closeAll(w);
   console.log('OK 3a. contaminada como última bolsa pendiente cierra el lote una vez');
  }

  // ── 3b. Acción de escritorio ──────────────────────────────────────────────
  {
   // Con bolsas pendientes: evento masivo y un solo cierre.
   const w=newWorld();
   const D=await w.open('D',{width:1280,height:800});
   await D.page.locator(`.panel.sdp-lote[data-lote-id="${LOTE}"]`).first().click();
   const d=D.page.locator('[data-testid="ux-v2-batch-detail"]');
   await expect(d).toBeVisible();
   const dlg=D.page.getByRole('dialog',{name:'Confirmar inoculación'});
   const colaLocal=()=>D.page.evaluate(async uid=>{const Q=window.SetasFieldEventQueue,db=await Q.initializeQueue();return (await Q.recoverEventsByAccount(db,uid)).length;},D.uid);
   const inocDesk=async()=>(await traceOf(D)).filter(e=>e.type==='inoculacion');
   // Cancelar y Escape no escriben nada.
   const hoy=new Date().toLocaleDateString('en-CA',{timeZone:'America/Bogota'});
   for(const salir of ['cancelar','escape']){
    await d.getByRole('button',{name:/^Inocular/i}).first().click();
    await expect(dlg).toBeVisible();
    await expect(dlg.getByLabel('Fecha de inoculación')).toHaveValue(hoy);
    await expect(dlg.getByTestId('desktop-inoc-count')).toHaveText(`Confirmas 2 bolsas inoculadas el ${hoy}`);
    await dlg.getByLabel('Lote de semilla usado').fill('SPW-NO');
    if(salir==='cancelar')await dlg.getByRole('button',{name:'Cancelar'}).click();else await D.page.keyboard.press('Escape');
    await expect(dlg).toHaveCount(0);
    await D.page.waitForTimeout(300);
    assert.equal((await inocDesk()).length,0,`${salir}: sin evento de inoculación`);
    assert.notEqual((await lotePhone(D)).spawnLotId,'SPW-NO',`${salir}: el lote no cambia`);
    assert.equal(await colaLocal(),0,`${salir}: sin entrada en la cola de campo`);
    assert.equal(w.db.inoculateEvents().length,0,`${salir}: sin cierre`);
   }
   // Fecha anterior y selección parcial: se guardan tal cual y no cierra.
   await d.getByRole('button',{name:/^Inocular/i}).first().click();
   await dlg.getByLabel('Fecha de inoculación').fill('2026-12-05');
   await dlg.getByRole('checkbox',{name:/B08/}).uncheck();
   await expect(dlg.getByTestId('desktop-inoc-count')).toHaveText('Confirmas 1 bolsas inoculadas el 2026-12-05');
   await dlg.getByLabel('Lote de semilla usado').fill('SPW-DESK-01');
   await dlg.getByRole('button',{name:'Registrar inoculación'}).click();
   await expect(D.page.locator('body')).toContainText('1 de 2 inoculadas');
   await D.page.waitForTimeout(600);
   const parcial=await inocDesk();
   assert.equal(parcial.length,1);
   assert.deepEqual(parcial[0].bagIds,['T-07']);
   assert.equal(parcial[0].data.fecha,'2026-12-05','la fecha anterior se guarda como se ingresó');
   assert.equal(w.db.inoculateEvents().length,0,'con una bolsa pendiente no cierra');
   await cerrarAvisos(D);
   // Completar la pendiente cierra una vez.
   await d.getByRole('button',{name:/^Inocular/i}).first().click();
   await expect(dlg.getByRole('checkbox')).toHaveCount(1);
   await dlg.getByRole('button',{name:'Registrar inoculación'}).click();
   await expect.poll(()=>w.db.inoculateEvents().length).toBe(1);
   await D.page.waitForTimeout(500);
   assert.equal(w.db.inoculateEvents().length,1);
   assert.equal(w.db.lote().revision,4);
   await goOnline(w,D);
   await expect.poll(()=>(w.db.lote().traceEvents||[]).filter(e=>e.type==='inoculacion').length,{message:'los eventos suben al servidor'}).toBe(2);
   const bulk=(w.db.lote().traceEvents||[]).filter(e=>e.type==='inoculacion');
   assert.equal(bulk.length,2,'un evento por confirmación');
   assert.deepEqual(bulk.flatMap(e=>e.bagIds).sort(),['T-07','T-08']);
   await closeAll(w);
   // Sin bolsas: avisa 0 de 0 y no cierra.
   const w0=newWorld({bolsas:[],lote:{...seedLote,numBolsas:0}});
   const Z=await w0.open('Z',{width:1280,height:800});
   await Z.page.locator(`.panel.sdp-lote[data-lote-id="${LOTE}"]`).first().click();
   const dz=Z.page.locator('[data-testid="ux-v2-batch-detail"]');
   await expect(dz).toBeVisible();
   await dz.getByRole('button',{name:/^Inocular/i}).first().click();
   // Sin bolsas no hay nada que confirmar: ofrece registrarlas.
   const reg=Z.page.getByRole('dialog',{name:'Registrar bolsas'});
   await expect(reg).toContainText('0 de 0 inoculadas. Registra primero las bolsas del lote para poder inocular.');
   await reg.getByRole('button',{name:'Cancelar'}).click();
   await Z.page.waitForTimeout(500);
   assert.equal(w0.db.docs('bitacora_bolsas').length,0,'Cancelar no escribe bolsas');
   assert.equal(w0.db.inoculateEvents().length,0,'sin bolsas no se cierra');
   assert.equal(w0.db.lote().revision,3);
   assert.equal(w0.acceptCalls.length,0);
   // Registrar dos bolsas desde el diálogo; quedan pendientes, sin cierre.
   await dz.getByRole('button',{name:/^Inocular/i}).first().click();
   await reg.getByLabel('Bolsas a registrar').fill('2');
   await reg.getByLabel('Peso húmedo por bolsa (kg)').fill('2');
   await expect(reg.getByTestId('registrar-bolsas-resumen')).toContainText('-B01 a ');
   await reg.getByRole('button',{name:'Registrar bolsas'}).click();
   await expect(Z.page.locator('body')).toContainText('Se registraron 2 bolsas');
   await cerrarAvisos(Z);
   // La cola se drena al montar, cada 15 s y con 'online'; se fuerza la pasada.
   await Z.page.evaluate(()=>window.dispatchEvent(new Event('online')));
   await expect.poll(()=>w0.db.docs('bitacora_bolsas').map(b=>b.codigo).sort().join(',')).toMatch(/-B01,.*-B02$/);
   assert.equal(w0.db.inoculateEvents().length,0,'registrar bolsas no cierra la inoculación');
   await dz.getByRole('button',{name:/^Inocular/i}).first().click();
   const dlgZ=Z.page.getByRole('dialog',{name:'Confirmar inoculación'});
   await expect(dlgZ.getByTestId('desktop-inoc-count')).toContainText('Confirmas 2 bolsas');
   await dlgZ.getByRole('button',{name:'Cancelar'}).click();
   await closeAll(w0);
   console.log('OK 3b. escritorio: evento masivo y un cierre; sin bolsas ofrece registrarlas, Cancelar no escribe y tras registrar 2 se puede inocular');
  }

  // ── 3c. Dos teléfonos inoculan por separado y sincronizan ─────────────────
  {
   const w=newWorld();
   const A=await w.open('A'),B=await w.open('B');
   A.offline=true;B.offline=true;
   const inocular=async(p,bag)=>{
    const {trace}=await abrir(p);
    await trace.getByRole('button',{name:'Inoculación por fecha'}).click();
    await trace.getByLabel('Lote de semilla usado').fill('SPW-T-01');
    await selectBag(trace,bag);
    await save(trace);
    await expect(trace).toContainText('1 de 2 inoculadas');
   };
   await inocular(A,'B07');await inocular(B,'B08');
   // Los dos suben sus bolsas sin avisarse; al liberar las notificaciones los
   // dos ven el lote completo a la vez y los dos piden el cierre.
   w.hold=true;
   await goOnline(w,A);await goOnline(w,B);
   assert.equal(w.db.inoculateEvents().length,0);
   w.hold=false;
   await w.broadcast(['bitacora_lotes','bitacora_bolsas']);
   await expect.poll(()=>w.db.inoculateEvents().length,{timeout:15000}).toBe(1);
   await expect.poll(()=>w.acceptCalls.filter(c=>c.to==='inoculated').length,{timeout:15000}).toBe(2);
   const cierre=w.db.inoculateEvents()[0];
   assert.equal(w.db.lote().revision,4,'revisión +1');
   assert.deepEqual(w.rechazos,['content_mismatch'],'el otro cierre queda superado');
   const perdedor=cierre.operatorId==='op_A'?B:A;
   await expect(perdedor.page.locator('body')).toContainText(new RegExp(`El cierre de inoculación ya lo registró (.+ \\()?${cierre.operatorId}\\)? el \\d`),{timeout:10000});
   // Tras reconectar y recargar, el historial del perdedor muestra un único
   // cierre confirmado con el autor aceptado y su propio intento como intento.
   await goOnline(w,perdedor);await settle(w);
   await perdedor.page.reload();
   await cerrarAvisos(perdedor);
   // Regla de cierre único en cualquier dispositivo: un cierre confirmado
   // con el autor aceptado; las entradas del perdedor, como intento.
   const ganador=perdedor===A?B:A;
   const historial=async(p,quien)=>{
    const {detail}=await abrir(p);
    const items=detail.locator('.sdp-timeline li');
    await expect(items.filter({hasText:'Intento de cierre (registrado en otro dispositivo)'}).first(),`${quien}: intento rotulado`).toBeVisible({timeout:10000});
    const confirmados=items.filter({hasText:/→ Inoculad/});
    await expect(confirmados,`${quien}: un solo cierre confirmado`).toHaveCount(1);
    await expect(confirmados).toContainText(`Cierre aceptado · ${ganador.displayName} (${cierre.operatorId})`);
    for(const t of await items.filter({hasText:'Intento de cierre'}).allInnerTexts()) assert.ok(!t.includes('Cierre aceptado'),`${quien}: el intento no se atribuye como cierre`);
   };
   await historial(perdedor,'perdedor');
   // La marca sube con la bitácora del lote y la ven los demás.
   await goOnline(w,perdedor);await settle(w);
   assert.ok((w.db.lote().lifecycleEvents||[]).some(e=>e.type==='close_attempt_superseded'),'la marca llegó al servidor');
   await ganador.page.reload();await settle(w);
   await historial(ganador,'ganador');
   const C=await w.open('C');await settle(w);
   await expect.poll(async()=>((await lotePhone(C)).lifecycleEvents||[]).some(e=>e.type==='close_attempt_superseded'),{message:'C recibe la bitácora del servidor'}).toBe(true);
   await historial(C,'instalación nueva');
   await closeAll(w);
   console.log('OK 3c. dos teléfonos inoculan por separado: un cierre, revisión +1, el otro ve al autor real');
  }

  // ── 4. Inoculación en dos días desde las dos entradas ─────────────────────
  for(const [entrada,perdida] of [['ficha',false],['fecha',false],['ficha',true]]){
   const w=newWorld();
   const A=await w.open('A');
   const c07=await registrarCarga(A,'B07','2026-12-08T10:00');
   const c08=await registrarCarga(A,'B08','2026-12-08T14:00');
   const inocular=async(bag,fecha)=>{
    const {detail,trace}=await abrir(A);
    if(entrada==='ficha')await detail.getByRole('button',{name:/Inocular/i}).first().click();
    else await trace.getByRole('button',{name:'Inoculación por fecha'}).click();
    await trace.getByLabel('Lote de semilla usado').fill('SPW-T-02');
    await trace.getByLabel('Fecha',{exact:true}).fill(fecha);
    await selectBag(trace,bag);
    await save(trace);
    return trace;
   };
   let trace=await inocular('B07','2026-12-09');
   await expect(trace).toContainText('1 de 2 inoculadas');
   await A.page.waitForTimeout(500);
   await A.page.reload();
   ({trace}=await abrir(A));
   await expect(trace).toContainText('1 de 2 inoculadas');
   await expect(trace).toContainText('Pendientes de inoculación: SHI-T-01-B08');
   assert.equal((await lotePhone(A)).lifecycleState,'cooling','el lote sigue en su etapa anterior');
   assert.equal(w.db.inoculateEvents().length,0);
   assert.equal(w.db.lote().revision,3);
   if(perdida)w.loseNextResponse=true;
   trace=await inocular('B08','2026-12-10');
   await expect(trace).toContainText('2 de 2 inoculadas');
   if(perdida){
    await expect.poll(()=>w.acceptCalls.filter(c=>c.to==='inoculated').length).toBe(1);
    assert.equal(w.db.inoculateEvents().length,1,'el servidor aceptó aunque la respuesta se perdió');
    assert.equal((await lotePhone(A)).lifecycleState,'cooling','el teléfono no vio el recibo');
    // Sin señal: el reenvío al volver devuelve el mismo recibo.
    for(let i=0;i<40&&w.acceptCalls.filter(c=>c.to==='inoculated').length<2;i++){await A.page.evaluate(()=>window.dispatchEvent(new Event('online')));await A.page.waitForTimeout(250);}
    assert.equal(w.acceptCalls.filter(c=>c.to==='inoculated').length,2,'hubo reenvío');
    await settle(w);
   }
   await expect.poll(async()=>(await lotePhone(A)).lifecycleState,{timeout:10000}).toBe('inoculated');
   await A.page.waitForTimeout(500);
   assert.equal(w.db.inoculateEvents().length,1,'un solo inoculated aceptado');
   assert.equal(w.db.lote().revision,4,'la revisión avanzó una sola vez');
   assert.deepEqual(w.rechazos,[]);
   // Las dos fechas, las cargas y los códigos se conservan, aquí y en el servidor.
   await goOnline(w,A);
   const srv=w.db.lote().traceEvents||[];
   assert.deepEqual(srv.filter(e=>e.type==='inoculacion').map(e=>e.data.fecha).sort(),['2026-12-09','2026-12-10']);
   assert.deepEqual(srv.filter(e=>e.type==='carga').map(e=>e.data.codigo).sort(),[c07,c08].sort());
   await A.page.reload();
   ({trace}=await abrir(A));
   const d07=await abrirBolsa(trace,'B07');
   await expect(d07).toContainText('Inoculación: 2026-12-09');
   await expect(d07).toContainText(`Carga real: ${c07}`);
   const d08=await abrirBolsa(trace,'B08');
   await expect(d08).toContainText('Inoculación: 2026-12-10');
   await expect(d08).toContainText(`Carga real: ${c08}`);
   await closeAll(w);
   console.log(`OK 4. inoculación en dos días (${entrada})${perdida?' con respuesta perdida':''}: un cierre, revisión +1`);
  }

  assert.deepEqual(errors,[]);
 }finally{
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
 }
})().catch(err=>{console.error(err);process.exitCode=1;});
