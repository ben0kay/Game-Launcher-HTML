'use strict';
const assert=require('node:assert/strict'),w=require('../games/frostwild-gpt/world.js');
const a=w.build(),b=w.build();
assert(a.trees.length>500);assert(a.vertices.length%33===0);assert(a.vertices.every(Number.isFinite));assert.deepEqual(a.trees,b.trees);assert.equal(a.vertices.length,b.vertices.length);
for(let i=0;i<a.vertices.length;i+=97)assert.equal(a.vertices[i],b.vertices[i]);
const t=a.trees.find(t=>Math.abs(t.x)<100&&Math.abs(t.z)<100),p={x:t.x-t.r-.1,z:t.z};w.move(a,p,t.r+.1,0);assert(p.x<t.x-t.r);
const edge={x:145,z:145};w.move(a,edge,20,20);assert(edge.x<=145&&edge.z<=145);
assert(Number.isFinite(w.height(0,8)));console.log('Frostwild world geometry, deterministic trees and collision checks passed.');
