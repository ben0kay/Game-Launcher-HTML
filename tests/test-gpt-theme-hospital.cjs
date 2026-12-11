'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-hospital/model.js'),A=require('../games/gpt-theme-hospital/assets.js'),L=require('../games/gpt-theme-hospital/land.js');
const s=M.fresh();assert.deepEqual(Object.keys(A.types),['reception','gp','pharmacy','ward','bench','plant']);assert.equal(L.world.w,72);assert.equal(L.world.h,66);assert.ok(L.world.w*L.world.h>L.owned.w*L.owned.h*10);
assert.ok(M.place(s,'reception',2,2).object);assert.equal(s.cash,28200);assert.ok(M.valid(s,'gp',3,3));assert.ok(M.valid(s,'gp',10,4));assert.ok(M.valid(s,'ward',23,17));assert.ok(M.valid(s,'plant',-1,0));assert.ok(M.place(s,'ward',15,3,1).object);assert.equal(M.restore(JSON.stringify(s)).objects.length,2);assert.ok(M.remove(s,2));assert.equal(M.restore(JSON.stringify(s)).nextId,3);assert.equal(s.cash,23700);assert.equal(M.restore({version:1,cash:-1,minute:0,objects:[]}),null);
for(const a of A.entries)for(const p of a.parts){const r=A.orient(a,p,1);assert.ok(r.x>=-1e-8&&r.y>=0&&r.x+r.w<=a.h+1e-8&&r.y+r.h<=a.w+1e-8)}
assert.equal(L.grass(10,12),L.grass(10,12));assert.notEqual(L.grass(10,12),L.grass(20,12));assert.ok(M.restore({version:1,cash:10,minute:480,objects:[{id:8,key:'reception',x:2,y:2,rot:0}]}));
console.log('Hospital asset, land and model checks passed');
