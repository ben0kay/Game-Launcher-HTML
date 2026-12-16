'use strict';
const assert=require('node:assert/strict');
const Camera=require('../games/gpt-theme-park/rendering/pov/perspective-camera.js');
const FrameLoop=require('../games/gpt-theme-park/runtime/frame-loop.js');
const rect={left:0,top:0,width:800,height:600};
const camera=Camera.create({getBoundingClientRect:()=>rect},{minX:0,maxX:100,minZ:0,maxZ:100});
const pose={x:20,y:2,z:20,heading:0,scale:1,stage:'walking'};
const uniforms={};
const gl={uniform3f:(k,...v)=>uniforms[k]=v,uniform2f:(k,...v)=>uniforms[k]=v,uniform4f:(k,...v)=>uniforms[k]=v};
const loc=Object.fromEntries(['uRight','uUp','uForward','uCenter','uScale','uOffset','uClip'].map(k=>[k,k]));
function render(){camera.applyProjection(gl,loc,800,600);for(const v of Object.values(uniforms))assert(v.every(Number.isFinite));}
camera.follow(pose,1.5);render();
for(const angle of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
 const c=Math.cos(angle),s=Math.sin(angle),right=[c,0,s],up=[0,1,0],forward=[-s,0,c];
 const seat={...pose,stage:'riding',y:30,heading:-angle,rideBasis:{right,up,forward}};
 camera.follow(seat,1.5,.016);render();
 assert(uniforms.uRight.every((v,i)=>Math.abs(v+right[i])<1e-9));
 const point=[seat.x+forward[0]*5,seat.y+1.5,seat.z+forward[2]*5];
 const projected=camera.project(...point);
 assert(projected&&Math.abs(projected.x-400)<1e-7&&Math.abs(projected.y-300)<1e-7);
 assert(camera.sphereVisibility(800,600)(...point,.2));
 assert(Number.isFinite(camera.projectedHeight({...pose,x:point[0],y:point[1],z:point[2]},1)));
}
const tilted={right:[1,0,0],up:[0,.8,-.6],forward:[0,.6,.8]};
camera.follow({...pose,stage:'riding',rideBasis:tilted},1.5);render();
assert(Math.abs(uniforms.uCenter[1]-3.2)<1e-9);
assert(Math.abs(uniforms.uCenter[2]-19.1)<1e-9);
camera.freePose({...pose,pitch:0,basis:{side:[1,0,0],up:[0,1,0],forward:[0,0,1]}},1.5);render();
for(const rideBasis of [{up:[0,1,0],forward:[0,0,1]},{right:[NaN,0,0],up:[0,1,0],forward:[0,0,1]},{right:[0,0,0],up:[0,1,0],forward:[0,0,1]}]){
 camera.follow({...pose,stage:'riding',rideBasis},1.5);render();assert(uniforms.uUp[1]===1);
}
assert.equal(camera.follow({...pose,x:NaN},1.5),false);render();
camera.follow(pose,1.5);render();
assert(camera.project(20,3.5,25));
let pending=null,attempts=0;
const loop=FrameLoop.create({document:{hidden:false},phone:{matches:false},S:{available:true},getSettings:()=>({}),isInPark:()=>true,titleBlocked:()=>false,stopParkAudio:()=>{},frame:()=>{if(++attempts===1)throw Error('synthetic render fault');},requestAnimationFrame:fn=>{pending=fn;return 1;},cancelAnimationFrame:()=>{},setTimeout:()=>1,clearTimeout:()=>{}});
loop.invalidate();const first=pending;pending=null;
assert.throws(()=>first(100),/synthetic render fault/);
loop.invalidate();assert(pending,'POV exit can schedule recovery after failed frame');pending(116);
assert.equal(attempts,2);
console.log('Ride POV projection, fallback, unloading and frame recovery passed.');
