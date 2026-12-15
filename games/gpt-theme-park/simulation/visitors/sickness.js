'use strict';
// Only susceptible visitors completing eligible rides create delayed events.
// No population scan, medical dispatch, wall-clock timer or shared RNG.
const ParkVisitorSickness=(()=>{
 const stage='motionSickness',trait='motion-sickness-prone';
 const risks=Object.freeze({thrill:.5,gentle:.05,scenic:.05,children:.05});
 const defaults=Object.freeze({maxDelay:10,holdSeconds:2,moodPenalty:5,seed:0x5349434b});
 function risk(asset){
  const group=asset?.catalogueGroup;
  if(Object.hasOwn(risks,group))return risks[group];
  if(group!==undefined)return 0;
  // Save-only ride assets may lack catalogue metadata; use their authored appeal.
  for(const id of Object.keys(risks))if(asset?.ride?.appeal?.includes(id))return risks[id];
  return 0;
 }
 const eligibleRide=asset=>risk(asset)>0;
 function create({model,mess,network,applyMood,canHold=()=>true,random}){
  let state=defaults.seed,clock=0;
  const roll=random??(()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;});
  const events=new Map();
  function cancel(g){
   if(!events.delete(g))return false;
   delete g.sicknessPending;delete g.sicknessProgress;
   if(g.stage===stage){g.stage='wandering';g.thought='curious';g.thinkIn=0;}
   return true;
  }
  function rideCompleted(g,asset){
   if(g.spawnTraits?.[trait]!==true||!g.inside||g.stage!=='wandering'||g.departureReason||events.has(g))return false;
   const chance=risk(asset);if(!chance)return false;
   events.set(g,{due:clock+roll()*defaults.maxDelay,active:false,chance});
   g.sicknessPending=true;
   return true;
  }
  function physicalTile(g){
   const x=Math.floor(g.x/model.TILE),z=Math.floor(g.z/model.TILE),net=network();
   if(!Number.isFinite(x)||!Number.isFinite(z)||!model.inside(x,z))return null;
   const key=model.tileKey({x,z});
   return net.paths.has(key)&&net.distance[key]>=0?key:null;
  }
  function advance(dt){
   if(!(dt>0))return;
   clock+=dt;
   for(const [g,event] of events){
    if(!g.inside||g.departureReason||!canHold(g)||g.stage!==(event.active?stage:'wandering')){
     cancel(g);continue;
    }
    if(clock+1e-9<event.due){if(event.active)g.sicknessProgress=Math.max(0,Math.min(1,1-(event.due-clock)/defaults.holdSeconds));continue;}
    if(event.active){cancel(g);continue;}
    const sick=roll()<event.chance,tile=sick?physicalTile(g):null;
    if(!sick||tile===null){cancel(g);continue;}
    delete g.sicknessPending;
    applyMood(g,-defaults.moodPenalty);
    mess.place('vomit',tile,g.id);
    g.sicknessProgress=0;g.stage=stage;g.thought='motionSickness';
    event.active=true;event.due=clock+defaults.holdSeconds;
   }
  }
  const activity={id:'motion-sickness',priority:1000,managedStages:[stage],tryStart:()=>false,
   needsProfile:()=> 'waiting'};
  return {rideCompleted,advance,cancel,activity,get pendingCount(){return events.size;}};
 }
 return {create,defaults,risks,risk,stage,trait,eligibleRide};
})();
if(typeof module!=='undefined')module.exports=ParkVisitorSickness;
