'use strict';
(function(F){
function connect(canvas,callbacks){
 const keys=new Set(),touch=matchMedia('(pointer:coarse)').matches,valid=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight']);
 let drag=null,wasLocked=false;const locked=()=>document.pointerLockElement===canvas;
 function reset(){keys.clear();drag=null;}
 function lock(){if(touch||!canvas.requestPointerLock)return;try{const p=canvas.requestPointerLock();if(p?.catch)p.catch(()=>callbacks.hint(false));}catch(e){callbacks.hint(false);}}
 document.addEventListener('pointerlockchange',()=>{const now=locked(),lost=wasLocked&&!now;wasLocked=now;callbacks.hint(now);if(lost&&callbacks.active())callbacks.pause();});
 document.addEventListener('pointerlockerror',()=>callbacks.hint(false));
 document.addEventListener('keydown',e=>{if(!callbacks.active())return;if(e.code==='Escape'){callbacks.pause();return;}if(valid.has(e.code)){e.preventDefault();keys.add(e.code);}});
 document.addEventListener('keyup',e=>keys.delete(e.code));
 window.addEventListener('blur',()=>{reset();if(callbacks.active())callbacks.pause();});
 document.addEventListener('mousemove',e=>{if(callbacks.active()&&locked())callbacks.look(e.movementX,e.movementY);});
 canvas.addEventListener('pointerdown',e=>{
  if(!callbacks.active()||locked()||drag)return;if(!touch)lock();drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  try{canvas.setPointerCapture(e.pointerId);}catch{}
 });
 canvas.addEventListener('pointermove',e=>{if(callbacks.active()&&drag?.id===e.pointerId&&!locked()){callbacks.look(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY;}});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{if(drag?.id===e.pointerId)drag=null;});
 for(const b of document.querySelectorAll('[data-key]')){
  b.addEventListener('pointerdown',e=>{if(!callbacks.active())return;e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>keys.delete(b.dataset.key));
 }
 function release(){reset();if(locked())document.exitPointerLock();}
 return {keys,touch,lock,release,reset,locked};
}
F.controls={connect};
})(globalThis.Frost);
