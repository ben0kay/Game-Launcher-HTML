'use strict';
const assert=require('node:assert/strict');
const U=require('../games/gpt-theme-park/simulation/utilities/manager.js');
const F=require('../games/gpt-theme-park/simulation/finance/ledger.js');
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b);
const make=(minutes=0,cash=100)=>{const park={minutes,cash};F.enable(park);return park};
const m=U.create({items:{ride:{utilities:{electricityKw:45,waterLitresPerHour:800}}},available:b=>b.open!==false});
const ride={id:'ride'},p=make(1380);m.bind(p);m.sync([ride]);
p.minutes=1410;m.tick();near(m.billingSnapshot().resources.electricity.consumed,22.5);
m.tick();near(m.billingSnapshot().resources.water.consumed,400);
p.minutes=1440;m.tick();near(p.cash,91.65);near(F.snapshot(p).breakdown.find(r=>r.id==='electricity').expenses,6.75);
near(m.billingSnapshot().resources.water.today,0);
const copy=JSON.parse(JSON.stringify(p));copy.utilityMeter=U.normalize(copy.utilityMeter,copy.minutes);m.bind(copy);m.sync([ride]);m.tick();near(copy.cash,91.65);
copy.minutes=1470;m.tick();ride.open=false;m.sample();copy.minutes=1500;m.tick();near(m.billingSnapshot().resources.electricity.consumed,67.5);
ride.open=true;m.sample();assert(m.setTariff('electricity',.2));copy.minutes=1530;m.tick();near(m.billingSnapshot().resources.electricity.outstanding,7.875);
assert(!m.setTariff('water',-1));m.sync([]);copy.minutes=1560;m.tick();near(m.billingSnapshot().resources.electricity.consumed,90);
assert.equal(U.normalize(undefined,5),undefined);assert.equal(U.normalize(copy.utilityMeter,5),null);
const poor=make(0,0);m.bind(poor);m.sync([ride]);poor.minutes=2880;m.tick();near(poor.cash,0);near(m.billingSnapshot().resources.electricity.outstanding,324);near(m.billingSnapshot().resources.water.outstanding,76.8);
poor.cash=500;poor.minutes=4320;m.tick();near(poor.cash,0);near(m.billingSnapshot().resources.water.outstanding,101.2);
const days=F.snapshot(poor).daily;assert.equal(days.at(-1).expenses,500);
const fresh=make(5000,100);m.bind(fresh);m.sync([ride]);near(m.billingSnapshot().resources.electricity.consumed,0);m.tick();near(fresh.cash,100);
console.log('UTIL-01D billing, pause, reload, tariff, removal, skipped days, arrears and ledger passed.');


// A clock slice can cross a service, dispatch or state change without charging
// the new continuous rate for elapsed time before that transition.
const M=require('../games/gpt-theme-park/model.js');
const activity=M.utilities;
const timed=make(1230);
const splash={id:'splash'},lamp={id:'tall_lamp'},toilet={id:'restroom'};
activity.bind(timed);activity.sync([splash,lamp,toilet]);
timed.minutes=1245;activity.tick();
activity.record(splash,'perDispatch',1245.1);
activity.setActive(splash,true,1245.1);
timed.minutes=1260;activity.tick();
assert.equal(activity.snapshot().electricityKw,46.58);
splash.open=false;activity.sample();
assert.equal(activity.demandFor(splash).electricityKw,45,'an occupied cycle keeps its active draw despite closure');
timed.minutes=1275;activity.setActive(splash,false);
assert.equal(activity.demandFor(splash).electricityKw,2);
activity.record(toilet,'perService');
activity.record({id:'restroom'},'perService'); // never meter a removed or foreign instance
activity.tick();
const metered=activity.billingSnapshot().resources;
near(metered.electricity.consumed,(9.5*15.1+46.5*14.9+46.58*15)/60);
near(metered.water.consumed,(100*15.1+800*29.9)/60+12+6);
const oldMeter=structuredClone(timed.utilityMeter);
const reloaded={...timed,utilityMeter:U.normalize(oldMeter,timed.minutes)};
activity.bind(reloaded);activity.sync([splash,lamp,toilet]);
assert.deepEqual(reloaded.utilityMeter,oldMeter,'v1 meter round-trip preserves event totals without replay');
const lights=make(1250);
activity.bind(lights);activity.sync([lamp]);
lights.minutes=1770;activity.tick();
near(activity.billingSnapshot().resources.electricity.consumed,.08*8.5);
assert.equal(activity.snapshot().electricityKw,0,'dawn turns the light off without sampling consumers');
assert.equal(F.snapshot(lights).breakdown.find(r=>r.id==='electricity').expenses,.03);
assert.equal(activity.demandFor(lamp).electricityKw,0);

