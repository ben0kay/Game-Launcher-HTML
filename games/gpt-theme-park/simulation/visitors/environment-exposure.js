'use strict';
// VIS-PERF-01A: one per-visitor snapshot of local environmental rates.
// Original and Optimized refresh on physical tile entry. Simplified requests
// current source rates only when its routine update runs.
const ParkEnvironmentExposure=(()=>{
 function create(model,scenery,cleanliness){
  const tileSize=model.TILE;
  function update(guest,refresh=false){
   if(!guest.inside){if(guest.environmentExposure)guest.environmentExposure=null;return null;}
   const x=Math.floor(guest.x/tileSize),z=Math.floor(guest.z/tileSize);
   let cached=guest.environmentExposure;
   if(!refresh&&cached&&cached.x===x&&cached.z===z)return cached;
   if(!cached)cached=guest.environmentExposure={x:NaN,z:NaN,scenery:0,drain:0};
   const key=Number.isFinite(x)&&Number.isFinite(z)&&model.inside(x,z)?model.tileKey({x,z}):-1;
   cached.x=x;cached.z=z;cached.routineProfile=cached.brainProfile=undefined;
   cached.minX=x*tileSize;cached.maxX=(x+1)*tileSize;
   cached.minZ=z*tileSize;cached.maxZ=(z+1)*tileSize;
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
  function brainRates(guest,profile,weather,rainRate,toMinutes){
   const previous=guest.environmentExposure;
   // Walking and activity-owned poses share the same physical tile bounds.
   const cached=guest.inside&&previous&&guest.x>=previous.minX&&guest.x<previous.maxX&&
    guest.z>=previous.minZ&&guest.z<previous.maxZ?previous:update(guest);
   if(!cached)return null;
   // Common case: the same dry, clean tile and activity profile. The tile
   // refresh clears brainProfile, so changes still invalidate this shortcut.
   if(!weather&&!cached.drain&&cached.brainProfile===profile&&cached.brainWeather===weather)return cached;
   const stage=cached.drain||weather?guest.stage:null;
   const covered=weather&&!!guest.rainwearEquipped,paired=weather&&!!guest.shopPair,walkthrough=weather&&!!guest.shopWalkthrough;
   if(cached.brainProfile!==profile||cached.brainStage!==stage||cached.brainWeather!==weather||
      cached.brainCovered!==covered||cached.brainPaired!==paired||cached.brainWalkthrough!==walkthrough){
    cached.brainProfile=profile;cached.brainStage=stage;cached.brainWeather=weather;
    cached.brainCovered=covered;cached.brainPaired=paired;cached.brainWalkthrough=walkthrough;
    cached.brainScenery=sceneryRate(guest,profile,cached);
    cached.brainDrain=cleanlinessRate(guest,profile,cached);
    cached.brainRain=weather?rainRate('rain',guest,profile):0;
    cached.brainLoss=toMinutes(cached.brainDrain+cached.brainRain);
   }
   return cached;
  }
  return {update,sceneryRate,cleanlinessRate,routineRates,brainRates};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkEnvironmentExposure;
