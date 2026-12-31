'use strict';
// Corregir existencias en Bodega: editar un dato no toca los demás, el campo
// vacío no equivale a cero y un conteo físico deja fecha y método.
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const { launchOptions } = require('../chromium-path.cjs');
const root=path.resolve(__dirname,'..');

const lot=(id,ingredienteId,kg,precio,fecha)=>({id,compraId:'e2e',ingredienteId,cantidadKgTotal:kg,cantidadKgDisponible:kg,precioPorKgCOP:precio,fechaIngreso:fecha,activo:true});
const LOTS=[
 lot('yeso','yeso',2.345,700,'2026-10-01'),
 lot('salvado-a','salvado_trigo',4,1000,'2026-10-01'),
 lot('salvado-b','salvado_trigo',6,2000,'2026-11-01'),
 lot('cal','carbonato_calcio',4,900,'2026-10-01'),
];

(async()=>{
 const server=http.createServer((req,res)=>{
  const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',({'.js':'application/javascript','.css':'text/css','.html':'text/html'})[path.extname(file)]||'application/octet-stream');
  res.end(fs.readFileSync(file));
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  browser=await chromium.launch(launchOptions());
  const failures=[],runs=[];
  const scenario=async(name,run,viewport={width:1366,height:900})=>{
   const context=await browser.newContext({viewport});
   const page=await context.newPage();page.setDefaultTimeout(30000);page.setDefaultNavigationTimeout(90000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   try{
    await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
    await page.addInitScript(lots=>{
     if(localStorage.getItem('sdp_lotes')) return;
     localStorage.setItem('sdp_seeded','1');localStorage.setItem('sdp_lotes',JSON.stringify(lots));
    },LOTS);
    await page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=inventario`);
    const read=key=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'[]'),key);
    const row=text=>page.locator('.inventory-stock-table tbody tr').filter({hasText:text});
    const edit=async text=>{await row(text).getByRole('button',{name:/Editar/}).click();};
    const save=()=>page.getByRole('button',{name:/^Guardar cambios de/}).click();
    await expect(page.locator('.inventory-stock-table')).toBeVisible({timeout:60000});
    await run({page,read,row,edit,save});
    assert.deepEqual(errors,[]);
    console.log(`PASS ${name}`);
   }catch(e){failures.push(name);console.log(`FALLA ${name}: ${String(e.message).split('\n').slice(0,6).join(' ')}`);}
   await context.close();
  };
  const kgOf=(lots,id)=>lots.find(l=>l.id===id).cantidadKgDisponible;

  runs.push(()=>scenario('Cambiar la alerta mínima no redondea el stock ni toca precios',async({page,read,edit,save})=>{
   await edit('Yeso');
   await page.locator('input[name="stockAlert-yeso"]').fill('1');
   await save();
   assert.equal(kgOf(await read('sdp_lotes'),'yeso'),2.345);
   await edit('Salvado de trigo');
   await page.locator('input[name="stockAlert-salvado_trigo"]').fill('3');
   await save();
   assert.deepEqual((await read('sdp_lotes')).filter(l=>l.ingredienteId==='salvado_trigo').map(l=>l.precioPorKgCOP),[1000,2000]);
   assert.deepEqual(await read('sdp_movimientos'),[]);
  }));
  runs.push(()=>scenario('Sin espacio para guardar, Bodega avisa y no cambia nada',async({page,read,row,edit,save})=>{
   const cupo=lleno=>page.evaluate(on=>{
    window.__set=window.__set||Storage.prototype.setItem;
    Storage.prototype.setItem=on?function(k,v){if(k==='sdp_movimientos') throw new DOMException('Sin espacio','QuotaExceededError');return window.__set.call(this,k,v);}:window.__set;
   },lleno);
   const aviso=page.getByRole('dialog').filter({hasText:'No se pudo guardar'});
   const antes=await read('sdp_lotes');
   await cupo(true);
   await edit('Yeso');
   await page.locator('input[name="stockKg-yeso"]').fill('9');
   await save();
   await expect(aviso).toBeVisible();
   assert.deepEqual(await read('sdp_lotes'),antes);
   await aviso.getByRole('button').last().click();
   await expect(page.locator('input[name="stockKg-yeso"]')).toHaveValue('9');
   await cupo(false);
   await save();
   await expect(row('Yeso')).toContainText('9');
   assert.equal(kgOf(await read('sdp_lotes'),'yeso'),9);
   assert.equal((await read('sdp_movimientos')).length,1);
  }));
  runs.push(()=>scenario('El stock se muestra con gramos',async({row})=>{await expect(row('Yeso')).toContainText('2.345 kg');}));
  runs.push(()=>scenario('Un stock vacío no se guarda como cero',async({page,read,edit,save})=>{
   await edit('Yeso');
   await page.locator('input[name="stockKg-yeso"]').fill('');
   await save();
   await expect(page.getByRole('alert').filter({hasText:'Escribe los kg'})).toBeVisible();
   assert.equal(kgOf(await read('sdp_lotes'),'yeso'),2.345);
  }));
  runs.push(()=>scenario('Un conteo conserva precios y registra fecha, método y diferencia',async({page,read,row,edit,save})=>{
   await edit('Salvado de trigo');
   await page.locator('input[name="stockKg-salvado_trigo"]').fill('7.333');
   await page.locator('select[name="stockCount-salvado_trigo"]').selectOption('bascula');
   await save();
   const lots=(await read('sdp_lotes')).filter(l=>l.ingredienteId==='salvado_trigo');
   assert.equal(Math.round(lots.reduce((s,l)=>s+l.cantidadKgDisponible,0)*1000),7333);
   assert.deepEqual(lots.map(l=>l.precioPorKgCOP),[1000,2000]);
   const [m]=await read('sdp_movimientos');
   assert.deepEqual([m.tipo,m.metodo,m.kgAntes,m.kgContado,m.kgDiferencia],['conteo_fisico','bascula',10,7.333,-2.667]);
   await expect(row('Salvado de trigo')).toContainText('con báscula');
   await page.reload();
   await expect(row('Salvado de trigo')).toContainText('con báscula');
  }));
  runs.push(()=>scenario('Un conteo que coincide también queda registrado',async({page,read,edit,save})=>{
   await edit('Yeso');
   await page.locator('select[name="stockCount-yeso"]').selectOption('etiqueta');
   await save();
   const [m]=await read('sdp_movimientos');
   assert.deepEqual([m.metodo,m.kgContado,m.kgDiferencia],['etiqueta',2.345,0]);
  }));
  runs.push(()=>scenario('Los conteos físicos se ven en Historial',async({page,edit,save})=>{
   await edit('Yeso');
   await page.locator('select[name="stockCount-yeso"]').selectOption('etiqueta');
   await save();
   await edit('Salvado de trigo');
   await page.locator('input[name="stockKg-salvado_trigo"]').fill('7.333');
   await page.locator('select[name="stockCount-salvado_trigo"]').selectOption('bascula');
   await save();
   await page.reload();
   await page.getByRole('button',{name:'Historial',exact:true}).click();
   const filas=page.getByTestId('conteos-stock').locator('tbody tr');
   await expect(filas).toHaveCount(2);
   for(const t of ['Salvado de trigo','7.333 kg','con báscula','−2.667 kg']) await expect(filas.nth(0)).toContainText(t);
   for(const t of ['Yeso','2.345 kg','por etiqueta · provisional','Igual']) await expect(filas.nth(1)).toContainText(t);
   await expect(page.getByTestId('bajas-stock')).toHaveCount(0);
   await page.setViewportSize({width:390,height:844});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
   if(process.env.SHOT_CONTEOS) await page.screenshot({path:process.env.SHOT_CONTEOS});
   assert.ok(await page.getByTestId('conteos-stock').getByRole('region').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'la tabla de conteos cabe en teléfono');
  }));
  runs.push(()=>scenario('Cambiar los kg sin conteo queda como corrección',async({page,read,row,edit,save})=>{
   await edit('Salvado de trigo');
   await page.locator('input[name="stockKg-salvado_trigo"]').fill('7.333');
   await save();
   const movs=await read('sdp_movimientos');
   assert.deepEqual(movs.map(m=>[m.tipo,m.kgAntes,m.kgDespues,m.kgDiferencia]),[['correccion_stock',10,7.333,-2.667]]);
   await expect(row('Salvado de trigo')).toContainText('Sin conteo físico');
   await page.reload();
   await page.setViewportSize({width:390,height:844});
   await page.getByRole('button',{name:'Historial',exact:true}).click();
   const tabla=page.getByTestId('correcciones-stock');
   await expect(tabla.locator('tbody tr')).toHaveCount(1);
   for(const t of ['Salvado de trigo','7.333 kg','−2.667 kg']) await expect(tabla).toContainText(t);
   await expect(page.getByTestId('conteos-stock')).toHaveCount(0);
   assert.ok(await tabla.getByRole('region').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'la tabla de correcciones cabe en teléfono');
  }));
  runs.push(()=>scenario('Agregar stock suma a lo que ya había',async({page,read})=>{
   await page.getByRole('button',{name:/Agregar ingrediente al stock/}).click();
   await page.locator('select[name="newStockIngredient"]').selectOption('yeso');
   await page.locator('input[name="newStockKg"]').fill('1.5');
   await page.getByRole('button',{name:'Guardar',exact:true}).click();
   const yeso=(await read('sdp_lotes')).filter(l=>l.ingredienteId==='yeso');
   assert.equal(Math.round(yeso.reduce((s,l)=>s+l.cantidadKgDisponible,0)*1000),3845);
   const entradas=page.getByTestId('entradas-stock');
   await page.getByRole('button',{name:'Historial',exact:true}).click();
   const una=async()=>{await expect(entradas.locator('tbody tr')).toHaveCount(1);for(const t of ['Yeso','Agregado a mano','+1.5 kg']) await expect(entradas).toContainText(t);};
   await una();
   await page.reload();
   await page.getByRole('button',{name:'Historial',exact:true}).click();
   await una();
   // Con más de 10 entradas se muestran las recientes y las demás bajo demanda.
   await page.evaluate(()=>{
    localStorage.setItem('sdp_proveedores',JSON.stringify([{id:'prv',nombre:'Agroinsumos del Norte'}]));
    localStorage.setItem('sdp_compras',JSON.stringify([{id:'c1',proveedorId:'prv',fecha:'2026-10-02',estado:'recibida',items:[]}]));
    localStorage.setItem('sdp_movimientos',JSON.stringify(Array.from({length:12},(_,i)=>({id:'m'+i,tipo:'entrada',ingredienteId:'salvado_trigo',cantidadKg:20.663,fecha:'2026-10-'+String(i+1).padStart(2,'0'),referencia:'c1'}))));
   });
   await page.reload();
   await page.setViewportSize({width:390,height:844});
   await page.getByRole('button',{name:'Historial',exact:true}).click();
   await expect(entradas.locator('tbody tr')).toHaveCount(10);
   for(const t of ['2026-10-12','Compra · Agroinsumos del Norte','+20.663 kg']) await expect(entradas.locator('tbody tr').first()).toContainText(t);
   assert.ok(await entradas.getByRole('region').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'la tabla de entradas cabe en teléfono');
   if(process.env.SHOT_ENTRADAS) await page.screenshot({path:process.env.SHOT_ENTRADAS});
   await entradas.getByRole('button',{name:'Ver las 12'}).click();
   await expect(entradas.locator('tbody tr')).toHaveCount(12);
  }));
  runs.push(()=>scenario('Eliminar stock deja registrados los kg retirados',async({page,read,row})=>{
   await row('Salvado de trigo').getByRole('button',{name:/Eliminar/}).click();
   await page.getByRole('dialog').getByRole('button',{name:'Eliminar',exact:true}).click();
   await expect.poll(async()=>(await read('sdp_movimientos')).length).toBe(2);
   const movs=await read('sdp_movimientos');
   assert.deepEqual(movs.map(m=>[m.tipo,m.loteInventarioId,m.kgMovidos]),[['baja_stock','salvado-a',4],['baja_stock','salvado-b',6]]);
   assert.ok((await read('sdp_lotes')).filter(l=>l.ingredienteId==='salvado_trigo').every(l=>!l.activo));
   const bajas=page.getByTestId('bajas-stock');
   const verHistorial=()=>page.getByRole('button',{name:'Historial',exact:true}).click();
   await verHistorial();
   await expect(bajas.locator('tbody tr')).toHaveCount(1);
   await expect(bajas.locator('tbody tr')).toContainText('Salvado de trigo');
   await expect(bajas.locator('tbody tr')).toContainText('−10.0 kg');
   await page.reload();
   await verHistorial();
   await expect(bajas.locator('tbody tr')).toHaveCount(1);
   await page.setViewportSize({width:390,height:844});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
   assert.ok(await bajas.getByRole('region').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'la tabla de bajas cabe en teléfono');
   if(process.env.SHOT_BAJAS) await page.screenshot({path:process.env.SHOT_BAJAS});
  }));
  runs.push(()=>scenario('Reasignar un insumo suma al stock del destino',async({page,read,edit,save})=>{
   await edit('Yeso');
   await page.locator('select[name="stockIngredient-yeso"]').selectOption('carbonato_calcio');
   await save();
   const cal=(await read('sdp_lotes')).filter(l=>l.ingredienteId==='carbonato_calcio');
   assert.equal(Math.round(cal.reduce((s,l)=>s+l.cantidadKgDisponible,0)*1000),6345);
   assert.deepEqual((await read('sdp_movimientos')).map(m=>[m.tipo,m.ingredienteId,m.ingredienteNuevoId,m.kgMovidos]),[['reasignacion_stock','yeso','carbonato_calcio',2.345]]);
   await page.reload();
   await page.setViewportSize({width:390,height:844});
   await page.getByRole('button',{name:'Historial',exact:true}).click();
   const cambios=page.getByTestId('reasignaciones-stock');
   await expect(cambios.locator('tbody tr')).toHaveCount(1);
   for(const t of ['Carbonato','Antes: Yeso','2.345 kg']) await expect(cambios).toContainText(t);
   assert.ok(await cambios.getByRole('region').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'la tabla de cambios cabe en teléfono');
   if(process.env.SHOT_CAMBIOS) await page.screenshot({path:process.env.SHOT_CAMBIOS});
  }));
  runs.push(()=>scenario('Cambiar el precio queda en Historial y no toca los kg',async({page,read,edit,save})=>{
   const cambiar=async(nombre,id,precio)=>{
    await edit(nombre);
    await page.locator(`input[name="stockPrice-${id}"]`).fill(precio);
    await save();
   };
   await cambiar('Salvado de trigo','salvado_trigo','12500');
   await cambiar('Yeso','yeso','0');
   assert.equal(kgOf(await read('sdp_lotes'),'yeso'),2.345);
   assert.deepEqual((await read('sdp_movimientos')).map(m=>[m.tipo,m.ingredienteId,m.precioAntes,m.precioNuevo,m.lotes]),[['cambio_precio','salvado_trigo',1600,12500,2],['cambio_precio','yeso',700,null,1]]);
   await page.reload();
   await page.setViewportSize({width:390,height:844});
   await page.getByRole('button',{name:'Historial',exact:true}).click();
   const filas=page.getByTestId('precios-stock').locator('tbody tr');
   await expect(filas).toHaveCount(2);
   for(const t of ['Yeso','$700','Sin precio']) await expect(filas.nth(0)).toContainText(t);
   for(const t of ['Salvado de trigo','Promedio de 2 lotes','$1.600','$12.500']) await expect(filas.nth(1)).toContainText(t);
   assert.ok(await page.getByTestId('precios-stock').getByRole('region').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'la tabla de precios cabe en teléfono');
   if(process.env.SHOT_PRECIOS) await page.screenshot({path:process.env.SHOT_PRECIOS});
  }));
  runs.push(()=>scenario('Cambiar kg e ingrediente a la vez deja los dos registros',async({page,read,edit,save})=>{
   await edit('Yeso');
   await page.locator('input[name="stockKg-yeso"]').fill('2');
   await page.locator('select[name="stockIngredient-yeso"]').selectOption('carbonato_calcio');
   await save();
   assert.deepEqual((await read('sdp_movimientos')).map(m=>[m.tipo,m.kgDiferencia??m.kgMovidos]),[['correccion_stock',-0.345],['reasignacion_stock',2]]);
  }));
  runs.push(()=>scenario('En teléfono se puede contar sin desbordar la página',async({page,read,edit,save})=>{
   await edit('Yeso');
   await page.locator('input[name="stockKg-yeso"]').fill('0');
   await page.locator('select[name="stockCount-yeso"]').selectOption('conteo');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
   if(process.env.SHOT) await page.screenshot({path:process.env.SHOT});
   await save();
   assert.equal((await read('sdp_movimientos'))[0].kgContado,0);
  },{width:390,height:844}));
  for(let i=0;i<runs.length;i+=2) await Promise.all(runs.slice(i,i+2).map(r=>r()));
  if(failures.length){console.error(`${failures.length} fallas`);process.exitCode=1;}
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});
