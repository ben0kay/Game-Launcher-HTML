'use strict';
// Park-owned derived cleanliness. Durable source state belongs to its providers.
const ParkCleanliness=(function cleanlinessModule(){
 const unit=n=>Math.max(0,Math.min(1,n));
 const maxRadius=16;
 function create(model){
  const types=new Map(),tiles=new Map();
  let paths=null,distance=null,usableCount=0,penalty=0,cached=null;
  const isUsable=k=>paths?.has(k)===true&&distance[k]>=0;
  const invalidate=()=>{cached=null};
  function register({id,weight=1}={}){
   if(typeof id!=='string'||!id||types.has(id)||!Number.isFinite(weight)||weight<0||weight>1)throw new Error('Invalid or duplicate cleanliness source type');
   types.set(id,{weight,records:new Map(),affected:0});invalidate();
  }
  const validKey=k=>Number.isInteger(k)&&k>=0&&k<model.KEY_COUNT&&
   (model.MAP?.validKey?.(k)??model.tileKey(model.tilePosition(k))===k);
  const tilePenalty=k=>unit(tiles.get(k)?.sum??0);
  function adjust(k,delta,entries){
   const old=tiles.get(k),before=tilePenalty(k);
   const count=(old?.count??0)+entries;
   if(count===0)tiles.delete(k);
   else tiles.set(k,{sum:Math.max(0,(old?.sum??0)+delta),count});
   if(isUsable(k))penalty+=tilePenalty(k)-before;
  }
  function detach(type,record){
   if(record.severity>0)type.affected--;
   adjust(record.tile,-record.severity*type.weight,-1);
  }
  // Owners submit authoritative source presence/severity on changes, never every tick.
  // Zero severity can represent a present but clean facility (e.g. an empty bin).
  function upsert(id,key,tile,severity){
   const type=types.get(id);
   if(!type||!(typeof key==='string'&&key.length>0||Number.isSafeInteger(key))||!validKey(tile)||!paths?.has(tile)||!Number.isFinite(severity)||severity<0||severity>1)return false;
   const old=type.records.get(key);
   if(old?.tile===tile&&old.severity===severity)return true;
   if(old)detach(type,old);
   type.records.set(key,{tile,severity});
   if(severity>0)type.affected++;
   adjust(tile,severity*type.weight,1);invalidate();return true;
  }
  function remove(id,key){
   const type=types.get(id),old=type?.records.get(key);
   if(!old)return false;
   detach(type,old);type.records.delete(key);invalidate();return true;
  }
  // Only invoked after the shared public-path graph changes. Disconnected but still
  // existing paths retain source records; demolished paths must not retain records.
  function syncCoverage(network){
   if(paths===network.paths&&distance===network.distance)return;
   // Borrow graph snapshots; ParkVisitors replaces topology rather than mutating it.
   paths=network.paths;distance=network.distance;
   usableCount=network.reachable?.length??0;
   if(!network.reachable)for(const k of paths)if(validKey(k)&&isUsable(k))usableCount++;
   for(const [id,type] of types)for(const [key,record] of type.records)if(!paths.has(record.tile))remove(id,key);
   penalty=0;
   for(const [k] of tiles)if(isUsable(k))penalty+=tilePenalty(k);
   invalidate();
  }
  function score(sum,count){return count?Math.round(100*(1-unit(sum/count))):100}
  function snapshot(){
   if(cached)return cached;
   const counts=Object.create(null);
   for(const [id,type] of types)counts[id]=Object.freeze({total:type.records.size,affected:type.affected});
   cached=Object.freeze({score:score(penalty,usableCount),usableTiles:usableCount,counts:Object.freeze(counts)});
   return cached;
  }
  function tileScore(k){return validKey(k)&&isUsable(k)?score(tilePenalty(k),1):null}
  // Bounded square query, independent of park size. Ignore unpaved/disconnected cells.
  function areaScore(k,radius=0){
   if(!validKey(k)||!Number.isInteger(radius)||radius<0||radius>maxRadius)return null;
   const {x,z}=model.tilePosition(k);
   let count=0,sum=0;
   for(let dz=-radius;dz<=radius;dz++)for(let dx=-radius;dx<=radius;dx++){
    const tx=x+dx,tz=z+dz;
    if(!model.inside(tx,tz))continue;
    const tile=model.tileKey({x:tx,z:tz});
    if(isUsable(tile)){count++;sum+=tilePenalty(tile)}
   }
   return count?score(sum,count):null;
  }
  function reset(){
   for(const type of types.values()){type.records.clear();type.affected=0}
   tiles.clear();paths=null;distance=null;usableCount=0;penalty=0;invalidate();
  }
  return Object.freeze({register,upsert,remove,syncCoverage,snapshot,tileScore,areaScore,reset});
 }
 return Object.freeze({create,maxRadius});
})();
if(typeof module!=='undefined')module.exports=ParkCleanliness;
