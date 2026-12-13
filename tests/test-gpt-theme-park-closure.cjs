'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');

const p=(x,z)=>({x,z});
const park=M.defaults();
const b=M.place(park,'carousel',14,24).build;
assert(M.placeQueue(park,p(14,28),p(14,32)).ok);
assert(M.placeQueue(park,p(14,32),p(18,32)).ok);
assert(M.placePaths(park,'plaza',p(19,32),p(19,39)).ok);
assert(M.placePaths(park,'plaza',p(17,28),p(19,28)).ok);
assert(M.placePaths(park,'plaza',p(19,29),p(19,31)).ok);
park.minutes=b.completesAt;M.finishConstruction(park.builds,park.minutes);
const visitors=V.create({random:()=>.4,cap:1});
visitors.updateNetwork(park.builds);
for(let i=0;i<180;i++)visitors.tick(.1);
const heading=visitors.guests.find(g=>g.inside);
assert(heading);
const rides=visitors.rides,r=rides.rides.get(M.ownerKey(b));
assert(r.ready);
r.queue=r.queue.filter(g=>g!==heading);r.riders=r.riders.filter(g=>g!==heading);
Object.assign(heading,{stage:'headingRide',rideId:r.id,target:M.tileKey(p(19,38))});
const guest=()=>({pace:2,walk:0,money:50,mood:70,elapsed:0});
const waiter=guest();
assert(rides.join(waiter,r));
const seated={...guest(),seat:0,stage:'riding',rideFare:5};
r.riders.push(seated);r.phase='running';r.time=0;
rides.tick(.3,()=>{});
const previousS=waiter.queueS;
visitors.setRideOpen(r,false);
assert.equal(heading.stage,'wandering');
assert.equal(heading.rideId,null);
assert.equal(heading.target,M.tileKey(p(19,38)),'finish the path segment safely');
assert.equal(M.buildingState(b,r),'closing');
assert(!rides.join(guest(),r));
assert.equal(rides.destination(guest(),()=>0),null);
assert.equal(waiter.stage,'queueExit');
rides.tick(.1,()=>assert.fail('No boarding charges during closure'));
assert(waiter.queueS<previousS);
for(let i=0;i<80;i++)rides.tick(.1,()=>assert.fail('No boarding charges during closure'));
assert.equal(waiter.node,r.entryKey,'queue guests return to the public queue approach');
assert.equal(waiter.ridesTaken,undefined);
assert.equal(waiter.money,50);
assert.equal(r.phase,'running','an in-progress ride finishes normally');
assert.equal(M.buildingState(b,r),'closing','barriers wait for the running ride');
assert(!visitors.canRemove(park.builds,b));
for(let i=0;i<140;i++)rides.tick(.1,()=>{});
assert.equal(seated.node,r.exitKey);
assert.equal(seated.ridesTaken,1);
assert.equal(M.buildingState(b,r),'closed');
assert(visitors.canRemove(park.builds,b));
assert.equal(M.normalize(structuredClone(park)).builds.find(o=>o.id==='carousel').open,false);

visitors.setRideOpen(r,true);
assert.equal(M.buildingState(b,r),'active');
const unfinished={...guest(),money:45,seat:0,stage:'riding',rideFare:5};
r.riders.push(unfinished);r.revenue=5;
visitors.setRideOpen(r,false);
let refund=0;
rides.tick(.1,amount=>refund+=amount);
assert.equal(refund,-5);
assert.equal(unfinished.money,50);
assert.equal(unfinished.ridesTaken,undefined);
assert.equal(unfinished.node,r.exitKey);
assert.equal(M.buildingState(b,r),'closed');
assert.equal(M.buildingState(b,{broken:true}),'broken');

visitors.setRideOpen(r,true);
assert(rides.join(guest(),r));
visitors.setRideOpen(r,false);
visitors.setRideOpen(r,true);
assert(!rides.open(r),'reopening does not admit guests during evacuation');
rides.tick(1,()=>{});
assert(rides.open(r));
console.log('Ride closure: cancel inbound trips, walk the queue backward, finish live cycles, refund unstarted rides and reopen safely.');

const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const C=require('../games/gpt-theme-park/assets/tracks/coaster.js');
const gl=new Proxy({
 getShaderParameter:()=>true,getProgramParameter:()=>true,isContextLost:()=>false,
 createBuffer:()=>({}),bufferData:(_target,data)=>assert(data.every(Number.isFinite))
},{get:(target,key)=>target[key]??(()=>{})});
const canvas={getContext:()=>gl,clientWidth:1000,clientHeight:700,addEventListener(){}};
const source=require('./helpers/gpt-theme-park-scene.cjs')();
const scene=vm.runInNewContext(source+'\nParkScene;',{
 document:{getElementById:id=>id==='world'?canvas:{hidden:true}},
 window:{devicePixelRatio:1},...require('./helpers/gpt-theme-park-scene.cjs').globals,ParkModel:M,ParkCoaster:C,console
});
assert(scene.available);
let renderMinutes=720;
const rendered=()=>scene.draw(false,0,1,park.builds,null,false,1,null,[],true,rides.rides,null,renderMinutes);
const activeTriangles=rendered();
r.riders.push({...guest(),seat:0,stage:'riding'});
r.phase='running';r.time=0;
visitors.setRideOpen(r,false);
assert.equal(rendered(),activeTriangles,'barriers stay out while guests are riding');
rides.tick(r.duration,()=>{});
assert(rendered()>activeTriangles,'barrier geometry begins rising after the last rider clears');
assert(scene.hoardingAnimating());renderMinutes+=M.HOARD_RISE+.01;rendered();assert(!scene.hoardingAnimating());
visitors.setRideOpen(r,true);
rendered();assert(scene.hoardingAnimating(),'reopening lowers the walls');
renderMinutes+=1;rendered();assert(scene.hoardingAnimating());
visitors.setRideOpen(r,false);rendered();assert(scene.hoardingAnimating(),'mid-animation closure reverses');
renderMinutes+=M.HOARD_RISE+.01;rendered();assert(!scene.hoardingAnimating());
visitors.setRideOpen(r,true);rendered();renderMinutes+=4;
assert.equal(rendered(),activeTriangles,'reopening finishes clearing barriers');assert(!scene.hoardingAnimating());
