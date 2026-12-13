'use strict';
const assert=require('node:assert/strict');
const T=require('../games/gpt-theme-park/simulation/tracks/track-core.js');
const C=require('../games/gpt-theme-park/assets/tracks/coaster.js');
const near=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' != '+b);
const fixture=[{"x":25.599999999999994,"y":1.25,"z":44.5,"forward":[1,0,-6.198022357803521e-16],"side":[6.198022357803521e-16,0,1],"up":[0,1,0]},{"x":33.52697899508962,"y":3.7962538098191496,"z":42.88096813214061,"forward":[0.27329026058146166,0.798228997319019,-0.536789438523515],"side":[0.8912285823744596,-0.00012637638698200388,0.4535544046614694],"up":[-0.3619724401527386,0.6023540917666971,0.7114390351265453]},{"x":33.99763875659031,"y":9.421976225173214,"z":38.35706806047138,"forward":[-0.004393024007810603,0.724600898107323,-0.6891547284914527],"side":[0.9999796985211725,0.0000022528729630177127,-0.006372012274757045],"up":[0.004615613238984686,0.6891687300342244,0.7245861975344567]},{"x":24.549057456760202,"y":4.364683511444053,"z":29.7830458390427,"forward":[-0.3450848298883746,0.9253957610591625,0.1567135782076489],"side":[-0.054769543485094746,0.14683134169416584,-0.987644092880996],"up":[0.9369721219371181,0.34940412491844514,-0.000014234805439133913]},{"x":20.233308763995474,"y":2.747241931310749,"z":32.02484065101266,"forward":[-0.9462596692321705,0.2436032461267255,-0.21272070153406625],"side":[0.21932783261704164,-5.315580980572945e-7,-0.975651219360294],"up":[0.23767191719707706,0.969874970538079,0.0534284689994604]},{"x":25.599999999999994,"y":1.25,"z":44.5,"forward":[1,0,-6.198022357803521e-16],"side":[6.198022357803521e-16,0,1],"up":[0,1,0]}];
for(const [i,f] of [0,.125,.25,.5,.75,1].entries()){
 const pose=C.pose({x:6,z:12,rot:0},0,f),original=fixture[i];
 for(const k of ['x','y','z'])near(pose[k],original[k]);
 for(const k of ['forward','side','up'])pose[k].forEach((v,j)=>near(v,original[k][j]));
}
// The thrill pass changes only the preset, not its station or footprint.
assert(Math.max(...C.samples.map(p=>p.y))>12);
assert(C.samples.every(p=>Math.abs(p.x)<11.5&&Math.abs(p.z)<11.5));
assert(C.length>90);
assert.equal(C.cars,3);
near(C.localPose(0,0).y,1.25);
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
