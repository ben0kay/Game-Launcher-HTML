'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const {cursorCameraResponse:c}=await import('../games/tank-warfare/src/rendering/camera-response.mjs');
 const {createTrackPath,createTrackRing}=await import('../games/tank-warfare/src/vehicle/track-path.mjs');
 assert(c(0,1).elevation<0);assert(c(0,-1).elevation>0);assert(c(1,.18).yaw<0);assert.equal(c(0,.18).elevation,0);
 const points=[],p=createTrackPath(x=>points.push(x));p.update({x:0,z:0,yaw:0});
 for(let i=1;i<=100;i++)p.update({x:0,z:i*.1,yaw:0});
 assert.equal(points.length,36);assert(points.every(x=>Math.abs(Math.abs(x.x)-1.53)<1e-8));
 let n=points.length;p.update({x:0,z:10,yaw:0});assert.equal(points.length,n);
 for(let i=1;i<=50;i++)p.update({x:0,z:10-i*.1,yaw:0});assert(points.length>n);n=points.length;
 for(let i=1;i<=60;i++)p.update({x:0,z:5,yaw:i*Math.PI/60});assert(points.length>n);n=points.length;
 p.update({x:100,z:100,yaw:0});assert.equal(points.length,n);p.reset();p.update({x:0,z:0,yaw:0});assert.equal(points.length,n);
 const r=createTrackRing(3);assert.deepEqual([r.push(),r.push(),r.push(),r.push()],[0,1,2,0]);assert.equal(r.count(),3);r.reset();assert.equal(r.count(),0);assert.equal(r.push(),0);
 console.log('Tank Warfare cursor camera and tread sampling passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});
