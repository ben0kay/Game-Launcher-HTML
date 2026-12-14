'use strict';
const assert=require('node:assert/strict'),B=require('../games/gpt-theme-park/simulation/visitors/behaviour-settings.js'),V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const baseline=B.normalizeTuning(),draft=B.normalizeTuning({ageProfiles:[{shopping:2,pace:-10,before:99}],decisions:{ride:-1,explore:3,recreationRetry:0}});
assert.equal(draft.ageProfiles[0].shopping,.99);assert.equal(draft.ageProfiles[0].pace,.4);assert.equal(draft.ageProfiles[0].before,13);assert.equal(draft.decisions.ride,0);assert.equal(draft.decisions.explore,3);assert.equal(draft.decisions.recreationRetry,1);assert(Object.isFrozen(draft.ageProfiles[0]));assert.equal(B.decisions.ride,baseline.decisions.ride);
let calls=0;const sim=V.create({random:()=>{calls++;return .5},cap:1}),other=V.create();
assert.equal(sim.previewVisitor({age:35}),null);
sim.updateNetwork([{id:'plaza',x:19,z:39}]);assert(sim.network.roots.length);
const count=calls,preview=sim.previewVisitor({age:35,hunger:20,thirst:20,toilet:20,stamina:90},baseline);
assert.equal(preview.probabilities.explore,1);assert.equal(calls,count);assert.equal(sim.guests.length,0);
sim.setTuning(draft);assert.equal(sim.tuning.decisions.explore,3);assert.equal(other.tuning.decisions.explore,B.decisions.explore);
assert.equal(sim.previewVisitor({age:10}).guest.personality.shopping,.99);
const p=V.profileForAge(10,'walking',2,()=>.5,baseline);assert(Math.abs(p.personality.shopping-.2)<1e-9);
console.log('Visitor Lab: validated session tuning, no-gate handling, read-only preview and isolated simulation defaults passed.');

const M=require('../games/gpt-theme-park/model.js'),park=M.defaults(),point=(x,z)=>({x,z});
assert(M.placePaths(park,'plaza',point(16,37),point(22,37)).ok);
assert(M.placePaths(park,'garden',point(19,38),point(19,39)).ok);
const gift=M.place(park,'balloon_shop',16,35,0).build;
const food=M.place(park,'burger',20,35,0).build;
assert(gift&&food);park.minutes=Math.max(gift.completesAt,food.completesAt);M.finishConstruction(park.builds,park.minutes);
let seed=1234;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const play=V.create({random:rand,cap:1});play.updateNetwork(park.builds);
const calm={age:35,hunger:10,thirst:10,toilet:10,stamina:95,money:40};
let next=play.previewVisitor(calm);assert(next.probabilities.shopping>0&&next.probabilities.shopping<1);assert.equal(next.probabilities.ride,0);
assert(Math.abs(play.previewVisitor({...calm,hunger:95}).probabilities.food-.97)<1e-9);
assert(Math.abs(play.previewVisitor({...calm,hunger:50}).probabilities.food-.1)<1e-9);
assert(play.previewVisitor({...calm,hunger:95}).probabilities.shopping>0);
assert.equal(play.previewVisitor({...calm,hunger:95,money:0}).probabilities.food,0);
const noBrowse=B.normalizeTuning({decisions:{shopping:0}});
assert.equal(play.previewVisitor(calm,noBrowse).probabilities.shopping,0);assert(play.previewVisitor(calm).probabilities.shopping>0);
assert.equal(play.spawnGuests(80,80),80);
const record=[...play.shops.shops.values()].find(s=>s.build===gift);assert(record?.access);
let explored=false,shopped=false,peak=0;
for(let i=0;i<450;i++){
 play.tick(.1);
 const reserved=record.browseClaims.size+record.indoorGuests.length+record.line.length;
 assert(reserved<=4,'optional browsing never overbooks the gift shop');peak=Math.max(peak,reserved);
 explored ||=play.guests.some(g=>g.inside&&g.stage==='wandering');
 shopped ||=play.guests.some(g=>g.browseTrip);
 assert(play.guests.every(g=>Number.isFinite(g.x)&&Number.isFinite(g.z)&&Number.isFinite(g.mood)));
}
assert(explored&&shopped,'mixed arrivals rather than compulsory shopping');assert(play.stats().arrivals>0);
const before=JSON.stringify(park);play.setTuning(noBrowse);assert.equal(play.previewVisitor(calm).probabilities.shopping,0);assert.equal(JSON.stringify(park),before,'session tuning never writes park state');
assert.equal(V.create().tuning.decisions.shopping,B.decisions.shopping);
console.log('Live simulation play: 80 visitors, 45 simulation seconds, peak gift-shop occupancy/claims '+peak+', service priority, preview and session isolation passed.');

