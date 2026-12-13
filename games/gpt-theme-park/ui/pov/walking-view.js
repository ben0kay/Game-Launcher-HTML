'use strict';
const ParkWalkingPOV=(()=>{
 // Set false to remove the entry point and leave the management camera active.
 const enabled=true;

 function canFollow(person){
  return !!person&&ParkCrowdRenderer.visibleGuest(person)&&
   person.stage!=='riding'&&person.stage!=='resting'&&person.shopSeat==null&&!person.rideBasis&&
   Number.isFinite(person.x)&&Number.isFinite(person.z)&&Number.isFinite(person.heading);
 }

 function connect({button,exitButton,screen,hud,name,scene,canvas,land,selected,findGuest,allowed,invalidate,notify,onEnter}){
  if(!enabled||!scene.available)return null;
  let targetId=null,camera=null;
  function open(){
   const person=selected();
   if(!allowed()||!canFollow(person))return;
   camera??=ParkPerspectiveCamera.create(canvas,land);
   camera.follow(person,ParkCharacterBody.walkingEyeHeight(person));
   targetId=person.id;
   onEnter();
   scene.setPerspective(camera,targetId);
   screen.classList.add('walking-pov');
   name.textContent=person.name;
   hud.hidden=false;
   exitButton.focus({preventScroll:true});
   invalidate();
  }
  function stop(restoreFocus=true){
   if(targetId===null)return;
   targetId=null;
   scene.setPerspective(null);
   screen.classList.remove('walking-pov');
   hud.hidden=true;
   if(restoreFocus&&canFollow(selected()))button.focus({preventScroll:true});
   invalidate();
  }
  function step(dt,smooth){
   if(targetId===null)return false;
   const person=findGuest(targetId);
   if(!canFollow(person)){
    stop();
    notify(person?'Walking POV ended because the guest is no longer in public view.':'That guest has left the park.');
    return true;
   }
   return camera.follow(person,ParkCharacterBody.walkingEyeHeight(person),smooth?dt:null);
  }
  button.addEventListener('click',open);
  exitButton.addEventListener('click',()=>stop());
  return {
   get active(){return targetId!==null},
   paint(person){button.hidden=!canFollow(person)},
   stop,step
  };
 }
 return {connect};
})();
