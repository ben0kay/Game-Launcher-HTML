'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),R=require('../games/gpt-theme-park/simulation/rides/rides.js');
const item=M.items.kraken,d=item.ride;
assert.equal(item.w,12);assert.equal(item.h,12);assert.equal(d.radialWave.arms,8);assert.equal(d.slots.length,16);
assert.equal(item.catalogueGroup,'thrill');assert.equal(item.construction.geometry,'custom');
const park=M.defaults();
assert(!M.assetAvailability(park,'kraken').available);
assert(!M.recordProgression(park,'research','unlock_kraken'));
assert(M.recordProgression(park,'research','unlock_ferris_wheel'));
assert(M.acquireBlueprint(park,'unlock_ferris_wheel').ok);
assert(M.recordProgression(park,'research','unlock_kraken'));
assert(!M.assetAvailability(park,'kraken').available);
const cash=park.cash;assert(M.acquireBlueprint(park,'unlock_kraken').ok);assert.equal(park.cash,cash-2400);
assert(!M.acquireBlueprint(park,'unlock_kraken').ok);
assert(M.assetAvailability(M.normalize(park),'kraken').available);
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b);
for(let rot=0;rot<4;rot++){
 const b={id:'kraken',x:10,z:10,rot},f=M.footprint(b.id,b.x,b.z,b.rot),cx=(f.x+f.w/2)*M.TILE,cz=(f.z+f.h/2)*M.TILE;
 const ports=M.buildingPorts(b);assert.equal(ports.length,2);near(ports[0].dx,-ports[1].dx);near(ports[0].dz,-ports[1].dz);
 for(let arm=0;arm<8;arm++){
  const start=R.radialWavePose(b,d,0,arm,true),end=R.radialWavePose(b,d,d.duration,arm,true);
  for(const k of ['x','y','z'])near(start[k],end[k]);
  let highest=0;
  for(let i=0;i<=240;i++){
   const time=d.duration*i/240,a=R.radialWavePose(b,d,time,arm),pod=R.radialWavePose(b,d,time,arm,true);
   near(pod.x,a.x+a.forward[0]*d.radialWave.length);near(pod.y,a.y+a.forward[1]*d.radialWave.length);near(pod.z,a.z+a.forward[2]*d.radialWave.length);
   assert(Math.hypot(pod.x-cx,pod.z-cz)+1.3<12);assert(pod.y>0);highest=Math.max(highest,pod.y);
   for(const v of [a.side,a.up,a.forward])near(Math.hypot(...v),1);
   near(a.side.reduce((s,v,k)=>s+v*a.forward[k],0),0);
   for(let j=0;j<2;j++){
    const slot=d.slots[arm*2+j],seat=R.seat({build:b,def:d,phase:'running',time},arm*2+j);
    near(seat.x,pod.x+slot.x*pod.side[0]);near(seat.z,pod.z+slot.x*pod.side[2]);near(seat.y,pod.y+slot.y);
    assert.deepEqual(seat.rideBasis.up,[0,1,0]);
   }
  }
  assert(highest>6.5);
 }
}
console.log('Kraken: blueprint acquisition, 16 aligned seats, full rotation envelope and exact loading return passed.');

// An old compact ride and adjacent paving must not be expanded on load.
const old={...park,builds:[{id:'kraken',x:10,z:10,rot:0,condition:82,price:13},{id:'plaza',x:20,z:10,rot:0}]};
const restored=M.normalize(old);assert(restored);assert.equal(restored.builds[0].id,'kraken_legacy');assert.equal(M.items.kraken_legacy.w,10);assert.equal(restored.builds[0].condition,82);assert.equal(restored.builds[0].price,13);assert.equal(restored.builds[1].x,20);
assert(!M.catalogue.rides.ids.includes('kraken_legacy'));assert.deepEqual(M.normalize(structuredClone(restored)),restored);
const placed=M.place(park,'kraken',10,10);assert(placed.ok,placed.reason);assert.equal(placed.build.layout,2);assert.equal(M.buildingPorts(placed.build)[0].z,22);
const legacyDef=M.items.kraken_legacy.ride;
for(let i=0;i<8;i++)for(let j=0;j<=48;j++){const p=R.radialWavePose(restored.builds[0],legacyDef,j/48*legacyDef.duration,i,true);assert(Math.hypot(p.x-30,p.z-30)+1.3<10)}

