'use strict';
importScripts('../core/config.js?v=2','../world/route.js?v=1','../world/terrain.js?v=2','mesh.js?v=2','railway.js?v=2','chunks.js?v=2');
onmessage=e=>{const {x,z,lod,token}=e.data;try{const mesh=Rail.chunks.build(x,z,lod);postMessage({token,mesh},[mesh.vertices.buffer]);}catch(error){postMessage({token,error:String(error)});}};
