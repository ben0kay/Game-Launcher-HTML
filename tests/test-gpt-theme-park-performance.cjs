'use strict';
const assert=require('node:assert/strict'),P=require('../games/gpt-theme-park/debug/performance.js');
let time=0,live;
const p=P.create({clock:()=>time,onUpdate:s=>live=s});
assert(!p.begin(0));p.setActive(true);assert(p.record({quality:1}));assert(!p.record({}));
for(let i=0;i<=500;i++){time=i*20;assert(p.begin(time));let m=p.mark();time+=3;p.end('activities',m);p.end('visitors',m);m=p.mark();time+=4;p.end('crowd',m);m=p.mark();time+=2;p.end('crowdUpload',m);m=p.mark();time+=1;p.end('shadows',m);p.end('scene',i*20+3);p.count('uploadBytes',1048576);p.count('visiblePeople',500);p.finish({drawn:true,people:500,triangles:300000,configuration:{quality:1}})}
const r=p.report;assert(r);assert.equal(r.p95FrameMs,20);assert.equal(r.fps,50);assert.equal(r.duplicateCallbacks,0);assert.equal(r.renderSubmissions,501);assert.equal(r.cpuMs,10);assert.equal(r.timingsMs.visitors,0);assert.equal(r.timingsMs.activities,3);assert.equal(r.timingsMs.scene,0);assert.equal(r.timingsMs.crowd,4);assert.equal(r.timingsMs.crowdUpload,2);assert.equal(r.visiblePeople,500);assert(r.uploadMiBPerSecond>49);assert.equal(r.gpuMs,null);assert(live);
p.reset();assert(!p.report);assert(!p.begin(10001));assert.equal(P.freshFlags().gpuCrowd,true);assert.equal(P.freshFlags().randomRoutes,true);assert(Object.values(P.freshFlags()).every(Boolean));
const duplicate=P.summarize(Array.from({length:2401},(_,i)=>({now:Math.floor(i/4)*1000/60,drawn:true,times:{},cpu:1})),10000);
assert.equal(duplicate.callbacks,2401);assert.equal(duplicate.renderSubmissions,2401);assert.equal(duplicate.rendered,601);assert.equal(duplicate.duplicateCallbacks,1800);assert.equal(duplicate.duplicateRenderSubmissions,1800);assert.equal(duplicate.fps,60);assert.equal(duplicate.averageFrameMs,16.67);
const sparse=P.summarize([{now:0,drawn:true,times:{},cpu:1},{now:10,drawn:false,times:{},cpu:1},{now:40,drawn:true,times:{},cpu:1}],40);
assert.equal(sparse.fps,25);assert.equal(sparse.averageFrameMs,40);assert.equal(sparse.rendered,2);
console.log('Profiler timing, duplicate timestamp accounting, capture, nested categories, upload and reset passed.');

const Q=require('../games/gpt-theme-park/simulation/placement/change-scope.js'),M=require('../games/gpt-theme-park/model.js'),V=require('../games/gpt-theme-park/visitors.js');
const changes=Q.create();assert.equal(Q.scenery(M.items.tree),'decoration');assert.equal(Q.scenery(M.items.bench),'sceneryFacility');
changes.advance('full');changes.advance('decoration');assert.deepEqual(changes.revisions,{rides:1,water:1,queues:1,access:1});changes.advance('queue');assert.deepEqual(changes.revisions,{rides:1,water:1,queues:2,access:1});changes.advance('track');assert.deepEqual(changes.revisions,{rides:1,water:2,queues:3,access:1});changes.advance('path');assert.deepEqual(changes.revisions,{rides:1,water:3,queues:4,access:1});
const visitors=V.create(),park=M.defaults();visitors.updateNetwork(park.builds);const net=visitors.network,rideRecords=visitors.rides.rides;visitors.updateNetwork(park.builds,Q.resolve('decoration'));assert.equal(visitors.network,net);assert.equal(visitors.rides.rides,rideRecords);
visitors.updateNetwork(park.builds,Q.resolve('queue'));assert.notEqual(visitors.network,net);assert.equal(visitors.network.distance,net.distance);visitors.updateNetwork(park.builds,Q.resolve('path'));assert.notEqual(visitors.network.distance,net.distance);
let tick=0;const q=P.create({clock:()=>tick});q.setActive(true);q.record({});q.measurePlacement('tree',()=>{q.placementStage('commit',()=>tick+=4);q.placementStage('occupancy',()=>tick+=2)});q.begin(0);q.count('staticRebuilds',1);q.count('staticRebuildMs',7);q.finish({drawn:true});q.begin(10000);q.finish({drawn:true});assert.equal(q.report.placementEvents[0].ms,6);assert.deepEqual(q.report.placementEvents[0].stages,{commit:4,occupancy:2});assert.equal(q.report.placementRebuilds.static.peakMs,7);
console.log('Scoped placement revisions, network preservation and out-of-frame placement profiling passed.');

const Chunks=require('../games/gpt-theme-park/rendering/static-chunks.js');
let generated=[],disposed=[],serial=0;const chunks=Chunks.create({upload(fn){const id=++serial;fn();return {id}},release(m){disposed.push(m.id)}});
const tree={id:'tree',x:1,z:1},other={id:'tree',x:9,z:1},edge={id:'ride',x:7,z:7},added={id:'tree',x:2,z:1};
const entry=(b,signature=b.id)=>({b,signature}),build=e=>generated.push(e.b);
const initial=[entry(tree),entry(other),entry(edge)];
assert.equal(chunks.sync(initial,'high:1',build).rebuilt,2);assert.equal(generated.length,3);
generated=[];assert.equal(chunks.sync(initial,'high:1',build).rebuilt,0);assert.equal(generated.length,0);
assert.equal(chunks.sync([...initial,entry(added)],'high:1',build).rebuilt,1);assert.deepEqual(generated,[tree,edge,added]);assert.equal(disposed.length,1);
generated=[];assert.equal(chunks.sync([entry(tree),entry(other,'new queue or paving dependency'),entry(edge),entry(added)],'high:1',build).rebuilt,1);assert.deepEqual(generated,[other]);
assert.equal(chunks.sync([entry(other,'new queue or paving dependency')],'high:1',build).removed,1);
assert.equal(chunks.sync([entry(other,'new queue or paving dependency')],'low:1',build).rebuilt,1);
const draws=[];chunks.draw(m=>draws.push(m));assert.equal(draws.length,1);chunks.clear();assert.equal(chunks.size,0);
console.log('Static chunk cache local updates, dependency changes, whole-footprint ownership, removals, quality invalidation and disposal passed.');
