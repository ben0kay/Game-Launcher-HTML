'use strict';
const ParkWalkingPOV=(()=>{
 // Set false to disable both inspector entry points.
 const enabled=true;

 function riding(person){return person.stage==='riding'||!!person.rideBasis}
 function publicPose(person){
  return !!person&&person.stage!=='gone'&&!riding(person)&&ParkCrowdRenderer.visibleGuest(person)&&
   Number.isFinite(person.x)&&Number.isFinite(person.z)&&Number.isFinite(person.heading)&&Number.isFinite(person.scale);
 }

 function connect({sources,exitButton,screen,hud,name,activity,scene,canvas,land,allowed,invalidate,notify,onEnter,focusFallback}){
  if(!enabled||!scene.available)return null;
  let target=null,camera=null,indoors=false;

  function showInterior(person){
   indoors=true;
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
   if(!person||person.stage==='gone'||riding(person)){
    const message=person&&riding(person)?'POV ended as they boarded a ride.':'That person has left the park.';
    stop();
    notify(message);
    return true;
   }
   if(!publicPose(person)){
    if(!indoors)showInterior(person);
    return false;
   }
   const resumed=indoors;
   if(resumed){activity.hidden=true;indoors=false}
   return camera.follow(person,ParkCharacterBody.eyeHeight(person),dt)||resumed;
  }

  for(const source of Object.values(sources))source.button.addEventListener('click',()=>open(source));
  exitButton.addEventListener('click',()=>stop());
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
