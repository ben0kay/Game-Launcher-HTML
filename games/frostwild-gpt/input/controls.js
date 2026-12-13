'use strict';
(function(F){
function connect(canvas,callbacks){
 const keys=new Set(),valid=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight']);
 let drag=null,wasLocked=false;const locked=()=>document.pointerLockElement===canvas;
 function reset(){keys.clear();drag=null;}
 function lock(){if(!canvas.requestPointerLock)return;try{const p=canvas.requestPointerLock();if(p?.catch)p.catch(()=>callbacks.hint(false));}catch(e){callbacks.hint(false);}}
 document.addEventListener('pointerlockchange',()=>{const now=locked(),lost=wasLocked&&!now;wasLocked=now;callbacks.hint(now);if(lost&&callbacks.active())callbacks.pause();});
 document.addEventListener('pointerlockerror',()=>callbacks.hint(false));
 document.addEventListener('keydown',e=>{if(e.code==='KeyM'&&!e.repeat){e.preventDefault();callbacks.map();return;}if(!callbacks.active())return;if(e.code==='Escape'){callbacks.pause();return;}if(/^Digit[1-8]$/.test(e.code)){e.preventDefault();if(!e.repeat)callbacks.select(Number(e.code.slice(-1))-1);return;}if(valid.has(e.code)){e.preventDefault();keys.add(e.code);}});
 document.addEventListener('keyup',e=>keys.delete(e.code));
 window.addEventListener('blur',()=>{reset();if(callbacks.active())callbacks.pause();});
 document.addEventListener('mousemove',e=>{if(callbacks.active()&&locked())callbacks.look(e.movementX,e.movementY);});
 canvas.addEventListener('pointerdown',e=>{
  if(!callbacks.active()||e.pointerType==='touch')return;
  if(e.button===1){e.preventDefault();callbacks.attack('secondary');return;}
  if(e.button!==0)return;
  if(locked()){e.preventDefault();callbacks.attack('primary');return;}
  if(drag)return;lock();drag={id:e.pointerId,x:e.clientX,y:e.clientY,distance:0};
  try{canvas.setPointerCapture(e.pointerId);}catch{}
 });
 canvas.addEventListener('pointermove',e=>{if(callbacks.active()&&drag?.id===e.pointerId&&!locked()){drag.distance+=Math.hypot(e.clientX-drag.x,e.clientY-drag.y);callbacks.look(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY;}});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{if(drag?.id===e.pointerId){if(event==='pointerup'&&callbacks.active()&&!locked()&&drag.distance<5)callbacks.attack('primary');drag=null;}});

 canvas.addEventListener('auxclick',e=>{if(e.button===1)e.preventDefault();});
 function release(){reset();if(locked())document.exitPointerLock();}
 return {keys,lock,release,reset,locked};
}
F.controls={connect};
})(globalThis.Frost);
