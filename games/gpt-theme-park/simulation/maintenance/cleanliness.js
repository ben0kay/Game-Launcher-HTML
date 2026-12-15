'use strict';
// Park-owned derived cleanliness. Durable source state belongs to its providers.
const ParkCleanliness=(function cleanlinessModule(){
 const unit=n=>Math.max(0,Math.min(1,n));
 const maxRadius=16;
 // Counter queues may stand on public paving; the physical tile test excludes
 // recessed/indoor waiting positions without excluding the whole shopLine stage.
 const unexposedStages=new Set(['riding','shopInside','shopEntry','carnivalPlay']);
 const defaults=Object.freeze({radius:2,litterRate:.15,binRate:.10,vomitRate:.40,maxDrain:.60,
  groundWeight:.35,binWeight:.25,toiletWeight:.30,ratingWeight:.10});
 const circle=radius=>{
  const offsets=[];
  for(let z=-radius;z<=radius;z++)for(let x=-radius;x<=radius;x++)if(x*x+z*z<=radius*radius)offsets.push({x,z});
  return offsets;
 };
 function create(model,options={}){
  const policy={...defaults,...options};
  let dirtySources=0;
  const types=new Map(),tiles=new Map();
  let paths=null,distance=null,usableCount=0,penalty=0,cached=null;
  const isUsable=k=>paths?.has(k)===true&&distance[k]>=0;
  const invalidate=()=>{cached=null};
  function register({id,weight=1,rate=0,radius=0,allowOffPath=false}={}){
   if(typeof id!=='string'||!id||types.has(id)||!Number.isFinite(weight)||weight<0||weight>1||!Number.isFinite(rate)||rate<0||!Number.isInteger(radius)||radius<0||radius>maxRadius)throw new Error('Invalid or duplicate cleanliness source type');
   types.set(id,{weight,rate,allowOffPath,offsets:circle(radius),records:new Map(),affected:0});invalidate();
  }
  const validKey=k=>Number.isInteger(k)&&k>=0&&k<model.KEY_COUNT&&
   (model.MAP?.validKey?.(k)??model.tileKey(model.tilePosition(k))===k);
  const tilePenalty=k=>unit(tiles.get(k)?.sum??0);
  function adjust(k,delta,entries,drain=0){
   const old=tiles.get(k),before=tilePenalty(k);
   const count=(old?.count??0)+entries;
   if(count===0)tiles.delete(k);
   else tiles.set(k,{sum:Math.max(0,(old?.sum??0)+delta),drain:Math.max(0,(old?.drain??0)+drain),count});
   if(isUsable(k))penalty+=tilePenalty(k)-before;
  }
  function contributions(type,tile,footprint,scoreTile,severity,exposure){
   const keys=new Set();
   if(type.rate>0&&exposure){
    const f=footprint??{...model.tilePosition(tile),w:1,h:1};
    for(let z=f.z;z<f.z+f.h;z++)for(let x=f.x;x<f.x+f.w;x++)for(const offset of type.offsets){
     const tx=x+offset.x,tz=z+offset.z;
     if(model.inside(tx,tz))keys.add(model.tileKey({x:tx,z:tz}));
    }
   }
   if(scoreTile!==null)keys.add(scoreTile);
   return [...keys].map(key=>({key,score:key===scoreTile||footprint?severity*type.weight:0,
    drain:exposure?type.rate:0}));
  }
  function change(type,record,direction){
   if(record.affected)type.affected+=direction;
   if(type.rate&&record.exposure)dirtySources+=direction;
   for(const {key,score,drain} of record.cells)adjust(key,score*direction,direction,drain*direction);
  }
  function upsert(id,key,tile,severity,{footprint=null,scoreTile=tile,affected=severity>0,exposure=severity>0}={}){
   const type=types.get(id);
   if(!type||!(typeof key==='string'&&key.length>0||Number.isSafeInteger(key))||!validKey(tile)||
    (!type.allowOffPath&&!paths?.has(tile))||!Number.isFinite(severity)||severity<0||severity>1)return false;
   const old=type.records.get(key);
   if(old?.tile===tile&&old.severity===severity&&old.affected===affected&&old.exposure===exposure&&old.scoreTile===scoreTile&&
    old.footprint?.w===footprint?.w&&old.footprint?.h===footprint?.h)return true;
   if(old)change(type,old,-1);
   const record={tile,severity,footprint,scoreTile,affected,exposure,cells:contributions(type,tile,footprint,scoreTile,severity,exposure)};
   type.records.set(key,record);change(type,record,1);invalidate();return true;
  }
  function remove(id,key){
   const type=types.get(id),old=type?.records.get(key);
   if(!old)return false;
   change(type,old,-1);type.records.delete(key);invalidate();return true;
  }
  // Only invoked after the shared public-path graph changes. Disconnected but still
  // existing paths retain source records; demolished paths must not retain records.
  function syncCoverage(network){
   if(paths===network.paths&&distance===network.distance)return;
   // Borrow graph snapshots; ParkVisitors replaces topology rather than mutating it.
   paths=network.paths;distance=network.distance;
   usableCount=network.reachable?.length??0;
   if(!network.reachable)for(const k of paths)if(validKey(k)&&isUsable(k))usableCount++;
   for(const [id,type] of types)for(const [key,record] of type.records)if(!type.allowOffPath&&!paths.has(record.tile))remove(id,key);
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
   tiles.clear();dirtySources=0;paths=null;distance=null;usableCount=0;penalty=0;invalidate();
  }
  function drainAt(x,z){
   const tx=Math.floor(x/model.TILE),tz=Math.floor(z/model.TILE);
   if(!model.inside(tx,tz))return 0;
   return drainAtTile(model.tileKey({x:tx,z:tz}));
  }
  function drainAtTile(key){
   if(key<0||!dirtySources)return 0;
   const rate=tiles.get(key)?.drain??0;
   return rate>1e-12&&isUsable(key)?Math.min(policy.maxDrain,rate):0;
  }
  function visitorExposed(guest,profile){
   return !!guest.inside&&!guest.role&&profile!==null&&!unexposedStages.has(guest.stage)&&guest.spawnTraits?.['ignore-rubbish']!==true;
  }
  function scaledDrain(guest,base){
   const sensitivity=guest.personality?.cleanlinessSensitivity??1;
   // Scale existing capped exposure while retaining the absolute safety cap.
   return Math.min(policy.maxDrain,base*(Number.isFinite(sensitivity)?Math.max(0,sensitivity):1));
  }
  function visitorDrainAtTile(guest,key){return scaledDrain(guest,drainAtTile(key));}
  function visitorDrain(guest,profile){
   return dirtySources&&visitorExposed(guest,profile)?scaledDrain(guest,drainAt(guest.x,guest.z)):0;
  }
  function connectWaste(){
   register({id:'ground-litter',weight:policy.groundWeight,radius:policy.radius,rate:policy.litterRate,allowOffPath:true});
   register({id:'bin',weight:policy.binWeight,radius:policy.radius,rate:policy.binRate,allowOffPath:true});
   register({id:'dirty-toilet',weight:policy.toiletWeight,allowOffPath:true});
   return {
    ground(row,definition,present){
     const id='ground-'+row.type;
     if(!present){remove(id,row.id);return;}
     if(!types.has(id))register({id,weight:policy.groundWeight,radius:policy.radius,
      rate:definition.moodDrain??(row.type==='litter'?policy.litterRate:row.type==='vomit'?policy.vomitRate:0),allowOffPath:true});
     upsert(id,row.id,row.tile,definition.cleanliness,{affected:true,exposure:true});
    },
    bin(build,full,present){
     const id=model.ownerKey(build);
     if(!present){remove('bin',id);return;}
     const f=model.footprint(build.id,build.x,build.z,build.rot??0);
     upsert('bin',id,model.tileKey(f),Number(full),{footprint:f,scoreTile:null});
    },
    toilet(shop,present){
     const build=shop.build,id=model.ownerKey(build);
     if(!present){remove('dirty-toilet',id);return;}
     upsert('dirty-toilet',id,model.tileKey(build),1-(build.toiletCleanliness??100)/100,
      {scoreTile:shop.access?.entry??null,affected:!!build.sanitationClosed});
    }
   };
  }
  return Object.freeze({register,upsert,remove,syncCoverage,snapshot,tileScore,areaScore,reset,connectWaste,drainAt,visitorDrain,visitorDrainAtTile,visitorExposed,
   get hasDrain(){return dirtySources>0},ratingWeight:policy.ratingWeight});
 }
 return Object.freeze({create,maxRadius,defaults});
})();
if(typeof module!=='undefined')module.exports=ParkCleanliness;
