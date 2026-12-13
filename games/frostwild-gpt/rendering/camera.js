'use strict';
(function(F){
const C=F.config;
function create(){return {right:new Float32Array(3),up:new Float32Array(3),forward:new Float32Array(3),x:0,y:0,z:0,aspect:1,h:1,v:1,hn:1,vn:1};}
function update(c,p,aspect,shake,bobEnabled=true){
 const gait=bobEnabled?(p.gait||0):0,phase=p.bob||0,amp=p.sprinting?.048:.027;
 const sway=Math.sin(phase)*gait,vertical=(1-Math.cos(phase*2))*.5*amp*gait;
 const yaw=p.yaw+(shake?.yaw||0)+sway*.0025,pitch=F.clamp(p.pitch+(shake?.pitch||0)+Math.sin(phase*2)*gait*.003,-1.55,1.55);
 const s=Math.sin(yaw),a=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
 c.right[0]=a;c.right[1]=0;c.right[2]=s;
 c.forward[0]=s*cp;c.forward[1]=sp;c.forward[2]=-a*cp;
 c.up[0]=-s*sp;c.up[1]=cp;c.up[2]=a*sp;
 const roll=(shake?.roll||0)+sway*.006,cr=Math.cos(roll),sr=Math.sin(roll);
 for(let i=0;i<3;i++){const r=c.right[i],u=c.up[i];c.right[i]=r*cr+u*sr;c.up[i]=u*cr-r*sr;}
 c.x=p.x+Math.cos(p.yaw)*sway*.014;c.y=p.y+vertical;c.z=p.z+Math.sin(p.yaw)*sway*.014;c.aspect=aspect;c.h=aspect/C.focal;c.v=1/C.focal;c.hn=Math.hypot(1,c.h);c.vn=Math.hypot(1,c.v);
 return c;
}
function visible(c,o){
 const dx=o.x-c.x,dy=o.y-c.y,dz=o.z-c.z,r=o.r;
 const f=dx*c.forward[0]+dy*c.forward[1]+dz*c.forward[2];
 if(f+r<C.near||f-r>C.far)return false;
 const x=dx*c.right[0]+dy*c.right[1]+dz*c.right[2],y=dx*c.up[0]+dy*c.up[1]+dz*c.up[2];
 return Math.abs(x)<=f*c.h+r*c.hn&&Math.abs(y)<=f*c.v+r*c.vn;
}
function resolution(w,h,dpr,quality){
 const scale=Math.min(2,quality*Math.min(dpr||1,1.25),Math.sqrt(C.maxPixels/(Math.max(1,w)*Math.max(1,h))));
 return [Math.max(1,Math.floor(w*scale)),Math.max(1,Math.floor(h*scale))];
}
F.camera={create,update,visible,resolution};
})(globalThis.Frost);
