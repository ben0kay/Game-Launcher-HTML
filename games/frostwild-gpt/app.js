'use strict';
(function(F){
 const ui=F.ui.create();if(!F.platform.supported()){ui.unsupported();return;}
 const canvas=ui.canvas,player=F.player.create(),collision=F.collision.create(),map=F.worldMap.create(),equipment=F.equipment.create();
 const hotbar=F.hotbar.create(equipment,select);
 let renderer=null,playing=false,started=false,raf=0,last=0,time=0,quality=Number(ui.quality.value),dirty=true;
 const controls=F.controls.connect(canvas,{active:()=>playing,pause,look:(x,y)=>F.player.look(player,x,y,ui.invert.checked),hint:ui.hint,map:toggleMap,select,attack:action=>{if(playing)F.equipment.attack(equipment,action);}});
 function select(i){if(playing&&F.equipment.select(equipment,i))hotbar.sync();}
 function wake(){if(renderer&&!raf&&!document.hidden&&!map.open&&(playing||dirty||!renderer.stream.complete))raf=requestAnimationFrame(frame);}
 function invalidate(){dirty=true;wake();}
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
 function frame(t){
  raf=0;if(!renderer||document.hidden||map.open)return;
  const dt=last?Math.min(.05,(t-last)/1000):0;last=playing?t:0;
  if(playing){time+=dt;F.player.update(player,collision,controls.keys,dt);F.equipment.update(equipment,dt);}
  try{if(playing||dirty||!renderer.stream.complete){const stats=renderer.draw(player,time,quality,playing?equipment:null);dirty=false;if(playing)ui.frame(t,stats);else ui.loading(stats);}}
  catch(e){playing=false;controls.release();stop();renderer.dispose();renderer=null;ui.paused(started);ui.error(e.message);console.error(e);return;}
  wake();
 }
 function pause(focus=true){playing=false;F.equipment.cancel(equipment);controls.release();stop();map.hide();ui.paused(started,focus);invalidate();}
 function resume(){if(!renderer||(!started&&!renderer.stream.complete))return;map.hide();playing=true;started=true;ui.running();ui.hint(controls.locked());controls.lock();last=0;wake();}
 function toggleMap(){if(map.open){resume();return;}if(!playing)return;playing=false;F.equipment.cancel(equipment);controls.release();stop();map.show(player);}
 ui.start.onclick=resume;ui.pause.onclick=()=>pause();ui.map.onclick=toggleMap;map.close.onclick=resume;
 document.addEventListener('keydown',e=>{if(map.open&&e.code==='Escape'){e.preventDefault();resume();}});
 ui.quality.onchange=()=>{quality=Number(ui.quality.value);invalidate();};window.addEventListener('resize',invalidate);
 document.addEventListener('visibilitychange',()=>{controls.reset();if(document.hidden){if(playing||map.open)pause(false);stop();}else invalidate();});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();playing=false;F.equipment.cancel(equipment);controls.release();stop();if(renderer)renderer.dispose();renderer=null;map.hide();ui.paused(started,false);ui.error('Graphics context lost. Waiting for browser recovery.');});
 canvas.addEventListener('webglcontextrestored',initialize);
 function initialize(){try{if(renderer)renderer.dispose();renderer=F.renderer.create(canvas,invalidate);ui.error('');ui.start.disabled=true;invalidate();}catch(e){renderer=null;ui.error(e.message);console.error(e);}}
 initialize();
})(globalThis.Frost);
