'use strict';
(function(R){
 const C=R.config,T=R.terrain;
 function build(x,z,lod){
  const b=T.bounds(x,z),m=R.mesh.builder();
  if(b.x1<=b.x0||b.z1<=b.z0)return {x,z,lod,vertices:m.finish()};
  const xs=T.samples(b.x0,b.x1,true),zs=T.samples(b.z0,b.z1);
  const points=xs.map(px=>zs.map(pz=>[px,T.height(px,pz),pz]));
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){
   const px=(xs[i]+xs[i+1])/2,pz=(zs[j]+zs[j+1])/2;
   const n=.5+.23*Math.sin(px*.021+pz*.013)+.22*Math.cos(pz*.026-px*.008);
   m.quad(points[i][j],points[i][j+1],points[i+1][j+1],points[i+1][j],[.23+n*.065,.40+n*.085,.16+n*.04],3);
  }
  R.railway.append(m,b,lod);
  for(const t of T.trees(x,z)){
   const {x:px,y,z:pz,h,tone}=t,col=[.12+tone*.07,.29+tone*.12,.11+tone*.045];
   if(lod<2)m.box(px,y+h*.19,pz,.22,h*.38,.22,[.30,.22,.13]);
   const sides=lod===0?8:lod===1?5:3;
   m.crown(px,y+h*.25,pz,h*.23,h*.65,sides,col);
   if(lod===0)m.crown(px,y+h*.52,pz,h*.16,h*.48,8,[col[0]*1.08,col[1]*1.08,col[2]]);
  }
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
