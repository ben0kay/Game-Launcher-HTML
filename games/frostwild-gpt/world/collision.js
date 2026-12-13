'use strict';
(function(F){
const {config:C,clamp}=F;
function create(objects){
 const n=Math.ceil(C.size/C.collisionCell),half=C.size/2, cells=Array.from({length:n*n},()=>[]);
 const index=v=>clamp(Math.floor((v+half)/C.collisionCell),0,n-1);
 for(const o of objects)for(let z=index(o.z-o.r);z<=index(o.z+o.r);z++)for(let x=index(o.x-o.r);x<=index(o.x+o.r);x++)cells[z*n+x].push(o);
 function clear(x,z,fromX=x,fromZ=z){
  const list=cells[index(z)*n+index(x)];
  for(const o of list){
   const d=(x-o.x)**2+(z-o.z)**2;
   // Permit escape if the player starts overlapped, never move deeper inside.
   if(d<o.r*o.r&&d<=(fromX-o.x)**2+(fromZ-o.z)**2)return false;
  }
  return true;
 }
 function move(p,dx,dz){
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.22)),sx=dx/steps,sz=dz/steps;
  for(let i=0;i<steps;i++){
   const x=clamp(p.x+sx,-C.limit,C.limit),z=clamp(p.z+sz,-C.limit,C.limit);
   if(clear(x,p.z,p.x,p.z))p.x=x;
   if(clear(p.x,z,p.x,p.z))p.z=z;
  }
  return p;
 }
 return {clear,move};
}
F.collision={create};
})(globalThis.Frost);
