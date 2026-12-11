'use strict';
const assert=require('node:assert/strict'),M=require('../gps/route-matcher.js');
const xy=(x,y)=>[x/111195,y/111195];
function route(points){let total=0;const segments=[];for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!len)continue;segments.push({a:xy(...a),b:xy(...b),len,start:total,bearing:(Math.atan2(b[0]-a[0],b[1]-a[1])*180/Math.PI+360)%360});total+=len}return {segments,total}}
function tick(s,r,x,y,t,course=90,speed=10,accuracy=8,progress=0,stale=false){return M.matchFix(s,r.segments,r.total,{point:xy(x,y),time:t,course,speed,accuracy,stale},progress)}
const straight=route([[0,0],[100,0],[500,0],[1000,0]]);
let s=M.create(),a=tick(s,straight,10,4,1000),b=tick(s,straight,20,4,2000);assert.equal(a.status,'on-route');assert(!a.snap);assert(b.snap);assert(Math.abs(b.match.along-20)<.1);assert(Math.abs(b.match.point[1])<1e-9);
let bad=tick(s,straight,30,3,3000,90,10,65);assert.equal(bad.status,'low-accuracy');assert(!bad.snap);
assert.equal(tick(s,straight,30,3,4000,90,10,8,0,true).status,'stale');
s=M.create();tick(s,straight,10,0,1000);tick(s,straight,20,0,2000);assert.equal(tick(s,straight,30,100,3000).status,'checking');assert.equal(tick(s,straight,40,100,5000).status,'checking');assert.equal(tick(s,straight,50,100,7000).status,'off-route');assert(!tick(s,straight,60,100,8000).snap);
s=M.create();tick(s,straight,10,0,1000);tick(s,straight,20,0,2000);assert.notEqual(tick(s,straight,15,0,3000,270,10).status,'on-route');
const loop=route([[0,0],[100,0],[100,100],[0,100],[0,6],[100,6],[200,6]]);
s=M.create();tick(s,loop,10,0,1000);const local=tick(s,loop,20,5,2000);assert(local.match&&local.match.along<100,'must not jump to later parallel branch');
s=M.create();let recover=[];for(let i=0;i<5;i++)recover.push(tick(s,straight,800+i*10,0,1000+i*2000));assert(recover.slice(0,2).every(v=>!v.match));assert(recover.some(v=>v.recovered&&v.match.along>700));
s=M.create();tick(s,straight,10,0,1000);assert.equal(tick(s,straight,15,0,2000,null,0,8).status,'on-route');
const anti={a:[179.999,0],b:[-179.999,0],start:0,len:222.39,bearing:90};const p=M.project(anti,[180,0],0,222.39);assert(p.gap<1&&Math.abs(p.along-111.195)<1);
console.log('GPS route matcher: snap, accuracy/stale rejection, off-route confirmation, heading, parallel branches, recovery, stationary and antimeridian checks passed');
