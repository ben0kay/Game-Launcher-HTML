'use strict';
importScripts('../core/config.js?v=3','../world/route.js?v=1','../world/terrain.js?v=2','mesh.js?v=3','railway.js?v=3','scenery.js?v=1','chunks.js?v=3');
onmessage=e=>{const {x,z,lod,token}=e.data;try{const mesh=Rail.chunks.build(x,z,lod);postMessage({token,mesh},[mesh.vertices.buffer]);}catch(error){postMessage({token,error:String(error)});}};
