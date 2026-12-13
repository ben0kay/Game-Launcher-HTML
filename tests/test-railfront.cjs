'use strict';
const assert=require('node:assert/strict'),base='../games/railfront-gpt/';
for(const p of ['core/config','world/route','world/terrain','train/state','rendering/mesh','rendering/railway','rendering/chunks','train/cab','rendering/camera'])require(base+p+'.js');
const R=globalThis.Rail,C=R.config;
assert.equal(R.route.definition.end-R.route.definition.start,16384);
assert.equal(R.terrain.height(0,100),0);
assert.equal(R.terrain.bounds(0,0).x1,R.terrain.bounds(1,0).x0);
assert.deepEqual(R.terrain.trees(1,1),R.terrain.trees(1,1));
assert(R.terrain.trees(0,0).every(t=>Math.abs(t.x)>=13));
const close=R.chunks.build(0,0,0),far=R.chunks.build(0,0,2);
assert(close.vertices.length>far.vertices.length);
for(const mesh of [close,far,{vertices:R.cab.build()}]){assert.equal(mesh.vertices.length%30,0);assert(mesh.vertices.every(Number.isFinite));}
const d=R.chunks.desired({x:0,z:0});
assert(d.length<=225);assert.equal(new Set(d.map(x=>x.key)).size,d.length);
assert(d.reduce((n,x)=>n+R.chunks.build(x.x,x.z,x.lod).vertices.byteLength,0)<C.maxBytes);
const camera=R.camera.create(),train=R.train.create();R.camera.look(camera,0,20,true);assert(camera.pitch>-.045);R.camera.look(camera,0,20,false);assert(Math.abs(camera.pitch+.045)<1e-8);
R.camera.update(camera,train,16/9);assert(camera.forward[2]<0);assert.equal(train.speed,0);
console.log('Railfront terrain, route, LOD, mesh budget and camera contracts pass.');
