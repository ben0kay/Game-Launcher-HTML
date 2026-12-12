'use strict';

const ParkProgression=(()=>{
 const R=typeof ParkRequirements!=='undefined'?ParkRequirements:require('./requirements.js');
 const Work=typeof ParkResearchWork!=='undefined'?ParkResearchWork:require('./research-work.js');
 const Blueprints=typeof ParkBlueprintAcquisition!=='undefined'?ParkBlueprintAcquisition:require('./blueprint-acquisition.js');
 const fields={research:'completedResearch',milestone:'achievedMilestones'};
 const requiredStarterAssets=['recruitment','research_centre'];

 function create(items,definitions){
  const known={research:new Set(Object.keys(definitions.research)),milestone:new Set(Object.keys(definitions.milestone))};
  const prerequisites=new Map(),assetRules=new Map(),selectableFields=new Set();
  for(const kind of Object.keys(fields)){
   for(const id of known[kind]){
    if(!/^[a-z][a-z0-9_]*$/.test(id))throw new Error('Invalid '+kind+' ID: '+id);
    const definition=definitions[kind][id];
    if(kind==='research'&&definitions.fields){
     if(!Object.hasOwn(definitions.fields,definition.field))throw new Error('Unknown research field for '+id);
     selectableFields.add(definition.field);
    }
    const ref=kind+':'+id,rule=definition.prerequisites;
    prerequisites.set(ref,rule===undefined?null:R.compile(rule,known,ref));
   }
  }
  if(selectableFields.size)selectableFields.add('all');
  const visiting=new Set(),validated=new Set();
  function visit(ref){
   if(visiting.has(ref))throw new Error('Circular progression prerequisite: '+ref);
   if(validated.has(ref))return;
   visiting.add(ref);
   for(const dependency of R.references(prerequisites.get(ref)))visit(dependency.replace(/^blueprint:/,'research:'));
   visiting.delete(ref);
   validated.add(ref);
  }
  for(const ref of prerequisites.keys())visit(ref);

  for(const item of Object.values(items)){
   if(item.unlockRequirements===undefined)continue;
   const rule=R.compile(item.unlockRequirements,known,item.id);
   if(!R.references(rule).length)continue;
   if(item.recruitment||requiredStarterAssets.includes(item.id))throw new Error('Starter facility must remain available: '+item.id);
   assetRules.set(item.id,rule);
  }

  function normalize(raw){
   const progress={completedResearch:[],achievedMilestones:[],grantedAssets:[]};
   for(const [kind,field] of Object.entries(fields)){
    if(Array.isArray(raw?.[field]))progress[field]=[...new Set(raw[field].filter(id=>known[kind].has(id)))];
   }
   if(Array.isArray(raw?.acquiredBlueprints)){
    const acquired=[...new Set(raw.acquiredBlueprints.filter(id=>progress.completedResearch.includes(id)))];
    if(acquired.length)progress.acquiredBlueprints=acquired;
   }
   if(Array.isArray(raw?.unreadResearch)){
    const unread=[...new Set(raw.unreadResearch.filter(id=>progress.completedResearch.includes(id)))];
    if(unread.length)progress.unreadResearch=unread;
   }
   const work=Work.normalize(raw?.researchWork,definitions.research,progress.completedResearch);
   if(work)progress.researchWork=work;
   const grants=new Set(Array.isArray(raw?.grantedAssets)?raw.grantedAssets.filter(id=>typeof id==='string'&&Object.hasOwn(items,id)):[]);
   for(const [id,rule] of assetRules)if(!R.unmet(rule,progress))grants.add(id);
   progress.grantedAssets=[...grants];
   if(selectableFields.has(raw?.researchField))progress.researchField=raw.researchField;
   return progress;
  }

  function assetStatus(progress,id){
   if(!Object.hasOwn(items,id))return {available:false,unmetRequirements:null};
   const pending=progress?.grantedAssets?.includes(id)?null:R.unmet(assetRules.get(id),progress);
   return {available:pending===null,unmetRequirements:pending};
  }

  function placementLock(progress,id){
   if(!assetRules.has(id))return null;
   const status=assetStatus(progress,id);
   return status.available?null:{ok:false,reason:'Asset is locked',unmetRequirements:status.unmetRequirements};
  }

  function prerequisiteStatus(progress,kind,id){
   const ref=typeof kind==='string'&&typeof id==='string'?kind+':'+id:null;
   if(!prerequisites.has(ref))return {available:false,unmetRequirements:null};
   const pending=R.unmet(prerequisites.get(ref),progress);
   return {available:pending===null,unmetRequirements:pending};
  }

  function record(park,kind,id){
   const progress=normalize(park.progression);
   if(!prerequisiteStatus(progress,kind,id).available)return false;
   const completed=progress[fields[kind]];
   if(completed.includes(id))return false;
   completed.push(id);
   park.progression=normalize(progress);
   return true;
  }

  function selectField(park,id){
   if(!selectableFields.has(id))return false;
   const progress=park.progression??normalize();
   if(progress.researchField!==id)park.progression={...progress,researchField:id};
   return true;
  }

  const blueprints=Blueprints.create(definitions.research,known,normalize);
  return {normalize,assetStatus,placementLock,prerequisiteStatus,record,selectField,blueprintAvailability:blueprints.status,acquireBlueprint:blueprints.acquire};
 }
 return {create};
})();

if(typeof module!=='undefined')module.exports=ParkProgression;
