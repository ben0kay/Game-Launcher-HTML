'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),L=require('../games/gpt-theme-park/simulation/placement/scenery-line.js'),G=require('../games/gpt-theme-park/rendering/scenery-growth.js');
const a={x:10,z:10},b={x:16,z:10};
for(const [id,rot,spacing] of [['tree',0,1],['flower_island',0,2],['hedge_row',0,2],['hedge_row',1,1],['lily_pond',0,3],['lily_pond',1,2]]){
 const s=M.defaults(),r=L.plan(M,s,id,a,b,rot);
 assert(r.ok,id);assert.equal(r.count,1+Math.floor(6/spacing),id);
 const cells=r.entries.flatMap(e=>M.cells(e.f));assert.equal(new Set(cells).size,cells.length,id);
 const old=s.cash,placed=L.place(M,s,id,a,b,rot);assert(placed.ok,id);assert.equal(s.cash,old-r.cost);assert.equal(s.builds.length,r.count);
}
const s=M.defaults(),reverse=L.plan(M,s,'tree',b,a);assert.deepEqual(reverse.entries.map(e=>e.x),[16,15,14,13,12,11,10]);
assert(M.place(s,'tree',13,10).ok);const row=L.plan(M,s,'tree',a,b);assert.equal(row.count,6);assert.equal(row.entries[3].ok,false);
s.cash=M.items.tree.cost;const old=s.builds.length;assert(!L.place(M,s,'tree',a,b).ok);assert.equal(s.builds.length,old);assert.equal(s.cash,M.items.tree.cost);
assert(!L.plan(M,s,'carousel',a,b).ok);assert(L.plan(M,M.defaults(),'tree',a,{x:100,z:10}).capped);
const fx=G.create(),one={id:'tree'},two={id:'tree'};fx.add(one,M.items.tree,0,true);fx.add(two,M.items.tree,0,true,L.STAGGER);
let frame=fx.frame(1000);assert(frame.entries[0].scale>0);assert.equal(frame.entries[1].scale,0);
frame=fx.frame(1100);assert(frame.entries[0].scale>frame.entries[1].scale&&frame.entries[1].scale>0);
console.log('Scenery line footprints, rotations, reverse order, occupied cells, affordability and growth staggering passed.');