// The enlarged visual stays within the registered height and clear of passenger pods.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../games/gpt-theme-park');
const scripts=['assets/models/model-detail.js','assets/models/detail-primitives.js','assets/models/geometry.js','assets/models/library/railings.js','assets/buildings/rides/thrill/kraken/model.js','assets/models/rides/kraken.js'];
const graphics=vm.runInNewContext(scripts.map(p=>fs.readFileSync(path.join(root,p),'utf8')).join('\n')+'\n;({ParkGeometry,ParkKrakenModels})');
let vertices=[];
const geo=graphics.ParkGeometry.create(()=>vertices),visuals=graphics.ParkKrakenModels.create(geo,M,R);
for(const id of ['kraken','kraken_legacy']){
 const item=M.items[id],b={id,x:0,z:0,rot:0},def=item.ride;
 visuals[id].motion.prepare(make=>{vertices=[];make();return vertices.slice()});
 let top=0,headRadius=0,podRadius=Infinity;
 for(let t=0;t<=def.duration;t+=.5){
  let part=0;
  visuals[id].motion.draw((mesh,_a,_b,_c,_d,_e,p)=>{
   const n=part++;
   for(let i=0;i<mesh.length;i+=10){
    const x=p.x+mesh[i]*p.side[0]+mesh[i+1]*p.up[0]+mesh[i+2]*p.forward[0];
    const y=p.y+mesh[i]*p.side[1]+mesh[i+1]*p.up[1]+mesh[i+2]*p.forward[1];
    const z=p.z+mesh[i]*p.side[2]+mesh[i+1]*p.up[2]+mesh[i+2]*p.forward[2];
    assert(Number.isFinite(x+y+z));assert(x>=0&&z>=0&&x<=item.w*2&&z<=item.h*2);assert(y<=item.height);
    const radius=Math.hypot(x-item.w,z-item.h);
    if(n===0){top=Math.max(top,y);headRadius=Math.max(headRadius,radius)}else if(n%2===0)podRadius=Math.min(podRadius,radius);
   }
  },b,{phase:'running',time:t},0);
 }
 assert(top>(id==='kraken'?8.7:6.8));assert(headRadius<podRadius);
}
console.log('Colossal Kraken: both cached head meshes fit their footprints, registered heights and passenger clearance.');

// The themed static enclosure fits both footprints and leaves the access gates clear.
for(const id of ['kraken','kraken_legacy']){
 const item=M.items[id],b={id,x:0,z:0,rot:0},footprint=M.footprint(id,0,0,0),half=item.w;
 vertices=[];visuals[id].build({b,item,f:footprint,x:half,z:half});
 assert(vertices.length>0);const opening=(item.ports[0].x+.5)*2;
 let pitFloor=false,fenceTop=0;
 for(let i=0;i<vertices.length;i+=10){
  const [x,y,z]=vertices.slice(i,i+3);
  assert(Number.isFinite(x+y+z));assert(x>=0&&z>=0&&x<=2*half&&z<=2*half);
  if(Math.hypot(x-half,z-half)<half*.65&&y>=.09&&y<=.16)pitFloor=true;
  if(z<.7||z>2*half-.7){
   if(Math.abs(x-opening)<.85)assert(y<.45,'gate must remain open');
   fenceTop=Math.max(fenceTop,y);
  }
 }
 assert(pitFloor,'recess floor');assert(fenceTop>2.3,'spiked pillars');
}
console.log('Kraken abyss: static bounds, recessed floor and both gate openings passed.');
