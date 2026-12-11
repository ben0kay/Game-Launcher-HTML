'use strict';
const assert=require('node:assert/strict'),V=require('../games/gpt-theme-park/visitors.js'),M=require('../games/gpt-theme-park/model.js');
let seed=123;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const sim=V.create({random,cap:20}),s=M.defaults();
sim.updateNetwork([{id:'garden',x:4,z:4}]);for(let i=0;i<200;i++)sim.tick(.1);assert.equal(sim.guests.length,0);
assert(M.placePaths(s,'garden',{x:19,z:39},{x:19,z:30}).ok);assert(M.placePaths(s,'plaza',{x:20,z:31},{x:24,z:31}).ok);sim.updateNetwork(s.builds);
assert.equal(sim.network.reachable.length,15);
const thoughts=new Set(),genders=new Set(),ages=new Set(),mobility=new Set();let blocked=false,max=0;
for(let i=0;i<2100;i++){sim.tick(.1);max=Math.max(max,sim.guests.length);for(const g of sim.guests){thoughts.add(g.thought);genders.add(g.gender);ages.add(g.ageGroup);mobility.add(g.mobility);if(g.inside){const k=M.tileKey({x:Math.floor(g.x/2),z:Math.floor(g.z/2)});assert(sim.network.paths.has(k),'guest left path');if(!sim.canRemove(s.builds,s.builds.find(b=>b.x===19&&b.z===39)))blocked=true}assert([g.hunger,g.thirst,g.toilet,g.energy,g.mood,g.boredom].every(x=>x>=0&&x<=100))}}
assert(sim.stats().departures>0);assert(max<=20);assert(blocked);assert(thoughts.has('bored'));assert.equal(genders.size,2);assert.equal(ages.size,4);assert.equal(mobility.size,3);
const isolated=V.create({random,cap:3});isolated.updateNetwork([{id:'garden',x:19,z:39}]);for(let i=0;i<900;i++)isolated.tick(.1);assert(isolated.stats().departures>0,'single tile guests can leave');
// Read-only selected visitor route follows actual next-hop maps.
const turn=V.graph([{id:'garden',x:19,z:39},{id:'garden',x:19,z:38},{id:'garden',x:20,z:38},{id:'garden',x:21,z:38}]);
const key=(x,z)=>M.tileKey({x,z}),a=key(19,39),b=key(19,38),c=key(20,38),d=key(21,38);
const map=new Int16Array(M.KEY_COUNT).fill(-1);map[a]=b;map[b]=c;map[c]=d;
const ride={build:{id:'carousel'},route:map},rides=new Map([['r',ride]]),shops=new Map();
const g={...V.center(a),node:a,target:b,stage:'headingRide',rideId:'r'};
const route=V.destinationRoute(g,turn,rides,shops);
assert.deepEqual(route.points,[a,b,c,d].map(V.center));
assert.equal(route.label,M.items.carousel.name);
assert.equal(g.target,b,'inspection never changes simulation');
assert.deepEqual(V.destinationRoute({...g,stage:'wandering'},turn,rides,shops).points,[a,b].map(V.center));
assert.deepEqual(V.destinationRoute({...g,...V.center(d),node:d,target:c,stage:'leaving'},turn,rides,shops).points,[...[d,c,b,a].map(V.center),{x:V.center(a).x,z:87.5}]);
assert.equal(V.destinationRoute({...g,stage:'riding'},turn,rides,shops).points.length,1);
map[c]=b;assert.equal(V.destinationRoute(g,turn,rides,shops).points.length,3,'cycles stop');
const shop={build:{id:'lemonade'},route:map};shops.set('s',shop);
assert.equal(V.destinationRoute({...g,stage:'headingShop',shopId:'s'},turn,rides,shops).label,M.items.lemonade.name);
assert.equal(V.destinationRoute({...g,stage:'gone'},turn,rides,shops).points.length,0);
console.log('Visitor foundation: connected graph, path-only motion, needs, age and mobility, exits, cap and demolition protection passed.');
