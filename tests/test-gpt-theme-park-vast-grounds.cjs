'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),V=require('../games/gpt-theme-park/simulation/visitors/visitors.js'),R=require('../games/gpt-theme-park/simulation/rides/rides.js');
const key=(x,z)=>M.tileKey({x,z});
assert.equal(M.GRID,40);assert.equal(M.SIZE,80);
const keys=new Set();for(let z=-168;z<40;z++)for(let x=-132;x<172;x++){const k=key(x,z);assert(!keys.has(k));keys.add(k);assert.deepEqual(M.tilePosition(k),{x,z});if(x>=-39&&x<79&&z>=-39)assert.equal(k,(z+39)*118+x+39);}
assert.equal(keys.size,304*208);
assert(M.KEY_COUNT>32767);
const s=M.defaults();s.cash=1000000;
const bought=M.buyLand(s,{x:18,z:-1},{x:20,z:-168});assert(bought.ok,bought.reason);assert.equal(bought.plots.length,56);
assert(M.owned(s,18,-168));assert(!M.owned(s,19,40));assert(!M.inside(0,-169));
const path=[];for(let z=-168;z<=39;z++)path.push({id:'plaza',x:19,z,rot:0});
const graph=V.graph(path),root=key(19,39),far=key(19,-168);
assert.equal(graph.distance[far],207);assert.equal(graph.next[far],key(19,-167));
const high=key(19,-40);assert(high>32767);assert.equal(R.routeMap(graph,root)[high],key(19,-39));
assert.deepEqual(M.normalize(structuredClone(s)),s);
console.log('Vast grounds: stable old keys, unique expanded keys, long connected land purchase and 32-bit path routing passed.');
