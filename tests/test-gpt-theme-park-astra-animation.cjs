'use strict';
const assert=require('node:assert/strict');
const {createAnimationCandidates}=require('../games/gpt-theme-park/rendering/static-chunks.js');
const P=require('../games/gpt-theme-park/debug/performance.js');
let totals={};
const capture={count(k,n){totals[k]=(totals[k]??0)+n}};
const constructing=b=>b.constructing,hasMotion=b=>b.motion;
function dispatch(list,rides=true,night=false){
 return list.flatMap(b=>constructing(b)?[['construction',b.id]]:hasMotion(b)&&(rides||b.source==='security-camera')&&b.operational!==false?[['motion',b.id,b.activity,b.highlight,night]]:[]);
}
for(const size of [325,2000,5000]){
 const builds=Array.from({length:size},(_,id)=>({id,motion:id%100===0,constructing:id%100===1,source:id===0?'security-camera':'ride',activity:0}));
 // Matched motion / construction counts across scale fixtures.
 for(let i=20;i<builds.length;i++){builds[i].motion=false;builds[i].constructing=false}
 builds[3].motion=true;builds[3].constructing=true;builds[5].motion=true;builds[5].operational=false;
 let checks=0;
 const index=createAnimationCandidates({constructing:b=>{checks++;return constructing(b)},hasMotion});
 let selected=index.select(builds,1,1,true,capture);
 assert(selected.length<builds.length);assert.equal(checks,size);
 for(let i=0;i<60;i++){
  builds[0].activity=i;builds[0].highlight=i%2===0;
  if(i===20)builds[1].constructing=false; // completion without placement
  if(i===21)builds[3].constructing=false; // completed building still has motion
  if(i===25)builds[5].operational=true;
  const current=index.select(builds,1,1,true,capture);
  assert.strictEqual(current,selected);
  assert.deepEqual(dispatch(current,i%2===0,i%3===0),dispatch(builds,i%2===0,i%3===0));
 }
 assert.equal(checks,size,'no stable-frame membership scans');
 builds[9].constructing=true; // construction start publishes revision
 selected=index.select(builds,2,1,true,capture);
 assert.deepEqual(dispatch(selected),dispatch(builds));
 const newList=builds.slice().reverse(); // replacement/order
 selected=index.select(newList,2,1,true,capture);
 assert.deepEqual(dispatch(selected),dispatch(newList));
 assert.strictEqual(index.select(newList,2,1,false,capture),newList);
 assert.deepEqual(dispatch(index.select(newList,2,1,true,capture)),dispatch(newList));
 const old=index.select(newList,2,1,true);
 assert.notStrictEqual(index.select(newList,2,2,true),old,'layout revision invalidates');
 index.clear();assert.notStrictEqual(index.select(newList,2,2,true),old);
 const n=index.select(newList,2,2,true).length;
 console.log('ASTRA-PERF-02C '+size+' records: '+n+' candidates, '+(size-n)+' skipped per stable draw; ordered live dispatch parity.');
}
const report=P.summarize([{now:0,cpu:1,drawn:true,animationDispatchChecks:6,animationDispatchSkipped:319,animationCandidateSyncChecks:325}],10,true);
assert.deepEqual(report.animationDispatch,{checks:6,skipped:319,syncChecks:325});
assert.equal(report.frameAttribution.slowestCpuFrames[0].counters.animationDispatchSkipped,319);
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../games/gpt-theme-park');
const scene=fs.readFileSync(path.join(root,'rendering/scene.js'),'utf8'),app=fs.readFileSync(path.join(root,'app.js'),'utf8');
assert(scene.includes('for(const b of animationBuilds)'));
assert(scene.includes('animationCandidates.select(builds,revision,layoutRevision,astraOptimization,animationCapture)'));
assert(app.includes('debug?.lightingMinutes??null,debug?.astraOptimization!==false'));
console.log('ASTRA-PERF-02C master flag, candidate sync and report wiring passed.');
