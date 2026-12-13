'use strict';
(function(F){
 const ui=F.ui.create(),canvas=ui.canvas,player=F.player.create(),world=F.placements.generate(),collision=F.collision.create([...world.trees,...world.rocks]);
 let renderer=null,playing=false,started=false,raf=0,last=0,time=0,quality=Number(ui.quality.value),dirty=true;
 const controls=F.controls.connect(canvas,{active:()=>playing,pause,look:(x,y)=>F.player.look(player,x,y,ui.invert.checked),hint:locked=>ui.hint(locked,controls.touch)});
 function wake(){if(renderer&&!raf&&!document.hidden&&(playing||dirty))raf=requestAnimationFrame(frame);}
 function invalidate(){dirty=true;wake();}
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
 function frame(t){
  raf=0;if(!renderer||document.hidden)return;
  const dt=last?Math.min(.05,(t-last)/1000):0;last=playing?t:0;
  if(playing){time+=dt;F.player.update(player,collision,controls.keys,dt);}
  if(playing||dirty){const stats=renderer.draw(player,time,quality);dirty=false;if(playing)ui.frame(t,stats);}
  wake();
 }
 function pause(focus=true){playing=false;controls.release();stop();ui.paused(started,focus);invalidate();}
 ui.start.onclick=()=>{if(!renderer)return;playing=true;started=true;ui.running(controls.touch);ui.hint(controls.locked(),controls.touch);controls.lock();last=0;wake();};
 ui.pause.onclick=()=>pause();ui.quality.onchange=()=>{quality=Number(ui.quality.value);invalidate();};
 window.addEventListener('resize',invalidate);
 document.addEventListener('visibilitychange',()=>{controls.reset();if(document.hidden){if(playing)pause(false);stop();}else invalidate();});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();playing=false;controls.release();stop();renderer=null;ui.paused(started,false);ui.error('Graphics context lost. Waiting for browser recovery.');});
 canvas.addEventListener('webglcontextrestored',initialize);
 function initialize(){try{if(renderer)renderer.dispose();renderer=F.renderer.create(canvas,F.chunks.build(world));ui.error('');invalidate();}catch(e){renderer=null;ui.error(e.message);console.error(e);}}
 initialize();
})(globalThis.Frost);
