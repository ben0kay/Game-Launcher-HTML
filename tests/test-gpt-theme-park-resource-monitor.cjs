'use strict';
const assert=require('node:assert/strict');
const Monitor=require('../games/gpt-theme-park/debug/resource-monitor.js');
const Buffers=require('../games/gpt-theme-park/rendering/mesh-buffers.js');

let now=0,tick=null,heap;
const gl={createBuffer:()=>({}),deleteBuffer(){},bindBuffer(){},bufferData(){}};
const buffers=Buffers.create(gl);
const buffer=buffers.createBuffer();
buffers.bufferUpload(buffer,new Uint8Array(4));
const monitor=Monitor.create({
 clock:()=>now,wall:()=>0,
 every(fn,ms){assert.equal(ms,5000);tick=()=>{now+=ms;fn()};return 1},
 cancel(id){assert.equal(id,1);tick=null},
 read(){
  const {live,bytes,allocations,releases}=buffers.resources();
  return {metrics:{live,bytes,heap},counts:{buffers:[allocations,releases]},
   context:{gameVersion:'v-test',zoomPercent:40,placementRevision:1},gpu:null};
 }
});
assert.equal(monitor.report(),null);
monitor.toggle();
const unuploaded=buffers.createBuffer();
assert.equal(buffers.resources().live,2);
buffers.bufferUpload(buffer,new Uint8Array(12));
heap=100;
monitor.frame(5);monitor.frame(8);
monitor.event('park-load');
tick();
buffers.releaseBuffer(buffer);
buffers.releaseBuffer(buffer);
buffers.releaseBuffer(unuploaded);
tick();
let report=monitor.report();
assert.deepEqual(report.resources.live,{initial:1,current:0,peak:2,change:-1});
assert.deepEqual(report.resources.bytes,{initial:4,current:0,peak:12,change:-4});
assert.deepEqual(report.resources.heap,{initial:null,current:100,peak:100,change:null});
assert.deepEqual(report.allocationsAndReleases.buffers,{allocations:1,releases:2});
assert.equal(report.history.rows[1][report.history.columns.indexOf('cpuMs')],6.5);
assert.deepEqual(report.events,[[0,'park-load']]);
for(let i=0;i<725;i++)tick();
assert.equal(monitor.samples,720);
assert.equal(monitor.report().events.length,0);
monitor.reset();
assert.equal(monitor.samples,1);
assert.equal(monitor.running,true);
assert.deepEqual(monitor.report().resources.live,{initial:0,current:0,peak:0,change:0});
assert.deepEqual(monitor.report().allocationsAndReleases.buffers,{allocations:0,releases:0});
now+=1000;
monitor.toggle();
assert.equal(tick,null);
assert.equal(monitor.running,false);
report=monitor.report();
assert.deepEqual(JSON.parse(JSON.stringify(report)),report);
assert.equal(report.monitoringDurationMs,1000);
console.log('Resource Monitor baseline, sampling, event and history bounds, disposal counts and JSON export passed.');

async function checkClipboard(){
 const elements=[];
 const document={createElement(tag){
  const node={tag,children:[],handlers:{},append(...children){this.children.push(...children)},
   setAttribute(){},addEventListener(type,fn){this.handlers[type]=fn},
   focus(){this.focused=true},select(){this.selected=true},getClientRects(){return []}};
  elements.push(node);return node;
 }};
 const host=document.createElement('div');
 const ui=Monitor.mount({document,host,enabled:()=>false,read:()=>({
  metrics:{visitors:2},counts:{},context:{gameVersion:'v-test',zoomPercent:null},gpu:null
 })});
 const button=label=>elements.find(node=>node.tag==='button'&&node.textContent===label);
 const area=elements.find(node=>node.tag==='textarea');
 button('Start Monitoring').handlers.click();
 button('Stop Monitoring').handlers.click();
 assert.equal(ui.running,false);
 const originalNavigator=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 let copied;
 try{
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{clipboard:{writeText:async value=>{copied=value}}}});
  await button('Copy Results').handlers.click();
  assert.equal(JSON.parse(copied).resources.visitors.current,2);
  navigator.clipboard.writeText=async()=>{throw Error('Clipboard denied')};
  await button('Copy Results').handlers.click();
  assert.equal(area.hidden,false);
  assert.equal(area.selected,true);
  assert.deepEqual(JSON.parse(area.value).resources,JSON.parse(copied).resources);
 }finally{
  if(originalNavigator)Object.defineProperty(globalThis,'navigator',originalNavigator);
  else delete globalThis.navigator;
 }
}
checkClipboard().then(()=>console.log('Resource Monitor clipboard action and fallback passed.')).catch(error=>{
 console.error(error);process.exitCode=1;
});
