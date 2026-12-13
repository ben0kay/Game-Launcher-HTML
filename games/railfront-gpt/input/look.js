'use strict';
(function(R){
 function attach(canvas,camera,settings,wake,status){
  let dragging=false;
  canvas.addEventListener('click',()=>{if(document.pointerLockElement===canvas||!canvas.requestPointerLock)return;try{const p=canvas.requestPointerLock();p?.catch(()=>status('Pointer lock denied — drag to look.'));}catch{status('Drag to look.');}});
  canvas.addEventListener('pointerdown',e=>{if(e.button===0){dragging=true;canvas.setPointerCapture?.(e.pointerId);}});
  const end=()=>{dragging=false;};
  canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
  window.addEventListener('blur',end);
  document.addEventListener('mousemove',e=>{if(document.pointerLockElement!==canvas&&!dragging)return;R.camera.look(camera,e.movementX,e.movementY,settings.invert);wake();});
  document.addEventListener('pointerlockchange',()=>{end();status(document.pointerLockElement===canvas?'Mouse look · Esc to release':'Click cab to capture mouse · drag to look');});
  document.addEventListener('pointerlockerror',()=>status('Pointer lock denied — drag to look.'));
  document.addEventListener('keydown',e=>{if(e.code==='KeyR'&&!(e.target instanceof HTMLInputElement)){camera.yaw=0;camera.pitch=-.045;wake();}});
 }
 R.input={attach};
})(globalThis.Rail);
