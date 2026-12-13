'use strict';
const MetroRoadShape=(function shapesFactory(config){
 const EPS=1e-7,span=config.map.chunkCells,n=config.map.cells;
 const equal=(a,b)=>!!a&&!!b&&Math.abs(a.x-b.x)<EPS&&Math.abs(a.z-b.z)<EPS;
 const valid=p=>!!p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&p.x>=0&&p.z>=0&&p.x<=n&&p.z<=n;
 const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const at=(e,t)=>e.control?lerp(lerp(e.a,e.control,t),lerp(e.control,e.b,t),t):lerp(e.a,e.b,t);
 function points(e){
  if(!e.control)return [e.a,e.b];
  // Quadratic chord error is bounded by |a-2c+b|/(4*N*N).
  const bend=Math.hypot(e.a.x-2*e.control.x+e.b.x,e.a.z-2*e.control.z+e.b.z);
  const count=Math.max(4,Math.min(128,Math.ceil(Math.sqrt(bend/(4*.015)))));
  return Array.from({length:count+1},(_,i)=>at(e,i/count));
 }
 function bounds(e){const p=e.control?[e.a,e.b,e.control]:[e.a,e.b];return {minX:Math.min(...p.map(x=>x.x)),minZ:Math.min(...p.map(x=>x.z)),maxX:Math.max(...p.map(x=>x.x)),maxZ:Math.max(...p.map(x=>x.z))};}
 function* chunkKeys(b){for(let z=Math.floor(b.minZ/span);z<=Math.floor(b.maxZ/span);z++)for(let x=Math.floor(b.minX/span);x<=Math.floor(b.maxX/span);x++)yield x+","+z;}
 function length(e){const p=points(e);let l=0;for(let i=1;i<p.length;i++)l+=dist(p[i-1],p[i]);return l;}
 function distanceTo(e,p){const pts=e.samples||points(e);let best=Infinity;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],dx=b.x-a.x,dz=b.z-a.z,d=dx*dx+dz*dz,t=d?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/d)):0;best=Math.min(best,dist(p,lerp(a,b,t)));}return best;}
 const cross=(ax,az,bx,bz)=>ax*bz-az*bx;
 function conflicts(e,f){
  const p=e.samples||points(e),q=f.samples||points(f);
  const shared=hit=>[e.a,e.b].some(a=>equal(a,hit))&&[f.a,f.b].some(a=>equal(a,hit));
  for(let i=1;i<p.length;i++)for(let j=1;j<q.length;j++){
   const a=p[i-1],b=p[i],c=q[j-1],d=q[j],rx=b.x-a.x,rz=b.z-a.z,sx=d.x-c.x,sz=d.z-c.z,dx=c.x-a.x,dz=c.z-a.z,den=cross(rx,rz,sx,sz);
   if(Math.abs(den)<EPS){
    if(Math.abs(cross(dx,dz,rx,rz))>EPS)continue;
    const rr=rx*rx+rz*rz;if(rr<EPS)continue;
    const t0=(dx*rx+dz*rz)/rr,t1=t0+(sx*rx+sz*rz)/rr,lo=Math.max(0,Math.min(t0,t1)),hi=Math.min(1,Math.max(t0,t1));
    if(hi<lo-EPS)continue;
    if(hi-lo>EPS||!shared(lerp(a,b,(lo+hi)/2)))return true;
   }else{
    const t=cross(dx,dz,sx,sz)/den,u=cross(dx,dz,rx,rz)/den;
    if(t>=-EPS&&t<=1+EPS&&u>=-EPS&&u<=1+EPS&&!shared(lerp(a,b,t)))return true;
   }
  }
  return false;
 }
 function prepare(edge){
  const e={...edge,a:{...edge.a},b:{...edge.b},control:edge.control?{...edge.control}:null};
  e.samples=points(e);e.bounds=bounds(e);e.lengthCells=length(e);return e;
 }
 function admissible(e){
  if(!valid(e.a)||!valid(e.b)||equal(e.a,e.b)||dist(e.a,e.b)<.25)return false;
  if(!e.control)return true;
  if(!valid(e.control)||dist(e.a,e.control)<.25||dist(e.b,e.control)<.25)return false;
  // Disallow a quadratic that doubles back on a collinear axis.
  const dx=e.b.x-e.a.x,dz=e.b.z-e.a.z;
  return Math.abs(cross(dx,dz,e.control.x-e.a.x,e.control.z-e.a.z))>EPS;
 }
 function halves(e){
  if(!e.control){const m=lerp(e.a,e.b,.5);return [{a:e.a,b:m},{a:m,b:e.b}];}
  const ac=lerp(e.a,e.control,.5),cb=lerp(e.control,e.b,.5),m=lerp(ac,cb,.5);
  return [{a:e.a,b:m,control:ac},{a:m,b:e.b,control:cb}];
 }
 return {equal,valid,at,points,bounds,chunkKeys,length,distanceTo,conflicts,prepare,admissible,halves};
})(MetroConfig);
