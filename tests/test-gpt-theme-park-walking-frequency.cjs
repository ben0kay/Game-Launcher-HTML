'use strict';
const assert=require('node:assert/strict');
const base='../games/gpt-theme-park/';
const Frequency=require(base+'simulation/visitors/walking-frequency.js');
const Movement=require(base+'simulation/movement.js');
const Needs=require(base+'simulation/visitors/needs.js');
const Visitors=require(base+'simulation/visitors/visitors.js');
const M=require(base+'model.js');
const Gate=require(base+'simulation/transport/gate.js');
const P=require(base+'debug/performance.js');
const close=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} differs from ${b}`);
const points=[{x:2,z:0},{x:2,z:2},{x:0,z:2},{x:0,z:0}];
const keys=new Set([0,1,2,3]);

for(const hz of Frequency.options)for(const interpolate of [false,true]){
 const cadence=Frequency.create({advance:Movement.walkDistance,pace:Needs.walkingPace});
 cadence.configure(interpolate);
 const original={id:7,stage:'wandering',x:0,z:0,heading:0,walk:0,pace:2,stamina:100,node:3,target:0};
 const guest={...original};
 let deferred=0,rendered=0;
 for(let i=0;i<440;i++){
  const dt=i%17===0?.078:1/120,mode=i===439?0:hz;
  original.stamina=guest.stamina=(130-i%125)%100;
  const target=points[guest.target];
  cadence.begin(dt,mode,true);
  const reference=Movement.walk(original,points[original.target],dt);
  const result=cadence.walk(guest,target,dt,true,keys);
  assert.equal(result===Frequency.arrived,reference,'waypoints remain immediate');
  if(reference)for(const person of [original,guest]){person.node=person.target;person.target=(person.target+1)%points.length;}
  if(result===Frequency.skipped)deferred++;else{
   close(guest.x,original.x);close(guest.z,original.z);close(guest.walk,original.walk);
  }
  if(interpolate&&mode){
   const visual=cadence.pose(guest);
   if(visual!==guest){
    rendered++;
    assert.equal(cadence.pose(guest),visual,'all render consumers share a pose');
    assert(visual.x===guest.x||visual.z===guest.z,'never cut across the corner');
    assert(Number.isFinite(visual.heading));
    const x=visual.x;assert.equal(cadence.pose(guest).x,x,'no render-time advance while paused');
   }
  }
 }
 assert.equal(deferred>0,hz>0);
 assert.equal(rendered>0,interpolate&&hz>0);
 cadence.resetPresentation();assert.equal(cadence.pose(guest),guest);
}
const p=(x,z)=>({x,z});
for(const hz of Frequency.options){
 const park=M.defaults();
 assert(M.placePaths(park,'plaza',p(18,28),p(21,39)).ok);
 Gate.create(park).setPrice(3);
 let paid=0;
 const gate=Gate.create(park,{map:M.MAP,onPayment:n=>paid+=n});
 const sim=Visitors.create({random:()=>.43,cap:24,park,gateAdmission:gate});
 sim.updateNetwork(park.builds);
 assert.equal(sim.spawnGuests(24),24);
 const tick=(dt=.016,mode=hz)=>sim.tick(dt,null,false,false,20,mode);
 for(let i=0;i<700;i++)tick(i%23===0?.06:.016,i%131===0?0:hz);
 assert.equal(sim.stats().inside,24);
 assert.equal(paid,72);
 const corner=park.builds.find(b=>b.x===18&&b.z===28);
 const remaining=park.builds.filter(b=>b!==corner);
 if(sim.canRemoveBatch(park.builds,[corner]))sim.updateNetwork(remaining);
 for(let i=0;i<90;i++)tick();
 gate.setOpen(false);
 for(let i=0;i<1100&&gate.state!=='closed';i++)tick(.05);
 assert.equal(gate.state,'closed');
 assert.equal(sim.stats().departures,24);
 assert.equal(M.normalize(structuredClone(park)).entrancePrice,3);
}

if(process.argv.includes('--scale')){
 for(const count of [1000,2000,5000]){
  const values=[];
  for(const hz of Frequency.options)for(const interpolation of hz?[false,true]:[false]){
   const park=M.defaults();
   M.placePaths(park,'plaza',p(10,15),p(22,39));
   const sim=Visitors.create({random:()=>.43,cap:count,park});
   sim.updateNetwork(park.builds);sim.spawnGuests(count,count);
   sim.configureMovementPresentation(interpolation);
   for(let i=0;i<260;i++)sim.tick(1/60,null,false,false,0,hz);
   let updates=0,deferred=0;
   const prof={mark:()=>0,end(){},count(key,n){if(key==='movementUpdates')updates+=n;if(key==='movementDeferred')deferred+=n;}};
   const start=performance.now();
   for(let i=0;i<120;i++){
    sim.tick(1/60,prof,false,false,0,hz);
    if(interpolation)for(const g of sim.guests)sim.movementPose(g);
   }
   values.push({hz,interpolation,updates,deferred,meanMs:+((performance.now()-start)/120).toFixed(2)});
  }
  console.log('Matched headless visitor workload',count,JSON.stringify(values));
 }
}
const report=P.summarize([{now:0,times:{walkingSample:.4,interpolationSample:.1},cpu:1,movementSelectedHz:30,
 movementInterpolation:1,movementEligibleTime:2,movementEffectiveUpdates:60,movementUpdates:65,movementDeferred:60,
 movementFlushes:5,walkingTimingSamples:3,interpolationTimingSamples:2}],1000);
assert.equal(report.visitorMovement.effectiveHz,30);
assert.equal(report.visitorMovement.transitionFlushes,5);
assert.equal(report.visitorMovement.interpolationCpuSampleMs,.1);
console.log('FOUND-04F movement parity, modes, corners, switching, admission, departures, saves and profiler metrics passed.');
