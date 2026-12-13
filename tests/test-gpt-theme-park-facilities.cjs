'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const F=require('../games/gpt-theme-park/simulation/facilities/facilities.js');

const path=[39,38,37,36].map(z=>({id:'plaza',x:19,z,rot:0}));
const bench={id:'bench',x:18,z:36,rot:3};
const sim=V.create({random:()=>.5,cap:3});
sim.updateNetwork([...path,bench]);
const id=M.ownerKey(bench),registry=sim.facilities,rest=registry.amenities;
const gate=M.tileKey(path[0]),entry=M.tileKey(path.at(-1));
const guest=(node,extra={})=>({...V.center(node),stage:'wandering',stamina:40,pace:2,visitTime:45,money:0,walk:0,node,...extra});
const a=guest(entry),b=guest(gate),c=guest(gate);
assert.equal(registry.get(id).price,0);
assert.equal(registry.get(id).entry,entry);
assert(!rest.seek(guest(entry,{mobility:'wheelchair'})));
assert(rest.seek(a));
assert(rest.seek(b));
assert(!rest.seek(c));
assert.equal(registry.get(id).reserved,2);
assert.equal(registry.get(id).state,'busy');
for(let i=0;i<40;i++)rest.tick(.1);
assert.equal(a.stage,'resting');
assert.equal(a.heading,Math.PI/2);
const pose=F.seatPose(bench,M.items.bench.amenity.slots[0]);
assert.deepEqual({x:a.x,y:a.y,z:a.z,heading:a.heading},pose);
assert.equal(registry.get(id).occupied,1);
assert(rest.protects(null,V.graph(path.slice(0,-1))));
assert(sim.canRemove([...path,bench],bench));
sim.updateNetwork(path);
assert.equal(a.stage,'wandering');
assert.equal(a.node,entry);
assert.equal(b.stage,'wandering');
assert.equal(registry.get(id),null);

const paid=[];
const live=V.create({random:()=>.5,cap:1,onPayment:amount=>paid.push(amount)});
live.updateNetwork([...path,bench]);
for(let i=0;!live.guests[0]?.inside&&i<150;i++)live.tick(.1);
const walker=live.guests[0];
assert(walker.inside);
walker.stamina=45;
let seated=false,recovered=false;
for(let i=0;i<500&&!recovered;i++){
 live.tick(.1);
 if(walker.stage==='resting')seated=true;
 if(seated&&walker.stage==='wandering'&&walker.stamina>54)recovered=true;
}
assert(seated&&recovered,'visitor reserves, sits, recovers stamina and returns to a path');
assert.deepEqual(paid,[]);
assert.equal(live.facilities.get(id).occupied,0);

const options=[0,1,2,3].map(rot=>F.seatPose({...bench,rot},M.items.bench.amenity.slots[0]));
assert.equal(new Set(options.map(p=>p.heading)).size,4);
for(const {x,z} of options)assert(Math.abs(x-37)<1&&Math.abs(z-73)<1);
console.log('Facilities: rotated seat poses, free reservations, capacity, stamina recovery and removal passed.');
