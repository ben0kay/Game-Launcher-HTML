'use strict';
// Title-only film presentation. Shot pose functions are independent of grading and editing.
const ParkMenuCinematic=(()=>{
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const smooth=n=>{n=clamp(n,0,1);return n*n*(3-2*n)};
 const profiles=Object.freeze({
  'warm-film':Object.freeze({id:'warm-film',fadeIn:.9,fadeOut:.85})
 });
 function timeline(profileId,definitions){
  const profile=profiles[profileId];
  if(!profile||!Array.isArray(definitions)||!definitions.length)throw Error('Invalid cinematic timeline');
  const ids=new Set();
  let duration=0;
  const shots=definitions.map(def=>{
   const {id,seconds,pose,eyeHeight=.93,fadeIn=profile.fadeIn,fadeOut=profile.fadeOut}=def;
   if(typeof id!=='string'||!id||ids.has(id)||!Number.isFinite(seconds)||seconds<=0||typeof pose!=='function'||
    !Number.isFinite(eyeHeight)||eyeHeight<=0||![fadeIn,fadeOut].every(n=>Number.isFinite(n)&&n>=0)||fadeIn+fadeOut>seconds)
    throw Error('Invalid cinematic shot: '+id);
   ids.add(id);
   const shot=Object.freeze({id,start:duration,seconds,pose,eyeHeight,fadeIn,fadeOut});duration+=seconds;
   return shot;
  });
  function sample(elapsed){
   const time=((elapsed%duration)+duration)%duration;
   const shot=shots.find(s=>time<s.start+s.seconds)||shots[shots.length-1];
   const local=time-shot.start;
   const fade=Math.max(shot.fadeIn?1-smooth(local/shot.fadeIn):0,
    shot.fadeOut?1-smooth((shot.seconds-local)/shot.fadeOut):0);
   return {shot,time:local,fade};
  }
  return Object.freeze({profileId,duration,shots:Object.freeze(shots),sample});
 }
 function create(screen){
  let lastProfile=null,lastFade=null;
  function apply(profileId,fade=0){
   if(profileId!==null&&!profiles[profileId])throw Error('Unknown cinematic look: '+profileId);
   if(profileId!==lastProfile){
    if(profileId===null)delete screen.dataset.cinematic;
    else screen.dataset.cinematic=profileId;
    lastProfile=profileId;
   }
   const next=Math.round(clamp(fade,0,1)*100)/100;
   if(next!==lastFade){screen.style.setProperty('--title-clip-fade',String(next));lastFade=next}
  }
  return {apply,clear:()=>apply(null,0)};
 }
 return Object.freeze({profiles,timeline,create,smooth});
})();
if(typeof module!=='undefined')module.exports=ParkMenuCinematic;
