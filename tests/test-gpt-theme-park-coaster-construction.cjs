'use strict';

const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js');
const V=require(root+'simulation/visitors/visitors.js');
const Profiles=require(root+'simulation/tracks/profiles.js');
const station=Profiles.stationDesign;
const p=(x,z)=>({x,z});
const id=station.id;
const empty=()=>({version:1,closed:false,pillars:[]});
const park=M.defaults();
const build=M.place(park,id,10,22).build;
assert(build&&M.constructing(build));
assert(M.catalogue.rides.groups.find(group=>group.key==='thrill').ids.includes(id));
for(let rot=0;rot<4;rot++){
 const sample={...build,rot},f=M.footprint(id,sample.x,sample.z,rot);
 const {entry,exit}=M.coaster.sockets(sample);
 const tangent=[[1,0],[0,1],[-1,0],[0,-1]][rot];
 assert.deepEqual([exit.x-entry.x,exit.z-entry.z],tangent.map(n=>n*2*station.w));
 assert(Math.abs(Math.sin(exit.yaw)-tangent[0])<1e-8);
 assert(Math.abs(Math.cos(exit.yaw)-tangent[1])<1e-8);
 assert.equal(exit.y,station.track.railY);
 assert(Math.abs((exit.x+entry.x)/2-(f.x+f.w/2)*M.TILE)<=Math.abs(station.track.centerZ)+1e-8);
 for(const port of M.buildingPorts(sample))assert(!M.cells(f).includes(M.tileKey(port)));
}
const {exit}=M.coaster.sockets(build);
const point={id:'first',x:exit.x+7,y:3,z:exit.z,yaw:exit.yaw,pitch:0};
const route={version:1,closed:false,pillars:[point]};
const target=p(Math.floor(point.x/M.TILE),Math.floor(point.z/M.TILE));
const obstruction=M.place(park,'tree',target.x,target.z).build;
assert(obstruction);
const snapshot=JSON.stringify(park);
assert(!M.coaster.edit(park,build,route).ok);
assert.equal(JSON.stringify(park),snapshot);
assert(M.remove(park,target.x,target.z));
const cash=park.cash;
const paid=M.coaster.edit(park,build,route);
assert(paid.ok,paid.reason);
assert.equal(park.cash,cash-paid.cost);
assert.equal(M.coaster.edit(park,build,route).change,0);
assert.equal(park.cash,cash-paid.cost);
assert(!M.place(park,'tree',target.x,target.z).ok);
assert(!M.placePaths(park,'plaza',target,target).ok);
assert(!M.prepareStructureEdit(park,build,{move:true}).ok);

const saved=JSON.parse(JSON.stringify(park));
const loaded=M.normalize(saved);
assert(loaded);
assert.deepEqual([...M.coaster.strictTiles(loaded.builds)],[...M.coaster.strictTiles(park.builds)]);
assert.equal(loaded.cash,park.cash);
const malformed=structuredClone(saved);
malformed.builds.find(b=>b.id===id).coasterRoute.pillars[0].x=exit.x+.1;
assert.equal(M.normalize(malformed),null);

const removed=M.coaster.edit(park,build,empty());
assert(removed.ok);
assert.equal(park.cash,cash);
assert(M.coaster.undo(park,build).ok);
assert(M.coaster.strictTiles(park.builds).size);
assert(M.remove(park,build.x,build.z));
assert(!M.coaster.strictTiles(park.builds).size);

const loadedStation=loaded.builds.find(b=>b.id===id);
M.finishConstruction(loaded.builds,loadedStation.completesAt);
const visitors=V.create({random:()=>.5});
visitors.updateNetwork(loaded.builds);
assert.equal(visitors.rides.rides.has(M.ownerKey(loadedStation)),false);
console.log('Custom coaster station rotation, blocked placement, payment, saves, undo, demolition and admission gate passed.');
