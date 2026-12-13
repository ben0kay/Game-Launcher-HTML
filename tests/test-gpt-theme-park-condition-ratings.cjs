'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const M=require('../games/gpt-theme-park/model.js'),Needs=require('../games/gpt-theme-park/simulation/visitors/needs.js');
const make=(c=100)=>({id:'carousel',x:4,z:4,rot:0,condition:c,wearMultiplier:1});
for(const [c,id,mult] of [[100,'excellent',1.1],[95,'excellent',1.1],[94.99,'very-good',1.05],[85,'very-good',1.05],[70,'good',1],[55,'fair',.98],[40,'worn',.95],[20,'poor',.9],[.01,'critical',.8],[0,'failed',0]]){
 const b=make(c);assert.equal(M.conditionRating(b).id,id);assert.equal(M.rideHappinessMultiplier(b),mult);
}
const a=make(),durable={...make(),durabilityBonus:20},running=make(),idle=make(),closed={...make(),open:false};
const near=(x,y)=>assert(Math.abs(x-y)<1e-8,x+' != '+y);
M.tickWear([a,durable],1440,()=>1);near(a.condition,98.8);near(durable.condition,99.04);
const half=make(),empty=make(),boarding=make(),missing=make(),evacuating={...make(),open:false};
const seats=M.items.carousel.ride.slots.length;
for(const [b,phase,count] of [[running,'running',seats],[half,'running',seats/2],[empty,'running',0],[idle,'loading',0],[boarding,'loading',1],[closed,'loading',0],[evacuating,'running',seats]]){
 M.tickWear([b],1440,()=>1,new Map([[M.ownerKey(b),{phase,riders:Array(count).fill({})}]]));
}
M.tickWear([missing],1440,()=>1,new Map());
near(running.condition,98.68);near(half.condition,98.95);near(empty.condition,99.7);
near(idle.condition,99.88);near(boarding.condition,99.82);near(closed.condition,99.94);
near(missing.condition,99.88);near(evacuating.condition,98.68);
const weak={...make(39),resistanceBonus:-30},strong={...make(39),resistanceBonus:30};
M.tickWear([weak,strong],60,()=>.012);assert.equal(weak.breakdown,true);assert(!strong.breakdown);
const zero=make(0);M.tickWear([zero],1,()=>1);assert(zero.breakdown);
const s=M.defaults();s.builds.push({...make(90),durabilityBonus:20,resistanceBonus:10,hazard:true});
const saved=M.normalize(JSON.parse(JSON.stringify(s)));assert(saved);assert.equal(saved.builds[0].durabilityBonus,20);assert.equal(saved.builds[0].resistanceBonus,10);assert.equal(M.condition(saved.builds[0]),90);
const moved=M.structureMovePlan(saved,saved.builds[0],{x:15,z:15});assert(moved.ok,moved.reason);assert.equal(moved.build.durabilityBonus,20);assert.equal(moved.build.resistanceBonus,10);
const rideSource=fs.readFileSync(path.join(__dirname,'../games/gpt-theme-park/simulation/rides/rides.js'),'utf8');
const discharge=rideSource.slice(rideSource.indexOf('  function discharge('),rideSource.indexOf('  function leaveWithoutRide('));
const finish=new Function('M','Needs','center',discharge+';return discharge;')(M,Needs,p=>({x:p.x*2+1,z:p.z*2+1}));
for(const [c,mult] of [[100,1.1],[80,1],[30,.9]]){const g={mood:20,elapsed:12,boredom:50};finish(g,{build:make(c),exitKey:M.tileKey({x:10,z:10}),id:'r'});near(g.mood,20+28*mult);assert.equal(g.boredom,0);assert.equal(g.ridesTaken,1);}
const html=fs.readFileSync(path.join(__dirname,'../games/gpt-theme-park/index.html'),'utf8');assert.equal([...html.matchAll(/id="condition-meter"/g)].length,1);assert(!html.includes('id="ride-condition"'));
console.log('Condition ratings, attributes, activity wear, resistance, persistence and ride happiness regressions passed.');
