/* Bobina paramétrica. Se proyecta la misma superficie durante el giro y el desplazamiento. */
(() => {
  const node = document.getElementById("campo");
  const pause = document.getElementById("pausa");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const gl = node.getContext("webgl2", { antialias:true, alpha:true, powerPreference:"low-power" });
  if (!gl) {node.classList.add("fijo");return}
  const vert = `#version 300 es
  precision highp float;
  uniform vec4 pose;
  out vec3 norm;
  out vec3 pt;
  out vec2 st;
  const float TAU=6.2831853;
  mat2 rot(float a) {float c=cos(a), s=sin(a);return mat2(c,s,-s,c);}
  vec3 axis(float u){
    float r=.525+.215*cos(u*3.);
    return vec3(r*cos(u*2.), r*sin(u*2.),.31*sin(3.*u));
  }
  vec3 surface(float u,float v) {
    vec3 T=normalize(axis(u+.001)-axis(u-.001));
    vec3 A=normalize(cross(T,vec3(.0,.0,1.)));
    vec3 B=cross(T,A);
    float t=u*3.+.3*sin(pose.x*.53);
    vec2 p=rot(t)*vec2(.228*cos(v),.104*sin(v));
    vec3 q=axis(u)+p.x*A+p.y*B;
    q.xy=rot(.43+.06*sin(pose.x*.4))*q.xy;
    q.yz=rot(.29+.19*sin(pose.x*.39)+pose.z+pose.w*.88)*q.yz;
    q.xz=rot(-.42+.25*cos(pose.x*.36)+pose.y-pose.w*.65)*q.xz;
    return q;
  }
  void main(){
    int v=gl_VertexID%2;
    int j=gl_VertexID/2;
    float u=float(j%481)/480.*TAU;
    float a=float(j/481+v)/80.*TAU;
    pt=surface(u,a);
    vec3 du=surface(u+.001,a)-surface(u-.001,a);
    vec3 dv=surface(u,a+.001)-surface(u,a-.001);
    norm=normalize(cross(du,dv));
    st=vec2(u,a);
    gl_Position=vec4(pt.xy*1.01,-pt.z,1.);
  }`;
  const frag = `#version 300 es
  precision highp float;
  in vec3 norm;
  in vec3 pt;
  in vec2 st;
  uniform vec4 pose;
  out vec4 color;
  float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){
    vec3 n=normalize(norm);
    if(n.z<0.) n=-n;
    float angle=st.y*15.+st.x*6.;
    float strip=abs(fract(angle)-.5);
    float delta=fwidth(angle);
    float groove=1.-smoothstep(.028,.06+delta*.32,strip);
    float fil=mix(groove,.22,smoothstep(.28,.68,delta));
    float rim=pow(1.-abs(n.z),2.4);
    float key=clamp(.44+.58*dot(n,normalize(vec3(-.64,.84,.23))),0.,1.);
    float spec=pow(max(dot(n,normalize(vec3(.0,.74,.68))),0.),19.);
    float bottom=pow(max(dot(n,normalize(vec3(.54,-.8,.32))),0.),8.);
    float depth=smoothstep(-.55,.53,pt.z);
    float band=.5+.5*sin(7.*st.y+st.x*2.);
    float wave=pow(.5+.5*cos(3.*st.x-pose.x*1.85),21.);
    float speck=noise(gl_FragCoord.xy);
    vec3 red=vec3(1.,.032,.120);
    vec3 base=mix(vec3(.026,.012,.037),red,key*(.53+.2*band)+.14*bottom);
    base*=.23+.88*depth;
    base+=vec3(.50,.035,.086)*rim+vec3(.51,.083,.038)*bottom;
    base+=vec3(.49,.11,.060)*(spec+wave*.7)*(.36+depth);
    base*=.55+.42*band;
    base+=fil*(vec3(1.,.165,.105)*(.12+key*.95+wave*.7+rim*.56)+vec3(.55,.51,.41)*spec)*(.38+depth);
    base+=vec3(.18,.025,.014)*pow(rim,2.);
    base+=(speck-.5)*.14*max(.28,base.r);
    color=vec4(base,1.);
  }`;
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source); gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(shader));return}
    gl.attachShader(program,shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){node.classList.add("fijo");return}
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const uniform=gl.getUniformLocation(program,"pose");
  const offsets=Array.from({length:80},(_,i)=>i*962);
  let x=0,y=0,tx=0,ty=0,visible=false,paused=false,time=0,last=0,raf=0;
  function render(){
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(uniform,time,x,y,reduce.matches||paused?0:Math.min(1,scrollY/innerHeight));
    for(const start of offsets)gl.drawArrays(gl.TRIANGLE_STRIP,start,962);
    if(!node.classList.contains("listo"))node.classList.add("listo");
  }
  function frame(now){
    if(now-last>=1000/32){
      time+=Math.min(.08,(now-last)/1000);
      x+=(tx-x)*.064; y+=(ty-y)*.064;
      render(); last=now;
    }
    raf=requestAnimationFrame(frame);
  }
  function sync(){
    cancelAnimationFrame(raf);
    pause.hidden=reduce.matches;
    if(!visible||document.hidden||gl.isContextLost())return;
    render();
    if(!paused&&!reduce.matches)raf=requestAnimationFrame(frame);
  }
  new ResizeObserver(()=>{
    const d=Math.min(1400,Math.round(node.clientWidth*Math.min(devicePixelRatio,2)));
    if(d!==node.width){node.width=node.height=d;gl.viewport(0,0,d,d);sync()}
  }).observe(node);
  new IntersectionObserver(([item])=>{visible=item.isIntersecting;sync()}).observe(node.closest(".hero"));
  node.closest(".hero").addEventListener("pointermove",e=>{
    tx=(e.clientX/innerWidth-.5)*.65;ty=(e.clientY/innerHeight-.5)*.55;
  });
  pause.onclick=()=>{
    paused=!paused;
    pause.setAttribute("aria-label",paused?"Reanudar animación":"Pausar animación");
    pause.classList.toggle("pausado",paused);sync();
  };
  node.addEventListener("webglcontextlost",()=>{cancelAnimationFrame(raf);node.classList.replace("listo","fijo");pause.hidden=true});
  reduce.addEventListener("change",sync);
  document.addEventListener("visibilitychange",sync);
})();
