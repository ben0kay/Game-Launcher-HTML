'use strict';
const assert=require('node:assert/strict'),Bins=require('../games/gpt-theme-park/simulation/waste/bins.js');
const tagged={id:'future_bin',tags:['waste-disposal']},def=Bins.resolveDefinition(tagged);
assert.equal(def.capacity,100);assert.equal(def.emptyingThreshold,.85);assert(Object.isFrozen(def));
const custom=Bins.resolveDefinition({...tagged,wasteDisposal:{capacity:3,emptyingThreshold:.5}});
assert.equal(custom.capacity,3);assert.equal(Bins.resolveDefinition({id:'tree'}),undefined);
for(const raw of [{capacity:0},{capacity:1.2},{emptyingThreshold:0},{emptyingThreshold:1.1},{unexpected:true}])
 assert.throws(()=>Bins.resolveDefinition({...tagged,wasteDisposal:raw}));
assert.throws(()=>Bins.resolveDefinition({id:'not_bin',wasteDisposal:{capacity:3}}));
const model={items:{future_bin:{wasteDisposal:def,w:1,h:1},larger:{wasteDisposal:custom,w:2,h:1},tree:{}},
 inside:(x,z)=>x>=0&&x<5&&z>=0&&z<5,tileKey:({x,z})=>z*5+x,
 footprint(id,x,z,rot){const {w,h}=this.items[id];return {x,z,w:rot%2?h:w,h:rot%2?w:h}},
 operationalAvailable:(b,ready)=>ready&&b.open!==false};
const net=(paths,reachable=paths)=>({paths:new Set(paths),distance:Array.from({length:25},(_,i)=>reachable.includes(i)?0:-1)});
const b={id:'future_bin',x:2,z:2,rot:0},other={id:'future_bin',x:4,z:2,rot:0},tree={id:'tree',x:0,z:0,rot:0};
const service=Bins.create(model),graph=net([6,7,8,11,13,16,17,18],[6,7,8,11,13,16,17,18]);
for(let rot=0;rot<4;rot++){b.rot=rot;service.sync([b,other,tree],graph);assert.deepEqual(service.siteFor(b).access,[7,11,13,17]);}
assert.equal(service.siteFor(tree),null);assert.equal(service.at(13).length,2);assert(Object.isFrozen(service.at(13)));
const site=service.siteFor(b),list=service.at(7);
assert.equal(service.tryDeposit(site,7,84),'accepted');assert(!service.inspect(b).due);assert(!service.take(site,7,()=>true));
assert.equal(service.tryDeposit(site,7,1),'accepted');assert(service.inspect(b).due);assert(!service.inspect(b).full);
assert.equal(service.tryDeposit(site,7,14),'accepted');assert.equal(service.tryDeposit(site,11,1),'accepted');
assert.equal(service.tryDeposit(site,13,1),'full');assert.equal(service.tryDeposit(site,17,2),'full');assert.equal(b.wasteFill,100);assert.equal(other.wasteFill,undefined);
assert.equal(service.tryDeposit(site,6,1),'unavailable');assert.equal(service.tryDeposit(site,7,-1),'invalid');
assert(service.inspect(b).full);assert(service.inspect(b).due);assert.equal(service.inspect(other).fill,0);
assert.equal(service.at(7),list,'fill does not rebuild access index');service.sync([b,other,tree],graph);assert.equal(service.siteFor(b),site);assert.equal(service.at(7),list);
b.open=false;assert.equal(service.tryDeposit(site,7,1),'unavailable');b.open=true;
service.sync([b],net([6,7,11,13],[6,7,13]));assert.deepEqual(service.siteFor(b).access,[7,13]);assert.equal(service.tryDeposit(site,7,1),'unavailable','stale access record');
service.sync([b],net([6,8,16,18]));assert.deepEqual(service.siteFor(b).access,[]);assert(!service.inspect(b).available);
const large={id:'larger',x:1,z:1,rot:1};service.sync([large],net([1,5,7,10,12,16,2,17]));
assert.deepEqual(service.siteFor(large).access,[1,5,7,10,12,16]);
const bigSite=service.siteFor(large);assert.equal(service.tryDeposit(bigSite,1,2),'accepted');assert(service.inspect(large).due);
assert.equal(service.tryDeposit(bigSite,5,2),'full');assert.equal(large.wasteFill,2);
service.sync([],graph);assert.equal(service.tryDeposit(bigSite,1,1),'unavailable');assert.equal(service.at(1).length,0);
for(const [value,expected] of [[undefined,undefined],[0,undefined],[-5,undefined],[1.5,undefined],[Infinity,undefined],[101,100],[73,73]]){
 const from={wasteFill:value},to={};Bins.copyFill(to,from,def);assert.equal(to.wasteFill,expected);assert.equal(from.wasteFill,value);
}
const nonBin={wasteFill:4};Bins.copyFill(nonBin,nonBin,undefined);assert.equal(nonBin.wasteFill,undefined);
console.log('LITTER-02A bin definitions, cardinal access, shared capacity, atomic deposits, stale sites and fill normalization passed.');
