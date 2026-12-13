'use strict';
(function(R){
 const canvas=document.getElementById('view'),camera=R.camera.create(),train=R.train.create();
 let renderer=null,frame=0,lost=false,state='menu';
 const clock=R.physics.clock();let lastCameraFrame=null;
 const ui=R.ui.create(wake,selectCamera),menu=R.menu.create({start,menu:returnToMenu});
 const input=R.input.attach(canvas,camera,train,ui.settings,wake,ui.status,()=>state==='playing');
 function selectCamera(mode){if(state!=='playing')return;input.release();R.camera.setMode(camera,mode,train);lastCameraFrame=null;ui.camera(mode);ui.status(R.camera.modes[mode].hint);canvas.focus();wake();}
 function wake(){if(!frame&&renderer&&!lost&&!document.hidden&&state!=='menu')frame=requestAnimationFrame(render);}
 function stopFrame(){if(frame)cancelAnimationFrame(frame);frame=0;lastCameraFrame=null;}
 function returnToMenu(message=''){
  state='menu';stopFrame();clock.reset();input.release();renderer?.dispose();renderer=null;menu.mode('menu',typeof message==='string'?message:'');
 }
 function render(now){
  frame=0;if(lost||document.hidden||!renderer||state==='menu')return;
  try{
   if(state==='playing'){clock.advance(train,now);R.camera.step(camera,lastCameraFrame===null?0:(now-lastCameraFrame)/1000);lastCameraFrame=now;}
   const loaded=renderer.prepare(camera,train,ui.settings.quality);
   if(state==='loading'){
    menu.progress(loaded,renderer.stream.target);
    if(renderer.stream.busy){if(renderer.stream.needsFrame)wake();return;}
    state='playing';clock.reset();menu.mode('playing');
   }
   ui.stats(renderer.draw(camera,train));ui.train(train);input.refresh();
   if(R.physics.active(train)||R.camera.active(camera)||renderer.stream.needsFrame)wake();else{clock.reset();lastCameraFrame=null;}
  }catch(e){returnToMenu(e.message);}
 }
 function start(){
  if(state!=='menu')return;
  if(lost){menu.mode('menu','Graphics context is restoring. Please retry shortly.');return;}
  state='loading';clock.reset();Object.assign(train,R.train.create());R.camera.setMode(camera,'cab',train);ui.camera('cab');menu.mode('loading');ui.clear();
  try{renderer=R.renderer.create(canvas,wake);wake();}catch(e){returnToMenu(e.message);}
 }
 if(matchMedia('(pointer:coarse) and (hover:none)').matches){menu.disable('Railfront GPT requires a desktop mouse and keyboard.');return;}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;returnToMenu('Graphics context lost — restoration is pending.');});
 canvas.addEventListener('webglcontextrestored',()=>{lost=false;if(state==='menu')menu.mode('menu','Graphics restored. Select Start Game to reload the world.');});
 window.addEventListener('resize',wake);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopFrame();clock.reset();input.release();}else wake();});
 menu.mode('menu');
})(globalThis.Rail);
