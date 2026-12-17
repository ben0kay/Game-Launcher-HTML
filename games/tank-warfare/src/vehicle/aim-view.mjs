import * as T from 'three';
import {WORLD,height} from '../world-data.mjs?v=6';
import {traceGround} from './aim-state.mjs';
// Cursor aim uses the terrain heightfield, not a scan of scene meshes.
// Range is an estimated terrain distance; the second marker represents
// the actual barrel direction while the turret traverses.
export function createAimView({camera,host,tank,reticle,marker,rangeLabel,statusLabel,dispersion}){
 const ndc=new T.Vector2(0,.18),raycaster=new T.Raycaster(),target=new T.Vector3(),projected=new T.Vector3();
 let timer=1,markerTimer=1,result=null,rangeText='',statusText='';
 function pointer(clientX,clientY){
  const b=host.getBoundingClientRect();ndc.set(Math.max(-1,Math.min(1,(clientX-b.left)/Math.max(1,b.width)*2-1)),Math.max(-1,Math.min(1,1-(clientY-b.top)/Math.max(1,b.height)*2)));
  placeCursor();
 }
 function placeCursor(){reticle.style.left=((ndc.x+1)*50)+'%';reticle.style.top=((1-ndc.y)*50)+'%';}
 function reset(){ndc.set(0,.18);timer=markerTimer=1;result=null;placeCursor();}
 function update(dt,force=false){
  timer+=dt;markerTimer+=dt;
  if(force||timer>=1/30||!result){
   timer=0;camera.updateMatrixWorld(true);raycaster.setFromCamera(ndc,camera);
   result=traceGround(raycaster.ray.origin,raycaster.ray.direction,height,WORLD.limit);
   target.set(result.x,result.y,result.z);
  }
  tank.aimAt(target,dt);
  reticle.style.setProperty('--accuracy-diameter',Math.round(dispersion.radius()*2)+'px');
  if(force||markerTimer>=1/15){
   markerTimer=0;const muzzle=tank.muzzlePose(),actual=traceGround(muzzle.origin,muzzle.direction,height,WORLD.limit);
   const range=Math.round(muzzle.origin.distanceTo(target)),text=(result.hit?'':'~')+range+' m';
   if(text!==rangeText){rangeText=text;rangeLabel.textContent=text;}
   const angularError=Math.acos(Math.max(-1,Math.min(1,muzzle.direction.dot(projected.copy(target).sub(muzzle.origin).normalize()))));
   const ready=tank.aim.cooldown<=0,aligned=angularError<.045;
   const status=!ready?'RELOADING':aligned?'READY':'TRAVERSING';
   if(status!==statusText){statusText=status;statusLabel.textContent=status;reticle.dataset.status=status.toLowerCase();}
   projected.set(actual.x,actual.y,actual.z).project(camera);
   const visible=projected.z>-1&&projected.z<1&&Math.abs(projected.x)<1&&Math.abs(projected.y)<1;
   marker.hidden=!visible;
   if(visible){marker.style.left=((projected.x+1)*50)+'%';marker.style.top=((1-projected.y)*50)+'%';}
  }
 }
 reset();return {pointer,update,reset,cursor:()=>ndc};
}
