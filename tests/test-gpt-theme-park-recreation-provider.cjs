'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const V=require(root+'simulation/visitors/visitors.js');
const Policy=require(root+'simulation/visitors/recreation-policy.js');
const Route=require(root+'simulation/visitors/route-choice.js');
const Lab=require(root+'debug/visitor-lab.js');
const Pop=require(root+'debug/visitor-population.js');
const path=[39,38,37,36].map(z=>({id:'plaza',x:19,z,rot:0}));
const calm={age:35,hunger:0,thirst:0,toilet:0,stamina:100,money:40};
let open=true,claim=null,route,entry,payments=0,rolls=0,completed=0,cancelled=0,admissions=0,seenFlushed=false;
const offer=Object.freeze({name:'Fixture destination'});
function release(g){
 if(claim!==g)return;
 claim=null;
 g.stage='wandering';g.target=null;g.turnWait=1;
}
function advance(g){
 if(!open){cancelled++;release(g);return false;}
 if(g.node===entry){g.stage='fixtureVisit';g.target=null;g.fixtureTime=1;return true;}
 const next=route[g.node];
 if(!(next>=0)){cancelled++;release(g);return false;}
 g.target=next;return true;
}
const channel={
 id:'fixtureTour',label:'Fixture tour',eligible:g=>open&&!claim&&!g.fixtureSeen,
 offer:()=>offer,weight:()=>1,select:(_g,o)=>o,
 admit(g){
  assert(!claim);
  seenFlushed ||= g.routineNeeds?.elapsed===0;
  admissions++;claim=g;g.fixtureSeen=true;g.stage='headingFixture';
  return advance(g);
 },
 preview(_g,o,probability,_settings,details){details.push({label:o.name,probability});}
};
const sim=V.create({random:()=>{rolls++;return .5},cap:1,parkOpen:()=>open,recreationChannels:[channel]});
sim.registerActivity({
 id:'fixtureTour',priority:50,tryStart:()=>false,headingStage:'headingFixture',managedStages:['fixtureVisit'],
 advance,leavesWhileHeading:true,needsProfile:g=>g.stage==='headingFixture'?'walking':'resting',
 route:g=>g.stage==='fixtureVisit'?{label:offer.name,complete:true}:{label:offer.name,next:route},
 tick(dt){
  if(claim?.stage!=='fixtureVisit')return;
  claim.fixtureTime-=dt;
  if(claim.fixtureTime>1e-8)return;
  claim.money--;payments++;completed++;release(claim);
 },
 onDeparture(g){if(claim===g){cancelled++;release(g);}}
});
sim.updateNetwork(path);
entry=sim.network.reachable.at(-1);
route=Route.routeMap(sim.network,entry);
sim.setTuning({decisions:{explore:0}});
assert.equal(V.create().recreationPolicy.labels.fixtureTour,undefined);
const before=rolls;
const report=Lab.buildReport(sim,sim.tuning,calm,2,'coaster',10);
assert.equal(report.activityForecasts[2].preview.probabilities.fixtureTour,1);
assert.deepEqual(report.activityForecasts[2].preview.details,[{label:offer.name,probability:1}]);
assert.equal(Pop.labelsFor(sim).fixtureTour,'Fixture tour');
const population=Pop.create(sim,sim.tuning,{count:100},calm);
assert(population.step(100));
assert.equal(population.result().active.choices.fixtureTour,1);
assert.deepEqual([rolls,admissions,payments,claim,sim.guests.length],[before,0,0,null,0]);
const wait=(condition)=>{for(let i=0;i<400&&!condition();i++)sim.tick(.1,undefined,true,false,5);assert(condition());};
sim.spawnGuests(1);
const gate=sim.network.roots[0];
function atGate(guest){
 Object.assign(guest,V.center(gate),{node:gate,target:null,stage:'wandering',inside:true,turnWait:0,recreationCooldown:0});
}
atGate(sim.guests[0]);
wait(()=>claim?.stage==='headingFixture');
assert.equal(sim.previewVisitor(calm).probabilities.fixtureTour,0,'capacity is observed without booking');
assert.equal(sim.destinationRoute(claim).label,offer.name);
const visitor=claim,money=visitor.money,state=JSON.stringify(visitor),previewRolls=rolls;
sim.previewVisitor(calm);
assert.equal(JSON.stringify(visitor),state);
assert.equal(rolls,previewRolls);
wait(()=>completed===1);
assert.deepEqual([claim,payments,visitor.money,visitor.stage],[null,1,money-1,'wandering']);
assert(seenFlushed,'the existing needs accumulator is empty at admission');

visitor.fixtureSeen=false;
atGate(visitor);
wait(()=>claim===visitor&&claim.stage==='headingFixture');
open=false;
wait(()=>cancelled===1);
assert.deepEqual([claim,payments,admissions],[null,1,2]);
wait(()=>sim.stats().departures===1);
assert.equal(sim.stats().departureReasons.parkClosed,1);

const withChannel=extra=>Policy.create([...Policy.channels,extra]);
for(const id of ['ride','explore','food','constructor'])assert.throws(()=>withChannel({...channel,id}),/Invalid recreation channel/);
for(const hook of ['eligible','select','preview'])
 assert.throws(()=>withChannel({id:'fixture',label:'Fixture',weight:()=>1,[hook]:()=>true}),/requires an offer/);
const inherited=Object.assign(Object.create({eligible:()=>false}),{id:'inherited',label:'Inherited',weight:()=>1,offer:()=>offer});
assert.throws(()=>withChannel(inherited),/Invalid recreation hook/);
assert.throws(()=>V.create({recreationChannels:[{id:'empty',label:'Empty',weight:()=>1}]}),/requires offer and admission/);
assert.throws(()=>withChannel(Object.defineProperty({...channel},'eligible',{enumerable:false})),/Invalid recreation hook/);
let selections=0;
const guarded=withChannel({...channel,select:()=>{selections++;return null},admit:()=>assert.fail('invalid admission')});
assert.equal(guarded.start(channel.id,{},{}),false);
assert.equal(selections,0);
assert.equal(guarded.start(channel.id,{},{[channel.id]:offer}),false);
assert.equal(selections,1);
const rejected=withChannel({...channel,select:()=>false,admit:()=>assert.fail('failed selection must not admit')});
assert.equal(rejected.start(channel.id,{},{[channel.id]:offer}),false);
console.log('CORE-15D synthetic recreation: live selection, capacity, movement, completion, departure, preview isolation and setup guards passed.');
