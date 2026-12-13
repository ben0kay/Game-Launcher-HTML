'use strict';
(function(F){
const C=F.config;
function create(source=F.placements.generate){
 const cache=new Map(),max=16;
 function objects(cx,cz){
  if(!F.grid.valid(cx,cz))return [];
  const key=F.grid.key(cx,cz);
  if(cache.has(key)){const value=cache.get(key);cache.delete(key);cache.set(key,value);return value;}
  const data=source(cx,cz),value=[...data.trees,...data.rocks];cache.set(key,value);
  if(cache.size>max)cache.delete(cache.keys().next().value);return value;
 }
 function clear(x,z,fromX=x,fromZ=z){
  const a=F.grid.at(x-2,z-2),b=F.grid.at(x+2,z+2);
  for(let cz=a.z;cz<=b.z;cz++)for(let cx=a.x;cx<=b.x;cx++)for(const o of objects(cx,cz)){
   const d=(x-o.x)**2+(z-o.z)**2;
   if(d<o.r*o.r&&d<=(fromX-o.x)**2+(fromZ-o.z)**2)return false;
  }
  return true;
 }
 function move(p,dx,dz){
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.22)),sx=dx/steps,sz=dz/steps;
  for(let i=0;i<steps;i++){
   const x=F.clamp(p.x+sx,-C.limit,C.limit),z=F.clamp(p.z+sz,-C.limit,C.limit);
   if(clear(x,p.z,p.x,p.z))p.x=x;if(clear(p.x,z,p.x,p.z))p.z=z;
  }
  return p;
 }
 return {clear,move,get cachedChunks(){return cache.size;}};
}
F.collision={create};
})(globalThis.Frost);
