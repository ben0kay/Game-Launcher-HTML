'use strict';
// SEC-02A: derived office capacity, independent of guards and incidents.
const ParkSecurityOffices=(()=>{
 function create(model,{powered=()=>true}={}){
  let offices=[],rows=new Map(),capacity=0;
  const eligible=(b,network)=>{
   const front=model.shopFront(b);
   return !!front&&!!network&&model.frontageTiles(front).some(p=>{
    if(!model.inside(p.x,p.z))return false;
    const tile=model.tileKey(p);
    return network.paths.has(tile)&&network.distance[tile]>=0;
   });
  };
  function sync(builds,network){
   offices=builds.filter(b=>model.items[b.id]?.securityOffice).map(b=>({
    b,key:model.ownerKey(b),connected:eligible(b,network),
    capacity:model.items[b.id].securityOffice.cameraCapacity
   })).sort((a,b)=>a.key.localeCompare(b.key));
   sample();
  }
  function sample(){
   capacity=0;
   const next=new Map();
   for(const office of offices){
    const {b,key,connected}=office;
    const available=connected&&model.operationalAvailable(b)&&powered(b);
    const activeCapacity=available?office.capacity:0;
    capacity+=activeCapacity;
    next.set(b,Object.freeze({key,connected,available,capacity:office.capacity,activeCapacity}));
   }
   rows=next;
   return capacity;
  }
  return Object.freeze({sync,sample,capacity:()=>capacity,info:b=>rows.get(b)??null,
   snapshot:()=>Object.freeze({capacity,offices:Object.freeze([...rows.values()])})});
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkSecurityOffices;
