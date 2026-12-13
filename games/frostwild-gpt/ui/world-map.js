'use strict';
(function(F){
const C=F.config;
function create(){
 const panel=document.getElementById('map-panel'),canvas=document.getElementById('map-canvas'),ctx=canvas.getContext('2d'),base=document.createElement('canvas'),size=384;
 base.width=base.height=size;canvas.width=canvas.height=size;let built=false;
 const pixel=v=>(v+C.size/2)/C.size*size;
 function build(){
  const g=base.getContext('2d'),image=g.createImageData(size,size);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const wx=(x+.5)/size*C.size-C.size/2,wz=(y+.5)/size*C.size-C.size/2,h=F.terrain.height(wx,wz),col=F.terrain.surface(wx,wz,h);
   const shade=F.clamp(.88+(h-F.terrain.height(wx+6,wz+6))*.07,.60,1.28),i=(y*size+x)*4;
   image.data[i]=Math.min(255,col[0]*200*shade);image.data[i+1]=Math.min(255,col[1]*225*shade);image.data[i+2]=Math.min(255,col[2]*205*shade);image.data[i+3]=255;
  }
  g.putImageData(image,0,0);g.strokeStyle='#e0c7a2';g.lineWidth=1.3;g.beginPath();
  for(let y=0;y<=size;y++){const z=y/size*C.size-C.size/2,x=pixel(F.terrain.trail(z));if(y===0)g.moveTo(x,y);else g.lineTo(x,y);}g.stroke();
  g.strokeStyle='#e1e8df20';for(let i=0;i<=size;i+=size/8){g.beginPath();g.moveTo(i,0);g.lineTo(i,size);g.moveTo(0,i);g.lineTo(size,i);g.stroke();}
  g.fillStyle='#e6ddc4';g.font='10px system-ui';for(const r of F.locations.records){g.fillRect(pixel(r.x)-2,pixel(r.z)-2,4,4);g.fillText(r.name||r.id,pixel(r.x)+4,pixel(r.z)-4);}
  built=true;
 }
 function show(p){
  if(!built)build();panel.hidden=false;ctx.drawImage(base,0,0);
  ctx.save();ctx.translate(pixel(p.x),pixel(p.z));ctx.rotate(p.yaw);ctx.fillStyle='#ffe4a2';ctx.strokeStyle='#14272c';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(5,6);ctx.lineTo(0,3);ctx.lineTo(-5,6);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  document.getElementById('map-position').textContent='X '+Math.round(p.x)+' m · Z '+Math.round(p.z)+' m';document.getElementById('map-close').focus();
 }
 return {show,hide(){panel.hidden=true;},get open(){return !panel.hidden;},close:document.getElementById('map-close')};
}
F.worldMap={create};
})(globalThis.Frost);
