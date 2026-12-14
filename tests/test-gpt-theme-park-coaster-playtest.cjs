'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/simulation/tracks/';
const Profiles=require(root+'profiles.js'),Circuit=require(root+'coaster-circuit.js');
const relaxed=Profiles.drafts.get('custom_steel_coaster');
const strict={...relaxed,trainClearance:{...relaxed.trainClearance,checkStation:true,checkAdjacentCars:true,checkSupports:true}};
const ends=Profiles.stationDesign.track.anchors,lane=Profiles.stationDesign.runningLane;
const make=(profile,points,withSupports=false,closed=false)=>{
 const all=[ends.exit,...points,...(closed?[ends.entry]:[])];
 return all.slice(1).map((end,i)=>{const a=all[i];return {a,end,section:Profiles.pillarSection(profile,(a.id??'@exit')+':'+(end.id??'@entry'),a,end,{supports:withSupports&&end.id?[end]:[]}),groundClear:true}});
};
const check=(profile,points,withSupports=false,closed=false)=>Circuit.compile(profile,ends,make(profile,points,withSupports,closed),lane,undefined,{open:!closed,clearanceOnly:true});
assert.equal(relaxed.trainClearance.checkStation,false);assert.equal(relaxed.trainClearance.checkAdjacentCars,false);assert.equal(relaxed.trainClearance.checkSupports,false);
const supportOnly={...relaxed,trainClearance:{...relaxed.trainClearance,checkSupports:true}};
for(const d of [3,5,8,12]){
 const points=[{id:'p1',x:ends.exit.x+d,y:1.05,z:ends.exit.z+d/2,yaw:Math.PI/4,pitch:0,bank:0}];
 assert.equal(check(strict,points).diagnostic?.code,d===12?undefined:'train-station');
 assert.equal(check(relaxed,points).diagnostic,null);
}
const tight=[[45,47,90],[51,39,180],[45,31,-90],[31,31,-90],[17,31,-90],[9,37,0],[11,47,90]].map(([x,z,yaw],i)=>({id:'p'+i,x:x-28,z:z-49,y:i===1?3.05:1.05,yaw:yaw*Math.PI/180,pitch:0,bank:0}));
for(const closed of [false,true]){
 const points=closed?tight:tight.slice(0,3);
 assert.equal(check(strict,points,false,closed).diagnostic.code,'train-car-overlap');
 const result=check(relaxed,points,false,closed);assert(result);assert.equal(result.diagnostic,null);
 assert.equal(check(supportOnly,points,true,closed).diagnostic.code,'train-support');
 assert.equal(check(relaxed,points,true,closed).diagnostic,null);
 if(closed){const operational=Circuit.compile(relaxed,ends,make(relaxed,points,true,true),lane);assert(operational);assert.equal(operational.clearanceIssue,'');assert(operational.duration>0);}
}
console.log('Coaster playtest: 4 portal approaches, open/closed adjacent overlap, operational compilation and optional support rejection passed.');


 // Magnetically powered playtest: tighter vertical transitions, steeper grades
 // and longer 3D pillar spans without changing the shared motion engine.
const Core=require(root+'track-core.js');
const previousShape={...relaxed.constructionClearance,minRadius:1.5,maxGrade:Math.tan(Math.PI/3)};
assert.equal(relaxed.span.max,26);
assert.equal(relaxed.limits.pitch.max,80*Math.PI/180);
for(const [dx,y,oldReason] of [[4,6,'Turn is too sharp'],[8,12,'Track gradient exceeds the permitted limit'],[16,16,null]]){
 const end={id:'hill',x:ends.exit.x+dx,y,z:ends.exit.z,yaw:Math.PI/2,pitch:0,bank:0};
 if(oldReason)assert.equal(Core.pillarDiagnostic(ends.exit,end,previousShape).reason,oldReason);
 else assert(Math.hypot(dx,y-ends.exit.y)>18);
 assert.equal(Core.pillarDiagnostic(ends.exit,end,relaxed.constructionClearance),null);
 assert.equal(check(relaxed,[end],true).diagnostic,null);
}
const steep={id:'steep',x:ends.exit.x+6,y:12,z:ends.exit.z,yaw:Math.PI/2,pitch:70*Math.PI/180,bank:0};
assert(Profiles.validPose(relaxed,steep));
assert(!Profiles.validPose(relaxed,{...steep,pitch:85*Math.PI/180}));
assert(!Profiles.validPose(relaxed,{...steep,y:37}));
assert(Core.pillarDiagnostic(ends.exit,{...ends.exit,x:ends.exit.x+4,yaw:-Math.PI/2},relaxed.constructionClearance));
console.log('Coaster playtest: taller hills, tighter bends, steeper pose, longer spans and reversal rejection passed.');
