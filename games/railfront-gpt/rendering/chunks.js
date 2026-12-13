'use strict';
(function(R){
 const C=R.config,T=R.terrain;
 function build(x,z,lod){
  const b=T.bounds(x,z),m=R.mesh.builder();
  if(b.x1<=b.x0||b.z1<=b.z0)return {x,z,lod,vertices:m.finish()};
  const {zs,rows}=T.grid(b);
  const points=rows.map((xs,j)=>xs.map(px=>[px,T.height(px,zs[j]),zs[j]]));
  const normals=rows.map((xs,j)=>xs.map(px=>R.mesh.unit(T.height(px-.75,zs[j])-T.height(px+.75,zs[j]),1.5,T.height(px,zs[j]-.75)-T.height(px,zs[j]+.75))));
  const colors=points.map(row=>row.map(p=>[T.verge(p[0],p[2]),0,0]));
  function tri(a,b,c,na,nb,nc,ca,cb,cc){
   if(Math.abs((b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]))<1e-7)return;
   m.tri(a,b,c,ca,3,[na,nb,nc],[ca,cb,cc]);
  }
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<rows[j].length-1;i++){
   const a=points[j][i],b=points[j+1][i],c=points[j+1][i+1],d=points[j][i+1],na=normals[j][i],nb=normals[j+1][i],nc=normals[j+1][i+1],nd=normals[j][i+1],ca=colors[j][i],cb=colors[j+1][i],cc=colors[j+1][i+1],cd=colors[j][i+1];
   tri(a,b,c,na,nb,nc,ca,cb,cc);tri(a,c,d,na,nc,nd,ca,cc,cd);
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
