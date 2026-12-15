'use strict';
// Derived operating attraction draw, independent of park quality and saves.
const ParkAttractiveness=(()=>{
 const rules=Object.freeze({duplicateWeight:.1,maxBonus:.15,knots:Object.freeze([[0,0],[1,.01],[3,.03],[5,.05],[10,.08],[20,.12],[40,.15]].map(Object.freeze))});
 const sources=Object.freeze([Object.freeze({kind:'ride',category:'rides'})]);
 const empty=Object.freeze({unique:0,duplicates:0,effectiveRides:0,bonus:0});
 function bonusFor(value){
  if(!Number.isFinite(value)||value<=0)return 0;
  for(let i=1;i<rules.knots.length;i++){
   const [lo,a]=rules.knots[i-1],[hi,b]=rules.knots[i];
   if(value<=hi)return a+(b-a)*(value-lo)/(hi-lo);
  }
  return rules.maxBonus;
 }
 function createCollector(items,definitions=sources){
  const types=new Set();let duplicates=0;
  function add(facility){
   if(!facility?.available||typeof facility.assetId!=='string')return;
   const id=facility.assetId;if(!items[id])return;
   const base=id.replace(/_legacy$/,''),canonical=items[base]?base:id,def=items[canonical];
   if(!definitions.some(rule=>rule.kind===facility.kind&&rule.category===(def.catalogueCategory??def.cat)))return;
   if(types.has(canonical))duplicates++;else types.add(canonical);
  }
  function snapshot(){
   const unique=types.size,effectiveRides=unique+duplicates*rules.duplicateWeight;
   return Object.freeze({unique,duplicates,effectiveRides,bonus:bonusFor(effectiveRides)});
  }
  return {add,snapshot};
 }
 return {rules,sources,empty,bonusFor,createCollector};
})();
if(typeof module!=='undefined')module.exports=ParkAttractiveness;
