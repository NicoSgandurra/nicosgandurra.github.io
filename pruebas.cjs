const pw=require(process.env.PW_RUNTIME || 'playwright'),path=require('path'),assert=require('assert/strict');
const url=require('url').pathToFileURL(path.resolve(__dirname,'index.html')).href;
(async()=>{
const browser=await pw.chromium.launch({executablePath:process.env.PW_EXE,args:['--disable-webgl']});
const errors=[];
try{
const page=await browser.newPage({reducedMotion:'reduce'});
page.setDefaultTimeout(6000);
page.on('pageerror',e=>errors.push(e.message));
page.on('requestfailed',r=>errors.push(r.url()));
await page.goto(url+'#intercambiador');
await page.waitForSelector('#intercambiador .cargado');
await page.waitForFunction(()=>document.querySelector('#intercambiador').getBoundingClientRect().top<5);
await page.click('.vistas button:last-child');
assert.equal(await page.inputValue('.equipo input'),'100');
await page.locator('.equipo input').press('ArrowLeft');
assert.equal(await page.inputValue('.equipo input'),'99');
await page.click('#intercambiador .indice');
await page.click('.sumario [href="#dlr"]');
await page.waitForSelector('.torre.cargado');
await page.click('.valores');
assert(await page.isVisible('.desglose'));
await page.click('.orbitas button');
await page.click('#dlr .pasos>button:last-of-type');
await page.waitForSelector('#dlr .escena:nth-of-type(2):visible');
await page.click('#dlr .siguiente-cap');
await page.click('#nexxo .pasos-rail button:nth-child(2)');
await page.click('#nexxo .pantalla:visible');
await page.waitForSelector('.visor[open]');
await page.keyboard.press('Escape');
await page.goto(url+'#facultad');
const faculty=page.locator('#facultad');
assert.equal(await faculty.locator('.escena').count(),6);
assert(!(await page.locator('#sobre-mi').textContent()).includes('volví a la misma escuela'));
assert((await page.locator('#trayectoria').textContent()).includes('Ingeniería y docencia'));
assert((await page.locator('#sobre-mi').textContent()).includes('me quedan tres materias'));
assert.equal(await page.locator('.carrusel article').count(),5);
for(const [i,id] of ['alvear','plan-sur','linea-132-kv'].entries()){
  for(let j=0;j<2;j++){
    await faculty.locator('.pasos-rail button').nth(i*2+j).click();
    await faculty.locator('.escena').nth(i*2+j).waitFor({state:'visible'});
    assert.equal(await faculty.locator('.escena:visible').getAttribute('data-caso'),id);
    assert.equal(await faculty.locator('.indicadores:visible dd').count(),j*4);
    assert.equal(await faculty.locator('.folio a').getAttribute('href'),'proyectos/facultad.html#'+id);
  }
}
await page.goto(url+'#atuel');
await page.click('#atuel .pasos-rail button:nth-child(3)');
await page.locator('.gastos input').first().fill('10000');
assert.equal(await page.textContent('.gastos output'),'$ 170.000');
await page.click('#atuel .siguiente-cap');
await page.click('.carrusel-nav button:last-child');
assert.equal(await page.locator('.carrusel article[data-pos="0"] h3').textContent().then(t=>t.toLowerCase()),'cuackdernos');
await page.keyboard.press('Control+k');
await page.waitForSelector('#paleta[open]');
await page.keyboard.press('Escape');
console.log('interacciones OK');
for(const [width,height] of [[320,568],[375,667],[390,844],[430,932],[640,360],[844,390],[768,1024],[1024,600],[1366,768],[1440,900],[1920,1080],[2560,1440]]){
 await page.setViewportSize({width,height});
 await page.goto(url);
 await page.evaluate(()=>document.fonts.ready);
 const problems=await page.evaluate(async()=>{
   const fails={},rect=e=>e.getBoundingClientRect(),q=(s,e=document)=>e.querySelector(s),frame=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   const test=(name,t)=>{if(!t)fails[name]=(fails[name]||0)+1};
   await frame();
   test('ancho',document.documentElement.scrollWidth<=innerWidth);
   test('nombre',rect(q('#nombre')).right<=innerWidth+10);
   test('CTA',rect(q('.accion')).bottom<=innerHeight+1);
   for(const box of document.querySelectorAll('.cap')){
     const panel=q('.panel',box),items=box.querySelectorAll('.escena');
     for(let j=0;j<items.length;j++){
       scrollTo(0,box.offsetTop+Math.max(0,panel.offsetHeight-innerHeight)+(box.offsetHeight-panel.offsetHeight)*j/(items.length-1));await frame();
       const article=items[j],slot=q('figure:not([hidden])',box),media=q('.grafico>*',slot),foot=rect(q('.pasos',box)),top=rect(q('.folio',box));
       if(box.id==='facultad'){
         const label=q('.pasos-rail span',box);
         test('pestañas',rect(article).bottom<=rect(label).top-3||rect(label).right<rect(article).left);
         if(j%2===1){
           const values=slot.querySelectorAll('dd');
           test('cifras alineadas',Math.abs(rect(values[2]).top-rect(values[3]).top)<1);
           test('sin recorte',[...values].every(v=>v.scrollWidth<=v.clientWidth+1));
         }
       }
       test('paso',!article.hidden);test('pie',foot.bottom<=innerHeight+1);
       const heading=q('h3',article),range=new Range();
       for(const word of heading.textContent.matchAll(/\S+/g)){
        range.setStart(heading.firstChild,word.index);
        range.setEnd(heading.firstChild,word.index+word[0].length);
        test('título dividido '+word[0],range.getClientRects().length<=1);
       }
       test('colision',rect(article).bottom<foot.top-3);
       test('cabecera',top.top>=rect(q('.nav')).bottom-2);
       if(media){
        test('alto '+media.className,rect(media).bottom<foot.top+1&&rect(media).top>=top.bottom-2);
        test('ancho '+media.className,rect(media).right<=innerWidth);
       }
       test('leyenda',rect(q('figcaption',slot)).bottom<rect(article).top||rect(q('figcaption',slot)).right<rect(article).left);
     }
   }
   const gallery=q('.carrusel');
   for(let i=0;i<gallery.querySelectorAll('article').length;i++){
     const card=q('article[data-pos="0"]',gallery);
     test('ficha visible en la galería',rect(q('a',card)).bottom<=rect(gallery).bottom+1);
     q('.carrusel-nav button:last-child',gallery).click();
     await frame();
   }
   return fails
 });
 console.log(width,problems);
 if(Object.keys(problems).length)errors.push(width);
}
const plain=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});
await plain.goto(url);
assert.equal(await plain.locator('.escena:visible').count(),35);
assert.equal(await plain.locator('.folio a:visible').count(),5);
console.log('sin JS OK',errors);
if(errors.length)process.exitCode=1;
}finally{await browser.close()}
})()
