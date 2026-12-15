'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const Model=require(root+'model.js');
const Dynamic=require(root+'simulation/influence/dynamic.js');
const Coverage=require(root+'simulation/security/coverage.js');
const {policy}=require(root+'simulation/security/definitions.js');
const Security=require(root+'simulation/security/incidents.js');
const Staff=require(root+'simulation/staff/staff.js');
const Visitors=require(root+'simulation/visitors/visitors.js');

const tile=(x,z)=>Model.tileKey({x,z});
const guard=(id,x,z)=>({id,roleId:'security',node:tile(x,z)});
const coverage=Coverage.create(Model,policy);
const first=guard('staff:a',15,15);
const second=guard('staff:b',13,15);
coverage.updateGuard(first);
coverage.updateGuard(second);
assert.deepEqual(coverage.visualBands,[{radius:5,strength:.8},{radius:10,strength:.5},{radius:15,strength:.2}]);
const guardView={};
assert(coverage.guardView(first,guardView).active);
assert.deepEqual([guardView.x,guardView.z,guardView.radius],[15,15,15]);
first.rest={};assert(!coverage.guardView(first,guardView).active);delete first.rest;
for(const [x,z,detected,strength] of [
 [18,19,true,.8],[19,19,false,.5],[21,23,false,.5],[22,23,false,.2],
 [24,27,false,.2],[25,27,false,0]
]){
 const result=coverage.query(tile(x,z));
 assert.deepEqual(result.channels.guards,{detection:detected,deterrence:strength});
 assert.equal(coverage.multiplier(tile(x,z)),1-strength);
}
first.node=tile(34,15);
coverage.updateGuard(first);
assert.equal(coverage.query(tile(15,15)).channels.guards.deterrence,.8);
coverage.removeGuard(second);
assert.equal(coverage.query(tile(15,15)).detected,false);
assert.equal(coverage.query(tile(34,15)).detected,true);
for(const [field,value] of [['hidden',true],['payrollPaused',true],['rest',{}],['pendingDismissal','dismissed']]){
 first[field]=value;
 assert.equal(coverage.query(first.node).detected,false);
 coverage.updateGuard(first);
 delete first[field];
 coverage.updateGuard(first);
 assert.equal(coverage.query(first.node).detected,true);
}
first.node=null;
coverage.updateGuard(first);
assert.equal(coverage.query(tile(34,15)).detected,false);

let open=true;
const index=Dynamic.create(Model,{isOpen:()=>open});
const linear={radius:8,strength:8,falloff:(distance,radius)=>1-distance/radius};
index.registerStaffRole('fixture',{
 eligible:employee=>!employee.hidden&&!employee.rest&&employee.node!==null,
 channels:{happiness:linear,boredom:{radius:2,strength:5}}
});
const a={id:'staff:a',roleId:'fixture',node:tile(17,16)};
const b={id:'staff:b',roleId:'fixture',node:tile(15,16)};
index.updateStaff(b);
index.updateStaff(a);
const out={};
assert.equal(index.strongest('happiness',16,16,out),7);
assert.equal(out.sourceId,a.id);
assert.equal(out.candidates,2);
assert.equal(index.strongest('boredom',19,16,out),5);
assert.equal(out.sourceId,a.id);
assert.equal(index.strongest('boredom',20,16,out),0);
assert.equal(out.sourceId,null);
assert.equal(index.strongest('happiness',20,16),5);
index.registerSource('fixed',{channels:{happiness:{radius:1,strength:9}}},tile(16,16));
assert.equal(index.strongest('happiness',16,16,out),9);
assert.equal(out.sourceId,'fixed');
assert(index.updateSource('fixed',tile(30,30)));
assert.equal(index.strongest('happiness',16,16,out),7);
assert(index.removeSource('fixed'));
assert.equal(index.strongest('happiness',30,30),0);
open=false;
assert.equal(index.strongest('happiness',16,16),0);
open=true;
index.removeStaff(a);
assert.equal(index.strongest('happiness',16,16,out),7);
assert.equal(out.sourceId,b.id);

for(let i=0;i<120;i++){
 index.updateStaff({id:'far:'+i,roleId:'fixture',node:tile(32+i%8,32+Math.floor(i/8)%8)});
}
assert.equal(index.strongest('happiness',16,16,out),7);
assert.equal(out.candidates,1,'distant staff must not be inspected');
assert.equal(Dynamic.create(Model).strongest('happiness',16,16),0);
index.dispose();
assert.equal(index.strongest('happiness',16,16,out),0);
assert.equal(out.candidates,0);

const park=Model.defaults();
park.staff=[{id:'security_mei'}];
assert(Model.placePaths(park,'plaza',{x:19,z:30},{x:19,z:39}).ok);
const restored=Model.normalize(structuredClone(park));
const restoredSecurity=Security.create(Model);
const crew=Staff.create(restored,()=>.5,{influence:restoredSecurity.coverage.influence});
crew.sync(restored.builds,Visitors.graph(restored.builds));
const employee=crew.workers[0];
assert(Model.MAP.validKey(employee.node));
assert.equal(restoredSecurity.coverage.query(employee.node).detected,true);
assert.equal(Security.create(Model).coverage.query(employee.node).detected,false);
restoredSecurity.advance(0,false);
assert.equal(restoredSecurity.coverage.query(employee.node).detected,false);
restoredSecurity.advance(0,true);
assert.equal(restoredSecurity.coverage.query(employee.node).detected,true);
const previous=employee.node;
assert(crew.dismiss(employee));
assert.equal(restoredSecurity.coverage.query(previous).detected,false);
assert.equal(restored.influence,undefined);
console.log('OPS-10B: guard parity and lifecycle, restored crew, independent parks, source attribution, configurable channels and bounded query work passed.');
