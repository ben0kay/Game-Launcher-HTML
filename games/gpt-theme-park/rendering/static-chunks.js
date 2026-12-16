'use strict';
// Static object batches, independent of camera, simulation and temporary effects.
// One whole object belongs to its anchor chunk, even when its footprint crosses a boundary.
const ParkStaticChunks=(()=>{
 const SIZE=8,PROFILE_LIMIT=1;
 function create({upload,release,vertexCount=null,size=SIZE}){
  const chunks=new Map(),pending=new Map();let profile=null,layout=null;
  function clear(){for(const chunk of chunks.values())release(chunk.mesh);chunks.clear();pending.clear();profile=layout=null}
  function replace(key,list,build){
   const old=chunks.get(key),ranges=vertexCount?new Map():null;
   const mesh=upload(()=>{for(const entry of list){const first=vertexCount?.();build(entry);if(ranges)ranges.set(entry.b,{first,count:vertexCount()-first})}});
   if(old)release(old.mesh);
   chunks.set(key,{mesh,entries:list,profile,ranges});pending.delete(key);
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
  // Tint only the cached vertex range of the hovered object. No upload, rebatch,
  // duplicate geometry or changed shadow draw path on pointer movement.
  const chunkKey=b=>Math.floor(b.x/size)+':'+Math.floor(b.z/size);
  const groupChunks=new WeakMap(),groupRanges=new WeakMap();
  function draw(mesh,hover=null,drawRange=null){
   let byChunk=null;
   const group=Array.isArray(hover);
   const key=hover&&drawRange&&!group?chunkKey(hover):null;
   if(group&&drawRange){
    byChunk=groupChunks.get(hover);
    if(!byChunk){
     byChunk=new Map();
     for(const b of hover){
      const key=chunkKey(b);
      if(!byChunk.has(key))byChunk.set(key,[]);
      byChunk.get(key).push(b);
     }
     groupChunks.set(hover,byChunk);
    }
   }
   for(const [id,chunk] of chunks){
    const members=byChunk?.get(id);
    if(members){
     let cache=groupRanges.get(chunk);
     if(!cache){cache=new WeakMap();groupRanges.set(chunk,cache);}
     let ranges=cache.get(members);
     if(!ranges){
      ranges=members.map(b=>chunk.ranges?.get(b)).filter(range=>range?.count).sort((a,b)=>a.first-b.first);
      cache.set(members,ranges);
     }
     let end=0;
     for(const {first,count} of ranges){
      if(first>end)drawRange(chunk.mesh,end,first-end,0);
      drawRange(chunk.mesh,first,count,.20);
      end=first+count;
     }
     if(end<chunk.mesh.count)drawRange(chunk.mesh,end,chunk.mesh.count-end,0);
     continue;
    }
    const range=id===key?chunk.ranges?.get(hover):null;
    if(!range?.count){mesh(chunk.mesh);continue}
    const {first,count}=range,end=first+count;
    if(first)drawRange(chunk.mesh,0,first,0);
    drawRange(chunk.mesh,first,count,.20);
    if(end<chunk.mesh.count)drawRange(chunk.mesh,end,chunk.mesh.count-end,0);
   }
  }
  return {sync,step,draw,clear,get size(){return chunks.size},get pending(){return pending.size}};
 }
 // Ordered animation dispatch candidates, independent of static mesh ownership.
 // Placement/replacement/construction start already publish a scene revision.
 // Completion may also change live eligibility: never cache the draw decision.
 function createAnimationCandidates({constructing,hasMotion}){
  let source=null,revision=null,layout=null,length=-1,candidates=null;
  function clear(){source=revision=layout=candidates=null;length=-1}
  function select(builds,nextRevision,nextLayout,enabled=true,capture=null){
   if(!enabled){if(source!==null)clear();return builds}
   if(source!==builds||revision!==nextRevision||layout!==nextLayout||length!==builds.length){
    const next=[];
    for(const b of builds)if(constructing(b)||hasMotion(b))next.push(b);
    source=builds;revision=nextRevision;layout=nextLayout;length=builds.length;candidates=next;
    capture?.count('animationCandidateSyncChecks',length);
   }
   return candidates;
  }
  return {select,clear};
 }
 return {SIZE,PROFILE_LIMIT,create,createAnimationCandidates};
})();
if(typeof module!=='undefined')module.exports=ParkStaticChunks;
