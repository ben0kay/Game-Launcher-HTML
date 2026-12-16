'use strict';
const assert=require('node:assert/strict');
const base='../games/gpt-theme-park/';
const M=require(base+'model.js'),V=require(base+'simulation/visitors/visitors.js');
const Clean=require(base+'simulation/maintenance/cleanliness.js');
const Population=require(base+'persistence/population.js');

function fixture(){
 const park=M.defaults(),p=(x,z)=>({x,z});
 assert(M.place(park,'carousel',14,24).ok);
 assert(M.placeQueue(park,p(14,28),p(14,32)).ok);
 assert(M.placeQueue(park,p(14,32),p(18,32)).ok);
 assert(M.placePaths(park,'plaza',p(19,28),p(19,39)).ok);
 assert(M.placePaths(park,'plaza',p(17,28),p(19,28)).ok);
 park.minutes+=10;M.finishConstruction(park.builds,park.minutes);
 let seed=837,draws=0,open=true,paid=0;
 const events=[];
 const sim=V.create({cap:72,parkOpen:()=>open,cleanliness:Clean.create(M),
  random(){draws++;return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296},
  onThoughtChange(g){events.push(['thought',g.id,g.thought])},
  onVisitorRemoved(g){events.push(['removed',g.id])},onPayment(n){paid+=n}});
 sim.updateNetwork(park.builds);
 const origin=V.create({cap:1,random:()=>.5});
 origin.updateNetwork(park.builds);origin.spawnGuests(1);
 const node=M.tileKey(p(19,36));
 Object.assign(origin.guests[0],V.center(node),{inside:true,stage:'wandering',node,target:null});
 const saved=Population.capture(origin,[],M);
 assert.equal(saved.guests.length,1);
 sim.restorePopulation(saved.guests);
 assert.equal(sim.spawnGuests(48),48);
 const g=sim.guests[0];
 assert(Object.keys(g).includes('thought'));
 const before=events.length;
 g.thought='hungry';g.thought='hungry';
 assert.equal(events.length,before+1);
 assert.equal(JSON.parse(JSON.stringify(g)).thought,'hungry');
 return {sim,events,close(){open=false},snapshot(){
  return {seed,draws,paid,events:events.splice(0),guests:JSON.parse(JSON.stringify(sim.guests)),
   stats:sim.stats(),cycles:[...sim.rides.rides.values()].map(r=>r.cycles)};
 }};
}

for(const needsHz of [0,10]){
 const a=fixture(),b=fixture();
 assert.deepEqual(a.snapshot(),b.snapshot());
 for(let i=0;i<900;i++){
  for(const fixture of [a,b]){
   const {sim}=fixture,g=sim.guests[0];
   if(i===50){g.hunger=99;g.visitTime=100;}
   if(i===88)g.hunger=20;
   if(i===120)assert(sim.groundMess.place('litter',M.tileKey({x:19,z:34})));
   if(i===140)sim.setWeather(M.weather.types.light_rain);
   if(i===280)sim.setWeather(M.weather.types.sunny);
   if(i===315)fixture.close();
  }
  const walkingHz=i>160&&i<220?15:0;
  a.sim.tick(.1,null,true,false,needsHz,walkingHz,false);
  b.sim.tick(.1,null,true,false,needsHz,walkingHz,i<175||i>=205&&i<330||i>=375);
  assert.deepEqual(a.snapshot(),b.snapshot(),`needs ${needsHz}, tick ${i}`);
  if(i===300){
   const saved=Population.capture(a.sim,[],M);
   assert(saved.guests.length>0);
   assert.deepEqual(Population.capture(b.sim,[],M),saved);
  }
 }
 assert(a.sim.departures>0);
}
console.log('ASTRA-PERF-03A: live switch, restored guest, direct thought writes, notifications, movement cadence, departure, saves and RNG match.');
