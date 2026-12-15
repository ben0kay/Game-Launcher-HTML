'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root='../games/gpt-theme-park/simulation/visitors/';
const B=require(root+'behaviour-settings.js'),N=require(root+'needs.js'),Q=require(root+'queue-patience.js');
const V=require(root+'visitors.js');
// Exercise the actual exterior decision block, not a separate patience formula.
// Its caller owns needs/movement; controller cancellation is observed here.
const src=fs.readFileSync(path.join(__dirname,root+'visitors.js'),'utf8');
const from=src.indexOf('    if(g.screening){\n     const s=g.screening;s.elapsed+=dt;');
const to=src.indexOf('    if(!open&&gateAdmission',from);
assert(from>=0&&to>from);
const critical=src.slice(src.indexOf(' function criticalNeed('),src.indexOf(' function departureInterval('));
const step=new Function('g','dt','balance','screeningOpen','departureDecision','security','random','Needs','routineHz',critical+src.slice(from,to));
const make=()=>({id:1,stage:'arriving',inside:false,screening:{phase:'waiting',elapsed:0,wait:0,nextCheck:0},patience:1,mood:80,hunger:0,thirst:0,toilet:0,stamina:100,money:40,elapsed:0,boredom:0,boredomSeconds:220,criticalFor:0,needPace:0,personality:{}});
let cancelled=0,rolls=0;const security={cancel(g){cancelled++;delete g.screening;return []}};
const random=()=>{rolls++;return 0};
const g=make();
for(let i=0;i<300;i++){N.tick(g,1,'waiting');step(g,1,B.visit,true,V.departureDecision,security,random,N,0)}
assert.equal(g.screening.wait,300);assert.equal(g.boredom,100);assert(g.mood<80);assert.equal(cancelled,0);assert.equal(rolls,0);
step(g,1,B.visit,false,V.departureDecision,security,random,N,0);assert.equal(cancelled,1);
const criticalGuest=make();criticalGuest.hunger=100;
for(let i=0;i<30&&criticalGuest.screening;i++)step(criticalGuest,1,B.visit,true,V.departureDecision,security,random,N,0);
assert.equal(cancelled,2,'critical needs remain an exception');
const ride=make();ride.stage='queue';Q.enter(ride,{appeal:[]});assert(Q.tick(ride,ride.rideQueueTolerance,()=>0),'ride patience still abandons');
console.log('Security patience: 300-second wait with 100% boredom, no abandonment rolls, closure/critical needs and ride patience passed.');
