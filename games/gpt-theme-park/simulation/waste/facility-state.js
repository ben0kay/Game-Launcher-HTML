'use strict';

const ParkWasteFacilityState=(()=>{
 const maxLoads=64;
 function validate(item){
  const sanitation=item.sanitation;
  if(item.wasteReceiver!==undefined&&(item.wasteReceiver!==true||item.capabilities?.access!=='publicFrontage'||!item.tags?.includes('staff-only')))
   throw new Error('Invalid waste receiver: '+item.id);
  if(sanitation!==undefined&&(!item.service?.indoor||!item.service.effects?.toilet||!sanitation||
   !Number.isFinite(sanitation.useDirt)||sanitation.useDirt<=0||sanitation.useDirt>100||
   !Number.isFinite(sanitation.threshold)||sanitation.threshold<0||sanitation.threshold>=65||
   !Number.isFinite(sanitation.minutes)||sanitation.minutes<=0))
   throw new Error('Invalid toilet sanitation: '+item.id);
 }
 const cleanliness=build=>Number.isFinite(build.toiletCleanliness)?Math.max(0,Math.min(100,build.toiletCleanliness)):100;
 function setCleanliness(build,definition,value){
  if(value>=100)delete build.toiletCleanliness;else build.toiletCleanliness=Math.max(0,value);
  if(cleanliness(build)<=definition.threshold)build.sanitationClosed=true;else delete build.sanitationClosed;
 }
 function recordUse(build,definition){setCleanliness(build,definition,cleanliness(build)-definition.useDirt);}
 function copyBuild(build,source,item){
  if(item.sanitation)setCleanliness(build,item.sanitation,cleanliness(source));
  if(item.wasteReceiver&&Number.isSafeInteger(source.wasteReceived)&&source.wasteReceived>0)
   build.wasteReceived=source.wasteReceived;
 }
 function restore(park,source,validKey,roleFor){
  if(Number.isSafeInteger(source.wasteLoadSerial)&&source.wasteLoadSerial>0)park.wasteLoadSerial=source.wasteLoadSerial;
  if(!Array.isArray(source.wasteLoads))return;
  const staff=new Set((park.staff??[]).filter(r=>roleFor(r.id)?.id==='janitor').map(r=>r.id));
  const loads=[],owners=new Set(),ids=new Set();
  for(const load of source.wasteLoads){
   if(loads.length>=maxLoads)break;
   if(!load||!Number.isSafeInteger(load.id)||load.id<1||ids.has(load.id)||
    !Number.isSafeInteger(load.amount)||load.amount<1||!validKey(load.tile))continue;
   const owner=staff.has(load.owner)&&!owners.has(load.owner)?load.owner:null;
   if(owner)owners.add(owner);
   ids.add(load.id);loads.push({id:load.id,amount:load.amount,tile:load.tile,owner});
  }
  if(loads.length)park.wasteLoads=loads;
 }
 return {validate,cleanliness,setCleanliness,recordUse,copyBuild,restore,maxLoads};
})();
if(typeof module!=='undefined')module.exports=ParkWasteFacilityState;
