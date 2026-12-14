'use strict';
const ParkSaveMigrations=(()=>{
 const currentVersion=3;
 // Version 2 queues were ordinary paving. Version 3 added owner and order.
 const migrations=new Map([
  [2,Object.freeze({queue:'plaza'})]
 ]);
 function create(items,layouts){
  // Reuse layout ownership as the single source of legacy move replacements.
  // A historical ID cannot belong to two current assets, or form a chain.
  const replacements=new Map();
  for(const [id,rule] of Object.entries(layouts)){
   if(!rule||typeof rule!=='object'||Array.isArray(rule))throw Error('Invalid asset layout: '+id);
   const {current,legacy}=rule;
   if(!Object.hasOwn(items,id)||!Number.isSafeInteger(current)||current<2||!legacy||typeof legacy!=='object'||Array.isArray(legacy))throw Error('Invalid asset layout: '+id);
   for(const [version,target] of Object.entries(legacy)){
    if(!Number.isSafeInteger(Number(version))||String(Number(version))!==version||Number(version)<1||Number(version)>=current||
       typeof target!=='string'||!Object.hasOwn(items,target)||Object.hasOwn(layouts,target)||items[target].catalogueOrder!==undefined||items[target].catalogueGroup!==undefined||
       (replacements.has(target)&&replacements.get(target)!==id)){
     throw Error('Invalid legacy asset layout: '+id+'@'+version);
    }
    replacements.set(target,id);
   }
  }
  // No replacement for ordinary assets. This is used only for explicit moves.
  const relocationId=id=>replacements.get(id)??id;
  function stamp(build){
   if(Object.hasOwn(layouts,build.id))build.layout=layouts[build.id].current;
   return build;
  }
  function restoreBuilding(raw,version){
   if(!raw||typeof raw.id!=='string'||!Object.hasOwn(items,raw.id))return null;
   const layout=raw.layout===undefined?1:raw.layout;
   if(!Number.isSafeInteger(layout)||layout<1)return null;
   let id=raw.id;
   const rule=Object.hasOwn(layouts,id)?layouts[id]:null;
   if(rule&&layout!==rule.current){
    if(!Object.hasOwn(rule.legacy,layout))return null;
    id=rule.legacy[layout];
   }else if(!rule&&layout!==1)return null;
   for(let from=version;from<currentVersion;from++){
    const aliases=migrations.get(from);
    if(aliases&&Object.hasOwn(aliases,id))id=aliases[id];
   }
   return id===raw.id?raw:{...raw,id};
  }
  return {stamp,restoreBuilding,relocationId};
 }
 const supports=version=>Number.isInteger(version)&&version>=1&&version<=currentVersion;
 return {currentVersion,supports,create};
})();
if(typeof module!=='undefined')module.exports=ParkSaveMigrations;
