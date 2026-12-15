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
   cached.x=x;cached.z=z;cached.routineProfile=undefined;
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
  // Reuse the existing physical tile record, not a new scheduler or cache.
  // The clean/dry common case needs no eligibility or weather-provider call.
  function routineRates(guest,profile,cached,rainActive,rainRate){
   if(!cached)return null;
   cached.routineScenery=profile==='walking'&&guest.sceneryAppreciation>0?cached.scenery:0;
   if(!cached.drain&&!rainActive){cached.routineDrain=cached.routineRain=0;cached.routineProfile=undefined;return cached;}
   const stage=guest.stage,role=guest.role,ignores=guest.spawnTraits?.['ignore-rubbish']===true;
   if(cached.routineProfile!==profile||cached.routineStage!==stage||cached.routineRole!==role||cached.routineIgnores!==ignores){
    cached.routineProfile=profile;cached.routineStage=stage;cached.routineRole=role;cached.routineIgnores=ignores;
    cached.routineDrain=cleanlinessRate(guest,profile,cached);
    cached.routineRainActive=undefined;
   }
   if(rainActive){
    const covered=!!guest.rainwearEquipped,paired=!!guest.shopPair,walkthrough=!!guest.shopWalkthrough,age=guest.age;
    if(cached.routineRainActive!==true||cached.routineCovered!==covered||cached.routinePaired!==paired||cached.routineWalkthrough!==walkthrough||cached.routineAge!==age){
     cached.routineRain=rainRate('rain',guest,profile);
     cached.routineCovered=covered;cached.routinePaired=paired;cached.routineWalkthrough=walkthrough;cached.routineAge=age;
    }
   }else cached.routineRain=0;
   cached.routineRainActive=rainActive;
   return cached;
  }
  return {update,sceneryRate,cleanlinessRate,routineRates};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkEnvironmentExposure;
