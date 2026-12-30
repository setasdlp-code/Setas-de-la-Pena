'use strict';
// Dos dispositivos, un servidor (ADR-0009). Cada contexto del navegador tiene
// su propio localStorage, como dos teléfonos. El "Firestore" es un servidor en
// memoria en Node con la misma semántica que firebase/bitacora-sync.js y
// firebase/remote-sync.js; las lecturas en vivo se entregan a cada página como
// las entregaría onSnapshot. Lo que se prueba es la app real: la cola, el
// planificador y la proyección de Bodega montados en React.
// Ejecutar: node e2e/multi-device-sync.browser.cjs
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const { launchOptions } = require('../chromium-path.cjs');
const root=path.resolve(__dirname,'..');
const {qualifiedJournal}=require('./autoclave-fixture.cjs');
const AQ_JOURNAL=qualifiedJournal();

const COLECCIONES=['bitacora_lotes','bitacora_bolsas','bitacora_cosechas','inventario_asientos','inventario_movimientos','inventario_compras','inventario_proveedores','inventario_reservas','room_cycles','production_readiness','autoclave_qualification','thermal_mapping','registro_incubadora'];
const clone=x=>JSON.parse(JSON.stringify(x));

class FakeFirestore{
  constructor(){this.cols=Object.fromEntries(COLECCIONES.map(c=>[c,new Map()]));}
  set(c,id,data,merge){const m=this.cols[c];const prev=m.get(String(id));m.set(String(id),clone(merge&&prev?{...prev,...data}:data));}
  docs(c){return [...this.cols[c].values()].map(clone);}
  apply(type,a){
    const tomb={deleted:true};
    const noFoto=b=>{const {foto,...rest}=b;return rest;};
    switch(type){
      case 'guardarLote':return ['bitacora_lotes',this.set('bitacora_lotes',a[0].id,a[0])];
      case 'actualizarLote':return ['bitacora_lotes',this.set('bitacora_lotes',a[0],a[1],true)];
      case 'guardarBolsas':a[0].forEach(b=>this.set('bitacora_bolsas',b.id,noFoto(b)));return ['bitacora_bolsas'];
      case 'actualizarBolsa':return ['bitacora_bolsas',this.set('bitacora_bolsas',a[0],noFoto(a[1]),true)];
      case 'guardarCosecha':return ['bitacora_cosechas',this.set('bitacora_cosechas',a[0].id,a[0])];
      case 'eliminarCosecha':return ['bitacora_cosechas',this.set('bitacora_cosechas',a[0],tomb,true)];
      case 'eliminarLoteCascade':this.set('bitacora_lotes',a[0],tomb,true);return ['bitacora_lotes'];
      case 'crearDocumento':{const [c,id]=a[0].split('/');this.set(c,id,a[1]);return [c];}
      case 'actualizarDocumento':{const [c,id]=a[0].split('/');this.set(c,id,a[1],true);return [c];}
      case 'eliminarDocumento':{const [c,id]=a[0].split('/');this.set(c,id,tomb,true);return [c];}
      case 'crearAsientoInventario':if(!this.cols.inventario_asientos.has(a[0].id))this.set('inventario_asientos',a[0].id,a[0]);return ['inventario_asientos'];
      default:throw new Error('operación desconocida '+type);
    }
  }
}

const stockDe=(page,ing)=>page.evaluate(id=>JSON.parse(localStorage.getItem('sdp_lotes')||'[]')
  .filter(l=>l.ingredienteId===id&&l.activo).reduce((s,l)=>s+(Number(l.cantidadKgDisponible)||0),0),ing);