const Lab=require('../games/gpt-theme-park/debug/visitor-lab.js');
const raw={ageProfiles:[{shopping:.8}],decisions:{shopping:0},queue:{toleranceMultiplier:2}};
const stateBefore=JSON.stringify(play.tuning),seedBefore=seed,report=Lab.buildReport(play,raw,calm,2,'coaster',45,'v0.5.219');
assert.equal(report.reportVersion,1);assert.equal(report.gameVersion,'v0.5.219');assert.equal(report.draftApplied,false);
assert.equal(report.settings.ageProfiles.length,4);assert.equal(report.settings.ageProfiles[0].shopping,.8);assert(!('before' in report.settings.ageProfiles[3]));
assert.equal(report.settings.decisions.shopping,0);assert.equal(report.settings.queue.toleranceMultiplier,2);assert.deepEqual(report.settings.urgency,B.urgency);
assert.equal(report.activeSettings.queue.toleranceMultiplier,1.875);assert.equal(report.activityForecasts.length,4);assert.equal(report.queueForecasts.length,4);
assert.equal(report.testScenario.selectedAge,35);assert.equal(report.queueScenario.waitSimulationSeconds,45);
assert.equal(JSON.stringify(play.tuning),stateBefore);assert.equal(seed,seedBefore);
assert.equal(Lab.buildReport(play,play.tuning,calm,2,'coaster',45).draftApplied,true);
assert.equal(Lab.buildReport(V.create(),raw,calm,2,'coaster',45).activityForecasts[0].preview,null);
assert.deepEqual(JSON.parse(JSON.stringify(report)),report);
console.log('Visitor Lab export: draft/active distinction, complete editable fields, forecasts, JSON round trip, no RNG or tuning mutation passed.');

const Pop=require('../games/gpt-theme-park/debug/visitor-population.js');
const cfg={preset:'normal',count:100,seed:42,rideId:'coaster',wait:120};
const prior=JSON.stringify(play.stats()),priorSeed=seed,priorTuning=JSON.stringify(play.tuning);
function runPopulation(settings=play.tuning){const job=Pop.create(play,settings,cfg,calm);while(!job.step(25)){}return job.result()}
const identical=runPopulation();assert.equal(identical.sampled,100);assert.deepEqual(identical.active,identical.draft);assert.deepEqual(identical,runPopulation());assert.equal(identical.ageGroups.reduce((n,g)=>n+g.active.count,0),100);
assert(Math.abs(Object.values(identical.active.choices).reduce((a,b)=>a+b,0)-1)<1e-9);
const longer=runPopulation(B.normalizeTuning({...play.tuning,queue:{...play.tuning.queue,toleranceMultiplier:4}}));assert(longer.draft.meanQueueThreshold>longer.active.meanQueueThreshold);assert(longer.draft.queueAbandonment<=longer.active.queueAbandonment);
assert.equal(Pop.cumulative(9,10,5),0);assert(Math.abs(Pop.cumulative(10,10,5)-.05)<1e-9);assert(Pop.cumulative(30,10,5)>Pop.cumulative(10,10,5));
assert.equal(Pop.normalize({count:999999,wait:999}).count,1000);assert.equal(Pop.normalize({wait:999}).wait,240);assert.equal(JSON.stringify(play.stats()),prior);assert.equal(seed,priorSeed);assert.equal(JSON.stringify(play.tuning),priorTuning);
assert.deepEqual(Pop.settingsFrom(report),B.normalizeTuning(raw));assert.throws(()=>Pop.settingsFrom({reportVersion:1,kind:'visitor-lab-balance',settings:{}}));assert.throws(()=>Pop.settingsFrom({...report,reportVersion:99}));
const storageFixture={value:null,getItem(){return this.value},setItem(key,value){this.value=value}};Pop.storePresets(storageFixture,[{...report,name:'test'}]);assert.equal(Pop.loadPresets(storageFixture)[0].name,'test');
assert.equal(Lab.buildReport(play,raw,calm,2,'coaster',45,null,identical).population.sampled,100);
console.log('VISITOR-04 paired sampling, cumulative queue policy, bounded inputs, presets and live-state isolation passed.');

// Layout contract: width stays within the viewport; narrow columns cannot expand from min-content.
{
 const fs=require('node:fs'),path=require('node:path');
 const css=fs.readFileSync(path.join(__dirname,'../games/gpt-theme-park/debug/visitor-lab.css'),'utf8');
 assert.match(css,/width:min\(1280px,calc\(100vw - 24px\)\)/);
 assert.match(css,/\.lab-grid\{[^}]*grid-template-columns:minmax\(0,1fr\) minmax\(0,1\.08fr\)/);
 assert.match(css,/\.lab-column>\.debug-tabs\{[^}]*repeat\(6,minmax\(0,1fr\)\)/);
 assert.match(css,/@media\(max-width:1200px\)[\s\S]*?repeat\(3,minmax\(0,1fr\)\)/);
 assert.match(css,/\.lab-slider-head>output,[^{}]+\{flex:none;white-space:nowrap/);
 assert.match(css,/\.lab-slider input\{[^}]*min-width:0;max-width:100%/);
}
