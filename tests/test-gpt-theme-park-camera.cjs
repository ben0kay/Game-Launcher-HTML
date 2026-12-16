'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),Camera=require('../games/gpt-theme-park/rendering/camera.js');
const near=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' != '+b);
for(const [w,h] of [[1024,768],[390,844],[800,800]]){
 const canvas={clientWidth:w,clientHeight:h,getBoundingClientRect:()=>({left:13,top:27,width:w,height:h})};
 const C=Camera.create(canvas,M);
 const center=()=>C.pick(13+w/2,27+h/2);
 const frame=(menu)=>{const calls=[],gl={uniform4f:(...a)=>calls.push(a),uniform3f:(...a)=>calls.push(a),uniform2f:(...a)=>calls.push(a)},loc=Object.fromEntries(['uRight','uUp','uForward','uCenter','uScale','uOffset','uClip'].map(k=>[k,k]));C.applyProjection(gl,loc,menu,w,h);return Object.fromEntries(calls.map(([key,...a])=>[key,a]))};
 const initial=frame(false);assert.deepEqual(initial.uClip,[.0009,0,0,1]);assert.deepEqual(initial.uCenter,[40,0,42]);near(initial.uScale[1],1/45);
 assert.deepEqual(frame(true).uCenter,[14,2,14]);near(frame(true).uScale[1],1/Math.max(w/h>1.15?21:19,23/(w/h)));
 for(let i=0;i<4;i++){C.rotate(Math.PI/2);C.pan(31,-17);C.zoom(.85);for(const [x,z] of [[0,0],[40,40],[-8,23]]){const p=C.project(x,0,z),q=C.pick(p.x,p.y);near(q.x,x);near(q.z,z);}}
 const b={id:'carousel',x:10,z:10,rot:1},p=C.project(24,2,24);assert.equal(C.hitStructure(p.x,p.y,[b]),b);
 C.focusAt(22,55);assert(C.focusing());C.pan(0,0);assert(!C.focusing());
 C.focusAt(18,30);for(let i=0;i<120;i++)C.stepFocus(1/60);assert(!C.focusing());near(center().x,18);near(center().z,30);
 C.focusAt(9,11,false);assert.deepEqual(center(),{x:9,z:11});assert(!C.focusAt(NaN,0));
 C.zoom(.00001);assert.equal(C.span,7);C.zoom(1e6);near(C.span,Math.max(420,Math.hypot(M.LAND.maxX-M.LAND.minX,M.LAND.maxZ-M.LAND.minZ)/2)*Math.max(1,1/(w/h)));
 C.overview();near(center().x,(M.LAND.minX+M.LAND.maxX)/2);near(center().z,(M.LAND.minZ+M.LAND.maxZ)/2);
 C.entrance();near(center().x,40);near(center().z,70);C.fit();near(center().x,40);near(center().z,M.FRONTAGE.roadNear/2);
}
console.log('Camera projection, title framing, focus, rotation, pan, zoom, picking and overview passed.');

 // Half logarithmic sensitivity keeps inverse zoom gestures symmetric.
 {
  const camera=Camera.create({clientWidth:1024,clientHeight:768},M),before=camera.span;
  camera.zoom(.81);near(camera.span,before*.9);camera.zoom(1/.81);near(camera.span,before);
  const b=camera.crowdBillboard(768);near(Math.hypot(b.rx,b.rz),1);near(Math.hypot(b.ux,b.uy,b.uz),1);near(b.rx*b.ux+b.rz*b.uz,0);
 }
 console.log('RED-CROWD: half zoom sensitivity and orthographic billboard axes passed.');

 // Magnification is relative to the closest existing camera span, not a
 // device-dependent guessed percentage or a separate camera state.
 {
  const c=Camera.create({clientWidth:2552,clientHeight:922},M);
  near(c.getZoomPercent(),700/45);c.zoom(.00001);near(c.getZoomPercent(),100);
  c.overview();near(c.getZoomPercent(),700/c.span);assert(c.getZoomPercent()<4);
 }
 console.log('Camera zoom readout matches authoritative span and closest/overview limits.');
