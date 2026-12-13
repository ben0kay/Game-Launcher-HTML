'use strict';
(function(R){
 const C=R.config,keys=new Set(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
 const modes=Object.freeze({
  cab:{label:'Interior',hint:'Click cab buttons · drag levers · right drag to look · R resets'},
  orbit:{label:'Orbit',hint:'Right or left drag to orbit · scroll to zoom · R resets'},
  free:{label:'Free roam',hint:'WASD to fly · Q/E down/up · Shift faster · right drag to look · R resets'}
 });
 function create(){return {mode:'cab',yaw:0,pitch:-.045,radius:21,position:null,keys:new Set(),right:new Float32Array(3),up:new Float32Array(3),forward:new Float32Array(3)};}
 function setMode(c,mode,train){
  if(!modes[mode])return false;
  c.mode=mode;c.keys.clear();c.position=null;c.yaw=0;c.pitch=-.045;c.radius=21;
  if(mode==='orbit'){c.yaw=-2.12;c.pitch=-.32;}
  if(mode==='free'){
   const f=R.route.frame(R.train.pose(train)),p=R.route.point(f,[12,7,-13]),target=R.route.point(f,[0,2,-3.2]);
   c.position=p;const dx=target[0]-p[0],dy=target[1]-p[1],dz=target[2]-p[2];
   c.yaw=Math.atan2(dx,-dz);c.pitch=Math.atan2(dy,Math.hypot(dx,dz));
  }
  return true;
 }
 function look(c,dx,dy,invert=true){
  c.yaw+=dx*.0023;
  if(c.mode==='cab')c.yaw=R.clamp(c.yaw,-2.1,2.1);else c.yaw=Math.atan2(Math.sin(c.yaw),Math.cos(c.yaw));
  c.pitch=R.clamp(c.pitch+dy*.0023*(invert?1:-1),c.mode==='orbit'?-1.25:c.mode==='free'?-1.48:-.85,c.mode==='orbit'?-.10:c.mode==='free'?1.48:.72);
 }
 function zoom(c,delta){if(c.mode!=='orbit')return false;c.radius=R.clamp(c.radius*Math.exp(R.clamp(delta,-200,200)*.0015),11,65);return true;}
 function key(c,code,down){if(!keys.has(code))return false;if(!down){c.keys.delete(code);return true;}if(c.mode!=='free')return false;c.keys.add(code);return true;}
 function active(c){return c.mode==='free'&&[...c.keys].some(k=>!k.startsWith('Shift'));}
 function step(c,dt){
  if(!active(c)||!c.position)return;
  const k=c.keys,axis=(a,b)=>Number(a.some(v=>k.has(v)))-Number(b.some(v=>k.has(v))),f=axis(['KeyW','ArrowUp'],['KeyS','ArrowDown']),r=axis(['KeyD','ArrowRight'],['KeyA','ArrowLeft']),u=axis(['KeyE'],['KeyQ']);
  const speed=(k.has('ShiftLeft')||k.has('ShiftRight')?65:16)*R.clamp(dt,0,.1)/Math.max(1,Math.hypot(f,r,u)),s=Math.sin(c.yaw),a=Math.cos(c.yaw),p=c.position,half=C.worldSize/2-2;
  p[0]=R.clamp(p[0]+speed*(f*s+r*a),-half,half);
  p[2]=R.clamp(p[2]+speed*(-f*a+r*s),-half,half);
  p[1]=R.clamp(p[1]+speed*u,R.terrain.height(p[0],p[2])+1.5,250);
 }
 function update(c,train,aspect){
  const Q=R.route,frame=Q.frame(R.train.pose(train)),s=Math.sin(c.yaw),a=Math.cos(c.yaw),sp=Math.sin(c.pitch),cp=Math.cos(c.pitch);
  const right=[a,0,s],forward=[s*cp,sp,-a*cp],up=[-s*sp,cp,a*sp];let eye;
  if(c.mode==='cab'){
   eye=Q.point(frame,[.46,2.16+Q.definition.railTop,.36]);
   c.right.set(Q.vector(frame,right));c.forward.set(Q.vector(frame,forward));c.up.set(Q.vector(frame,up));
  }else if(c.mode==='orbit'){
   const target=Q.point(frame,[0,2,-3.2]),v=Q.vector(frame,forward);
   eye=target.map((n,i)=>n-v[i]*c.radius);
   eye[1]=Math.max(eye[1],R.terrain.height(eye[0],eye[2])+1.5);
   // Re-aim after terrain clearance correction.
   const dx=target[0]-eye[0],dy=target[1]-eye[1],dz=target[2]-eye[2],h=Math.hypot(dx,dz),len=Math.hypot(dx,dy,dz);
   c.forward.set([dx/len,dy/len,dz/len]);c.right.set([-dz/h,0,dx/h]);c.up.set([-dx*dy/(h*len),h/len,-dz*dy/(h*len)]);
  }else{
   if(!c.position)setMode(c,'free',train);
   eye=c.position;c.right.set(right);c.forward.set(forward);c.up.set(up);
  }
  c.x=eye[0];c.y=eye[1];c.z=eye[2];c.aspect=aspect;return c;
 }
 function visible(c,x,z){
  const dx=x*C.chunk-c.x,dz=z*C.chunk-c.z,dy=6-c.y,r=126,f=dx*c.forward[0]+dy*c.forward[1]+dz*c.forward[2],h=c.aspect/C.focal,v=1/C.focal;
  return f+r>=C.near&&f-r<=C.far&&Math.abs(dx*c.right[0]+dy*c.right[1]+dz*c.right[2])<=f*h+r*Math.hypot(1,h)&&Math.abs(dx*c.up[0]+dy*c.up[1]+dz*c.up[2])<=f*v+r*Math.hypot(1,v);
 }
 R.camera={create,look,update,visible,modes,setMode,zoom,key,active,step};
})(globalThis.Rail);
