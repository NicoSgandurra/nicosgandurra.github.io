// Las tres vistas salen de la misma cámara. Cada píxel pertenece a una sola vista.
window.crearEquipo = async function(canvas) {
  const ctx=canvas.getContext("2d"),{width,height}=canvas;
  const views=await Promise.all(["plano","exterior","corte"].map(async name=>{
    const img=new Image();
    img.src="assets/portfolio/"+name+".webp";
    await img.decode();
    return img;
  }));
  let previous=-1;
  return value=>{
    const step=Math.round(value*width/50);
    if(step===previous)return;
    previous=step;
    const slot=step<width?0:1;
    const x=step-slot*width;
    ctx.clearRect(0,0,width,height);
    if(x)ctx.drawImage(views[slot+1],0,0,x,height,0,0,x,height);
    if(x<width)ctx.drawImage(views[slot],x,0,width-x,height,x,0,width-x,height);
    if(x>0&&x<width){
      ctx.fillStyle='#ffc474';
      ctx.fillRect(x,0,2,height);
    }
  };
};
