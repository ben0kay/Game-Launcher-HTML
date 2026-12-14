'use strict';
(function(B){
function connect(canvas,cb){
 const keys=new Set(),allowed=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','ControlRight']);
 const locked=()=>document.pointerLockElement===canvas;let drag=null,wasLocked=false;
 function reset(){keys.clear();drag=null;}
 function lock(){try{const request=canvas.requestPointerLock?.();request?.catch?.(()=>cb.hint(false));}catch{cb.hint(false);}}
 function release(){reset();if(locked())document.exitPointerLock?.();}
 document.addEventListener('keydown',e=>{if(!cb.active())return;if(e.code==='Escape'){e.preventDefault();cb.pause();}else if(e.code==='KeyR'&&!e.repeat){e.preventDefault();cb.reload();}else if(allowed.has(e.code)){e.preventDefault();if(!keys.has(e.code)){keys.add(e.code);cb.wake();}}});
 document.addEventListener('keyup',e=>{if(keys.delete(e.code)&&cb.active())cb.wake();});
 document.addEventListener('pointerlockchange',()=>{const now=locked();const lost=wasLocked&&!now;wasLocked=now;drag=null;if(now&&!cb.active()){document.exitPointerLock?.();return;}cb.hint(now);if(lost&&cb.active())cb.pause();});
 document.addEventListener('pointerlockerror',()=>cb.hint(false));
 document.addEventListener('mousemove',e=>{if(cb.active()&&locked())cb.look(e.movementX,e.movementY);});
 canvas.addEventListener('pointerdown',e=>{if(!cb.active()||e.button!==0||e.pointerType==='touch')return;if(locked()){cb.fire();return;}drag={id:e.pointerId,x:e.clientX,y:e.clientY,distance:0};try{canvas.setPointerCapture(e.pointerId);}catch{}});
 canvas.addEventListener('pointermove',e=>{if(!cb.active()||locked()||drag?.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.distance+=Math.hypot(dx,dy);cb.look(dx,dy);});
 canvas.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId)return;const tap=drag.distance<4;drag=null;if(tap&&cb.active()&&!locked()){cb.fire();lock();}});
 for(const event of ['pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{drag=null;});
 window.addEventListener('blur',()=>{reset();if(cb.active())cb.pause();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&cb.active())cb.pause();});
 return {keys,lock,release};
}
B.controls={connect};
})(Blacksite);
