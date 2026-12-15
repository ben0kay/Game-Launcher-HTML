'use strict';

const ParkUpgradeRegistry=(()=>{
 const R=typeof ParkRequirements!=='undefined'?ParkRequirements:require('./requirements.js');
 const Effects=typeof ParkUpgradeEffects!=='undefined'?ParkUpgradeEffects:require('./upgrade-effects.js');
 const Visuals=typeof ParkUpgradeVisuals!=='undefined'?ParkUpgradeVisuals:require('../../assets/models/upgrade-visuals.js');
 const stable=/^[a-z][a-z0-9_]*$/, key=/^[a-z][a-zA-Z0-9_]*(?:\.[a-z][a-zA-Z0-9_]*)*$/;
 const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null);
 const fail=(id,message)=>{throw Error('Upgrade '+id+': '+message);};
 function shape(value,allowed,id,label){
  if(!record(value)||Object.keys(value).some(k=>!allowed.includes(k)))fail(id,'Invalid '+label);
 }
 function list(value,pattern,id,label){
  if(value===undefined)return Object.freeze([]);
  if(!Array.isArray(value)||Array.from(value).some(v=>typeof v!=='string'||!pattern.test(v))||new Set(value).size!==value.length)
   fail(id,'Invalid or duplicate '+label);
  return Object.freeze([...value]);
 }
 function ownPath(item,path){
  let value=item;
  for(const part of path.split('.')){
   if(value===null||typeof value!=='object'||!Object.hasOwn(value,part))return undefined;
   value=value[part];
  }
  return value;
 }
 // True means a present/enabled trait; other scalar values compare exactly.
 function traitMatches(item,path,expected){
  const value=ownPath(item,path);
  return expected===true?value!==undefined&&value!==null&&value!==false:value===expected;
 }
 function freezeRule(rule){
  if(rule&&!rule.reference){rule.children.forEach(freezeRule);Object.freeze(rule.children);}
  return rule?Object.freeze(rule):null;
 }
 function create(items,progression,definitions){
  if(!record(definitions))throw Error('Invalid upgrade definitions');
  const known={research:new Set(Object.keys(progression.research)),milestone:new Set(Object.keys(progression.milestone))};
  const entries=new Map(),byAsset=new Map(),levels=new Map();
  const assets=Object.entries(items);
  for(const [id,d] of Object.entries(definitions)){
   if(!stable.test(id))fail(id,'Invalid stable ID');
   shape(d,['name','description','research','blueprint','compatibility','requirements','requiresInstalled','exclusiveGroup','family','level','installation','effects'],id,'definition');
   if(typeof d.name!=='string'||!d.name.trim()||typeof d.description!=='string'||!d.description.trim())fail(id,'Missing name or description');
   const usesBlueprint=d.blueprint!==undefined;
   if(usesBlueprint===(d.research!==undefined))fail(id,'Specify exactly one research or blueprint reference');
   const technology=usesBlueprint?d.blueprint:d.research;
   const definition=known.research.has(technology)?progression.research[technology]:null;
   if(usesBlueprint){
    if(!Number.isSafeInteger(definition?.acquisitionFee)||definition.acquisitionFee<0)
     fail(id,'Blueprint must reference purchasable research');
   }else if(!definition||definition.acquisitionFee!==undefined||definition.purchaseRequirements!==undefined)
    fail(id,'Research must reference a discovery without blueprint acquisition');
   shape(d.compatibility,['assets','traits'],id,'compatibility');
   const explicit=list(d.compatibility.assets,stable,id,'asset IDs');
   if(explicit.some(a=>!Object.hasOwn(items,a)))fail(id,'Unknown compatible asset');
   const traits=d.compatibility.traits??{};
   if(!record(traits)||Object.entries(traits).some(([p,v])=>!key.test(p)||p.split('.').some(k=>['constructor','prototype','__proto__'].includes(k))||
    !(typeof v==='boolean'||typeof v==='string'&&v.length>0||Number.isFinite(v))))fail(id,'Invalid compatibility traits');
   const selectors=Object.entries(traits);
   if(!explicit.length&&!selectors.length)fail(id,'Empty compatibility');
   for(const [p,v] of selectors)if(!assets.some(([,a])=>traitMatches(a,p,v)))fail(id,'Unknown or unmatched compatibility trait '+p);
   const compatible=Object.freeze(assets.filter(([a,item])=>explicit.includes(a)||selectors.length>0&&selectors.every(([p,v])=>traitMatches(item,p,v))).map(([a])=>a));
   if(!compatible.length)fail(id,'No compatible assets');
   shape(d.installation,['cost','duration'],id,'installation');
   if(!Number.isSafeInteger(d.installation.cost)||d.installation.cost<0||!Number.isFinite(d.installation.duration)||d.installation.duration<=0)
    fail(id,'Invalid installation cost or duration');
   const required=list(d.requiresInstalled,stable,id,'installed prerequisites');
   if(d.exclusiveGroup!==undefined&&(typeof d.exclusiveGroup!=='string'||!stable.test(d.exclusiveGroup)))fail(id,'Invalid exclusive group');
   if(d.family!==undefined||d.level!==undefined){
    if(typeof d.family!=='string'||!stable.test(d.family)||!Number.isSafeInteger(d.level)||d.level<1)fail(id,'Invalid level or family');
    const levelKey=d.family+':'+d.level;
    if(levels.has(levelKey))fail(id,'Duplicate family level');
    levels.set(levelKey,id);
   }
   const rule=d.requirements===undefined?null:freezeRule(R.compile(d.requirements,known,'upgrade:'+id));
   for(const ref of R.references(rule)){
    if(ref.startsWith('blueprint:')){
     const fee=progression.research[ref.slice(10)].acquisitionFee;
     if(!Number.isSafeInteger(fee)||fee<0)fail(id,'Requirement references non-purchasable blueprint');
    }
   }
   shape(d.effects,['stats','capabilities','visuals'],id,'effects');
   const stats=d.effects.stats??{};
   if(!record(stats)||Object.entries(stats).some(([k,v])=>!key.test(k)||!Number.isFinite(v)))fail(id,'Invalid stat effect');
   const capabilities=list(d.effects.capabilities,key,id,'capability effects');
   const visuals=list(d.effects.visuals,key,id,'visual effects');
   if(!Object.keys(stats).length&&!capabilities.length&&!visuals.length)fail(id,'Empty effects');
   const entry=Object.freeze({id,name:d.name,description:d.description,research:d.research,blueprint:d.blueprint,
    compatibleAssets:compatible,requirements:rule,requiresInstalled:required,
    exclusiveGroup:d.exclusiveGroup,family:d.family,level:d.level,
    installation:Object.freeze({...d.installation}),
    effects:Object.freeze({stats:Object.freeze({...stats}),capabilities,visuals})});
   Effects.validate(entry,items);
   Visuals.validate(entry,items);
   entries.set(id,entry);
   for(const a of compatible){if(!byAsset.has(a))byAsset.set(a,[]);byAsset.get(a).push(entry);}
  }
  // Validate the complete dependency graph, including transitive conflicts and
  // prerequisites that cannot be installed together on any compatible asset.
  const visiting=new Set(),closures=new Map();
  function closure(id){
   if(visiting.has(id))fail(id,'Circular installed prerequisites');
   if(closures.has(id))return closures.get(id);
   const d=entries.get(id);
   if(!d)fail(id,'Unknown installed prerequisite');
   visiting.add(id);
   const dependencies=new Set();
   for(const prerequisite of d.requiresInstalled){
    dependencies.add(prerequisite);
    for(const ancestor of closure(prerequisite))dependencies.add(ancestor);
   }
   visiting.delete(id);closures.set(id,dependencies);
   return dependencies;
  }
  for(const d of entries.values()){
   const dependencies=closure(d.id);
   if(d.level>1){
    const previous=levels.get(d.family+':'+(d.level-1));
    if(!previous||!d.requiresInstalled.includes(previous))fail(d.id,'Previous family level must be a direct prerequisite');
   }
   const groups=new Set();
   for(const entry of [d,...[...dependencies].map(id=>entries.get(id))]){
    if(entry.exclusiveGroup!==undefined){
     if(groups.has(entry.exclusiveGroup))fail(d.id,'Conflicting prerequisite exclusive group');
     groups.add(entry.exclusiveGroup);
    }
   }
   // Every advertised compatible asset must be able to satisfy the whole chain.
   if(d.compatibleAssets.some(a=>[...dependencies].some(id=>!entries.get(id).compatibleAssets.includes(a))))
    fail(d.id,'Installed prerequisite incompatible with an eligible asset');
  }
  const empty=Object.freeze([]);
  for(const values of byAsset.values())Object.freeze(values);
  const all=Object.freeze([...entries.values()]);
  function unlockBlocker(id,progress){
   const d=entries.get(id);
   if(!d||!progress?.completedResearch?.includes(d.research??d.blueprint))return 'undiscovered';
   if(d.blueprint!==undefined&&!progress?.acquiredBlueprints?.includes(d.blueprint))return 'blueprint';
   return null;
  }
  function status(assetId,id,progress,installed=[]){
   const d=entries.get(id);
   if(!d||!d.compatibleAssets.includes(assetId))return {available:false,reason:'incompatible'};
   const ids=new Set(Array.isArray(installed)?installed:[]);
   const blocker=unlockBlocker(id,progress);
   if(blocker==='undiscovered')return {available:false,reason:blocker};
   if(ids.has(id))return {available:false,reason:'installed'};
   if(blocker)return {available:false,reason:blocker};
   const unmet=R.unmet(d.requirements,progress);
   if(unmet)return {available:false,reason:'requirements',unmet};
   const missing=[...closures.get(id)].filter(p=>!ids.has(p));
   if(missing.length)return {available:false,reason:'prerequisites',missing};
   if(d.exclusiveGroup!==undefined&&[...ids].some(p=>entries.get(p)?.exclusiveGroup===d.exclusiveGroup))
    return {available:false,reason:'exclusive'};
   return {available:true,reason:'available'};
  }
  return Object.freeze({all,get:id=>entries.get(id),forAsset:id=>byAsset.get(id)??empty,status,unlockBlocker});
 }
 return Object.freeze({create});
})();

if(typeof module!=='undefined')module.exports=ParkUpgradeRegistry;
