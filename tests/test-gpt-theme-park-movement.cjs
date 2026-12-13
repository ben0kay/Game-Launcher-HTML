'use strict';
const assert=require('node:assert/strict');
const base='../games/gpt-theme-park/';
const M=require(base+'model.js');
const Movement=require(base+'simulation/movement.js');
const Needs=require(base+'simulation/visitors/needs.js');

for(const tile of [{x:19,z:39},{x:19,z:-40}]){
 const expected={x:tile.x*2+1,z:tile.z*2+1};
 assert.deepEqual(Movement.tileCenter(tile),expected);
 assert.deepEqual(Movement.center(M.tileKey(tile)),expected);
}

// Replay the caller-specific policies against the pre-extraction equations.
let seed=122879;
function random(){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 return seed/2**32;
}
const policies=[
 {epsilon:.0001,profile:'visitor',animateArrival:true},
 {epsilon:1e-5,profile:'visitor',animateArrival:true},
 {epsilon:0,profile:'visitor',animateArrival:true},
 {epsilon:0,profile:'visitor',animateArrival:false},
 {epsilon:0,profile:'staff',animateArrival:true}
];
for(const {epsilon,profile,animateArrival} of policies){
 const person={x:0,z:0,heading:1,walk:2,pace:2.8,stamina:19};
 const expected={...person};
 assert(Movement.walk(person,{x:0,z:0},0,epsilon,profile,animateArrival));
 assert.deepEqual(person,expected);
 for(let segment=0;segment<20;segment++){
  const point={x:random()*6,z:random()*6};
  if(segment===0)Object.assign(point,{x:epsilon/2,z:0});
  let arrived=false;
  for(let tick=0;tick<400&&!arrived;tick++){
   const dt=.01+random()*.15;
   const dx=point.x-expected.x,dz=point.z-expected.z,d=Math.hypot(dx,dz);
   const step=Needs.walkingPace(expected,profile)*dt;
   if(animateArrival&&d>epsilon){
    expected.heading=Math.atan2(dx,dz);
    expected.walk+=Math.min(d,step)*5;
   }
   if(d>step){
    expected.x+=dx/d*step;
    expected.z+=dz/d*step;
    if(!animateArrival){
     expected.heading=Math.atan2(dx,dz);
     expected.walk+=step*5;
    }
   }else{
    expected.x=point.x;
    expected.z=point.z;
    arrived=true;
   }
   assert.equal(Movement.walk(person,point,dt,epsilon,profile,animateArrival),arrived);
   assert.deepEqual(person,expected);
  }
  assert(arrived);
 }
}
console.log('Shared tile centres and seeded walking traces matched the original caller policies.');
