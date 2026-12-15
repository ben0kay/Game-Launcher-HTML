'use strict';
// Cosmetic profiles are keyed by asset family/recipe, never by site ID.
const ParkTransportConstructionRenderer=(()=>{
 const profiles=Object.freeze({
  parking:Object.freeze([[0,.04,.24,.45],[1,.34,.58,.16],[2,.70,.94,2.8]].map(Object.freeze)),
  coach:Object.freeze([[0,.04,.25,.40],[1,.32,.52,.16],[2,.60,.94,3.0]].map(Object.freeze)),
  'main-bay-stop':Object.freeze([[1,.10,.42,.16],[2,.55,.93,2.5]].map(Object.freeze)),
  pedestrian_bridge:Object.freeze([[0,.20,.43,3.0],[1,.46,.76,3.5],[2,.78,.98,1.2]].map(Object.freeze)),
  security_checkpoint:Object.freeze([[0,.10,.53,3.4],[1,.56,.84,2.5],[2,.86,.98,.12]].map(Object.freeze)),
  port:Object.freeze([[0,.04,.32,.70],[1,.34,.57,1.0],[2,.61,.98,5.0]].map(Object.freeze))
 });
 const empty=Object.freeze([]),profile=site=>profiles[site.recipe]??profiles[site.type]??empty;
 const smooth=t=>t*t*(3-2*t);
 const fraction=(p,start,end)=>Math.max(0,Math.min(1,(p-start)/(end-start)));
 const verticalPose=y=>({x:0,y,z:0,side:[1,0,0],up:[0,1,0],forward:[0,0,1]});
 function envelope(site){
  const f=site.footprint,a=site.approach??f;
  const minX=Math.min(f.minX,a.minX),maxX=Math.max(f.maxX,a.maxX),minZ=Math.min(f.minZ,a.minZ),maxZ=Math.max(f.maxZ,a.maxZ);
  return {x:(minX+maxX)/2,y:6,z:(minZ+maxZ)/2,r:Math.hypot((maxX-minX)/2,(maxZ-minZ)/2,12)};
 }
 function create(I,art,{upload,releaseMesh}){
  const entries=new Map();
  let parkOwner=null,active=empty,visibleMotion=false;
  function dispose(entry){for(const m of entry.meshes.values())releaseMesh(m)}
  function clear(){for(const entry of entries.values())dispose(entry);entries.clear();parkOwner=null;active=empty;visibleMotion=false}
  function sync(park){
   if(park!==parkOwner){clear();parkOwner=park}
   const next=I.constructingAssets(park);
   if(next===active)return;
   const keep=new Set(next);
   for(const [site,entry] of entries)if(!keep.has(site)){dispose(entry);entries.delete(site)}
   for(const site of next)if(!entries.has(site))entries.set(site,{bounds:envelope(site),meshParts:profile(site),meshes:new Map()});
   active=next;
  }
  function draw(park,mesh,visibility,motion){
   sync(park);visibleMotion=false;
   for(const [site,entry] of entries){
    const b=entry.bounds;
    if(visibility&&!visibility(b.x,b.y,b.z,b.r))continue;
    const state=I.status(park,site.id);
    if(state?.state!=='under-construction')continue;
    if(motion&&state.progress<1)visibleMotion=true;
    for(const [part,start,end,height] of entry.meshParts){
     if(state.progress<start)continue;
     const t=fraction(state.progress,start,end);
     if(!motion&&t<1)continue;
     let m=entry.meshes.get(part);
     if(!m){m=upload(()=>art.drawSite(site,part));entry.meshes.set(part,m)}
     const y=motion?height*(1-smooth(t)):0;
     if(y>0)mesh(m,0,-1,0,[0,0],0,verticalPose(y));else mesh(m);
    }
   }
  }
  return {draw,clear,animating:()=>visibleMotion};
 }
 return {create,profiles,profile,fraction,envelope};
})();
if(typeof module!=='undefined')module.exports=ParkTransportConstructionRenderer;
