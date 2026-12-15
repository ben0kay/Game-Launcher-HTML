'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const S=require(root+'simulation/visitors/sickness.js'),G=require(root+'simulation/waste/ground-mess.js'),Traits=require(root+'simulation/visitors/spawn-traits.js'),C=require(root+'simulation/staff/ground-cleaning.js');
const model={TILE:2,inside:(x,z)=>x>=0&&z>=0&&x<3&&z<3,tileKey:({x,z})=>z*3+x,tilePosition:k=>({x:k%3,z:Math.floor(k/3)}),validKey:k=>k>=0&&k<9};
const net={paths:new Set([0,1,2,3,4,5,6,7,8]),distance:new Int8Array(9)};
const park={},mess=G.create(model,park);mess.sync(net);
const values=[.5,.2,.1,.9,.1,.1,.5,.1];let calls=0;
const sim=S.create({model,mess,network:()=>net,applyMood:(g,v)=>g.mood+=v,random:()=>values[calls++]});
const guest=(id,trait=true)=>({id,inside:true,stage:'wandering',x:3,z:3,node:3,target:4,mood:80,spawnTraits:trait?{[S.trait]:true}:{}});
const thrill={catalogueGroup:'thrill'},gentle={catalogueGroup:'gentle',ride:{appeal:['thrill']}};
assert.equal(Traits.defaults.find(t=>t.id===S.trait).chance,.05);
assert.equal(sim.rideCompleted(guest(1,false),thrill),false);
assert.equal(sim.rideCompleted(guest(2),{catalogueGroup:'carnival'}),false);
assert.equal(calls,0);
const a=guest(3);assert.equal(sim.rideCompleted(a,thrill),true);assert.equal(sim.rideCompleted(a,thrill),false);
sim.advance(4.99);assert.equal(calls,1);assert.equal(mess.count(),0);assert.equal(a.stage,'wandering');
sim.advance(.01);assert.equal(calls,2);assert.equal(a.stage,S.stage);assert.equal(a.mood,75);
assert.equal(mess.at(4).type,'vomit');assert.equal(a.target,4);
sim.advance(1.99);assert.equal(a.stage,S.stage);
sim.advance(.01);assert.equal(a.stage,'wandering');assert.equal(a.target,4);assert.equal(sim.pendingCount,0);
const fine=guest(4);sim.rideCompleted(fine,thrill);sim.advance(1);assert.equal(fine.mood,80);assert.equal(mess.count(),1);
const leaving=guest(5);sim.rideCompleted(leaving,thrill);leaving.departureReason='parkClosed';sim.advance(1);assert.equal(sim.pendingCount,0);assert.equal(calls,5);
const patient=guest(6);sim.rideCompleted(patient,thrill);patient.stage='medicalPatient';sim.advance(1);assert.equal(patient.stage,'medicalPatient');assert.equal(calls,6);
const crowded=guest(7);for(let k=0;k<9;k++)if(!mess.at(k))mess.place('litter',k);
sim.rideCompleted(crowded,thrill);sim.advance(5);assert.equal(crowded.stage,S.stage);assert.equal(mess.count(),9);assert.equal(mess.count('vomit'),1);
const job=C.create(()=>mess).target(mess.at(4));assert.equal(job.label,'Vomit');assert.equal(job.presentation,'mop');job.complete();assert.equal(mess.count('vomit'),0);
const saved={builds:[{x:1,z:1}]};G.restore(saved,{groundMess:[{id:1,tile:4,type:'vomit'}]},{...model,publicPath:()=>true});
assert.equal(saved.groundMess[0].type,'vomit');assert.equal(G.type('vomit').cleaningMinutes,10);
console.log('SICK-01 trait gate, delay, roll, movement interruption, physical tile, cancellation, capacity and generic cleaner passed.');

 // Category-specific conditional probabilities, including legacy ride appeal.
 for(const group of ['thrill','gentle','scenic','children']){
  const chance=group==='thrill'?.5:.05;
  assert.equal(S.risk({catalogueGroup:group}),chance);
  assert.equal(S.risk({ride:{appeal:[group]}}),chance);
  for(const [value,expected] of [[chance-.0001,true],[chance,false],[chance+.0001,false]]){
   const samples=[.5,value];let index=0;
   const actor=guest(99),drops=[];
   const run=S.create({model,network:()=>net,mess:{place:(...args)=>drops.push(args)},applyMood:(g,v)=>g.mood+=v,random:()=>samples[index++]});
   assert.equal(run.rideCompleted(actor,{catalogueGroup:group}),true);
   run.advance(4.99);assert.equal(index,1);assert.equal(drops.length,0);
   run.advance(.01);assert.equal(index,2);assert.equal(actor.stage===S.stage,expected);assert.equal(drops.length,expected?1:0);
  }
 }
 assert.equal(S.risk(gentle),.05); // Explicit catalogue group wins over appeal.
 assert.equal(S.risk({catalogueGroup:'carnival',ride:{appeal:['thrill']}}),0);
 assert.equal(S.risk({}),0);
 console.log('Sickness category-specific risk thresholds and delayed rolls passed.');
