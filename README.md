# Nicolás Sgandurra · Ingeniería electromecánica y programación

[Portafolio](https://nicosgandurra.github.io/) · [Catálogo](catalogo/index.html) · [Enlaces del CV](enlaces/index.html)

Sitio estático con cinco recorridos, una galería de cinco proyectos y un catálogo técnico. La portada combina tipografía, una superficie paramétrica y movimiento controlado por el desplazamiento. Cada capítulo tiene su propia dirección y una ficha que se lee de forma independiente.

| Capítulo | Escenas | Acceso | Ficha |
| --- | ---: | --- | --- |
| Capacidad dinámica de una línea de 132 kV | 8 | [DLR](index.html#dlr) | [Estudio](proyectos/capacidad-dinamica-de-lineas.html) |
| Nexxo | 8 | [Ventas y gestión](index.html#nexxo) | [Sistema](proyectos/nexxo.html) |
| Intercambiador de calor | 7 | [Vistas y simulación](index.html#intercambiador) | [Cálculo](proyectos/intercambiador-de-calor.html) |
| Facultad | 6 | [Trabajos académicos](index.html#facultad) | [Presentaciones y créditos](proyectos/facultad.html) |
| Atuel Motos | 6 | [Catálogo comercial](index.html#atuel) | [Sitio web](proyectos/atuel-motos-web.html) |

## Abrir y editar

Abrí `index.html` en un navegador. Para probar con un servidor local, ejecutá `python -m http.server 8000 --bind 127.0.0.1` desde esta carpeta y visitá [localhost](http://127.0.0.1:8000/). El sitio incluye sus fuentes, gráficos y scripts.

1. Actualizá los archivos públicos de `contenido/`. El nombre de cada JSON define la ruta de la ficha. Conservá los nombres publicados.
2. Para sumar un proyecto, usá una ficha del mismo tipo como plantilla. Elegí un área de `AREAS` en `build.py`. Guardá las imágenes aprobadas en `assets/img/`. Si solo debe figurar en el catálogo, usá `"en_portada": false`.
3. Para incluirlo en la galería, agregá la clave a `GALLERY` en `recorrido.py` y proporcioná una imagen o ilustración. Para un capítulo nuevo, registrá su identificador, ficha, color y escenas en `capitulos.json`. Revisá la función `figura` para sus visuales. Las cifras del DLR y el resultado térmico se leen de las fichas mediante `cifras`.
4. Ejecutá `python -B build.py`. El generador vuelve a crear los HTML de la portada, fichas, catálogo y enlaces. Editá las fuentes para conservar los cambios entre generaciones.

## Proyectos de la facultad

Cada trabajo ocupa dos escenas. La primera explica qué se buscaba resolver y qué restricciones condicionaron el diseño. La segunda reúne cuatro indicadores. Cada par mantiene su título y enlaza a la sección correspondiente de la ficha.

Los datos, textos y alcances se editan en `contenido/facultad.json`. El orden del recorrido se define en la lista `casos` de `capitulos.json`. El generador reutiliza los mismos datos en el recorrido, la ficha y el catálogo. Los indicadores de Alvear distinguen postes de apoyos y metros de cable de longitud de zanja.

## Interacciones y gráficos

- Usá el índice, las flechas y la barra de escenas para recorrer cada caso. Ctrl+K o ⌘K abre el buscador. En la galería también funcionan el arrastre y las flechas del teclado.
- `assets/portfolio/campo.js` dibuja la portada con WebGL 2. El botón de pausa y la preferencia de movimiento reducido detienen la animación. Sin WebGL se usa una imagen local. Los textos y vínculos principales siguen disponibles sin JavaScript.
- `torre.js` proyecta la estructura de la línea. `optica.js` contiene utilidades de Three.js con [licencia MIT](assets/portfolio/licencia-dlr.txt). La tipografía Manrope se distribuye bajo [SIL OFL](assets/portfolio/OFL-Manrope.txt).
- `modelo.js` genera tres vistas ilustrativas del intercambiador. Todas usan los mismos centros de tubo y la misma cámara. `equipo.js` recorre las vistas precalculadas. Para regenerarlas desde la raíz usá `node render.cjs` con Playwright y Chromium instalados. El esquema sirve para explicar el funcionamiento y carece de escala constructiva.

## Pruebas y publicación

Con Node.js, Playwright y Chromium disponibles, ejecutá `node pruebas.cjs` y `node pruebas-fichas.cjs`. La primera prueba recorre las 35 escenas en 12 tamaños de ventana y comprueba controles, galería, visor, buscador, calculadora y lectura sin JavaScript. La segunda verifica las páginas interiores en nueve anchos de 320 a 2560 px, la ampliación de imágenes y los enlaces a cada trabajo de la facultad. Revisá además la animación WebGL en un navegador con aceleración gráfica.

Mantené los materiales privados en `borradores/`. Si existen, el generador crea `vista-previa/`. Ambas carpetas están excluidas de Git. Revisá `git status --short` y `git diff --check` antes de publicar. Los JSON de `contenido/`, las imágenes de `assets/` y los archivos de código del repositorio serán públicos.

Para cambiar las capturas de Nexxo, usá el tema nativo del sistema y una base de prueba. Revisá también la imagen ampliada. El sitio funciona sin conexión al sistema ni a la base de datos. Los importes interactivos de Atuel Motos son ficticios y los resultados de ingeniería corresponden a estudios académicos.

Publicá primero el sitio y comprobá que las rutas antiguas sigan vigentes. Después actualizá el perfil con los enlaces al recorrido y a cada ficha.
