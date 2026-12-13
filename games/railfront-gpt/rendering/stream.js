'use strict';
(function(R){
 function create(upload,release,wake){
  const resident=new Map();let worker=null,pending=null,ready=null,queue=[],targets=new Map(),origin='',serial=0,bytes=0,dead=false;
  function fallback(){worker?.terminate();worker=null;pending=null;ready=null;wake();}
  try{worker=new Worker('rendering/chunk-worker.js?v=1');worker.onmessage=e=>{if(dead||e.data.token!==pending?.token)return;if(e.data.error){fallback();return;}ready=e.data.mesh;wake();};worker.onerror=e=>{e.preventDefault();fallback();};}catch{}
  function evict(key){const old=resident.get(key);if(old){release(old);bytes-=old.bytes;resident.delete(key);}}
  function plan(p){
   const key=R.terrain.cell(p.x)+':'+R.terrain.cell(p.z);
   if(key===origin)return;origin=key;targets=new Map(R.chunks.desired(p).map(d=>[d.key,d]));
   for(const k of resident.keys())if(!targets.has(k))evict(k);
   queue=[...targets.values()].filter(d=>resident.get(d.key)?.lod!==d.lod);
  }
  function tick(p){
   plan(p);
   if(ready){const mesh=ready,key=mesh.x+':'+mesh.z;ready=null;pending=null;
    if(targets.get(key)?.lod===mesh.lod){const old=resident.get(key);if(bytes+mesh.vertices.byteLength>R.config.maxBytes)throw Error('Chunk GPU memory budget reached');const record=upload(mesh);if(old)evict(key);resident.set(key,record);bytes+=record.bytes;}
   }
   queue=queue.filter(d=>targets.get(d.key)?.lod===d.lod&&resident.get(d.key)?.lod!==d.lod);
   if(!pending&&queue.length){const d=queue[0];pending={...d,token:++serial};
    if(worker)worker.postMessage(pending);else{ready=R.chunks.build(d.x,d.z,d.lod);wake();}
   }
  }
  return {resident,tick,get bytes(){return bytes;},get target(){return targets.size;},get busy(){return !!pending||!!ready||queue.length>0;},dispose(){dead=true;worker?.terminate();for(const k of resident.keys())evict(k);targets.clear();queue=[];pending=ready=null;}};
 }
 R.stream={create};
})(globalThis.Rail);
