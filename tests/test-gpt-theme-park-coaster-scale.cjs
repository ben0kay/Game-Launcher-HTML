'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/simulation/tracks/';
const Profiles=require(root+'profiles.js'),Clearance=require(root+'clearance.js'),Construction=require(root+'coaster-construction.js'),Compiler=require(root+'coaster-circuit.js');
const profile=Profiles.drafts.get('custom_steel_coaster'),design=Profiles.stationDesign,id=design.id;
const api=Construction.create({items:{[id]:{...design,name:'Steel Viper',cat:'rides',coasterTrackProfile:profile,coasterStation:design}},tile:2,inside:(x,z)=>x>=0&&z>=0&&x<2000&&z<2000,owned:()=>true,reserved:()=>false,tileKey:({x,z})=>x+':'+z,legacyTracks:()=>new Set(),fixed:b=>[Clearance.box(b.x*2,b.z*2,(b.rot%2?5:8)*2,(b.rot%2?8:5)*2,0,5.3)],footprint:(id,x,z,rot)=>({x,z,w:rot%2?5:8,h:rot%2?8:5}),sceneryRandomizable:()=>false});
const park={builds:[],cash:1e9},cache=Compiler.create(api);
const coords=[[54,47.7,90],[64,37.7,180],[54,27.7,-90],[39,27.7,-90],[24,27.7,-90],[14,37.7,0],[24,47.7,90]];
const start=Date.now();
for(let i=0;i<32;i++){
 const dx=(i%8)*80,dz=Math.floor(i/8)*80,b={id,x:15+dx/2,z:22+dz/2,rot:0,coasterRoute:api.empty};park.builds.push(b);
 const r=api.edit(park,b,{...api.empty,closed:true,pillars:coords.map(([x,z,yaw],j)=>({id:'p'+j,x:x+dx,z:z+dz,y:1.05,yaw:yaw*Math.PI/180,pitch:0,bank:0,handle:5}))});assert(r.ok,r.reason);
}
const buildMs=Date.now()-start;let t=Date.now();
const circuits=park.builds.map(b=>cache.get(b));assert(circuits.every(c=>c&&!c.clearanceIssue));
const compileMs=Date.now()-t;
const index=api.spatial(park),cellCount=index.size,sections=park.builds.map(b=>api.geometry(b));
t=Date.now();let poses=0;
for(let tick=0;tick<600;tick++)for(let i=0;i<32;i++){
 const c=cache.get(park.builds[i]);assert.strictEqual(c,circuits[i]);
 for(let car=0;car<3;car++){const p=c.pose(car,tick/600);assert(Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z));poses++}
}
const poseMs=Date.now()-t;
assert.strictEqual(api.spatial(park),index);assert.equal(index.size,cellCount);
for(let i=0;i<32;i++)assert.strictEqual(api.geometry(park.builds[i]),sections[i]);
// Failed edits and previews are nonmutating; changing one paid route must
// leave unrelated geometry, index records and compiled motion untouched.
const b=park.builds[0],paid=b.coasterRoute,cash=park.cash,other=park.builds[1];
const otherSection=sections[1][0].section,cell=index.coverage(otherSection)[0],record=index.at(cell.x,cell.z).find(r=>r.owner===other);
const bad={...paid,pillars:paid.pillars.map((p,i)=>i===0?{...p,x:NaN}:p)};
assert(!api.edit(park,b,bad).ok);assert.strictEqual(b.coasterRoute,paid);assert.equal(park.cash,cash);
const opened=api.edit(park,b,{...paid,closed:false});assert(opened.ok,opened.reason);assert.equal(cache.get(b),null);
api.spatial(park);assert.strictEqual(index.at(cell.x,cell.z).find(r=>r.owner===other),record);assert.strictEqual(cache.get(other),circuits[1]);
assert(api.undo(park,b).ok);assert(cache.get(b)&&!cache.get(b).clearanceIssue);assert.equal(park.cash,cash);
// Reconstruct saved routes without persisting derived indexes or circuits.
const raw=JSON.parse(JSON.stringify(park));const restored={cash:raw.cash,builds:raw.builds.map(r=>{const b={...r,coasterRoute:api.empty};b.coasterRoute=api.restore(b,r.coasterRoute);assert(b.coasterRoute);return b})};
assert.equal(api.spatial(restored).size,cellCount);assert(restored.builds.every(b=>cache.get(b)&&!cache.get(b).clearanceIssue));
// Empty station relocation and rotation must invalidate cached sockets.
const empty={id,x:10,z:10,rot:0,coasterRoute:api.empty};const a=api.sockets(empty);empty.x+=5;
assert.equal(api.sockets(empty).exit.x,a.exit.x+10);empty.rot=1;assert.notStrictEqual(api.sockets(empty),a);
// A cache must not return a previous closed circuit after a defensive
// in-place transform mutation, even though normal paid relocation is blocked.
const first=restored.builds[0],old=cache.get(first);first.x+=1;assert.notStrictEqual(cache.get(first),old);
console.log('COASTER-06 multi-circuit stress:',{circuits:32,sections:256,cells:cellCount,poses,buildMs,compileMs,poseMs});
