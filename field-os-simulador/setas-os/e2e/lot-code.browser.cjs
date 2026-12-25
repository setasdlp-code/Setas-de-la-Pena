'use strict';
// Código de lote (DEC-030) en la app real: la sugerencia de "Nueva prueba"
// toma max(Rnn)+1 contando códigos retirados, sigue a la fecha de inoculación,
// un código repetido se rechaza al guardar y un duplicado llegado por
// sincronización se avisa. Solo fixtures sintéticos; ninguna escritura sale
// del navegador.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const { launchOptions } = require('../chromium-path.cjs');
const root=path.resolve(__dirname,'..');
const seed=()=>{
  if(localStorage.getItem('lot_code_seed'))return;
  localStorage.setItem('lot_code_seed','1');
  localStorage.setItem('sdp_bit_lotes',JSON.stringify([
    {id:'L1',codigo:'SDP-261201-OST-R01',especie:'Orellana',estado:'incubacion',numBolsas:1,createdAt:'2026-12-01T14:00:00Z'},
    {id:'L3',codigo:'SDP-261203-OST-R03',especie:'Orellana',estado:'incubacion',numBolsas:1,createdAt:'2026-12-03T14:00:00Z'},
    // Mismo Rnn calculado por dos equipos sin conexión.
    {id:'L5A',codigo:'SDP-261215-SHI-R05',especie:'Shiitake',estado:'incubacion',numBolsas:1,createdAt:'2026-12-15T14:00:00Z'},
    {id:'L5B',codigo:'SDP-261215-SHI-R05',especie:'Shiitake',estado:'incubacion',numBolsas:1,createdAt:'2026-12-15T21:00:00Z'},
  ]));
  localStorage.setItem('sdp_bit_bolsas','[]');
  localStorage.setItem('sdp_bit_cosechas','[]');
  localStorage.setItem('sdp_bit_codigos_retirados',JSON.stringify(['SDP-261210-OST-R07']));
};
(async()=>{
  const server=http.createServer((req,res)=>{
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=path.resolve(root,'.'+pathname);
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
    res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':'application/octet-stream');res.end(fs.readFileSync(file));
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
  try{
    browser=await chromium.launch(launchOptions());
    const page=await browser.newPage({serviceWorkers:'block'}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
    await page.addInitScript(seed);
    await page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=bitacora`);

    // Duplicado tras sincronizar: aviso modal y banner persistente.
    const notice=page.getByRole('dialog',{name:'Código de lote duplicado'});
    await expect(notice).toContainText('SDP-261215-SHI-R05');
    await notice.getByRole('button',{name:'Aceptar'}).click();
    await expect(page.getByTestId('lot-code-duplicates')).toContainText('SDP-261215-SHI-R05');
    assert.equal(await page.evaluate(()=>window.SetasLotCodeGuard({id:'L5B'})),false,'el duplicado creado después no se publica');
    assert.equal(await page.evaluate(()=>window.SetasLotCodeGuard({id:'L5A'})),true,'el creado primero conserva la ficha pública');

    // Sugerencia: max(R07 retirado, R05, R03, R01)+1 = R08 (lotes.length+1 daba R05).
    await page.getByRole('button',{name:'+ Nueva prueba'}).first().click();
    const codigo=page.locator('#bit-codigo');
    await expect(codigo).toHaveValue(/^SDP-\d{6}-[A-Z]{3}-R08$/);
    // La fecha de inoculación manda sobre AAMMDD mientras el código no se edite.
    await page.locator('#bit-fecha-inoculacion').fill('2026-12-20');
    await expect(codigo).toHaveValue(/^SDP-261220-[A-Z]{3}-R08$/);

    // Guardar con el código de otro lote se rechaza.
    await codigo.fill('SDP-261203-OST-R03');
    await page.locator('#bit-especie').fill('Shiitake');
    await page.locator('#bit-bags').fill('2');
    await page.getByRole('button',{name:'Crear lote y generar bolsas'}).click();
    await expect(page.getByRole('alert').filter({hasText:'ya pertenece a otro lote'})).toBeVisible();
    // …y con uno retirado también.
    await codigo.fill('SDP-261210-OST-R07');
    await page.getByRole('button',{name:'Crear lote y generar bolsas'}).click();
    await expect(page.getByRole('alert').filter({hasText:'perteneció a un lote eliminado'})).toBeVisible();
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('sdp_bit_lotes')).length),4,'no se guardó ningún lote');

    assert.deepEqual(errors,[]);
    console.log('PASS lot-code: sugerencia max(Rnn)+1 con retirados, AAMMDD sigue a la inoculación, repetidos rechazados, duplicado de sincronización avisado y no publicado.');
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
