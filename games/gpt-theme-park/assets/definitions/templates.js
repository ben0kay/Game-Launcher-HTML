'use strict';

const ParkAssetTemplates=(()=>{
 // Definition data is plain objects and arrays. Keep each authored record independent.
 function copy(value){
  if(!value||typeof value!=='object')return value;
  const result=Array.isArray(value)?value.map(copy):
   Object.fromEntries(Object.entries(value).map(([key,entry])=>[key,copy(entry)]));
  return Object.isFrozen(value)?Object.freeze(result):result;
 }
 function template(defaults){
  return (overrides={})=>{
   const result={...defaults,...overrides};
   for(const key of ['capabilities','service','amenity']){
    if(defaults[key]&&overrides[key])result[key]={...defaults[key],...overrides[key]};
   }
   return copy(result);
  };
 }
 const publicAccess={access:'publicFrontage',maintenance:'condition'};
 const sceneryDefaults={cat:'scenery',w:1,h:1,capabilities:{placement:'scenery'}};
 return Object.freeze({
  kiosk:template({cat:'shops',w:2,h:2,capabilities:publicAccess,
   construction:{geometry:'custom',shell:3,finish:3,style:'assembly',lift:2},service:{capacity:2}}),
  publicToilet:template({cat:'shops',catalogueCategory:'facilities',catalogueGroup:'hygiene',tags:['toilet'],capabilities:publicAccess,
   service:{indoor:true,seconds:5,dwellVariation:.35,price:0,effects:{toilet:{threshold:60,relief:100}},
    seekingThought:'toilet',waitingThought:'toiletWait',servedThought:'toiletRelieved'}}),
  seating:template({...sceneryDefaults,catalogueGroup:'furniture',tags:['seating'],
   amenity:{seconds:14,effects:{stamina:{recovery:true}}}}),
  scenery:template(sceneryDefaults),
  managedAttraction:template({cat:'attractions',tier:1,capabilities:publicAccess,maintenanceProfile:{profile:'ordinary'},
   service:{indoor:true,centerAccess:true,activity:'indoorAttraction',effects:{},
    seekingThought:'attractionVisit',servedThought:'attractionEnjoyed',unit:'visit'}})
 });
})();
if(typeof module!=='undefined')module.exports=ParkAssetTemplates;