(async()=>{
 const server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=path.resolve(root,`.${pathname}`);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':'application/octet-stream');
  res.end(fs.readFileSync(file));
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url=`http://127.0.0.1:${server.address().port}/__harness.html?view=inventario`;
 const db=new FakeFirestore();
 const pages=[];
 // Mientras `hold` está activo el servidor acepta escrituras pero no avisa a
 // nadie: los dos equipos trabajan sin verse, como sin señal.
 let hold=false;
 const deliver=async(page,c)=>page.evaluate(({c,docs})=>{const f=window.__subs&&window.__subs[c];if(f)f({coleccion:c,docs,fromCache:false,at:Date.now()});},{c,docs:db.docs(c)});
 const broadcast=async cols=>{if(hold)return;for(const p of pages)for(const c of cols)await deliver(p,c).catch(()=>{});};

 let browser;
 try{
  browser=await chromium.launch(launchOptions());
  const errores=[];
  const abrir=async(nombre,seed)=>{
   const ctx=await browser.newContext({viewport:{width:1280,height:900}});
   const page=await ctx.newPage();
   page.on('pageerror',e=>errores.push(`${nombre}: ${e.message}`));
   await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
   await page.exposeFunction('__remoteWrite',async(type,args)=>{const [c]=db.apply(type,args);setTimeout(()=>broadcast([c]),0);return {ok:true};});
   await page.exposeFunction('__remoteSubscribe',async c=>{setTimeout(()=>deliver(page,c).catch(()=>{}),0);});
   await page.addInitScript(seedData=>{
    localStorage.setItem('sdp_seeded','1');
    for(const [k,v] of Object.entries(seedData)) localStorage.setItem(k,JSON.stringify(v));
    const w=(type)=>(...args)=>window.__remoteWrite(type,JSON.parse(JSON.stringify(args)));
    window.__subs={};
    window.SetasBitacoraDB=Object.fromEntries(['guardarLote','actualizarLote','guardarBolsas','actualizarBolsa','guardarCosecha','eliminarCosecha','eliminarLoteCascade'].map(t=>[t,w(t)]));
    window.SetasRemoteSyncDB={
     ...Object.fromEntries(['crearDocumento','actualizarDocumento','eliminarDocumento','crearAsientoInventario'].map(t=>[t,w(t)])),
     suscribirColeccion:(c,onData)=>{window.__subs[c]=onData;window.__remoteSubscribe(c);return ()=>{delete window.__subs[c];};},
    };
   },seed);
   await page.goto(url);
   await page.waitForFunction(n=>Object.keys(window.__subs||{}).length===n,COLECCIONES.length);
   pages.push(page);
   return page;
  };
  // El drenador corre cada 15 s y con el evento 'online'; aquí se dispara a
  // mano hasta que la condición se cumpla.
  const drenarHasta=async(page,cond,msg)=>{
   for(let i=0;i<40;i++){
    if(await cond())return;
    await page.evaluate(()=>window.dispatchEvent(new Event('online')));
    await page.waitForTimeout(250);
   }
   assert.fail(msg);
  };

  // ── 1. Bodega y Bitácora de A llegan a B ─────────────────────────────────
  const A=await abrir('A',{
   sdp_lotes:[{id:'fx-1',ingredienteId:'paja_trigo',compraId:'compra_fx',activo:true,cantidadKgTotal:10,cantidadKgDisponible:10,precioPorKgCOP:1000,fechaIngreso:'2026-10-01',unidad:'kg'}],
   sdp_movimientos:[],sdp_compras:[],sdp_inv_reservas:[],
   sdp_proveedores:[{id:'prov_test',nombre:'Proveedor de Prueba',tipo:'directo',municipio:'Tenjo'}],
   sdp_bit_lotes:[{id:'BIT_E2E',codigo:'SDP-E2E-01',especie:'ostreatus',estado:'incubacion',numBolsas:0,createdAt:'2026-10-01T10:00:00.000Z'}],
   // Calificación del autoclave y offsets de incubación registrados en A.
   sdp_autoclave_qualification_v1:AQ_JOURNAL,
   sdp_thermal_mapping_v1:[{schema:'setas.thermal-mapping.v1',kind:'offsets',id:'OFF_E2E',at:'2026-11-10T12:00:00.000Z',by:'Operador A',reference:'median',timeKind:'elapsed',durationH:50,samples:1500,probes:{DS_A:{offsetC:0.3,n:1500},DS_B:{offsetC:0,n:1500}}}],
   // Revisión de requisitos hecha en A antes de que B exista.
   sdp_production_readiness:[{schema:'setas.production-readiness.v1',id:'PR_E2E',requirementId:'equipment',status:'blocked',reviewer:'Operador A',reference:'AC-0413',notes:'Bioindicador con crecimiento',details:{equipmentId:'AUTOCLAVE-1941X',protocol:'Carga de prueba',cycleId:'AC-0413',bioindicatorResult:'con_crecimiento'},scope:'["fixture"]',at:'2026-10-01T11:00:00.000Z'}],
  });
  await drenarHasta(A,async()=>db.cols.inventario_asientos.has('open_fx-1')&&db.cols.bitacora_lotes.has('BIT_E2E')&&db.cols.inventario_proveedores.has('prov_test')&&db.cols.production_readiness.has('PR_E2E')&&db.cols.autoclave_qualification.size===AQ_JOURNAL.length&&db.cols.thermal_mapping.has('OFF_E2E'),
   'A no subió su inventario, su proveedor, su lote de Bitácora o su revisión de requisitos');

  const B=await abrir('B',{sdp_lotes:[],sdp_movimientos:[],sdp_compras:[],sdp_inv_reservas:[],sdp_proveedores:[]});
  await expect.poll(()=>stockDe(B,'paja_trigo')).toBe(10);
  await expect.poll(()=>B.evaluate(()=>JSON.parse(localStorage.getItem('sdp_bit_lotes')||'[]').map(l=>l.codigo))).toEqual(['SDP-E2E-01']);
  await expect.poll(()=>B.evaluate(()=>JSON.parse(localStorage.getItem('sdp_proveedores')||'[]').map(p=>p.nombre))).toEqual(['Proveedor de Prueba']);
  await expect.poll(()=>B.evaluate(()=>JSON.parse(localStorage.getItem('sdp_production_readiness')||'[]').map(r=>r.id+':'+r.details.bioindicatorResult))).toEqual(['PR_E2E:con_crecimiento']);
  await expect(B.locator('.inventory-stock-table')).toContainText('10.0');
  // La calificación llega completa: B la pliega y la evalúa igual que A.
  await expect.poll(()=>B.evaluate(()=>JSON.parse(localStorage.getItem('sdp_autoclave_qualification_v1')||'[]').length)).toBe(AQ_JOURNAL.length);
  await expect.poll(()=>B.evaluate(()=>{const Q=window.SetasAutoclaveQualification;const ev=Q.readEvents(localStorage);return Q.assessRelease(Q.foldEvents(ev),{configurationId:'CFG-6x1.5',plannedBags:6,plannedWetKgPerBag:1.5}).status;})).toBe('released');
  await expect.poll(()=>B.evaluate(()=>JSON.parse(localStorage.getItem('sdp_thermal_mapping_v1')||'[]').map(r=>r.id))).toEqual(['OFF_E2E']);

  // ── 2. Ajustes simultáneos sin verse: los dos descuentos cuentan ──────────
  const editar=async(page,kg)=>{
   await page.getByRole('button',{name:/Editar/}).first().click();
   const input=page.locator('input[name="stockKg-paja_trigo"]');
   await input.fill(String(kg));
   await input.press('Enter');
  };
  hold=true;
  const antes=db.cols.inventario_asientos.size;
  await editar(A,8);   // −2
  await editar(B,7);   // −3
  await drenarHasta(A,async()=>db.cols.inventario_asientos.size>=antes+1,'A no subió su ajuste');
  await drenarHasta(B,async()=>db.cols.inventario_asientos.size>=antes+2,'B no subió su ajuste');
  hold=false;
  await broadcast(['inventario_asientos']);
  await expect.poll(()=>stockDe(A,'paja_trigo')).toBe(5);
  await expect.poll(()=>stockDe(B,'paja_trigo')).toBe(5);

  // ── 3. Los dos descuentan lo mismo: sobregiro visible y recuento ─────────
  hold=true;
  const antes2=db.cols.inventario_asientos.size;
  await editar(A,0);
  await editar(B,0);
  await drenarHasta(A,async()=>db.cols.inventario_asientos.size>=antes2+1,'A no subió su consumo');
  await drenarHasta(B,async()=>db.cols.inventario_asientos.size>=antes2+2,'B no subió su consumo');
  hold=false;
  await broadcast(['inventario_asientos']);
  for(const p of [A,B]){
   const alerta=p.locator('[data-testid="inventory-overdraw"]');
   await expect(alerta).toBeVisible();
   await expect(alerta).toContainText('5.0 kg de más');
  }
  await editar(A,3);
  await drenarHasta(A,async()=>(await stockDe(B,'paja_trigo'))===3,'el recuento de A no llegó a B');
  await expect(A.locator('[data-testid="inventory-overdraw"]')).toHaveCount(0);
  await expect(B.locator('[data-testid="inventory-overdraw"]')).toHaveCount(0);

  // ── 4. Los dos reciben la misma compra sin verse: los kilos cuentan una vez ──
  const pedido=id=>({id,fecha:'2026-11-01',fechaEsperada:'2026-11-01',proveedorId:'prov_test',estado:'pendiente',items:[{ingredienteId:'paja_trigo',kg:10,precio:1200}]});
  const abrirRecepcion=async page=>{
   await page.locator('.inv-subtab-bar button',{hasText:'Compra'}).click();
   await page.locator('[data-testid="pending-purchase"]').getByRole('button',{name:/Registrar recepción/}).click();
  };
  const confirmar=page=>page.getByRole('button',{name:'Confirmar recepción'}).click();
  db.set('inventario_compras','compra_doble',pedido('compra_doble'));
  await broadcast(['inventario_compras']);
  for(const p of [A,B]) await abrirRecepcion(p);
  hold=true;
  const antes4=db.cols.inventario_asientos.size;
  await confirmar(A);await confirmar(B);
  for(const p of [A,B]) await expect.poll(()=>stockDe(p,'paja_trigo')).toBe(13);
  await drenarHasta(A,async()=>db.cols.inventario_asientos.size>antes4&&db.cols.inventario_compras.get('compra_doble').estado==='recibida','A no subió la recepción');
  await drenarHasta(B,async()=>B.evaluate(()=>JSON.parse(localStorage.getItem('sdp_sync_queue')||'[]').filter(o=>o.status!=='synced'&&o.status!=='done').length===0),'B no subió la recepción');
  hold=false;
  await broadcast(COLECCIONES);
  for(const p of [A,B]) await expect.poll(()=>stockDe(p,'paja_trigo')).toBe(13);
  for(const p of [A,B]) await expect.poll(()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sdp_movimientos')||'[]').filter(m=>m.referencia==='compra_doble').length)).toBe(1);

  // ── 5. Con el diálogo abierto en A, B consume: recibir no lo deshace ──────
  for(const p of [A,B]) await p.getByRole('button',{name:/Entendido|Cerrar|Aceptar/}).first().click();
  db.set('inventario_compras','compra_tarde',pedido('compra_tarde'));
  await broadcast(['inventario_compras']);
  await abrirRecepcion(A);
  await B.locator('.inv-subtab-bar button',{hasText:'Stock'}).click();
  await editar(B,9);   // −4
  await drenarHasta(B,async()=>(await stockDe(A,'paja_trigo'))===9,'el consumo de B no llegó a A');
  await confirmar(A);
  await expect.poll(()=>stockDe(A,'paja_trigo')).toBe(19);
  await drenarHasta(A,async()=>(await stockDe(B,'paja_trigo'))===19,'la recepción de A no llegó a B');

  assert.deepEqual(errores,[],`errores de página: ${errores.join(' | ')}`);
  console.log('PASS multi-device: Bodega/proveedor/Bitácora/revisiones de requisitos de A llegan a B; ajustes simultáneos se suman; sobregiro visible y recuento lo resuelve en ambos equipos; una compra recibida dos veces cuenta una; recibir no deshace consumos ajenos.');
 }finally{
  if(browser)await browser.close();
  server.close();
 }
})().catch(err=>{console.error(err);process.exit(1);});
