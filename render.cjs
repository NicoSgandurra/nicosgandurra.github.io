// Ejecutar desde el directorio del sitio con Playwright y Chromium instalados.
const {chromium}=require(process.env.PW_RUNTIME || 'playwright');
const fs=require('node:fs');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.PW_EXE});
  try{
    const page=await browser.newPage();
    await page.addScriptTag({path:'assets/portfolio/optica.js'});
    await page.addScriptTag({path:'modelo.js'});
    const views=await page.evaluate(()=>window.generarVistas());
    ['plano','exterior','corte'].forEach((name,i)=>{
      fs.writeFileSync('assets/portfolio/'+name+'.webp',Buffer.from(views[i],'base64'));
    });
  }finally{await browser.close()}
})();
