'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model');
const T=require('../games/gpt-theme-park/track');
const V=require('../games/gpt-theme-park/visitors');
const R=require('../games/gpt-theme-park/rides');

const water={start:20,end:24,corners:[{x:1,z:-1},{x:3,z:-1},{x:3,z:1},{x:1,z:1}],minX:1,maxX:3,minZ:-1,maxZ:1};
assert.deepEqual(T.bankSpans({x:0,z:0},{x:4,z:0},{start:0,end:4},[water]),[[0,.25],[.75,1]]);
assert.deepEqual(T.bankSpans({x:0,z:0},{x:4,z:0},{start:19,end:20},[water]),[[0,1]],'adjacent banks stay intact');

const s=M.defaults();
assert(!M.place(s,'splash',14,0).ok,'station needs room for both sockets');
const {build}=M.place(s,'splash',14,29);
const def=M.items.splash;
const launch=T.anchors(build,def).launch;
const point=(x,z)=>({x,z});
const add=(x,z)=>M.addTrack(s,build,point(x,z));
const paving=(x,z,X,Z)=>M.placePaths(s,'garden',point(x,z),point(X,Z));
assert.deepEqual(launch,point(15,28));
assert.deepEqual(T.anchors({x:14,z:29,rot:1},def).launch,point(18,30));
assert(!M.place(s,'tree',launch.x,launch.z).ok);
assert(!paving(14,28,16,28).ok);
assert(!add(18,28).ok,'cannot close directly from starter');
assert(M.place(s,'tree',15,24).ok);
assert(!add(15,23).ok,'the entire span checks obstructions');
assert(M.remove(s,15,24));
assert(add(15,23).ok);
assert.deepEqual(M.normalize(structuredClone(s)),s,'draft survives load');
assert(M.undoTrack(build));
assert.deepEqual(build.route.points,[]);
assert(!M.undoTrack(build));
assert(add(15,23).ok);
assert(add(22,23).ok);
assert(add(22,20).ok);
assert(add(18,20).ok);
assert(add(18,27).ok,'a flat perpendicular self-crossing is allowed');
assert(add(18,28).ok,'the crossing can be saved as part of a completed circuit');
assert.deepEqual(M.normalize(structuredClone(s)),s);
build.route={points:build.route.points.slice(0,-2),complete:false};
assert(M.undoTrack(build));
assert(M.undoTrack(build));
assert(M.undoTrack(build));
assert(add(18,23).ok);
assert(add(18,28).ok);
assert(build.route.complete);
assert(!M.undoTrack(build));
const line=T.route(build,def);
assert(line.points.length>25,'curves are sampled');
assert.deepEqual(T.pose(line,0),T.pose(line,1),'boat returns to the same dock and heading');
assert(!M.place(s,'bench',15,25).ok);

assert(paving(12,25,17,25).ok);
const tunnel=M.underpasses(s.builds);
const crossing=M.tileKey(point(15,25));
const ramp=M.tileKey(point(14,25));
assert(tunnel.depth.get(crossing)<-2);
assert.deepEqual(tunnel.tilePlan.get(ramp).sides,[0,M.tunnelEdge(0,tunnel.depth.get(crossing)),0,0]);
assert(V.graph(s.builds).neighbors(ramp).includes(crossing));
assert.deepEqual(M.normalize(structuredClone(s)),s,'completed circuit and later paving survive load');

assert(paving(18,33,18,39).ok);
assert(paving(15,36,17,36).ok);
assert(M.placeQueue(s,point(15,33),point(15,35)).ok);
const sim=V.create({random:()=>.53,cap:20});
sim.updateNetwork(s.builds);
const ride=sim.rides.rides.get(M.ownerKey(build));
assert(ride.ready);
assert.equal(ride.def.slots.length,4);
let full=false;
for(let i=0;i<1600&&!ride.cycles;i++){
 sim.tick(.1);
 if(ride.phase==='running'){
  assert.equal(ride.riders.length,4);
  const pose=R.trackPose(ride);
  assert.equal(pose.y,.34);
  assert.equal(new Set(ride.riders.map(g=>g.seat)).size,4);
  assert(ride.riders.every(g=>Math.hypot(g.x-pose.x,g.z-pose.z)<.6));
  full=true;
 }
}
assert(full&&ride.cycles===1,'four guests board, ride and return');
assert(ride.revenue>=24&&ride.revenue%6===0);
console.log('Splash Ride: track validation, rotations, undo, saves, tunnel slopes and four-seat dispatch passed.');
