'use strict';
(function(root,factory){const common=typeof module==='object'&&module.exports,api=factory(common?require('./model.js'):root.NexusStatusModel,common?require('./adapters.js'):root.NexusStatusAdapters);if(common)module.exports=api;else root.NexusStatusEngine=api})(globalThis,function(M,A){
 // Transport-independent engine. STATUS-03 will supply actual fetched responses.
 function create(registry,{staleAfter=M.maxAge}={}){
  if(!Number.isSafeInteger(staleAfter)||staleAfter<=0)throw Error('Invalid freshness window');
  const readings=new Map(),failures=new Map();
  function ingest(serviceId,payload,observedAt){
   const service=registry.byId(serviceId);if(!service||service.adapterId==='official-link'||!M.stamp(observedAt))return false;
   if(observedAt<(readings.get(serviceId)?.observedAt??-1)||observedAt<(failures.get(serviceId)??-1))return false;
   const value=A.byId(service.adapterId).normalize(service,payload,observedAt);
   if(!value){failures.set(serviceId,observedAt);return false}
   readings.set(serviceId,value);failures.delete(serviceId);return true;
  }
  function fail(serviceId,observedAt){
   if(!registry.byId(serviceId)||!M.stamp(observedAt)||observedAt<(readings.get(serviceId)?.observedAt??-1)||observedAt<(failures.get(serviceId)??-1))return false;
   failures.set(serviceId,observedAt);return true;
  }
  function snapshot(now=Date.now()){
   const rows=registry.services.map(service=>Object.freeze({...service,...M.effective(service,readings.get(service.id),{now,staleAfter,failure:failures.has(service.id)})}));
   return Object.freeze({version:1,generatedAt:now,rows:Object.freeze(rows),counts:Object.freeze(M.totals(rows))});
  }
  return Object.freeze({ingest,fail,snapshot});
 }
 return Object.freeze({create});
});
