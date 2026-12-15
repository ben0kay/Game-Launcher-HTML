'use strict';
// Independent title-screen shot. Uses the existing miniature park, not the player's save.
const ParkMenuAnimations=(()=>{
 const duration=8,fadeSeconds=.65;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const smooth=n=>n*n*(3-2*n);
 const shots=Object.freeze([
  Object.freeze({id:'overview',label:'Park overview',caption:'✦ SUNSHINE MEADOWS · CONCEPT PARK'}),
  Object.freeze({id:'visitor-walk',label:'Visitor walk',caption:'✦ SUNSHINE MEADOWS · VISITOR POV',duration})
 ]);
 // The east-side plaza path is 2.4 units wide, centered at x=20.4.
 // Offset the camera from the existing demonstration guests' route.
 function walkPose(seconds){
  const t=clamp(seconds/duration,0,1);
  return {x:20.82+.08*Math.sin(t*Math.PI),y:.13+.018*Math.sin(seconds*Math.PI*3.4),z:20.7-8.1*t,
   heading:Math.PI+.13+.12*Math.sin(t*Math.PI),pitch:.035+.025*Math.sin(t*Math.PI)};
 }
 function fadeAt(seconds){
  return 1-smooth(clamp(Math.min(seconds,duration-seconds)/fadeSeconds,0,1));
 }
 function create({canvas,screen,button,caption,scene,invalidate,cameraFactory=ParkPerspectiveCamera.create}){
  let index=0,elapsed=0,camera=null,lastFade=null;
  const setFade=value=>{
   // Quantize only the cosmetic overlay; avoid redundant DOM writes.
   const next=Math.round(value*100)/100;
   if(next!==lastFade){screen.style.setProperty('--title-clip-fade',String(next));lastFade=next}
  };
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
   if(!index){scene.setTitleCamera(null);setFade(0)}
   invalidate();
  }
  function update(dt,moving){
   if(!index)return;
   camera??=cameraFactory(canvas,{minX:0,maxX:28,minZ:0,maxZ:32});
   if(moving)elapsed=(elapsed+Math.max(0,dt))%duration;
   const time=moving?elapsed:duration*.40;
   camera.freePose(walkPose(time),.93);
   scene.setTitleCamera(camera);
   setFade(moving?fadeAt(time):0);
  }
  button.disabled=!scene.available;
  button.addEventListener('click',next);
  labels();
  return {next,update,get id(){return shots[index].id}};
 }
 return Object.freeze({create,shots,walkPose,fadeAt});
})();
if(typeof module!=='undefined')module.exports=ParkMenuAnimations;
