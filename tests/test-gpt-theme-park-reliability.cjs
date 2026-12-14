'use strict';
const assert=require('node:assert/strict');
const R=require('../games/gpt-theme-park/simulation/maintenance/condition.js');
const ride=R.resolveProfile({id:'ride',ride:{},capabilities:{maintenance:'condition'}});
const ordinary=R.resolveProfile({id:'ordinary',capabilities:{maintenance:'condition'}});
const mechanical=R.resolveProfile({id:'mechanical',capabilities:{maintenance:'condition'},maintenanceProfile:{profile:'mechanical',threshold:30,closeBelowThreshold:true}});
const near=(a,b)=>assert(Math.abs(a-b)<1e-10,a+' != '+b);
const hazard=c=>R.failureHazard(ride,c);
near(hazard(100),.0005);near(hazard(40),.01);near(hazard(0),.12);
for(let c=1;c<=100;c++)assert(hazard(c)<=hazard(c-1));
near(hazard(20),.065);assert(hazard(40.000001)<.01);assert(hazard(39.999999)>.01);
near(R.failureHazard(mechanical,100),0);near(R.failureHazard(mechanical,15),.065);near(R.failureHazard(ordinary,0),0);
const def=failure=>({id:'ride',ride:{},capabilities:{maintenance:'condition'},maintenanceProfile:{profile:'ride',failure}});
for(const bad of [null,[],{healthyPerHour:0},{healthyPerHour:.2},{zeroPerHour:2},{thresholdPerHour:.12},{exponent:0},{extra:1}])assert.throws(()=>R.resolveProfile(def(bad)),/Invalid maintenance profile/);
assert.throws(()=>R.resolveProfile({id:'x',capabilities:{maintenance:'condition'},maintenanceProfile:{profile:'ordinary',failure:{}}}),/Invalid maintenance profile/);
const tuned=R.resolveProfile(def({healthyPerHour:.001}));assert(Object.isFrozen(tuned.failure));near(R.failureHazard(tuned,100),.001);
const items={ride:{conditionProfile:ride,ride:{slots:[0]}},ordinary:{conditionProfile:ordinary},mechanical:{conditionProfile:mechanical}};
let calls=0;
const E=R.create({items,constructing:b=>!!b.construction,condition:b=>b.condition,durability:b=>b.durability??50,resistance:b=>b.resistance??50,ownerKey:b=>b.id,
 isDown:b=>b.open===false||b.hazard||b.breakdown||E.implicitBreakdown(b),setDownReason:(b,k,v)=>{if(v)b[k]=true;else delete b[k]},
 upgradeEffects:{factor:(b,k)=>b[k]??1},recordPaidRepair(){}});
const make=(condition=100,extra={})=>({id:'ride',condition,wearMultiplier:1,...extra});
const running=new Map([['ride',{phase:'running',ready:true,riders:[0]}]]);
const idle=new Map([['ride',{phase:'loading',ready:true,riders:[]}]]);
const tick=(b,minutes=60,roll=.5,ops=running,weather)=>{E.tickWear([b],minutes,()=>{calls++;return roll},ops,weather);return b};
assert(tick(make(),60,0).breakdown,'rare healthy running failure is possible');
assert(!tick(make(),60,.001).breakdown,'healthy hazard remains small');
assert(tick(make(40),60,.005).breakdown);
assert(tick(make(20),60,.04).breakdown);
assert(tick(make(0,{open:false}),1,1,idle).breakdown,'zero always fails');
assert(!tick(make(100,{open:false}),60,0,idle).breakdown);
assert(!tick(make(),60,0,new Map()).breakdown);
assert(!tick(make(),60,0,new Map([['ride',{phase:'loading',ready:false,riders:[]}]] )).breakdown);
assert(tick(make(100,{open:false}),60,0,running).breakdown,'moving evacuation still exposed');
assert(!tick(make(100,{construction:true}),60,0).breakdown);
assert(!tick(make(0,{id:'ordinary'}),60,0).breakdown);
assert(!tick(make(100,{id:'mechanical'}),60,0).breakdown);
assert(tick(make(29,{id:'mechanical'}),60,0).breakdown);
assert(E.implicitBreakdown(make(29,{id:'mechanical'})));
const weak=tick(make(39,{resistance:0}),60,.012),strong=tick(make(39,{resistance:100}),60,.012);assert(weak.breakdown&&!strong.breakdown);
assert(!tick(make(40,{breakdownRiskMultiplier:.1}),60,.005).breakdown);
const base=tick(make(),60,1),wet=tick(make(),60,1,running,()=>({wearMultiplier:2,breakdownRiskMultiplier:2}));near(100-wet.condition,2*(100-base.condition));
const invalid=tick(make(),60,1,running,()=>({wearMultiplier:NaN,breakdownRiskMultiplier:0}));near(invalid.condition,base.condition);
assert(tick(make(),60,.0007,running,()=>({breakdownRiskMultiplier:2})).breakdown);
assert(!tick(make(),60,.0007).breakdown);
const paused=make();const before=calls;tick(paused,0,0);near(paused.condition,100);assert.equal(calls,before);
const a=tick(make(),60,1),b=make();for(let i=0;i<60;i++)tick(b,1,1);near(a.condition,b.condition);
const closed=make(20,{open:false,hazard:true,breakdown:true});assert(E.finishRepair(closed));near(closed.condition,100);assert(closed.hazard&&closed.open===false&&!closed.breakdown);
// Same seeded draws per fixed-condition cohort isolate reliability from wear.
// Integrate actual engine over 24-hour trials; resetting starting condition
// between trials avoids conflating deteriorating cohorts with hazard tuning.
function cohort(c){let seed=1987,fail=0;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);for(let i=0;i<10000;i++){const b=make(c,{conditionDecayMultiplier:0});E.tickWear([b],1440,random,running);if(b.breakdown)fail++}return fail;}
const counts=[100,75,40,20].map(cohort);
assert(counts[0]>0&&counts[0]<200);assert(counts.every((n,i)=>!i||n>counts[i-1]));
for(const [i,c] of [100,75,40,20].entries()){const expected=10000*(-Math.expm1(-hazard(c)*24));assert(Math.abs(counts[i]-expected)<160);}
console.log('OPS-04A: continuous hazard, profile validation, legacy thresholds, exposure, weather, repairs and seeded 24h cohort failures '+JSON.stringify(counts));
