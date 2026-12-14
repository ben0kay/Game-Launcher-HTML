'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const P=require('../core/performance.js'),{routes}=require('../core/navigation-registry.cjs');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
function fake(){
 let now=0,id=0;const tasks=new Map(),events=new Map();
 const doc={hidden:false,addEventListener:(name,fn)=>events.set(name,fn),removeEventListener:name=>events.delete(name)};
 const host={document:doc,Date:{now:()=>now},setTimeout(fn,delay){tasks.set(++id,{fn,at:now+delay});return id},clearTimeout(id){tasks.delete(id)}};
 return {host,tasks,hide(v){doc.hidden=v;events.get('visibilitychange')?.()},async tick(ms){const end=now+ms;while(true){const next=[...tasks].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;now=next[1].at;tasks.delete(next[0]);await next[1].fn()}now=end},async advance(ms){now+=ms;const next=[...tasks][0];if(next&&next[1].at<=now){tasks.delete(next[0]);return next[1].fn()}}};
}
(async()=>{
 const f=fake();let count=0;const job=P.visibleTask(f.host,()=>count++,100);
 await f.tick(0);assert.equal(count,1);await f.tick(99);assert.equal(count,1);
 f.hide(true);assert.equal(f.tasks.size,0);await f.tick(500);assert.equal(count,1);
 f.hide(false);await f.tick(0);assert.equal(count,2);f.hide(true);await f.tick(10);f.hide(false);await f.tick(0);assert.equal(count,2);await f.tick(90);assert.equal(count,3);job.stop();assert.equal(f.tasks.size,0);
 const g=fake();let release,runs=0;const j=P.visibleTask(g.host,()=>{runs++;return new Promise(r=>release=r)},100);
 const running=g.advance(0);assert.equal(runs,1);g.hide(true);g.hide(false);assert.equal(g.tasks.size,0);release();await running;assert.equal(g.tasks.size,1);j.stop();
 const map=new Map([['other','keep']]),host={location:{pathname:'/Game-Launcher-HTML/arcade.html',search:'?private=hidden'},performance:{getEntriesByType:t=>t==='navigation'?[{loadEventEnd:321.6,domContentLoadedEventEnd:190.5,transferSize:100}]:[{transferSize:500},{transferSize:0}]},document:{getElementsByTagName:()=>({length:55})},sessionStorage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}};
 const perfScript=read('core/performance.js');
 const runtime={URL,module:{exports:{}},document:{currentScript:{dataset:{nexusPage:'arcade.html'}}}};
 vm.runInNewContext(perfScript,runtime);
 const sample=runtime.module.exports.capture(host,{supported:true,count:2,duration:121.8});assert.equal(sample.page,'arcade.html');assert.equal(sample.load,322);assert.equal(sample.resources,2);assert.equal(sample.transfer,600);assert.equal(sample.nodes,55);assert.equal(sample.longTasks,2);assert(!JSON.stringify(sample).includes('private'));
 assert.equal(runtime.module.exports.capture({...host,performance:{getEntriesByType:()=>[]}}),null);assert(P.clear(host));assert.equal(map.get('other'),'keep');
 const {relativeLink}=require('../core/portal-paths.cjs');
 for(const page of Object.keys(routes)){const h=read(page),script='<script src="'+relativeLink(page,'core/performance.js?v=2')+'" data-nexus-page="'+page+'" defer></script>';assert.equal(h.split(script).length,2,page+' diagnostics load');assert(h.indexOf(script)<h.indexOf('</head>'),page+' deferred diagnostics')}
 for(const [page,app] of [['index.html','nexus-dashboard.js'],['news.html','news/station.js'],['news-local.html','news/local.js'],['news-space.html','news/space.js']]){const h=read(page),j=read(app);assert(h.indexOf('core/performance.js?v=2')<h.indexOf(app+'?v='+(['index.html','news.html'].includes(page)?(page==='index.html'?'org03':'mig03'):'core08')),page+' dependency order');assert(j.includes('NexusPerformance.visibleTask'));assert(!j.includes('setInterval('),app+' old timer');new vm.Script(j)}
 const science=read('science/lab.js');assert(science.includes('cancelAnimationFrame(frameHandle)')&&science.includes('if(playing||dirty)scheduleFrame()')&&science.includes('function invalidate()'));new vm.Script(science);
 const arcade=read('arcade/app.js');assert(arcade.includes('if(qolCards.art){if(ART[g.theme])')&&arcade.includes('img.loading="lazy";img.decoding="async"'));new vm.Script(arcade);
 const sw=read('kitchen-sw.js');const shell=JSON.parse(sw.match(/const shell=(\[[^\n]+\])\.map/)[1]);assert(shell.indexOf('core/performance.js?v=2')>=0&&shell.indexOf('core/performance.js?v=2')<18);assert(sw.includes('bens-kitchen-offline-v18'));
 console.log('Visibility scheduler, no overlap, pause/resume/stop, browser timing samples, deferred routes, targeted optimizations and kitchen precache verified');
})().catch(e=>{console.error(e);process.exitCode=1});
