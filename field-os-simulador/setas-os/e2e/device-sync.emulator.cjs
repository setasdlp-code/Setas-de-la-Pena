'use strict';
// Dos equipos, dos cuentas y un Firestore real (emulador) con las reglas del
// repositorio: los pesos de la mezcla y el «no produjo» de un lote llegan de un
// equipo al otro. Complementa multi-device-sync.browser.cjs, que usa un servidor
// en memoria y por eso no prueba ni las reglas ni bitacora-sync.js/remote-sync.js.
// No termina en .browser.cjs a propósito: necesita el emulador (Java).
// Ejecutar: npm run test:sync:emulator
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const { launchOptions } = require('../chromium-path.cjs');
const {initializeTestEnvironment}=require('@firebase/rules-unit-testing');
const firestore=require('firebase/firestore');
const root=path.resolve(__dirname,'..');

const BITACORA=['guardarLote','actualizarLote','guardarBolsas','actualizarBolsa','guardarCosecha','eliminarCosecha','eliminarLoteCascade'];
const REMOTO=['crearDocumento','actualizarDocumento','eliminarDocumento','crearAsientoInventario'];
const RECETA=[{id:'pellets_weber_hickory',p:79.21},{id:'salvado_trigo',p:19.8},{id:'cal_hidratada',p:0.99}];
const LOTE={id:'L1',codigo:'SDP-261225-SHI-R01',especie:'Shiitake',estado:'cerrado',numBolsas:30,peseSeco:24,dryWeightProvenance:'planned-calculated',
 createdAt:'2026-12-25T10:00:00.000Z',fechaInoculacion:'2026-12-25',recipeRef:{sKey:'shiitake',recipe:RECETA},
 forecastSnapshot:{schema:'setas.eb-forecast.v1',capturedAt:'2026-12-25T10:00:00.000Z',modelVersion:'sintetico',sKey:'shiitake',recipe:RECETA,shown:{central:54,low:39,high:69}}};
const VACIO=Object.fromEntries(['sdp_lotes','sdp_movimientos','sdp_compras','sdp_inv_reservas','sdp_proveedores','sdp_bit_lotes','sdp_bit_bolsas','sdp_bit_cosechas'].map(k=>[k,[]]));

// Carga el código real de sincronización con una base autenticada; solo se
// sustituyen los imports, que en el navegador apuntan al SDK y a la sesión.
const cargarSync=db=>{
 const ventana={dispatchEvent(){}};
 for(const f of ['bitacora-sync.js','remote-sync.js']){
  const src=fs.readFileSync(path.join(root,'firebase',f),'utf8').replace(/import\s*\{[\s\S]*?\}\s*from\s*"[^"]+";/g,'').replace(/^export /gm,'');
  new Function('window','CustomEvent','db',...Object.keys(firestore),src)(ventana,class{},db,...Object.values(firestore));
 }
 return {...ventana.SetasRemoteSyncDB,...ventana.SetasBitacoraDB};
};

