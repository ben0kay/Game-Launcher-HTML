'use strict';
// Title shots only: same cached miniature park, no live gameplay state.
const ParkMenuAnimations=(()=>{
 const Cinema=typeof ParkMenuCinematic!=='undefined'?ParkMenuCinematic:require('./cinematic.js');
 const duration=8;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 // Deliberate slow walk and tilt toward the Ferris wheel; stay on the east plaza path.
 function walkPose(seconds){
  const t=clamp(seconds/duration,0,1),ease=Cinema.smooth(t);
  return {x:20.82+.06*Math.sin(t*Math.PI),y:.13+.009*Math.sin(seconds*Math.PI*3.2),
   z:20.7-6.55*(.87*t+.13*ease),
   heading:Math.PI+.36-.33*ease,pitch:.065+.205*ease};
 }
 const film=Cinema.timeline('warm-film',[
  {id:'plaza-walk',seconds:duration,pose:walkPose,eyeHeight:.96}
 ]);
 const shots=Object.freeze([
  Object.freeze({id:'overview',label:'Park overview',caption:'✦ SUNSHINE MEADOWS · CONCEPT PARK'}),
  Object.freeze({id:'visitor-walk',label:'Visitor walk',caption:'SUNSHINE MEADOWS  ·  A DAY AT THE PARK',duration,film})
 ]);
 function fadeAt(seconds){
  const p=Cinema.profiles['warm-film'];
  return Math.max(1-Cinema.smooth(seconds/p.fadeIn),1-Cinema.smooth((duration-seconds)/p.fadeOut));
 }
 function create({canvas,screen,button,caption,scene,invalidate,cameraFactory=ParkPerspectiveCamera.create}){
  let index=0,elapsed=0,camera=null;
  const cinematic=Cinema.create(screen);
  function labels(){
   const shot=shots[index],next=shots[(index+1)%shots.length];
   button.title='Next menu animation: '+next.label;
   button.setAttribute('aria-label',button.title);
   button.setAttribute('aria-pressed',String(index!==0));
   caption.textContent=shot.caption;
  }
  function next(){
   if(!scene.available)return;
   index=(index+1)%shots.length;elapsed=0;labels();
   if(!shots[index].film){scene.setTitleCamera(null);cinematic.clear()}
   invalidate();
  }
  function update(dt,moving){
   const film=shots[index].film;
   if(!film)return;
   camera??=cameraFactory(canvas,{minX:0,maxX:28,minZ:0,maxZ:32});
   if(moving)elapsed=(elapsed+Math.max(0,dt))%film.duration;
   const frame=film.sample(moving?elapsed:film.duration*.4);
   camera.freePose(frame.shot.pose(frame.time),frame.shot.eyeHeight);
   scene.setTitleCamera(camera);
   cinematic.apply(film.profileId,moving?frame.fade:0);
  }
  button.disabled=!scene.available;
  button.addEventListener('click',next);
  labels();
  return {next,update,get id(){return shots[index].id}};
 }
 return Object.freeze({create,shots,walkPose,fadeAt});
})();
if(typeof module!=='undefined')module.exports=ParkMenuAnimations;
