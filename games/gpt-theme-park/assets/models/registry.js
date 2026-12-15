'use strict';
const ParkVisualRegistry=(()=>{
 function validImmersive(detail){
  const validLayer=layer=>typeof layer?.build==='function'&&
   ['pose','visible','variant'].every(key=>layer[key]===undefined||typeof layer[key]==='function')&&
   (layer.rest===undefined||typeof layer.rest==='boolean')&&
   (layer.sharedMesh===undefined||typeof layer.sharedMesh==='boolean')&&
   (layer.anchor===undefined||['x','y','z'].every(key=>Number.isFinite(layer.anchor?.[key])));
  return Number.isFinite(detail?.bounds?.height)&&Number.isFinite(detail.bounds.radius)&&detail.bounds.radius>0&&
   (detail.static!==undefined||detail.animated!==undefined||detail.attachments?.length>0)&&
   (detail.static===undefined||validLayer(detail.static))&&
   (detail.animated===undefined||validLayer(detail.animated))&&
   (detail.attachments===undefined||(Array.isArray(detail.attachments)&&detail.attachments.length<=10&&detail.attachments.every(validLayer)))&&
   ['visible','elevation','demo'].every(key=>detail[key]===undefined||typeof detail[key]==='function');
 }
 // A named motion source must be backed by the corresponding existing provider.
 const motionSourceFields=Object.freeze({ride:'ride',service:'service',carnival:'carnival','security-camera':'securityCamera'});
 function create(items,...families){
  const builders=Object.create(null);
  for(const family of families)for(const [key,visual] of Object.entries(family)){
   if(!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(key)||['constructor','prototype'].includes(key))throw new Error('Invalid park visual key: '+key);
   if(Object.hasOwn(builders,key))throw new Error('Duplicate park visual: '+key);
   if(typeof visual?.build!=='function'||
      (visual.ground!==undefined&&!['frontage','authored'].includes(visual.ground))||
      ['preview','ghost','effect'].some(name=>visual[name]!==undefined&&typeof visual[name]!=='function')||
      (visual.immersive!==undefined&&!validImmersive(visual.immersive))||
      (visual.motion!==undefined&&(!visual.motion||typeof visual.motion.draw!=='function'||
       (visual.motion.source!==undefined&&!Object.hasOwn(motionSourceFields,visual.motion.source))||
       ['prepare','build'].some(name=>visual.motion[name]!==undefined&&typeof visual.motion[name]!=='function')))){
    throw new Error('Invalid park visual: '+key);
   }
   builders[key]=visual;
  }
  const visuals=Object.create(null);
  for(const item of Object.values(items)){
   const key=item.capabilities?.model??item.id;
   if(Object.hasOwn(builders,key)){
    const visual=builders[key],source=visual.motion?.source??'ride';
    if(visual.motion&&!item[motionSourceFields[source]])throw Error('Missing motion provider '+source+' for '+item.id);
    visuals[item.id]=visual;
   }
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
