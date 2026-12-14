'use strict';
// Derived GPU cache only. Unchanged revisions do not iterate records or upload.
const ParkGroundMessRenderer=(()=>{
 function create({upload,release,models,model}){
  function layer(build){
   let owner=null,revision=-1;const cache=new Map();
   function clear(){for(const item of cache.values())release(item.mesh);cache.clear();owner=null;revision=-1}
   function sync(source){
    if(source!==owner){clear();owner=source}
    if(!source||source.revision===revision)return;
    const seen=new Set();
    for(const [key,entry] of source.visualChunks()){
     seen.add(key);const old=cache.get(key);
     if(old?.revision===entry.revision)continue;
     const [x,z]=key.split(':').map(Number);let reach=1;
     const mesh=upload(()=>{for(const row of entry.rows){reach=Math.max(reach,(row.y??0)+1);build(source,row)}});
     if(old)release(old.mesh);
     cache.set(key,{mesh,revision:entry.revision,x:x*32+16,z:z*32+16,radius:Math.hypot(16*Math.SQRT2,reach)});
    }
    for(const [key,old] of cache)if(!seen.has(key)){release(old.mesh);cache.delete(key)}
    revision=source.revision;
   }
   function draw(mesh,visible){for(const item of cache.values())if(item.mesh?.count&&(!visible||visible(item.x,0,item.z,item.radius)))mesh(item.mesh)}
   return {sync,clear,draw,get size(){return cache.size}};
  }
  const ground=layer((source,row)=>models.ground(source.type(row.type),row,model)),bins=layer((_source,row)=>models.full(row));
  return {sync(mess,full){ground.sync(mess);bins.sync(full)},draw(mesh,visible){ground.draw(mesh,visible);bins.draw(mesh,visible)},
   clear(){ground.clear();bins.clear()},get size(){return ground.size+bins.size}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkGroundMessRenderer;
