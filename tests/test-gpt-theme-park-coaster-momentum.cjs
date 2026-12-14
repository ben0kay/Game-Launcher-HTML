'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/simulation/tracks/';
const T=require(root+'track-core.js'),P=require(root+'profiles.js');
const motion=P.drafts.get('custom_steel_coaster').trainMotion;
const points=[[0,4,0],[15,4,0],[25,12,0],[35,32,0],[42,32,0],[50,4,0],[80,4,0],[100,4,0],[100,4,40],[0,4,40],[0,4,15]].map(([x,y,z])=>({x,y,z}));
const zone={before:6,after:6,speed:1.8};
const build=speeds=>T.createCircuit({points,cars:3,carSpacing:2.65,speeds:{...speeds,steps:2048},stationZone:zone});
const c=build(motion),legacy=build({...motion,momentum:false,downhill:7.5});
const speedAt=(c,d)=>{
 let lo=0,hi=1;
 for(let i=0;i<40;i++){const mid=(lo+hi)/2;if(c.progress(mid)<d)lo=mid;else hi=mid}
 const f=(lo+hi)/2,h=1e-6;
 return (c.progress(Math.min(1,f+h))-c.progress(Math.max(0,f-h)))/((Math.min(1,f+h)-Math.max(0,f-h))*c.nominalDuration);
};
const dropStart=c.distances[4],valley=c.distances[5],flatEnd=c.distances[6];
const peak=Math.max(...Array.from({length:100},(_,i)=>speedAt(c,dropStart+(valley-dropStart)*(i+.5)/100)));
const retained=speedAt(c,valley+4),flat=speedAt(c,flatEnd-1),oldPeak=Math.max(...Array.from({length:100},(_,i)=>speedAt(legacy,dropStart+(valley-dropStart)*(i+.5)/100)));
assert(peak>oldPeak*1.7&&peak<=22.00001);
assert(retained>motion.flat+3,'momentum retained after drop');
assert(flat<retained,'gradual deceleration on flat');
assert(speedAt(c,2)<=1.80001&&speedAt(c,c.length-2)<=1.80001,'station speed');
assert(speedAt(c,c.length-6.1)<=2.5,'anticipatory station braking');
assert.equal(c.progress(0),0);assert.equal(c.progress(1),c.length);
for(let i=1;i<=1000;i++)assert(c.progress(i/1000)>c.progress((i-1)/1000),'monotonic travel');
for(let car=0;car<3;car++){
 const a=c.localPose(car,0),b=c.localPose(car,1);
 assert(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<1e-7);
}
assert.throws(()=>build({...motion,acceleration:0}));
assert.equal(build({}).nominalDuration,build({momentum:false}).nominalDuration,'legacy default unchanged');
console.log('Coaster slope momentum: '+JSON.stringify({oldPeak,peak,retained,flat,stationExit:speedAt(c,2),stationArrival:speedAt(c,c.length-2),duration:c.nominalDuration,oldDuration:legacy.nominalDuration}));
