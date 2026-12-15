'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../games/gpt-theme-park');
const src=f=>fs.readFileSync(path.join(root,f),'utf8');
const fleet=Function(src('simulation/rides/fleet.js')+'\nreturn ParkRideFleet;')();
const Posts=Function('ParkRouteChoice','ParkMovement',src('simulation/staff/ride-attendant-posts.js')+'\nreturn ParkRideAttendantPosts;')({},{});
const M={coaster:{},tileKey:p=>p.x,tilePosition:x=>({x,z:0}),operationalAvailable:b=>!b.down,isDown:b=>!!b.down,setDownReason:(b,k,v)=>b.down=v,roundGuestMoney:x=>x,rideHappinessMultiplier:()=>1,assetTier:()=>({happinessMultiplier:1}),items:{test:{name:'Test ride'}},upgradeEffects:{factor:()=>1,hasCapability:()=>false}};
const Needs={events:{rideEnjoyed:{moodBonus:28,resetVisit:true}},applyEvent:(g,e)=>{g.mood+=e.moodBonus},priceFeedback:()=>{},walkingPace:()=>1};
const R=Function('ParkVisitorBalance','ParkRecreationPolicy','ParkQueuePatience','ParkNeeds','ParkRouteChoice','ParkModel','ParkTrack','ParkRideFleet','ParkRideMotion','ParkMovement',src('simulation/rides/rides.js')+'\nreturn ParkRides;')({}, {}, {balance:{},tick:()=>false,clear:()=>{}},Needs,{},M,{},fleet,{seat:()=>({x:0,y:0,z:0}),partPose:()=>{},trackPose:()=>{},wheelPose:()=>{},radialWavePose:()=>{}},{tileCenter:p=>p});
const visitor=i=>({id:i,stage:'riding',seat:i,rideId:'r',mood:50,money:20,rideFare:4});
function setup(count,stars=0,kind='full'){
 const completed=[],runtime=R.create({onCompleted:g=>completed.push(g.id)});
 const riders=Array.from({length:count},(_,i)=>visitor(i)),slots=Array.from({length:Math.max(count,2)},(_,i)=>({car:i%2}));
 const ride={id:'r',build:{id:'test'},def:{duration:1,slots,...(kind==='wheel'?{wheel:{cars:2,moveSeconds:1,dwellSeconds:2}}:{})},riders,queue:[],lane:{length:1},exiting:[],ready:true,phase:'running',duration:1,time:1,cycles:0,exitKey:5,entryKey:4,angle:0,wheelSteps:0,sinceBoarding:0,attendantState:{read:()=>Posts.modifierFor(stars)}};
 runtime.rides.set('r',ride);
 return {runtime,ride,completed,tick:(dt=.1,open=true)=>runtime.tick(dt,()=>{},open)};
}
for(const [stars,steps] of [[0,128],[1,107],[2,92],[3,80],[4,72],[5,64]]){
 const {ride,tick,completed}=setup(32,stars);
 tick();assert.equal(ride.phase,'unloading');assert.equal(completed.length,0);assert.equal(ride.riders.length,32);
 for(let i=0;i<steps-1;i++){tick();assert(completed.length<32);assert.equal(ride.phase,'unloading');}
 tick();assert.equal(completed.length,32);assert.equal(new Set(completed).size,32);assert.equal(ride.phase,'loading');assert.equal(ride.riders.length,0);assert.equal(ride.unloading.length,0);assert.equal(ride.cycles,1);
}
{
 const {ride,tick,completed}=setup(4);
 tick();ride.build.down=true;tick(.4,false);assert.equal(completed.length,1);assert.equal(ride.riders.length,3);
 tick(1.2,false);assert.equal(completed.length,4);assert.equal(ride.evacuating,false);
}
{
 const {ride,tick,completed}=setup(4,5,'wheel');
 ride.riders.forEach((g,i)=>{g.wheelExitStep=i<2?1:2;});
 tick();assert.equal(ride.phase,'unloading');assert.equal(ride.wheelSteps,1);
 tick(.2);assert.equal(completed.length,1);assert.equal(ride.wheelSteps,1);
 tick(.2);assert.equal(completed.length,2);assert.equal(ride.riders.length,2);
}
{
 const {ride,tick,completed}=setup(4,5);
 const f=ride.fleet=fleet.create(2,{safe:()=>true});
 f.carriers[0].state='travelling';f.carriers[0].launched=-1;f.carriers[0].riders=ride.riders.slice(0,2);
 f.carriers[1].state='travelling';f.carriers[1].launched=0;f.carriers[1].riders=ride.riders.slice(2);
 ride.riders.forEach((g,i)=>g.rideCarrier=i<2?0:1);
 tick();assert.equal(f.carriers[0].state,'parked');assert.equal(f.carriers[1].state,'travelling');assert.equal(ride.riders.length,2);assert.equal(ride.unloading.length,2);assert(ride.unloading.every(g=>g.rideUnloading));
 tick(.2);assert.equal(completed.length,1);assert.equal(f.carriers[1].state,'travelling');tick(.2);assert.equal(completed.length,2);
}
assert.equal(Posts.modifierFor(0).unloadingSpeedMultiplier,1);
assert.equal(Posts.modifierFor(5,true).queueToleranceMultiplier,1);assert.equal(Posts.modifierFor(5,true).unloadingSpeedMultiplier,2);
console.log('OPS-03I: staggered completion, all grades, closure, wheel and independent fleet exit passed.');
