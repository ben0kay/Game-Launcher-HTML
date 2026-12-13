'use strict';
const MetroRoadGeometry=(function geometryFactory(config,profiles,Path){
 const {map,type}=config,s=map.cellMetres;
 function offsetPoints(e,offset){
  const pts=e.samples||[e.a,e.b],out=[];
  for(let i=0;i<pts.length;i++){
   const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||1;
   out.push({x:pts[i].x*s-dz/d*offset,z:pts[i].z*s+dx/d*offset});
  }
  return out;
 }
 function append(path,pts,trim=0,endTrim=trim){
  let total=0;const distances=[0];for(let i=1;i<pts.length;i++){total+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z);distances.push(total);}
  const gap=Math.min(trim,total*.48),endGap=Math.min(endTrim,total*.48);let started=false;
  for(let i=1;i<pts.length;i++){
   const lo=Math.max(gap,distances[i-1]),hi=Math.min(total-endGap,distances[i]),d=distances[i]-distances[i-1];if(hi<=lo||!d)continue;
   const a=pts[i-1],b=pts[i],u=(lo-distances[i-1])/d,v=(hi-distances[i-1])/d;
   if(!started){path.moveTo(a.x+(b.x-a.x)*u,a.z+(b.z-a.z)*u);started=true;}
   path.lineTo(a.x+(b.x-a.x)*v,a.z+(b.z-a.z)*v);
  }
 }
 function group(t){return {type:t,surface:new Path(),divider:new Path(),laneLines:new Path(),median:new Path(),edgeLines:new Path()};}
 function add(g,e,ja=0,jb=0){
  const t=g.type,layout=profiles.markingOffsets(t),trim=Math.min(5,config.width(t)*.35),start=Math.max(trim,ja),end=Math.max(trim,jb);
  append(g.surface,offsetPoints(e,0));
  if(t.medianWidth)append(g.median,offsetPoints(e,layout.divider),ja,jb);
  if(!t.marking)return;
  if(t.medianWidth)for(const offset of layout.median)append(g.divider,offsetPoints(e,offset),start,end);
  else if(t.lanesForward&&t.lanesBackward)append(g.divider,offsetPoints(e,layout.divider),start,end);
  for(const offset of layout.lanes)append(g.laneLines,offsetPoints(e,offset),start,end);
  if(t.controlledAccess){const outer=config.width(t)/2-t.shoulderWidth;for(const offset of [-outer,outer])append(g.edgeLines,offsetPoints(e,offset),ja,jb);}
 }
 class GeometryCache{
  constructor(){this.cache=new WeakMap();this.shapes=new WeakMap();this.builds=0;}
  getShape(e,ja=0,jb=0){const old=this.shapes.get(e);if(old&&old.ja===ja&&old.jb===jb)return old.g;const g=group(type(e.typeId));add(g,e,ja,jb);this.shapes.set(e,{ja,jb,g});this.builds++;return g;}
  get(chunk){
   const old=this.cache.get(chunk);if(old?.revision===chunk.revision)return old.groups;
   const groups=new Map();for(const e of chunk.edges.values()){let g=groups.get(e.typeId);if(!g){g=group(type(e.typeId));groups.set(e.typeId,g);}add(g,e);}
   const values=[...groups.values()];this.cache.set(chunk,{revision:chunk.revision,groups:values});this.builds++;return values;
  }
 }
 return {GeometryCache,offsetPoints};
})(MetroConfig,MetroRoadProfiles,Path2D);
