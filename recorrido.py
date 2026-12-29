"""Portada y capítulos. El texto y las rutas existen también sin JavaScript."""
import json
from math import cos, sin, tau
from html import escape as e
from pathlib import Path

ROOT = Path(__file__).resolve().parent
BOOK = json.loads((ROOT / "capitulos.json").read_text(encoding="utf8"))
CHAPTERS = {c["slug"]: c["id"] for c in BOOK}
GALLERY = ["oswald", "cuackdernos", "mibilletera", "neutro-flotante", "simuladores-electricos"]
EXTRAS = [
    ("Centrales y transmisión", "Guía de estudio y simuladores", "https://nicosgandurra.github.io/Presentations-Deploy/centrales-y-transmision/"),
    ("TrucoScore", "Anotador de truco", "https://github.com/NicoSgandurra/TrucoScore"),
    ("FRSR Clean Campus", "Accesos a cursos de Moodle", "https://github.com/NicoSgandurra/FRSR-Clean-Campus"),
    ("Andrés Lavados", "Enlaces para un QR comercial", "https://github.com/NicoSgandurra/andres-lavados"),
]
ICONS = {
    "down": "M12 3v17m-7-7 7 7 7-7",
    "left": "M20 12H4m7-7-7 7 7 7",
    "right": "M4 12h16m-7-7 7 7-7 7",
    "open": "M5 19 19 5M6 5h13v13",
    "reset": "M3 5v5h5M3 10a9 9 0 1 1 1.6 7",
    "close": "M5 5l14 14M19 5 5 19",
    "list": "M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5",
    "zoom": "M21 21l-5-5M3 10.5a7.5 7.5 0 1 1 15 0 7.5 7.5 0 0 1-15 0M7 10.5h7m-3.5-3.5v7",
}


def ico(name):
    return f'<svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65" fill="none" aria-hidden="true"><path d="{ICONS[name]}"/></svg>'


def portada():
    links = "".join(f'<a href="#{c["id"]}" style="--t:{c["color"]}"><small>{i:02}</small>{e(c["name"])}</a>'
                    for i, c in enumerate(BOOK, 1))
    return f"""<section class="hero" id="inicio" aria-labelledby="nombre">
      <div class="campo" aria-hidden="true"><canvas id="campo"></canvas></div>
      <div class="inicial">
        <div class="lugar"><i></i>San Rafael, Mendoza <span>/</span> Argentina</div>
        <h1 id="nombre"><span><b>Nicolás</b></span><span><b>Sgandurra<i>.</i></b></span></h1>
        <p>Técnico electricista y programador. Terminé de cursar <strong>Ingeniería Electromecánica</strong> en la UTN San Rafael.</p>
        <div class="salidas">
          <a class="accion" href="#dlr">Explorar proyectos {ico("down")}</a>
          <a href="https://github.com/NicoSgandurra">GitHub {ico("open")}</a>
          <a href="https://www.linkedin.com/in/nicosgandurra">LinkedIn {ico("open")}</a>
        </div>
      </div>
      <div class="firma-campo"><button type="button" aria-label="Pausar animación" hidden id="pausa"><span></span></button></div>
      <nav class="accesos" aria-label="Accesos a capítulos">{links}</nav>
    </section>"""


def cifras(publicas):
    data = {d['slug']: d for d in publicas if not d['borrador']}
    dlr = dict(data[BOOK[0]['slug']]['resultados'])
    hx = dict(data[BOOK[2]['slug']]['resultados'])
    return dict(base=dlr['Capacidad declarada'], mediana=dlr['Capacidad térmica mediana del conductor'],
                limite=dlr['Primer límite: transformadores de corriente con sobrecarga'],
                horas=dlr['Horas en que el conductor admite 480 A o más'],
                mejora=dlr['Ganancia media estimada'], calor=hx['Calor intercambiado'])


