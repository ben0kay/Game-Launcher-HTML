'use strict';

const ParkTrackClearance=(()=>{
 const EPSILON=1e-8;
 const overlaps=(a,b)=>a.minY<=b.maxY+EPSILON&&b.minY<=a.maxY+EPSILON;

 function box(x,z,width,depth,minY,maxY){
  return {minX:x,minZ:z,maxX:x+width,maxZ:z+depth,minY,maxY};
 }

 function fixed(model,build,{paved=false,headroom,protectedAccess=false}={}){
  const item=model.items[build?.id];
  if(item?.capabilities?.placement==='landPurchase')return null;
  if(!item||!Number.isFinite(item.height)||item.height<=0)throw new Error('Missing physical dimensions: '+build?.id);
  const footprint=model.footprint(build.id,build.x,build.z,build.rot),tile=model.TILE;
  const appearance=model.sceneryAppearance(build);
  const x=footprint.x*tile,z=footprint.z*tile,w=footprint.w*tile,d=footprint.h*tile;
  const heading=(appearance?.yaw??0)*Math.PI/180,c=Math.abs(Math.cos(heading)),s=Math.abs(Math.sin(heading));
  const padding=(item.clearancePadding??0)*2;
  const width=(w+padding)*c+(d+padding)*s,depth=(d+padding)*c+(w+padding)*s;
  const height=item.height*(appearance?.height??1)+(paved ? .14 : 0);
  const volumes=[box(x+(w-width)/2,z+(d-depth)/2,width,depth,0,height)];
  const placement=item.capabilities?.placement;
  if((placement==='publicPath'||placement==='queuePath')&&Number.isFinite(headroom)&&headroom>0)
   volumes.push(box(x,z,w,d,0,(placement==='queuePath' ? .125 : item.height)+headroom));
  if(protectedAccess)for(const port of model.ports(build.id,build.x,build.z,build.rot))
   volumes.push(box(port.x*tile,port.z*tile,tile,tile,0,Infinity));
  return volumes;
 }

 // Return the parameter interval within a rectangular slab, using inclusive edges.
 function clip(a,b,minX,maxX,minZ,maxZ){
  let lo=0,hi=1;
  for(const [axis,min,max] of [['x',minX,maxX],['z',minZ,maxZ]]){
   const d=b[axis]-a[axis];
   if(d===0){if(a[axis]<min||a[axis]>max)return null;continue;}
   const enter=(min-a[axis])/d,leave=(max-a[axis])/d;
   lo=Math.max(lo,Math.min(enter,leave));
   hi=Math.min(hi,Math.max(enter,leave));
   if(lo>hi)return null;
  }
  return [lo,hi];
 }

 function capsuleTouches(a,b,x,z,size,radius){
  const right=x+size,bottom=z+size;
  if(clip(a,b,x,right,z,bottom))return true;
  const limit=radius*radius;
  for(const p of [a,b]){
   const dx=Math.max(x-p.x,0,p.x-right),dz=Math.max(z-p.z,0,p.z-bottom);
   if(dx*dx+dz*dz<=limit)return true;
  }
  const dx=b.x-a.x,dz=b.z-a.z,length=dx*dx+dz*dz;
  if(length===0)return false;
  for(const px of [x,right])for(const pz of [z,bottom]){
   const t=Math.max(0,Math.min(1,((px-a.x)*dx+(pz-a.z)*dz)/length));
   if((px-a.x-dx*t)**2+(pz-a.z-dz*t)**2<=limit)return true;
  }
  return false;
 }

 function raster(section,tile=2){
  const {id,samples,supports=[]}=section;
  const {radius,below,above,axial=0,deviation=section.deviation??0}=section.precision??section;
  if(typeof id!=='string'||!id||!Array.isArray(samples)||samples.length<2||
   !samples.every(p=>p&&[p.x,p.y,p.z].every(Number.isFinite))||
   ![radius,below,above,axial,deviation].every(v=>Number.isFinite(v)&&v>=0)||!Number.isFinite(tile)||tile<=0)
   throw new Error('Invalid track clearance section');
  const cells=new Map(),margin=radius+deviation+EPSILON;
  function add(x,z,minY,maxY,t0,t1,support=false){
   const key=x+':'+z;
   if(!cells.has(key))cells.set(key,[]);
   const intervals=cells.get(key);
   for(let i=intervals.length-1;i>=0;i--){
    const old=intervals[i];
    if(old.support!==support||old.maxY<minY||old.minY>maxY)continue;
    minY=Math.min(minY,old.minY);maxY=Math.max(maxY,old.maxY);
    t0=Math.min(t0,old.t0);t1=Math.max(t1,old.t1);
    intervals.splice(i,1);
   }
   intervals.push({section:id,x,z,minY,maxY,t0,t1,support});
  }
  function tiles(minX,maxX,minZ,maxZ,visit){
   for(let z=Math.floor((minZ-EPSILON)/tile);z<=Math.floor((maxZ+EPSILON)/tile);z++)
    for(let x=Math.floor((minX-EPSILON)/tile);x<=Math.floor((maxX+EPSILON)/tile);x++)visit(x,z);
  }
  for(let i=1;i<samples.length;i++){
   const a=samples[i-1],b=samples[i],dy=b.y-a.y;
   // Longitudinal extension is only declared for straight level spans.
   // A capsule around the extended line conservatively contains the car box.
   const length=Math.hypot(b.x-a.x,b.z-a.z),dx=axial&&length?axial*(b.x-a.x)/length:0,dz=axial&&length?axial*(b.z-a.z)/length:0;
   const left=axial?{x:a.x-dx,z:a.z-dz}:a,right=axial?{x:b.x+dx,z:b.z+dz}:b;
   tiles(Math.min(left.x,right.x)-margin,Math.max(left.x,right.x)+margin,Math.min(left.z,right.z)-margin,Math.max(left.z,right.z)+margin,(x,z)=>{
    const X=x*tile,Z=z*tile;
    if(!capsuleTouches(left,right,X,Z,tile,margin))return;
    const broad=margin+axial;
    const [lo,hi]=clip(a,b,X-broad,X+tile+broad,Z-broad,Z+tile+broad);
    const y0=a.y+lo*dy,y1=a.y+hi*dy;
    add(x,z,Math.min(y0,y1)-below-deviation,Math.max(y0,y1)+above+deviation,(i-1+lo)/(samples.length-1),(i-1+hi)/(samples.length-1));
   });
  }
  for(const support of supports){
   const {minX,maxX,minZ,maxZ,minY,maxY}=support;
   if(![minX,maxX,minZ,maxZ,minY,maxY].every(Number.isFinite)||minX>maxX||minZ>maxZ||minY>maxY)
    throw new Error('Invalid track support volume');
   tiles(minX,maxX,minZ,maxZ,(x,z)=>add(x,z,minY,maxY,1,1,true));
  }
  return Object.freeze([...cells.values()].flat().map(Object.freeze));
 }

 // Callers replace immutable section objects only when their authored inputs change.
 function create(tile=2,sharedCoverage){
  const cache=new WeakMap(),cells=new Map(),placed=new Map();
  const coverage=sharedCoverage??(section=>{
   if(!cache.has(section))cache.set(section,raster(section,tile));
   return cache.get(section);
  });
  const key=cell=>cell.x+':'+cell.z;
  function remove(owner,id){
   const sections=placed.get(owner),records=sections?.get(id)?.records;
   if(!records)return false;
   for(const record of records){
    const k=key(record),bucket=cells.get(k);
    bucket.delete(record);
    if(!bucket.size)cells.delete(k);
   }
   sections.delete(id);
   if(!sections.size)placed.delete(owner);
   return true;
  }
  function set(owner,section,{vertical=false}={}){
   if(placed.get(owner)?.get(section.id)?.source===section&&placed.get(owner).get(section.id).vertical===vertical)return;
   const records=coverage(section).map(cell=>Object.freeze({...cell,owner,vertical}));
   remove(owner,section.id);
   if(!placed.has(owner))placed.set(owner,new Map());
   placed.get(owner).set(section.id,{source:section,records,vertical});
   for(const cell of records){
    const k=key(cell);
    if(!cells.has(k))cells.set(k,new Set());
    cells.get(k).add(cell);
   }
  }
  function conflict(owner,section,{blocked,compatibleJoin,vertical=false}={}){
   for(const cell of coverage(section)){
    if(blocked?.(cell))return cell;
    const occupants=cells.get(key(cell));
    if(!occupants)continue;
    for(const other of occupants){
     if(other.owner===owner&&other.section===section.id)continue;
     if(!cell.support&&!other.support&&compatibleJoin?.(cell,other))continue;
     if(vertical&&other.vertical&&overlaps(cell,other)===false)continue;
     return other;
    }
   }
   return null;
  }
  function place(owner,section,options){
   const blocker=conflict(owner,section,options);
   if(blocker)return {ok:false,blocker};
   set(owner,section,options);
   return {ok:true};
  }
  return {coverage,set,place,remove,conflict,get size(){return cells.size},occupied:(x,z)=>cells.has(x+':'+z),
   at:(x,z)=>[...(cells.get(x+':'+z)??[])],
   any:(x,z,predicate)=>{for(const record of cells.get(x+':'+z)??[])if(predicate(record))return true;return false}};
 }

 return {box,fixed,raster,create,overlaps};
})();
if(typeof module!=='undefined')module.exports=ParkTrackClearance;
