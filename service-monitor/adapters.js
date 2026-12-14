'use strict';
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./model.js'):root.NexusStatusModel);if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusStatusAdapters=api})(globalThis,function(M){
 const indicator=Object.freeze({none:'operational',minor:'degraded',major:'partial-outage',critical:'major-outage',maintenance:'maintenance'});
 function statuspage(service,payload,observedAt){
  if(!payload||typeof payload.status!=='object'||payload.status===null||typeof payload.status.indicator!=='string')return null;
  const updated=typeof payload.page?.updated_at==='string'?Date.parse(payload.page.updated_at):NaN;
  return M.reading({serviceId:service.id,adapterId:'statuspage-summary',status:Object.hasOwn(indicator,payload.status.indicator)?indicator[payload.status.indicator]:'unknown',observedAt,sourceUpdatedAt:M.stamp(updated)?updated:null,description:payload.status.description});
 }
 const adapters=Object.freeze([
  Object.freeze({id:'statuspage-summary',normalize:statuspage}),
  Object.freeze({id:'official-link',normalize:()=>null})
 ]);
 return Object.freeze({all:adapters,byId:id=>adapters.find(a=>a.id===id)||null});
});
