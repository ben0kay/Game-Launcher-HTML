'use strict';
importScripts('fantasy-map-geography.js?v=1','fantasy-map-core.js?v=3');
self.onmessage=e=>{try{const map=NexusFantasyMap.generate(e.data.settings);self.postMessage({id:e.data.id,map},[map.landMask,map.relief,map.regionIds,map.elevation,map.temperature,map.humidity,map.oceanMask,map.lakeMask,map.riverMask,map.biome,map.flow,map.filledElevation,map.accumulation].map(a=>a.buffer))}catch(error){self.postMessage({id:e.data.id,error:String(error.message||error)})}};
