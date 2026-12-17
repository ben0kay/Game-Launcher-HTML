'use strict';

const ParkActivityPlanner=(()=>{
 const parkStages=new Set(['arriving','wandering','leaving','outside','gone']);
 const optionalHooks=['eligible','advance','tick','onDeparture','departureService','route','publicRoute','canContinue','thought','needsProfile'];
 function create(){
  const providers=new Map(),stages=new Map(),thoughts=new Map();
  let decisions=[],updates=[],thoughtOrder=[];
  function register(provider){
   if(typeof provider?.id!=='string'||!provider.id.trim()||providers.has(provider.id))
    throw new Error('Duplicate or missing activity provider ID');
   if(!Number.isFinite(provider.priority)||typeof provider.tryStart!=='function')
    throw new Error('Activity provider requires a priority and start handler');
   if(provider.managedStages!==undefined&&!Array.isArray(provider.managedStages))
    throw new Error('Activity provider managedStages must be an array');
   const owned=[...(provider.managedStages??[])];
   if(provider.headingStage!==undefined)owned.unshift(provider.headingStage);
   if(owned.some(stage=>typeof stage!=='string'||!stage.trim()))
    throw new Error('Invalid activity provider stage');
   if(new Set(owned).size!==owned.length||owned.some(stage=>stages.has(stage)||parkStages.has(stage)))
    throw new Error('Activity provider stage is already registered');
   for(const hook of optionalHooks){
    if(provider[hook]!==undefined&&typeof provider[hook]!=='function')throw new Error('Invalid activity hook: '+hook);
   }
   for(const priority of ['tickPriority','thoughtPriority','skipPrioritiesThrough']){
    if(provider[priority]!==undefined&&!Number.isFinite(provider[priority]))throw new Error('Invalid activity priority: '+priority);
   }
   const labels=Object.entries(provider.thoughts??{});
   for(const [id,display] of labels){
    if(thoughts.has(id)||!id.trim()||!['icon','label','color'].every(key=>typeof display?.[key]==='string'))
     throw new Error('Invalid or duplicate activity thought: '+id);
   }
   providers.set(provider.id,provider);
   for(const stage of owned)stages.set(stage,provider);
   for(const [id,display] of labels)thoughts.set(id,display);
   decisions=[...providers.values()].sort((a,b)=>a.priority-b.priority);
   updates=[...providers.values()].filter(p=>p.tick).sort((a,b)=>(a.tickPriority??a.priority)-(b.tickPriority??b.priority));
   thoughtOrder=[...providers.values()].filter(p=>p.thought).sort((a,b)=>(a.thoughtPriority??a.priority)-(b.thoughtPriority??b.priority));
  }
  function seek(guest,after=-Infinity,mechanics){
   mechanics?.count('visitor.destination-decisions');
   for(const provider of decisions){
    if(guest.stage!=='wandering')return false;
    if(!(provider.priority>after))continue;
    mechanics?.count('visitor.provider-candidates');
    if((!provider.eligible||provider.eligible(guest))&&provider.tryStart(guest))return true;
   }
   return false;
  }
  function thought(guest){
   const active=stages.get(guest.stage);
   for(const provider of thoughtOrder){
    const result=provider.thought(guest,provider===active);
    if(result)return result;
   }
   return null;
  }
  function tick(dt,open=true,mechanics){for(const provider of updates){const mark=mechanics?.mark();provider.tick(dt,open);if(mechanics)mechanics.end('visitor.activity-'+provider.id,mark);}}
  return {register,seek,tick,thought,thoughtInfo:id=>thoughts.get(id),forStage:stage=>stages.get(stage)};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkActivityPlanner;
