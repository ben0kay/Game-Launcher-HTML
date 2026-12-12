'use strict';
// Real-time cosmetic placement only; never changes asset occupancy, cost or save state.
const ParkSceneryGrowth=(()=>{
 const DURATION=950,MAX_ACTIVE=24;
 function eligible(item){return item?.cat==='scenery'&&item.tags?.includes('nature')&&item.placementEffect==='grow'}
 function scaleAt(progress){
  const t=Math.max(0,Math.min(1,progress));
  if(t===1)return 1;
  // Quick sprout, organic ease-out, and a tiny settle at full size.
  const base=.06+.94*(1-Math.pow(1-t,3));
  return base+.065*Math.sin(Math.PI*t)*Math.sin(Math.PI*t);
 }
 function poseAt(x,z,scale){return {x:x*(1-scale),y:0,z:z*(1-scale),side:[scale,0,0],up:[0,scale,0],forward:[0,0,scale]}}
 function create(){
  let active=[],revision=0;
  function clear(){if(active.length){active=[];revision++}}
  function add(build,item,now,enabled=true){
   if(!enabled||!build||!eligible(item)||!Number.isFinite(now))return false;
   active=active.filter(e=>e.build!==build);
   active.push({build,start:now});
   if(active.length>MAX_ACTIVE)active.shift();
   revision++;return true;
  }
  function frame(now,enabled=true){
   if(!enabled){clear();return null}
   const next=active.filter(e=>now-e.start<DURATION);
   if(next.length!==active.length){active=next;revision++}
   if(!active.length)return null;
   return {id:revision,entries:active.map(e=>({build:e.build,scale:scaleAt((now-e.start)/DURATION)}))};
  }
  return {add,frame,clear};
 }
 // Keep one temporary GPU mesh per active placement; never rebuild it per animation frame.
 function meshes({upload,release,footprint,build}){
  const cache=new Map();
  function clear(){for(const m of cache.values())release(m);cache.clear()}
  function sync(frame){
   const active=new Set(frame?.entries.map(e=>e.build)||[]);
   for(const [b,m] of cache)if(!active.has(b)){release(m);cache.delete(b)}
   for(const b of active)if(!cache.has(b))cache.set(b,upload(()=>build(b)));
  }
  function draw(frame,mesh,selection=null){
   for(const {build:b,scale} of frame?.entries||[]){
    const f=footprint(b.id,b.x,b.z,b.rot);
    if(f)mesh(cache.get(b),0,-1,0,[0,0],b===selection?.20:0,poseAt((f.x+f.w/2)*2,(f.z+f.h/2)*2,scale));
   }
  }
  return {sync,draw,clear};
 }
 return {DURATION,MAX_ACTIVE,eligible,scaleAt,poseAt,create,meshes};
})();
if(typeof module!=='undefined')module.exports=ParkSceneryGrowth;
