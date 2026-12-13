'use strict';
importScripts('../core/config.js?v=0.2.0','../world/terrain.js?v=0.2.0','../world/grid.js?v=0.2.0','../world/locations.js?v=0.2.0','../world/placements.js?v=0.2.0','geometry.js?v=0.2.0','lod.js?v=0.2.0','scenery-mesh.js?v=0.2.0','chunks.js?v=0.2.0');
self.onmessage=e=>{const {x,z,lod,token}=e.data;try{const mesh=Frost.chunks.build(x,z,lod);self.postMessage({token,mesh},[mesh.vertices.buffer]);}catch(error){self.postMessage({token,error:String(error.message||error)});}};
