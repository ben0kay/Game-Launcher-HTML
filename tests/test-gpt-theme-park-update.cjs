'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.resolve(__dirname,'../games/gpt-theme-park');
const read=name=>fs.readFileSync(path.join(dir,name),'utf8');
const source=read('park-install.js'),workerSource=read('park-sw.js');
function target(extra={}) {
 const listeners=new Map();
 return Object.assign({
  addEventListener(name,fn){if(!listeners.has(name))listeners.set(name,new Set());listeners.get(name).add(fn)},
  removeEventListener(name,fn){listeners.get(name)?.delete(fn)},
  emit(name,event={}){return Promise.all([...listeners.get(name)||[]].map(fn=>fn(event)))}
 },extra);
}
function setup({waiting=true,online=true,other=false}={}) {
 const elements=new Map(['install-park','park-update','park-update-status','title-screen','park-offline-ready','new-park','continue'].map(id=>[id,target({hidden:false,disabled:id==='continue',textContent:''})]));
 let reloads=0,posts=0,checks=0;
 const service=target({controller:{},ready:Promise.resolve()});
 const installed=target({state:'installed',postMessage(data,ports){
  posts++;assert.equal(data.type,'park-activate-update');
  ports[0].postMessage(other?{ok:false,reason:'other-windows'}:{ok:true});
  if(!other){service.controller=installed;service.emit('controllerchange')}
 }});
 const reg=target({waiting:waiting?installed:null,active:{},installing:null,async update(){checks++}});
 service.register=async (url,options)=>{assert.equal(url,'./park-sw.js');assert.equal(options.updateViaCache,'none');return reg};
 const host=target({location:{reload(){reloads++}}});
 const navigator={serviceWorker:service,onLine:online};
 function MessageChannel(){this.port1={close(){},onmessage:null};this.port2={postMessage:data=>this.port1.onmessage({data})}}
 vm.runInNewContext(source,{window:host,navigator,document:{getElementById:id=>elements.get(id),body:{classList:{contains:()=>false}}},MessageChannel,setTimeout,clearTimeout,console});
 return {elements,service,reg,installed,host,navigator,counts:()=>({reloads,posts,checks}),click:()=>elements.get('park-update').emit('click')};
}
async function run(){
 let s=setup();await s.click();assert.deepEqual(s.counts(),{reloads:1,posts:1,checks:0});
 s=setup({other:true});await s.click();assert.equal(s.counts().reloads,0);assert.match(s.elements.get('park-update-status').textContent,/close other/);assert.equal(s.elements.get('new-park').disabled,false);assert.equal(s.elements.get('continue').disabled,true);
 s=setup({waiting:false,online:false});await s.click();assert.equal(s.counts().checks,0);assert.match(s.elements.get('park-update-status').textContent,/Offline/);
 s=setup({waiting:false});await s.click();assert.equal(s.counts().checks,1);assert.match(s.elements.get('park-update-status').textContent,/No new update/);
 s=setup();s.elements.get('title-screen').hidden=true;await s.click();assert.equal(s.counts().posts,0);await s.service.emit('controllerchange');assert.equal(s.counts().reloads,0);
 s=setup({waiting:false});await Promise.resolve();s.reg.update=async()=>{s.reg.installing=target({state:'installing'});const pending=s.reg.installing;setTimeout(()=>{pending.state='installed';s.reg.waiting=s.installed;s.reg.installing=null;pending.emit('statechange')},0)};await s.click();assert.equal(s.counts().reloads,1);
 // Actual worker message gate, independent of its install/cache tests.
 const handlers=new Map(),scope='https://example.test/Nexus/games/gpt-theme-park/';let windows=[{id:'me',url:scope+'index.html'}],skips=0;
 vm.runInNewContext(workerSource,{URL,Request,self:{registration:{scope},clients:{matchAll:async()=>windows},skipWaiting:async()=>{skips++},addEventListener:(name,fn)=>handlers.set(name,fn)}});
 async function message(id,type='park-activate-update'){
  let reply,task;handlers.get('message')({data:{type},source:{id},ports:[{postMessage:value=>reply=value}],waitUntil:p=>task=p});await task;return reply;
 }
 windows.push({id:'other',url:scope});assert.equal((await message('me')).reason,'other-windows');assert.equal(skips,0);
 windows.pop();windows.push({id:'outside',url:'https://example.test/Nexus/recipes.html'});assert.equal((await message('outsider')).reason,'invalid-client');assert.equal(skips,0);
 assert.equal((await message('me','unrelated')),undefined);assert.equal(skips,0);
 assert.equal((await message('me')).ok,true);assert.equal(skips,1);
 assert.match(read('index.html'),/id="park-update"/);assert.match(read('index.html'),/id="park-update-status" role="status"/);
 console.log('Theme Park explicit update, reload, download, offline, menu and multi-window guards passed');
}
run().catch(error=>{console.error(error);process.exitCode=1});
