'use strict';
const assert=require('node:assert/strict'),V=require('../games/gpt-theme-park/simulation/visitors/visitors.js'),M=require('../games/gpt-theme-park/model.js');
let seed=123;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const sim=V.create({random,cap:20}),s=M.defaults();
sim.updateNetwork([{id:'garden',x:4,z:4}]);for(let i=0;i<200;i++)sim.tick(.1);assert.equal(sim.guests.length,0);
assert(M.placePaths(s,'garden',{x:19,z:39},{x:19,z:30}).ok);assert(M.placePaths(s,'plaza',{x:20,z:31},{x:24,z:31}).ok);sim.updateNetwork(s.builds);
assert.equal(sim.network.reachable.length,15);
const thoughts=new Set(),genders=new Set(),ages=new Set(),mobility=new Set();let blocked=false,max=0;
for(let i=0;i<3200;i++){sim.tick(.1);max=Math.max(max,sim.guests.length);for(const g of sim.guests){thoughts.add(g.thought);genders.add(g.gender);ages.add(g.ageGroup);mobility.add(g.mobility);if(g.inside){const k=M.tileKey({x:Math.floor(g.x/2),z:Math.floor(g.z/2)});assert(sim.network.paths.has(k),'guest left path');if(!sim.canRemove(s.builds,s.builds.find(b=>b.x===19&&b.z===39)))blocked=true}assert([g.hunger,g.thirst,g.toilet,g.stamina,g.mood,g.boredom].every(x=>x>=0&&x<=100))}}
assert(sim.stats().departures>0);assert(max<=20);assert(blocked);assert(thoughts.has('bored'));assert.equal(genders.size,2);assert.equal(ages.size,4);assert(mobility.size>=2);
const isolated=V.create({random,cap:3});isolated.updateNetwork([{id:'garden',x:19,z:39}]);for(let i=0;i<1800;i++)isolated.tick(.1);assert(isolated.stats().departures>0,'single tile guests can leave');
// Read-only selected visitor route follows actual next-hop maps.
const turn=V.graph([{id:'garden',x:19,z:39},{id:'garden',x:19,z:38},{id:'garden',x:20,z:38},{id:'garden',x:21,z:38}]);
const key=(x,z)=>M.tileKey({x,z}),a=key(19,39),b=key(19,38),c=key(20,38),d=key(21,38);
const map=new Int16Array(M.KEY_COUNT).fill(-1);map[a]=b;map[b]=c;map[c]=d;
const ride={build:{id:'carousel'},route:map},rides=new Map([['r',ride]]),shops=new Map();
const g={...V.center(a),node:a,target:b,stage:'headingRide',rideId:'r'};
const route=V.destinationRoute(g,turn,rides,shops);
assert.deepEqual(route.points,[a,b,c,d].map(V.center));
assert.equal(route.label,M.items.carousel.name);
assert.equal(g.target,b,'inspection never changes simulation');
assert.deepEqual(V.destinationRoute({...g,stage:'wandering'},turn,rides,shops).points,[a,b].map(V.center));
assert.deepEqual(V.destinationRoute({...g,...V.center(d),node:d,target:c,stage:'leaving'},turn,rides,shops).points,[...[d,c,b,a].map(V.center),{x:V.center(a).x,z:M.FRONTAGE.roadZ-2.5}]);
assert.deepEqual(V.destinationRoute({...g,...V.center(d),node:d,target:c,stage:'leaving',walkInOutsideZ:M.FRONTAGE.debugWalkInZ},turn,rides,shops).points,[...[d,c,b,a].map(V.center),{x:V.center(a).x,z:87.5}]);
assert.equal(V.destinationRoute({...g,stage:'riding'},turn,rides,shops).points.length,1);
map[c]=b;assert.equal(V.destinationRoute(g,turn,rides,shops).points.length,3,'cycles stop');
const shop={build:{id:'lemonade'},route:map};shops.set('s',shop);
assert.equal(V.destinationRoute({...g,stage:'headingShop',shopId:'s'},turn,rides,shops).label,M.items.lemonade.name);
assert.equal(V.destinationRoute({...g,stage:'gone'},turn,rides,shops).points.length,0);
console.log('Visitor foundation: connected graph, path-only motion, needs, age and mobility, exits, cap and demolition protection passed.');

