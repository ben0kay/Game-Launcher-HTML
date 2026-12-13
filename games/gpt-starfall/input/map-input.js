'use strict';
// Pointer gestures are independent of terrain generation and rendering.
(function(root){
function attach(canvas,camera,renderer,onPick){
 const abort=new AbortController(),opts={signal:abort.signal},points=new Map();let moved=false,start=null;
 const local=e=>{const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};};
 const pair=()=>{const [a,b]=points.values();return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};};
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;const p=local(e);if(!points.size){start=p;moved=false;}points.set(e.pointerId,p);if(points.size>1)moved=true;canvas.setPointerCapture(e.pointerId);},opts);
 canvas.addEventListener('pointermove',e=>{if(!points.has(e.pointerId))return;const old=points.get(e.pointerId),p=local(e),before=points.size===2?pair():null;points.set(e.pointerId,p);
 if(points.size===1){if(!moved&&Math.hypot(p.x-start.x,p.y-start.y)>5){moved=true;camera.pan(p.x-start.x,p.y-start.y);}else if(moved)camera.pan(p.x-old.x,p.y-old.y);}
 else if(points.size===2){const after=pair();if(before.d>0)camera.zoom(after.d/before.d,before.x,before.y);camera.pan(after.x-before.x,after.y-before.y);}renderer.invalidate();},opts);
 function end(e){if(!points.has(e.pointerId))return;const p=local(e);if(e.type==='pointerup'&&points.size===1&&!moved&&Math.hypot(p.x-start.x,p.y-start.y)<=5){const q=renderer.pick(p.x,p.y);onPick(q?.x,q?.y);}points.delete(e.pointerId);}
 canvas.addEventListener('pointerup',end,opts);canvas.addEventListener('pointercancel',end,opts);canvas.addEventListener('lostpointercapture',end,opts);
 canvas.addEventListener('wheel',e=>{e.preventDefault();const p=local(e);camera.zoom(Math.exp(-e.deltaY*.0015),p.x,p.y);renderer.invalidate();},{passive:false,signal:abort.signal});
 canvas.addEventListener('keydown',e=>{const step=40;const d={ArrowLeft:[step,0],ArrowRight:[-step,0],ArrowUp:[0,step],ArrowDown:[0,-step]}[e.key];if(d){camera.pan(...d);e.preventDefault();}else if(e.key==='+'||e.key==='=')camera.zoom(1.2);else if(e.key==='-')camera.zoom(1/1.2);else return;renderer.invalidate();},opts);
 return ()=>abort.abort();
}
root.StarfallMapInput={attach};
})(globalThis);
