'use strict';
const assert=require('node:assert/strict'),Timer=require('../games/gpt-theme-park/rendering/gpu-timer.js');
function mock(){
 let current=null,serial=0,disjoint=false,lost=false,reads=0,queries=[];
 const ext={TIME_ELAPSED_EXT:1,QUERY_COUNTER_BITS_EXT:2,QUERY_RESULT_AVAILABLE_EXT:3,QUERY_RESULT_EXT:4,GPU_DISJOINT_EXT:5,
  getQueryEXT:()=>64,createQueryEXT(){const q={id:++serial,ready:false,ns:0,deleted:false};queries.push(q);return q;},
  beginQueryEXT(_target,q){assert(!current);current=q;},endQueryEXT(){assert(current);current=null;},
  getQueryObjectEXT(q,key){assert(!q.deleted);if(key===3)return q.ready;assert(q.ready,'never read unavailable result');reads++;return q.ns;},
  deleteQueryEXT(q){assert(!q.deleted);q.deleted=true;}};
 const gl={isContextLost:()=>lost,getExtension:name=>{assert.equal(name,'EXT_disjoint_timer_query');return ext;},
  getParameter:key=>{assert.equal(key,5);const d=disjoint;disjoint=false;return d;}};
 return {gl,queries,get reads(){return reads},setDisjoint(){disjoint=true},lose(){lost=true}};
}
{
 const m=mock(),t=Timer.create(m.gl,{maxPending:2});
 assert(t.begin());t.end();assert(t.begin());t.end();assert(!t.begin());assert.equal(m.reads,0);
 m.queries[0].ready=true;m.queries[0].ns=8e6;t.poll();assert.equal(m.reads,1);
 assert(t.begin());t.end();m.queries[1].ready=true;m.queries[1].ns=12e6;
 const r=t.finish();assert.equal(r.status,'partial');assert.equal(r.attempted,4);assert.equal(r.submitted,3);
 assert.equal(r.validSamples,2);assert.equal(r.averageMs,10);assert.equal(r.p95Ms,12);assert.equal(r.peakMs,12);
 assert.equal(r.skippedBackpressure,1);assert.equal(r.pendingAtEnd,1);assert.equal(r.coveragePercent,50);
 assert(m.queries.every(q=>q.deleted));assert(!t.begin());assert.equal(t.finish(),null);
}
{
 const m=mock(),t=Timer.create(m.gl);t.begin();t.end();m.queries[0].ready=true;m.queries[0].ns=2e6;t.poll();
 t.begin();t.end();m.setDisjoint();t.poll();assert(!t.begin());const r=t.finish();
 assert.equal(r.status,'disjoint');assert.equal(r.validSamples,0);assert.equal(r.averageMs,null);assert.equal(r.invalidSamples,1);assert.equal(r.discardedPending,1);assert(m.queries.every(q=>q.deleted));
}
{
 const m=mock(),t=Timer.create(m.gl);t.begin();t.end();m.lose();const r=t.finish();assert.equal(r.status,'context-lost');assert.equal(r.averageMs,null);assert(m.queries.every(q=>q.deleted));
}
{
 const t=Timer.create({isContextLost:()=>false,getExtension:()=>null});assert(!t.begin());t.end();const r=t.finish();assert.equal(r.supported,false);assert.equal(r.status,'unsupported');assert.equal(r.averageMs,null);
 const m=mock(),s=Timer.create(m.gl);s.begin();s.cancel();s.cancel();assert(m.queries.every(q=>q.deleted));
}
{
 const m=mock(),t=Timer.create(m.gl);for(const ns of [1e6,3e6,2e6]){t.begin();t.end();const q=m.queries.at(-1);q.ready=true;q.ns=ns;}
 const r=t.finish();assert.equal(r.status,'valid');assert.equal(r.coveragePercent,100);assert.equal(r.averageMs,2);assert.equal(r.p95Ms,3);
}
console.log('GPU timer: asynchronous readiness, ns conversion, pending bound, partial coverage, disjoint, context loss, unsupported and cleanup passed.');
