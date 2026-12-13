'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const cases=[{file:'kitchen-sw.js',id:'kitchen',legacy:'bens-kitchen-offline-v12',scope:'recipes.html',worker:'kitchen-sw.js'},{file:'games/gpt-theme-park/park-sw.js',id:'theme-park',legacy:'gpt-theme-park-offline-v0.5.224',scope:'games/gpt-theme-park/',worker:'games/gpt-theme-park/park-sw.js'}];
const origin='https://ben0kay.github.io/',prefixes=['Game-Launcher-HTML/','Nexus/'];
(async()=>{
 for(const c of cases){
  const all=new Set([c.legacy,'unrelated-cache']),deleted=[],created=[];
  const prior=prefixes.map(p=>'nexus-pwa:'+c.id+':'+encodeURIComponent(origin+p+c.scope)+':old');
  prior.forEach(n=>all.add(n));
  for(let i=0;i<prefixes.length;i++){
   const scope=origin+prefixes[i]+c.scope,handlers=new Map();
   const context={URL,Request,Response,self:{location:{href:origin+prefixes[i]+c.worker},registration:{scope},clients:{claim:async()=>{}},skipWaiting:async()=>{},addEventListener:(n,f)=>handlers.set(n,f)},caches:{open:async n=>{all.add(n);created.push(n);return {addAll:async()=>{},add:async()=>{}}},keys:async()=>[...all],delete:async n=>{deleted.push(n);all.delete(n)}}};
   vm.runInNewContext(read(c.file),context);for(const n of ['install','activate']){let task;handlers.get(n)({waitUntil:p=>{task=p}});await task;}
   assert(all.has(c.legacy),'legacy cache preserved');assert(all.has('unrelated-cache'));assert(!all.has(prior[i]),'only own previous scope removed');
   if(i===0)assert(all.has(prior[1]));else assert(all.has(created[0]),'other active scope survives');
  }
  assert.notEqual(created[0],created[1]);assert.deepEqual(deleted,prior);assert(created.every(n=>!n.startsWith(c.legacy.split(/v\d/)[0])));
 }
 console.log('Both offline workers use independent scope caches; legacy and unrelated caches preserved');
})().catch(e=>{console.error(e);process.exitCode=1});
