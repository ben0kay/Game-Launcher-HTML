'use strict';
importScripts('../core/config.js?v=8','../world/route.js?v=2','../world/terrain.js?v=3','mesh.js?v=3','railway.js?v=4','scenery.js?v=2','chunks.js?v=4');
onmessage=e=>{const {x,z,lod,token}=e.data;try{const mesh=Rail.chunks.build(x,z,lod);postMessage({token,mesh},[mesh.vertices.buffer]);}catch(error){postMessage({token,error:String(error)});}};
