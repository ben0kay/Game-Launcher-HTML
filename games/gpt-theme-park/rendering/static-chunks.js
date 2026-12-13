'use strict';
// Static object batches, independent of camera, simulation and temporary effects.
// One whole object belongs to its anchor chunk, even when its footprint crosses a boundary.
const ParkStaticChunks=(()=>{
 const SIZE=8,PROFILE_LIMIT=1;
 function create({upload,release,size=SIZE}){
  const chunks=new Map(),pending=new Map();let profile=null,layout=null;
  function clear(){for(const chunk of chunks.values())release(chunk.mesh);chunks.clear();pending.clear();profile=layout=null}
  function replace(key,list,build){
   const old=chunks.get(key),mesh=upload(()=>{for(const entry of list)build(entry)});
   if(old)release(old.mesh);
   chunks.set(key,{mesh,entries:list,profile});pending.delete(key);
  }
  function result(rebuilt,removed,profileRebuilt){return {rebuilt,removed,profileRebuilt,cached:chunks.size-rebuilt,total:chunks.size,pending:pending.size}}
  function step(build,limit=PROFILE_LIMIT){
   let rebuilt=0;
   for(const [key,list] of pending){
    if(rebuilt>=limit)break;
    replace(key,list,build);rebuilt++;
   }
   return result(rebuilt,0,rebuilt);
  }
  // Logical changes remain immediate. Only unchanged-content profile replacements
  // are deferred; retain the old drawable until its new mesh is ready.
  function sync(entries,nextProfile,build,{layout:nextLayout=nextProfile,limit=Infinity}={}){
   const groups=new Map(),force=layout!==nextLayout;let rebuilt=0,removed=0;
   for(const entry of entries){
    const b=entry.b,key=Math.floor(b.x/size)+':'+Math.floor(b.z/size);
    let list=groups.get(key);if(!list){list=[];groups.set(key,list)}list.push(entry);
   }
   profile=nextProfile;layout=nextLayout;pending.clear();
   for(const [key,chunk] of chunks)if(!groups.has(key)){release(chunk.mesh);chunks.delete(key);removed++}
   for(const [key,list] of groups){
    const old=chunks.get(key);
    const unchanged=old&&old.entries.length===list.length&&list.every((v,i)=>v.b===old.entries[i].b&&v.signature===old.entries[i].signature);
    if(force||!unchanged){replace(key,list,build);rebuilt++}
    else if(old.profile!==profile)pending.set(key,list);
   }
   // Do not add optional zoom work on a frame already rebuilding real edits.
   const switched=step(build,rebuilt||removed?0:limit).rebuilt;
   return result(rebuilt+switched,removed,switched);
  }
  function draw(mesh){for(const chunk of chunks.values())mesh(chunk.mesh)}
  return {sync,step,draw,clear,get size(){return chunks.size},get pending(){return pending.size}};
 }
 return {SIZE,PROFILE_LIMIT,create};
})();
if(typeof module!=='undefined')module.exports=ParkStaticChunks;
