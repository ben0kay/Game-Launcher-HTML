'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const C=require(root+'simulation/security/cameras.js');
const items={office:{securityOffice:{cameraCapacity:2}},camera:{securityCamera:{radius:12,deterrence:.75,viewHeight:3.025,viewPitch:-.28,viewOffset:.84,viewAspect:16/9,scanHoldSeconds:5,scanTurnSeconds:1,scanStepDegrees:90}}};
const M={items,TILE:2,ownerKey:b=>b.x+':'+b.z,tileKey:p=>p.x+':'+p.z,inside:(x,z)=>x>=0&&z>=0,operationalAvailable:b=>!b.closed&&!b.completesAt};
const o={id:'office',x:1,z:1},p={id:'office',x:5,z:5},a={id:'camera',x:10,z:10,rot:0},b={id:'camera',x:11,z:10,rot:1},c={id:'camera',x:12,z:10,rot:2};
const offices={info:b=>b?{capacity:2,available:!b.closed}:null};
let channel;const cameras=C.create(M,offices,{registerCategory:c=>channel=c});
const builds=[o,p,a,b,c];cameras.sync(builds);
assert.equal(cameras.info(a).status,'Unassigned');
assert(cameras.assign(a,o).ok);assert(cameras.assign(b,o).ok);assert(!cameras.assign(c,o).ok);
assert(cameras.assign(c,p).ok);assert.equal(cameras.assigned(o),2);
let out={};channel.query(10,10,out);assert.deepEqual(out,{detection:true,deterrence:.75});
channel.query(100,100,out);assert.deepEqual(out,{detection:false,deterrence:0});
assert.equal(cameras.camerasFor(o).length,2);
o.closed=true;cameras.sample();assert.equal(cameras.active(o),0);assert.equal(cameras.assigned(o),2);assert.equal(a.securityOfficeKey,'1:1');
o.closed=false;cameras.sample();assert.equal(cameras.active(o),2);
a.completesAt=123;cameras.sample();assert(!cameras.info(a).active);delete a.completesAt;cameras.sample();
const moved={...o,x:3,z:4};C.remapOffice([a,b,c],o,moved,items,M.ownerKey);assert.equal(a.securityOfficeKey,'3:4');
const copy={id:'camera'};C.copyLink(copy,a,items);assert.equal(copy.securityOfficeKey,'3:4');
C.clearRemoved([a,b,c],[moved],items,M.ownerKey);assert.equal(a.securityOfficeKey,undefined);assert.equal(c.securityOfficeKey,'5:5');
C.sanitize([c],items,M.ownerKey);assert.equal(c.securityOfficeKey,undefined);
const model=require(root+'model.js'),def=model.items.security_camera;
assert.deepEqual([def.w,def.h,def.cost,def.utilities.electricityKw,def.securityCamera.radius],[1,1,250,.1,12]);
assert.equal(def.securityCamera.deterrence,.75,'base CCTV deterrence comes from the asset catalogue');
const geo=require(root+'assets/models/geometry.js'),verts=[];
require(root+'assets/models/facilities.js').create(geo.create(()=>verts),model).models.security_camera.build({x:0,z:0});
assert(verts.length&&verts.every(Number.isFinite));
assert.equal(def.height,4.08);assert.equal(def.securityCamera.viewHeight,3.63);
let top=0;for(let i=1;i<verts.length;i+=10)top=Math.max(top,verts[i]);
assert(Math.abs(top-def.height)<1e-6,'CCTV artwork matches the declared height');
for(let i=0;i<verts.length;i+=10){assert(Math.abs(verts[i])<=1.000001);assert(verts[i+1]>=0&&verts[i+1]<=def.height+1e-6);assert(Math.abs(verts[i+2])<=1.000001);}
const Optics=require(root+'rendering/pov/perspective-camera.js');
const config=items.camera.securityCamera;
let seconds=0;
const cam={id:'camera',x:20,z:20,rot:0,securityOfficeKey:'1:1'};
const sectorService=C.create(M,offices,{registerCategory:c=>channel=c},{clock:()=>seconds,phaseOffset:()=>0});
sectorService.sync([o,cam]);
function query(x,z){const result={};channel.query(x,z,result);return result;}
assert(query(20,24).detection);assert(!query(24,20).detection);
assert.equal(query(24,20).deterrence,.75);
seconds=5.5;assert(Math.abs(sectorService.feedPose(cam).heading-Math.PI/4)<1e-8);assert(query(23,23).detection);
seconds=6;assert(query(24,20).detection);assert(!query(20,24).detection);
seconds=12;assert(query(20,16).detection);
seconds=18;assert(query(16,20).detection);
seconds=24;assert(query(20,24).detection);
assert.equal(sectorService.feedPose(cam).fov,Optics.defaultVerticalFov);
assert(Math.abs(C.scanHeading({...cam,rot:1},config,0)+Math.PI/2)<1e-8);
assert.notEqual(C.offsetFor(cam,config),C.offsetFor({...cam,x:21},config));
for(const [fov,expected] of [[35,false],[95,true]]){
 const adjusted={...M,items:{...items,camera:{securityCamera:{...config,viewFov:fov}}}};
 const service=C.create(adjusted,offices,{registerCategory:c=>channel=c},{clock:()=>0,phaseOffset:()=>0});
 service.sync([o,cam]);assert.equal(query(23,24).detection,expected);
 assert.equal(service.feedPose(cam).fov,fov);
}
// Exercise the actual CCTV category together with the migrated moving guard.
const Coverage=require(root+'simulation/security/coverage.js');
const {policy}=require(root+'simulation/security/definitions.js');
const combined=Coverage.create(model,policy);
const liveCameras=C.create(M,offices,combined,{clock:()=>0,phaseOffset:()=>0});
liveCameras.sync([o,cam]);
const key=(x,z)=>model.tileKey({x,z});
const guard={id:'staff:guard',roleId:'security',node:key(24,20)};
combined.updateGuard(guard);
assert.deepEqual(combined.query(key(24,20)).channels,{
 guards:{detection:true,deterrence:.8},cctv:{detection:false,deterrence:.75}
});
assert.equal(combined.multiplier(key(24,20)),(1-.8)*(1-.75));
guard.node=key(39,39);
combined.updateGuard(guard);
assert.equal(combined.query(key(20,24)).detected,true);
assert.equal(combined.query(key(24,20)).detected,false);
assert.equal(combined.multiplier(key(24,20)),1-.75);
console.log('SEC-02B/B.1: manual links, capacity, radial deterrence, directional rotation, configurable FOV, offline state, relocation/removal and geometry passed.');
