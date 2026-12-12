'use strict';
const assert=require('node:assert/strict');
const T=require('../games/gpt-theme-park/track-core.js');
const C=require('../games/gpt-theme-park/coaster.js');
const near=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' != '+b);
const fixture=[{"x":25.599999999999994,"y":1.25,"z":44.5,"forward":[1,0,-6.198022357803521e-16],"side":[6.198022357803521e-16,0,1],"up":[0,1,0]},{"x":33.23980462822347,"y":2.612040512712151,"z":43.32914460279737,"forward":[0.47525881489638255,0.6442541265599241,-0.5992208935557867],"side":[0.7837482858516485,-0.0004968976852660871,0.6210783988493669],"up":[-0.39983456990096405,0.7648113319657339,0.5051692223492158]},{"x":33.99891085139478,"y":6.172038311530678,"z":38.787103794125805,"forward":[-0.003651798857723768,0.5260728219444666,-0.8504316847204649],"side":[0.9999908188771828,0.000014433970512658169,-0.004285084946838881],"up":[0.0022419916243949997,0.8504395250710339,0.5260680447152346]},{"x":24.57305159286503,"y":3.8131053448951526,"z":29.405422633233854,"forward":[-0.4295198521037253,0.8976350215118803,0.09881328252902073],"side":[-0.042634774376684226,0.08914225226251234,-0.9951059917794768],"up":[0.9020504268956605,0.4316306604226961,0.00001790039321816067]},{"x":19.155240185278085,"y":2.4567853389149183,"z":31.068420079744687,"forward":[-0.988323450150135,0.1476607047807465,0.03759087850778317],"side":[-0.03800752705422587,-8.764778366276991e-8,-0.999277452906456],"up":[0.14755400967291932,0.9890380762456243,-0.00561230485616023]},{"x":25.599999999999994,"y":1.25,"z":44.5,"forward":[1,0,-6.198022357803521e-16],"side":[6.198022357803521e-16,0,1],"up":[0,1,0]}];
for(const [i,f] of [0,.125,.25,.5,.75,1].entries()){
 const pose=C.pose({x:6,z:12,rot:0},0,f),original=fixture[i];
 for(const k of ['x','y','z'])near(pose[k],original[k]);
 for(const k of ['forward','side','up'])pose[k].forEach((v,j)=>near(v,original[k][j]));
}
const pillars=[{"x":0,"y":1,"z":0,"yaw":0,"pitch":0},{"x":0,"y":4,"z":8,"yaw":1.5707963267948966,"pitch":0.2,"bank":0.3},{"x":8,"y":2,"z":8,"yaw":3.141592653589793,"pitch":0},{"x":8,"y":1,"z":0,"yaw":-1.5707963267948966,"pitch":0}];
const draft=T.pillarPath(pillars),points=T.pillarPath(pillars,{closed:true});
assert.equal(draft.length,73);assert.equal(points.length,96);
assert.deepEqual([draft[0].x,draft[0].y,draft[0].z],[0,1,0]);
near(draft[24].bank,.3);near(draft[24].y,4);
const a=T.createCircuit({points,width:16,depth:20,cars:2,carSpacing:2,speeds:{flat:3}});
const faster=T.createCircuit({points,width:16,depth:20,speeds:{flat:10,uphill:10,downhill:10}});
assert(faster.nominalDuration<a.nominalDuration);
assert(a.length>0);near(a.progress(1),a.length);
for(let rot=0;rot<4;rot++)for(let i=0;i<=256;i++){
 const b={x:4,z:7,rot},p=a.pose(b,1,i/256);
 for(const v of [p.forward,p.side,p.up])near(Math.hypot(...v),1);
 near(p.forward.reduce((sum,v,j)=>sum+v*p.side[j],0),0);
 const seat=a.passenger(b,{car:1,forward:0,lateral:0,y:0},i/256);
 near(p.x,seat.x);near(p.y,seat.y);near(p.z,seat.z);
}
near(a.pose({x:0,z:0,rot:1},0,0).x,10);
near(a.pose({x:0,z:0,rot:1},0,0).z,8);
assert.throws(()=>T.pillarSegment(pillars[0],pillars[0]));
assert.throws(()=>T.createCircuit({points:[...points,points[0]]}));
assert.throws(()=>T.createCircuit({points,station:-1}));
console.log('Track Core: Skyloop reference poses, custom pillars, speed, frames, rotated footprint and invalid inputs passed.');
