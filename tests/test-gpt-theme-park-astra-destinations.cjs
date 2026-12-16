'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const Model=require(root+'model.js');
const Visitors=require(root+'simulation/visitors/visitors.js');

function fixture(count,enabled){
 const builds=[],stands=[],events=[];
 const path=(x,z)=>builds.push({id:'plaza',x,z,rot:0});
 for(let z=39;z>=37-4*Math.floor((count-1)/16);z--)path(19,z);
 for(let i=0;i<count;i++){
  const x=20+3*(i%16),z=37-4*Math.floor(i/16);
  for(let j=0;j<3;j++)path(x+j,z);
  stands.push({id:i%2?'burger':'lemonade',x,z:z-2,rot:0});
 }
 let seed=837,draws=0;
 const sim=Visitors.create({cap:16,random(){
  draws++;return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 },onThoughtChange:g=>events.push([g.id,g.thought])});
 const sync=(paths=builds,shops=stands)=>sim.updateNetwork([...paths,...shops]);
 const tick=dt=>sim.tick(dt,null,true,false,10,0,enabled);
 tick(0);sync();assert.equal(sim.spawnGuests(16),16);
 return {sim,builds,stands,sync,tick,events,setMode(value){enabled=value;tick(0);},rng:()=>[seed,draws]};
}
const scenario={thirst:90,hunger:90,stamina:55,money:20};
function choices(sim){
 const guest=sim.guests[0],node=sim.network.roots[0];
 const g={...guest,...Visitors.center(node),...scenario,node};
 return [null,'hunger','thirst'].map(need=>sim.shops.serviceChoices(g,false,true,need)
  .map(({shop,weight,distance})=>[shop.id,weight,distance]));
}
for(const count of [1,16,64,128]){
 const off=fixture(count,false),on=fixture(count,true);
 assert.equal(choices(on.sim)[0].length,count);
 for(let phase=0;phase<5;phase++){
  for(const f of [off,on]){
   if(phase===1){
    Model.setGuestPrice(f.stands[0],50);
    Model.setDownReason(f.stands.at(-1),'manual',true);
   }
   if(phase===2)f.sync(f.builds.filter(p=>p.x!==19||p.z!==38));
   if(phase===3)f.sync(f.builds,f.stands.slice(1).reverse());
   if(phase===4){Model.setDownReason(f.stands.at(-1),'manual',false);f.sync();}
  }
  // A switch after sync must immediately pick up the current order and connectivity.
  on.setMode(false);assert.deepEqual(choices(on.sim),choices(off.sim));
  on.setMode(true);assert.deepEqual(choices(on.sim),choices(off.sim));
  if(phase===2)assert.equal(choices(on.sim)[0].length,0);
  assert.deepEqual(on.sim.previewVisitor(scenario),off.sim.previewVisitor(scenario));
  for(let frame=0;frame<45;frame++){on.tick(.1);off.tick(.1);}
  assert.deepEqual(on.sim.guests,off.sim.guests);
  assert.deepEqual(on.sim.facilities.demandSummary(),off.sim.facilities.demandSummary());
  assert.deepEqual(on.rng(),off.rng());assert.deepEqual(on.events,off.events);
 }
}
console.log('03B ordered choices, Lab previews, live decisions, demand, RNG and events match at 1/16/64/128 shops.');

// Optional headless benchmark. Alternate order within each pair to share process conditions.
if(process.argv.includes('--bench')){
 for(const count of [1,16,64,128]){
  const rows=[false,true].map(enabled=>{
   const {sim}=fixture(count,enabled),node=sim.network.roots[0];
   const guest={...sim.guests[0],...Visitors.center(node),...scenario,node};
   return {enabled,sim,guest,times:[],cpu:0,matches:0};
  });
  const needs=[null,'hunger','thirst'];
  for(let batch=0;batch<401;batch++){
   for(let side=0;side<2;side++){
    const row=rows[(batch+side)%2],{guest,sim}=row;
    const startCpu=process.cpuUsage(),start=performance.now();
    for(let i=0;i<384;i++){
     guest.thirst=i%3?90:10;guest.hunger=i%4?90:10;
     row.matches+=sim.shops.serviceChoices(guest,false,true,needs[i%3]).length;
    }
    if(batch<100)continue;
    row.times.push(performance.now()-start);
    const cpu=process.cpuUsage(startCpu);row.cpu+=(cpu.user+cpu.system)/1000;
   }
  }
  assert.equal(rows[0].matches,rows[1].matches);
  for(const {enabled,times,cpu} of rows){
   times.sort((a,b)=>a-b);
   console.log({shops:count,enabled,cpuMs:cpu/times.length,
    p95Ms:times[Math.ceil(.95*times.length)-1],p99Ms:times[Math.ceil(.99*times.length)-1]});
  }
 }
}
