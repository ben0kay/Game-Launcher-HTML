'use strict';

const ParkFacilityRegistry=(()=>{
 const required=['find','records','describe','sync','admit','cancel','protects'];
 function create({eligible=()=>true,canAdmit=()=>true,resolveOperational}={}){
  if(resolveOperational!==undefined&&typeof resolveOperational!=='function')throw new TypeError('Invalid operational resolver');
  const providers=new Map();
  function register(provider){
   const id=provider?.id;
   if(typeof id!=='string'||!/^[a-z][a-z0-9_-]*$/.test(id))throw new TypeError('Invalid facility provider ID');
   if(providers.has(id))throw new Error('Duplicate facility provider: '+id);
   for(const hook of required){
    if(typeof provider[hook]!=='function')throw new TypeError('Facility provider '+id+' requires '+hook);
   }
   if(provider.protectsBatch!==undefined&&typeof provider.protectsBatch!=='function')
    throw new TypeError('Facility provider '+id+' has invalid protectsBatch');
   if(provider.operational!==undefined&&(typeof provider.operational!=='function'||!resolveOperational))
    throw new TypeError('Facility provider '+id+' has invalid operational hook or missing resolver');
   providers.set(id,provider);
  }
  function lookup(id,providerId){
   if(providerId!==undefined){
    const provider=providers.get(providerId),record=provider?.find(id);
    return record?{provider,record}:null;
   }
   for(const provider of providers.values()){
    const record=provider.find(id);
    if(record)return {provider,record};
   }
   return null;
  }
  function descriptor(provider,record){
   const facility=provider.describe(record);
   const allowed=eligible(facility);
   const available=allowed&&facility.available;
   // A/B: expose the shared observation without overriding the legacy provider
   // availability or invoking admission, capacity, movement or cancellation.
   const operational=provider.operational?resolveOperational(facility.build??record.build,{
    ...provider.operational(record,facility),admissionAllowed:!!available
   }):undefined;
   return {...facility,available,...(!allowed?{eligible:()=>false}:{}),
    ...(operational?{operational}:{}),providerId:provider.id,
    state:!available?'unavailable':facility.busy?'busy':'available'};
  }
  function get(id,providerId){
   const match=lookup(id,providerId);
   return match?descriptor(match.provider,match.record):null;
  }
  function* all(){
   for(const provider of providers.values()){
    for(const record of provider.records())yield descriptor(provider,record);
   }
  }
  function admit(id,guest,context,providerId){
   if(!canAdmit(guest))return false;
   const match=lookup(id,providerId);
   return !!match&&eligible(match.record.build?match.record:match.provider.describe(match.record))&&match.provider.admit(guest,match.record,context);
  }
  function cancel(id,guest,providerId){
   const match=lookup(id,providerId);
   return !!match&&match.provider.cancel(guest,match.record);
  }
  function sync(builds,net,park,scope){for(const provider of providers.values())provider.sync(builds,net,park,scope);}
  function protects(build,net,context){
   for(const provider of providers.values())if(provider.protects(build,net,context))return true;
   return false;
  }
  function protectsBatch(builds,removed,net){
   for(const provider of providers.values()){
    if(provider.protectsBatch?.(builds,removed,net))return true;
    for(const build of removed)if(provider.protects(build,null))return true;
    if(net&&provider.protects(null,net))return true;
   }
   return false;
  }
  return {register,get,all,admit,cancel,sync,protects,protectsBatch,providerIds:()=>[...providers.keys()]};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkFacilityRegistry;
