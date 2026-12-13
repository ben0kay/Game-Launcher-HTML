'use strict';
(function(F){
function create(upload,remove,options={}){
 const C=F.config,resident=new Map(),desired=new Map();
 let pending=null,worker=null,ready=null,serial=0,bytes=0,dead=false,origin='',lastX=Infinity,lastZ=Infinity,queue=[];
 const notify=options.notify||(()=>{});
 function fallback(){if(worker)worker.terminate();worker=null;if(pending&&!ready){pending=null;origin='';}notify();}
 if(!options.sync&&typeof Worker==='function')try{
  worker=new Worker('rendering/chunk-worker.js?v=0.3.0');
  worker.onmessage=e=>{if(dead||!pending||e.data.token!==pending.token)return;if(e.data.error){fallback();return;}ready=e.data.mesh;notify();};
  worker.onerror=e=>{e.preventDefault();fallback();};
 }catch{worker=null;}
 function evict(key){const old=resident.get(key);if(!old)return;remove(old);bytes-=old.bytes;resident.delete(key);}
 function rebuildQueue(){queue=[...desired.values()].filter(d=>resident.get(d.key)?.lod!==d.lod);queue.sort((a,b)=>Number(resident.has(a.key))-Number(resident.has(b.key))||a.d-b.d);}
 function plan(p){
  const cell=F.grid.at(p.x,p.z),id=F.grid.key(cell.x,cell.z);
  if(id===origin&&Math.hypot(p.x-lastX,p.z-lastZ)<4)return;
  origin=id;lastX=p.x;lastZ=p.z;desired.clear();
  for(const d of F.grid.windowAt(p)){d.lod=F.lod.select(d.d,resident.get(d.key)?.lod);desired.set(d.key,d);}
  for(const key of resident.keys())if(!desired.has(key))evict(key);
  rebuildQueue();
 }
 function tick(p){
  if(dead)return;plan(p);
  if(ready){
   const mesh=ready;ready=null;pending=null;const d=desired.get(mesh.key);
   if(d&&d.lod===mesh.lod){
    const old=resident.get(mesh.key),size=mesh.vertices.byteLength;
    if(bytes+size>C.maxResidentBytes)throw Error('Chunk GPU memory budget exceeded');
    const value=upload(mesh);if(old)evict(mesh.key);
    value.bytes=size;resident.set(mesh.key,value);bytes+=size;
   }
   rebuildQueue();
  }
  if(!pending&&queue.length){
   const d=queue[0];pending={...d,token:++serial};
   if(worker)worker.postMessage({x:d.x,z:d.z,lod:d.lod,token:serial});
   else{ready=F.chunks.build(d.x,d.z,d.lod);notify();}
  }
 }
 function dispose(){dead=true;if(worker)worker.terminate();for(const key of resident.keys())evict(key);desired.clear();queue=[];ready=null;pending=null;}
 return {tick,dispose,resident,get complete(){return !pending&&!ready&&!queue.length;},get loaded(){return resident.size;},get target(){return desired.size;},get bytes(){return bytes;}};
}
F.stream={create};
})(globalThis.Frost);
