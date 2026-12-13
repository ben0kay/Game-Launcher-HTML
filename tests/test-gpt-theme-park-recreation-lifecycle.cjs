'use strict';

const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const path=require('node:path');
const root=process.argv[2]?path.resolve(process.argv[2],'games/gpt-theme-park'):path.resolve(__dirname,'../games/gpt-theme-park');
const M=require(path.join(root,'model.js'));
const V=require(path.join(root,'simulation/visitors/visitors.js'));
const at=(id,x,z)=>({id,x,z,rot:0});
const layout=()=>[
 at('plaza',19,39),at('plaza',19,38),
 ...Array.from({length:21},(_,i)=>at('plaza',i+10,37)),
 at('mini_roundabout',17,34),at('burger',11,35),at('carnival_water_blaster',25,34),at('balloon_shop',21,35)
];

function trace(hz){
 const builds=layout(),[ride,shop,booth]=builds.slice(-4);
 let seed=741,draws=0;
 const random=()=>{draws++;return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296};
 const payments=[],sim=V.create({random,cap:60,onPayment:fee=>payments.push(fee)});
 const hash=createHash('sha256'),previous=new Map(),completed=new Set();
 sim.updateNetwork(builds);
 for(let i=0;i<2800;i++){
  if(i===550)shop.hazard=true;
  if(i===900)delete shop.hazard;
  if(i===1200)sim.setRideOpen(sim.rides.rides.get(M.ownerKey(ride)),false);
  if(i===1600)sim.setRideOpen(sim.rides.rides.get(M.ownerKey(ride)),true);
  if(i===1900)booth.open=false;
  if(i===2200)delete booth.open;
  sim.tick(.1,undefined,true,false,hz);
  if(i%10===0)hash.update(JSON.stringify([seed,draws,payments,sim.stats(),sim.guests.map(g=>[
   g.id,g.node,g.target,g.x,g.z,g.money,g.hunger,g.thirst,g.toilet,g.stamina,g.mood,g.thought,g.experiences,g.stage,
   g.shopId,g.rideId,g.carnivalId,g.browseTrip,g.cooldown,g.rideDecisionCooldown,g.recreationCooldown,g.shopCooldown,g.carnivalCooldown
  ])]));
  for(const g of sim.guests){
   const old=previous.get(g.id);
   if(old!==g.stage)hash.update(JSON.stringify([i,g.id,old,g.stage]));
   if(g.stage==='wandering'&&['riding','carnivalExit','shopExit'].includes(old))completed.add(old);
   previous.set(g.id,g.stage);
  }
 }
 assert.deepEqual([...completed].sort(),['carnivalExit','riding','shopExit']);
 assert(payments.length>0);
 return hash.digest('hex');
}

const modes=[0,20,10,5];
const hashes=modes.map(trace);
if(process.argv[2]){console.log(JSON.stringify(hashes));process.exit(0);}
// Captured with pre-CORE-15 selectors, urgency and weights (31237ee^)
// on the 2de9ec1 world/visitor baseline, including the VISIT-01 outing changes.
assert.deepEqual(hashes,["86a67c259938d60f0d14e70d1a7c1b4165965d8a73935b97802f9c45a7d7f91b","86a67c259938d60f0d14e70d1a7c1b4165965d8a73935b97802f9c45a7d7f91b","86a67c259938d60f0d14e70d1a7c1b4165965d8a73935b97802f9c45a7d7f91b","d8679d06a9a4df73e13da29352174c73c0b6cf37fa62bb7a74fbfb20b77e4ae2"]);

const builds=layout(),[ride,,booth,gift]=builds.slice(-4);
const sim=V.create({random:()=>.5,cap:1});
sim.updateNetwork([]);
assert.equal(sim.previewVisitor({age:10}),null);
sim.updateNetwork(builds);
const gate=sim.network.roots[0];
const options={age:10,hunger:0,thirst:0,toilet:0,stamina:100,money:40};
const forecast=extra=>sim.previewVisitor({...options,...extra}).probabilities;
assert(forecast().ride>0);
assert.equal(forecast({age:40}).ride,0);
assert.equal(forecast({mobility:'wheelchair'}).ride,0);
assert.equal(forecast({money:0}).carnival,0);
assert.equal(forecast({money:0,hunger:95}).food,0);
for(const property of ['open','breakdown','completesAt']){
 ride[property]=property==='open'?false:property==='completesAt'?999:true;
 sim.updateNetwork(builds);
 assert.equal(forecast().ride,0,property);
 delete ride[property];
}
sim.updateNetwork(builds.filter(b=>b.z!==38));
assert.equal(forecast().ride,0,'disconnected attractions cannot be selected');
sim.updateNetwork(builds);

const guest={...V.center(gate),node:gate,stage:'wandering',money:40,visitTime:0,shopCooldown:0};
const shops=sim.shops,record=shops.shops.get(M.ownerKey(gift));
const hold=()=>{
 assert(shops.reserveBrowse(guest,record));
 guest.stage='headingShop';guest.shopId=record.id;
};
const noCharge=()=>assert.fail('a browse cancellation must not charge');
hold();
guest.visitTime=100;
shops.tick(.1,noCharge);
assert(!shops.hasBrowse(guest,record),'expired claim');
hold();
guest.departureReason='parkClosed';
shops.tick(.1,noCharge);
assert(!shops.hasBrowse(guest,record),'departing claim');
delete guest.departureReason;
hold();
gift.open=false;
shops.tick(.1,noCharge);
assert(!shops.hasBrowse(guest,record),'closing claim');
assert(!shops.join(guest,record),'closed between selection and admission');
delete gift.open;
const claims=Array.from({length:4},()=>({...guest}));
for(const person of claims)assert(shops.reserveBrowse(person,record));
assert.equal(forecast().shopping,0,'full browse capacity');
for(const person of claims)shops.releaseBrowse(person);
assert(forecast().shopping>0);
const liveRide=sim.rides.rides.get(M.ownerKey(ride));
const rider={...guest,age:10,mobility:'walking',node:liveRide.entryKey};
liveRide.riders.push(...liveRide.def.slots.map(()=>({})));
assert.equal(forecast().ride,0,'full walk-up capacity');
assert(!sim.rides.join(rider,liveRide,noCharge));
liveRide.riders.length=0;
ride.breakdown=true;
assert(!sim.rides.join(rider,liveRide,noCharge));
delete ride.breakdown;
const liveGame=sim.carnival.games.get(M.ownerKey(booth));
const player={...guest,inside:true,node:liveGame.entry};
for(let i=0;i<liveGame.def.waitLimit;i++)liveGame.waiting.push({});
assert.equal(forecast().carnival,0,'full carnival line');
assert(!sim.carnival.reserveAt(player,liveGame));
assert.equal(player.stage,'headingShop','failed admissions do not replace the caller’s stage');
liveGame.waiting.length=0;
const seatPark=V.create();
seatPark.updateNetwork([...builds,at('bench',20,36)]);
assert(seatPark.previewVisitor({...options,stamina:30}).probabilities.rest>0);
assert.equal(seatPark.previewVisitor({...options,stamina:30,mobility:'wheelchair'}).probabilities.rest,0);

console.log('CORE-15D lifecycle: four exact seeded traces, closures, eligibility, browse capacity and claim cleanup passed.');
