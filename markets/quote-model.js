'use strict';
// Future licensed native feeds share this validated, bounded, in-memory contract.
// No raw feed is enabled in MARKET-02; display-only providers cannot supply records.
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./instruments.js'):root.NexusMarketInstruments);if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusMarketQuotes=api})(typeof globalThis!=='undefined'?globalThis:this,function(instruments){
 const VERSION=1,MAX=256,MAX_FUTURE=5*60*1000;
 const validTime=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(s)&&Number.isFinite(Date.parse(s));
 function normalize(record,provider,now=Date.now()){
  if(!provider||provider.mode!=='native' ||provider.redistributionAuthorized!==true||typeof provider.id!=='string'||!provider.id)throw Error('Native quote provider not authorized');
  const i=instruments.get(record?.id);if(!i||record.version!==VERSION||record.provider!==provider.id||record.currency!==i.currency||!Number.isFinite(record.price)||record.price<=0||!validTime(record.asOf)||!validTime(record.receivedAt)||!['delayed','end-of-day','real-time','unknown'].includes(record.delay))throw Error('Invalid quote');
  const asOf=Date.parse(record.asOf),received=Date.parse(record.receivedAt);
  if(asOf>received||received>now+MAX_FUTURE)throw Error('Invalid quote chronology');
  return Object.freeze({version:VERSION,id:i.id,provider:provider.id,currency:i.currency,price:record.price,asOf:record.asOf,receivedAt:record.receivedAt,delay:record.delay});
 }
 function cache(provider,{maxAgeMs=36*60*60*1000}={}){
  if(!Number.isFinite(maxAgeMs)||maxAgeMs<=0)throw Error('Invalid freshness threshold');
  const entries=new Map();
  return Object.freeze({put(record,now=Date.now()){const q=normalize(record,provider,now),prior=entries.get(q.id);if(prior&&Date.parse(q.asOf)<Date.parse(prior.asOf))return prior;if(prior&&Date.parse(q.asOf)===Date.parse(prior.asOf)&&Date.parse(q.receivedAt)<Date.parse(prior.receivedAt))return prior;entries.delete(q.id);entries.set(q.id,q);if(entries.size>MAX)entries.delete(entries.keys().next().value);return q},get(id,now=Date.now()){const quote=entries.get(id)||null;return {quote,status:!quote?'unavailable':now-Date.parse(quote.asOf)>maxAgeMs?'stale':'available'} }});
 }
 return Object.freeze({VERSION,normalize,cache});
});
