'use strict';
(function(F){
 const ui=F.ui.create();if(!F.platform.supported()){ui.unsupported();return;}
 const canvas=ui.canvas,player=F.player.create(),collision=F.collision.create(),map=F.worldMap.create(),equipment=F.equipment.create();
 let combat=F.combat.create(collision);const shake=F.cameraShake.create(),combatHud=F.combatHud.create();
 const hotbar=F.hotbar.create(equipment,select);
 let renderer=null,playing=false,started=false,raf=0,last=0,time=0,quality=Number(ui.quality.value),dirty=true;
 const controls=F.controls.connect(canvas,{active:()=>playing,pause,look:(x,y)=>F.player.look(player,x,y,ui.invert.checked),hint:ui.hint,map:toggleMap,select,attack:action=>{if(playing&&F.equipment.attack(equipment,action)&&ui.shake.checked)F.cameraShake.trigger(shake,action==='secondary'?.012:.009,.16);}});
 function select(i){if(playing&&F.equipment.select(equipment,i))hotbar.sync();}
 function wake(){if(renderer&&!raf&&!document.hidden&&!map.open&&(playing||dirty||!renderer.stream.complete))raf=requestAnimationFrame(frame);}
 function invalidate(){dirty=true;wake();}
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
 function frame(t){
  raf=0;if(!renderer||document.hidden||map.open)return;
  const dt=last?Math.min(.05,(t-last)/1000):0;last=playing?t:0;
  if(playing){
   time+=dt;const x=player.x,z=player.z;F.player.update(player,collision,controls.keys,dt);const moved=player.x!==x||player.z!==z;combat.separate(player,x,z);if(moved&&player.x===x&&player.z===z)player.gait*=Math.exp(-dt*24);
   const impact=F.equipment.update(equipment,dt);if(impact){combat.strike(player,impact);if(ui.shake.checked)F.cameraShake.trigger(shake,impact==='overhead'?.024:.016,.22);}
   const hit=combat.tick(player,dt);if(hit&&ui.shake.checked)F.cameraShake.trigger(shake,.038,.30,'hit');
   F.cameraShake.update(shake,dt,ui.shake.checked);combatHud.sync(player,combat.nearby(player),hit,dt);
   if(player.hp<=0){pause(false);ui.defeated();return;}
  }
  try{if(playing||dirty||!renderer.stream.complete){const stats=renderer.draw(player,time,quality,playing?equipment:null,combat.actors,playing?shake:null,playing&&ui.bob.checked);dirty=false;if(playing)ui.frame(t,stats);else ui.loading(stats);}}
  catch(e){playing=false;controls.release();stop();renderer.dispose();renderer=null;ui.paused(started);ui.error(e.message);console.error(e);return;}
  wake();
 }
 function pause(focus=true){playing=false;player.gait=0;player.sprinting=false;F.equipment.cancel(equipment);F.cameraShake.clear(shake);controls.release();stop();map.hide();ui.paused(started,focus);invalidate();}
 function resume(){if(!renderer||(!started&&!renderer.stream.complete))return;if(player.hp<=0){Object.assign(player,F.player.create());const revision=equipment.revision+1;Object.assign(equipment,F.equipment.create(),{revision});hotbar.sync();combat=F.combat.create(collision);F.cameraShake.clear(shake);combatHud.reset();}map.hide();playing=true;started=true;ui.running();ui.hint(controls.locked());controls.lock();last=0;wake();}
 function toggleMap(){if(map.open){resume();return;}if(!playing)return;playing=false;player.gait=0;player.sprinting=false;F.equipment.cancel(equipment);F.cameraShake.clear(shake);controls.release();stop();map.show(player);}
 ui.start.onclick=resume;ui.pause.onclick=()=>pause();ui.map.onclick=toggleMap;map.close.onclick=resume;
 document.addEventListener('keydown',e=>{if(map.open&&e.code==='Escape'){e.preventDefault();resume();}});
 ui.quality.onchange=()=>{quality=Number(ui.quality.value);invalidate();};window.addEventListener('resize',invalidate);
 document.addEventListener('visibilitychange',()=>{controls.reset();if(document.hidden){if(playing||map.open)pause(false);stop();}else invalidate();});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();playing=false;player.gait=0;player.sprinting=false;F.equipment.cancel(equipment);F.cameraShake.clear(shake);controls.release();stop();if(renderer)renderer.dispose();renderer=null;map.hide();ui.paused(started,false);if(player.hp<=0)ui.defeated();ui.error('Graphics context lost. Waiting for browser recovery.');});
 canvas.addEventListener('webglcontextrestored',initialize);
 function initialize(){try{if(renderer)renderer.dispose();renderer=F.renderer.create(canvas,invalidate);ui.error('');ui.start.disabled=true;invalidate();}catch(e){renderer=null;ui.error(e.message);console.error(e);}}
 initialize();
})(globalThis.Frost);
