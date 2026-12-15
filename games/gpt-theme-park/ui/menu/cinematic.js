'use strict';
// Title-only film presentation. Shot pose functions are independent of grading and editing.
const ParkMenuCinematic=(()=>{
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const smooth=n=>{n=clamp(n,0,1);return n*n*(3-2*n)};
 const profiles=Object.freeze({
  'warm-film':Object.freeze({id:'warm-film',fadeIn:.9,fadeOut:.85}),
  'golden-hour':Object.freeze({id:'golden-hour',fadeIn:.9,fadeOut:.85,expanded:true,
   lighting:Object.freeze({direction:Object.freeze([.437,.342,-.832]),ambient:Object.freeze([1,.96,.86]),intensity:1.85,fill:.82}),
   sunRays:true}),
  'clear-day':Object.freeze({id:'clear-day',fadeIn:.9,fadeOut:.85,expanded:true,motionBlur:true,layout:'inset',
   lighting:Object.freeze({direction:Object.freeze([.437,.342,-.832]),ambient:Object.freeze([.99,1,1.04]),intensity:1.36,fill:.96}),sunRays:true})
 });
 function timeline(profileId,definitions){
  const profile=profiles[profileId];
  if(!profile||!Array.isArray(definitions)||!definitions.length)throw Error('Invalid cinematic timeline');
  const ids=new Set();
  let duration=0;
  const shots=definitions.map(def=>{
   const {id,seconds,pose,caption='',eyeHeight=.93,fov=58,fadeIn=profile.fadeIn,fadeOut=profile.fadeOut}=def;
   if(typeof id!=='string'||!id||ids.has(id)||!Number.isFinite(seconds)||seconds<=0||typeof pose!=='function'||
    typeof caption!=='string'||!Number.isFinite(fov)||fov<35||fov>95||!Number.isFinite(eyeHeight)||eyeHeight<=0||![fadeIn,fadeOut].every(n=>Number.isFinite(n)&&n>=0)||fadeIn+fadeOut>seconds)
    throw Error('Invalid cinematic shot: '+id);
   ids.add(id);
   const shot=Object.freeze({id,start:duration,seconds,pose,caption,eyeHeight,fov,fadeIn,fadeOut});duration+=seconds;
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
 function create(screen,stage=null){
  // The stage is a sibling of the controls; mirror only presentation properties.
  function setVisualProperty(name,value){screen.style.setProperty(name,value);stage?.style.setProperty(name,value)}
  let lastProfile=null,lastFade=null,lastSun='',lastMoving=false;
  function apply(profileId,fade=0,moving=false){
   if(profileId!==null&&!profiles[profileId])throw Error('Unknown cinematic look: '+profileId);
   if(profileId!==lastProfile){
    if(profileId===null)delete screen.dataset.cinematic;
    else screen.dataset.cinematic=profileId;
    const layout=profiles[profileId]?.layout;
    if(layout)screen.dataset.filmLayout=layout;else delete screen.dataset.filmLayout;
    lastProfile=profileId;
   }
   const blur=!!profiles[profileId]?.motionBlur&&moving;
   if(blur!==lastMoving){if(blur)screen.dataset.filmMoving='true';else delete screen.dataset.filmMoving;lastMoving=blur}
   const next=Math.round(clamp(fade,0,1)*100)/100;
   if(next!==lastFade){setVisualProperty('--title-clip-fade',String(next));lastFade=next}
  }
  // Project a fixed world-space sun into the current camera, so shafts follow every cut.
  function aimSun(profileId,camera,pose,canvas){
   const profile=profiles[profileId];if(!profile?.sunRays)return;
   const d=profile.lighting.direction,p=camera.project(pose.x+d[0]*120,pose.y+d[1]*120,pose.z+d[2]*120),r=canvas.getBoundingClientRect();
   const visible=!!p&&r.width>0&&r.height>0;
   const x=visible?Math.round(clamp((p.x-r.left)/r.width*100,-30,130)*2)/2:75;
   const y=visible?Math.round(clamp((p.y-r.top)/r.height*100,-35,100)*2)/2:10;
   const strength=visible?clamp(1-Math.max(0,-x,x-100,-y,y-100)/35,0,1):0;
   const key=[x,y,strength.toFixed(2)].join(':');if(key===lastSun)return;lastSun=key;
   setVisualProperty('--film-sun-x',x+'%');setVisualProperty('--film-sun-y',y+'%');
   setVisualProperty('--film-sun-strength',strength.toFixed(2));
  }
  return {apply,aimSun,clear:()=>{apply(null,0);lastSun=''}};
 }
 return Object.freeze({profiles,timeline,create,smooth});
})();
if(typeof module!=='undefined')module.exports=ParkMenuCinematic;