(async()=>{
 let env,browser;
 const server=http.createServer((req,res)=>{
  const file=path.resolve(root,`.${decodeURIComponent(new URL(req.url,'http://localhost').pathname)}`);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':'application/octet-stream');
  res.end(fs.readFileSync(file));
 });
 const errores=[],rechazos=[];
 try{
  env=await initializeTestEnvironment({projectId:'setas-os-rules-test',firestore:{rules:fs.readFileSync(path.join(root,'firebase/firestore.rules'),'utf8')}});
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async c=>{for(const uid of ['equipo_a','equipo_b'])await firestore.setDoc(firestore.doc(c.firestore(),`usuarios/${uid}`),{rol:'operario'});});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  browser=await chromium.launch(launchOptions());

  const abrir=async(nombre,uid,lotes)=>{
   const sync=cargarSync(env.authenticatedContext(uid).firestore());
   const ultimos={};let red=true;
   const page=await(await browser.newContext({viewport:{width:1280,height:900}})).newPage();
   page.on('pageerror',e=>errores.push(`${nombre}: ${e.message}`));
   await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
   await page.exposeFunction('__escribir',async(tipo,args)=>{
    if(!red)return 'unavailable';
    try{await sync[tipo](...args);return null;}
    catch(e){rechazos.push(`${nombre} ${tipo}: ${e.code||e.message}`);return String(e.code||e.message);}
   });
   const entregar=s=>page.evaluate(x=>{window.__subs?.[x.coleccion]?.(x);},JSON.parse(JSON.stringify(s))).catch(()=>{});
   await page.exposeFunction('__suscribir',c=>{sync.suscribirColeccion(c,s=>{ultimos[c]=s;if(red)setTimeout(()=>entregar(s),0);},({error})=>rechazos.push(`${nombre} leer ${c}: ${error.code}`));});
   await page.addInitScript(({seed,BITACORA,REMOTO})=>{
    if(!sessionStorage.getItem('sembrado')){sessionStorage.setItem('sembrado','1');localStorage.setItem('sdp_seeded','1');for(const [k,v] of Object.entries(seed))localStorage.setItem(k,JSON.stringify(v));}
    const op=tipo=>async(...args)=>{const code=await window.__escribir(tipo,JSON.parse(JSON.stringify(args)));if(code)throw Object.assign(new Error(code),{code});};
    window.__subs={};
    window.SetasBitacoraDB=Object.fromEntries(BITACORA.map(t=>[t,op(t)]));
    window.SetasRemoteSyncDB={...Object.fromEntries(REMOTO.map(t=>[t,op(t)])),suscribirColeccion:(c,cb)=>{window.__subs[c]=cb;window.__suscribir(c);return()=>{delete window.__subs[c];};}};
   },{seed:{...VACIO,sdp_bit_lotes:lotes},BITACORA,REMOTO});
   const listo=()=>page.waitForFunction(()=>window.__subs?.bitacora_lotes&&window.SetasEbForecast);
   await page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=bitacora`);
   await listo();
   return {page,
    lote:()=>page.evaluate(()=>JSON.parse(localStorage.getItem('sdp_bit_lotes')||'[]').find(l=>l.id==='L1')),
    conRed:async on=>{red=on;if(on)for(const s of Object.values(ultimos))await entregar(s);},
    recargar:async()=>{await page.reload();await listo();},
    panel:async()=>{
     const panel=page.getByTestId('lot-measurement').first(),ficha=page.locator('.panel.sdp-lote[data-lote-id="L1"]').first();
     await expect(panel.or(ficha).first()).toBeVisible();
     if(!await panel.count())await ficha.click();
     await expect(panel).toBeVisible();return panel;
    }};
  };
  // La cola se vacía cada 15 s y con el evento 'online'; aquí se dispara a mano.
  const hasta=async(equipos,cond,msg)=>{
   for(let i=0;i<60;i++){
    if(await cond())return;
    for(const e of equipos)await e.page.evaluate(()=>window.dispatchEvent(new Event('online')));
    await new Promise(r=>setTimeout(r,250));
   }
   assert.fail(`${msg} · rechazos: ${rechazos.join(' | ')||'ninguno'}`);
  };
  const servidor=async()=>{let d;await env.withSecurityRulesDisabled(async c=>{d=(await firestore.getDoc(firestore.doc(c.firestore(),'bitacora_lotes/L1'))).data();});return d;};
  const medido=l=>({peseSeco:l.peseSeco,procedencia:l.dryWeightProvenance,registro:l.masaSecaRegistro,resultado:l.outcome});
  const iguales=async(...equipos)=>{const s=medido(await servidor());for(const e of equipos)assert.deepEqual(medido(await e.lote()),s);};
  const pesar=async(equipo,pellets)=>{
   await(await equipo.panel()).getByRole('button',{name:/pesos de la mezcla/}).click();
   const dlg=equipo.page.getByRole('dialog',{name:'Pesos reales de la mezcla'});
   for(const [i,kg] of [pellets,5,0.24].entries())await dlg.getByLabel('Peso (kg)').nth(i).fill(String(kg));
   await dlg.getByRole('button',{name:'Guardar pesos'}).click();
   await expect(dlg).toHaveCount(0);
  };

  const A=await abrir('A','equipo_a',[LOTE]);
  await hasta([A],async()=>Boolean(await servidor()),'A no subió el lote');
  const B=await abrir('B','equipo_b',[]);
  await hasta([B],async()=>Boolean(await B.lote()),'B no recibió el lote');

  // 1. Los pesos de A llegan a B y su ficha los da por registrados.
  await pesar(A,20);
  await hasta([A],async()=>(await B.lote()).peseSeco===23.04,'los pesos de A no llegaron a B');
  await iguales(A,B);
  await expect((await B.panel()).locator('[data-step=dry-mass]')).toHaveAttribute('data-done','true');

  // 2. La corrección de B llega a A con el registro anterior.
  await pesar(B,21);
  await hasta([B],async()=>(await A.lote()).peseSeco===23.96,'la corrección de B no llegó a A');
  assert.deepEqual((await A.lote()).masaSecaRegistro.previous.map(x=>x.dryKg),[23.04]);

  // 3. Sin red y con recarga: pesos y «no produjo» llegan los dos.
  await A.conRed(false);
  await pesar(A,19);
  await(await A.panel()).getByRole('button',{name:'Confirmar que no produjo'}).click();
  const cero=A.page.getByRole('dialog',{name:'Confirmar rendimiento cero'});
  await cero.getByLabel('Motivo').fill('todas las bolsas contaminadas');
  await cero.getByRole('button',{name:'Confirmar que no produjo'}).click();
  await expect(cero).toHaveCount(0);
  await A.recargar();
  assert.equal((await A.lote()).peseSeco,22.12,'la recarga sin red perdió los pesos');
  assert.equal((await servidor()).peseSeco,23.96,'A escribió estando sin red');
  await A.conRed(true);
  await hasta([A],async()=>{const l=await B.lote();return l.peseSeco===22.12&&l.outcome?.status==='completed-zero-yield';},'lo registrado sin red no llegó completo a B');
  await iguales(A,B);

  // 4. Correcciones simultáneas sin verse: gana la última en subir, en ambos.
  await A.conRed(false);await B.conRed(false);
  await pesar(A,18);await pesar(B,17);
  await A.conRed(true);
  await hasta([A],async()=>(await servidor()).peseSeco===21.2,'A no subió su corrección');
  await B.conRed(true);
  await hasta([A,B],async()=>(await A.lote()).peseSeco===20.28&&(await B.lote()).peseSeco===20.28,'los equipos no coinciden tras el conflicto');
  await iguales(A,B);

  assert.deepEqual((await servidor()).forecastSnapshot,LOTE.forecastSnapshot,'el pronóstico congelado cambió');
  assert.deepEqual(rechazos,[]);
  assert.deepEqual(errores,[]);
  console.log('OK e2e/device-sync.emulator: pesos y rendimiento cero coinciden en dos equipos, con y sin red');
 }finally{
  if(browser)await browser.close();
  server.close();
  if(env)await env.cleanup();
 }
})().then(()=>process.exit(0),err=>{console.error(err);process.exit(1);});
