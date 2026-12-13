'use strict';

const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js');
const V=require(root+'simulation/visitors/visitors.js');
const F=require(root+'simulation/facilities/facilities.js');
const Needs=require(root+'simulation/visitors/needs.js');
const R=require(root+'simulation/rides/rides.js');
const Shops=require(root+'simulation/facilities/shops.js');
const Carnival=require(root+'simulation/facilities/carnival.js');

const demand=F.createDemand(),shops=Shops.create(()=>0,demand);
const registry=F.create(R.create(),shops,Carnival.create(),demand);
Needs.registerServiceNeed({id:'cooling',label:'Cooling'});
assert.throws(()=>Needs.registerServiceNeed({id:'cooling',label:'Another name'}),/Duplicate/);
assert.throws(()=>registry.register({id:'invalid'}),/requires find/);

const marker={id:'tree',x:12,z:12,rot:0};
const site={id:'cooling_test',capacity:1,available:true,guest:null};
const provider={
 id:'synthetic',
 find:id=>id===site.id&&site.present?site:null,
 records:()=>site.present?[site]:[],
 describe:r=>({...r,effects:{cooling:true},occupied:0,reserved:Number(!!r.guest),waiting:Number(!!r.guest),busy:!!r.guest,eligible:g=>g.cooling>=60}),
 sync:builds=>{site.present=builds.includes(marker);if(!site.present)site.guest=null;},
 admit:(g,r)=>{if(!r.available||r.guest||g.cooling<60)return false;r.guest=g;return true;},
 cancel:(g,r)=>{if(r.guest!==g)return false;r.guest=null;return true;},
 protects:b=>b===marker&&!!site.guest
};
registry.register(provider);
assert.throws(()=>registry.register(provider),/Duplicate facility provider/);
const row=need=>registry.demandSummary().find(entry=>entry.need===need);
registry.sync([marker],V.graph([]));
assert(registry.providerIds().includes('synthetic'));
assert([...registry.all()].some(item=>item.providerId==='synthetic'));
const visitor={cooling:80,money:10};
registry.reportMiss(visitor,'cooling',5);
registry.reportMiss(visitor,'cooling',5);
assert.equal(row('cooling').missed,1);
assert.equal(row('cooling').reason,'Full');
assert.equal(row('cooling').capacity,1);
assert(registry.admit(site.id,visitor,undefined,'synthetic'));
assert(!registry.admit(site.id,visitor));
assert.equal(row('cooling').waiting,1);
assert(registry.protectsBatch([marker],[marker],null));
assert(registry.cancel(site.id,visitor));
assert(!registry.cancel(site.id,visitor));
site.available=false;
assert.equal(registry.get(site.id).state,'unavailable');
assert(!registry.admit(site.id,visitor));
assert.equal(row('cooling').capacity,0);
registry.sync([],V.graph([]));
assert.equal(registry.get(site.id),null);
assert.equal(row('cooling').waiting,0);
demand.advance(720);
assert.equal(row('cooling').missed,0);
Needs.relieve(visitor,'cooling',25);
assert.equal(visitor.cooling,55);
assert.equal(visitor.money,10);

// Exercise admission and safe cancellation through a real indoor provider.
const path=[39,38,37].map(z=>({id:'plaza',x:19,z,rot:0}));
const toilet={id:'restroom',x:19,z:35,rot:0,price:3,visitCapacity:1,visitSeconds:1};
const builds=[...path,toilet],net=V.graph(builds),id=M.ownerKey(toilet);
registry.sync(builds,net);
const entry=registry.get(id).entry;
const guest=()=>({...V.center(entry),node:entry,target:null,stage:'wandering',pace:2,walk:0,
  stamina:100,money:10,toilet:90,mood:80,elapsed:0});
const a=guest(),b=guest();
assert(registry.admit(id,a));
assert(!registry.admit(id,a),'duplicate admission must not reserve a queue slot');
assert(registry.admit(id,b));
assert.equal(row('toilet').waiting,1);
assert(registry.cancel(id,b));
assert(!registry.cancel(id,b));
assert(!registry.cancel(id,a),'accepted service finishes safely');
assert(registry.protects(toilet));
M.setDownReason(toilet,'manual',true);
assert(!registry.admit(id,guest()));
let paid=0;
for(let i=0;i<120;i++)shops.tick(.1,fee=>paid+=fee);
assert.equal(paid,3);
assert.equal(a.money,7);
assert.equal(a.toilet,0);
assert.equal(b.money,10);
assert.equal(b.toilet,90);
assert.equal(b.node,entry);
assert.equal(row('toilet').waiting,0);
assert(!registry.protects(toilet));
registry.sync(path,V.graph(path));
assert.equal(registry.get(id),null);
console.log('Facility registration, extensible demand, close/removal, safe cancellation and single-charge behavior passed.');
