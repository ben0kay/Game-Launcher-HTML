'use strict';
(function(root,factory){const common=typeof module==='object'&&module.exports,api=factory(common?require('./model.js'):root.NexusStatusModel,common?require('./adapters.js'):root.NexusStatusAdapters);if(common)module.exports=api;else root.NexusStatusProviders=api})(globalThis,function(M,A){
 const categories=Object.freeze([{id:'ai',label:'AI'},{id:'cloud',label:'Cloud & hosting'},{id:'productivity',label:'Productivity'},{id:'social',label:'Social & messaging'},{id:'gaming',label:'Gaming'}].map(Object.freeze));
 // Official links and candidate adapters only; no endpoint is enabled until STATUS-03.
 const records=[
  {id:'openai',name:'OpenAI',category:'ai',url:'https://status.openai.com/',scope:'ChatGPT, API and other reported services',adapterId:'official-link'},
  {id:'claude',name:'Claude / Anthropic',category:'ai',url:'https://status.claude.com/',scope:'Claude services',adapterId:'statuspage-summary',endpoint:'https://status.claude.com/api/v2/summary.json'},
  {id:'github',name:'GitHub',category:'cloud',url:'https://www.githubstatus.com/',scope:'GitHub platform',adapterId:'statuspage-summary',endpoint:'https://www.githubstatus.com/api/v2/summary.json'},
  {id:'cloudflare',name:'Cloudflare',category:'cloud',url:'https://www.cloudflarestatus.com/',scope:'Cloudflare network and products',adapterId:'statuspage-summary',endpoint:'https://www.cloudflarestatus.com/api/v2/summary.json'},
  {id:'google-cloud',name:'Google Cloud',category:'cloud',url:'https://status.cloud.google.com/',scope:'Google Cloud public service health',adapterId:'official-link'},
  {id:'google-workspace',name:'Google Workspace',category:'productivity',url:'https://www.google.com/appsstatus/dashboard/',scope:'Workspace services',adapterId:'official-link'},
  {id:'meta-business',name:'Meta Business',category:'social',url:'https://metastatus.com/',scope:'Business and developer services, not consumer app availability',adapterId:'official-link'},
  {id:'discord',name:'Discord',category:'social',url:'https://discordstatus.com/',scope:'Discord platform',adapterId:'statuspage-summary',endpoint:'https://discordstatus.com/api/v2/summary.json'},
  {id:'xbox',name:'Xbox Network',category:'gaming',url:'https://support.xbox.com/en-US/xbox-live-status',scope:'Xbox services',adapterId:'official-link'},
  {id:'playstation',name:'PlayStation Network',category:'gaming',url:'https://status.playstation.com/',scope:'PlayStation services',adapterId:'official-link'}
 ];
 function secure(v){return typeof v==='string'&&/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(?:\/[^\s\\]*)?$/i.test(v)}
 function createRegistry(input){
  if(!Array.isArray(input))throw Error('Invalid provider records');
  const byId=new Map();
  for(const p of input){
   if(!p||!M.id(p.id)||byId.has(p.id)||typeof p.name!=='string'||!p.name.trim()||typeof p.scope!=='string'||!p.scope.trim()||!categories.some(c=>c.id===p.category)||!A.byId(p.adapterId)||!secure(p.url))throw Error('Invalid provider '+p?.id);
   if(p.adapterId==='statuspage-summary'&&(!secure(p.endpoint)||p.endpoint!==p.url+'api/v2/summary.json'))throw Error('Invalid candidate endpoint '+p.id);
   if(p.adapterId==='official-link'&&p.endpoint!=null)throw Error('Link-only provider cannot have an endpoint');
   byId.set(p.id,Object.freeze({id:p.id,name:p.name,category:p.category,url:p.url,scope:p.scope,adapterId:p.adapterId,endpoint:p.endpoint??null}));
  }
  const services=Object.freeze([...byId.values()]);
  return Object.freeze({services,byId:id=>byId.get(id)||null});
 }
 return Object.freeze({categories,createRegistry,...createRegistry(records)});
});
