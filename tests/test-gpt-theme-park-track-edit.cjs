'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const Rides=require('../games/gpt-theme-park/simulation/rides/rides.js');
const Circuit=require('../games/gpt-theme-park/simulation/tracks/coaster-circuit.js');

function fixture(x,positions,handle,closed=true){
 const park=M.defaults(),build=M.place(park,'custom_coaster_station',x,22).build;
 const pillars=positions.map(([x,z,yaw],i)=>({id:'p'+i,x,z,y:1.05,yaw:yaw*Math.PI/180,pitch:0,bank:0,
  ...(handle===undefined?{}:{handle})}));
 const result=M.coaster.edit(park,build,{...build.coasterRoute,pillars,closed});
 assert(result.ok,result.reason);
 const runtime=Rides.create();
 runtime.sync(park.builds,{distance:[],paths:new Set()},park);
 return {park,build,runtime,editor:runtime.coasterEditing};
}
function interval(diagnostic){
 const [lo,hi]=diagnostic.interval;
 assert(0<=lo&&lo<=hi&&hi<=1);
}
const {park,build,runtime,editor}=fixture(15,
 [[54,47.7,90],[64,37.7,180],[54,27.7,-90],[39,27.7,-90],[24,27.7,-90],[14,37.7,0],[24,47.7,90]],5);
const initial=build.coasterRoute,cash=park.cash,geometry=M.coaster.geometry(build);
const pillar=editor.select(build,'pillar','p3');
assert.equal(editor.select(build,'pillar','missing'),null);
assert.equal(pillar.pillar,initial.pillars[3]);
const patch={x:39.2,z:27.8,y:1.12,yaw:-1.55,pitch:.01,bank:.02};
const world=M.coaster.environment(park);
const preview=editor.preview(park,build,pillar,patch,world);
assert(preview.ok,preview.reason);
assert.deepEqual(preview.sections.map(s=>s.id),['p2:p3','p3:p4']);
assert.equal(build.coasterRoute,initial);
assert.equal(park.cash,cash);
assert.deepEqual(editor.preview(park,build,pillar,{y:.1}).diagnostics.map(d=>d.sectionId),['p2:p3','p3:p4']);
const outside=editor.preview(park,build,pillar,{x:-1000}).diagnostics[0];
assert.equal(outside.code,'land');
interval(outside);
const badSpan=editor.preview(park,build,pillar,{x:79}).diagnostics[0];
assert.equal(badSpan.code,'section-limits');
assert.deepEqual(badSpan.pillarIds,['p2','p3']);
interval(badSpan);

const ride=runtime.rides.get(M.ownerKey(build));
for(const key of ['queue','riders','exiting']){
 ride[key].push({});
 assert.equal(editor.commit(park,build,pillar,patch).diagnostics[0].code,'edit-unavailable');
 assert.equal(editor.undo(park,build).ok,false);
 ride[key].pop();
}
assert.equal(build.coasterRoute,initial);
assert.equal(park.cash,cash);
park.cash=0;
assert.equal(editor.commit(park,build,pillar,patch).reason,'Not enough cash');
assert.equal(build.coasterRoute,initial);
park.cash=cash;

assert(runtime.beginTrackEdit(build));
const adjustment=editor.commit(park,build,pillar,patch);
assert(adjustment.ok,adjustment.reason);
assert.equal(park.cash,cash-preview.change);
assert.deepEqual(build.coasterRoute.pillars[3],{...initial.pillars[3],...patch});
assert.equal(M.coaster.geometry(build)[1],geometry[1]);
assert.equal(editor.commit(park,build,pillar,patch).ok,false,'selection is stale after a paid edit');
assert.equal(runtime.rides.get(M.ownerKey(build)).circuit.clearanceIssue,'');
assert(editor.undo(park,build).ok);
runtime.endTrackEdit(build);
assert.deepEqual(build.coasterRoute,initial);
assert.equal(park.cash,cash);

