'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const def=require('../games/gpt-theme-park/maps/sunshine-meadows.js');
const Art=require('../games/gpt-theme-park/assets/models/environment/transport-sites.js');
const Geo=require('../games/gpt-theme-park/assets/models/geometry.js');
const Roads=require('../games/gpt-theme-park/assets/models/environment/roads.js');
const Parking=require('../games/gpt-theme-park/assets/models/environment/parking.js');
const I=M.infrastructure,lot='parking-south-a',bridge='bridge-south-a',coach='coach-main-west';
const park=M.defaults();
const empty=I.completedAssets(park);
assert.deepEqual(empty,[]);
assert.equal(I.status(M.normalize(park),lot).state,'unpurchased');
assert.deepEqual(M.FRONTAGE.coachStops,[53]);
assert.equal(M.FRONTAGE.activeCoachStop,0);
assert.equal(M.PARKING_SLOTS.length,72);
assert.equal(M.MAP.frontage.roadSegments.length,2);
assert(M.MAP.securityPlazas.length);
assert(M.MAP.arrival.shore.length);
assert.equal(I.siteFor(coach).along,27);
const f=I.siteFor(lot).footprint;
assert.equal(I.siteAt((f.minX+f.maxX)/2,(f.minZ+f.maxZ)/2).id,lot);
assert.equal(I.siteAt(0,0),null);
assert.deepEqual(I.footprints(lot),[f,I.siteFor(bridge).footprint]);
assert.equal(I.purchase(park,'missing').reason,'unknown-site');
assert.equal(I.purchase(park,bridge).reason,'linked-site');
const poor=M.defaults();
poor.cash=I.siteFor(lot).price-1;
assert.equal(I.purchase(poor,lot).reason,'insufficient-funds');
assert.equal(poor.transportSites,undefined);
assert.equal(poor.cash,I.siteFor(lot).price-1);
const price=I.siteFor(lot).price;
park.cash=price;
M.finance.enable(park);
assert(I.purchase(park,lot).ok);
assert.equal(park.cash,0);
assert.equal(I.purchase(park,lot).reason,'already-owned');
assert.deepEqual(park.finance.totals.construction,[0,price*100]);
assert.equal(I.status(park,bridge).state,'under-construction');
assert.equal(I.completedAssets(park),empty);

let vertices=[];
const geo=Geo.create(()=>vertices),roads=Roads.create(geo,M,()=>{});
const art=Art.create(geo,M,()=>{},Parking.create,roads.coachStop);
function draw(park){
 vertices=[];
 art.drawCompleted(I.completedAssets(park));
 return vertices.slice();
}
const starter=draw(M.defaults());
assert(starter.length>0,'starter security art');
assert.deepEqual(draw(park),starter);
park.minutes+=I.siteFor(lot).constructionMinutes/2;
assert(!I.finishConstruction(park));
assert.equal(I.status(park,lot).progress,.5);
const slots=new Map(),store={getItem:key=>slots.get(key)??null,setItem:(key,value)=>slots.set(key,value)};
assert(M.saveMap(store,'Transport park',park).ok);
const [{park:restored}]=M.savedMaps(store);
assert.equal(I.status(restored,lot).progress,.5);
assert.equal(restored.cash,0);
assert.deepEqual(restored.finance.totals.construction,[0,price*100]);
restored.minutes=restored.transportSites[0].completesAt;
assert(I.finishConstruction(restored));
assert(!I.finishConstruction(restored));
assert.equal(I.status(restored,bridge).state,'completed');
const completed=I.completedAssets(restored);
assert.deepEqual(completed.map(s=>s.id),[lot,bridge]);
assert(I.completedAssets(restored)===completed);
assert(draw(restored).length>starter.length);
assert.deepEqual(I.completedAssets(M.normalize(restored)).map(s=>s.id),[lot,bridge]);
assert.equal(I.status(M.normalize({...park,minutes:restored.minutes}),lot).state,'completed');
assert.equal(M.PARKING_SLOTS.length,72);
assert.deepEqual(M.FRONTAGE.coachStops,[53]);

const coachPark=M.defaults();
function gate(){
 vertices=[];
 roads.gate(false);
 return vertices.slice();
}
const gateStarter=gate();
function signAt(verts,x){
 return verts.some((y,i)=>i%10===1&&y>1.7&&y<2.3&&Math.abs(verts[i-1]-x)<.4);
}
assert(signAt(gateStarter,53)&&!signAt(gateStarter,27));
assert(I.purchase(coachPark,coach).ok);
assert(!signAt(draw(coachPark),27));
coachPark.minutes+=I.siteFor(coach).constructionMinutes;
assert(I.finishConstruction(coachPark));
assert(signAt(draw(coachPark),27));
vertices=[];
art.drawCompletedShadows(I.completedAssets(coachPark));
assert(signAt(vertices,27));

for(const malformed of [[{id:bridge}],[{id:'unknown'}],[{id:lot},{id:lot}],[{id:lot,completesAt:1000}]]){
 assert.equal(M.normalize({...park,transportSites:malformed}),null);
}
const custom=structuredClone(def);
custom.id='transport-prerequisites';
custom.transportSites.find(site=>site.id===coach).requires=[lot];
const variant=M.createForMap(custom),v=variant.defaults();
assert.equal(variant.infrastructure.purchase(v,coach).reason,'dependency');
assert(variant.infrastructure.purchase(v,lot).ok);
assert.equal(variant.infrastructure.purchase(v,coach).reason,'dependency');
v.minutes+=I.siteFor(lot).constructionMinutes;
assert(variant.infrastructure.finishConstruction(v));
assert(variant.infrastructure.purchase(v,coach).ok);
custom.transportSites.find(s=>s.id===lot).requires=[coach];
assert.throws(()=>M.createForMap(custom),/transport site dependency/);
console.log('GATE-06B.2: starter and completed art, stable selection, finance, linked construction and save slots passed.');
