'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js'),D=require(root+'simulation/influence/dynamic.js'),E=require(root+'simulation/visitors/entertainment.js');
const tile=M.tileKey({x:19,z:39}),net={paths:new Set([tile]),distance:[]};net.distance[tile]=0;
const p=M.tilePosition(tile);
function fixture(){
 const influence=D.create(M),service=E.create(M,influence,{network:()=>net,queueRide:()=>null,isOpen:()=>true});
 influence.updateStaff({id:'staff:fixture',roleId:'entertainer',stars:5,node:tile});
 return service;
}
const guests=n=>Array.from({length:n},(_,i)=>({id:i+1,node:tile,x:(p.x+.5)*M.TILE,z:(p.z+.5)*M.TILE,inside:true,stage:'wandering',ageGroup:'Adult',visitTime:60,elapsed:100,boredomSeconds:200,boredom:50,mood:75,hunger:20,thirst:20,toilet:20,stamina:90}));
for(const n of [500,1000,2500,5000]){
 const before=guests(n),after=guests(n),original=fixture(),next=fixture();
 for(const g of before)original.observe(g,100,true);
 let peak=0,total=0;
 for(let step=0;step<50;step++){
  next.resetMetrics();
  for(const g of after){
   g.visitTime=60+step/10;
   if(g.visitTime+1e-6>=(g.entertainmentNextCheck??0))next.observeDue(g,100+step/10,true,5);
  }
  peak=Math.max(peak,next.metrics.encounters);total+=next.metrics.encounters;
 }
 assert.equal(total,n);assert.equal(peak,n/50);
 assert.deepEqual(next.statistics('staff:fixture',105),original.statistics('staff:fixture',100));
 assert(after.every((g,i)=>g.mood===before[i].mood&&g.boredom===before[i].boredom));
 const recent=next.recent();assert.equal(recent.length,64);assert(recent.every((g,i)=>!i||g.id===recent[i-1].id+1));
 next.resetMetrics();for(const g of after)assert(!next.observeDue(g,105,true,5));
 assert.equal(next.metrics.queries,0);
 console.log('OPS-10E load',n,'synchronized peak',n,'staggered peak',peak,'all delivered',total);
}
