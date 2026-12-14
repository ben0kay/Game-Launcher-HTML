'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'../games/gpt-theme-park'),M=require(path.join(dir,'model.js'));
const U=require(path.join(dir,'tools/audit-ride-boxes.cjs'));
const box=U.declaredBox({w:12,h:12,height:9});
assert.deepEqual(U.exceed(box,{min:[-12,0,-12],max:[12,9,12]}),[]);
assert.equal(U.exceed(box,{min:[-12,-.1,-12],max:[12,9.5,13]}).length,3);
assert(Math.abs(U.range(1,1,0,Math.PI/2)[1]-Math.SQRT2)<1e-10);
const rows=U.audit({steps:32});
assert.deepEqual(rows.map(r=>r.id).sort(),Object.values(M.items).filter(x=>x.ride).map(x=>x.id).sort());
for(const r of rows){
 assert(r.static?.max.every(Number.isFinite),r.id+' static mesh');
 assert(!['unsupported-motion','unverified-stationary'].includes(r.status),r.id+' lacks an audit profile');
 if(r.mode==='custom-track'){assert(r.routeProfile.routeRadius>0);assert(!r.continuousEnvelope)}
 else if(r.mode==='station'){
  const item=M.items[r.id];
  assert(item.coasterProfile,r.id+' station must own a registered pillar profile');
  if(item.ride.operational!==false)assert(item.coasterTrackProfile.trainClearance&&item.coasterStation.runningLane,r.id+' requires a separate operational envelope');
  assert.equal(r.status,'station-only',JSON.stringify(r));assert.deepEqual(r.meshExceeds,[]);
  assert(!r.continuousEnvelope,r.id+' must not claim train certification');
 }
 else {assert(r.poses>0&&r.continuousEnvelope.max.every(Number.isFinite),r.id+' operating envelope')}
 // A3 reports pre-existing escapes; A4 resolves them. Strict CLI makes
 // any unresolved fixed envelope a failing authoring gate when requested.
}
// Corrected fixed ride boxes must pass, not merely produce an audit report.
for(const id of ['carousel','coaster']){
 const r=rows.find(r=>r.id===id);assert.equal(r.status,'contained',JSON.stringify(r));
 assert.deepEqual(r.meshExceeds,[]);assert.deepEqual(r.conservativeExceeds,[]);
}
assert.equal(M.items.carousel.height,5.5);assert.equal(M.items.coaster.height,15.3);
assert.deepEqual([M.items.carousel.w,M.items.carousel.h],[4,4]);
assert.deepEqual([M.items.coaster.w,M.items.coaster.h],[12,12]);
// Independent dense samples of the real track basis remain inside the
// continuous interval enclosure; include interpolation and loop seam.
const C=require(path.join(dir,'assets/tracks/coaster.js'));
const localPoints=[[-.82,.28,-.93],[.82,1.975,.93],[0,1.975,0]];
const envelope=U.circuitEnvelope(C.samples,localPoints);
for(let k=0;k<=8192;k++){
 const p=C.sample(C.length*k/8192);
 for(const v of localPoints){
  const q=[p.x,p.y,p.z].map((n,i)=>n+v[0]*p.side[i]+v[1]*p.up[i]+v[2]*p.forward[i]);
  assert(q.every((n,i)=>n>=envelope.min[i]-1e-6&&n<=envelope.max[i]+1e-6),'track basis containment');
 }
}
// Construction's permanent site/platform and both completed assembly
// components must be horizontally bounded before any temporary visual lift.
const {createCpuProbe}=require(path.join(dir,'tools/audit-asset-heights.cjs'));
const partProbe=createCpuProbe(M,';return (b,part)=>{verts=[];object(b,null,null,part);return verts};');
for(const id of ['carousel','coaster'])for(const rot of [0,1,2,3])for(const part of ['site','station','track']){
 const b={id,x:10,z:10,rot},f=M.footprint(id,b.x,b.z,rot),v=partProbe(b,part);
 for(let i=0;i<v.length;i+=10)assert(v[i]>=f.x*2-1e-6&&v[i]<=(f.x+f.w)*2+1e-6&&v[i+2]>=f.z*2-1e-6&&v[i+2]<=(f.z+f.h)*2+1e-6,id+' '+part+' '+rot);
}
for(const f of ['index.html','park-sw.js'])assert(!fs.readFileSync(path.join(dir,f),'utf8').includes('audit-ride-boxes.cjs'));
console.log('Ride box audit: registered ride coverage, analytical extrema, static/motion evidence and browser isolation.');
