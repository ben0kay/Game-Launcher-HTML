'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model');
const V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const F=require('../games/gpt-theme-park/simulation/facilities/facilities.js');
const Shops=require('../games/gpt-theme-park/simulation/facilities/shops.js');
const R=require('../games/gpt-theme-park/simulation/rides/rides.js');
const Carnival=require('../games/gpt-theme-park/simulation/facilities/carnival.js');

const path=[39,38,37].map(z=>({id:'plaza',x:19,z,rot:0}));
const lemonade={id:'lemonade',x:19,z:35,rot:0};
const demand=F.createDemand(),shops=Shops.create(()=>0,demand);
const registry=F.create(R.create(),shops,Carnival.create(),demand);
const row=need=>registry.demandSummary().find(entry=>entry.need===need);
const node=M.tileKey(path.at(-1));
const thirsty=extra=>({...V.center(node),node,thirst:90,money:10,...extra});

registry.sync(path,V.graph(path));
const first=thirsty();
shops.audit(first);
shops.audit(first);
assert.equal(row('thirst').missed,1);
assert.equal(row('thirst').reason,'No facility');

registry.sync([...path,lemonade],V.graph(path));
const counter=shops.shops.get(M.ownerKey(lemonade));
const a=thirsty(),b=thirsty();
assert.equal(shops.destination(a,()=>0),counter);
shops.audit(a,counter);
assert.equal(row('thirst').missed,1,'an assigned service is not missed');
assert(shops.join(a,counter)&&shops.join(b,counter));
assert.equal(row('thirst').occupied,2);
assert.equal(row('thirst').capacity,2);
for(let i=0;i<5;i++)shops.audit(thirsty());
assert.equal(row('thirst').reason,'Full');
assert.equal(row('thirst').level,'Moderate');
assert.equal(row('thirst').missed,6);
demand.advance(720);
assert.equal(row('thirst').missed,0,'old demand expires');

const sim=V.create({random:()=>.5,cap:1});
sim.updateNetwork(path);
for(let i=0;i<180&&!sim.guests[0]?.inside;i++)sim.tick(.1);
const guest=sim.guests[0];
assert(guest.inside);
Object.assign(guest,V.center(node),{node,target:null,stage:'wandering',turnWait:0,shopCooldown:0,hunger:90,thirst:90,toilet:90,stamina:50});
sim.tick(.1);
assert(sim.facilities.demandSummary().every(entry=>entry.missed===1),'guest decisions register all unmet needs even before a facility is built');
console.log('Facility demand: unmet needs, deduplication, alternative service, occupancy and expiry passed.');