console.log('UTIL-01E activity, retained drain load, increments, midnight and dawn boundaries, and v1 meters passed.');

// Commit through the actual shop lifecycle, including a visit which cannot pay.
const Shops=require('../games/gpt-theme-park/simulation/facilities/shops.js');
const services=M.defaults();
const buildings=[{id:'restroom',x:16,z:18,rot:0},{id:'restaurant',x:20,z:18,rot:0}];
const net={distance:new Int32Array(M.KEY_COUNT).fill(-1),neighbors:()=>[]};
for(const building of buildings){
 const front=M.shopFront(building);
 net.distance[M.tileKey(front.middle??front.left)]=0;
}
activity.bind(services);activity.sync(buildings);
const shops=Shops.create(()=>.5,null,null,null,()=>null,b=>activity.record(b,'perService'));
shops.sync(buildings,net);
for(const building of buildings){
 const shop=shops.shops.get(M.ownerKey(building));
 const guest={node:shop.access.entry,x:shop.door.x,z:shop.door.z,walk:0,pace:3,
  hunger:90,thirst:90,toilet:90,stamina:80,mood:80,money:50};
 const failed={...guest};
 assert(shops.join(guest,shop)&&shops.join(failed,shop));
 failed.money=-1;
 for(const g of [guest,failed]){g.stage='shopInside';g.shopApproach=false;g.serviceTime=.1;}
 shops.tick(.2,()=>{});
 assert.equal(shop.served,1);
}
assert.equal(activity.billingSnapshot().resources.electricity.consumed,.12);
assert.equal(activity.billingSnapshot().resources.water.consumed,16);
console.log('UTIL-01E completed toilet and restaurant services charge once, failed services charge zero.');


// Boundary integration and ride transitions do not rescan cached consumers.
let availabilityReads=0;
const parkScale=U.create({items:M.items,available:()=>{availabilityReads++;return true}});
const scalePark=make(1259);
parkScale.bind(scalePark);
parkScale.sync([...Array.from({length:2000},()=>({id:'tall_lamp'})),splash]);
availabilityReads=0;
scalePark.minutes=1261;parkScale.tick();
assert.equal(availabilityReads,0);
parkScale.setActive(splash,true);
assert.equal(availabilityReads,0,'ride transition uses the selected active rate directly');
assert.equal(parkScale.snapshot().activeConsumers,2001);

// UTIL-01E.1: actual app order -- visitor events, same-frame staff refresh, then clock advance.
const fs=require('node:fs'),path=require('node:path');
const appSource=fs.readFileSync(path.join(__dirname,'../games/gpt-theme-park/app.js'),'utf8');
const frame=appSource.slice(appSource.indexOf('function frame(now,dt)'));
const order=['visitors.tick(simSeconds','crew.tick(simSeconds','state.minutes+=parkMinutes','M.utilities.tick()','M.infrastructure.finishConstruction(state)'].map(s=>frame.indexOf(s));
assert(order.every((n,i)=>n>=0&&(!i||n>order[i-1])),'flush only after advancing the authoritative clock and before further frame work');
const midnight=make(1380),boat={id:'splash'},wc={id:'restroom',x:16,z:18,rot:0};
activity.bind(midnight);activity.sync([boat,wc]);
midnight.minutes=1439.9;activity.tick();
const toiletNet={distance:new Int32Array(M.KEY_COUNT).fill(-1),neighbors:()=>[]};
const front=M.shopFront(wc);toiletNet.distance[M.tileKey(front.middle??front.left)]=0;
const midnightShops=Shops.create(()=>.5,null,null,null,()=>null,b=>activity.record(b,'perService',1440.05));
midnightShops.sync([wc],toiletNet);
const midnightToilet=midnightShops.shops.get(M.ownerKey(wc));
const guest={node:midnightToilet.access.entry,x:midnightToilet.door.x,z:midnightToilet.door.z,walk:0,pace:3,hunger:90,thirst:90,toilet:90,stamina:80,mood:80,money:50};
assert(midnightShops.join(guest,midnightToilet));guest.stage='shopInside';guest.shopApproach=false;guest.serviceTime=.1;
activity.record(boat,'perDispatch',1439.95);activity.setActive(boat,true,1439.95);
activity.setActive(boat,true,1440);
midnightShops.tick(.2,()=>{});assert.equal(midnightToilet.served,1);
activity.setActive(boat,false,1440.1);
// Same-frame staff retrofit refresh at the old clock, including a normal finance expense.
F.change(midnight,'electricity',-.01);activity.sample();
assert.equal(midnight.utilityMeter.minute,1439.9);assert.equal(activity.demandFor(boat).electricityKw,8);
const before=activity.billingSnapshot().resources;
midnight.minutes=1440.2;activity.tick();
const after=activity.billingSnapshot().resources;
near(after.electricity.consumed-before.electricity.consumed,(9.5*.15+46.5*.15)/60);
near(after.water.consumed-before.water.consumed,(100*.15+800*.15)/60+18);
near(after.water.today,6+(800*.1+100*.1)/60);
assert.equal(midnight.utilityMeter.minute,midnight.minutes);
assert.equal(activity.demandFor(boat).electricityKw,8);
assert(midnight.cash<99.99,'payable midnight charges settle after the clock advances');
const settled=JSON.stringify(midnight.utilityMeter),cash=midnight.cash;activity.tick();activity.sample();assert.equal(JSON.stringify(midnight.utilityMeter),settled);assert.equal(midnight.cash,cash);
assert(U.normalize(midnight.utilityMeter,midnight.minutes));
console.log('UTIL-01E.1: dispatch and real toilet service across midnight, same-frame refresh, exact quantities, settlement and no replay passed.');