def balance():
    hebras = ['<circle r="15" fill="#8694a2"/>']
    for anillo in range(1, 4):
        for i in range(6*anillo):
            t = i*tau/(6*anillo)
            hebras.append(f'<circle cx="{32*anillo*cos(t):.1f}" cy="{32*anillo*sin(t):.1f}" r="15" fill="url(#metal)"/>')
    return f"""<svg viewBox="0 0 600 370" class="plano termica" role="img" aria-label="Ganancias por radiación solar y efecto Joule. Pérdidas por convección y radiación.">
    <defs><radialGradient id="metal" cx=".3" cy=".25" r=".8"><stop stop-color="#feffff"/><stop offset=".7" stop-color="#8facc4"/><stop offset="1" stop-color="#425468"/></radialGradient></defs>
    <g transform="translate(300 185)">{''.join(hebras)}</g>
    <g stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path stroke="#ffaf62" d="M93 67l100 50m-24 2 24-2-12-20M93 303l100-50m-24-2 24 2-12 20"/>
      <path stroke="#78caff" d="M407 117l100-50m-24-2 24 2-12 20M407 253l100 50m-24 2 24-2-12-20"/>
    </g>
    <g font-size="24" font-weight="600" fill="#ffbe83"><text x="37" y="44">Sol</text><text x="37" y="347">Efecto Joule</text></g>
    <g font-size="24" font-weight="600" text-anchor="end" fill="#91d5ff"><text x="563" y="44">Convección</text><text x="563" y="347">Radiación</text></g></svg>"""


def ficha_casos(casos, base):
    partes = []
    for caso in casos:
        filas = "".join(f'<tr><th scope="row">{e(k)}</th><td>{e(v)}</td></tr>'
                        for k, v in caso["cifras"])
        nota = f'<p>{e(caso["nota"])}</p>' if caso.get("nota") else ""
        partes.append(f"""<section class="caso-academico" id="{e(caso['id'])}">
  <div>
    <small>{e(caso['area'])}</small>
    <h2>{e(caso['nombre'])}</h2>
    <p>{e(caso['objetivo'])}</p><p>{e(caso['alcance'])}</p>
    <figure><img src="{base}assets/portfolio/{e(caso['imagen'])}.svg" alt="" loading="lazy">
      <figcaption>{e(caso['pie'])}</figcaption></figure>
  </div>
  <div>
    <table><caption>{e(caso['fuente'])}</caption>{filas}</table>
    <p>{e(caso['detalle'])}</p>
    <h3>Criterios y límites</h3>
    <p>{e(caso['limite'])}</p>{nota}
  </div>
</section>""")
    return "".join(partes)


def escenas_facultad(orden, fichas):
    casos = {x["id"]: x for x in next(d for d in fichas if d["slug"] == "facultad")["casos"]}
    for i, key in enumerate(orden, 1):
        caso = casos[key]
        base = dict(title=caso["nombre"], caso=key, corto=caso["corto"], grupo=i,
                    tag=caso["area"], params=caso["cifras"])
        yield dict(base, text=caso["objetivo"], visual=caso["imagen"],
                   caption=caso["pie"], paso="Objetivo")
        yield dict(base, text=caso["alcance"], visual="indicadores",
                   caption=caso["fuente"], paso="Resultados")


