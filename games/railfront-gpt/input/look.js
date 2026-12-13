'use strict';
(function(R){
 function attach(canvas,camera,settings,wake,status,active=()=>true){
  let dragging=false;
  canvas.addEventListener('click',()=>{if(!active()||document.pointerLockElement===canvas||!canvas.requestPointerLock)return;try{const p=canvas.requestPointerLock();p?.catch(()=>status('Pointer lock denied — drag to look.'));}catch{status('Drag to look.');}});
  canvas.addEventListener('pointerdown',e=>{if(active()&&e.button===0){dragging=true;canvas.setPointerCapture?.(e.pointerId);}});
  const end=()=>{dragging=false;};
  canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
  window.addEventListener('blur',end);
  document.addEventListener('mousemove',e=>{if(!active()||(document.pointerLockElement!==canvas&&!dragging))return;R.camera.look(camera,e.movementX,e.movementY,settings.invert);wake();});
  document.addEventListener('pointerlockchange',()=>{end();status(document.pointerLockElement===canvas?'Mouse look · Esc to release':'Click cab to capture mouse · drag to look');});
  document.addEventListener('pointerlockerror',()=>status('Pointer lock denied — drag to look.'));
  document.addEventListener('keydown',e=>{if(active()&&e.code==='KeyR'&&!e.target?.matches?.('input,select,textarea,button')){camera.yaw=0;camera.pitch=-.045;wake();}});
  return {release(){end();if(document.pointerLockElement===canvas)document.exitPointerLock?.();}};
 }
 R.input={attach};
})(globalThis.Rail);
