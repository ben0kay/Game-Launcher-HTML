'use strict';
// Real-time cosmetic placement only; never changes asset occupancy, cost or save state.
const ParkSceneryGrowth=(()=>{
 const DURATION=1400,MAX_ACTIVE=24,MAX_FRAME_STEP=100;
 function eligible(item){return item?.cat==='scenery'&&item.placementEffect==='grow'}
 function scaleAt(progress){
  const t=Math.max(0,Math.min(1,progress));
  if(t===1)return 1;
  // Visible seedling, sustained growth and gentle spring settle at the end.
  const rise=Math.min(1,t/.84),smooth=rise*rise*(3-2*rise);
  const settle=t>.84?.035*Math.sin(Math.PI*(t-.84)/.16):0;
  return .07+.93*smooth+settle;
 }
 function poseAt(x,z,scale){return {x:x*(1-scale),y:0,z:z*(1-scale),side:[scale,0,0],up:[0,scale,0],forward:[0,0,scale]}}
 function create(){
  let active=[],revision=0;
  function clear(){if(active.length){active=[];revision++}}
  function add(build,item,now,enabled=true,delay=0){
   if(!enabled||!build||!eligible(item)||!Number.isFinite(now))return false;
   active=active.filter(e=>e.build!==build);
   active.push({build,last:null,elapsed:-Math.max(0,Number.isFinite(delay)?delay:0)});
   if(active.length>MAX_ACTIVE)active.shift();
   revision++;return true;
  }
  function frame(now,enabled=true){
   if(!enabled){clear();return null}
   // Begin on the first presentation frame, not the click timestamp. A slow
   // rebuild or background-tab gap must not consume the whole animation.
   for(const e of active){if(e.last!==null)e.elapsed+=Math.min(MAX_FRAME_STEP,Math.max(0,now-e.last));e.last=now}
   const next=active.filter(e=>e.elapsed<DURATION);
   if(next.length!==active.length){active=next;revision++}
   if(!active.length)return null;
   return {id:revision,entries:active.map(e=>({build:e.build,scale:e.elapsed<0?0:scaleAt(e.elapsed/DURATION)}))};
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
    if(scale<=0)continue;
    const f=footprint(b.id,b.x,b.z,b.rot);
    if(f)mesh(cache.get(b),0,-1,0,[0,0],b===selection?.20:0,poseAt((f.x+f.w/2)*2,(f.z+f.h/2)*2,scale));
   }
  }
  return {sync,draw,clear};
 }
 return {DURATION,MAX_ACTIVE,eligible,scaleAt,poseAt,create,meshes};
})();
if(typeof module!=='undefined')module.exports=ParkSceneryGrowth;
