'use strict';
const assert=require('node:assert/strict'),root='../games/gpt-theme-park/';
const B=require(root+'simulation/visitors/behaviour-settings.js'),P=require(root+'simulation/visitors/recreation-policy.js'),U=require(root+'simulation/visitors/urgency.js');
const clamp=(n,fallback=.5)=>Number.isFinite(n)?Math.max(0,Math.min(1,n)):fallback;
// Frozen pre-CORE-15 arithmetic/order fixture, not another production policy.
function legacy(g,o,s){
 const p=g.personality??{},a=Math.max(.25,Math.min(2,p.activity??1));
 // ATTR-01 adds two zero-weight channels when no indoor offers are supplied.
 const w={ride:0,shopping:0,carnival:0,exhibition:0,experience:0,explore:Math.max(0,s.explore)};
 if(o.ride)w.ride=Math.max(0,s.ride)*clamp(o.ride.appeal)**s.appealPower*a;
 if(o.shopping)w.shopping=Math.max(0,s.shopping)*clamp(p.shopping,.35)**s.shoppingPower;
 if(o.carnival)w.carnival=Math.max(0,s.carnival)*clamp(p.carnival,.4)**s.carnivalPower*clamp(o.carnival.appeal);
 const total=Object.values(w).reduce((a,b)=>a+b,0);if(!total)return {ride:0,shopping:0,carnival:0,exhibition:0,experience:0,explore:1};
 for(const id of Object.keys(w))w[id]/=total;return w;
}
let seed=123456789;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
assert.deepEqual(P.channels.map(c=>c.id),['ride','shopping','carnival','exhibition','experience','explore']);
assert(Object.isFrozen(P.channels)&&P.channels.every(Object.isFrozen));
for(let i=0;i<10000;i++){
 const g={personality:i%7?{activity:rng()*3,shopping:rng(),carnival:rng()}:{}},o={ride:i&1?{appeal:rng()}:null,shopping:i&2?{}:null,carnival:i&4?{appeal:rng()}:null};
 const s=i%13?{...B.decisions,ride:rng()*5,shopping:rng()*5,carnival:rng()*5,explore:rng()*5}:{...B.decisions,ride:0,shopping:0,carnival:0,explore:0};
 const expected=legacy(g,o,s),actual=P.distribution(g,o,s);assert.deepEqual(actual,expected);assert.deepEqual(Object.keys(actual),Object.keys(expected));
 const roll=rng();let left=roll,calls=0,choice='explore';for(const [id,p] of Object.entries(expected))if(p>0&&(left-=p)<0){choice=id;break}
 assert.equal(P.choose(g,o,()=>{calls++;return roll},s),choice);assert.equal(calls,1);
 const plan=U.distribution({hunger:10,thirst:10,toilet:10,stamina:95},[],null,actual);assert.deepEqual(Object.keys(plan.probabilities),['food','drink','toilet','service','rest',...Object.keys(actual)]);
 for(const id of Object.keys(actual))assert.equal(plan.probabilities[id],actual[id]);
}
// New channels contribute only with an actual offer; preserve seeded parity above.
for(const id of ['exhibition','experience']){const odds=P.distribution({personality:{[id]:1}},{[id]:{appeal:1}},{...B.decisions,[id]:2,explore:1});assert(Math.abs(odds[id]-2/3)<1e-12,id);assert.equal(P.distribution({}, {}, {...B.decisions,[id]:2})[id],0);}
const synthetic={id:'synthetic',label:'Synthetic',weight:(p,o)=>o?2:0};
const custom=P.create([...P.channels,synthetic]);assert.equal(P.labels.synthetic,undefined);assert.equal(custom.labels.synthetic,'Synthetic');
const g={hunger:100,thirst:10,toilet:10,stamina:95},o={synthetic:{}};
const odds=custom.distribution(g,o),plan=U.distribution(g,[{shop:{def:{effects:{hunger:{threshold:60}}}},weight:1}],null,odds);
assert(odds.synthetic>0&&plan.probabilities.synthetic>0&&plan.probabilities.food>0);
assert.equal(U.choose(plan,()=>.999999).channel,'synthetic');assert.equal(custom.distribution(g,{}).synthetic,0);
assert.throws(()=>P.create([...P.channels,synthetic,synthetic]));assert.throws(()=>P.create([...P.channels,{...synthetic,id:'food'}]));assert.throws(()=>P.create([synthetic]));
const Pop=require(root+'debug/visitor-population.js');
assert.deepEqual(Pop.channels,['food','drink','toilet','service','rest','ride','shopping','carnival','exhibition','experience','explore']);
assert.equal(Pop.labelsFor({recreationPolicy:custom}).synthetic,'Synthetic');
const sim={recreationPolicy:custom,tuning:B.normalizeTuning(),queueRideOptions:()=>[],prepareVisitorPreview:()=>()=>({guest:{personality:{thrill:.5,shopping:.5}},probabilities:plan.probabilities})};
const job=Pop.create(sim,sim.tuning,{count:100},{});
assert(job.step(100));assert.equal(job.result().active.choices.synthetic,job.result().draft.choices.synthetic);
assert(Math.abs(job.result().active.choices.synthetic-plan.probabilities.synthetic)<1e-12);
console.log('CORE-15A/B: 10,000 seeded exact weight/order/choice checks, one RNG call, urgency parity and isolated synthetic channel/forecast passed.');
