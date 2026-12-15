'use strict';
// MED-02: observation-only medical sites. MED-03 owns live patient/bed claims.
const ParkMedicalFacilities=(()=>{
 function create(M){
  let sites=new Map();
  function sync(builds,net){
   const next=new Map();
   for(const build of builds){
    const def=M.items[build.id]?.medicalFacility;
    if(!def)continue;
    const id=M.ownerKey(build),old=sites.get(id),front=M.shopFront(build);
    const entry=M.frontageAccessTiles(build).filter(p=>M.inside(p.x,p.z)).map(M.tileKey).find(k=>net.paths.has(k)&&net.distance[k]>=0);
    const connected=entry!==undefined;
    // The building model uses +Z forward before the cardinal world rotation.
    const transform=a=>Object.freeze({x:front.x+a.x*front.dz+a.z*front.dx,y:a.y,z:front.z-a.x*front.dx+a.z*front.dz});
    const site=old?.build===build&&old.rot===build.rot&&old.x===build.x&&old.z===build.z?old:{id,build,x:build.x,z:build.z,rot:build.rot,def,door:transform(def.door),beds:Object.freeze(def.beds.map(transform)),standby:Object.freeze(def.standby.map(transform))};
    Object.assign(site,{entry,exit:entry,connected});
    next.set(id,site);
   }
   sites=next;
  }
  function describe(site){
   const {id,build,def,entry,exit,door,beds,standby,connected}=site;
   const ready=M.operationalAvailable(build,connected);
   return {id,assetId:build.id,build,kind:'medical',price:0,duration:0,effects:{},capacity:def.capacity,
    slots:beds,door,standby,severities:def.severities,entry,exit,connected,ready,occupied:0,reserved:0,
    available:false,busy:false,eligible:()=>false};
  }
  const provider={id:'medical',find:id=>sites.get(id),records:()=>sites.values(),sync,describe,
   operational:site=>({connected:site.connected,ready:site.connected,checks:{medicalAdmissions:false}}),
   admit:()=>false,cancel:()=>false,protects:()=>false};
  return {provider,info:build=>{const site=sites.get(M.ownerKey(build));return site?describe(site):null}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkMedicalFacilities;
