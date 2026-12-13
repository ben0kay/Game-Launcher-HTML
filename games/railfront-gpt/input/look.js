'use strict';
(function(R){
 function attach(canvas,camera,train,settings,wake,status,active=()=>true){
  let mode=null,hover=null,drag=null,pointer=null;
  const baseHint=()=>R.camera.modes[camera.mode].hint;
  function hit(e){
   if(!active()||camera.mode!=='cab')return null;
   const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return null;
   R.camera.update(camera,train,canvas.width/canvas.height);
   const locked=document.pointerLockElement===canvas;
   const x=locked?0:(e.clientX-rect.left)/rect.width*2-1,y=locked?0:1-(e.clientY-rect.top)/rect.height*2;
   return R.controls.pick(camera,train,x,y);
  }
  function show(d){
   hover=d;
   canvas.style.cursor=mode==='lever'||mode==='look'?'grabbing':d?.type==='lever'?'grab':d?'pointer':'default';
   canvas.dataset.control=d?.id||'';
   status(d?d.label+' · '+R.controls.value(d,train)+(d.type==='lever'?' · Drag up/down':' · Click'):baseHint());
  }
  function end(){mode=null;drag=null;pointer=null;show(null);}
  function lock(){
   if(!active()||!canvas.requestPointerLock)return;
   try{const p=canvas.requestPointerLock();p?.catch(()=>status('Mouse lock unavailable — right drag to look.'));}catch{status('Right drag to look.');}
  }
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('pointerdown',e=>{
   if(!active()||mode)return;
   if(e.button===1){e.preventDefault();lock();return;}
   if(e.button===2||(e.button===0&&camera.mode==='orbit')){e.preventDefault();mode='look';pointer=e.pointerId;canvas.setPointerCapture?.(pointer);show(null);return;}
   if(e.button!==0)return;
   const d=hit(e);
   if(!d){show(null);return;}
   e.preventDefault();
   if(d.type==='button'){R.controls.activate(train,d.id);show(d);wake();return;}
   mode='lever';pointer=e.pointerId;drag={d,start:train[d.id],delta:0,lastY:e.clientY};
   if(document.pointerLockElement!==canvas)canvas.setPointerCapture?.(pointer);
   show(d);
  });
  function move(e){
   if(!active())return;
   if(mode==='lever'&&drag){
    const dy=document.pointerLockElement===canvas?e.movementY:e.clientY-drag.lastY;drag.lastY=e.clientY;drag.delta-=dy;
    R.controls.change(train,drag.d.id,drag.start+drag.delta*drag.d.max/140);show(drag.d);wake();return;
   }
   if(mode==='look'||document.pointerLockElement===canvas){R.camera.look(camera,e.movementX,e.movementY,settings.invert);wake();}
   show(hit(e));
  }
  canvas.addEventListener('pointermove',e=>{if(document.pointerLockElement!==canvas)move(e);});
  document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas)move(e);});
  canvas.addEventListener('pointerup',e=>{if(pointer!==null&&e.pointerId!==pointer)return;if(mode){end();show(hit(e));}});
  document.addEventListener('mouseup',e=>{if(document.pointerLockElement===canvas&&mode){end();show(hit(e));}});
  canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
  canvas.addEventListener('pointerleave',()=>{if(!mode)show(null);});
  window.addEventListener('blur',()=>{camera.keys.clear();end();});
  canvas.addEventListener('wheel',e=>{if(active()&&R.camera.zoom(camera,e.deltaY)){e.preventDefault();wake();}},{passive:false});
  document.addEventListener('pointerlockchange',()=>{end();canvas.classList.toggle('locked',document.pointerLockElement===canvas);});
  document.addEventListener('pointerlockerror',()=>status('Mouse lock unavailable — right drag to look.'));
  document.addEventListener('keydown',e=>{
   if(!active()||e.target?.matches?.('input,select,textarea,button'))return;
   if(R.camera.key(camera,e.code,true)){e.preventDefault();wake();return;}
   if(e.code==='KeyR'){R.camera.setMode(camera,camera.mode,train);end();wake();}
   if(e.code==='KeyL')lock();
  });
  document.addEventListener('keyup',e=>R.camera.key(camera,e.code,false));
  return {release(){camera.keys.clear();end();if(document.pointerLockElement===canvas)document.exitPointerLock?.();},refresh(){if(hover)show(hover);}};
 }
 R.input={attach};
})(globalThis.Rail);
