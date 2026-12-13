'use strict';
const assert=require('node:assert/strict'),P=require('../games/gpt-theme-park/debug/performance.js');
let time=0,live;
const p=P.create({clock:()=>time,onUpdate:s=>live=s});
assert(!p.begin(0));p.setActive(true);assert(p.record({quality:1}));assert(!p.record({}));
for(let i=0;i<=500;i++){time=i*20;assert(p.begin(time));let m=p.mark();time+=3;p.end('activities',m);p.end('visitors',m);m=p.mark();time+=4;p.end('crowd',m);m=p.mark();time+=2;p.end('crowdUpload',m);m=p.mark();time+=1;p.end('shadows',m);p.end('scene',i*20+3);p.count('uploadBytes',1048576);p.count('visiblePeople',500);p.finish({drawn:true,people:500,triangles:300000,configuration:{quality:1}})}
const r=p.report;assert(r);assert.equal(r.p95FrameMs,20);assert.equal(r.cpuMs,10);assert.equal(r.timingsMs.visitors,0);assert.equal(r.timingsMs.activities,3);assert.equal(r.timingsMs.scene,0);assert.equal(r.timingsMs.crowd,4);assert.equal(r.timingsMs.crowdUpload,2);assert.equal(r.visiblePeople,500);assert(r.uploadMiBPerSecond>49);assert.equal(r.gpuMs,null);assert(live);
p.reset();assert(!p.report);assert(!p.begin(10001));assert(Object.values(P.freshFlags()).every(Boolean));
console.log('Profiler timing, capture, nested categories, upload and reset passed.');