def figura(c, n, sc, datos):
    tipo, args = sc["visual"], sc["params"]
    slug = c["id"]
    def foto(img, alt):
        return f'<button type="button" class="pantalla" data-foto="assets/img/{img}" aria-label="Ampliar {e(alt)}"><img loading="lazy" fetchpriority="low" src="assets/img/{img}" alt="{e(alt)}"><span>{ico("zoom")}</span></button>'
    if tipo == "ruta":
        tramos = "".join(f'<i style="--n:{j}"></i>' for j in range(69))
        return f'<div class="traza"><strong>69 tramos</strong><div aria-hidden="true">{tramos}</div></div>'
    if tipo == "balance":
        return balance()
    if tipo == "limite":
        bandas = [("Capacidad declarada", "base"), ("Transformadores al 120 %", "limite"),
                  ("Mediana del conductor", "mediana")]
        amps = {k: float(datos[k].split()[0].replace(",", ".")) for _, k in bandas}
        return '<div class="corrientes">' + "".join(
            f'<div style="--ancho:{100*amps[key]/max(amps.values()):.2f}%">{label}<b>{e(datos[key])}</b></div>'
            for label, key in bandas) + '</div>'
    if tipo == "foto":
        items = (["nexxo-tablero", "nexxo-ventas", "nexxo-productos", "nexxo-acceso"]
                 if slug == "nexxo" else ["atuel-motos-catalogo", "atuel-motos-financiacion"])
        return foto(items[args[0]] + ".jpg", sc["caption"])
    if tipo == "marca":
        return '<div class="nexxo"><img src="assets/portfolio/nexxo.svg" width="100" height="100" alt="">Nexxo</div>'
    if tipo == "cierre":
        return '<a class="sitio-atuel" href="https://atuelmotos.com.ar/" target="_blank" rel="noopener">Visitar Atuel Motos ' + ico("open") + '</a>'
    if tipo == "moto":
        return foto("atuel-motos-inicio.jpg", "Inicio de Atuel Motos")
    if tipo == "costo":
        return """<div class="gastos"><small>Ejemplo en pesos · Valores ficticios</small>
        <label>Precio de la moto<input type="number" min="0" max="999999999" value="2500000" step="1000"></label>
        <label>Patentamiento<input type="number" min="0" max="999999999" value="120000" step="1000"></label>
        <label>Flete<input type="number" min="0" max="999999999" value="40000" step="1000"></label>
        <div>Total <output aria-live="polite">$ 2.660.000</output></div></div>"""
    if slug == "intercambiador" and n in (3, 5):
        return foto("intercambiador-" + ("metodos" if n == 3 else "monte-carlo") + ".jpg", sc["caption"])
    if slug == "dlr" and n == 7:
        return foto("capacidad-dinamica-duracion.jpg", "Curva de duración estimada del conductor")
    if tipo == "dato":
        return f'<div class="medida"><strong>{e(args[0].format(**datos))}</strong>{e(args[1])}</div>'
    if tipo == "flujo":
        return '<ol class="flujo">' + "".join(f'<li><small>0{i}</small>{e(x)}</li>' for i,x in enumerate(args,1)) + '</ol>'
    if slug == "facultad":
        if tipo == "indicadores":
            return '<dl class="indicadores">' + "".join(
                f'<div><dt>{e(k)}</dt><dd>{e(v)}</dd></div>' for k, v in args) + '</dl>'
        return f'<img class="plano" src="assets/portfolio/{tipo}.svg" loading="lazy" alt="{e(sc["caption"])}">'
    return ""


def instrumento(slug, datos):
    if slug == "dlr":
        return f"""<div class="modelo torre">
         <canvas aria-label="Modelo ilustrativo de la línea aérea de 132 kV" role="img"></canvas>
         <div class="orbitas"><button aria-label="Girar a la izquierda">{ico('left')}</button>
         <button aria-label="Restablecer vista">{ico('reset')}</button>
         <button aria-label="Girar a la derecha">{ico('right')}</button></div>
         <button class="valores" aria-expanded="false">Explorar cifras <b>+</b></button>
         <dl class="desglose" hidden><dt>Capacidad declarada</dt><dd>{datos['base']}</dd>
         <dt>Transformadores al 120 %</dt><dd>{datos['limite']}</dd>
         <dt>Mediana del conductor</dt><dd>{datos['mediana']}</dd></dl>
        </div>"""
    if slug == "intercambiador":
        return """<div class="modelo equipo">
          <canvas width="1370" height="660" role="img" aria-label="Intercambiador de casco y tubos. Geometría ilustrativa."></canvas>
          <div class="vistas"><button>Plano</button><button>Exterior</button><button>Corte</button></div>
          <input type="range" aria-label="Pasar de plano a exterior y corte" min="0" max="100" value="0">
        </div>"""
    return ""


