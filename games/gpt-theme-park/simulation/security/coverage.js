'use strict';
const ParkSecurityCoverage=(()=>{
 const guardCategory='guards';
 function onDuty(worker){
  return worker.roleId==='security'&&!worker.hidden&&!worker.payrollPaused&&!worker.pendingDismissal&&
   !worker.rest&&worker.node!==null;
 }
 function create(model,policy){
  const categories=new Map(),guards=new Map();
  const bucketSize=16;
  const position=(x,z)=>Math.floor(x/bucketSize)+':'+Math.floor(z/bucketSize);
  const guardBuckets=new Map();
  function unindex(worker,row){
   const bucket=guardBuckets.get(row.bucket);
   bucket.delete(worker);
   if(!bucket.size)guardBuckets.delete(row.bucket);
  }
  function updateGuard(worker){
   if(worker.roleId!=='security')return;
   const previous=guards.get(worker);
   if(!onDuty(worker)||!model.MAP.validKey(worker.node)){
    if(previous){unindex(worker,previous);guards.delete(worker);}
    return;
   }
   if(previous?.node===worker.node)return;
   const {x,z}=model.tilePosition(worker.node),key=position(x,z);
   if(previous?.bucket!==key){
    if(previous)unindex(worker,previous);
    let bucket=guardBuckets.get(key);
    if(!bucket)guardBuckets.set(key,bucket=new Set());
    bucket.add(worker);
   }
   guards.set(worker,{node:worker.node,x,z,bucket:key});
  }
  function removeGuard(worker){
   const row=guards.get(worker);
   if(row){unindex(worker,row);guards.delete(worker);}
  }
  function guardCoverage(x,z,out){
   let nearest=Infinity;
   const radius=Math.max(15,policy.guardDetectionTiles),limit=radius**2;
   for(let bz=Math.floor((z-radius)/bucketSize);bz<=Math.floor((z+radius)/bucketSize);bz++){
    for(let bx=Math.floor((x-radius)/bucketSize);bx<=Math.floor((x+radius)/bucketSize);bx++){
     const bucket=guardBuckets.get(bx+':'+bz);
     if(!bucket)continue;
     for(const worker of bucket){
      if(!onDuty(worker))continue;
      const row=guards.get(worker),d=(row.x-x)**2+(row.z-z)**2;
      if(d<=limit&&d<nearest)nearest=d;
     }
    }
   }
   out.detection=nearest<=policy.guardDetectionTiles**2;
   out.deterrence=nearest<=25?policy.guardBands[0]:nearest<=100?policy.guardBands[1]:nearest<=225?policy.guardBands[2]:0;
  }
  function registerCategory({id,query,operational=()=>true,capacity=()=>Infinity}){
   if(!/^[a-z][a-z0-9-]*$/.test(id??'')||categories.has(id)||
    [query,operational,capacity].some(fn=>typeof fn!=='function'))throw new TypeError('Invalid coverage category: '+id);
   categories.set(id,{query,operational,capacity});
  }
  registerCategory({id:guardCategory,query:guardCoverage});
  const result={detection:false,deterrence:0};
  function read(tile,detail=false){
   let remaining=1,detected=false;
   const channels=detail?{}:null;
   if(model.MAP.validKey(tile)){
    const {x,z}=model.tilePosition(tile);
    for(const [id,source] of categories){
     result.detection=false;
     result.deterrence=0;
     const capacity=source.operational()?source.capacity():0;
     if(capacity>0)source.query(x,z,result,capacity);
     const deterrence=Number.isFinite(result.deterrence)?Math.max(0,Math.min(1,result.deterrence)):0;
     remaining*=1-deterrence;
     detected||=result.detection===true;
     if(channels)channels[id]=Object.freeze({detection:result.detection===true,deterrence});
    }
   }
   return detail?Object.freeze({detected,deterrence:1-remaining,channels:Object.freeze(channels)}):remaining;
  }
  return {registerCategory,updateGuard,removeGuard,multiplier:read,query:tile=>read(tile,true)};
 }
 return {create,onDuty};
})();
if(typeof module!=='undefined')module.exports=ParkSecurityCoverage;
