'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const layouts=require('../games/gpt-theme-park/assets/layouts.js');
const clone=value=>JSON.parse(JSON.stringify(value));
const point=(x,z)=>({x,z});
const target=point(25,25);
const rotationSet=[0,1,2,3];
const research=['unlock_ferris_wheel','unlock_kraken','engineering_rapid_loading'];
function parkWith(builds,staff){
 const park=M.defaults();
 park.cash=0;
 park.progression.completedResearch=research.slice();
 park.progression.acquiredBlueprints=research.slice();
 park.builds=builds;
 if(staff)park.staff=staff;
 const original=clone(park),restored=M.normalize(park);
 assert(restored,'fixture must be valid');
 assert.deepEqual(park,original,'normalization must not mutate input');
 return restored;
}
function unchanged(park,b,fn,label){
 const before=clone(park),builds=park.builds;
 const result=fn();
 assert.deepEqual(park,before,label+' must not mutate park');
 assert.equal(park.builds,builds,label+' retains the build array');
 assert(park.builds.includes(b),label+' retains the source object');
 return result;
}
let moves=0,blocked=0;
for(const [id,layout] of Object.entries(layouts)){
 for(const rot of rotationSet){
  const legacy=layout.legacy[1],item=M.items[legacy],current=M.items[id];
  const record={id,x:4,z:4,rot,condition:73,open:false,hazard:true,wearMultiplier:1.2,durabilityBonus:5,resistanceBonus:7};
  if(item.ride)record.price=17;
  const old={...record,id:legacy};
  const builds=[record];
  let staff;
  if(item.ride){
   const entrance=M.buildingPorts(old).find(p=>p.role==='entrance');
   assert(entrance,id+' legacy entrance');
   builds.push({id:'queue',x:entrance.x,z:entrance.z,rot:0,owner:M.ownerKey(old),order:0});
   staff=[{id:'attendant_mila',roleId:'ride_attendant',home:'',assignment:{provider:'ride-attendant-post',assetId:legacy,owner:M.ownerKey(old)}}];
  }
  const park=parkWith(builds,staff),b=park.builds[0];
  assert.equal(b.id,legacy);
  assert.equal(b.layout,undefined);
  assert.deepEqual(M.footprint(b.id,b.x,b.z,b.rot),{x:4,z:4,w:rot%2?item.h:item.w,h:rot%2?item.w:item.h});
  assert.deepEqual(M.normalize(clone(park)),park,'unmoved legacy save round trip');
  if(staff)assert.equal(park.staff[0].assignment.assetId,legacy);
  const moved=unchanged(park,b,()=>M.structureMovePlan(park,b,target,rot,undefined,true),id+' move preview');
  assert(moved.ok,id+' rotation '+rot+': '+moved.reason);
  const n=moved.build,f=M.footprint(id,n.x,n.z,n.rot);
  assert.equal(n.id,id);assert.equal(n.layout,layout.current);assert.equal(n.rot,rot);
  assert.deepEqual(f,{x:target.x-Math.floor((rot%2?current.h:current.w)/2),z:target.z-Math.floor((rot%2?current.w:current.h)/2),w:rot%2?current.h:current.w,h:rot%2?current.w:current.h});
  for(const key of ['condition','open','hazard','wearMultiplier','durabilityBonus','resistanceBonus'])assert.equal(n[key],b[key],id+' preserves '+key);
  if(item.ride){
   assert.equal(M.guestPrice(n),17);
   assert(!moved.builds.some(o=>o.id==='queue'&&o.owner===M.ownerKey(b)),'old queue removed with move');
  }
  const outside=unchanged(park,b,()=>M.structureMovePlan(park,b,point(-1000,-1000),rot,undefined,true),id+' outside');
  assert(!outside.ok,'outside park must fail');blocked++;
  // A tile in the enlarged target footprint must reject the move, not resize
  // the existing object or remove its queue/assignment.
  const obstacle={id:'tree',x:target.x,z:target.z,rot:0};
  park.builds.push(obstacle);
  const occupied=unchanged(park,b,()=>M.structureMovePlan(park,b,target,rot,undefined,true),id+' occupied');
  assert(!occupied.ok,occupied.reason);assert.match(occupied.reason,/occupied/);blocked++;
  park.builds.pop();
  if(item.ride){
   const port=M.buildingPorts(n).find(p=>p.role==='entrance');
   park.builds.push({id:'tree',x:port.x,z:port.z,rot:0});
   const access=unchanged(park,b,()=>M.structureMovePlan(park,b,target,rot,undefined,true),id+' access');
   assert(!access.ok);assert.match(access.reason,/Entrance and exit/);blocked++;
   park.builds.pop();
  }
  const commit=M.structureMovePlan(park,b,target,rot,undefined,true);
  assert(commit.ok,commit.reason);
  M.moveStaffAssignments(park.staff,b,commit.build);
  park.builds=commit.builds;
  assert.equal(park.cash,0,'relocation is not a new purchase');
  assert(!park.builds.includes(b));
  if(staff)assert.deepEqual(park.staff[0].assignment,{provider:'ride-attendant-post',assetId:id,owner:M.ownerKey(commit.build)});
  const saved=M.normalize(clone(park));
  assert(saved,id+' moved save is readable');
  assert.deepEqual(saved,park,'current layout round trip');
  moves++;
 }
}
// Real upgrade, same authoritative move transaction. Pending paid work must
// remain intact and block relocation; completed work follows the asset.
const installed=parkWith([{id:'coaster',x:4,z:4,rot:0,condition:81,price:12,installedUpgrades:['rapid_loading']}]);
const coaster=installed.builds[0];
const moved=unchanged(installed,coaster,()=>M.structureMovePlan(installed,coaster,target),'installed upgrade');
assert(moved.ok,moved.reason);
assert.deepEqual(moved.build.installedUpgrades,['rapid_loading']);
assert.notEqual(moved.build.installedUpgrades,coaster.installedUpgrades);
assert.equal(moved.build.price,12);
assert.equal(moved.build.condition,81);
installed.builds=moved.builds;
assert.deepEqual(M.normalize(clone(installed)),installed);
const work={id:'rapid_loading',paidCost:900,duration:80,elapsed:23};
const pending=parkWith([{id:'coaster',x:4,z:4,rot:0,upgradeWork:work}]);
const active=pending.builds[0];
const denied=unchanged(pending,active,()=>M.structureMovePlan(pending,active,target),'paid work');
assert(!denied.ok);assert.match(denied.reason,/paid retrofit/);
assert.deepEqual(active.upgradeWork,work);
assert.deepEqual(M.normalize(clone(pending)),pending);
// No compatible live legacy upgrade exists today. A deliberately incompatible
// state must be rejected, never silently dropped by a conversion.
const incompatible=parkWith([{id:'ferris_wheel',x:4,z:4,rot:0}]);
const old=incompatible.builds[0];
old.installedUpgrades=['rapid_loading'];
const refused=unchanged(incompatible,old,()=>M.structureMovePlan(incompatible,old,target),'incompatible upgrade');
assert(!refused.ok);assert.match(refused.reason,/lose installed upgrades/);
assert.equal(M.normalize(clone(incompatible)),null);
console.log('CORE-17C: '+moves+' legacy moves, '+blocked+' blocked destinations, original and relocated saves, queue/attendant ownership and paid upgrades passed.');
