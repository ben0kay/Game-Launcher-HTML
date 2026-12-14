'use strict';
const ParkVisualRegistry=(()=>{
 function create(items,...families){
  const builders=Object.create(null);
  for(const family of families)for(const [key,visual] of Object.entries(family)){
   if(!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(key)||['constructor','prototype'].includes(key))throw new Error('Invalid park visual key: '+key);
   if(Object.hasOwn(builders,key))throw new Error('Duplicate park visual: '+key);
   if(typeof visual?.build!=='function'||
      (visual.ground!==undefined&&!['frontage','authored'].includes(visual.ground))||
      ['preview','ghost','effect'].some(name=>visual[name]!==undefined&&typeof visual[name]!=='function')||
      (visual.motion&&(typeof visual.motion.draw!=='function'||
       ['prepare','build'].some(name=>visual.motion[name]!==undefined&&typeof visual.motion[name]!=='function')))){
    throw new Error('Invalid park visual: '+key);
   }
   builders[key]=visual;
  }
  const visuals=Object.create(null);
  for(const item of Object.values(items)){
   const key=item.capabilities?.model??item.id;
   if(Object.hasOwn(builders,key))visuals[item.id]=builders[key];
   else if(item.capabilities?.model!==undefined||item.capabilities?.placement!=='landPurchase'){
    throw new Error('Missing park visual "'+key+'" for '+item.id);
   }
  }
  return visuals;
 }
 function prepare(visuals,items,upload){
  const prepared=new Set();
  for(const [id,visual] of Object.entries(visuals)){
   if(!visual.motion?.prepare||prepared.has(visual))continue;
   visual.motion.prepare(upload,items[id]);
   prepared.add(visual);
  }
 }
 return {create,prepare};
})();
if(typeof module!=='undefined')module.exports=ParkVisualRegistry;
