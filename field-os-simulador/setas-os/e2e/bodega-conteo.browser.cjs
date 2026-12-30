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
  runs.push(()=>scenario('Agregar stock suma a lo que ya había',async({page,read})=>{
   await page.getByRole('button',{name:/Agregar ingrediente al stock/}).click();
   await page.locator('select[name="newStockIngredient"]').selectOption('yeso');
   await page.locator('input[name="newStockKg"]').fill('1.5');
   await page.getByRole('button',{name:'Guardar',exact:true}).click();
   const yeso=(await read('sdp_lotes')).filter(l=>l.ingredienteId==='yeso');
   assert.equal(Math.round(yeso.reduce((s,l)=>s+l.cantidadKgDisponible,0)*1000),3845);
  }));
  runs.push(()=>scenario('Reasignar un insumo suma al stock del destino',async({page,read,edit,save})=>{
   await edit('Yeso');
   await page.locator('select[name="stockIngredient-yeso"]').selectOption('carbonato_calcio');
   await save();
   const cal=(await read('sdp_lotes')).filter(l=>l.ingredienteId==='carbonato_calcio');
   assert.equal(Math.round(cal.reduce((s,l)=>s+l.cantidadKgDisponible,0)*1000),6345);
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
