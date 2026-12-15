'use strict';
const ParkSecurityDefinitions=(()=>{
 const traits=Object.freeze([
  Object.freeze({id:'well-behaved',weight:75,risk:.0004}),
  Object.freeze({id:'generally-well-behaved',weight:20,risk:.002}),
  Object.freeze({id:'occasionally-disruptive',weight:4,risk:.055}),
  Object.freeze({id:'troublemaker',weight:1,risk:.23})
 ]);
 const guardBandRadii=Object.freeze([5,10,15]);
 const policy=Object.freeze({
  checkMinutes:20,referenceVisitMinutes:360,cooldownMinutes:90,incidentMinutes:90,
  maxActive:32,maxHistory:32,witnessRadius:2,maxWitnesses:8,reportChance:.65,
  reportDelayMinutes:2,witnessCooldownMinutes:15,responsePerDispatch:2,routeNodeBudget:4096,
  guardBandRadii,guardBands:Object.freeze([.8,.5,.2]),guardDetectionTiles:5,comfortMinutes:5,witnessDiscomfort:5,witnessMoodPerSeverity:.5,
  seriousSeverity:3,minInterventionMinutes:5,maxInterventionMinutes:15
 });
 function guardInfluence(balance){
  const radii=balance.guardBandRadii??guardBandRadii;
  return {
   'security-deterrence':{radius:radii.at(-1),bands:radii.map((radius,i)=>({radius,strength:balance.guardBands[i]}))},
   'security-detection':{radius:balance.guardDetectionTiles}
  };
 }
 const builtins=Object.freeze([
  {id:'queue-jumping',label:'Queue jumping attempt',severity:1,weight:3,eligible:context=>context.queueAttempt},
  {id:'disruption',label:'Disruptive behaviour',severity:1,weight:5},
  {id:'deliberate-litter',label:'Deliberate littering',severity:1,weight:3,
   eligible:context=>context.guest.stage==='wandering',apply:context=>context.placeLitter()},
  {id:'altercation',label:'Visitor altercation',severity:3,weight:1,
   eligible:context=>!!context.other,participant:context=>context.other}
 ].map(Object.freeze));
 function registry(){
  const definitions=new Map();
  function register(definition){
   const {id,label,severity,weight=0,eligible,apply,participant}=definition;
   if(typeof id!=='string'||!/^[a-z][a-z0-9-]*$/.test(id)||definitions.has(id)||
    typeof label!=='string'||!label.trim()||!Number.isInteger(severity)||severity<1||severity>3||
    !Number.isFinite(weight)||weight<0||[eligible,apply,participant].some(fn=>fn!==undefined&&typeof fn!=='function'))
    throw new TypeError('Invalid security incident definition: '+id);
   definitions.set(id,Object.freeze({...definition,weight}));
  }
  for(const definition of builtins)register(definition);
  return {register,get:id=>definitions.get(id),values:()=>definitions.values(),list:()=>Object.freeze([...definitions.values()])};
 }
 function traitFor(random,profiles=traits){
  let roll=random()*profiles.reduce((sum,profile)=>sum+profile.weight,0);
  for(const profile of profiles){
   roll-=profile.weight;
   if(roll<0)return profile;
  }
  return profiles.at(-1);
 }
 function chance(guest,trait,balance){
  const unhappiness=Math.max(0,75-guest.mood)/75;
  const discomfort=Math.max(guest.hunger,guest.thirst,guest.toilet,100-guest.stamina)/100;
  const frustration=Math.min(1,Math.max(guest.queueWait??0,guest.needWait??0)/30);
  const pressure=.7+.55*unhappiness+.25*guest.boredom/100+.25*frustration+.15*discomfort;
  return Math.min(1,trait.risk*balance.checkMinutes/balance.referenceVisitMinutes*pressure);
 }
 function intervention(severity,stars,balance=policy){
  return Math.max(balance.minInterventionMinutes,Math.min(balance.maxInterventionMinutes,10+2*(severity-1)-(stars-1)*1.25));
 }
 return {traits,policy,guardInfluence,registry,traitFor,chance,intervention};
})();
if(typeof module!=='undefined')module.exports=ParkSecurityDefinitions;
