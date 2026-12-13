'use strict';
const assert=require('node:assert/strict'),V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const thrill=(age,p)=>V.profileForAge(age,'walking',2,()=>p).personality.thrill;
for(const [age,base] of [[9,.52],[16,.94],[35,.65],[79,.35]]){
 assert(Math.abs(thrill(age,.5)-base)<1e-10);
 let prev=0;
 for(let i=0;i<10000;i++){
  const p=(i+.5)/10000,v=thrill(age,p);
  assert(v>prev&&v<1,'continuous monotone distribution');prev=v;
 }
 for(const p of [0,1])assert(Number.isFinite(thrill(age,p)));
}
const n=10000;
let teenRare=0,olderRare=0;
for(let i=0;i<n;i++){
 const p=(i+.5)/n;
 if(thrill(16,p)<=.20)teenRare++;
 if(thrill(79,p)>=.80)olderRare++;
}
assert.equal(teenRare,1);assert.equal(olderRare,1);
assert(thrill(16,.001)>.20);assert(thrill(16,.00001)<.20);
assert(thrill(79,.999)<.80);assert(thrill(79,.99999)>.80);
for(const age of [9,16,35,79]){
 let calls=0;V.profileForAge(age,'walking',2,()=>{calls++;return .5;});assert.equal(calls,9,'preserve RNG draw count');
}
console.log('Natural personalities: continuous bounded preferences, age medians, 0.01% tails and stable RNG draw count passed.');
