'use strict';

// Pure shared building readiness; the owning provider still controls admission,
// reservations, cancellation, work completion and safe exit.
const ParkOperationalState=(()=>{
 const shutdownReasons=Object.freeze(['manual','breakdown','hazard']);
 const reasonNames=Object.freeze([...shutdownReasons,'retrofit','configuration','maintenance','sanitation']);
 const MANUAL=1,BREAKDOWN=2,HAZARD=4,RETROFIT=8,CONFIGURATION=16,MAINTENANCE=32,SANITATION=64;
 function create({constructing,implicitBreakdown}){
  function mask(b){
   if(!b)return 0;
   return (b.open===false?MANUAL:0)|(b.breakdown===true||implicitBreakdown(b)?BREAKDOWN:0)|
    (b.hazard===true?HAZARD:0)|(b.upgradeWork?RETROFIT:0)|(b.pendingConfiguration?CONFIGURATION:0)|(b.maintenance===true?MAINTENANCE:0)|(b.sanitationClosed===true?SANITATION:0);
  }
  function reasonsFor(bits){
   const result=[];
   for(let i=0;i<reasonNames.length;i++)if(bits&(1<<i))result.push(reasonNames[i]);
   return result;
  }
  const isDown=b=>mask(b)!==0;
  const downReasons=b=>reasonsFor(mask(b));
  const hasBreakdown=b=>!!(mask(b)&BREAKDOWN);
  // Some providers cache construction readiness with their network setup.
  // Keep that refresh boundary for those callers.
  function available(b,ready=true,constructionChecked=false){
   return !!b&&!!ready&&mask(b)===0&&(constructionChecked||!constructing(b));
  }
  const closing=(bits,operation)=>!!(operation?.closing||operation?.evacuating||
   (bits&&(operation?.queue?.length||operation?.riders?.length)));
  function label(b,bits,operation,underConstruction,isClosing){
   if(isClosing)return 'closing';
   if(operation?.broken||(bits&BREAKDOWN))return 'broken';
   if(bits&HAZARD)return 'hazard';
   if(bits&RETROFIT)return 'retrofit';
   if(bits&(MANUAL|CONFIGURATION|MAINTENANCE|SANITATION))return 'closed';
   if(underConstruction)return 'construction';
   if(operation&&!operation.ready)return 'setup';
   return 'active';
  }
  // Keep the old inspector status precedence and semantics, even for conflicting
  // flags. New descriptor-only checks never alter this compatibility facade.
  function buildingState(b,operation){
   const bits=mask(b);
   return label(b,bits,operation,constructing(b),!!(operation?.evacuating||
    (bits&&(operation?.queue?.length||operation?.riders?.length))));
  }
  function resolve(b,inputs={}){
   const bits=mask(b),underConstruction=constructing(b),isClosing=closing(bits,inputs);
   const connected=typeof inputs.connected==='boolean'?inputs.connected:null;
   const checks=inputs.checks??{},failedChecks=[];
   for(const [id,passed] of Object.entries(checks)){
    if(typeof passed!=='boolean')throw new TypeError('Operational check must be boolean: '+id);
    if(!passed)failedChecks.push(id);
   }
   const ready=!!b&&!underConstruction&&connected!==false&&inputs.ready!==false&&!failedChecks.length;
   const reasons=reasonsFor(bits),blockers=reasons.slice();
   if(!b)blockers.push('missing');
   if(underConstruction)blockers.push('construction');
   if(connected===false)blockers.push('access');
   if(inputs.ready===false)blockers.push('setup');
   if(isClosing)blockers.push('closing');
   if(inputs.broken&&!(bits&BREAKDOWN))blockers.push('provider-breakdown');
   for(const id of failedChecks)blockers.push('check:'+id);
   if(inputs.admissionAllowed===false)blockers.push('provider-admission');
   return {
    state:label(b,bits,{ready,broken:inputs.broken},underConstruction,isClosing),
    constructing:underConstruction,down:bits!==0,downReasons:reasons,connected,ready,closing:isClosing,
    available:ready&&!bits&&!isClosing&&!inputs.broken&&inputs.admissionAllowed!==false,
    blockers,
    // These are independent provider facts. Closure is not a ban on exiting or
    // finishing an already accepted service. Unknown is deliberately null.
    ongoingAllowed:typeof inputs.ongoingAllowed==='boolean'?inputs.ongoingAllowed:null,
    exitAllowed:typeof inputs.exitAllowed==='boolean'?inputs.exitAllowed:null
   };
  }
  return {isDown,downReasons,hasBreakdown,available,buildingState,resolve};
 }
 return {create,shutdownReasons};
})();
if(typeof module!=='undefined')module.exports=ParkOperationalState;