const Needs=require('../games/gpt-theme-park/simulation/visitors/needs.js');
const fresh=(stage,changes={})=>({
 stage,hunger:20,thirst:20,toilet:20,stamina:80,mood:60,boredom:0,elapsed:0,patience:60,...changes
});
const comfortable=fresh('wandering'),neglected=fresh('wandering',{hunger:95,thirst:90,stamina:20});
for(let i=0;i<100;i++){
 Needs.tick(comfortable,.1);
 Needs.tick(neglected,.1);
}
assert(comfortable.mood>60&&neglected.mood<60);
assert(comfortable.stamina<80&&comfortable.elapsed>9.9);

const queued=fresh('queue'),riding=fresh('riding'),resting=fresh('resting');
for(let i=0;i<300;i++){
 Needs.tick(queued,.1);
 Needs.tick(riding,.1);
 Needs.tick(resting,.1);
}
assert(queued.mood<60&&queued.mood<riding.mood,'long waits lower mood');
assert(queued.hunger>riding.hunger&&riding.hunger>resting.hunger);
assert(queued.elapsed===0&&riding.elapsed===0,'facilities do not consume the wandering deadline');
assert(resting.stamina===100);
Needs.applyEvent(queued,Needs.events.rideEnjoyed);
assert(queued.mood>60);
const depleted=fresh('wandering',{hunger:100,thirst:100,toilet:100,stamina:0,mood:0});
Needs.tick(depleted,10);
assert.deepEqual([depleted.hunger,depleted.thirst,depleted.toilet,depleted.stamina,depleted.mood],[100,100,100,0,0]);
Needs.relieve(depleted,'hunger',150);
Needs.relieve(depleted,'stamina',150);
assert.equal(depleted.hunger,0);
assert.equal(depleted.stamina,100);

// Equal simulation time through different playback speeds yields equal visitor needs.
function capture(speed){
 const park=V.create({random:()=>.4,cap:1});
 park.updateNetwork(s.builds);
 for(let frame=0;frame<200/speed;frame++)park.tick(.1*speed);
 const guest=park.guests[0];
 assert(guest.inside);
 return [guest.hunger,guest.thirst,guest.toilet,guest.stamina,guest.mood,guest.boredom];
}
const normalSpeed=capture(1);
for(const speed of [2,4])capture(speed).forEach((value,i)=>assert(Math.abs(value-normalSpeed[i])<1e-8));
console.log('Shared needs and happiness: comfort, neglect, waiting, riding, rest, bounds and playback speed passed.');

const profile=(age,mobility='walking',random=()=>.5)=>V.profileForAge(age,mobility,2,random);
assert.deepEqual([12,13,18,19,64,65].map(age=>profile(age).ageGroup),
 ['Child','Teen','Teen','Adult','Adult','Older adult']);
const child=profile(8),teen=profile(16),adult=profile(35),older=profile(72);
assert(child.personality.appetite>adult.personality.appetite);
assert(teen.pace>older.pace);
assert(teen.personality.thrill>adult.personality.thrill);
assert(older.personality.gentle>teen.personality.gentle);
assert(older.personality.patience>child.personality.patience);
assert.equal(older.visitLength,child.visitLength);
assert.equal(adult.visitLength,480);assert.equal(teen.visitLength,480);assert.equal(child.visitLength,360);
assert(profile(72,'walking',()=>.99).personality.thrill>profile(16,'walking',()=>.01).personality.thrill);
assert(Math.abs(profile(35,'cane').pace/adult.pace-.73)<1e-9);