def capitulo(i, c, datos, fichas):
    slug = c["id"]
    target = BOOK[i+1]["id"] if i+1<len(BOOK) else "galeria"
    textos, graficos, botones = [], [], []
    casos = c.get("casos")
    escenas = escenas_facultad(casos, fichas) if casos else c["scenes"]
    for n, s in enumerate(escenas):
        titulo = e(s["title"].format(**datos))
        vista = figura(c, n, s, datos)
        extra = ' data-modelo' if not vista else ''
        rotulo = f'<small>{e(s["tag"])}</small>'
        etiqueta = f'Escena {n+1}. {titulo}'
        nombre = ""
        if casos:
            extra += f' data-caso="{e(s["caso"])}"'
            rotulo = (f'<div class="sector">Proyecto {s["grupo"]:02} / {len(casos):02}'
                      f' · {e(s["paso"])}</div>' + rotulo)
            etiqueta += f' · {e(s["paso"])}'
            if n % 2 == 0:
                nombre = f'<span aria-hidden="true">{e(s["corto"])}</span>'
        textos.append(f"""<article class="escena" data-tipo="{s['visual']}"{extra}>
          {rotulo}<h3>{titulo}</h3><p>{e(s['text'].format(**datos))}</p>
        </article>""")
        graficos.append(f'<figure><div class="grafico">{vista}</div><figcaption>{e(s["caption"])}</figcaption></figure>')
        botones.append(f'<button aria-label="{etiqueta}">{nombre}</button>')
    sector = "" if casos else f'<div class="sector">{e(c["label"])}</div>'
    return f"""<section class="cap" style="--t:{c['color']};--cantidad:{len(textos)}" id="{slug}" aria-labelledby="tit-{slug}">
      <div class="panel">
        <header class="folio"><button class="indice">{ico('list')} Índice</button>
         <h2 id="tit-{slug}"><em>0{i+1} /</em> {e(c["name"])}</h2>
         <a href="proyectos/{c["slug"]}.html">Ficha técnica {ico("open")}</a>
        </header>
        <div class="nucleo">
          <div class="escenario">{instrumento(slug,datos)}{"".join(graficos)}</div>
          <div class="guion">{sector}{"".join(textos)}</div>
        </div>
        <footer class="pasos">
          <button aria-label="Escena anterior">{ico("left")}</button>
          <output aria-live="polite">01 / {len(textos):02}</output>
          <button aria-label="Escena siguiente">{ico("right")}</button>
          <div class="pasos-rail">{"".join(botones)}</div>
          <a class="siguiente-cap" href="#{target}">{'Ver galería' if target=='galeria' else 'Siguiente proyecto'} {ico("down")}</a>
        </footer>
      </div>
    </section>"""


def capitulos(fichas):
    datos = cifras(fichas)
    links = "".join(f'<a href="#{c["id"]}"><small>0{i}</small>{e(c["name"])}{ico("down")}</a>'
                    for i, c in enumerate(BOOK,1))
    return f"""<div id="trabajo">{"".join(capitulo(i,c,datos,fichas) for i,c in enumerate(BOOK))}</div>
    <dialog class="visor" aria-label="Imagen ampliada"><button aria-label="Cerrar imagen">{ico('close')}</button><img alt=""></dialog>
    <dialog class="sumario" aria-label="Índice de proyectos">
      <div><strong>Proyectos</strong><button aria-label="Cerrar índice">{ico("close")}</button></div>
      {links}<a href="#galeria"><small>+</small>Otros proyectos{ico('down')}</a>
    </dialog>"""


def galeria(fichas, arte, tono):
    datos = {d['slug']:d for d in fichas}
    cartas = []
    for i, key in enumerate(GALLERY):
        d = datos[key]
        img = d.get("imagen")
        imagen = f'<img loading="lazy" alt="" src="assets/img/{img}">' if img else arte(key)
        dest = f'proyectos/{key}.html' if d.get('en_portada', True) else f'catalogo/proyectos/{key}.html'
        cartas.append(f"""<article style="--t:{tono(d)}"><button type="button" aria-label="Ver {e(d['titulo'])}">{imagen}</button>
         <div><small>{i+1:02} / {len(GALLERY):02} · {e(d['area'])}</small><h3>{e(d["titulo"])}</h3>
         <p>{e(d['resumen'])}</p><a href="{dest}">Ver ficha {ico('open')}</a></div></article>""")
    return f"""<section class="archivo" id="galeria"><div class="archivo-tit"><h2>Otros proyectos</h2>
    <a href="catalogo/index.html">Catálogo completo {ico("open")}</a></div>
    <div class="carrusel">{"".join(cartas)}<div class="carrusel-nav"><button aria-label="Proyecto anterior">{ico("left")}</button>
    <button aria-label="Proyecto siguiente">{ico("right")}</button></div></div></section>"""
