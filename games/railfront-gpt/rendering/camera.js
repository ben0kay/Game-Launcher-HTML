'use strict';
(function(R){
 const C=R.config;
 const modes=Object.freeze({cab:(pose,look)=>({frame:R.route.frame(pose),eye:[.46,2.16+R.route.definition.railTop,.36],yaw:look.yaw,pitch:look.pitch})});
 function create(){return {mode:'cab',yaw:0,pitch:-.045,right:new Float32Array(3),up:new Float32Array(3),forward:new Float32Array(3)};}
 function look(c,dx,dy,invert=true){c.yaw=R.clamp(c.yaw+dx*.0023,-2.1,2.1);c.pitch=R.clamp(c.pitch+dy*.0023*(invert?1:-1),-.85,.72);}
 function update(c,train,aspect){
  const p=modes[c.mode](R.train.pose(train),c),s=Math.sin(p.yaw),a=Math.cos(p.yaw),sp=Math.sin(p.pitch),cp=Math.cos(p.pitch),Q=R.route;
  const eye=Q.point(p.frame,p.eye);c.x=eye[0];c.y=eye[1];c.z=eye[2];c.aspect=aspect;
  c.right.set(Q.vector(p.frame,[a,0,s]));c.forward.set(Q.vector(p.frame,[s*cp,sp,-a*cp]));c.up.set(Q.vector(p.frame,[-s*sp,cp,a*sp]));return c;
 }
 function visible(c,x,z){
  // Conservative sphere includes hills, trees, and centreline-owned rail overhang.
  const dx=x*C.chunk-c.x,dz=z*C.chunk-c.z,dy=6-c.y,r=126,f=dx*c.forward[0]+dy*c.forward[1]+dz*c.forward[2],h=c.aspect/C.focal,v=1/C.focal;
  return f+r>=C.near&&f-r<=C.far&&Math.abs(dx*c.right[0]+dz*c.right[2])<=f*h+r*Math.hypot(1,h)&&Math.abs(dx*c.up[0]+dy*c.up[1]+dz*c.up[2])<=f*v+r*Math.hypot(1,v);
 }
 R.camera={create,look,update,visible,modes};
})(globalThis.Rail);
