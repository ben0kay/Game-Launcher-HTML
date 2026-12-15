'use strict';

const ParkResearchView=(()=>{
 const Requirements=typeof ParkRequirements!=='undefined'?ParkRequirements:require('./requirements.js');

 function create(definitions,model){
  const known={research:new Set(Object.keys(definitions.research)),milestone:new Set(Object.keys(definitions.milestone))};
  const refs=(rule,label)=>rule===undefined?[]:Requirements.references(Requirements.compile(rule,known,label));
  const nodes=new Map(Object.entries(definitions.research).map(([id,d])=>[id,{
   ...d,id,requiresBlueprint:Number.isSafeInteger(d.acquisitionFee)&&d.acquisitionFee>=0,dependencies:refs(d.prerequisites,id),assets:[]
  }]));
  for(const upgrade of model.upgrades?.all??[]){
   const node=nodes.get(upgrade.research??upgrade.blueprint);
   if(!node)continue;
   node.kind='upgrade';
   (node.upgrades??=[]).push({id:upgrade.id,name:upgrade.name,installationCost:upgrade.installation.cost,duration:upgrade.installation.duration});
  }
  // Linked extensions are upgrade discoveries, not new catalogue assets.
  // The placement engine remains authoritative for research eligibility.
  for(const asset of Object.values(model.items)){
   const id=asset.linkedAddon?.research;
   if(!id)continue;
   const node=nodes.get(id);
   if(!node)throw Error('Unknown linked add-on research: '+id);
   node.kind='upgrade';
   (node.addons??=[]).push({id:asset.id,name:asset.name,cost:asset.cost,w:asset.w,h:asset.h,parents:[...asset.linkedAddon.parents]});
   node.previewAssetId??=asset.id;
  }
  function depth(node){
   if(node.depth!==undefined)return node.depth;
   node.depth=Math.max(0,...node.dependencies.filter(ref=>!ref.startsWith('milestone:'))
    .map(ref=>1+depth(nodes.get(ref.split(':')[1]))));
   return node.depth;
  }
  for(const node of nodes.values())depth(node);
  const fields=Object.entries(definitions.fields).map(([id,title])=>({
   id,title,available:[...nodes.values()].some(node=>node.field===id)
  }));
  const publicAssets=model.catalogue?new Set(Object.values(model.catalogue).flatMap(category=>category.ids??[])):null;
  for(const asset of Object.values(model.items)){
   if(publicAssets&&!publicAssets.has(asset.id))continue;
   for(const ref of new Set(refs(asset.unlockRequirements,asset.id))){
    if(!ref.startsWith('milestone:'))nodes.get(ref.split(':')[1]).assets.push(asset.id);
   }
  }

  // Visibility is a presentation rule, not an additional unlock gate.
  const assetRefs=new Map(Object.values(model.items).map(item=>[item.id,refs(item.unlockRequirements,item.id)]));
  const discovered=(park,id)=>park?.progression?.completedResearch?.includes(id)??false;
  function assetHidden(park,id){
   if(park&&model.assetAvailability(park,id).available)return false;
   const research=(assetRefs.get(id)??[]).filter(ref=>!ref.startsWith('milestone:'));
   return research.length>0&&!research.some(ref=>discovered(park,ref.split(':')[1]));
  }
  function label(ref,park){
   const [kind,id]=ref.split(':');
   if(park!==undefined&&kind!=='milestone'&&!discovered(park,id))return 'Unknown research';
   const item=kind==='milestone'?definitions.milestone[id]:nodes.get(id);
   return (item?.title??id)+(kind==='blueprint'?' blueprint':'');
  }
  function describe(rule,park){
   if(typeof rule==='string')return label(rule,park);
   if(!rule)return '';
   const [operator,children]=Array.isArray(rule)?['all',rule]:Object.entries(rule)[0];
   const labels=children.map(child=>describe(child,park));
   return labels.length>1?'('+labels.join(operator==='any'?' or ':' and ')+')':labels[0]??'';
  }
  function snapshot(park,work={}){
   const progress=park.progression;
   const rows=[...nodes.values()].map(node=>{
    const discovered=progress?.completedResearch?.includes(node.id)??false;
    const acquired=node.requiresBlueprint&&((work.acquiredBlueprints??progress?.acquiredBlueprints)?.includes(node.id)??false);
    const {unmetRequirements}=model.progressionPrerequisites(park,'research',node.id);
    const assetLocks=node.assets.flatMap(id=>{
     const {available,unmetRequirements}=model.assetAvailability(park,id);
     return available?[]:[{id,unmetRequirements}];
    });
    const applicationBlocked=!!(assetLocks.length||work.upgradeRequirements?.[node.id]);
    const status=acquired?(applicationBlocked?'acquired-blocked':'available'):
     discovered?(node.requiresBlueprint?'discovered':applicationBlocked?'research-complete-blocked':'available'):work.activeId===node.id?'researching':unmetRequirements?'blocked':'eligible';
    return {...node,status,discovered,acquired,unmetRequirements,assetLocks,upgradeRequirements:work.upgradeRequirements?.[node.id]};
   });
   return {fields,rows,selectedField:progress?.researchField,work};
  }
  return {snapshot,describe,label,assetHidden,dependencies:id=>assetRefs.get(id)??[]};
 }
 return {create};
})();

if(typeof module!=='undefined')module.exports=ParkResearchView;