// UTIL-02B: actual accrued charges, daily history retention and legacy start boundary.
const historical=make(1380,0),meteredRide={id:'r',x:5,z:7},meteredLamp={id:'lamp',x:8,z:9};
let availabilityChecks=0;
const historicalManager=U.create({items:{r:{cat:'rides',name:'Example ride',utilities:U.resolveProfile({id:'r',utilities:{electricityKw:60,waterLitresPerHour:1000,perService:{waterLitres:10}}})},lamp:{cat:'scenery',name:'Example lamp',utilities:U.resolveProfile({id:'lamp',utilities:{electricityKw:1,schedule:'night'}})}},available:()=>{availabilityChecks++;return true}});
historicalManager.bind(historical);historicalManager.sync([meteredRide,meteredLamp]);
historical.minutes=1410;historicalManager.tick();historicalManager.setTariff('electricity',.25);
historical.minutes=1440;historicalManager.tick();historicalManager.record(meteredRide,'perService');
const hist=historical.utilityMeter.history;
assert.equal(hist.since,1380);near(hist.days[0][1],61);near(hist.days[0][2],1000);near(hist.days[0][3],12.2);near(hist.days[0][4],2);near(hist.today[1],10);near(hist.today[3],.02);near(historical.cash,0);
assert.equal(F.snapshot(historical).expenses,0,'accrual is not payment');
availabilityChecks=0;const breakdown=historicalManager.demandBreakdown();assert.strictEqual(historicalManager.demandBreakdown(),breakdown);assert.equal(availabilityChecks,0);assert.equal(breakdown.top.electricity[0].rate,60);near(breakdown.categories.reduce((n,r)=>n+r.electricityKw,0),historicalManager.snapshot().electricityKw);
const historyCopy=structuredClone(historical.utilityMeter);assert.deepEqual(U.normalize(historyCopy,historical.minutes),historyCopy);
const legacyHistory=structuredClone(historyCopy);delete legacyHistory.history;const historyLegacyPark={minutes:historical.minutes,cash:0,utilityMeter:U.normalize(legacyHistory,historical.minutes)};
historicalManager.bind(historyLegacyPark);assert.equal(historyLegacyPark.utilityMeter.history.since,historyLegacyPark.minutes);assert.deepEqual(historyLegacyPark.utilityMeter.history.today,[0,0,0,0]);assert.deepEqual(historyLegacyPark.utilityMeter.resources,historyCopy.resources);
historicalManager.sync([meteredRide,meteredLamp]);historyLegacyPark.minutes+=400*1440;historicalManager.tick();assert.equal(historyLegacyPark.utilityMeter.history.days.length,364);assert(U.normalize(historyLegacyPark.utilityMeter,historyLegacyPark.minutes));
const malformed=structuredClone(historyLegacyPark.utilityMeter);malformed.history.days[0][0]++;assert.equal(U.normalize(malformed,historyLegacyPark.minutes),null);
console.log('UTIL-02B: actual tariff history, accrued/unpaid distinction, cached load ranking, legacy preservation and bounded history passed.');
