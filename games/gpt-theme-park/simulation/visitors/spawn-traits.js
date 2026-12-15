'use strict';
// One shared registry of lifetime visitor traits. Effects remain in their
// owning systems; this module only chooses traits at visitor creation.
const ParkVisitorSpawnTraits=(()=>{
 const defaults=Object.freeze([
  Object.freeze({id:'ignore-rubbish',label:'Unbothered by rubbish',chance:.05}),
  Object.freeze({id:'misconduct-prone',label:'Potential troublemaker',chance:.01}),
  Object.freeze({id:'injury-prone',label:'Susceptible to ride injuries',chance:.05}),
  Object.freeze({id:'motion-sickness-prone',label:'Susceptible to motion sickness',chance:.05})
 ]);
 const empty=Object.freeze(Object.create(null));
 const UINT=4294967296;
 function mix(n){
  n=Math.imul(n^(n>>>16),0x7feb352d);
  n=Math.imul(n^(n>>>15),0x846ca68b);
  return (n^(n>>>16))>>>0;
 }
 function salt(id){
  let hash=2166136261;
  for(let i=0;i<id.length;i++)hash=Math.imul(hash^id.charCodeAt(i),16777619);
  return mix(hash);
 }
 function create(definitions=defaults){
  const seen=new Set(),salts=new Set();
  const registry=Object.freeze(definitions.map(def=>{
   const {id,label,chance}=def;
   if(typeof id!=='string'||!/^[a-z][a-z0-9-]*$/.test(id)||seen.has(id)||typeof label!=='string'||!label.trim()||
      !Number.isFinite(chance)||chance<0||chance>1)throw new TypeError('Invalid or duplicate visitor spawn trait');
   const key=salt(id);
   if(salts.has(key))throw new TypeError('Colliding visitor spawn trait IDs');
   seen.add(id);salts.add(key);
   return Object.freeze({id,label,chance,salt:key});
  }));
  function inject(guest){
   // A second call cannot reroll an existing guest. Reuse the empty flags
   // object for ordinary visitors and allocate only for selected traits.
   if(Object.hasOwn(guest,'spawnTraits'))return guest.spawnTraits;
   // Use the already-randomized arrival mood and visitor ID. Independent
   // salted hashes preserve existing simulation RNG order and trait ordering.
   const seed=mix((guest.id|0)^Math.floor((Number.isFinite(guest.mood)?guest.mood:0)*1000000));
   let flags=null;
   for(const trait of registry){
    if(trait.chance===0)continue;
    if(trait.chance===1||mix(seed^trait.salt)/UINT<trait.chance){
     (flags??=Object.create(null))[trait.id]=true;
    }
   }
   Object.defineProperty(guest,'spawnTraits',{value:flags?Object.freeze(flags):empty,enumerable:true,writable:false,configurable:false});
   return guest.spawnTraits;
  }
  return Object.freeze({inject,definitions:registry});
 }
 const has=(guest,id)=>guest?.spawnTraits?.[id]===true;
 const shared=create();
 return Object.freeze({create,defaults,inject:shared.inject,has});
})();
if(typeof module!=='undefined')module.exports=ParkVisitorSpawnTraits;
