// Sin soporte para dialog, el enlace lleva directamente al archivo.
(() => {
  const enlaces = document.querySelectorAll('[data-ampliar]');
  if (!enlaces.length || !window.HTMLDialogElement) return;
  const visor = document.createElement('dialog');
  visor.className = 'visor-ficha';
  visor.setAttribute('aria-label', 'Imagen ampliada');
  visor.innerHTML = '<img alt=""><div><a target="_blank" rel="noopener">Tamaño original ↗</a><button type="button" autofocus>Cerrar ×</button></div>';
  const imagen = visor.querySelector('img');
  document.body.append(visor);
  visor.querySelector('button').onclick = () => visor.close();
  visor.addEventListener('click', event => {
    if (event.target === visor) visor.close();
  });
  for (const enlace of enlaces) {
    enlace.setAttribute('aria-haspopup', 'dialog');
    enlace.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      imagen.src = visor.querySelector('a').href = enlace.href;
      imagen.alt = enlace.querySelector('img').alt;
      visor.showModal();
    });
  }
})();
