'use strict';
(function(F){
// Column-major rigid hierarchy. All arrays are allocated once per renderer.
const count=12;
function create(){return {matrices:new Float32Array(count*16),local:new Float32Array(16)};}
function transform(out,x,y,z,rx,ry,rz){
 const a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);
 out[0]=c*e+d*b*f;out[1]=a*f;out[2]=-d*e+c*b*f;out[3]=0;
 out[4]=-c*f+d*b*e;out[5]=a*e;out[6]=d*f+c*b*e;out[7]=0;
 out[8]=d*a;out[9]=-b;out[10]=c*a;out[11]=0;
 out[12]=x;out[13]=y;out[14]=z;out[15]=1;
}
function joint(r,id,parent,x,y,z,rx=0,ry=0,rz=0){
 const m=r.matrices,l=r.local,o=id*16,p=parent*16;transform(l,x,y,z,rx,ry,rz);
 if(parent<0){m.set(l,o);return;}
 for(let j=0;j<4;j++)for(let i=0;i<4;i++)m[o+j*4+i]=m[p+i]*l[j*4]+m[p+4+i]*l[j*4+1]+m[p+8+i]*l[j*4+2]+m[p+12+i]*l[j*4+3];
}
function smooth(t){t=F.clamp(t,0,1);return t*t*(3-2*t);}
function pose(r,e,time){
 const dead=e.hp<=0,walking=e.state==='walk',attacking=e.state==='attack',step=walking?Math.sin(e.walk)*.60:0,fall=dead?smooth(e.elapsed/.65):0;
 let arm=-.22,wrist=-.45,torso=0,twist=0;
 if(attacking){const t=e.elapsed,d=e.def;
  if(t<d.windup){const k=smooth(t/d.windup);arm=-.22-2.12*k;wrist=-.45+.24*k;twist=.45*k;}
  else if(t<d.impact+.14){const k=smooth((t-d.windup)/(d.impact+.14-d.windup));arm=-2.34+1.98*k;wrist=-.21-.55*k;twist=.45-.78*k;torso=.18*k;}
  else{const k=smooth((t-d.impact-.14)/(d.duration-d.impact-.14));arm=-.36+.14*k;wrist=-.76+.31*k;twist=-.33*(1-k);torso=.18*(1-k);}
 }
 const idle=dead?0:Math.sin(time*2.1)*.012,bob=walking?Math.abs(Math.sin(e.walk))*.035:idle;
 joint(r,0,-1,e.x,e.y+.84*(1-fall)+.18*fall+bob,e.z,-fall*Math.PI/2,e.yaw,0);
 joint(r,1,0,0,.025,0,torso,twist,0);
 joint(r,2,1,0,.52,0,-torso*.45,0,0);
 joint(r,3,1,.23,.44,0,-step*.60,0,.10);joint(r,4,3,0,-.28,0,-.28,0,0);
 joint(r,5,1,-.23,.44,0,attacking?arm:arm+step*.55,0,-.12);joint(r,6,5,0,-.28,0,attacking?-.28:-.38,0,0);
 joint(r,7,0,.115,-.025,0,step,0,.035);joint(r,8,7,0,-.385,0,walking?Math.max(0,-step)*.8:0,0,0);
 joint(r,9,0,-.115,-.025,0,-step,0,-.035);joint(r,10,9,0,-.385,0,walking?Math.max(0,step)*.8:0,0,0);
 joint(r,11,6,0,-.265,.015,wrist,0,0);
 return r.matrices;
}
F.skeletonRig={create,pose,count};
})(globalThis.Frost);
