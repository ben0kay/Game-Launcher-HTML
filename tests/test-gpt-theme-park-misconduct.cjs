'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/simulation/';
const Security=require(root+'security/incidents.js'),Definitions=require(root+'security/definitions.js');
const model={TILE:2,KEY_COUNT:100,MAP:{bounds:{minX:0,maxX:10,minZ:0,maxZ:10},validKey:k=>Number.isInteger(k)&&k>=0&&k<100},
 inside:(x,z)=>x>=0&&z>=0&&x<10&&z<10,tilePosition:k=>({x:k%10,z:Math.floor(k/10)}),tileKey:({x,z})=>z*10+x};
const paths=new Set([11,12,13,14,15]),distance=new Int8Array(100).fill(-1);
for(const k of paths)distance[k]=0;
const guest=(id,node,marked=false)=>({id,node,inside:true,stage:'wandering',visitTime:0,mood:75,
 hunger:20,thirst:20,toilet:20,stamina:90,boredom:0,spawnTraits:marked?{'misconduct-prone':true}:{}});
const ordinary=guest(1,11),marked=guest(2,11,true),witness=guest(3,12),far=guest(4,15);
let rolls=0,scans=0,coverageReads=0,roll=.99;
const sim=Security.create(model,{random:()=>{rolls++;return roll},getVisitors:()=>{scans++;return [ordinary,marked,witness,far]}});
sim.sync({paths,distance});
sim.coverage.registerCategory({id:'fixture',query(_x,_z,out){coverageReads++;out.deterrence=0;out.detection=false}});
assert.equal(Definitions.policy.checkMinutes,30);assert.equal(Definitions.policy.misconductChance,.03);
sim.init(ordinary);assert.equal(ordinary.securityCheckAt,undefined);assert.equal(rolls,0);
sim.init(marked,()=>.5);assert.equal(marked.securityCheckAt,15);
for(let i=0;i<100;i++){ordinary.visitTime=i;sim.observe(ordinary);marked.visitTime=i/10;sim.observe(marked)}
assert.equal(rolls,0);assert.equal(scans,0);assert.equal(coverageReads,0);
marked.visitTime=15;sim.observe(marked);assert.equal(marked.securityCheckAt,45);assert.equal(rolls,1);assert.equal(scans,0);assert.equal(coverageReads,1);
marked.visitTime=45;marked.stage='riding';sim.observe(marked);assert.equal(marked.securityCheckAt,75);assert.equal(rolls,1);
marked.stage='wandering';marked.visitTime=75;roll=0;sim.observe(marked,{litter:()=>true});assert.equal(marked.securityCheckAt,105);
assert.equal(sim.statistics().created,1);assert.equal(scans,1);assert(ordinary.mood<75);assert(witness.mood<75);assert.equal(far.mood,75);
assert(sim.report('disruption',ordinary),'explicit events remain available to unmarked guests');
let queries=0;const blocked=Security.create(model,{random:()=>0,getVisitors:()=>{throw Error('deterrence should prevent witness scan')}});
blocked.sync({paths,distance});blocked.coverage.registerCategory({id:'full-deterrence',query(_x,_z,out){queries++;out.deterrence=1}});
const other=guest(5,11,true);blocked.init(other,()=>0);blocked.observe(other);
assert.equal(queries,1);assert.equal(blocked.statistics().created,0);assert.equal(blocked.statistics().deterrences,1);
console.log('VIS-PERF-01B: rare deadline, ordinary visitors excluded, failed checks, ineligible stages, live witnesses and deterrence passed.');
