'use strict';
const ParkFrameLoop=(()=>{
 function create({document,phone,S,getSettings,isInPark,titleBlocked,updateTitle=()=>{},stopParkAudio,frame,
  requestAnimationFrame,cancelAnimationFrame,setTimeout,clearTimeout}){
  let frameRunning=false,angle=0,last=0,raf=0,wake=0;
  const loop={dirty:true,get angle(){return angle},ensureFrame,invalidate,request,delay,idle,end,cancel};

  function tick(now){
   raf=0;
   if(document.hidden){stopParkAudio();last=0;return}
   frameRunning=true;
   const dt=last?Math.min((now-last)/1000,.35):0;
   last=now;
   if(!isInPark()){titleFrame(dt);return}
   // Release the scheduling latch even if a park render throws. A subsequent
   // camera exit or other invalidation can then request a recovery frame.
   try{frame(now,dt)}finally{frameRunning=false}
  }

  // Title rendering never enters park simulation, audio-emitter or inspector updates.
  // The explicit local preference is authoritative; reduced motion supplies its default.
  function titleFrame(dt){
   const settings=getSettings();
   const moving=settings.menuMotion&&!titleBlocked()&&!document.hidden&&S.available;
   try{
    if(moving){angle=(angle+dt*.15)%(Math.PI*2);loop.dirty=true}
    if(loop.dirty){
     updateTitle(dt,moving);
     S.draw(true,angle,settings.quality,[],null,false,0,null,[],settings.menuMotion);
     loop.dirty=false;
    }
   }finally{frameRunning=false}
   if(moving||loop.dirty){
    if(phone.matches&&!loop.dirty)delay(33);
    else request();
   }else last=0;
  }

  function request(){raf=requestAnimationFrame(tick)}
  function delay(milliseconds){wake=setTimeout(()=>{wake=0;ensureFrame()},milliseconds)}
  function idle(){last=0}
  function end(){frameRunning=false}
  function ensureFrame(){
   if(frameRunning)return;
   if(wake){clearTimeout(wake);wake=0}
   if(!raf&&!document.hidden)request();
  }
  function invalidate(){loop.dirty=true;ensureFrame()}
  function cancel(){
   if(raf)cancelAnimationFrame(raf);
   if(wake)clearTimeout(wake);
   raf=0;wake=0;last=0;
  }
  return loop;
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkFrameLoop;
