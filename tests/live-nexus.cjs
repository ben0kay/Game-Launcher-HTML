'use strict';
// Public HTTP checks only. No credentials, private browser state or production writes.
const assert=require('node:assert/strict');
const {routes}=require('../core/navigation-registry.cjs');
const config=require('../core/site-config.json'),{create}=require('../core/urls.js'),{browserSource}=require('../core/sync-config.cjs'),Entertainment=require('../entertainment/data-model.js');
const urls=create(config),base=urls.pages(),origin=new URL(base).origin;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(url,headers={}){
 const response=await fetch(url,{cache:'no-store',headers,signal:AbortSignal.timeout(15000)});
 assert(response.ok,url+' HTTP '+response.status);
 assert.equal(new URL(response.url).origin,new URL(url).origin,'Unexpected redirect origin');
 return {response,text:await response.text()};
}
async function awaitPublication(){
 let error;
 for(let i=0;i<8;i++){
  try{
   const {text}=await get(urls.pages('core/site-config.js')+'?verify='+Date.now());
   assert.equal(text.trim(),browserSource(config).trim(),'Published configuration differs from checkout');
   return;
  }catch(e){error=e;if(i<7)await sleep(10000);}
 }
 throw error;
}
async function run(){
 await awaitPublication();
 const pages=[...new Set(['',...Object.keys(routes),'games/gpt-theme-park.html','games/gpt-theme-hospital.html','games/gpt-starfall/index.html','games/deadgrid-gpt/index.html'])];
 const consumers=new Set(['index.html','news.html','news-local.html','news-space.html','entertainment.html','arcade.html']);
 for(let i=0;i<pages.length;i+=5)await Promise.all(pages.slice(i,i+5).map(async file=>{
  const url=urls.pages(file),{response,text}=await get(url);
  assert(new URL(response.url).pathname.startsWith(new URL(base).pathname),file+' escaped canonical prefix');
  assert(/<html\b/i.test(text),file+' is not HTML');
  if(Object.hasOwn(routes,file)||file==='')assert(text.includes('portal-nav'),file+' missing portal navigation');
  if(consumers.has(file)){
   assert(text.includes('core/site-config.js?v=2')&&text.includes('core/urls.js?v=1'),file+' missing canonical script wiring');
   const pageLinks=[...text.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map(x=>x[1]).filter(x=>!/^https?:|^\/\//i.test(x));
   assert(pageLinks.includes('core/site-config.js?v=2'),file+' missing config');
  }
  if(file===''||file==='index.html')assert(text.includes('href="'+urls.commits()+'"'),'Home history anchor stale');
  if(file==='nexus-roadmap.html')assert(text.includes('href="'+urls.repositoryFile('AGENTS.md')+'"'),'Contributor anchor stale');
  console.log('PASS '+(file||'canonical homepage'));
 }));
 const assets=['core/site-config.js?v=2','core/urls.js?v=1','portal-header.css?v=core05','core/themes.css?v=1'];
 await Promise.all(assets.map(async file=>{const {text}=await get(new URL(file,base).href);assert(text.length>0&&!/^\s*<!doctype html/i.test(text),file+' missing asset');console.log('PASS '+file);}));
 for(const service of ['news','entertainment']){
  const {response,text}=await get(urls.data(service,'latest.json')+'?verify='+Date.now(),{Origin:origin});
  const cors=response.headers.get('access-control-allow-origin');assert(cors==='*'||cors===origin,service+' missing browser CORS permission');
  const snapshot=JSON.parse(text),age=Date.now()-Date.parse(snapshot.generatedAt);
  assert(Number.isFinite(age)&&age>=-300000&&age<86400000,service+' snapshot older than 24h or invalid');
  if(service==='news')assert(Array.isArray(snapshot.articles)&&snapshot.articles.length>0,'No news articles');
  else assert(Entertainment.valid(snapshot),'Invalid entertainment schema');
  console.log('PASS '+service+' snapshot '+snapshot.generatedAt+(service==='news'?' articles='+snapshot.articles.length:' statuses='+Object.entries(snapshot.feeds).map(([k,v])=>k+':'+v.status).join(',')));
 }
 console.log('Public HTTP route, canonical configuration, selected asset and raw data checks passed. Live interactions and native device storage are not covered.');
}
if(require.main===module)run().catch(e=>{console.error(e.message);process.exitCode=1});
