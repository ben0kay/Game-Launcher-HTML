'use strict';
const assert=require('node:assert/strict');
const base='../games/gpt-theme-park/';
const M=require(base+'model.js'),V=require(base+'simulation/visitors/visitors.js'),R=require(base+'simulation/rides/rides.js');
const Q=require(base+'simulation/visitors/queue-patience.js'),P=require(base+'debug/performance.js');
assert.equal(P.freshFlags().astraOptimization,true);
function fixture(winding,enabled){
 const park=M.defaults(),p=(x,z)=>({x,z});
 const placed=M.place(park,'carousel',14,24);assert(placed.ok);
 assert(M.placeQueue(park,p(14,28),p(14,32)).ok);
 if(winding)assert(M.placeQueue(park,p(14,32),p(18,32)).ok);
 else assert(M.placePaths(park,'plaza',p(15,32),p(19,32)).ok);
 assert(M.placePaths(park,'plaza',p(19,28),p(19,39)).ok);
 assert(M.placePaths(park,'plaza',p(17,28),p(19,28)).ok);
 park.minutes+=10;M.finishConstruction(park.builds,park.minutes);
 let seed=817,draws=0,paid=0,counts={};
 const random=()=>{draws++;return ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)};
 const rides=R.create({random,getMechanics:()=>({count(id,n=1){counts[id]=(counts[id]??0)+n}})});
 rides.setAstraOptimization(enabled);rides.sync(park.builds,V.graph(park.builds));
 const r=rides.rides.get(M.ownerKey(placed.build));assert(r.ready);
 r.phase='running';r.duration=10000;
 const guests=Array.from({length:r.queueCapacity},(_,i)=>{
  const queueS=Math.max(0,r.lane.length-i*.775);
  const g={id:i+1,pace:2,walk:0,money:100,mood:70,stamina:100,patience:90,personality:{gentle:1,family:1},age:35,mobility:'walking',inside:true,stage:'queue',rideId:r.id,node:null,target:null,queueS,quotedPrice:M.guestPrice(r.build),y:0,...R.sample(r.lane,queueS)};
  Q.enter(g,r.def);r.queue.push(g);return g;
 });
 return {r,guests,rides,counts,tick(dt=.1,open=true){rides.tick(dt,n=>paid+=n,open)},snapshot:()=>({seed,draws,paid,guests,queue:r.queue.map(g=>g.id),exiting:r.exiting?.map(g=>g.id),riders:r.riders.map(g=>g.id),phase:r.phase,time:r.time,cycles:r.cycles,revenue:r.revenue,evacuating:r.evacuating})};
}
const actual='visitor.stationary-queue-samples',avoided='visitor.stationary-queue-skipped';
for(const winding of [false,true]){
 const a=fixture(winding,false),b=fixture(winding,true);
 const both=fn=>{fn(a);fn(b);assert.deepEqual(a.snapshot(),b.snapshot());};
 const n=(x,k)=>x.counts[k]??0;
 both(x=>x.tick());both(x=>x.tick());
 for(let i=0;i<60;i++)both(x=>x.tick());
 assert(n(b,avoided)>0,'stationary samples avoided');assert.equal(n(a,avoided),0);
 assert.equal(n(a,actual),n(b,actual)+n(b,avoided),'opportunities preserved');
 const before=n(b,actual);both(x=>{x.r.queue[0].x+=.125;x.tick()});assert(n(b,actual)>before,'external pose write resampled');
 const laneBefore=n(b,actual);
 both(x=>{x.r.lane={length:x.r.lane.length,pts:x.r.lane.pts.map(pt=>({...pt,x:pt.x+.125}))};x.tick()});
 assert(n(b,actual)>laneBefore,'replaced lane resampled');
 const off=n(b,avoided);b.rides.setAstraOptimization(false);for(let i=0;i<5;i++)both(x=>x.tick());assert.equal(n(b,avoided),off,'off restores baseline');
 b.rides.setAstraOptimization(true);for(let i=0;i<5;i++)both(x=>x.tick());assert(n(b,avoided)>off,'on resumes reuse');
 both(x=>{x.r.queue[0].departureReason='securityExpulsion';x.tick()});
 for(let i=0;i<10;i++)both(x=>x.tick());
 both(x=>{x.r.phase='loading';x.r.time=0;x.tick()});
 for(let i=0;i<30;i++)both(x=>x.tick());
 for(let i=0;i<120;i++)both(x=>x.tick(.1,false));
 console.log('ASTRA-PERF-02B '+(winding?'winding':'straight')+' queue: baseline '+n(a,actual)+' stationary samples; optimized '+n(b,actual)+' performed, '+n(b,avoided)+' avoided; identical per-step state, payments and RNG.');
}
