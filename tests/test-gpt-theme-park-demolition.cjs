'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js');
const ride={id:'carousel',x:10,z:10,rot:0},q0={id:'queue',x:10,z:14,rot:0,owner:'10:10',order:0},q1={id:'queue',x:10,z:15,rot:0,owner:'10:10',order:1},p={id:'plaza',x:11,z:15,rot:0},tree={id:'tree',x:11,z:15,rot:0};
const s={builds:[ride,q0,q1,p,tree]};
assert.equal(M.demolitionSelection(s,{x:11,z:15},{x:11,z:15}).objects.length,2);
assert.equal(M.demolitionSelection(s,{x:12,z:12},{x:12,z:12}).objects[0],ride);
assert.equal(M.demolitionPlan(s,[q0]).ok,false);
assert.equal(M.demolitionPlan(s,[q1]).paths,1);
const plan=M.demolitionPlan(s,[ride]);assert.equal(plan.ok,true);assert.equal(plan.attached,2);assert.equal(plan.paths,2);assert.equal(plan.objects,1);assert.deepEqual(plan.builds,[p,tree]);assert.equal(s.builds.length,5);
assert.equal(M.demolitionPlan(s,[q0,q1,p,tree]).objects,1);
assert.equal(M.demolitionPlan(s,[{...p}]).ok,false);
console.log('Demolition planner: intersecting objects, overlapping layers, queue dependencies and non-mutating plans passed.');

// Two redundant paths may each be removable individually but not together.
const V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const links=[[18,39],[18,38],[19,38],[19,39],[18,37],[19,37]].map(([x,z])=>({id:'plaza',x,z,rot:0}));
const sim=V.create();sim.updateNetwork(links);sim.guests.push({stage:'wandering',node:M.tileKey(links[4]),target:null});
assert(sim.canRemoveBatch(links,[links[1]]));assert(sim.canRemoveBatch(links,[links[2]]));assert(!sim.canRemoveBatch(links,[links[1],links[2]]));assert.equal(links.length,6);
console.log('Combined demolition protects guest access across redundant paths.');
