window.crearTorre = function(canvas){
const ctx=canvas.getContext('2d'),{PerspectiveCamera,Vector3}=OpticaDLR,cam=new PerspectiveCamera(38,1,1,450),lines=[];
const ice='#7fceff',silver='#e2edf8',mid='#8caeca',blue='#45aafa';
function line(a,b,w,c,o=1){lines.push([new Vector3(...a),new Vector3(...b),w,c,o])}
const rings=[[0,4.5],[4,3.1],[8,2.05],[12,1.47],[16,1.22],[20,1],[23.5,.78],[27,.1]];
for(const z of [0,-47,-94,-141]){
 const intensity=z===0?1:.5;
 function draw(a,b,w=.87,c=silver,o=1){line([a[0],a[1],a[2]+z],[b[0],b[1],b[2]+z],w,c,o*intensity)}
 rings.forEach(([y,r],i)=>{
  const next=rings[i+1];
  for(const a of [-1,1])for(const b of [-1,1]){
   const p=[a*r,y,b*r*.8];
   if(a===1)draw(p,[-r,y,b*r*.8],1,mid);
   if(b===1)draw(p,[a*r,y,-r*.8],1,mid);
   if(!i){draw([a*r-.68,0,b*r*.8],[a*r+.68,0,b*r*.8],3.4,ice)}
   if(!next)continue;
   const [h,m]=next;
   draw(p,[a*m,h,b*m*.8],1.45);
   draw(p,[-a*m,h,b*m*.8],.81,mid);
   draw(p,[a*m,h,-b*m*.8],.83,mid);
  }
 });
 for(const [y,x] of [[16,8.2],[22.2,6.65]]){
  for(const side of [-1,1]){
   const ax=side*x;
   for(const face of [-1,1]){
    draw([0,y,face],[ax,y,0],1.15);
    draw([0,y+2.8,face],[ax,y,0],1.15);
    for(let t=.17;t<.91;t+=.18)draw([ax*t,y+2.8*(1-t),face*(1-t)],[ax*(t-.12),y,face*(1-t+.12)],.94,mid);
   }
   draw([ax,y,0],[ax,y-2.55,0],1.8,ice);
   for(let k=0;k<8;k++)draw([ax-.26,y-.3-.27*k,0],[ax+.26,y-.3-.27*k,0],1.6,ice);
  }
 }
}
for(let i=-3;i<=0;i++)for(const [x,y,d] of [[8.2,13.45,3.1],[-8.2,13.45,3.1],[6.65,19.65,3],[-6.65,19.65,3],[0,27,2.4]]){
 const at=t=>[x,y-4*d*t*(1-t),47*(i+t)];
 for(let t=0;t<39;t++)line(at(t/39),at((t+1)/39),x===0?.92:1.5,x===0?mid:ice,.98);
}
for(let j=-16;j<=16;j++){
 line([j*4,0,-153],[j*4,0,22],.7,blue,.32);
 line([-66,0,j*5-55],[66,0,j*5-55],.7,blue,.29);
}
let angle=-34;
const opts={light:1,duration:600};
function render(){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!h||!w)return;
 const dpi=Math.min(2,devicePixelRatio||1);
 if(canvas.width!==Math.round(w*dpi)||canvas.height!==Math.round(h*dpi)){canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi)}
 ctx.setTransform(dpi,0,0,dpi,0,0);ctx.clearRect(0,0,w,h);
 const t=angle*Math.PI/180,r=51*Math.max(1,.72*h/w);
 cam.aspect=w/h;cam.position.set(r*Math.sin(t),17.6,r*Math.cos(t)-3);cam.lookAt(0,13.15,-3);cam.updateMatrixWorld();cam.updateProjectionMatrix();
 const project=v=>{const p=v.clone().applyMatrix4(cam.matrixWorldInverse),z=-p.z;p.applyMatrix4(cam.projectionMatrix);return [(p.x+1)*w/2,(1-p.y)*h/2,z]};
 const paths=lines.map(([a,b,k,c,o])=>[project(a),project(b),k,c,o]).filter(([a,b])=>Math.min(a[2],b[2])>3);
 paths.sort(([a,b],[c,d])=>c[2]+d[2]-a[2]-b[2]);
 ctx.lineCap='round';
 for(const [a,b,k,c,o] of paths){
  const depth=(a[2]+b[2])/2;
  ctx.globalAlpha=Math.min(1,opts.light*o*Math.min(1,80/depth));
  ctx.lineWidth=Math.max(.42,k*Math.max(.73,h/335)*Math.min(1.7,49/depth));
  ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
 }
 ctx.globalAlpha=1;
}

 return grados=>{angle=grados;render()};
};
