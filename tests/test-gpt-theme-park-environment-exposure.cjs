'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/simulation/';
const Exposure=require(root+'visitors/environment-exposure.js');
const Scenery=require(root+'visitors/scenery-influence.js');
const Clean=require(root+'maintenance/cleanliness.js');
const model={TILE:2,KEY_COUNT:100,items:{tree:{sceneryInfluence:{radius:1,strength:.5}}},
 inside:(x,z)=>x>=0&&z>=0&&x<10&&z<10,tileKey:({x,z})=>z*10+x,tilePosition:k=>({x:k%10,z:Math.floor(k/10)}),
 footprint:(id,x,z)=>({x,z,w:1,h:1})};
const scenery=Scenery.create(model),clean=Clean.create(model);
const paths=new Set([11,12,13]),distance=new Int32Array(100).fill(-1);
for(const k of paths)distance[k]=0;
clean.syncCoverage({paths,distance});
clean.register({id:'litter',radius:0,rate:.15,allowOffPath:true});
scenery.rebuild([{id:'tree',x:1,z:1}]);clean.upsert('litter','a',11,1);
let sceneryReads=0,drainReads=0;
const exposure=Exposure.create(model,{atTile(k){sceneryReads++;return scenery.atTile(k)}},
 {visitorDrainAtTile(g,k){drainReads++;return clean.visitorDrainAtTile(g,k)},visitorExposed:clean.visitorExposed});
const guest={inside:true,stage:'wandering',x:2.1,z:2.1,sceneryAppreciation:.3,personality:{cleanlinessSensitivity:2}};
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b);
const snapshot=exposure.update(guest);
near(snapshot.scenery,.5);near(snapshot.drain,.3);
near(exposure.sceneryRate(guest,'walking',snapshot),.5);
near(exposure.cleanlinessRate(guest,'walking',snapshot),.3);
scenery.rebuild([]);clean.remove('litter','a');
near(scenery.at(guest.x,guest.z),0);near(clean.visitorDrain(guest,'walking'),0);
for(let i=0;i<120;i++){guest.x=2.1+i/100;assert.equal(exposure.update(guest),snapshot);near(snapshot.scenery,.5);near(snapshot.drain,.3)}
assert.equal(sceneryReads,1);assert.equal(drainReads,1);
guest.stage='riding';near(exposure.sceneryRate(guest,'riding',snapshot),0);near(exposure.cleanlinessRate(guest,'riding',snapshot),0);
guest.stage='wandering';near(exposure.cleanlinessRate(guest,null,snapshot),0);
guest.spawnTraits={'ignore-rubbish':true};near(exposure.cleanlinessRate(guest,'walking',snapshot),0);delete guest.spawnTraits;
guest.x=4.1;assert.equal(exposure.update(guest),snapshot);near(snapshot.scenery,0);near(snapshot.drain,0);
assert.equal(sceneryReads,2);assert.equal(drainReads,2);
clean.upsert('litter','b',12,1);near(exposure.update(guest).drain,0);
guest.x=6.1;exposure.update(guest);guest.x=4.1;near(exposure.update(guest).drain,.3);
guest.inside=false;assert.equal(exposure.update(guest),null);guest.inside=true;clean.remove('litter','b');near(exposure.update(guest).drain,0);
guest.x=-.1;near(exposure.update(guest).scenery,0);near(exposure.update(guest).drain,0);
const noClean=Exposure.create(model,scenery);near(noClean.update({...guest,x:2.2,environmentExposure:null}).drain,0);
console.log('VIS-PERF-01A: one lookup per tile, stale source changes, reentry, eligibility, sensitivity, invalid tile and lifecycle passed.');
