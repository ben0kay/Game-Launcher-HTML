'use strict';
// Opt-in, authoritative gameplay caps. Units and scope are declared per rule.
// Existing saves are not rewritten when a construction limit changes.
const ParkLimits=(()=>{
 const rules=Object.freeze({
  pathSelectionSide:Object.freeze({maximum:64,unit:'tiles per public-path selection side'}),
  rideQueueTiles:Object.freeze({maximum:64,unit:'tiles per ride queue'})
 });
 function rule(id){
  if(!Object.hasOwn(rules,id))throw new Error('Unknown gameplay limit: '+id);
  return rules[id];
 }
 function maximum(id){return rule(id).maximum}
 function remaining(id,current=0){return Math.max(0,maximum(id)-current)}
 function check(id,current=0,additional=0){
  const {maximum:max,unit}=rule(id);
  if(!Number.isSafeInteger(current)||current<0||!Number.isSafeInteger(additional)||additional<0)
   return {ok:false,reason:'Invalid limit count',maximum:max,remaining:0};
  const ok=current+additional<=max;
  return {ok,reason:ok?'':'Maximum '+max+' '+unit,maximum:max,remaining:remaining(id,current)};
 }
 return Object.freeze({rules,maximum,remaining,check});
})();
if(typeof module!=='undefined')module.exports=ParkLimits;
