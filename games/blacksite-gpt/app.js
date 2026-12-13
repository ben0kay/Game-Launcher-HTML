'use strict';
(function(B){
const C=B.config,canvas=document.getElementById('world'),ui=B.ui.create(),p=B.player.create();let renderer=null,active=false,raf=0,last=0,acc=0,frames=0,elapsed=0;
const controls=B.controls.connect(canvas,{active:()=>active,pause,look:(dx,dy)=>B.player.look(p,dx,dy,ui.invert()),fire:()=>B.player.shoot(p),reload:()=>B.player.reload(p),hint:ui.hint});
function pause(){if(!active)return;active=false;cancelAnimationFrame(raf);raf=0;controls.release();ui.show(false);}
function start(){
 if(active)return;
 if(!matchMedia('(any-pointer:fine)').matches){ui.error('This first prototype requires a keyboard and mouse.');return;}
 try{if(!renderer)renderer=B.renderer.create(canvas);ui.error('');}catch(e){ui.error(e.message);return;}
 active=true;last=0;acc=0;frames=0;elapsed=0;ui.show(true);ui.hint(false);canvas.focus();controls.lock();raf=requestAnimationFrame(frame);
}
function frame(now){
 if(!active)return;
 const dt=last?Math.min(.1,(now-last)/1000):0;last=now;acc=Math.min(acc+dt,C.step*C.maxSteps);
 while(acc>=C.step){B.player.step(p,controls.keys,C.step);acc-=C.step;}
 renderer.frame(p,ui.quality());ui.update(p);frames++;elapsed+=dt;if(elapsed>=.5){ui.fps(frames/elapsed,renderer.triangles);elapsed=0;frames=0;}raf=requestAnimationFrame(frame);
}
ui.start.onclick=start;ui.pause.onclick=pause;
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();renderer=null;ui.error('Graphics context lost. Resume after restoration.');});
canvas.addEventListener('webglcontextrestored',()=>{renderer=null;ui.error('Graphics restored. Select Resume facility.');});
if(matchMedia('(any-pointer:fine)').matches){try{renderer=B.renderer.create(canvas);renderer.frame(p,ui.quality());}catch(e){ui.error(e.message);}}
})(Blacksite);
