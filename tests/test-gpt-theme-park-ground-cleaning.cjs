'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js'),V=require(root+'simulation/visitors/visitors.js');
const Staff=require(root+'simulation/staff/staff.js'),Ground=require(root+'simulation/waste/ground-mess.js');
const Local=require(root+'simulation/staff/local-jobs.js'),Cleaning=require(root+'simulation/staff/ground-cleaning.js');
const park=M.defaults(),key=z=>M.tileKey({x:19,z});
park.builds=Array.from({length:13},(_,i)=>({id:'plaza',x:19,z:39-i,rot:0}));
park.builds.push({id:'staff_canteen',x:15,z:33,rot:0},...Array.from({length:4},(_,i)=>({id:'plaza',x:15+i,z:36,rot:0})));
const net=V.graph(park.builds),mess=Ground.create(M,park);mess.sync(net);
const provider=Cleaning.create(()=>mess),workers=['ella','noah','amina'].map(id=>({id,roleId:'janitor',node:key(39),target:null}));
const far=mess.place('litter',key(30));
const local=Local.create([provider]);
local.tick(0);
assert(workers.every(w=>local.discover(w,net,()=>false)===null));
local.tick(3);
assert(workers.every(w=>local.discover(w,net,()=>false)===null),'nine steps is out of range');
mess.remove(far.id);
const near=mess.place('litter',key(31));
local.tick(3);
const matches=workers.map(w=>local.discover(w,net,()=>false)).filter(Boolean);
assert.equal(matches.length,2,'even a long simulation slice has a shared search cap');
assert.equal(matches[0].target.entry,key(31));
assert.equal(matches[0].route.length,8);
local.tick(.1);
assert(workers.some(w=>local.discover(w,net,()=>false)),'deferred worker can use the next slice');
assert(provider.target(near).advance({stars:5},3.5));
assert(!provider.target(near).advance({stars:3},3.5));

park.staff=[{id:'janitor_ella'},{id:'janitor_noah'}];
const crew=Staff.create(park,()=>.5,{groundMess:()=>mess});
crew.sync(park.builds,net);
for(const w of crew.workers){
 Object.assign(w,V.center(key(35)),{node:key(35),target:null});
 assert(crew.setPatrol(w,[key(35),key(37)]));
}
function until(predicate,limit=250){
 for(let i=0;i<limit&&!predicate();i++){park.minutes+=.1;crew.tick(.1);}
 assert(predicate(),'expected janitor lifecycle state');
}
const revision=mess.localRevision(near.tile);
until(()=>crew.workers.some(w=>w.job?.phase==='work'));
const cleaner=crew.workers.find(w=>w.job);
assert.equal(crew.workers.filter(w=>w.job).length,1);
assert.equal(Staff.activity(cleaner),'Cleaning Litter');
cleaner.stamina=0;cleaner.hunger=95;cleaner.welfareCheck=0;
until(()=>!mess.at(near.tile));
assert.equal(cleaner.job,null);
assert.deepEqual(cleaner.record.patrol,[key(35),key(37)]);
until(()=>!!cleaner.rest);
assert.equal(cleaner.rest.build.id,'staff_canteen');
assert(mess.localRevision(near.tile)>revision);
assert(net.paths.has(near.tile));
const again=mess.place('litter',near.tile);
until(()=>crew.workers.some(w=>w.job));
const doomed=crew.workers.find(w=>w.job);
const remaining=park.builds.filter(build=>M.tileKey(build)!==near.tile),changed=V.graph(remaining);
mess.sync(changed);crew.sync(remaining,changed);
assert(!doomed.job);
assert(!mess.remove(again.id));
console.log('Janitor cleaning: bounded radius and budget, exclusive claims, qualifications, zero stamina, tile revision and topology cancellation passed.');
