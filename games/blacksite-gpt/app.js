'use strict';
(function(B){
const C=B.config,canvas=document.getElementById('world'),ui=B.ui.create(),lighting=B.lighting.create(),audio=B.audio.create();let p=B.player.create(),enemy=B.enemy.create(), renderer=null,active=false,raf=0,last=null,acc=0,frames=0,elapsed=0,dirty=true,resizeDirty=true,lost=false,flickerTimer=0;
const desktop=()=>matchMedia('(any-pointer:fine)').matches;
const controls=B.controls.connect(canvas,{active:()=>active,pause,wake,look:(dx,dy)=>{if(!dx&&!dy)return;B.player.look(p,dx,dy,ui.invert());dirty=true;wake();},fire:()=>{if(B.player.shoot(p,shot=>{B.enemy.playerShot(shot,enemy);audio.shot(shot.weapon.sound,p,null);})){dirty=true;wake();}},reload:()=>{if(B.player.reload(p)){dirty=true;wake();}},hint:ui.hint});
function wake(){if(active&&!raf)raf=requestAnimationFrame(frame);}
function stopFlicker(){if(flickerTimer)clearTimeout(flickerTimer);flickerTimer=0;B.lighting.reset(lighting);}
function scheduleFlicker(){if(!active||!ui.flicker()||document.hidden||flickerTimer)return;flickerTimer=setTimeout(()=>{flickerTimer=0;if(!active||!ui.flicker()||document.hidden)return;B.lighting.toggle(lighting);dirty=true;wake();scheduleFlicker();},B.lighting.next(lighting));}
function pause(){if(!active)return;active=false;audio.pause();stopFlicker();cancelAnimationFrame(raf);raf=0;last=null;controls.release();ui.show(false);}
function ensure(){if(lost)throw Error('Graphics context is being restored.');if(!renderer){renderer=B.renderer.create(canvas);resizeDirty=true;}}
function preview(){if(!desktop()||document.hidden||lost)return;try{ensure();renderer.resize(ui.quality());renderer.frame(p,lighting,enemy);resizeDirty=false;ui.error('');}catch(e){ui.error(e.message);}}
function start(){if(active)return;if(!desktop()){ui.error('This first prototype requires a keyboard and mouse.');return;}
 try{ensure();ui.error('');}catch(e){ui.error(e.message);return;}
 if(p.health<=0){p=B.player.create();enemy=B.enemy.create();ui.defeated(false);}
 audio.unlock();active=true;last=null;acc=0;frames=0;elapsed=0;dirty=true;resizeDirty=true;ui.show(true);ui.update(p,enemy);ui.hint(false);ui.idle();canvas.focus();controls.lock();scheduleFlicker();wake();
}
function frame(now){raf=0;if(!active||!renderer)return;
 const dt=last===null?0:Math.min(.1,Math.max(0,(now-last)/1000));last=now;acc=Math.min(acc+dt,C.step*C.maxSteps);
 while(acc>=C.step){dirty=B.player.step(p,controls.keys,C.step,enemy)||dirty;dirty=B.enemy.step(enemy,p,C.step,(e,m)=>audio.shot(e.weapon.sound,p,m))||dirty;acc-=C.step;if(p.health<=0)break;}
 if(resizeDirty){dirty=renderer.resize(ui.quality())||dirty;resizeDirty=false;}
 if(dirty){audio.listener(p);renderer.frame(p,lighting,enemy);ui.update(p,enemy);dirty=false;frames++;}
 elapsed+=dt;
 if(elapsed>=.5){ui.fps(frames/elapsed,renderer.triangles+(p.flash>0?renderer.flashTriangles:0)+(enemy.flash>0?renderer.enemyFlashTriangles:0));elapsed=0;frames=0;}
 if(p.health<=0){pause();ui.defeated(true);return;}
 if(B.player.busy(p,controls.keys)||B.enemy.busy(enemy,p))wake();else{last=null;acc=0;elapsed=0;frames=0;ui.idle();}
}
function invalidateSize(){resizeDirty=true;if(active)wake();else preview();}
ui.start.onclick=start;ui.pause.onclick=pause;ui.qualityControl.addEventListener('change',invalidateSize);ui.flickerControl.addEventListener('change',()=>{stopFlicker();if(active){dirty=true;scheduleFlicker();wake();}else preview();});
window.addEventListener('resize',invalidateSize);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;pause();renderer=null;ui.error('Graphics context lost. Resume after restoration.');});
canvas.addEventListener('webglcontextrestored',()=>{lost=false;renderer=null;resizeDirty=true;ui.error('Graphics restored. Select Resume facility.');});
preview();
})(Blacksite);
