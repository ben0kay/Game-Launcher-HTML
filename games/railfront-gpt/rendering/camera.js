'use strict';
(function(R){
 const C=R.config;
 const modes=Object.freeze({cab:(pose,look)=>({x:pose.x+.46,y:pose.y+2.16,z:pose.z+.36,yaw:pose.yaw+look.yaw,pitch:look.pitch})});
 function create(){return {mode:'cab',yaw:0,pitch:-.045,right:new Float32Array(3),up:new Float32Array(3),forward:new Float32Array(3)};}
 function look(c,dx,dy,invert=true){c.yaw=R.clamp(c.yaw+dx*.0023,-2.1,2.1);c.pitch=R.clamp(c.pitch+dy*.0023*(invert?1:-1),-.85,.72);}
 function update(c,train,aspect){
  const p=modes[c.mode](R.train.pose(train),c),s=Math.sin(p.yaw),a=Math.cos(p.yaw),sp=Math.sin(p.pitch),cp=Math.cos(p.pitch);
  c.x=p.x;c.y=p.y;c.z=p.z;c.aspect=aspect;
  c.right[0]=a;c.right[1]=0;c.right[2]=s;c.forward[0]=s*cp;c.forward[1]=sp;c.forward[2]=-a*cp;c.up[0]=-s*sp;c.up[1]=cp;c.up[2]=a*sp;return c;
 }
 function visible(c,x,z){
  const dx=x* C.chunk-c.x,dz=z*C.chunk-c.z,dy=4-c.y,r=C.chunk*.72+12,f=dx*c.forward[0]+dy*c.forward[1]+dz*c.forward[2],h=c.aspect/C.focal,v=1/C.focal;
  return f+r>=C.near&&f-r<=C.far&&Math.abs(dx*c.right[0]+dz*c.right[2])<=f*h+r*Math.hypot(1,h)&&Math.abs(dx*c.up[0]+dy*c.up[1]+dz*c.up[2])<=f*v+r*Math.hypot(1,v);
 }
 R.camera={create,look,update,visible,modes};
})(globalThis.Rail);
