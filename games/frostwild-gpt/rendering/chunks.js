'use strict';
(function(F){
const C=F.config,{height,surface}=F.terrain;
function build(world){
 const n=C.size/C.chunk,half=C.size/2,groups=Array.from({length:n*n},()=>({trees:[],rocks:[]}));
 const index=(x,z)=>F.clamp(Math.floor((z+half)/C.chunk),0,n-1)*n+F.clamp(Math.floor((x+half)/C.chunk),0,n-1);
 for(const key of ['trees','rocks'])for(const o of world[key])groups[index(o.x,o.z)][key].push(o);
 // Cache each shared terrain sample once. Every chunk uses the identical edge vertices.
 const width=C.size/C.step+1,points=new Array(width*width);
 for(let iz=0;iz<width;iz++)for(let ix=0;ix<width;ix++){
  const x=ix*C.step-half,z=iz*C.step-half,y=height(x,z);
  const nx=height(x-1,z)-height(x+1,z),nz=height(x,z-1)-height(x,z+1),l=Math.hypot(nx,2,nz);
  points[iz*width+ix]={p:[x,y,z],n:[nx/l,2/l,nz/l],c:surface(x,z)};
 }
 const chunks=[];let first=0;
 for(let cz=0;cz<n;cz++)for(let cx=0;cx<n;cx++){
  const b=F.geometry.builder(),startX=cx*C.chunk/C.step,startZ=cz*C.chunk/C.step,endX=startX+C.chunk/C.step,endZ=startZ+C.chunk/C.step;
  function emit(i){const v=points[i];b.vert(v.p,v.n,v.c,0,1);}
  for(let iz=startZ;iz<endZ;iz++)for(let ix=startX;ix<endX;ix++){
   const i=iz*width+ix;emit(i);emit(i+width);emit(i+1);emit(i+1);emit(i+width);emit(i+width+1);
  }
  const group=groups[cz*n+cx];F.sceneryMesh.append(b,group.trees,group.rocks);
  const chunk=b.finish();chunk.first=first;chunk.count=chunk.vertices.length/C.stride;first+=chunk.count;chunks.push(chunk);
 }
 return {chunks,count:first};
}
F.chunks={build};
})(globalThis.Frost);
