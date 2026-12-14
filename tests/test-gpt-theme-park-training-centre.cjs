'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const Staff=require('../games/gpt-theme-park/simulation/staff/staff.js');
const Life=require('../games/gpt-theme-park/simulation/staff/life.js');
const Inspector=require('../games/gpt-theme-park/ui/inspectors/staff-section.js');
const {createMeshProbe}=require('../games/gpt-theme-park/tools/audit-asset-heights.cjs');
const id='staff_training_centre',item=M.items[id],p=(x,z)=>({x,z});
assert(item&&item.w===5&&item.h===4&&item.staffWelfare.capacity===6);
assert.deepEqual(item.staffWelfare.courses,Life.builtinCourses.map(c=>c.id));
assert(Object.values(M.catalogue).some(c=>c.ids?.includes(id)));
const park=M.defaults(),centre=M.place(park,id,14,32).build,canteen=M.place(park,'staff_canteen',21,33).build;
assert(centre&&canteen);
assert(M.placePaths(park,'plaza',p(14,36),p(26,36)).ok);
assert(M.placePaths(park,'plaza',p(19,37),p(19,39)).ok);
park.minutes+=30;M.finishConstruction(park.builds,park.minutes);
park.staff=[{id:'sam',home:''}];
function setup(state){
 const crew=Staff.create(state,()=>.5),worker=crew.workers[0],entry=M.tileKey(p(19,36));
 crew.sync(state.builds,V.graph(state.builds));
 Object.assign(worker,V.center(entry),{node:entry,target:null,hidden:false,hunger:0,thirst:0,toilet:0,stamina:100,boredom:0,mood:80});
 const until=fn=>{for(let i=0;i<4000&&!fn();i++)crew.tick(.1);assert(fn(),'expected training transition');};
 return {crew,worker,until};
}
const {crew,worker,until}=setup(park);
const course=[...crew.trainingCourses()].find(c=>c.roles.includes(worker.roleId)),stars=worker.stars;
assert(course&&stars<5);
assert(crew.trainingIssue(worker,'scientist_training'));
assert.equal(crew.trainingIssue(worker,course.id),'');
const cash=park.cash;
assert(crew.enrolTraining(worker,course.id));
assert.equal(park.cash,cash-course.cost);
assert(!crew.enrolTraining(worker,course.id));
assert.equal(park.cash,cash-course.cost);
until(()=>worker.record.training?.minutes>10);
assert.equal(worker.rest.build,centre);
assert.equal(crew.trainingInfo(worker).status,'In training');
assert.equal(crew.welfareInfo(centre).capacity,6);
worker.hunger=97;
until(()=>worker.rest?.build===canteen);
const saved=M.normalize(structuredClone(park));assert(saved);
const resumed=setup(saved);
assert.equal(resumed.crew.trainingInfo(resumed.worker).minutes,worker.record.training.minutes);
assert(!resumed.crew.enrolTraining(resumed.worker,course.id));
resumed.until(()=>resumed.worker.stars===stars+1);
assert.equal(resumed.worker.record.training,undefined);
assert.equal(resumed.crew.payrollInfo().daily,M.staffDailyWage('sam',stars+1));
assert.equal(park.cash-saved.cash,saved.payroll.paid-park.payroll.paid,'reload charges wages only');
resumed.until(()=>!resumed.worker.rest);
if(resumed.worker.stars<5){
 const before=saved.cash;assert(resumed.crew.enrolTraining(resumed.worker,course.id));
 assert(resumed.crew.cancelTraining(resumed.worker));
 assert.equal(saved.cash,before-course.cost);assert.equal(resumed.crew.trainingInfo(resumed.worker),null);
}
resumed.worker.stars=5;assert(!resumed.crew.enrolTraining(resumed.worker,course.id));
// Exercise the actual registered section with native-select-like test doubles.
const fields=new Map(),$=id=>{if(!fields.has(id))fields.set(id,{value:'',textContent:'',hidden:false,disabled:false,replaceChildren(...children){this.children=children;this.value=children[0]?.value??'';this.replacements=(this.replacements??0)+1;}});return fields.get(id);};
const section=Inspector.create({$,text:(id,value)=>{$(id).textContent=String(value)},M,doc:{createElement:()=>({value:'',textContent:''})},paint(){},actions:{},registerContext(){}}).find(s=>s.id==='staff-training');
const mockWorker={id:'staff:sam',name:'Sam',role:'Mechanic',roleId:worker.roleId,stars,record:{id:'sam'}};
let progress=null;
const ctx={b:centre,i:item,welfare:{occupants:[],capacity:6,reserved:0,connected:true,available:true},construction:null,crew:{workers:[mockWorker],trainingCourses:()=>Life.builtinCourses.values(),trainingIssue:()=>'',trainingInfo:()=>progress}};
assert(section.matches(ctx));section.paint(ctx);
assert.equal($('training-enrol').disabled,false);
assert($('training-enrol').textContent.includes(String(course.cost)));
const replacements=$('training-employee').replacements;section.paint(ctx);assert.equal($('training-employee').replacements,replacements);
progress={id:course.id,name:course.name,percent:25,remaining:90,status:'In training'};mockWorker.record.training={id:course.id,minutes:30};section.paint(ctx);
assert.equal($('training-progress').value,25);assert.equal($('training-cancel').hidden,false);assert.equal($('training-enrol').disabled,true);
const probe=createMeshProbe(M);
for(const level of [0,1,2])for(const smooth of [false,true])for(const rot of [0,1,2,3]){
 const b={id,x:3,z:5,rot},f=M.footprint(id,b.x,b.z,rot),verts=probe({b,level,smooth});
 assert(verts.length>0&&verts.length%30===0&&verts.length/30<2500&&verts.every(Number.isFinite));
 for(let i=0;i<verts.length;i+=10){assert(verts[i]>=f.x*2-1e-6&&verts[i]<=(f.x+f.w)*2+1e-6);assert(verts[i+2]>=f.z*2-1e-6&&verts[i+2]<=(f.z+f.h)*2+1e-6);assert(verts[i+1]>=0&&verts[i+1]<=item.height+1e-6);}
}
console.log('Training centre: registered courses, paid progress, welfare, reload, qualification, shared UI and mesh rotations passed.');
