'use strict';

const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/simulation/visitors/';
const Builtins=require(root+'built-in-activities.js');
const Balance=require(root+'behaviour-settings.js');
const Policy=require(root+'recreation-policy.js');
const Visitors=require(root+'visitors.js');

const first=Visitors.create(),second=Visitors.create();
assert.notEqual(first.recreationPolicy,second.recreationPolicy);
assert.deepEqual(first.recreationPolicy.labels,Policy.labels);

function scenario(channel,{canRide=true,join=false,reserve=true,missing=false}={}){
 const events=[],providers=new Map(),record={id:'destination',build:{id:'fixture'},def:{indoor:true},access:{entry:7}};
 const settings={...Balance.decisions,ride:0,shopping:0,carnival:0,explore:0,[channel]:1};
 const random=()=>{events.push('random');return .25};
 const activities={register:provider=>providers.set(provider.id,provider)};
 const rides={
  recreationOffer(){events.push('ride-offer');return canRide?{pool:[record],appeal:1}:null},
  recreationWeight:()=>1,
  chooseRecreation(g,offer,rng){events.push('ride-select');rng();return offer.pool[0]}
 };
 const shops={
  serviceChoices(){events.push('services');return []},
  wantsService:()=>missing,
  browseOffer(){events.push('browse-offer');return {pool:[record]}},
  reserveBrowse(){events.push('reserve');return reserve},
  hasBrowse:()=>true,
  join(){events.push('join');return join},
  releaseBrowse(){events.push('release')},
  audit(){events.push('audit')},
  destination:()=>null
 };
 const carnival={
  recreationOffer(){events.push('carnival-offer');return {pool:[record],appeal:1}},
  chooseRecreation(_g,offer,party){events.push('carnival-admit');assert.equal(offer.pool[0],record);assert.equal(party,guests);random();return true}
 };
 const rest={restOffer(){events.push('rest');return null}};
 const guest={stage:'wandering',node:7,stamina:90,hunger:25,thirst:20,toilet:20,cooldown:0,shopCooldown:0,visitTime:5};
 const guests=[guest];
 const installed=Builtins.install({activities,rides,shops,carnival,rest,guests:()=>guests,random,
  chooseNext:()=>events.push('head'),Model:{items:{fixture:{name:'Destination'}}},
  Needs:{events:{},applyEvent:()=>events.push('miss')},getDecisions:()=>settings});
 return {events,guest,run:()=>providers.get('recreation').tryStart(guest),preview:()=>installed.previewDecision(guest)};
}

const base=['services','rest','ride-offer','browse-offer','carnival-offer','random','audit'];
const ride=scenario('ride');
assert.deepEqual(ride.preview().details,[{label:'Destination',probability:1}]);
assert.equal(ride.guest.stage,'wandering');
assert(!ride.events.includes('random'));
ride.events.length=0;
assert(ride.run());
assert.deepEqual(ride.events,[...base,'ride-select','random','head']);
assert.deepEqual([ride.guest.stage,ride.guest.rideId,ride.guest.queueWait],['headingRide','destination',0]);

const failedTrip=scenario('shopping');
assert(!failedTrip.run());
assert.deepEqual(failedTrip.events,[...base,'random','reserve','join','release']);
assert.deepEqual([failedTrip.guest.stage,failedTrip.guest.shopId,failedTrip.guest.browseTrip],['wandering',null,false]);
assert(!failedTrip.run());
assert.deepEqual(failedTrip.events,[...base,'random','reserve','join','release']);

const fullShop=scenario('shopping',{reserve:false});
assert(!fullShop.run());
assert.deepEqual(fullShop.events,[...base,'random','reserve']);
const admitted=scenario('shopping',{join:true});
assert(admitted.run());
assert.deepEqual(admitted.events,[...base,'random','reserve','join']);

const game=scenario('carnival');
assert(game.run());
assert.deepEqual(game.events,[...base,'carnival-admit','random']);
const explore=scenario('explore',{canRide:false});
assert(!explore.run());
assert.deepEqual(explore.events,base);
assert.equal(explore.guest.stage,'wandering');
assert.equal(explore.guest.rideDecisionCooldown,Balance.decisions.rideDecisionRetry);

const missing=scenario('shopping',{missing:true});
assert(!missing.run());
assert.deepEqual(missing.events,['services','rest','ride-offer','carnival-offer','audit','miss','random','audit']);
assert.equal(missing.guest.shopCooldown,12);

const extra={id:'custom',label:'Custom',weight:()=>0};
for(const hook of ['eligible','offer','select','admit','preview','afterDecision']){
 assert.throws(()=>Policy.create([...Policy.channels,{...extra,[hook]:true}]),/Invalid recreation hook/);
}
for(const weight of [NaN,Infinity,-10,'1',undefined]){
 const policy=Policy.create([...Policy.channels,{...extra,weight:()=>weight}]);
 assert.equal(policy.distribution({},{}).custom,0);
}
const large=Policy.create([...Policy.channels,{...extra,weight:()=>Number.MAX_VALUE},
 {...extra,id:'other',weight:()=>Number.MAX_VALUE}]).distribution({},{});
assert.deepEqual([large.custom,large.other],[.5,.5]);
console.log('CORE-15C: built-in offer and RNG order, ride trip, browse claim and cleanup, carnival admission, explore fallback and invalid weights passed.');
