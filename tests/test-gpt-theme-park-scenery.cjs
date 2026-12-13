'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const p=(x,z)=>({x,z}),s=M.defaults();
assert(M.placePaths(s,'plaza',p(19,25),p(19,39)).ok);
assert(M.placePaths(s,'garden',p(20,25),p(20,38)).ok);
const cash=s.cash,reach=V.graph(s.builds).reachable;
for(const [id,x,z,rot] of [['tree',19,28,0],['flower',19,29,0],['bench',20,30,1]]){assert(!M.place(s,id,x,z,rot).ok);s.builds.push({id,x,z,rot})}
assert.equal(s.cash,cash,'rejected placements do not charge');assert.deepEqual(V.graph(s.builds).reachable,reach);
const map=M.occupancy(s);assert.equal(s.builds[map.get(M.tileKey(p(19,28)))].id,'plaza');
assert.equal(s.builds[M.removalIndex(s,19,28,map)].id,'tree');
assert.equal(M.sceneryPaving(s,s.builds.at(-1),map),'garden');
assert(!M.place(s,'bench',19,28).ok);assert(!M.place(s,'tree',19,39).ok);assert(!M.place(s,'lemonade',19,28).ok);
assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(s))),s);
assert(M.remove(s,19,28));assert.equal(s.builds[M.occupancy(s).get(M.tileKey(p(19,28)))].id,'plaza');
assert.deepEqual(V.graph(s.builds).reachable,reach);
const r=M.defaults();assert(M.place(r,'carousel',10,10).ok);assert(M.placeQueue(r,p(10,14),p(10,16)).ok);assert(!M.place(r,'flower',10,15).ok);
assert(M.placePaths(r,'plaza',p(13,14),p(13,15)).ok);assert(!M.place(r,'bench',13,14).ok);
const f=M.defaults();assert(M.placePaths(f,'plaza',p(13,14),p(13,14)).ok);assert(!M.place(f,'flower',13,14).ok);f.builds.push({id:'flower',x:13,z:14,rot:0});assert(!M.place(f,'carousel',10,10).ok);
console.log('Scenery overlays: public paths, costs, no duplicate scenery, navigation, safe demolition, access protection and save round trip passed.');
