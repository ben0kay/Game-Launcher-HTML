'use strict';
const assert=require('node:assert/strict');
const V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');

const planner=V.createActivityPlanner(),trace=[];
planner.register({id:'ride',priority:40,tryStart:()=>{trace.push('ride');return true},tick:()=>trace.push('ride tick'),tickPriority:20});
planner.register({id:'service',priority:10,headingStage:'headingExample',managedStages:['exampleService'],
 eligible:g=>g.hungry,tryStart:()=>{trace.push('service');return true},tick:()=>trace.push('service tick'),tickPriority:10});
const guest={stage:'wandering',hungry:true};
assert(planner.seek(guest));
assert(planner.seek(guest,10));
assert(planner.seek({...guest,hungry:false}));
assert(!planner.seek({...guest,stage:'leaving'}));
planner.tick(.1);
assert.deepEqual(trace,['service','ride','ride','service tick','ride tick']);
assert.equal(planner.forStage('headingExample').id,'service');
assert.equal(planner.forStage('exampleService').id,'service');
assert.throws(()=>planner.register({id:'ride',priority:5,tryStart:()=>true}),/Duplicate/);
assert.throws(()=>planner.register({id:'other',priority:5,tryStart:()=>true,headingStage:'headingExample'}),/already registered/);

const sim=V.create({random:()=>.5,cap:1});
let starts=0,updates=0;
sim.registerActivity({
 id:'test',priority:5,managedStages:['testActivity'],
 tryStart(g){starts++;g.stage='testActivity';return true},
 tick(){updates++}
});
sim.updateNetwork([{id:'plaza',x:19,z:39},{id:'plaza',x:19,z:38}]);
for(let i=0;i<240;i++)sim.tick(.1);
assert.equal(starts,1);
assert.equal(sim.guests[0]?.stage,'testActivity');
assert.equal(sim.guests[0]?.target,null);
assert.equal(updates,240);
console.log('Visitor providers: ordered eligibility, continuation lookup, lifecycle updates, duplicate stages and custom registration passed.');

for(const stage of ['arriving','wandering','leaving','outside','gone']){
 assert.throws(()=>planner.register({id:'reserved',priority:1,tryStart:()=>false,managedStages:[stage]}),/already registered/);
}
assert.throws(()=>planner.register({id:'bad',priority:1,tryStart:()=>false,managedStages:['same','same']}),/already registered/);
assert.throws(()=>planner.register({id:'bad',priority:1,tryStart:()=>false,route:true}),/Invalid activity hook: route/);

const M=require('../games/gpt-theme-park/model.js');
const R=require('../games/gpt-theme-park/simulation/rides/rides.js');
const parkPath=[39,38,37].map(z=>({id:'plaza',x:19,z,rot:0}));
const target=M.tileKey(parkPath.at(-1));
let open=true,claim=null,releases=0,routeReads=0,tourRoute;
const tour=V.create({random:()=>.5,cap:1,parkOpen:()=>open});
tour.registerActivity({
 id:'tour',priority:5,headingStage:'headingTour',managedStages:['tourService'],
 leavesWhileHeading:true,thoughtPriority:0,
 thoughts:{tourReady:{icon:'T',label:'Taking a tour',color:'blue'}},
 eligible:g=>!g.toured,
 tryStart(g){claim=g;g.stage='headingTour';g.toured=true;return advance(g);},
 advance,
 needsProfile:g=>g.stage==='headingTour'?'walking':'resting',
 thought:(_g,active)=>active?'tourReady':null,
 route(g){routeReads++;return g.stage==='tourService'?{label:'Tour stop',complete:true}:{label:'Guided tour',next:tourRoute};},
 onDeparture(g){
  if(claim!==g)return;
  claim=null;releases++;g.stage='wandering';
 }
});
function advance(g){
 if(g.node===target){g.stage='tourService';g.target=null;return true;}
 g.target=tourRoute[g.node];
 return true;
}
tour.updateNetwork(parkPath);
tourRoute=R.routeMap(tour.network,target);
for(let i=0;i<200&&tour.guests[0]?.stage!=='tourService';i++){
 tour.tick(.1);
 if(tour.guests[0]?.stage==='headingTour'){
  const before=routeReads,guest=tour.guests[0],next=guest.target;
  const route=tour.destinationRoute(guest);
  assert.equal(route.label,'Guided tour');
  assert.equal(guest.target,next);
  assert.equal(routeReads,before+1);
 }
}
const active=tour.guests[0];
assert.equal(active.stage,'tourService');
assert.equal(active.thought,'tourReady');
assert.equal(tour.thoughtInfo(active.thought).label,'Taking a tour');
assert.equal(tour.destinationRoute(active).label,'Tour stop');
const stamina=active.stamina;
tour.tick(.5);
assert(active.stamina>stamina,'custom stage uses the shared rest profile');
open=false;
for(let i=0;i<200&&!tour.stats().departures;i++)tour.tick(.1);
assert.equal(claim,null);
assert.equal(releases,1);
assert.equal(tour.stats().departureReasons.parkClosed,1);
console.log('Custom activity route, thought, needs profile, reservation release and park departure passed.');
