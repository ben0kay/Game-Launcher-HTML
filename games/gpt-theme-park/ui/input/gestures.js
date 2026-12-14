'use strict';
const ParkInput=(()=>{
 function point(e){return {x:e.clientX,y:e.clientY}}
 function connectPointer({canvas,S,pointers,input,isInPark,active,assetHover,cameraChange,placementActive,
  activeRotationAsset,mobilePreview,startMobileDrag,currentTool,updateGhost,invalidate,rotateBuild,positionMobile,
  isQueue,isPath,tileAt,undoPatrolPoint,cancelPlacement,equipRideAccess,extendQueueAt,build}){
  let gesture=false,pinchDistance=0,touchLocked=false,lastClick=null;
  function resetPointerGesture(){gesture=false;pinchDistance=0;touchLocked=false;canvas.classList.remove('dragging')}
  // Shortest signed twist across the ±π seam.
  function touchTwist(before,after){const a=Math.atan2(before[1].y-before[0].y,before[1].x-before[0].x),b=Math.atan2(after[1].y-after[0].y,after[1].x-after[0].x);return Math.atan2(Math.sin(b-a),Math.cos(b-a))}
  canvas.addEventListener('contextmenu',e=>{if(isInPark())e.preventDefault()});
  canvas.addEventListener('auxclick',e=>{if(active()&&e.button===1)e.preventDefault()});
  function placementWheel(e){
   if(!active())return;e.preventDefault();
   if(!e.deltaY)return;
   // Wheel always zooms, even in placement mode. Keep a held rotation preview anchored.
   if(![...pointers.values()].some(p=>p.middlePlacement))input.lastPointer=point(e);
   cameraChange(()=>S.zoom(Math.exp(Math.max(-300,Math.min(300,e.deltaY))*.0015)));
  }
  canvas.addEventListener('wheel',placementWheel,{passive:false});
  canvas.addEventListener('pointerdown',e=>{
   // Keep hover visible until the same click can become a selected structure.
   // Other buttons, touch, tools and multi-pointer gestures cancel it immediately.
   const holdHover=active()&&e.pointerType==='mouse'&&e.button===0&&!e.altKey&&!pointers.size&&!placementActive()&&!input.patrolDraft;
   if(holdHover)assetHover.hold();else assetHover.clear();
   if(!active()||e.button>2)return;e.preventDefault();
   if(!pointers.size){gesture=e.button!==0||e.altKey;pinchDistance=0;touchLocked=false;input.pathDrag=null}
   const p=point(e),touch=e.pointerType==='touch',record={...p,startX:p.x,startY:p.y,button:e.button,touch,holdHover};
   pointers.set(e.pointerId,record);try{canvas.setPointerCapture(e.pointerId)}catch{}
    if(touch)input.touchSeen=true;else if(!touchLocked)input.mobileTile=null;
    if(pointers.size>1){gesture=true;touchLocked=true;if(input.pathDrag?.tool.directDrag)input.pathDrag.tool.dragCancel?.(input.pathDrag);input.pathDrag=null;const a=[...pointers.values()];pinchDistance=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);input.lastPointer=null;updateGhost();invalidate();return}
    if(!touch&&e.button===1&&placementActive()){
     // Reserve middle-drag for rotation throughout placement, including non-rotatable tools.
     record.middlePlacement=true;record.turnX=p.x;
     record.rotateAsset=activeRotationAsset();
     input.lastPointer=p;updateGhost();invalidate();return;
    }
    if(touch&&input.mobilePan&&placementActive()){gesture=true;input.lastPointer=null;updateGhost();invalidate();return}
    // Direct editor handles take precedence over pinned touch placement.
    if(!gesture&&e.button===0&&!input.patrolDraft){
     const tool=currentTool(),drag=tool?.directDrag&&tool.dragStart?.(p,touch);
     if(drag){input.pathDrag={...drag,tool,pointerId:e.pointerId};input.lastPointer=null;updateGhost();invalidate();return}
    }
    // Record the starting tile and ground contact; never jump the preview under a finger.
    if(touch&&mobilePreview()){startMobileDrag(record,p);input.lastPointer=null;updateGhost();invalidate();return}
    if(!gesture&&e.button===0&&!input.patrolDraft){
     const tool=currentTool(),drag=!tool?.directDrag&&tool?.dragStart?.(p);
     if(drag)input.pathDrag={...drag,tool,pointerId:e.pointerId};
    }
   input.lastPointer=gesture?null:p;updateGhost();invalidate()
  });
  canvas.addEventListener('pointermove',e=>{
   if(!active()){assetHover.clear();return}const p=point(e),old=pointers.get(e.pointerId);
   if(e.pointerType==='mouse'&&!e.buttons&&!pointers.size)assetHover.move(p);
   else if(!(old?.holdHover&&!gesture&&!old.moved&&!e.altKey&&pointers.size===1&&Math.hypot(p.x-old.startX,p.y-old.startY)<=5))assetHover.clear();
    if(e.pointerType==='touch'&&!old)return;
    if(touchLocked&&old){
     const before=[...pointers.values()];pointers.set(e.pointerId,{...old,...p,moved:true});
     if(pointers.size===2){const a=[...pointers.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(pinchDistance>4&&d>4){S.zoom(pinchDistance/d);S.rotate(touchTwist(before,a))}pinchDistance=d;S.pan((a[0].x+a[1].x-before[0].x-before[1].x)/2,(a[0].y+a[1].y-before[0].y-before[1].y)/2)}
     input.lastPointer=null;canvas.classList.add('dragging');updateGhost();invalidate();return;
    }
    if(old?.middlePlacement){
     // Deliberate horizontal movement: a full 144 CSS pixels per quarter turn,
     // in either direction. Retain the remainder so small reversals cannot flip the preview.
     const quarterTurnPixels=144,steps=Math.trunc((p.x-old.turnX)/quarterTurnPixels);
     const record={...old,...p,moved:true,turnX:old.turnX+steps*quarterTurnPixels};
     pointers.set(e.pointerId,record);
     if(steps&&old.rotateAsset&&placementActive()&&old.rotateAsset===activeRotationAsset()){
      rotateBuild(steps);
     }
     return;
    }
    if(old?.touch&&input.mobilePan&&placementActive()){pointers.set(e.pointerId,{...old,...p,moved:true});S.pan(p.x-old.x,p.y-old.y);input.lastPointer=null;canvas.classList.add('dragging');updateGhost();invalidate();return}
    if(old&&input.pathDrag?.tool.directDrag&&input.pathDrag.pointerId===e.pointerId){
     const moved=old.moved||Math.hypot(p.x-old.startX,p.y-old.startY)>3;pointers.set(e.pointerId,{...old,...p,moved});
     if(moved)input.pathDrag.tool.dragMove?.(input.pathDrag,tileAt(p),p);invalidate();return;
    }
    if(old?.touch&&mobilePreview()){const moved=old.moved||Math.hypot(p.x-old.startX,p.y-old.startY)>8;pointers.set(e.pointerId,{...old,...p,moved});if(moved)positionMobile(p,old.previewDrag);return}
    if(e.pointerType!=='touch'){input.mobileTile=null;if(isQueue()&&input.pathAnchor)input.pathAnchor.touchQueue=false;}
    input.lastPointer=p;
    if(old){
    const dx=p.x-old.x,dy=p.y-old.y;
    pointers.set(e.pointerId,{...old,...p,moved:old.moved||Math.hypot(p.x-old.startX,p.y-old.startY)>(old.touch?8:5)});
    if(!input.pathDrag){
     const wasGesture=gesture;if(Math.hypot(p.x-old.startX,p.y-old.startY)>(old.touch?8:5))gesture=true;
     if(gesture){if(old.button===1)S.pan(dx,dy);else if(old.button===2){if(old.moved||Math.hypot(p.x-old.startX,p.y-old.startY)>5){S.rotate((old.moved?dx:p.x-old.startX)*.008)}}else if(e.altKey)S.rotate(dx*.008);else if(old.touch&&!wasGesture)S.pan(p.x-old.startX,p.y-old.startY);else S.pan(dx,dy)}
    }
    canvas.classList.toggle('dragging',gesture);
    if((old.touch&&gesture)||old.button===1||old.button===2)input.lastPointer=null;
   }
   if(input.pathDrag?.pointerId===e.pointerId&&!gesture)input.pathDrag.tool.dragMove?.(input.pathDrag,tileAt(p));
   updateGhost();invalidate()
  });
  function finish(e,cancel=false){
   const old=pointers.get(e.pointerId);if(!old)return;pointers.delete(e.pointerId);
   // Recognize completed, stationary mouse clicks; never consume touch or drag gestures.
   const p=point(e),click=!cancel&&!gesture&&!touchLocked&&!pointers.size&&old.button===0&&!old.touch&&!old.moved&&active()&&Math.hypot(p.x-old.startX,p.y-old.startY)<=5;
   const doubleClick=click&&lastClick&&e.timeStamp-lastClick.time>=0&&e.timeStamp-lastClick.time<=450&&Math.hypot(p.x-lastClick.x,p.y-lastClick.y)<=8;
   lastClick=click&&!doubleClick?{...p,time:e.timeStamp}:null;
    if(touchLocked){input.pathDrag=null;input.lastPointer=null;if(!pointers.size)resetPointerGesture();else if(pointers.size===2){const a=[...pointers.values()];pinchDistance=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}updateGhost();invalidate();return}
    if(old.middlePlacement){if(!pointers.size)resetPointerGesture();input.lastPointer=!cancel&&active()?point(e):null;updateGhost();invalidate();return}
    if(input.pathDrag?.tool.directDrag&&input.pathDrag.pointerId===e.pointerId){const drag=input.pathDrag;input.pathDrag=null;if(cancel)drag.tool.dragCancel?.(drag);else drag.tool.dragCommit(point(e),old.touch,drag,old.moved);if(!pointers.size)resetPointerGesture();input.lastPointer=null;updateGhost();invalidate();return}
    if(old.touch&&(input.mobilePan&&placementActive()||mobilePreview())){if(!cancel&&active()&&!input.mobilePan&&mobilePreview()){if(old.moved||Math.hypot(e.clientX-old.startX,e.clientY-old.startY)>8)positionMobile(point(e),old.previewDrag);else if(currentTool()?.directDrag)currentTool().commit(point(e),true,tileAt(point(e)));}if(!pointers.size)resetPointerGesture();input.lastPointer=null;updateGhost();invalidate();return}
    const tool=currentTool();
    if(!cancel&&old.button===2&&!old.moved&&active()&&Math.hypot(e.clientX-old.startX,e.clientY-old.startY)<=5&&(tool||input.patrolDraft)){
     gesture=true;input.pathDrag=null;input.lastPointer=null;
     if(input.patrolDraft){undoPatrolPoint();updateGhost();invalidate()}
     else if(tool?.undo){tool.undo();updateGhost();invalidate()}
     else cancelPlacement(tool,'right-click');
    }
   else if(doubleClick&&extendQueueAt?.(p)){input.pathDrag=null;}
   else if(!cancel&&!gesture&&!pointers.size&&old.button===0&&!old.moved&&active()&&Math.hypot(e.clientX-old.startX,e.clientY-old.startY)<=(old.touch?8:5)&&(!isPath()||!input.pathAnchor)&&equipRideAccess(point(e),old.touch)){input.pathDrag=null;}
   else if(input.pathDrag?.pointerId===e.pointerId){
    const drag=input.pathDrag;input.pathDrag=null;
    if(!cancel&&!gesture&&!pointers.size&&active()&&drag.tool===tool)tool.dragCommit(point(e),old.touch,drag,old.moved);
    else{updateGhost();invalidate()}
   }else if(!cancel&&!gesture&&!pointers.size&&old.button===0&&!old.moved&&active()&&Math.hypot(e.clientX-old.startX,e.clientY-old.startY)<=(old.touch?8:5))build(point(e),old.touch);
   // build()/inspectStructure() has synchronously committed selection above.
   // Clearing now cannot expose an untinted frame during the press-to-click handoff.
   if(old.holdHover)assetHover.clear();
   if(!pointers.size)resetPointerGesture()
   if(e.pointerType==='touch'){input.lastPointer=null;updateGhost();invalidate()}
  }
  canvas.addEventListener('pointerup',e=>finish(e));canvas.addEventListener('pointercancel',e=>finish(e,true));canvas.addEventListener('lostpointercapture',e=>finish(e,true));canvas.addEventListener('pointerleave',()=>{assetHover.clear();if(!pointers.size){input.lastPointer=null;updateGhost();invalidate()}});
 }
 function connectKeyboard({document,S,blocked,walkingPOV,escape,cameraChange,rotateBuild}){
  document.addEventListener('keydown',e=>{if(blocked(e))return;const k=e.key.toLowerCase();if(walkingPOV?.active){if(k==='escape'){e.preventDefault();walkingPOV.stop()}return}if(k==='escape'){escape();return}
  if(!S.available)return;const moves={arrowleft:[35,0],a:[35,0],arrowright:[-35,0],d:[-35,0],arrowup:[0,35],w:[0,35],arrowdown:[0,-35],s:[0,-35]};if(moves[k]){e.preventDefault();cameraChange(()=>S.pan(...moves[k]))}else if(k==='q'||k==='e'){e.preventDefault();cameraChange(()=>S.rotate(k==='q'?-.13:.13))}else if(k==='+'||k==='='){e.preventDefault();cameraChange(()=>S.zoom(.87))}else if(k==='-'){e.preventDefault();cameraChange(()=>S.zoom(1.15))}else if(k==='r')rotateBuild()});
 }
 return {connectPointer,connectKeyboard};
})();
if(typeof module!=='undefined')module.exports=ParkInput;