const section=editor.select(build,'section','p0:p1');
assert.deepEqual(section.handles,{start:5,end:5});
const beforeCurve=M.coaster.geometry(build);
const curve=editor.commit(park,build,section,{start:5.8,end:5.4});
assert(curve.ok,curve.reason);
assert.deepEqual(curve.sections.map(s=>s.id),['p0:p1']);
assert.equal(M.coaster.geometry(build)[0],beforeCurve[0]);
assert.notDeepEqual(curve.sections[0].samples,beforeCurve[1].section.samples);
assert.equal(park.cash,cash-curve.change);
assert.deepEqual(build.coasterRoute.sectionHandles,{'p0:p1':{start:5.8,end:5.4}});

const loaded=M.normalize(JSON.parse(JSON.stringify(park))),saved=loaded.builds.find(b=>b.id===build.id);
assert.deepEqual(saved.coasterRoute,build.coasterRoute);
assert.deepEqual(M.coaster.geometry(saved)[1].section.samples,curve.sections[0].samples);
const reset=editor.commit(park,build,editor.select(build,'section','p0:p1'),{start:null,end:null});
assert(reset.ok,reset.reason);
assert.deepEqual(build.coasterRoute,initial);
assert.equal(park.cash,cash);

const staleWorld=M.coaster.environment(park);
const moving=editor.select(build,'pillar','p3'),collisionPatch={z:21};
assert(editor.preview(park,build,moving,collisionPatch,staleWorld).ok);
assert(M.place(park,'pine',19,10).ok);
const afterPlanting=park.cash;
const [collision]=editor.commit(park,build,moving,collisionPatch).diagnostics;
assert.equal(collision.code,'structure-clearance');
assert.deepEqual(collision.tile,{x:19,z:10});
interval(collision);
assert.equal(park.cash,afterPlanting);

const tightPoints=[[45,47,90],[51,39,180],[45,31,-90],[31,31,-90],[17,31,-90],[9,37,0],[11,47,90]];
for(const closed of [true,false]){
 const {park,build,editor}=fixture(10,closed?tightPoints:tightPoints.slice(0,3),undefined,closed);
 const route=build.coasterRoute,balance=park.cash;
 if(closed){
  const [land]=editor.preview(park,build,editor.select(build,'pillar','p5'),{x:.4}).diagnostics;
  assert.equal(land.code,'land');
  assert.equal(land.sectionId,'p4:p5');
  assert.equal(M.owned(park,land.tile.x,land.tile.z),false);
  interval(land);
 }
 const preview=editor.preview(park,build,editor.select(build,'pillar','p1'),{y:3.05});
 assert(preview.ok,preview.reason);
 // Preserve strict diagnostic coverage without enabling the playtest blockers.
 const profile=M.coaster.profile(build);
 const strict={...profile,trainClearance:{...profile.trainClearance,checkStation:true,checkAdjacentCars:true,checkSupports:true}};
 const strictResult=Circuit.compile(strict,M.coaster.sockets(build),M.coaster.geometry(build,preview.route),M.coaster.stationLane(build),undefined,{open:!closed,clearanceOnly:true});
 const overlap=strictResult.diagnostic;
 assert.equal(overlap.code,'train-car-overlap');
 assert.equal(overlap.sectionId,'p0:p1');
 assert.deepEqual(overlap.pillarIds,['p0','p1']);
 assert.equal(overlap.other.sectionId,'@exit:p0');
 interval(overlap);
 interval(overlap.other);
 const supportPreview=editor.preview(park,build,editor.select(build,'pillar','p0'),{y:2.05});
 assert(supportPreview.ok,supportPreview.reason);
 const support=Circuit.compile(strict,M.coaster.sockets(build),M.coaster.geometry(build,supportPreview.route),M.coaster.stationLane(build),undefined,{open:!closed,clearanceOnly:true}).diagnostic;
 assert.equal(support.code,'train-support');
 assert.equal(support.supportPillarId,'p0');
 interval(support);
 assert.equal(park.cash,balance);
 assert.equal(build.coasterRoute,route);
}
console.log('Track editing: localized train and geometry failures, occupied guard, affected spans, payment, undo, and saved curvature passed.');
