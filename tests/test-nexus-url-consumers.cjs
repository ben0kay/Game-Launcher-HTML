'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{execFileSync}=require('node:child_process');
const config=require('../core/site-config.json'),{create}=require('../core/urls.js'),{renderStaticLink,staticLinks}=require('../core/sync-config.cjs');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const pairs={'index.html':['nexus-dashboard.js'],'news.html':['news/map-layers.js','news/station.js'],'news-local.html':['news/map-layers.js'],'news-space.html':['news/map-layers.js'],'entertainment.html':['entertainment/hub.js'],'arcade.html':['arcade/app.js']};
for(const [page,scripts] of Object.entries(pairs)){
 const html=read(page),a='<script src="core/site-config.js?v=2" defer></script>',b='<script src="core/urls.js?v=1" defer></script>';
 assert.equal(html.split(a).length,2,page);assert.equal(html.split(b).length,2,page);assert(html.indexOf(a)<html.indexOf(b),page);
 for(const file of scripts){assert(html.indexOf(b)<html.indexOf(file+'?v='+(file==='nexus-dashboard.js'?'org03':file==='entertainment/hub.js'?'ent07fix1':'mig03')),page);new vm.Script(read(file));}
}
const urls=create(config),renamed={...config,repository:config.repository==='Nexus'?'Game-Launcher-HTML':'Nexus'};
for(const [file,key] of Object.entries(staticLinks)){
 const html=read(file);assert.equal(renderStaticLink(file,html,config),html);
 const changed=renderStaticLink(file,html,renamed),next=create(renamed);
 assert(changed.includes('data-nexus-url="'+key+'" href="'+(key==='commits'?next.commits():next.repositoryFile('AGENTS.md'))+'"'));
 assert.equal(renderStaticLink(file,changed,config),html);
}
for(const [f,expected] of Object.entries({'nexus-dashboard.js':"NexusURLs.data('news','latest.json')",'news/station.js':"NexusURLs.data('news','latest.json')",'news/map-layers.js':"NexusURLs.data('news')",'entertainment/hub.js':"NexusURLs.data('entertainment','latest.json')",'arcade/app.js':'NexusURLs.repositoryTree(path):NexusURLs.repositoryFile(path)'}))assert(read(f).includes(expected),f);
(async()=>{
 const calls=[],ctx={NexusURLs:urls,AbortSignal,Date,fetch:async url=>{calls.push(url);return {ok:true,json:async()=>({ok:true})}}};
 vm.createContext(ctx);vm.runInContext(read('news/map-layers.js'),ctx);await vm.runInContext('MapData.load("local-weather")',ctx);await vm.runInContext('MapData.load("local-weather")',ctx);
 assert.equal(calls.length,1);assert(calls[0].startsWith(urls.data('news','local-weather.json')+'?v='));
 const excluded=new Set(['core/site-config.json','core/site-config.js','core/urls.js','core/audit-repository.cjs','core/sync-config.cjs']);
 const escape=s=>s.replace(/[.*+?^$\{\}()|[\]\\]/g,'\\$&');
 const owner=escape(config.owner),names=[config.repository,'Game-Launcher-HTML','Nexus'].map(escape).join('|');
 const literal=new RegExp('(?:github\\.com/'+owner+'/|raw\\.githubusercontent\\.com/'+owner+'/|'+owner+'\\.github\\.io/)(?:'+names+')(?=[/\\s"\\x27]|$)','i');
 // Historical commit citations in authored roadmap prose are not runtime dependencies.
 const citation=new RegExp('\\[([a-f0-9]{7,40})\\]\\(https://github\\.com/'+owner+'/(?:'+names+')/commit/([a-f0-9]{40})\\)','gi');
 function stripCitations(value){
  return value.replace(citation,(match,label,sha)=>sha.toLowerCase().startsWith(label.toLowerCase())?label:match);
 }
 function sanitizeCatalogue(games){
  function phase(p){
   if(!p||typeof p!=='object')return;
   if(Array.isArray(p.items))p.items=p.items.map(item=>typeof item==='string'?stripCitations(item):item);
   if(Array.isArray(p.subphases))p.subphases.forEach(phase);
  }
  for(const game of games)if(Array.isArray(game.ideas))for(const plan of game.ideas){
   if(Array.isArray(plan.phases))plan.phases.forEach(phase);
   else phase(plan);
  }
  return games;
 }
 const sampleSha='1234567890abcdef1234567890abcdef12345678';
 const historical='[1234567](https://github.com/'+config.owner+'/'+config.repository+'/commit/'+sampleSha+')';
 const wrong=historical.replace('[1234567]','[7654321]');
 const operational='https://github.com/'+config.owner+'/'+config.repository+'/blob/main/index.html';
 const sample=sanitizeCatalogue([{file:historical,ideas:[{phases:[{items:[historical,wrong,operational],subphases:[{items:[historical]}]}]}]}])[0];
 assert.equal(sample.file,historical,'A functional field must not be exempt');
 assert.deepEqual(sample.ideas[0].phases[0].items,['1234567',wrong,operational]);
 assert.deepEqual(sample.ideas[0].phases[0].subphases[0].items,['1234567']);
 assert(literal.test(sample.file)&&literal.test(wrong)&&literal.test(operational));
 const files=execFileSync('git',['ls-files','-z'],{cwd:root,maxBuffer:32*1024*1024}).toString().split('\0').filter(Boolean);
 for(const file of files){
  if(excluded.has(file)||/^(?:tests|docs|games|\.github)\//.test(file)||!/\.html$|\.js$|\.cjs$|\.css$|\.json$|\.webmanifest$/i.test(file))continue;
  let source=read(file);
  if(/^arcade\/catalog\/(?:gpt|perchance|spawn|unclassified)-games\.json$/.test(file)){
   source=JSON.stringify(sanitizeCatalogue(JSON.parse(source)));
  }else if(file==='arcade/catalog.js'){
   // Verify generated bundle parity and inspect GAMES with the same narrow rules.
   // DEVELOPMENT and all other bytes remain guarded.
   assert.equal(source,require('../arcade/sync-catalog.cjs').compile(),'Arcade catalogue drift');
   const games=source.match(/const GAMES = (\[[\s\S]*?\]);\n\/\/ Public owner-supplied/);
   assert(games,'Expected generated catalogue JSON');
   source=source.replace(games[1],()=>JSON.stringify(sanitizeCatalogue(JSON.parse(games[1]))));
  }
  if(file.endsWith('.html')){
   source=source.replace(/<a data-nexus-url="(?:commits|contributor-guide)" href="[^"]*"/g,'<a');
   source=[...source.matchAll(/(?:href|src|action)\s*=\s*["']([^"']+)["']/gi)].map(x=>x[1]).join('\n')+'\n'+[...source.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(x=>x[1]).join('\n');
  }
  source=source.replace(/\\\//g,'/').replace(/%([0-9a-f]{2})/gi,(m,h)=>{const c=String.fromCharCode(parseInt(h,16));return /[A-Za-z0-9_.\/-]/.test(c)?c:m});
  assert(!literal.test(source),'Hardcoded own-repository URL: '+file);
 }
 for(const [file,service] of [['.github/workflows/news-station.yml','news'],['.github/workflows/entertainment.yml','entertainment']]){
  const workflow=read(file);assert(workflow.includes('dataBranches.'+service)&&workflow.includes('git push origin "$commit:$ref"'));
 }
 console.log('Shared URL consumer wiring, generated static links, map cache and hardcode guard passed');
})().catch(e=>{console.error(e);process.exitCode=1});
