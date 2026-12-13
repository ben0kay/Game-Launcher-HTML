'use strict';
const ParkWalkingPOV=(()=>{
 // Set false to disable both inspector entry points.
 const enabled=true;

 function publicPose(person){
  return !!person&&person.stage!=='gone'&&ParkCrowdRenderer.visibleGuest(person)&&
   Number.isFinite(person.x)&&Number.isFinite(person.z)&&Number.isFinite(person.heading)&&Number.isFinite(person.scale);
 }

 function connect({sources,exitButton,lookButton,screen,hud,name,activity,scene,canvas,land,allowed,invalidate,notify,onEnter,focusFallback,headBob=()=>false}){
  if(!enabled||!scene.available)return null;
  let target=null,camera=null,indoors=false;

  let lookInput=null,drag=null;
  function releaseDrag(){
   const pointer=drag?.id;
   drag=null;
   if(pointer!==undefined&&canvas.hasPointerCapture(pointer))canvas.releasePointerCapture(pointer);
  }

  function setLook(enabled){
   lookButton.setAttribute('aria-pressed',String(enabled));
   if(!enabled){
    lookInput?.abort();
    lookInput=null;
    releaseDrag();
    if(camera?.setLookYaw(0))invalidate();
    return;
   }
   lookInput=new AbortController();
   const options={signal:lookInput.signal};
   canvas.addEventListener('pointerdown',event=>{
    if(indoors||drag||event.button!==0)return;
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    drag={id:event.pointerId,x:event.clientX};
   },options);
   canvas.addEventListener('pointermove',event=>{
    if(drag?.id!==event.pointerId)return;
    const dx=event.clientX-drag.x;
    drag.x=event.clientX;
    if(camera.setLookYaw(camera.lookYaw-dx*Math.PI/360))invalidate();
   },options);
   for(const type of ['pointerup','pointercancel','lostpointercapture']){
    canvas.addEventListener(type,event=>{if(drag?.id===event.pointerId)releaseDrag()},options);
   }
  }

  function showInterior(person){
   indoors=true;
   releaseDrag();
   activity.textContent=target.source.interiorLabel(person);
   activity.hidden=false;
  }

  function open(source){
   const person=source.selected();
   if(target||!allowed()||!publicPose(person))return;
   camera??=ParkPerspectiveCamera.create(canvas,land);
   camera.follow(person,ParkCharacterBody.eyeHeight(person));
   target={id:person.id,source};
   onEnter();
   scene.setPerspective(camera,target.id);
   screen.classList.add('walking-pov');
   name.textContent=person.name;
   hud.hidden=false;
   exitButton.focus({preventScroll:true});
   invalidate();
  }

  function stop(restoreFocus=true){
   if(!target)return;
   const {id,source}=target;
   target=null;
   setLook(false);
   indoors=false;
   scene.setPerspective(null);
   screen.classList.remove('walking-pov');
   hud.hidden=true;
   activity.hidden=true;
   if(restoreFocus){
    const current=source.find(id)&&source.selected();
    const returnTo=current?.id===id&&publicPose(current)&&!source.button.hidden?source.button:focusFallback;
    returnTo.focus({preventScroll:true});
   }
   invalidate();
  }

  function step(dt){
   if(!target)return false;
   const person=target.source.find(target.id);
   if(!person||person.stage==='gone'){
    stop();
    notify('That person has left the park.');
    return true;
   }
   if(!publicPose(person)){
    if(!indoors)showInterior(person);
    return false;
   }
   const resumed=indoors;
   if(resumed){activity.hidden=true;indoors=false}
   return camera.follow(person,ParkCharacterBody.eyeHeight(person),dt,headBob()&&!resumed)||resumed;
  }

  for(const source of Object.values(sources))source.button.addEventListener('click',()=>open(source));
  exitButton.addEventListener('click',()=>stop());
  lookButton.addEventListener('click',()=>{if(target)setLook(!lookInput)});
  lookButton.addEventListener('keydown',event=>{
   if(!lookInput||indoors||(event.key!=='ArrowLeft'&&event.key!=='ArrowRight'))return;
   event.preventDefault();
   const delta=event.key==='ArrowLeft'?Math.PI/12:-Math.PI/12;
   if(camera.setLookYaw(camera.lookYaw+delta))invalidate();
  });
  return {
   get active(){return !!target},
   get turning(){return !!target&&!indoors&&camera.turning},
   paint(kind,person){sources[kind].button.hidden=!publicPose(person)},
   stop,step
  };
 }
 return {connect};
})();
if(typeof module!=='undefined')module.exports=ParkWalkingPOV;
