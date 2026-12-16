'use strict';
const ParkWalkingPOV=(()=>{
 // Set false to disable both inspector entry points.
 const enabled=true;

 function publicPose(person){
  return !!person&&person.stage!=='gone'&&ParkCrowdRenderer.visibleGuest(person)&&
   Number.isFinite(person.x)&&Number.isFinite(person.z)&&Number.isFinite(person.heading)&&Number.isFinite(person.scale);
 }

 function connect({sources,exitButton,lookButton,screen,hud,name,activity,scene,canvas,land,allowed,invalidate,notify,onEnter,focusFallback,headBob=()=>false,freeControls,paths,canFree,prepareFree,playButton,canPlay,visitorPlay}){
  if(!enabled||!scene.available)return null;
  let target=null,camera=null,indoors=false,free=null,selecting=false,playing=false,playPosition=false,playRefresh=0;
  const doc=canvas.ownerDocument,keys=new Set(),held=new Map();let freeDrag=null,wasLocked=false,gamePointer=null;
  const lookTitle=lookButton.title;
  // Presentation only: create one overlay on demand, reuse authoritative spawn validation.
  let spawnPreview=null;
  function hideSpawnPreview(){if(spawnPreview)spawnPreview.root.hidden=true;}
  function paintSpawnPreview(event,point,position){
   if(!selecting)return;
   if(!spawnPreview){
    const root=doc.createElement('div');root.className='visitor-spawn-preview';root.setAttribute('aria-hidden','true');
    root.innerHTML='<span class="visitor-spawn-ring"></span><span class="visitor-spawn-cursor"><svg viewBox="0 0 24 30" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.5" r="3" fill="currentColor" stroke="none"/><path d="M12 10v9M6 14l6-4 6 4M12 19l-5 8M12 19l5 8"/></svg></span>';
    screen.appendChild(root);spawnPreview={root,ring:root.firstElementChild,cursor:root.lastElementChild};
   }
   const {root,ring,cursor}=spawnPreview,ground=position||point;
   const projected=ground&&scene.project?.(ground.x,(position?.y??.15)+.02,ground.z);
   root.hidden=false;root.classList.toggle('invalid',!position);
   cursor.style.left=event.clientX+'px';cursor.style.top=event.clientY+'px';
   ring.hidden=!projected||!Number.isFinite(projected.x)||!Number.isFinite(projected.y);
   if(!ring.hidden){ring.style.left=projected.x+'px';ring.style.top=projected.y+'px';}
  }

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

  function syncDetailIntent(person){
   const intent=target.kind==='guest'&&!indoors&&person.stage!=='riding'&&
    person.stage!=='shopInside'&&person.stage!=='resting'&&person.shopSeat==null?'visitor-walking':null;
   if(target.intent===intent)return false;
   target.intent=intent;
   scene.setPerspective(camera,target.id,intent);
   return true;
  }

  function open(source,kind){
   const person=source.selected();
   if(target||free||selecting||!allowed()||!publicPose(person))return;
   camera??=ParkPerspectiveCamera.create(canvas,land);
   camera.follow(person,ParkCharacterBody.eyeHeight(person));
   target={id:person.id,source,kind};
   onEnter();
   syncDetailIntent(person);
   screen.classList.add('walking-pov');
   name.textContent=person.name;
   hud.hidden=false;
   exitButton.focus({preventScroll:true});
   invalidate();
  }

  function stop(restoreFocus=true){
   if(free||selecting){
    clearGamePointer();
    visitorPlay.stop();
    const returnTo=playButton;
    playing=false;playPosition=false;playRefresh=0;
    free=null;selecting=false;hideSpawnPreview();keys.clear();held.clear();
    const pointer=freeDrag?.id;freeDrag=null;wasLocked=false;
    if(pointer!==undefined&&canvas.hasPointerCapture(pointer))canvas.releasePointerCapture(pointer);
    if(doc?.pointerLockElement===canvas)doc.exitPointerLock?.();
    scene.setInteractionHighlight?.(null);scene.setPerspective(null);screen.classList.remove('walking-pov','free-walking','free-pov-selecting','visitor-playing','visitor-aim-ready');
    playButton.setAttribute('aria-pressed','false');lookButton.setAttribute('aria-pressed','false');lookButton.textContent='Look around';lookButton.title=lookTitle;
    freeControls.hidden=true;lookButton.hidden=false;exitButton.textContent='Exit POV';activity.hidden=true;hud.hidden=true;
    if(restoreFocus)returnTo.focus({preventScroll:true});invalidate();return;
   }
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

  function step(dt,blocked=false){
   if(free){
    const surface=paths();
    const recovery=visitorPlay?.checkWalking(surface,free);
    if(recovery==='invalid'){stop();notify('The building access is no longer available.');return true;}
    if(recovery==='returned'){keys.clear();held.clear();setFreePose(free);}
    if(playing){
     if(!canPlay()&&visitorPlay.position)visitorPlay.cancel();
     visitorPlay.step();
     if(!visitorPlay.pointerMode&&gamePointer!==null)clearGamePointer();
     if(blocked&&gamePointer!==null){visitorPlay.pointer('cancel');clearGamePointer();}
     playRefresh-=dt;
     if(playRefresh<=0){refreshPlay();playRefresh=visitorPlay.pointerMode?1/30:.10;}
     const exit=visitorPlay.takeReturn();
     if(exit&&surface.canStand(exit.x,exit.z)){
      free={...exit,y:surface.height(exit.x,exit.z)};playPosition=true;
     }
     const position=visitorPlay.position;
     if(position){
      playPosition=true;
      if(blocked){keys.clear();held.clear();}
      else if(visitorPlay.surface)move(position,dt,visitorPlay.surface);
      return setFreePose(position)||visitorPlay.pointerMode;
     }
    }
    const walkingSurface=visitorPlay?.walkSurface(surface,free,keys.size>0||held.size>0)??surface;
    if(!walkingSurface.canStand(free.x,free.z)){
     const message=playPosition?'The return path is no longer available.':'The path under the camera is no longer available.';
     stop();notify(message);return true;
    }
    if(playPosition){playPosition=false;keys.clear();held.clear();return setFreePose(free);}
    if(blocked){keys.clear();held.clear();return recovery==='returned';}
    const moved=move(free,dt,walkingSurface);
    if(moved)walkingSurface.finish?.();
    return (moved&&setFreePose(free))||recovery==='returned';
   }
   if(!target)return false;
   const person=target.source.find(target.id);
   if(!person||person.stage==='gone'){
    stop();
    notify('That person has left the park.');
    return true;
   }
   if(!publicPose(person)){
    if(!indoors)showInterior(person);
    return syncDetailIntent(person);
   }
   const resumed=indoors;
   if(resumed){activity.hidden=true;indoors=false}
   const intentChanged=syncDetailIntent(person);
   return camera.follow(person,ParkCharacterBody.eyeHeight(person),dt,headBob()&&!resumed)||resumed||intentChanged;
  }

  for(const [kind,source] of Object.entries(sources))source.button.addEventListener('click',()=>open(source,kind));
  exitButton.addEventListener('click',()=>stop());
  lookButton.addEventListener('click',()=>{if(free)requestLock();else if(target)setLook(!lookInput)});
  lookButton.addEventListener('keydown',event=>{
   if(!lookInput||indoors||(event.key!=='ArrowLeft'&&event.key!=='ArrowRight'))return;
   event.preventDefault();
   const delta=event.key==='ArrowLeft'?Math.PI/12:-Math.PI/12;
   if(camera.setLookYaw(camera.lookYaw+delta))invalidate();
  });
  function requestLock(){
   if(!free||!canPlay()||!canvas.requestPointerLock||doc?.pointerLockElement===canvas)return;
   try{const result=canvas.requestPointerLock();result?.catch?.(()=>{if(free)syncMouseLook();});}catch{syncMouseLook();}
  }
  const eyeHeight=ParkCharacterBody.eyeHeight({scale:1,stage:'wandering'});
  const setFreePose=pose=>camera.freePose(pose,eyeHeight);
  function move(pose,dt,surface){
   if(!keys.size&&!held.size)return false;
   const moves=new Set();
   for(const key of keys)moves.add(ParkFreeWalk.axes[key]);
   for(const direction of held.values())moves.add(direction);
   return ParkFreeWalk.move(pose,moves,dt,surface);
  }
  const playPose=()=>({...((playing&&visitorPlay.position)||free),eyeHeight});
  function center(){const b=canvas.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2};}
  function crosshairHit(point,shape){
   if(shape)return ParkVisitorPlay.rayHit(playPose(),shape);
   const projected=camera.project(point.x,point.y,point.z),c=center();
   return !!projected&&Math.hypot(projected.x-c.x,projected.y-c.y)<=24;
  }
  function hitsGame(){
   if(!visitorPlay.pointerMode)return false;
   const target=visitorPlay.pointerTarget();
   if(target?.segments)return ParkVisitorPlay.rayHit(playPose(),target);
   const c=center();return ParkVisitorPlay.pointerHit(target,camera.project,c.x,c.y);
  }
  function refreshPlay(){
   const ready=visitorPlay.update(playPose(),canPlay(),crosshairHit);
   const aimed=canPlay()&&(visitorPlay.pointerMode?hitsGame():ready);
   if(aimed)screen.classList.add('visitor-aim-ready');else screen.classList.remove('visitor-aim-ready');
   // White silhouette identifies the prop; green reticle means admission is available.
   scene.setInteractionHighlight?.(canPlay()?(visitorPlay.pointerMode?(aimed?visitorPlay.pointerTarget()?.highlight:null):visitorPlay.highlight):null);
  }
  function syncMouseLook(){
   const locked=doc.pointerLockElement===canvas;
   lookButton.hidden=!canPlay();
   lookButton.setAttribute('aria-pressed',String(locked));
   lookButton.textContent=locked?'Mouse locked':'Click to look';
   lookButton.title=locked?'Move mouse to look · Escape to exit':'Click here or the world to capture mouse · drag if unavailable';
  }
  function clearGamePointer(){
   const pointer=gamePointer;gamePointer=null;
   if(pointer!==null&&canvas.hasPointerCapture?.(pointer))canvas.releasePointerCapture(pointer);
   if(canvas.style)canvas.style.cursor='';
  }
  function freeLook(dx,dy){
   if(!free)return;
   const position=playing&&visitorPlay.position;
   if(!(position?visitorPlay.look(dx,dy):ParkFreeWalk.look(free,dx,dy)))return;
   setFreePose(position||free);refreshPlay();invalidate();
  }
  if(playButton){
   function choosePath(){
    if(free||selecting){stop();return;}
    
    if(!canFree()){notify('Finish or cancel the current tool before entering free POV.');return;}
    if(target)stop(false);
    prepareFree();selecting=true;playing=true;screen.classList.add('free-pov-selecting');
    playButton.setAttribute('aria-pressed','true');name.textContent='Choose a walking path';
    activity.textContent='Click a public path or queue tile · Escape to cancel';activity.hidden=false;
    exitButton.textContent='Cancel';lookButton.hidden=true;freeControls.hidden=true;hud.hidden=false;invalidate();
   }
   playButton.addEventListener('click',choosePath);
   canvas.addEventListener('pointermove',event=>{
    if(!selecting)return;
    const point=scene.pick(event.clientX,event.clientY);
    paintSpawnPreview(event,point,point&&paths().spawn(point.x,point.z));
   });
   canvas.addEventListener('pointerleave',hideSpawnPreview);
   canvas.addEventListener('contextmenu',event=>{
    if(selecting){event.preventDefault();event.stopImmediatePropagation();stop();}
   },true);
   doc.defaultView?.addEventListener('resize',hideSpawnPreview);
   canvas.addEventListener('click',event=>{
    if(!selecting){if(free&&event.pointerType!=='touch')requestLock();return;}
    event.preventDefault();const point=scene.pick(event.clientX,event.clientY),position=point&&paths().spawn(point.x,point.z);
    if(!position){paintSpawnPreview(event,point,null);notify('Choose a public path or queue tile.');return;}
    hideSpawnPreview();selecting=false;free=position;screen.classList.remove('free-pov-selecting');screen.classList.add('walking-pov','free-walking');
    camera??=ParkPerspectiveCamera.create(canvas,land);setFreePose(free);
    visitorPlay?.beginWalking();
    if(playing){screen.classList.add('visitor-playing');visitorPlay.enter();refreshPlay();}
    onEnter();scene.setPerspective(camera,null,'free-walking');name.textContent='Play as a Visitor';activity.textContent='Arrow keys / WASD · Mouse look · Esc to exit';
    exitButton.textContent='Exit POV';syncMouseLook();
    freeControls.hidden=false;
    if(canPlay()){canvas.tabIndex=-1;canvas.focus?.({preventScroll:true});}else exitButton.focus({preventScroll:true});
    requestLock();invalidate();
   });
   doc.addEventListener('pointerlockchange',()=>{
    const locked=doc.pointerLockElement===canvas;
    if(!free){if(locked)doc.exitPointerLock?.();return;}
    // Browser Escape can arrive as pointer-lock loss without a key event.
    if(wasLocked&&!locked){stop();return;}
    wasLocked=locked;if(locked){canvas.tabIndex=-1;canvas.focus?.({preventScroll:true});}syncMouseLook();invalidate();
   });
   doc.addEventListener('pointerlockerror',()=>{if(free)syncMouseLook();});
   doc.addEventListener('mousemove',e=>{if(free&&doc.pointerLockElement===canvas)freeLook(e.movementX,e.movementY);});
   canvas.addEventListener('pointerdown',e=>{
    if(!free||e.button!==0||freeDrag||gamePointer!==null)return;
    const direct=canPlay()&&!visitorPlay.position&&visitorPlay.interact(playPose(),exit=>visitorPlay.walkSurface(paths(),free,false).canStand(exit.x,exit.z),crosshairHit,true);
    if(direct||(canPlay()&&visitorPlay.pointerMode&&hitsGame()&&visitorPlay.pointer('down',true))){
     if(direct){keys.clear();held.clear();playPosition=true;if(visitorPlay.position)setFreePose(visitorPlay.position);}
     e.preventDefault();e.stopImmediatePropagation();gamePointer=e.pointerId;
     if(doc.pointerLockElement!==canvas){try{canvas.setPointerCapture(e.pointerId)}catch{}}
     refreshPlay();invalidate();return;
    }
    if(doc.pointerLockElement===canvas)return;e.preventDefault();
    freeDrag={id:e.pointerId,x:e.clientX,y:e.clientY};try{canvas.setPointerCapture(e.pointerId)}catch{}
   });
   canvas.addEventListener('pointermove',e=>{
    if(gamePointer!==null)return;
    if(freeDrag?.id===e.pointerId&&free){freeLook(e.clientX-freeDrag.x,e.clientY-freeDrag.y);freeDrag.x=e.clientX;freeDrag.y=e.clientY;}
    
   });
   for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{
    if(gamePointer===e.pointerId){
     e.preventDefault();gamePointer=null;visitorPlay.pointer(event==='pointerup'?'up':'cancel');
     if(canvas.style)canvas.style.cursor='';refreshPlay();invalidate();
    }
    if(freeDrag?.id===e.pointerId)freeDrag=null;
   });
   doc.addEventListener('keydown',e=>{
    if(!free&&!selecting)return;
    if(doc.querySelector('dialog[open]'))return;
    const k=e.key.toLowerCase();
    if(k==='escape'){
     e.preventDefault();e.stopImmediatePropagation();
     if(!e.repeat)stop();
     return;
    }
    if(free&&playing&&canPlay()&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
     if(k==='e'||k===' '&&(visitorPlay.position||e.target?.tagName!=='BUTTON')){
      e.preventDefault();e.stopImmediatePropagation();
      if(e.repeat)return;
      if(k==='e'&&visitorPlay.interact(playPose(),exit=>visitorPlay.walkSurface(paths(),free,false).canStand(exit.x,exit.z),crosshairHit)){keys.clear();held.clear();if(visitorPlay.pointerMode&&visitorPlay.position){playPosition=true;setFreePose(visitorPlay.position);}}
      if(k===' ')visitorPlay.input('primary');
      refreshPlay();invalidate();return;
     }
     if(visitorPlay.position&&!visitorPlay.surface)return;
    }
    const direction=ParkFreeWalk.axes[k];if(!free||!direction||e.ctrlKey||e.metaKey||e.altKey)return;
    e.preventDefault();e.stopImmediatePropagation();keys.add(k);invalidate();
   },true);
   doc.addEventListener('keyup',e=>{if(free)keys.delete(e.key.toLowerCase());},true);
   const clearInput=()=>{hideSpawnPreview();keys.clear();held.clear();freeDrag=null;if(gamePointer!==null){visitorPlay.pointer('cancel');clearGamePointer();refreshPlay();invalidate();}};
   doc.defaultView?.addEventListener('blur',clearInput);doc.addEventListener('visibilitychange',()=>{if(doc.hidden){clearInput();if(playing&&visitorPlay.cancel())refreshPlay();}});
   for(const button of freeControls.querySelectorAll('[data-walk]')){
    button.addEventListener('pointerdown',e=>{if(!free||playing&&visitorPlay.position&&!visitorPlay.surface)return;e.preventDefault();held.set(e.pointerId,button.dataset.walk);try{button.setPointerCapture(e.pointerId)}catch{}invalidate();});
    for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,e=>held.delete(e.pointerId));
   }
  }
  return {
   get active(){return !!target||!!free},
   get selecting(){return selecting},
   get turning(){return !!free?(keys.size>0||held.size>0||(playing&&(visitorPlay.moving||visitorPlay.pointerMode))):!!target&&!indoors&&camera.turning},
   paint(kind,person){sources[kind].button.hidden=!publicPose(person)},
   stop,step
  };
 }
 return {connect};
})();
if(typeof module!=='undefined')module.exports=ParkWalkingPOV;
