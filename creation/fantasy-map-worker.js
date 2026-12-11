'use strict';
importScripts('fantasy-map-core.js?v=1');
self.onmessage=e=>{try{const map=NexusFantasyMap.generate(e.data.settings);self.postMessage({id:e.data.id,map},[map.landMask.buffer,map.relief.buffer,map.regionIds.buffer])}catch(error){self.postMessage({id:e.data.id,error:String(error.message||error)})}};
