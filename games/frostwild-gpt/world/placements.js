'use strict';
(function(F){
const {hash,trail}=F.terrain,C=F.config;
function generate(cx,cz){
 if(!F.grid.valid(cx,cz))return {trees:[],rocks:[],locations:[]};
 const trees=[],rocks=[],s=C.chunk,x0=cx*s,z0=cz*s;
 function allowed(x,z,width,r){return x>=x0&&x<x0+s&&z>=z0&&z<z0+s&&Math.abs(x-trail(z))>=width&&Math.hypot(x-C.spawn.x,z-C.spawn.z)>=r&&!F.locations.excludes(x,z);}
 // Global lattice with jitter halo; final anchor owns exactly one chunk.
 for(let z=Math.floor((z0-3)/7)*7;z<z0+s+3;z+=7)for(let x=Math.floor((x0-3)/7)*7;x<x0+s+3;x+=7){
  const seed=hash(x,z);if(seed<.28)continue;
  const px=x+(hash(x+19,z)-.5)*5.4,pz=z+(hash(x,z-31)-.5)*5.4;
  if(!allowed(px,pz,3.1,5))continue;
  const alpine=F.terrain.biome(px,pz);if(alpine.rock>.67||alpine.snow>.82||(alpine.snow>.35&&seed<.56))continue;
  const h=5+hash(x+7,z+11)*8;trees.push({id:'pine:'+x+':'+z,x:px,z:pz,h,seed,r:h*.026+.28});
 }
 for(let z=Math.floor((z0-3)/9)*9;z<z0+s+3;z+=9)for(let x=Math.floor((x0-3)/9)*9;x<x0+s+3;x+=9){
  const seed=hash(x+700,z);if(seed<.72)continue;
  const px=x+hash(x,z+13)*3,pz=z+hash(x+24,z)*3;
  if(!allowed(px,pz,2,2))continue;
  const radius=.35+seed*.75;rocks.push({id:'rock:'+x+':'+z,x:px,z:pz,seed,radius,r:radius+.28});
 }
 return {trees,rocks,locations:F.locations.inChunk(cx,cz)};
}
F.placements={generate};
})(globalThis.Frost);
