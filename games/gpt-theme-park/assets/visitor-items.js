'use strict';
// Visit-local merchandise. Stable item IDs and exclusive cosmetic slots; no park-save state.
const ParkVisitorItems=(()=>{
 const freeze=Object.freeze;
 const definitions=freeze({
  balloon:freeze({id:'balloon',label:'Balloon',slot:'carry',model:'balloon',colors:freeze(['#ed6486','#f3c653','#59b9e7','#82ce79','#b58bea'])}),
  park_tshirt:freeze({id:'park_tshirt',label:'Park T-shirt',slot:'top',model:'garment',top:'tee',colors:freeze(['#52a9ce','#e5ad55','#a77bd2','#58b88d'])})
 });
 const get=id=>Object.hasOwn(definitions,id)?definitions[id]:null;
 function canAcquire(guest,id){
  const def=get(id);
  return !!def&&!guest.role&&!guest.merchandise?.[def.slot]&&(def.slot!=='top'||!!guest.appearance);
 }
 function acquire(guest,id){
  const def=get(id);
  if(!canAcquire(guest,id))return false;
  // Cosmetic variation never consumes the simulation RNG.
  const seed=(Math.imul(Number(guest.id)||0,2654435761)>>>0);
  const item=freeze({id:def.id,slot:def.slot,model:def.model,color:def.colors[seed%def.colors.length],...(def.top?{top:def.top}:{})});
  guest.merchandise=freeze({...guest.merchandise,[def.slot]:item});
  return true;
 }
 return {definitions,get,canAcquire,acquire};
})();
if(typeof module!=='undefined')module.exports=ParkVisitorItems;
