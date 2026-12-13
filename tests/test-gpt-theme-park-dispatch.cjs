'use strict';

const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const R=require('../games/gpt-theme-park/simulation/rides/rides.js');
const T=require('../games/gpt-theme-park/simulation/tracks/track.js');

function station(id){
 const sim=R.create(),def=M.items[id].ride,build={id,x:10,z:10,rot:0};
 const track=id==='splash'?T.route({...build,route:{points:[],complete:false}},M.items[id]):null;
 const ride={id,def,build,ready:true,track,phase:'loading',time:0,angle:0,sinceBoarding:0,revenue:0,
  lane:{length:2,pts:[{x:0,z:0,s:0},{x:0,z:2,s:2}]},queue:[],riders:[]};
 sim.rides.set(id,ride);
 const tick=(seconds)=>sim.tick(seconds,()=>{});
 const board=()=>{
  ride.queue.push({queueS:2,pace:1.5,walk:0,money:100});
  tick(.1);
 };
 return {ride,tick,board};
}

for(const id of ['coaster','carousel','splash']){
 const {ride,tick,board}=station(id);
 tick(20);
 assert.equal(ride.phase,'loading',id+' does not dispatch empty');
 board();
 for(let i=0;i<99;i++)tick(.1);
 assert.equal(ride.phase,'loading',id+' waits until ten seconds have elapsed');
 board();
 for(let i=0;i<99;i++)tick(.1);
 assert.equal(ride.phase,'loading',id+' resets the timer with each new rider');
 tick(.1);
 assert.equal(ride.phase,'running',id+' dispatches a partial ride on timeout');

 const full=station(id);
 for(let n=1;n<=full.ride.def.slots.length;n++){
  full.board();
  assert.equal(full.ride.phase,n===full.ride.def.slots.length?'running':'loading');
 }
}

const skyloop=station('coaster');
for(let i=0;i<12;i++){
 skyloop.board();
 if(i<11)skyloop.tick(2.5);
}
assert.equal(skyloop.ride.riders.length,12);
assert.deepEqual([...new Set(skyloop.ride.riders.map(rider=>skyloop.ride.def.slots[rider.seat].car))],[0,1,2]);
assert.equal(skyloop.ride.phase,'running');
console.log('Shared dispatch: empty stays put, boarding resets timeout, full rides launch, all three Skyloop cars fill.');
