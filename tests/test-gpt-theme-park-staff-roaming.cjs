'use strict';
const assert=require('node:assert/strict');
const Patrol=require('../games/gpt-theme-park/simulation/staff/patrol.js');
const Route=require('../games/gpt-theme-park/simulation/visitors/route-choice.js');
const Preview=require('../games/gpt-theme-park/simulation/visitors/route-preview.js');
const center=k=>({x:k*2,z:0});
function graph(keys){
 const paths=new Set(keys),neighbors=k=>[k-1,k+1].filter(n=>paths.has(n));
 return {paths,neighbors,...Route.build(32,neighbors,[0])};
}
const net=graph([0,1,2,3,4,5,6,7,8,9,10,20,21,22,23]);
let searches=0;
const planner=Patrol.createRoaming(()=>.5,center,(...args)=>{searches++;return Route.routeMap(...args);});
assert(planner.sync(net));planner.beginTick();
const first=planner.plan(0);assert(first.goal>=5);
let n=0,steps=0;
while(n!==first.goal){assert(net.neighbors(n).includes(first.next[n]));n=first.next[n];steps++;}
assert(steps>=5);
const worker={...center(0),node:0,target:first.next[0],record:{},roaming:first};
const before=searches,points=Preview.readStaff(worker,net,center);
assert.equal(points.at(-1).x,center(first.goal).x);
assert.deepEqual(Preview.readStaff(worker,net,center),points);
assert.equal(searches,before,'inspection is read-only');
const island=planner.plan(20);assert(island.goal>=21&&island.goal<=23);
assert.equal(planner.plan(0),null,'bounded new routes per tick');
assert.equal(planner.sync(net),false);
planner.beginTick();
const second=planner.plan(first.goal);assert.notEqual(second.goal,first.goal);
const split=graph([0,1,2,8,9,10,20]);assert(planner.sync(split));planner.beginTick();
assert(planner.plan(0).goal<=2);assert.equal(planner.plan(20),null);
// Exercise real staff movement and its full route, not just the planner.
const M=require('../games/gpt-theme-park/model.js');
const V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const Staff=require('../games/gpt-theme-park/simulation/staff/staff.js');
const park=M.defaults(),tile=(x,z)=>({x,z});
assert(M.placePaths(park,'plaza',tile(16,37),tile(26,37)).ok);
park.staff=[{id:'sam',home:''}];
const crew=Staff.create(park,()=>.5);crew.sync(park.builds,V.graph(park.builds));
const w=crew.workers[0],start=M.tileKey(tile(16,37));
Object.assign(w,V.center(start),{node:start,target:null,hidden:false,hunger:0,thirst:0,toilet:0,stamina:100,mood:100});
crew.tick(.1);assert(w.roaming);const committed=w.roaming;
assert(crew.destinationRoute(w).points.length>2);
let traversed=false;
for(let i=0;i<300&&w.roaming===committed;i++){
 crew.tick(.1);
 if(w.node!==start&&w.roaming===committed)traversed=true;
}
assert(traversed,'kept the same plan after crossing the first tile');
assert(w.roaming&&w.roaming!==committed,'chose another goal on arrival');
assert(crew.setPatrol(w,[start,M.tileKey(tile(26,37))]));assert.equal(w.roaming,null);
console.log('Staff roaming: connected destinations, committed hops, read-only preview, budget, disconnected paths and patrol priority passed.');
