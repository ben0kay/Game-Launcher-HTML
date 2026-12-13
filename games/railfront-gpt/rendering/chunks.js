'use strict';
(function(R){
 const C=R.config,T=R.terrain;
 function build(x,z,lod){
  const b=T.bounds(x,z),m=R.mesh.builder();
  if(b.x1<=b.x0||b.z1<=b.z0)return {x,z,lod,vertices:m.finish()};
  const xs=T.samples(b.x0,b.x1,true),zs=T.samples(b.z0,b.z1);
  const points=xs.map(px=>zs.map(pz=>[px,T.height(px,pz),pz]));
  const normals=xs.map(px=>zs.map(pz=>R.mesh.unit(T.height(px-.75,pz)-T.height(px+.75,pz),1.5,T.height(px,pz-.75)-T.height(px,pz+.75))));
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){
   m.quad(points[i][j],points[i][j+1],points[i+1][j+1],points[i+1][j],[.34,.43,.21],3,[normals[i][j],normals[i][j+1],normals[i+1][j+1],normals[i+1][j]]);
  }
  R.railway.append(m,b,lod);
  R.scenery.append(m,T.trees(x,z),lod);
  R.scenery.grass(m,b,lod);
  return {x,z,lod,vertices:m.finish()};
 }
 function lodAt(d,previous){
  const h=C.lodHysteresis;
  if(previous===0&&d<C.treeNear+h)return 0;
  if(previous===1&&d>=C.treeNear-h&&d<C.treeMid+h)return 1;
  if(previous===2&&d>=C.treeMid-h)return 2;
  return d<C.treeNear?0:d<C.treeMid?1:2;
 }
 function desired(p,previous=new Map()){
  const cx=T.cell(p.x),cz=T.cell(p.z),out=[];
  for(let x=cx-C.radius;x<=cx+C.radius;x++)for(let z=cz-C.radius;z<=cz+C.radius;z++){
   const b=T.bounds(x,z);if(b.x1<=b.x0||b.z1<=b.z0)continue;
   const d=Math.hypot(x*C.chunk-p.x,z*C.chunk-p.z);
   if(d>C.far+C.chunk)continue;
   out.push({x,z,key:x+':'+z,d,lod:lodAt(d,previous.get(x+':'+z)?.lod)});
  }
  return out.sort((a,b)=>a.d-b.d);
 }
 R.chunks={build,desired,lodAt};
})(globalThis.Rail);
