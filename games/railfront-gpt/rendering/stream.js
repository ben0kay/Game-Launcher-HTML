'use strict';
(function(R){
 function create(upload,release,wake,options={}){
  const resident=new Map();
  let worker=null,pending=null,ready=null,queue=[],targets=new Map(),origin='',lastX=Infinity,lastZ=Infinity,serial=0,bytes=0,dead=false;
  function fallback(){worker?.terminate();worker=null;if(pending&&!ready){queue.unshift(pending);pending=null;}wake();}
  if(!options.sync&&typeof Worker==='function')try{
   worker=new Worker('rendering/chunk-worker.js?v=6');
   worker.onmessage=e=>{if(dead||e.data.token!==pending?.token)return;if(e.data.error){fallback();return;}ready=e.data.mesh;wake();};
   worker.onerror=e=>{e.preventDefault();if(!dead)fallback();};
  }catch{}
  function evict(key){const old=resident.get(key);if(old){release(old);bytes-=old.bytes;resident.delete(key);}}
  function plan(p){
   const key=R.terrain.cell(p.x)+':'+R.terrain.cell(p.z);
   if(key===origin&&Math.hypot(p.x-lastX,p.z-lastZ)<24)return;
   origin=key;lastX=p.x;lastZ=p.z;
   targets=new Map(R.chunks.desired(p,resident).map(d=>[d.key,d]));
   for(const k of resident.keys())if(!targets.has(k))evict(k);
   queue=[...targets.values()].filter(d=>resident.get(d.key)?.lod!==d.lod&&!(pending?.key===d.key&&pending.lod===d.lod));
  }
  function tick(p){
   if(dead)return;plan(p);
   if(ready){
    const mesh=ready,key=mesh.x+':'+mesh.z;ready=null;pending=null;
    if(targets.get(key)?.lod===mesh.lod){
     const old=resident.get(key);
     if(bytes-(old?.bytes||0)+mesh.vertices.byteLength>R.config.maxBytes)throw Error('Chunk GPU memory budget reached');
     if(old&&bytes+mesh.vertices.byteLength>R.config.maxBytes)evict(key);
     const record=upload(mesh);if(old)evict(key);resident.set(key,record);bytes+=record.bytes;
    }
   }
   if(!pending){
    let d;while(queue.length){const next=queue.shift();if(targets.get(next.key)?.lod===next.lod&&resident.get(next.key)?.lod!==next.lod){d=next;break;}}
    if(d){pending={...d,token:++serial};if(worker)worker.postMessage(pending);else{ready=R.chunks.build(d.x,d.z,d.lod);wake();}}
   }
  }
  return {resident,tick,get bytes(){return bytes;},get target(){return targets.size;},get busy(){return !!pending||!!ready||queue.length>0;},get needsFrame(){return !!ready||(!pending&&queue.length>0);},dispose(){if(dead)return;dead=true;worker?.terminate();for(const k of resident.keys())evict(k);targets.clear();queue=[];pending=ready=null;}};
 }
 R.stream={create};
})(globalThis.Rail);
