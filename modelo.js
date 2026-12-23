// Modelo ilustrativo de casco y tubos. Genera las tres vistas con cámara fija.
window.generarVistas=()=>{
const width=2740,height=1320,total=width*height;
const {Vector3}=OpticaDLR,eye=new Vector3(-.45,.32,.84).normalize(),right=new Vector3().crossVectors(new Vector3(0,1,0),eye).normalize(),up=new Vector3().crossVectors(eye,right);
const pi=Math.PI,scale=234,sq=x=>x*x,tau=pi*2;
const depth=new Float32Array(total),normals=new Float32Array(total*3),material=new Uint8Array(total);
const point=(p,n)=>[width/2+p.dot(right)*scale,height/2-p.dot(up)*scale,p.dot(eye),n.dot(right),n.dot(up),n.dot(eye)];
// Proyección ortogonal. Los pasos de los deflectores comparten centros con los tubos.
const holes=[];
[4,6,7,7,7,7,6,4].forEach((count,row)=>{
 for(let i=0;i<count;i++)holes.push([(row-3.5)*.246,(i-(count-1)*.5)*.27]);
});
let baffle=0;
function face(a,b,c,mat){
 const e1=b[0]-a[0],f1=b[1]-a[1],e2=c[0]-a[0],f2=c[1]-a[1],d=e1*f2-e2*f1;
 if(Math.abs(d)<.01)return;
 const left=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),end=Math.min(width-1,Math.ceil(Math.max(a[0],b[0],c[0]))),low=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),high=Math.min(height-1,Math.ceil(Math.max(a[1],b[1],c[1])));
 const flip=a[5]+b[5]+c[5]<0?-1:1;
 for(let y=low;y<=high;y++)for(let x=left;x<=end;x++){
  const s=((x-a[0])*f2-(y-a[1])*e2)/d,t=((y-a[1])*e1-(x-a[0])*f1)/d,u=1-s-t;
  if(s<-.00001||t<-.00001||u<-.00001)continue;
  const idx=y*width+x,z=u*a[2]+s*b[2]+t*c[2];
  if(z<=depth[idx])continue;
  if(baffle){
    const sx=(x-width/2)/scale,sy=(height/2-y)/scale;
    const Y=right.y*sx+up.y*sy+eye.y*z,Z=right.z*sx+up.z*sy+eye.z*z;
    if(Y*baffle>.65||holes.some(([h,k])=>sq(Y-h)+sq(Z-k)<sq(.098)))continue;
  }
  depth[idx]=z;material[idx]=mat;
  for(let k=0;k<3;k++)normals[3*idx+k]=flip*(u*a[k+3]+s*b[k+3]+t*c[k+3]);
 }
}
function lathe(axis,base,profile,mat,n=68,start=0,arc=tau){
 const vx=axis===0?new Vector3(1,0,0):new Vector3(0,1,0),vy=axis===0?new Vector3(0,1,0):new Vector3(1,0,0),vz=new Vector3(0,0,1);
 for(let k=1;k<profile.length;k++){
  const [a,r]=profile[k-1],[b,s]=profile[k],dr=s-r,dx=b-a;
  let A,B;
  for(let j=0;j<=n;j++){
   const t=start+j*arc/n,h=n===6?t+pi/6:t;
   const v=vy.clone().multiplyScalar(Math.cos(t)).addScaledVector(vz,Math.sin(t));
   const norm=vy.clone().multiplyScalar(dx*Math.cos(h)).addScaledVector(vz,dx*Math.sin(h)).addScaledVector(vx,-dr).normalize();
   const vertex=(x,q)=>point(new Vector3(...base).addScaledVector(vx,x).addScaledVector(v,q),norm);
   const C=vertex(a,r),D=vertex(b,s);
   if(j){face(A,B,C,mat);face(B,D,C,mat)}
   A=C;B=D;
  }
 }
}
function cylinder(axis,base,lo,hi,r,mat,segments=56){
 const b=Math.min(.016,r*.14,(hi-lo)/4);
 lathe(axis,base,[[lo,0],[lo,r-b],[lo+b,r],[hi-b,r],[hi,r-b],[hi,0]],mat,segments)
}
function build(cut){
 depth.fill(-100);material.fill(0);
 const axis=[0,0,0];
 const start=.69*pi,arc=tau-start,limit=2.48;
 const shell=(a,b,section=false)=>lathe(0,axis,[[a,1.24],[b,1.24],[b,1.18],[a,1.18],[a,1.24]],1,160,section?start:0,section?arc:tau);
 if(!cut)shell(-3.72,3.72);
 else{
  shell(-3.72,-limit); shell(-limit,limit,true); shell(limit,3.72);
  for(let a of [start,tau]){
   const v=[0,Math.cos(a),Math.sin(a)],n=new Vector3(0,-Math.sin(a),Math.cos(a));
   const edge=(x,r)=>point(new Vector3(x,r*v[1],r*v[2]),n);
   face(edge(-limit,1.24),edge(limit,1.24),edge(limit,1.18),2);
   face(edge(-limit,1.24),edge(-limit,1.18),edge(limit,1.18),2);
  }
  for(const [y,z] of holes)cylinder(0,[0,y,z],-3.72,3.72,.086,2,28);
  for(let j=-2;j<=2;j++){
   baffle=j%2?1:-1;
   cylinder(0,[1.06*j,0,0],-.036,.036,1.158,3,96);
  }
  baffle=0;
 }
 for(let side of [-1,1]){
  let L=x=>side*x;
  function disk(x,th,r,m){cylinder(0,[L(x),0,0],-th,th,r,m,84)}
  disk(3.815,.095,1.49,1); disk(3.93,.02,1.45,4);
  disk(4.045,.095,1.49,1); disk(4.385,.245,1.225,1);
  for(let j=0;j<18;j++){
   let a=j*tau/18,c=[L(3.93),1.355*Math.cos(a),1.355*Math.sin(a)];
   cylinder(0,c,-.34,.34,.046,4,12);
   for(let b of [-.305,.21])cylinder(0,c,b,b+.095,.092,3,6)
  }
  const dome=[[L(4.63),1.225]];
  for(let k=1;k<=20;k++)dome.push([L(4.63+.71*Math.sin(k*pi/40)),1.225*Math.cos(k*pi/40)]);
  lathe(0,axis,dome,1,86);
  disk(4.63,.021,1.242,3);
  const port=(x,y,r)=>{
   const p=[x,0,0];
   const ring=(t,th,R,m)=>cylinder(1,p,y*t-th,y*t+th,R,m);
   cylinder(1,p,Math.min(y*.94,y*.62),Math.max(y*.94,y*.62),r,3);
   ring(1.26/Math.abs(y),.032,r+.04,1);
   ring(.97,.03*Math.abs(y),r+.139,3);
   ring(1.012,.012*Math.abs(y),r+.02,1);
   ring(1.025,.002*Math.abs(y),r-.034,4);
   for(let j=0;j<8;j++){
    const a=j*pi/4,pos=[x+(r+.08)*Math.cos(a),y*.97,(r+.08)*Math.sin(a)];
    cylinder(1,pos,-.078,.078,.032,4,8);
   }
  };
  port(L(2.91),-side*1.95,.2);
  if(side===-1){port(-4.5,1.86,.155);port(-4.5,-1.86,.155)}
  for(let z of [-.48,.48]){
   const base=[L(1.69),0,z];
   cylinder(1,base,-1.65,-1.063,.131,3,8);
   cylinder(1,base,-1.74,-1.65,.236,3,8);
  }
 }
}
function layer(cut,wire=false){
 const plate=document.createElement('canvas');plate.width=width;plate.height=height;
 const c=plate.getContext('2d'),pixels=c.createImageData(width,height),buf=pixels.data;
 for(let k=width+2;k<total-width-2;k++){
  const m=material[k];if(!m)continue;
  const z=depth[k],i=3*k,x=normals[i],y=normals[i+1],v=normals[i+2];
  const edge=(Math.abs(depth[k-2]-z)>.126||Math.abs(depth[k-2*width]-z)>.126||material[k-1]!==m||Math.abs(normals[i+1]-normals[i-2])>.29||Math.abs(normals[i]-normals[i-3*width])>.32);
  if(wire){
   const accent=m===3||m===2;
   const d=edge?1:.14+.18*Math.abs(y);
   buf[4*k]=(accent?255:226)*d;buf[4*k+1]=(accent?175:234)*d;buf[4*k+2]=(accent?73:248)*d;buf[4*k+3]=edge?255:122;continue;
  }
  const sy=2*y*v,sx=2*x*v;
  const b=sy+sx*.156;
  const key=1.02*Math.exp(-sq((b-.62)/.25))+.21*Math.exp(-sq((b+.6)/.3))+.68*Math.exp(-sq((b+.84)/.052));
  const soft=.2+.24*(sy+.15)+.27*Math.abs(x)+.34*sq(1-v)+.31*Math.exp(-sq((sx+.61)/.26))+.12*Math.cos(7*sx+1.4*sy);
  const rim=1.08*Math.exp(-sq((b+.39)/.064))+.43*Math.exp(-sq((b-.9)/.15))+.32*sq(1-v);
  let occlusion=0;
  for(const s of [-9,9,-10*width,10*width,-5*width-6,-5*width+6,5*width-6,5*width+6]){
   const factor=depth[k+s]-z;
   if(factor>.065)occlusion+=.09*Math.min(1,factor*4);
  }
  const light=(1-occlusion)*(m===4?.12:m===3?.84:1)*(edge?.89:1);
  let grain=(((k*1135511)^(k>>3))&255)/255*9-4.5;
  const a=light*(soft*.89+key*.79)*213;
  const g=light*rim*175;
  buf[4*k]=a*(m===2?1.39:.92)+g*1.19+grain;
  buf[4*k+1]=a*(m===2?.76:1)+g*.72+grain;
  buf[4*k+2]=a*(m===2?.29:1.09)+g*.24+grain;
  buf[4*k+3]=255;
 }
 c.putImageData(pixels,0,0);
 return plate;
}
build(false);
const wire=layer(false,true),solid=layer(false);
build(true);
return [wire,solid,layer(true)].map(c=>{
 const out=document.createElement("canvas");
 out.width=width/2;out.height=height/2;
 const ctx=out.getContext("2d");
 ctx.imageSmoothingQuality="high";
 ctx.drawImage(c,0,0,out.width,out.height);
 return out.toDataURL('image/webp',.96).split(',')[1];
});
}
