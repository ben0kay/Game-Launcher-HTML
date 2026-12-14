'use strict';
// Visit-local merchandise. Stable item IDs and exclusive cosmetic slots; no park-save state.
const ParkVisitorItems=(()=>{
 const freeze=Object.freeze;
 const definitions=freeze({
  balloon:freeze({id:'balloon',label:'Balloon',slot:'carry',model:'balloon',colors:freeze(['#ed6486','#f3c653','#59b9e7','#82ce79','#b58bea'])}),
  umbrella:freeze({id:'umbrella',label:'Umbrella',slot:'weatherCarry',model:'umbrella',weatherEffect:'rain',preference:freeze({elderAge:65,elder:.10,other:.05}),colors:freeze(['#e85c66','#4a95e2','#f1c74e','#57ad7f','#a779d4','#ef955b'])}),
  park_tshirt:freeze({id:'park_tshirt',label:'Park T-shirt',slot:'top',model:'garment',top:'tee',colors:freeze(['#52a9ce','#e5ad55','#a77bd2','#58b88d'])})
 });
 const get=id=>Object.hasOwn(definitions,id)?definitions[id]:null;
 function canAcquire(guest,id){
  const def=get(id);
  return !!def&&!guest.role&&!guest.merchandise?.[def.slot]&&(def.slot!=='top'||!!guest.appearance);
 }
 // Stable spawn preference and cosmetic colors use a separate deterministic stream.
 function mix(n){n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return (n^(n>>>16))>>>0;}
 function initializePreferences(guest){
  if(guest.rainwearPreference!==undefined)return;
  const roll=mix((Number(guest.id)||0)^0x67ad39e1)/4294967296;
  guest.rainwearPreference=Object.values(definitions).find(def=>def.preference&&roll<(guest.age>=def.preference.elderAge?def.preference.elder:def.preference.other))?.id??null;
 }
 function wantsPurchase(guest,id,weather){
  const def=get(id);
  return !!def&&canAcquire(guest,id)&&(!def.weatherEffect||(weather?.screenEffect===def.weatherEffect&&guest.rainwearPreference===id));
 }
 function syncWeather(guest,weather){
  const item=guest.merchandise?.weatherCarry,def=get(item?.id),old=guest.rainwearEquipped;
  if(!def||weather?.screenEffect!==def.weatherEffect){
   if(old){guest.rainwearEquipped=null;return true;}
   return false;
  }
  if(old?.id===item.id)return false;
  const cycle=guest.rainwearEquipCount=(guest.rainwearEquipCount??0)+1;
  const seed=mix((Number(guest.id)||0)^Math.imul(cycle,0x9e3779b1));
  guest.rainwearEquipped=freeze({...item,color:def.colors[seed%def.colors.length]});
  return true;
 }
 function acquire(guest,id,weather){
  const def=get(id);
  if(!canAcquire(guest,id))return false;
  // Cosmetic variation never consumes the simulation RNG.
  const seed=(Math.imul(Number(guest.id)||0,2654435761)>>>0);
  const item=freeze({id:def.id,slot:def.slot,model:def.model,...(def.weatherEffect?{}:{color:def.colors[seed%def.colors.length]}),...(def.top?{top:def.top}:{})});
  guest.merchandise=freeze({...guest.merchandise,[def.slot]:item});
  if(def.weatherEffect)syncWeather(guest,weather);
  return true;
 }
 return {definitions,get,canAcquire,acquire,initializePreferences,wantsPurchase,syncWeather};
})();
if(typeof module!=='undefined')module.exports=ParkVisitorItems;
