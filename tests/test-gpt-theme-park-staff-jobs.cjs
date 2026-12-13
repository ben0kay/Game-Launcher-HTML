'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model');
const V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const R=require('../games/gpt-theme-park/simulation/rides/rides.js');
const Staff=require('../games/gpt-theme-park/simulation/staff/staff.js');

const park=M.defaults();
park.staff=[{id:'janitor_ella'},{id:'maya'}];
const result=M.placePaths(park,'plaza',{x:19,z:37},{x:19,z:39});
assert(result.ok);
const build=result.tiles[0],entry=M.tileKey({x:19,z:39});
const network=V.graph(park.builds);
assert(network.distance[entry]>=0);
const route=R.routeMap(network,entry);
let active=true,progress=0,cancelled=0,completed=0;
const provider={
 id:'test-janitor',label:'Checking',roleIds:['janitor','mechanic'],priority:10,
 eligible:worker=>worker.stars>=4&&worker.roleId==='janitor',
 sites:()=>active?[build]:[],
 target:()=>({build,entry,route,waypoints:[{...V.center(entry),x:V.center(entry).x+.5}],
  safe:()=>true,advance(_worker,minutes){progress+=minutes;return progress>=2},
  complete(){completed++},cancel(){cancelled++}})
};
assert.throws(()=>Staff.create(park,Math.random,{jobProviders:[provider,provider]}),/duplicate/);
assert.throws(()=>Staff.create(park,Math.random,{jobProviders:[{...provider,roleIds:['unknown']}]}),/Invalid staff job/);
const crew=Staff.create(park,()=>0,{jobProviders:[{...provider,id:'low-priority',priority:0},provider],repairPolicy:{minutes:30}});
crew.sync(park.builds,network);
for(const worker of crew.workers)Object.assign(worker,V.center(entry),{node:entry,target:null});
const [janitor,mechanic]=crew.workers;
crew.tick(.1);
assert.equal(janitor.job.provider.id,'test-janitor');
assert(!mechanic.job);
for(let i=0;i<30&&janitor.job?.phase!=='work';i++)crew.tick(.1);
assert.equal(janitor.job.phase,'work');
active=false;
for(let i=0;i<30&&janitor.job;i++)crew.tick(.1);
assert.equal(janitor.job,null);
assert.equal(cancelled,1);
assert.equal(completed,0);
assert.equal(janitor.node,entry);
active=true;
for(let i=0;i<100&&!completed;i++)crew.tick(.1);
assert.equal(completed,1);
assert.equal(crew.repairInfo({id:'carousel'}).minutes,30);
console.log('Staff job provider validation, multi-role eligibility, priority, safe cancellation, completion and repair policy passed.');