const activeChild=fresh('wandering',{personality:child.personality});
const activeAdult=fresh('wandering',{personality:adult.personality});
Needs.tick(activeChild,1);Needs.tick(activeAdult,1);
assert(activeChild.stamina<activeAdult.stamina&&activeChild.hunger>activeAdult.hunger);
activeChild.stage=activeAdult.stage='resting';
activeChild.stamina=activeAdult.stamina=40;
Needs.tick(activeChild,1);Needs.tick(activeAdult,1);
assert(activeChild.stamina>activeAdult.stamina);
assert(Needs.walkingPace({pace:2,stamina:40})<Needs.walkingPace({pace:2,stamina:100}));
// The shared walking policy preserves each individual baseline above 50 stamina.
for(const [stamina,fraction] of [[100,1],[75,1],[50,1],[40,.96],[25,.90],[10,.84],[0,.80],[-5,.80],[105,1]]){
 for(const pace of [1.1,2,2.65])assert(Math.abs(Needs.walkingPace({pace,stamina})-pace*fraction)<1e-10);
}
assert.equal(Needs.walkingPace({pace:2}),2);
for(const age of [9,16,35,70]){
 const person=profile(age);
 assert.equal(Needs.walkingPace({...person,stamina:50}),person.pace);
 assert(Math.abs(Needs.walkingPace({...person,stamina:0})-person.pace*.8)<1e-10);
}

const R=require('../games/gpt-theme-park/simulation/rides/rides.js'),destinations=R.create();
for(const id of ['carousel','coaster']){
 destinations.rides.set(id,{id,def:M.items[id].ride,build:{id},ready:true});
}
const coasterPicks=personality=>Array.from({length:100},(_,i)=>
 destinations.destination({money:100,personality},()=>(i+.5)/100)?.id
).filter(id=>id==='coaster').length;
assert(coasterPicks(teen.personality)>coasterPicks(older.personality));
assert(coasterPicks(older.personality)>0);
assert.equal(destinations.destination({money:100,mobility:'wheelchair',personality:teen.personality},()=>0).id,'carousel');
console.log('Final-age profiles, individual overlap, shared stamina rates and accessibility-safe ride preferences passed.');

const intention=(changes={})=>({visitTime:50,visitLength:65,mood:80,money:12,thirst:25,hunger:20,toilet:30,criticalFor:0,...changes});
const decide=(guest,service=null,open=true,roll=.99)=>V.departureDecision(guest,service,open,()=>roll);
assert.equal(decide(intention({visitTime:20,mood:2})),null);
assert.equal(decide(intention({mood:38}),null,true,.005),'unhappy');
assert.equal(decide(intention({mood:38}),null,true,.01),null);
assert.equal(decide(intention({mood:38})),null);
assert.equal(decide(intention({mood:12})),null);
assert.equal(decide(intention({mood:12}),null,true,.36),'unhappy');
assert.equal(decide(intention({mood:0})),'unhappy');
const thirsty=intention({thirst:100,criticalFor:16,serviceTripStart:30});
assert.equal(decide(thirsty,{effects:{thirst:40}}),null);
assert.equal(decide(thirsty,{effects:{hunger:40}}),'urgentNeed');
assert.equal(decide({...thirsty,visitTime:60},{effects:{thirst:40}}),'urgentNeed');
assert.equal(decide(intention({money:0})),'budget');
assert.equal(decide(intention({visitTime:94,mood:55})),null);
assert.equal(decide(intention({visitTime:95,mood:55})),'visitComplete');
assert.equal(decide(intention({visitTime:78,mood:95})),null);
assert.equal(decide(intention({visitTime:720,mood:100})),'visitLimit');
assert.equal(decide(intention(),null,false),'parkClosed');

let open=true;
const timed=V.create({random:()=>.5,cap:1,parkOpen:()=>open});
timed.updateNetwork([{id:'garden',x:19,z:39}]);
while(!timed.guests[0]?.inside)timed.tick(.1);
const first=timed.guests[0];
open=false;
timed.tick(1);
assert.equal(first.stage,'wandering','departure waits for the next periodic check');
for(let i=0;i<200;i++)timed.tick(.1);
assert.deepEqual(timed.stats().departureReasons,{parkClosed:1});
assert.equal(timed.stats().lastDeparture.mood,timed.stats().finalMood);
assert.equal(timed.guests.length,0);

assert.deepEqual([30,60,65,85,100].map(mood=>V.departureInterval(intention({mood}),true)),[5,5,10,15,15]);
assert.equal(V.departureInterval(intention({mood:95,criticalNeed:'thirst'}),true),5);
assert.equal(V.departureInterval(intention({mood:95}),false),5);
assert.equal(V.departureInterval(intention({mood:95,money:0}),true),5);
assert.equal(V.departureInterval(intention({mood:95,visitTime:720}),true),5);
