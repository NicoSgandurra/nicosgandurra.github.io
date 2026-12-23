// El desplazamiento del documento es la única posición del recorrido.
(() => {
  const one = (node,sel)=>node.querySelector(sel);
  const all = (node,sel)=>Array.from(node.querySelectorAll(sel));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const modal = one(document,'.visor'), index = one(document,'.sumario');
  const clamp = (n,min,max)=>Math.max(min,Math.min(max,n));
  const scripts = new Map();
  function load(name) {
    if (!scripts.has(name)) scripts.set(name,new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='assets/portfolio/'+name+'.js';
      script.onload=resolve; script.onerror=reject;
      document.head.append(script);
    }));
    return scripts.get(name);
  }
  function bindModel(chapter) {
    const box=one(chapter,'.modelo');
    if(!box)return ()=>{};
    const tower=chapter.id==='dlr';
    const canvas=one(box,'canvas');
    const controls=all(box, tower?'.orbitas button':'.vistas button');
    const slider=one(box,'input');
    const values=one(box,'.valores'),details=one(box,'.desglose');
    let render, pending=false, value=tower?-34:0, selected=-1, progress=-1, angle=0;
    const paint=()=>{
      if(render)render(tower?value+angle:value);
      if(!tower){
        slider.value=value;
        controls.forEach((b,i)=>b.setAttribute('aria-pressed',Math.round(value/50)===i));
      }
    };
    if(tower){
      let drag;
      function expand(open){
        details.hidden=!open;
        values.setAttribute('aria-expanded',String(open));
        one(values,'b').textContent=open?'−':'+';
      }
      values.onclick=()=>expand(details.hidden);
      box.onkeydown=e=>{if(e.key==='Escape')expand(false)};
      controls.forEach((button,i)=>button.onclick=()=>{angle=i===1?-34-value:angle+(i-1)*30;paint()});
      canvas.onpointerdown=e=>{
        if(e.button!==0)return;
        canvas.setPointerCapture(e.pointerId);drag=[e.clientX,angle,e.pointerId];
      };
      canvas.onpointermove=e=>{
        if(drag&&drag[2]===e.pointerId){angle=drag[1]-(e.clientX-drag[0])*175/canvas.clientWidth;paint()}
      };
      canvas.onlostpointercapture=()=>{drag=null};
      new ResizeObserver(paint).observe(canvas);
    }else{
      slider.oninput=()=>{value=+slider.value;paint()};
      controls.forEach((b,i)=>b.onclick=()=>{value=i*50;paint()});
    }
    return (scene,pos)=>{
      if(scene!==selected){
        if(tower)details.hidden=true;
        if(values){values.setAttribute('aria-expanded','false');one(values,'b').textContent='+'}
        selected=scene;
      }
      const p=reduce.matches?scene:pos;
      if(Math.abs(progress-p)>.003){
        progress=p;
        value=tower?-34+p*74:clamp((p-.08)*100/.84,0,100);
        paint();
      }
      if(pending)return;
      pending=true;
      const ready=tower?load('optica').then(()=>load('torre')).then(()=>window.crearTorre(canvas)):load('equipo').then(()=>window.crearEquipo(canvas));
      ready.then(draw=>{
        render=draw;
        paint();box.classList.add('cargado');
      }).catch(()=>{box.classList.add('fijo')});
    };
  }
  const chapters=all(document,'.cap').map((el,chapterIndex)=>{
    const panel=one(el,'.panel'), articles=all(el,'.escena'),figs=all(el,'figure'),model=one(el,'.modelo');
    const showModel=bindModel(el);
    const ficha=one(el,'.folio a'),baseFicha=ficha.getAttribute('href');
    const rail=all(el,'.pasos-rail button'),[back,next]=all(el,'.pasos > button'),output=one(el,'output[aria-live].contador')||one(el,'.pasos output');
    let current=-1;
    const count=articles.length;
    const span=()=>el.offsetHeight-panel.offsetHeight;
    function move(i){
      const to=el.offsetTop+Math.max(0,panel.offsetHeight-innerHeight)+i*span()/(count-1);
      window.scrollTo({top:to,behavior:reduce.matches?'instant':'smooth'});
    }
    back.onclick=()=>current===0?document.getElementById(chapterIndex?chapters[chapterIndex-1].el.id:'inicio').scrollIntoView():move(current-1);
    next.onclick=()=>current===count-1?one(el,'.siguiente-cap').click():move(current+1);
    rail.forEach((b,i)=>b.onclick=()=>move(i));
    one(el,'.indice').onclick=()=>index.showModal();
    function select(i){
      const outgoing=el.contains(document.activeElement)&&document.activeElement.closest('figure,.modelo');
      current=i;
      const caso=articles[i].dataset.caso;
      if(caso){
        ficha.setAttribute('href',baseFicha+'#'+caso);
        ficha.setAttribute('aria-label','Ficha técnica de '+one(articles[i],'h3').textContent);
      }
      const usesModel=articles[i].hasAttribute('data-modelo');
      if(model)model.hidden=!usesModel;
      articles.forEach((a,j)=>{
        a.hidden=figs[j].hidden=i!==j;
        if(i===j)rail[j].setAttribute('aria-current','step');else rail[j].removeAttribute('aria-current');
        rail[j].classList.toggle('visto',j<i);
      });
      output.textContent=String(i+1).padStart(2,'0')+' / '+String(count).padStart(2,'0');
      if(outgoing&&outgoing.hidden)rail[i].focus({preventScroll:true});
    }
    select(0);el.classList.add('activa');
    return {el,panel,move,update(){
      const rect=el.getBoundingClientRect();
      if(rect.top>=innerHeight||rect.bottom<0)return;
      const offset=Math.max(0,panel.offsetHeight-innerHeight);
      panel.style.top=-offset+'px';
      const pos=clamp((-rect.top-offset)/span()*(count-1),0,count-1);
      const scene=Math.round(pos);
      if(current!==scene)select(scene);
      if(model&&!model.hidden&&rect.top<innerHeight*.88)showModel(scene,pos);
    }};
  });
  let queued=false;
  function schedule(){
    if(queued)return;
    queued=true;requestAnimationFrame(()=>{queued=false;chapters.forEach(c=>c.update())});
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  addEventListener('pageshow',schedule);
  // Al recargar, Chromium puede restaurar el scroll antes de expandir los capítulos.
  // Alinear el destino una vez. Atrás y Adelante conservan su posición original.
  const anchor=chapters.find(c=>'#'+c.el.id===location.hash);
  if(anchor&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
    const guard=new AbortController();
    const cancel=()=>guard.abort();
    for(const event of ['wheel','pointerdown','keydown','touchstart']){
      addEventListener(event,cancel,{passive:true,signal:guard.signal});
    }
    addEventListener('pageshow',()=>{
      document.fonts.ready.then(()=>requestAnimationFrame(()=>{
        if(!guard.signal.aborted&&location.hash==='#'+anchor.el.id){
          anchor.el.scrollIntoView({behavior:'instant'});
          schedule();
        }
        cancel();
      }));
    },{once:true});
  }
  reduce.addEventListener('change',schedule);
  for(const dialog of [modal,index]){
    dialog.onclick=e=>{if(e.target===dialog||e.target.closest('button,a'))dialog.close()};
  }
  all(document,'[data-foto]').forEach(button=>button.onclick=()=>{
    const img=one(modal,'img');img.src=button.dataset.foto;img.alt=one(button,'img').alt;
    modal.showModal();
  });
  const costs=one(document,'.gastos');
  costs.oninput=()=>{
    const fields=all(costs,'input');
    one(costs,'output').textContent=fields.every(f=>f.value!==''&&f.valueAsNumber>=0&&f.valueAsNumber<=999999999)?
      '$ '+fields.reduce((s,f)=>s+f.valueAsNumber,0).toLocaleString('es-AR'):'Revisá los importes';
  };

  const list=one(document,'.carrusel'),cards=all(list,'article');
  let position=0,start=null,ignore=false;
  function focusCard(index){
    position=(index+cards.length)%cards.length;
    cards.forEach((card,i)=>{
      let d=(i-position+cards.length)%cards.length;
      if(d>cards.length/2)d-=cards.length;
      card.dataset.pos=d;card.style.setProperty('--pos',d);
      card.inert=Math.abs(d)>1;
      one(card,'button').tabIndex=d? -1:0;
      if(!d)list.parentElement.style.setProperty('--t',card.style.getPropertyValue('--t'));
    });
  }
  list.classList.add('en-linea');
  cards.forEach((card,i)=>{
    const button=one(card,'button');
    button.onclick=()=>{if(!ignore){if(i!==position)focusCard(i);else one(card,'a').click()}};
  });
  all(list,'.carrusel-nav button').forEach((b,i)=>b.onclick=()=>focusCard(position+(i?1:-1)));
  list.ondragstart=e=>e.preventDefault();
  list.onpointerdown=e=>{start=e.clientX;ignore=false};
  list.onpointermove=e=>{
    if(start!==null&&Math.abs(e.clientX-start)>12){ignore=true;list.setPointerCapture(e.pointerId)}
  };
  list.onpointerup=e=>{
    if(start!==null&&Math.abs(e.clientX-start)>36)focusCard(position+(e.clientX>start?-1:1));
    start=null;setTimeout(()=>ignore=false,100);
  };
  list.onpointercancel=()=>{start=null;ignore=false};
  list.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();focusCard(position+(e.key==='ArrowRight'?1:-1));one(cards[position],'button').focus({preventScroll:true});
    }
  };
  focusCard(0);
  addEventListener('pageshow',()=>{
    const i=Number(history.state?.gallery);
    if(Number.isInteger(i)&&i>=0&&i<cards.length)focusCard(i);
  });
  list.addEventListener('click',e=>{
    if(e.target.closest('a'))history.replaceState({...history.state,gallery:position},'');
  });
  schedule();
})();
