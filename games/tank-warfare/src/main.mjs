import * as T from 'three';
import {WORLD,height,roadX,createWorld,clamp} from './world-data.mjs?v=9';
import {step,resetState,angleDelta} from './drive.mjs?v=9';
import {createLandscape} from './landscape.mjs?v=9';
import {createTank} from './tank.mjs?v=9';
import {createLighting} from './rendering/lighting.mjs';
import {createCinematic} from './rendering/cinematic.mjs?v=5';
import {createAimView} from './vehicle/aim-view.mjs?v=8';
import {createShotEffects} from './vehicle/shot-effects.mjs?v=8';
import {cursorCameraResponse,advanceEdgeCamera} from './rendering/camera-response.mjs?v=9';
import {createTeams,playerSpawn,TEAM_CONFIG} from './teams/team-state.mjs?v=10';
import {createTeamRender} from './teams/team-render.mjs?v=10';
import {createTreadMarks} from './vehicle/tread-marks.mjs';
import {createVehicleAudio} from './vehicle/vehicle-audio.mjs';
import {createDispersion,arcadeSpread} from './vehicle/dispersion.mjs';
const $=id=>document.getElementById(id);
import {createGraphicsSettings} from './rendering/graphics-settings.mjs';
export async function start(){
 const host=$('world'),query=new URLSearchParams(location.search);
 let renderer;
 async function make(forceWebGL){const r=new T.WebGPURenderer({antialias:true,forceWebGL});try{await r.init();return r;}catch(e){try{r.dispose();}catch{}throw e;}}
 try{renderer=await make(query.get('renderer')==='webgl'||!navigator.gpu);}catch(e){console.warn('WebGPU initialization failed; trying WebGL',e);renderer=await make(true);}
 host.appendChild(renderer.domElement);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.info.autoReset=false;
 const backend=renderer.backend?.isWebGPUBackend?'WebGPU':renderer.backend?.isWebGLBackend?'WebGL 2':'Three.js';
 const scene=new T.Scene();scene.background=new T.Color(0xc4cbbb);scene.fog=new T.FogExp2(0xc0ccd0,.00235);
 const camera=new T.PerspectiveCamera(57,1,.15,2300);
 const lighting=createLighting(scene);
 const world=createWorld(),land=createLandscape(scene,world),tank=createTank(scene),teams=createTeams(world),teamView=createTeamRender(scene,teams);
 const dispersion=createDispersion(),effects=createShotEffects(scene),aimView=createAimView({camera,host,tank,reticle:$('aim-reticle'),marker:$('barrel-marker'),rangeLabel:$('aim-range'),statusLabel:$('aim-status'),dispersion});
 const marks=createTreadMarks(scene),audio=createVehicleAudio();
 const soundBox=$('sound');audio.setEnabled(soundBox.checked);
 soundBox.addEventListener('change',()=>{audio.setEnabled(soundBox.checked);if(soundBox.checked)void audio.unlock();});
 function unlockAudio(){if(soundBox.checked)void audio.unlock().then(ok=>{if(!ok&&!audio.available()){soundBox.checked=false;soundBox.disabled=true;soundBox.closest('label').title='Audio unavailable';}});}
 let fireRequested=false;
 const cinematic=await createCinematic(renderer,scene,camera);
 let textureNote='Procedural materials';land.photoStatus.then(results=>{textureNote=results.every(Boolean)?'Photo materials':results.some(Boolean)?'Mixed materials':'Procedural materials';});
 let state=playerSpawn(),teamPhase=0,edgeActive=false,keys=new Set(),paused=false,hidden=document.hidden,orbit=0,elevation=.36,distance=13,drag=null,acc=0,last=0,hudTime=0,frames=0,frameTime=0;
 const target=new T.Vector3(),desired=new T.Vector3(),look=new T.Vector3(),camYaw={value:0};let cameraReady=false;
 const map=$('map'),ctx=map.getContext('2d'),mapBase=document.createElement('canvas');mapBase.width=mapBase.height=144;const mc=mapBase.getContext('2d');
 const scale=144/WORLD.size;const mx=x=>72-x*scale,mz=z=>72-z*scale;
 for(let j=0;j<144;j+=3)for(let i=0;i<144;i+=3){const h=height((72-i)/scale,(72-j)/scale);mc.fillStyle='rgb('+Math.round(49+h*.9)+','+Math.round(70+h*.8)+','+Math.round(46+h*.7)+')';mc.fillRect(i,j,3,3);}
 mc.beginPath();for(let z=-WORLD.size/2;z<=WORLD.size/2;z+=4){const x=mx(roadX(z)),y=mz(z);if(z===-WORLD.size/2)mc.moveTo(x,y);else mc.lineTo(x,y);}mc.strokeStyle='#baad82';mc.lineWidth=2;mc.stroke();mc.fillStyle='#243c26';for(const t of world.trees)mc.fillRect(mx(t.x),mz(t.z),1,1);
 const graphics=createGraphicsSettings({renderer,camera,host,lighting,land,cinematic,deviceRatio:()=>window.devicePixelRatio});
 const qualitySelect=$('quality'),bloomBox=$('bloom'),bloomLabel=bloomBox.closest('label');
 function syncBloom(){
  const unavailable=!cinematic.available(),low=graphics.quality()==='low';
  const disabled=unavailable||low,checked=!disabled&&graphics.bloomRequested();
  if(bloomBox.disabled!==disabled)bloomBox.disabled=disabled;
  if(bloomBox.checked!==checked)bloomBox.checked=checked;
  const title=unavailable?'Bloom unavailable on this renderer':low?'Bloom requires Medium or High graphics':'Toggle cinematic bloom';
  if(bloomLabel.title!==title)bloomLabel.title=title;
 }
 if(matchMedia('(pointer:coarse)').matches||backend==='WebGL 2')qualitySelect.value='medium';
 graphics.requestQuality(qualitySelect.value);graphics.requestBloom(bloomBox.checked);graphics.flush();syncBloom();
 window.addEventListener('resize',graphics.requestResize);
 qualitySelect.addEventListener('change',()=>{graphics.requestQuality(qualitySelect.value);syncBloom();});
 bloomBox.addEventListener('change',()=>graphics.requestBloom(bloomBox.checked));
 function reset(){state=playerSpawn();teams.reset(state);teamPhase=0;edgeActive=false;acc=0;orbit=0;elevation=.36;distance=13;cameraReady=false;keys.clear();fireRequested=false;dispersion.reset();effects.reset();marks.reset();audio.reset();tank.reset();aimView.reset();tank.update(state);updateCamera(1);teamView.update(1,camera,state);aimView.update(0,true);land.update(camera.position.x,camera.position.z,true);marks.update(state);}
 function pause(value){paused=value;edgeActive=false;audio.setPaused(value||hidden);keys.clear();fireRequested=false;drag=null;acc=0;last=0;$('pause').textContent=value?'Resume':'Pause';$('status').hidden=!value;$('status-title').textContent='Range paused';$('status-text').textContent='Your tank is ready when you are.';$('resume').hidden=!value;}
 const controls=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyC','KeyR','Escape']);
 window.addEventListener('keydown',e=>{if(e.target instanceof HTMLSelectElement||e.target instanceof HTMLInputElement||(e.target instanceof HTMLButtonElement&&e.code==='Space'))return;if(!controls.has(e.code))return;if(!paused)unlockAudio();e.preventDefault();if(e.repeat&&['KeyC','KeyR','Escape'].includes(e.code))return;if(e.code==='Escape'){pause(!paused);return;}if(paused)return;if(e.code==='KeyR')reset();else if(e.code==='KeyC'){orbit=0;elevation=.36;distance=13;edgeActive=false;aimView.reset();}else keys.add(e.code);});
 document.querySelector('.actions').addEventListener('focusin',()=>{keys.clear();edgeActive=false;});
 window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{edgeActive=false;keys.clear();fireRequested=false;drag=null;});
 document.addEventListener('visibilitychange',()=>{hidden=document.hidden;edgeActive=false;audio.setPaused(paused||hidden);keys.clear();fireRequested=false;drag=null;last=0;acc=0;});
 for(const b of document.querySelectorAll('[data-key]')){const key=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();if(!paused){unlockAudio();b.setPointerCapture(e.pointerId);keys.add(key);}});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>keys.delete(key));}
 host.addEventListener('contextmenu',e=>e.preventDefault());
 host.addEventListener('pointerdown',e=>{
  if(paused)return;unlockAudio();
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  if(e.pointerType==='touch'){edgeActive=false;aimView.pointer(e.clientX,e.clientY);return;}
  if(e.button===0){edgeActive=true;e.preventDefault();aimView.pointer(e.clientX,e.clientY);fireRequested=true;return;}
  if((e.button===2||e.button===1)&&!drag){edgeActive=false;e.preventDefault();drag={id:e.pointerId,x:e.clientX,y:e.clientY};host.setPointerCapture(e.pointerId);}
 });
 host.addEventListener('pointermove',e=>{
  if(paused)return;
  if(drag&&drag.id===e.pointerId){orbit-=(e.clientX-drag.x)*.006;elevation=clamp(elevation+(e.clientY-drag.y)*.004,.12,.95);drag.x=e.clientX;drag.y=e.clientY;return;}
  edgeActive=e.pointerType!=='touch';aimView.pointer(e.clientX,e.clientY);
 });
 host.addEventListener('pointerleave',()=>{edgeActive=false;});
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(evt,()=>{drag=null;});
 $('fire-touch').addEventListener('pointerdown',e=>{e.preventDefault();if(!paused){unlockAudio();fireRequested=true;}});
 host.addEventListener('wheel',e=>{e.preventDefault();distance=clamp(distance+e.deltaY*.015,7,30);},{passive:false});
 $('reset').onclick=reset;$('pause').onclick=()=>pause(!paused);$('resume').onclick=()=>pause(false);
 const is=(...k)=>k.some(v=>keys.has(v));
 function updateCamera(dt){
  const cursor=aimView.cursor();if(edgeActive&&!drag){const next=advanceEdgeCamera(orbit,elevation,cursor.x,cursor.y,dt);orbit=next.orbit;elevation=next.elevation;}
  const response=cursorCameraResponse(cursor.x,cursor.y),effectiveElevation=clamp(elevation+response.elevation,.09,1.05);
  const a=state.yaw+orbit+response.yaw,b=1-Math.exp(-dt*5);if(!cameraReady)camYaw.value=a;else camYaw.value+=angleDelta(a,camYaw.value)*b;
  const yaw=camYaw.value;target.set(state.x,tank.root.position.y+2.0,state.z);
  desired.set(target.x-Math.sin(yaw)*Math.cos(effectiveElevation)*distance,target.y+Math.sin(effectiveElevation)*distance,target.z-Math.cos(yaw)*Math.cos(effectiveElevation)*distance);
  desired.y=Math.max(desired.y,height(desired.x,desired.z)+1.4);
  target.y+=response.lookHeight;target.x+=Math.cos(yaw)*response.lookSide;target.z-=Math.sin(yaw)*response.lookSide;
  if(!cameraReady){camera.position.copy(desired);look.copy(target);cameraReady=true;}else{camera.position.lerp(desired,b);look.lerp(target,b);}
  camera.position.y=Math.max(camera.position.y,height(camera.position.x,camera.position.z)+1.3);camera.lookAt(look);
  lighting.follow(state.x,height(state.x,state.z),state.z);
 }
 function hud(){
  $('speed').textContent=Math.round(Math.abs(state.speed)*3.6);const deg=(360-state.yaw*180/Math.PI+360)%360;
  $('heading').textContent=['N','NE','E','SE','S','SW','W','NW'][Math.round(deg/45)%8]+' · '+Math.round(deg)%360+'°';
  $('position').textContent=Math.round(state.x)+' / '+Math.round(state.z)+' m';
  $('fps-counter').textContent=(frameTime?Math.round(frames/frameTime):'—')+' FPS';
  $('triangle-counter').textContent=Number.isFinite(renderer.info.render.triangles)?Math.round(renderer.info.render.triangles).toLocaleString('en-CA')+' TRI':'— TRI';
  $('performance').textContent=backend+' · '+textureNote+' · '+(land.animatedGrass()?'Wind grass':'Static grass')+' · '+cinematic.status()+' · AI '+(teamView.stats().near+teamView.stats().far)+'/'+teams.agents.length;
  ctx.clearRect(0,0,144,144);ctx.drawImage(mapBase,0,0);
  for(const zone of world.spawnZones){ctx.strokeStyle=zone.color;ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(mx(zone.x),mz(zone.z),40*scale,0,Math.PI*2);ctx.stroke();}
  ctx.fillStyle='#d8c4a0';for(const b of world.buildings)ctx.fillRect(mx(b.x)-1,mz(b.z)-1,2,2);
  for(const a of teams.agents){ctx.fillStyle=a.team==='blue'?'#78aaf0':'#e47e70';ctx.fillRect(mx(a.x)-1,mz(a.z)-1,2,2);}
  ctx.save();ctx.translate(mx(state.x),mz(state.z));ctx.rotate(-state.yaw);ctx.fillStyle='#f6e2a6';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,5);ctx.lineTo(0,3);ctx.lineTo(-5,5);ctx.closePath();ctx.fill();ctx.restore();
  frames=0;frameTime=0;
 }
 reset();
 // Compile both renderer backends through their shared node pipeline. If the
 // device rejects the wind shader, retain full-map static blade geometry.
 try{await renderer.compileAsync(scene,camera);}catch(error){console.warn('Grass shader preflight failed; using static blades.',error);land.useStaticGrass();land.update(camera.position.x,camera.position.z,true);await renderer.compileAsync(scene,camera);}
 renderer.info.reset();cinematic.render();syncBloom();$('status').hidden=true;hud();
 renderer.setAnimationLoop(time=>{
  if(hidden||paused){last=0;return;}
  if(graphics.flush())syncBloom();
  const elapsed=last?Math.max(0,(time-last)/1000):1/60;last=time;const dt=Math.min(.1,elapsed);acc+=dt;
  const input={forward:is('KeyW','ArrowUp'),reverse:is('KeyS','ArrowDown'),left:is('KeyA','ArrowLeft'),right:is('KeyD','ArrowRight'),brake:is('Space')};
  let count=0;while(acc>=1/60&&count++<6){step(state,input,teams.playerCollision,1/60);teams.updatePlayer(state);if(++teamPhase>=60/TEAM_CONFIG.physicsHz){teamPhase=0;teams.advance(state);}acc-=1/60;}if(count>6)acc=0;
  dispersion.update(state.speed,dt);tank.update(state,dt);updateCamera(dt);teamView.update(clamp((teamPhase+acc*60)/(60/TEAM_CONFIG.physicsHz),0,1),camera,state);aimView.update(dt,fireRequested);
  if(fireRequested){fireRequested=false;if(tank.fire()){effects.fire(tank,state,arcadeSpread(dispersion.radius(),host.clientHeight,camera.fov));dispersion.fired();audio.fire();}}
  marks.update(state);audio.update(state,input,dt);effects.update(dt);land.update(camera.position.x,camera.position.z);renderer.info.reset();cinematic.render();syncBloom();frames++;frameTime+=elapsed;hudTime+=elapsed;if(hudTime>=.45){hud();hudTime=0;}
 });
}
