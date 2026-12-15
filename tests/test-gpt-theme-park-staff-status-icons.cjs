'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../games/gpt-theme-park');
const Status=require('../games/gpt-theme-park/ui/staff/status-icons.js');
const B=require('../games/gpt-theme-park/ui/visitors/thought-bubbles.js');
let now=0;
const s=Status.create(()=>({needs:{hunger:65,thirst:60,stamina:70},mood:40,boredom:65}),()=>now);
const w={hunger:20,thirst:20,stamina:100,mood:80,boredom:0};
assert.equal(s.thought(w),null);
w.hunger=70;assert.equal(s.thought(w),'hungry');assert.equal(Status.info('hungry').art,'burger');
w.thirst=85;assert.equal(s.thought(w),'thirsty');w.thirst=20;w.hunger=20;
w.stamina=20;assert.equal(s.thought(w),'tired');w.stamina=100;
w.boredom=66;assert.equal(s.thought(w),'bored');w.boredom=0;
w.job={provider:{id:'security-response'},phase:'approach'};
s.event(w,'security-response','assigned');assert.equal(s.thought(w),'securityRadio');
now=3001;assert.equal(s.thought(w),'securityTravel');
w.job.phase='work';assert.equal(s.thought(w),'securityWork');
s.event(w,'security-response','cancelled');w.job=null;assert.equal(s.thought(w),null);
s.event(w,'security-response','completed');assert.equal(s.thought(w),'securityDone');
s.event(w,'unrelated','assigned');assert.equal(s.thought(w),null);
s.event(w,'security-response','completed');now=6002;assert.equal(s.thought(w),null);
w.hunger=80;w.payrollPaused=true;assert.equal(s.thought(w),null);w.payrollPaused=false;s.clear();assert.equal(s.thought(w),'hungry');
let created=0,rects=0,projectors=0;const attached=new Set();
const surface=B.createSurface({document:{createElement(){created++;return {dataset:{},style:{},remove(){attached.delete(this)}}}},host:{append:n=>attached.add(n)},canvas:{getBoundingClientRect(){rects++;return {left:0,right:500,top:0,bottom:500}}},projector(){projectors++;return ()=>({x:100,y:100,span:10})}});
const visitors=surface.create(),staff=surface.create({thoughtId:s.thought,personVisible:g=>!g.hidden,headHeight:()=>2.55,priority:true,className:'staff-status-bubble'});
const people=[{id:'staff:1',scale:1,hunger:90},{id:'staff:2',scale:1,job:{provider:{id:'security-response'},phase:'work'}}],guests=[{id:1,scale:1,thought:'hungry'}];
const args={now:7000,display:'always',max:1,thoughtInfo:Status.info};
let projection=surface.frame();visitors.paint({...args,guests,projection});staff.paint({...args,guests:people,projection});
assert.equal(rects,1);assert.equal(projectors,1);assert.equal(attached.size,2);
assert([...attached].some(n=>n.dataset.thought==='securityWork'));
staff.clear();assert.equal(attached.size,1);visitors.clear();assert.equal(attached.size,0);
staff.paint({...args,guests:people,projection:surface.frame()});assert.equal(created,2);
people[1].hidden=true;staff.paint({...args,now:7200,guests:people,projection:surface.frame()});assert([...attached].some(n=>n.dataset.thought==='hungry'));
staff.paint({...args,now:7400,guests:[],projection:surface.frame()});assert.equal(attached.size,0);
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
assert(!app.slice(0,app.indexOf('function showPark')).includes('onJobPresentation:staffStatus.event'),'bootstrap must not read uninitialized status');
assert(app.slice(app.indexOf('function showPark'),app.indexOf('function showTitle')).includes('onJobPresentation:staffStatus.event'),'live crew must receive hook');
console.log('Shared staff icon policy, priority, shared surface, pooling, lifecycle and app wiring passed');

const m={hunger:10,thirst:10,stamina:100,mood:80,boredom:0,job:{provider:{id:'medical-response'},phase:'approach',target:{}}};
now=8000;s.event(m,'medical-response','assigned');assert.equal(s.thought(m),'medicalCall');
now=11001;assert.equal(s.thought(m),'medicalTravel');
m.job.phase='work';assert.equal(s.thought(m),'medicalTreatment');
m.job.target.status=()=> 'Waiting for transport';assert.equal(s.thought(m),'medicalWaiting');
m.job.target.controlled=()=> 'moving';assert.equal(s.thought(m),'medicalTransport');
m.hunger=100;assert.equal(s.thought(m),'medicalTransport');
s.event(m,'medical-response','cancelled');m.job=null;assert.equal(s.thought(m),'hungry');
m.hunger=0;s.event(m,'medical-response','completed');assert.equal(s.thought(m),'medicalDone');
m.job={provider:{id:'medical-centre'},phase:'work',target:{standby:true}};assert.equal(s.thought(m),'medicalStandby');
m.job.target.standby=false;assert.equal(s.thought(m),'medicalDuty');
const j={hunger:10,thirst:10,stamina:100,mood:80,boredom:0};
for(const [provider,travel,work] of [
 ['ground-cleaning','cleaningTravel','cleaningWork'],['requested-toilet','toiletTravel','toiletWork'],
 ['bin-emptying','binTravel','binWork'],['waste-delivery','wasteDelivery','wasteDelivery'],
 ['waste-recovery','wasteRecovery','wasteRecovery']]){
 j.job={provider:{id:provider},phase:'approach'};s.event(j,provider,'assigned');assert.equal(s.thought(j),travel);
 j.job.phase='work';assert.equal(s.thought(j),work);
 j.hunger=90;assert.equal(s.thought(j),'hungry');j.hunger=10;
}
j.job=null;s.event(j,'ground-cleaning','completed');assert.equal(s.thought(j),'cleaningDone');
now+=3001;assert.equal(s.thought(j),null);
const Icons=require('../games/gpt-theme-park/ui/visitors/visitor-icons.js');
for(const id of ['medicalCall','medicalTravel','medicalTreatment','medicalWaiting','medicalTransport','medicalDone','medicalDuty','medicalStandby','cleaningTravel','cleaningWork','toiletTravel','toiletWork','binTravel','binWork','wasteDelivery','wasteRecovery','cleaningDone'])assert(Object.hasOwn(Icons.art,Status.info(id).art),id);
console.log('Medic and cleaner provider status, emergency precedence, welfare, cancellation, expiry and shared artwork passed');
