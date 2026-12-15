'use strict';
// VIS-PERF-01A: one per-visitor snapshot of local environmental rates.
// Source fields remain live for all other consumers. Deliberately refresh
// only on physical tile entry (not scenery or rubbish revisions).
const ParkEnvironmentExposure=(()=>{
 function create(model,scenery,cleanliness){
  const tileSize=model.TILE;
  function update(guest){
   if(!guest.inside){if(guest.environmentExposure)guest.environmentExposure=null;return null;}
   const x=Math.floor(guest.x/tileSize),z=Math.floor(guest.z/tileSize);
   let cached=guest.environmentExposure;
   if(cached&&cached.x===x&&cached.z===z)return cached;
   if(!cached)cached=guest.environmentExposure={x:NaN,z:NaN,scenery:0,drain:0};
   const key=Number.isFinite(x)&&Number.isFinite(z)&&model.inside(x,z)?model.tileKey({x,z}):-1;
   cached.x=x;cached.z=z;
   cached.scenery=scenery.atTile(key);
   cached.drain=cleanliness?.visitorDrainAtTile(guest,key)??0;
   return cached;
  }
  function sceneryRate(guest,profile,cached){
   return cached&&profile==='walking'&&guest.sceneryAppreciation>0?cached.scenery:0;
  }
  function cleanlinessRate(guest,profile,cached){
   return cached?.drain&&cleanliness?.visitorExposed(guest,profile)?cached.drain:0;
  }
  return {update,sceneryRate,cleanlinessRate};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkEnvironmentExposure;
