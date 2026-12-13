'use strict';
const assert=require('node:assert/strict'),W=require('../games/gpt-theme-park/simulation/visitors/walking-waypoints.js'),R=require('../games/gpt-theme-park/simulation/visitors/route-preview.js');
const center=k=>({x:(k%10+.5)*2,z:(Math.floor(k/10)+.5)*2});
const net={paths:new Set([0,1,2,11,12]),roots:[0],distance:[0,1,2],neighbors:k=>k===1?[0,2,11]:k===2?[1,12]:[]};
const w=W.create(center,2);net.preciseWaypoints=w.preciseNodes(net,[{entry:2,exit:12},{entry:null,exit:999}]);
assert.deepEqual([...net.preciseWaypoints],[0,2,12]);
const positions=new Set();
for(let id=1;id<=2000;id++){
 const g={id,target:1};
 const q=w.destination(g,net);positions.add(q.x.toFixed(3)+','+q.z.toFixed(3));
 assert(Math.abs(q.x-center(1).x)<=.650000001);assert(Math.abs(q.z-center(1).z)<=.650000001);
 assert.strictEqual(w.destination(g,net),q);assert.deepEqual(w.point(g,1,net),q);
 for(const key of [0,2,12])assert.deepEqual(w.point(g,key,net),center(key));
 assert.deepEqual(w.point(g,1,net,false),center(1));
 // Any straight segment between neighboring cardinal tiles stays within their union.
 const other=w.point(g,11,net);
 for(let t=0;t<=1;t+=.1){const x=q.x+(other.x-q.x)*t,z=q.z+(other.z-q.z)*t;assert(net.paths.has(Math.floor(x/2)+10*Math.floor(z/2)))}
 w.arrived(g);assert.notStrictEqual(w.destination(g,net),q);
 g.target=11;assert.deepEqual(w.destination(g,net),other);
 const changed={...net,preciseWaypoints:new Set([11])};assert.deepEqual(w.destination(g,changed),center(11));
}
assert(positions.size>1900);
const g={id:4,...center(0),node:0,target:1,stage:'wandering'};
const preview=R.read(g,net,{center,outside:10,departureLabels:{},waypoint:key=>w.point(g,key,net)});
assert.deepEqual(preview.points,[center(0),w.point(g,1,net)]);assert.equal(g.target,1);
assert.deepEqual(R.read(g,net,{center,outside:10,departureLabels:{}}).points,[center(0),center(1)]);
console.log('Walking waypoint spread, bounds, stable cache, access precision, path safety, and read-only preview passed.');
