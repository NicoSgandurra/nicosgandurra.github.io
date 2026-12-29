// Ejecutar después de build.py con Node y Playwright.
const { chromium } = require(process.env.PW_RUNTIME || 'playwright');
const { readdirSync } = require('node:fs');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

const internas = ['proyectos', 'catalogo/proyectos'].flatMap(dir =>
  readdirSync(join(__dirname, dir)).filter(name => name.endsWith('.html')).map(name => dir + '/' + name)
);
const paginas = [...internas, 'catalogo/index.html', 'enlaces/index.html'];
const anchos = [320, 390, 768, 821, 1024, 1366, 1440, 1920, 2560];

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PW_EXE, args: ['--disable-webgl'] });
  const errores = [];
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    page.setDefaultTimeout(4500);
    page.on('pageerror', error => errores.push(error.message));
    page.on('requestfailed', r => errores.push(r.url()));
    for (const ruta of paginas) {
      await page.goto(pathToFileURL(join(__dirname, ruta)).href);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].filter(img => img.hasAttribute('src')).map(img => {
          img.loading = 'eager';
          return img.decode();
        }));
      });
      let anterior = 0;
      for (const width of anchos) {
        await page.setViewportSize({width, height: width < 768 ? 760 : 920});
        const { fallos, ancho } = await page.evaluate(() => {
          const fallos = [];
          const q = sel => document.querySelector(sel);
          const check = (condicion, mensaje) => { if (!condicion) fallos.push(mensaje); };
          check(document.documentElement.scrollWidth <= innerWidth, 'desbordamiento');
          for (const el of document.querySelectorAll('main :is(h1,h2,h3,p,dd,dt,table,button,a,li), .barra, .nav')) {
            if (el.clientWidth && el.scrollWidth > el.clientWidth + 2) {
              fallos.push('recorte en ' + el.tagName + ' ' + el.textContent.trim().slice(0, 32));
            }
          }
          const cabecera = q('.pres-arranque, .enlaces-caja, .grilla');
          const [izq, der] = [...cabecera.children].map(el => el.getBoundingClientRect());
          if (innerWidth >= 821) {
            check(der.left >= izq.right && der.width >= cabecera.clientWidth * 0.4, 'columnas de escritorio');
            const cuerpo = q('.pres-cuerpo, .resumen-tecnico, .caso-academico');
            if (cuerpo) {
              const estilo = getComputedStyle(cuerpo);
              const util = cuerpo.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
              check(util >= Math.min(1100, innerWidth * .8), 'ancho útil ' + util);
            }
          }
          if (innerWidth <= 650) check(der.top >= izq.bottom - 1, 'apilado móvil');
          const titulo = q('h1');
          const rango = new Range();
          if (titulo.firstChild.nodeType === Node.TEXT_NODE) {
            for (const m of titulo.textContent.matchAll(/\S+/g)) {
              rango.setStart(titulo.firstChild, m.index);
              rango.setEnd(titulo.firstChild, m.index + m[0].length);
              if (rango.getClientRects().length > 1) fallos.push('palabra cortada ' + m[0]);
            }
          }
          return {fallos, ancho: cabecera.clientWidth};
        });
        if (ancho < anterior) fallos.push('la ficha se angosta al agrandar la ventana');
        anterior = ancho;
        if (fallos.length) errores.push([ruta, width, fallos]);
      }
      await page.setViewportSize({width: 1366, height: 768});
      const imagen = page.locator('[data-ampliar]').first();
      if (await imagen.count()) {
        await imagen.click();
        assert(await page.isVisible('.visor-ficha[open] img'));
        await page.keyboard.press('Escape');
        assert(await imagen.evaluate(el => el === document.activeElement));
      }
      if (ruta.endsWith('facultad.html')) {
        for (const id of ['alvear', 'plan-sur', 'linea-132-kv']) {
          await page.click('.indice-casos [href="#' + id + '"]');
          assert.equal(await page.locator('#' + id + ' td').count(), 4);
          const titulo = await page.locator('#' + id + ' h2').boundingBox();
          assert(titulo.y > 60 && titulo.y < 600);
        }
      }
      if (ruta === 'catalogo/index.html') {
        await page.click('#tema');
        assert.equal(await page.locator('html').getAttribute('data-tema'), 'oscuro');
        await page.click('#tema');
      }
    }
    console.log(paginas.length, 'páginas ×', anchos.length, 'anchos');
    if (errores.length) {
      console.error(errores);
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
  }
})();
