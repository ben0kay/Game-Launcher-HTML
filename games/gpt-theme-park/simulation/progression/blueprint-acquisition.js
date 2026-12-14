'use strict';

// One purchase per park; research discovery, construction and installation stay separate.
const ParkBlueprintAcquisition=(()=>{
 const Finance=typeof ParkFinance!=='undefined'?ParkFinance:require('../finance/ledger.js');
 const R=typeof ParkRequirements!=='undefined'?ParkRequirements:require('./requirements.js');
 function create(definitions,known,normalize){
  const purchases=new Map();
  for(const [id,def] of Object.entries(definitions)){
   if(def.acquisitionFee===undefined&&def.purchaseRequirements===undefined)continue;
   if(!Number.isSafeInteger(def.acquisitionFee)||def.acquisitionFee<0)throw Error('Invalid blueprint fee: '+id);
   const rule=def.purchaseRequirements===undefined?null:R.compile(def.purchaseRequirements,known,'blueprint:'+id);
   if(R.references(rule).includes('blueprint:'+id))throw Error('Circular blueprint purchase requirement: '+id);
   purchases.set(id,{fee:def.acquisitionFee,rule});
  }
  // Reject cycles between declared purchase rules; discovery rules remain owned by progression.
  const visiting=new Set(),done=new Set();
  function visit(id){
   if(visiting.has(id))throw Error('Circular blueprint purchase requirement: '+id);
   if(done.has(id)||!purchases.has(id))return;
   visiting.add(id);
   for(const ref of R.references(purchases.get(id).rule))if(ref.startsWith('blueprint:'))visit(ref.slice(10));
   visiting.delete(id);done.add(id);
  }
  for(const id of purchases.keys())visit(id);
  function status(park,id){
   const entry=purchases.get(id);
   if(!entry)return {ok:false,reason:'Blueprint is unavailable',fee:null,unmetRequirements:null};
   const p=park?.progression,fee=entry.fee;
   const unmetRequirements=R.unmet(entry.rule,p);
   const acquired=p?.acquiredBlueprints?.includes(id)??false;
   const discovered=p?.completedResearch?.includes(id)??false;
   const reason=acquired?'Blueprint already acquired':!discovered?'Discover this design first':
    unmetRequirements?'Purchase requirements unmet':!Number.isFinite(park?.cash)||park.cash<fee?'Insufficient funds':'Ready to acquire';
   return {ok:reason==='Ready to acquire',reason,fee,unmetRequirements,acquired,discovered};
  }
  function acquire(park,id){
   if(!park||typeof park!=='object')return {ok:false,reason:'No active park'};
   const progress=normalize(park.progression);
   const result=status({cash:park.cash,progression:progress},id);
   if(!result.ok)return result;
   const updated=normalize({...progress,acquiredBlueprints:[...(progress.acquiredBlueprints??[]),id]});
   // Compute and validate everything before publishing the two state changes.
   Finance.change(park,'blueprints',-result.fee);park.progression=updated;
   return {ok:true,id,fee:result.fee,reason:'Blueprint acquired'};
  }
  return {status,acquire};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkBlueprintAcquisition;
