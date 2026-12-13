'use strict';
(function(R){
 const C=R.config,T=R.terrain;
 function build(x,z,lod){
  const b=T.bounds(x,z),m=R.mesh.builder();
  if(b.x1<=b.x0||b.z1<=b.z0)return {x,z,lod,vertices:m.finish()};
  for(let px=b.x0;px<b.x1;px+=C.terrainStep)for(let pz=b.z0;pz<b.z1;pz+=C.terrainStep){
   const qx=Math.min(px+C.terrainStep,b.x1),qz=Math.min(pz+C.terrainStep,b.z1);
   const p=(a,b)=>[a,T.height(a,b),b],n=T.hash(Math.floor(px),Math.floor(pz));
   const col=[.23+n*.075,.40+n*.10,.16+n*.045];
   m.quad(p(px,pz),p(px,qz),p(qx,qz),p(qx,pz),col,1);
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
 function desired(p){
  const cx=T.cell(p.x),cz=T.cell(p.z),out=[];
  for(let x=cx-C.radius;x<=cx+C.radius;x++)for(let z=cz-C.radius;z<=cz+C.radius;z++){
   const b=T.bounds(x,z);if(b.x1<=b.x0||b.z1<=b.z0)continue;
   const d=Math.hypot(x*C.chunk-p.x,z*C.chunk-p.z);
   if(d>C.far+C.chunk)continue;
   out.push({x,z,key:x+':'+z,d,lod:d<C.treeNear?0:d<C.treeMid?1:2});
  }
  return out.sort((a,b)=>a.d-b.d);
 }
 R.chunks={build,desired};
})(globalThis.Rail);
