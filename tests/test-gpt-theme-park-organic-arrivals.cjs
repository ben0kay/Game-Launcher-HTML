'use strict';
const assert=require('node:assert/strict');
const D=require('../games/gpt-theme-park/simulation/transport/arrival-demand.js');
const M=require('../games/gpt-theme-park/model.js'),T=require('../games/gpt-theme-park/simulation/transport/transport.js'),V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');

// RATING-02: live cached score scales independent request chances, without extra rolls.
assert.equal(D.defaults.carChance,.40);assert.equal(D.defaults.coachChance,.03);
for(const score of [null,NaN,-10,0,25,50,75,100,110]){const p=D.ratingChances(score);assert(p.carChance>p.coachChance);assert(p.carChance>=.40&&p.carChance<=.90);assert(p.coachChance>=.03&&p.coachChance<=.18);}
assert.deepEqual(D.ratingChances(null),{carChance:.40,coachChance:.03});
assert.deepEqual(D.ratingChances(100),{carChance:.90,coachChance:.18});
assert.equal(D.ratingChances(50).carChance,.65);
let rating=null,reads=0;const rated=D.create({getRatingScore:()=>{reads++;return rating},random:()=>.50});
assert.equal(rated.advance(19,true),0);assert.equal(reads,0);assert.equal(rated.advance(1,true),0);assert.equal(reads,1);
rating=100;assert.equal(rated.advance(20,true),D.CAR);assert.equal(rated.stats().currentCarChance,.90);assert.equal(rated.stats().currentCoachChance,.18);
rating=0;assert.equal(rated.advance(20,true),0);assert.equal(rated.stats().currentCarChance,.40);assert.equal(reads,3);
assert.equal(rated.advance(100,false),0);assert.equal(reads,3);assert.equal(rated.advance(19,true),0);
const high=D.create({getRatingScore:()=>100,random:()=>.10});assert.equal(high.advance(20,true),D.CAR|D.COACH);
const fixed=D.create({getRatingScore:()=>100,carChance:0,coachChance:1,random:()=>.5});assert.equal(fixed.advance(20,true),D.COACH);
console.log('RATING-02: baseline, bounded scaling, live rating changes, closure and fixed-rate compatibility passed.');

let done=0,rolls=0;
const d=D.create({starterPending:true,onStarterComplete:()=>done++,random:()=>{rolls++;return 0}});
assert.equal(d.advance(100,false),0);assert.equal(d.advance(0,true),0);assert.equal(d.advance(.1,true),D.STARTER);
d.rejected(D.STARTER);d.rejected(D.STARTER);assert.equal(d.stats().deferredStarter,1);
d.dispatched(D.STARTER);assert.equal(d.advance(100,true),0);d.cancelled(true);assert.equal(d.advance(.1,true),D.STARTER);
d.dispatched(D.STARTER);d.unloaded(true);assert.equal(done,1);assert.equal(d.advance(19,true),0);assert.equal(d.advance(1,true),D.CAR|D.COACH);assert.equal(rolls,2);
d.rejected(D.CAR);d.rejected(D.COACH);assert.equal(d.stats().droppedCars,1);assert.equal(d.advance(100,false),0);assert.equal(d.advance(19,true),0);
function schedule(step){let seed=123;const r=D.create({random:()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)});for(let i=0;i<Math.round(1000/step);i++)r.advance(step,true);return r.stats()}
assert.deepEqual(schedule(.1),schedule(.25));
let flag=true,coachCount=0,people=0;
const t=T.create({random:()=>.9,arrivalDemand:{starterPending:true,onStarterComplete:()=>{flag=false},random:()=>0,interval:1,carChance:0,coachChance:1}});
for(let i=0;i<100;i++)t.tick(.1,{gate:false});assert.equal(t.vehicles.length,0);
for(let i=0;i<5000;i++)t.tick(.1,{gate:true,room:0,unload:v=>{if(v.starter)coachCount++;people+=v.count;return v.count}});
assert.equal(flag,false);assert.equal(coachCount,1);assert(people>36);assert.equal(t.stats().demand.starterRequests,1);
assert.equal(t.stats().demand.unloadedGroups*14,people);
const group={admitted:false};t.recordAdmission(group);t.recordAdmission(group);assert.equal(t.stats().demand.admittedGroups,1);assert.equal(t.stats().demand.admittedPassengers,2);
const s=M.defaults();assert.equal(M.normalize(s).introCoachPending,undefined);assert.equal(M.normalize({...s,introCoachPending:true}).introCoachPending,true);assert.equal(M.normalize({...s,introCoachPending:'true'}).introCoachPending,undefined);
assert(M.placePaths(s,'plaza',{x:19,z:28},{x:20,z:39}).ok);
let seed=123,starterDone=0;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const sim=V.create({random,vehicleArrivals:true,vehicleLimit:5,arrivalDemand:{starterPending:true,onStarterComplete:()=>starterDone++,random:()=>0,interval:1,carChance:0,coachChance:1},visitSettings:{arrivalGrace:10000,maxVisit:10000}});
sim.updateNetwork(s.builds);let peak=0;for(let i=0;i<5000;i++){sim.tick(.1);peak=Math.max(peak,sim.guests.length)}
assert.equal(starterDone,1);assert(peak>36,'normal organic transport exceeds both former caps');assert(sim.stats().arrivals>36);assert(sim.transport.stats().demand.admittedPassengers>36);
assert.equal(sim.spawnGuests(100,sim.guests.length+2),2,'debug ceiling remains independent');
console.log('Organic arrivals: starter, cadence, no backlog, uncapped transport, save flag, live visitor and debug integration passed.');
