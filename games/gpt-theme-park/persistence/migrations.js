'use strict';
const ParkSaveMigrations=(()=>{
 const currentVersion=3;
 // Version 2 queues were ordinary paving. Version 3 added owner and order.
 const migrations=new Map([
  [2,Object.freeze({queue:'plaza'})]
 ]);
 function create(items,layouts){
  for(const [id,{current,legacy}] of Object.entries(layouts)){
   if(!Object.hasOwn(items,id)||!Number.isSafeInteger(current)||current<2)throw Error('Invalid asset layout: '+id);
   for(const [version,target] of Object.entries(legacy)){
    if(!Number.isSafeInteger(Number(version))||Number(version)<1||Number(version)>=current||
       !Object.hasOwn(items,target)||Object.hasOwn(layouts,target)||items[target].catalogueOrder!==undefined){
     throw Error('Invalid legacy asset layout: '+id+'@'+version);
    }
   }
  }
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
  return {stamp,restoreBuilding};
 }
 const supports=version=>Number.isInteger(version)&&version>=1&&version<=currentVersion;
 return {currentVersion,supports,create};
})();
if(typeof module!=='undefined')module.exports=ParkSaveMigrations;
