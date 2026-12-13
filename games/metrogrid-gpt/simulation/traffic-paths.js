'use strict';
const MetroTrafficPaths=(function pathFactory(config,shape){
 const s=config.map.cellMetres;
 const dist=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
 function polyline(points){
  const p=[],d=[];let len=0;for(const q of points){if(p.length){const k=dist(p.at(-1),q);if(k<1e-6)continue;len+=k;}p.push(q);d.push(len);}
  if(p.length<2)return null;return {points:p,d,length:len};
 }
 function sample(path,distance,out={}){
  const d=Math.max(0,Math.min(path.length,distance)),a=path.d;let lo=0,hi=a.length-1;while(hi-lo>1){const mid=(hi+lo)>>1;if(a[mid]<=d)lo=mid;else hi=mid;}
  const p=path.points[lo],q=path.points[hi],l=a[hi]-a[lo],t=(d-a[lo])/l;out.x=p.x+(q.x-p.x)*t;out.z=p.z+(q.z-p.z)*t;out.ux=(q.x-p.x)/l;out.uz=(q.z-p.z)/l;return out;
 }
 function trim(path,start,end){
  const pts=[sample(path,start)];for(let i=1;i<path.points.length-1;i++)if(path.d[i]>start&&path.d[i]<end)pts.push(path.points[i]);pts.push(sample(path,end));return polyline(pts);
 }
 function lanePath(network,lane){
  const e=lane.edge,samples=e.samples||shape.points(e),pts=[];
  for(let i=0;i<samples.length;i++){const a=samples[Math.max(0,i-1)],b=samples[Math.min(samples.length-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;pts.push({x:samples[i].x*s-dz/l*lane.offset,z:samples[i].z*s+dx/l*lane.offset});}
  if(lane.direction==="backward")pts.reverse();const path=polyline(pts);if(!path)return null;
  const boundary=id=>[...network.entrances.values()].some(p=>p.boundaryNodeId===id);
  const cut=(id)=>{if(boundary(id))return 0;const j=network.junctions.get(id),a=j?.approaches.find(a=>a.edgeId===e.id);return Math.min(path.length*.42,a?a.stopDistance+2.2:network.nodes.get(id)?.edges.size===1?3:2);};
  return trim(path,cut(lane.fromId),path.length-cut(lane.toId));
 }
 function connector(a,b){
  const p=sample(a,a.length),q=sample(b,0),gap=dist(p,q);
  const dot=p.ux*q.ux+p.uz*q.uz,reach=dot<-.8?Math.max(2,gap*.75):Math.max(1,gap*.45);
  const c1={x:p.x+p.ux*reach,z:p.z+p.uz*reach},c2={x:q.x-q.ux*reach,z:q.z-q.uz*reach},pts=[];
  for(let i=0;i<=12;i++){const t=i/12,u=1-t;pts.push({x:u*u*u*p.x+3*u*u*t*c1.x+3*u*t*t*c2.x+t*t*t*q.x,z:u*u*u*p.z+3*u*u*t*c1.z+3*u*t*t*c2.z+t*t*t*q.z});}
  return polyline(pts);
 }
 return {sample,lanePath,connector};
})(MetroConfig,MetroRoadShape);
