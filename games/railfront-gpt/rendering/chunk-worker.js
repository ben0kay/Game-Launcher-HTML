'use strict';
importScripts('../core/config.js','../world/route.js','../world/terrain.js','mesh.js','railway.js','chunks.js');
onmessage=e=>{const {x,z,lod,token}=e.data;try{const mesh=Rail.chunks.build(x,z,lod);postMessage({token,mesh},[mesh.vertices.buffer]);}catch(error){postMessage({token,error:String(error)});}};
