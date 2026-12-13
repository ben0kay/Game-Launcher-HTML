'use strict';
(function(F){
const C=F.config,{height,surface}=F.terrain;
function build(cx,cz,lod){
 if(!F.grid.valid(cx,cz)||!F.lod.profiles[lod])throw Error('Invalid chunk request');
 const b=F.geometry.builder(),n=C.chunk/C.step+1,points=new Array(n*n),x0=cx*C.chunk,z0=cz*C.chunk;
 for(let iz=0;iz<n;iz++)for(let ix=0;ix<n;ix++){
  const x=x0+ix*C.step,z=z0+iz*C.step,y=height(x,z);
  const nx=height(x-1,z)-height(x+1,z),nz=height(x,z-1)-height(x,z+1),l=Math.hypot(nx,2,nz);
  points[iz*n+ix]={p:[x,y,z],n:[nx/l,2/l,nz/l],c:surface(x,z,y,Math.hypot(nx,nz)/2)};
 }
 function emit(i){const v=points[i];b.vert(v.p,v.n,v.c,0,1);}
 for(let iz=0;iz<n-1;iz++)for(let ix=0;ix<n-1;ix++){
  const i=iz*n+ix;emit(i);emit(i+n);emit(i+1);emit(i+1);emit(i+n);emit(i+n+1);
 }
 const terrainVertices=(n-1)**2*6,group=F.placements.generate(cx,cz);
 F.sceneryMesh.append(b,group.trees,group.rocks,F.lod.profiles[lod]);
 const mesh=b.finish();return {...mesh,key:F.grid.key(cx,cz),cx,cz,lod,count:mesh.vertices.length/C.stride,terrainVertices};
}
F.chunks={build};
})(globalThis.Frost);
