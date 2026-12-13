'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const Staff=require('../games/gpt-theme-park/simulation/staff/staff.js');
const Routes=require('../games/gpt-theme-park/simulation/visitors/route-choice.js');

function fixture(staff=[{id:'sam'}], options={}){
 const park=M.defaults();
 const canteen=M.place(park,'staff_canteen',16,33).build;
 const restroom=M.place(park,'staff_restroom',21,34).build;
 const publicToilet=M.place(park,'restroom',24,34).build;
 const p=(x,z)=>({x,z});
 assert(M.placePaths(park,'plaza',p(15,36),p(26,36)).ok);
 assert(M.placePaths(park,'plaza',p(19,37),p(19,39)).ok);
 park.minutes=Math.max(...park.builds.filter(M.constructing).map(b=>b.completesAt));
 M.finishConstruction(park.builds,park.minutes);
 park.staff=staff;
 const crew=Staff.create(park,()=>.5,options);
 const net=V.graph(park.builds);
 const entry=M.tileKey(p(19,36));
 crew.sync(park.builds,net);
 for(const worker of crew.workers)Object.assign(worker,V.center(entry),{node:entry,target:null,hidden:false});
 return {park,crew,canteen,restroom,publicToilet,net,entry};
}
function until(crew,condition,steps=1000){
 for(let i=0;i<steps&&!condition();i++)crew.tick(.1);
 assert(condition(),'expected welfare or dispatch transition');
}

const a=fixture();
assert.equal(a.crew.welfareInfo(a.canteen).capacity,12);
assert.equal(a.crew.welfareInfo(a.restroom).capacity,4);
const visitor=V.create();
let guestAdmissions=0;
visitor.facilities.register({
 id:'visitor-test',find:id=>id==='test'?a.canteen:null,records:()=>[a.canteen],
 describe:build=>({id:'test',build,assetId:build.id,available:true}),sync(){},
 admit(){guestAdmissions++;return true},cancel(){return false},protects(){return false}
});
visitor.updateNetwork(a.park.builds);
assert(!visitor.facilities.get('test','visitor-test').available);
assert(!visitor.facilities.admit('test',{},null,'visitor-test'));
assert.equal(guestAdmissions,0);
assert(![...visitor.facilities.all()].some(f=>f.assetId===a.restroom.id&&f.available));

const worker=a.crew.workers[0],startCash=a.park.cash;
Object.assign(worker,{hunger:85,thirst:78,toilet:0});
until(a.crew,()=>worker.rest?.phase==='serving');
assert.equal(worker.rest.build,a.canteen);
assert(a.crew.protects(a.canteen));
assert(a.crew.protectsAccess(a.park.builds.filter(b=>!M.publicPath(b.id))));
until(a.crew,()=>!worker.rest&&worker.hunger<15);
assert(worker.thirst<15);
assert.equal(startCash-a.park.cash,a.park.payroll.paid,'employee never pays a service fee');
const saved=M.normalize(JSON.parse(JSON.stringify(a.park)));
assert.equal(saved.staff[0].hunger,worker.hunger);
assert(!Staff.create(saved).workers[0].rest);

const crowded=fixture(['sam','maya','lucas','janitor_ella','scientist_alex'].map(id=>({id,hunger:0,thirst:0,toilet:85})));
crowded.crew.tick(.1);
assert.equal(crowded.crew.welfareInfo(crowded.restroom).reserved,4);
const waiting=crowded.crew.workers.find(w=>!w.rest);
assert(waiting.welfareWarning.includes('toilets'));
assert(crowded.crew.dismiss(crowded.crew.workers.find(w=>w.rest)));
assert.equal(crowded.crew.welfareInfo(crowded.restroom).reserved,3);
until(crowded.crew,()=>waiting.rest?.build===crowded.restroom);
until(crowded.crew,()=>waiting.rest?.phase==='serving');
crowded.restroom.open=false;
crowded.crew.tick(.1);
assert.equal(waiting.toilet>=85,true,'closing prevents service relief');
assert.equal(waiting.rest?.phase,'exit');
crowded.park.builds=crowded.park.builds.filter(b=>b!==crowded.restroom&&!M.publicPath(b.id));
crowded.crew.sync(crowded.park.builds,V.graph(crowded.park.builds));
assert(!waiting.rest);
assert(!waiting.staffInterior);

let target,progress=0;
const job={id:'welfare-test',label:'Working at',roleIds:['mechanic'],sites:()=>target?[target.build]:[],target:()=>target};
const b=fixture(undefined,{jobProviders:[job]});
target={build:b.canteen,entry:b.entry,route:Routes.routeMap(b.net,b.entry),waypoints:[],safe:()=>true,
 advance(){progress++;return false;}};
b.crew.sync(b.park.builds,b.net);
const assistant=b.crew.workers[0];
until(b.crew,()=>progress>0);
assistant.hunger=75;
for(let i=0;i<30;i++)b.crew.tick(.1);
assert(assistant.job&&!assistant.rest,'ordinary hunger does not interrupt finite work');
assistant.hunger=98;
until(b.crew,()=>assistant.rest?.phase==='serving');
const partial=progress;
assert(!assistant.job&&partial>0);
until(b.crew,()=>progress>partial);
assert.equal(assistant.rest,null);

const suspended=fixture();
const unpaid=suspended.crew.workers[0];
Object.assign(unpaid,{hunger:95,thirst:85});
until(suspended.crew,()=>unpaid.rest?.phase==='serving');
suspended.park.cash=0;
until(suspended.crew,()=>suspended.crew.payrollInfo().suspended);
assert.notEqual(unpaid.rest?.phase,'serving');
until(suspended.crew,()=>!unpaid.rest);
assert(unpaid.hunger>85,'unfunded egress grants no welfare relief');

console.log('OPS-02 visitor exclusion, reservations, relief, job interruption, payroll, safe exits and persisted needs passed.');
