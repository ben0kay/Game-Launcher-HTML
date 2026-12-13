'use strict';
// Static object batches, independent of camera, simulation and temporary effects.
// One whole object belongs to its anchor chunk, even when its footprint crosses a boundary.
const ParkStaticChunks=(()=>{
 const SIZE=8;
 function create({upload,release,size=SIZE}){
  const chunks=new Map();let profile=null;
  function clear(){for(const chunk of chunks.values())release(chunk.mesh);chunks.clear();profile=null}
  function sync(entries,nextProfile,build){
   const groups=new Map(),force=profile!==nextProfile;let rebuilt=0,removed=0;
   for(const entry of entries){
    const b=entry.b,key=Math.floor(b.x/size)+':'+Math.floor(b.z/size);
    let list=groups.get(key);if(!list){list=[];groups.set(key,list)}list.push(entry);
   }
   for(const [key,chunk] of chunks)if(!groups.has(key)){release(chunk.mesh);chunks.delete(key);removed++}
   for(const [key,list] of groups){
    const old=chunks.get(key);
    if(!force&&old&&old.entries.length===list.length&&list.every((v,i)=>v.b===old.entries[i].b&&v.signature===old.entries[i].signature))continue;
    const mesh=upload(()=>{for(const entry of list)build(entry)});
    if(old)release(old.mesh);
    chunks.set(key,{mesh,entries:list});rebuilt++;
   }
   profile=nextProfile;
   return {rebuilt,removed,cached:chunks.size-rebuilt,total:chunks.size};
  }
  function draw(mesh){for(const chunk of chunks.values())mesh(chunk.mesh)}
  return {sync,draw,clear,get size(){return chunks.size}};
 }
 return {SIZE,create};
})();
if(typeof module!=='undefined')module.exports=ParkStaticChunks;
