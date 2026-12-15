'use strict';
// Title shots only: same cached miniature park, no live gameplay state.
const ParkMenuAnimations=(()=>{
 const Cinema=typeof ParkMenuCinematic!=='undefined'?ParkMenuCinematic:require('./cinematic.js');
 const Diorama=typeof ParkTitleDiorama!=='undefined'?ParkTitleDiorama:require('../../assets/models/environment/title-diorama.js');
 const duration=8;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 // A slow east-plaza tracking shot reveals the wider skyline on the right.
 function walkPose(seconds){
  const t=clamp(seconds/duration,0,1),ease=Cinema.smooth(t);
  return {x:20.96+.05*Math.sin(t*Math.PI),y:.13+.011*Math.sin(seconds*Math.PI*3.2),
   z:20.7-6.55*(.87*t+.13*ease),
   heading:Math.PI-.35+.12*ease,pitch:.10+.10*ease};
 }
 const film=Cinema.timeline('clear-day',[
  {id:'plaza-walk',seconds:duration,pose:walkPose,eyeHeight:.96,caption:'SUNSHINE MEADOWS  ·  A DAY AT THE PARK'},
  {id:'coaster-run',seconds:Diorama.coaster.lapSeconds,pose:Diorama.coasterCameraPose,eyeHeight:.01,fov:73,fadeIn:.35,fadeOut:.60,caption:'SUNSHINE MEADOWS  ·  COASTER RUN'}
 ]);
 const shots=Object.freeze([
  Object.freeze({id:'overview',label:'Park overview',caption:'✦ SUNSHINE MEADOWS · CONCEPT PARK'}),
  Object.freeze({id:'visitor-walk',label:'Cinematic playlist',caption:'SUNSHINE MEADOWS  ·  A DAY AT THE PARK',duration:film.duration,film})
 ]);
 function fadeAt(seconds){
  return film.sample(seconds).fade;
 }
 function create({canvas,screen,button,caption,scene,invalidate,cameraFactory=ParkPerspectiveCamera.create}){
  let index=0,elapsed=0,worldSeconds=0,camera=null,lastShotId=null;
  const cameras=new Map();
  const cinematic=Cinema.create(screen,canvas.parentElement);
  function labels(){
   const shot=shots[index],next=shots[(index+1)%shots.length];
   button.title='Next menu animation: '+next.label;
   button.setAttribute('aria-label',button.title);
   button.setAttribute('aria-pressed',String(index!==0));
   caption.textContent=shot.caption;
  }
  function next(){
   if(!scene.available)return;
   index=(index+1)%shots.length;elapsed=0;worldSeconds=0;lastShotId=null;labels();
   if(!shots[index].film){scene.setTitleCamera(null,null);cinematic.clear();delete screen.dataset.filmShot}
   invalidate();
  }
  function update(dt,moving){
   const film=shots[index].film;
   if(!film)return;
   if(moving){const step=Math.max(0,dt);worldSeconds+=step;elapsed=(elapsed+step)%film.duration}
   // Reduced motion always presents the original calm walk still.
   const still=film.shots[0].seconds*.4;
   const frame=film.sample(moving?elapsed:still);
   if(frame.shot.id!==lastShotId){caption.textContent=frame.shot.caption||shots[index].caption;lastShotId=frame.shot.id;screen.dataset.filmShot=frame.shot.id}
   // Cache one lens per authored field of view. The walk retains its original lens.
   if(!cameras.has(frame.shot.fov))cameras.set(frame.shot.fov,cameraFactory(canvas,{minX:-46,maxX:82,minZ:-70,maxZ:50},{fov:frame.shot.fov}));
   camera=cameras.get(frame.shot.fov);
   const pose=frame.shot.pose(frame.time);
   cinematic.apply(film.profileId,moving?frame.fade:0,moving);
   camera.freePose(pose,frame.shot.eyeHeight);
   if(pose.basis&&canvas.parentElement){
    const {side,up,forward}=pose.basis;
    const angle=Math.atan2(-side[1],up[1])*180/Math.PI;
    canvas.parentElement.style.setProperty('--film-sky-roll',Math.round(angle*2)/2+'deg');
    canvas.parentElement.style.setProperty('--film-sky-shift',Math.round(forward[1]*18)+'%');
   }
   // The train uses shot-local time so it stays aligned on every playlist repeat,
   // even when the lap length differs from the walk. Other scenery keeps its clock.
   const coasterSeconds=frame.shot.id==='coaster-run'?frame.time:frame.time-film.shots[0].seconds;
   scene.setTitleCamera(camera,Cinema.profiles[film.profileId],moving?worldSeconds:still,coasterSeconds);
   cinematic.aimSun(film.profileId,camera,{...pose,y:pose.y+frame.shot.eyeHeight},canvas);
  }
  button.disabled=!scene.available;
  button.addEventListener('click',next);
  labels();
  return {next,update,get id(){return shots[index].id}};
 }
 return Object.freeze({create,shots,walkPose,fadeAt});
})();
if(typeof module!=='undefined')module.exports=ParkMenuAnimations;
