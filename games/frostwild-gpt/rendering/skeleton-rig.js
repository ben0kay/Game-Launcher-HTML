'use strict';
(function(F){
// Column-major rigid hierarchy. All arrays are allocated once per renderer.
const count=14;
function create(){return {matrices:new Float32Array(count*16),local:new Float32Array(16),attack:new Float32Array(11)};}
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
// Authored attack keyframes: torso pitch/twist, sword shoulder pitch/yaw/roll,
// elbow flex, wrist pitch/roll, free arm pitch, weight shift and knee flex.
const frames=[
 [0,.10,-.06,-.70,0,-.16,-.58,-.12,0,-.32,0,.08],
 [.32,-.09,-.38,-2.38,-.20,-.28,-.52,-.22,.18,.28,-.035,.22],
 [.48,-.12,-.48,-2.48,-.14,-.22,-.54,-.22,.14,.34,-.04,.26],
 [.60,.13,.03,-1.38,0,-.07,-.12,-.12,Math.PI/2,-.48,.075,.21],
 [.75,.22,.35,-.38,.15,-.22,-.18,-.24,1.30,-.32,.025,.28],
 [1.07,.10,-.06,-.70,0,-.16,-.58,-.12,0,-.32,0,.08]
];
function attackPose(r,e){
 const t=e.elapsed/e.def.duration*frames.at(-1)[0];let i=1;while(i<frames.length-1&&t>frames[i][0])i++;
 const a=frames[i-1],b=frames[i],k=smooth((t-a[0])/(b[0]-a[0]));
 for(let j=0;j<11;j++)r.attack[j]=a[j+1]+(b[j+1]-a[j+1])*k;
 return r.attack;
}
// The stance half-cycle follows actual distance travelled (5 radians/metre).
// Two-link sagittal IK keeps the ankle on its target; the separate foot
// counter-rotates the shin so the sole stays level during stance.
const TAU=Math.PI*2,THIGH=.385,SHIN=.37,SOLE=.059,STRIDE=Math.PI/10;
function leg(r,upper,lower,foot,side,phase,gait,height,shift,attacking){
 const cycle=((phase%TAU)+TAU)%TAU/TAU,swing=cycle>=.5,u=swing?(cycle-.5)*2:cycle*2;
 const reach=swing?-STRIDE+2*STRIDE*smooth(u):STRIDE-2*STRIDE*u;
 const lift=swing?Math.sin(Math.PI*u)**2*.145*gait:0;
 const stagger=side*.10*(1-gait);
 const z=reach*gait+stagger-shift,down=height-.025-SOLE-lift;
 const d=F.clamp(Math.hypot(down,z),.08,THIGH+SHIN-.001);
 const bend=Math.acos(F.clamp((d*d-THIGH*THIGH-SHIN*SHIN)/(2*THIGH*SHIN),-1,1));
 const pitch=Math.atan2(-z,down)-Math.acos(F.clamp((THIGH*THIGH+d*d-SHIN*SHIN)/(2*THIGH*d),-1,1));
 const toe=swing?Math.sin(2*Math.PI*u)*.23*gait:0;
 joint(r,upper,0,side*.135,-.025,0,pitch,0,0);
 joint(r,lower,upper,0,-THIGH,0,bend,0,0);
 joint(r,foot,lower,0,-SHIN,0,-pitch-bend+toe,0,0);
}
function pose(r,e,time){
 const dead=e.hp<=0,attacking=e.state==='attack',gait=dead?0:(e.gait??Number(e.state==='walk'))*(attacking?1-smooth(e.elapsed/.12):1),phase=e.walk||0;
 const step=Math.sin(phase)*gait,fall=dead?smooth(e.elapsed/.78):0,idle=dead?0:Math.sin(time*2.1+(e.phase||0))*.005;
 let torso=.10+.075*gait,twist=-.06-step*.12,arm=-.70+step*.22,armYaw=0,armRoll=-.16,elbow=-.58,wrist=-.12,wristRoll=0,free=-.32-step*.42,shift=0,knee=.08;
 if(attacking){const q=attackPose(r,e);[torso,twist,arm,armYaw,armRoll,elbow,wrist,wristRoll,free,shift,knee]=q;}
 const height=.78-.022*gait+Math.abs(Math.sin(phase))*.012*gait+idle-Math.max(0,knee-.08)*.13,sy=Math.sin(e.yaw),cy=Math.cos(e.yaw);
 joint(r,0,-1,e.x+sy*shift,e.y+height*(1-fall)+.18*fall,e.z+cy*shift,-fall*Math.PI/2,e.yaw,-fall*.10);
 joint(r,1,0,0,.025,0,torso,twist,step*.045);
 joint(r,2,1,0,.52,0,-torso*.70+.025,-twist*.65,0);
 joint(r,3,1,.23,.44,0,free,0,.20);joint(r,4,3,0,-.28,0,-.54-Math.abs(step)*.18,0,0);
 joint(r,5,1,-.23,.44,0,arm,armYaw,armRoll);joint(r,6,5,0,-.28,0,elbow,0,0);
 leg(r,7,8,12,1,phase,gait,height,shift,attacking);
 leg(r,9,10,13,-1,phase+Math.PI,gait,height,shift,attacking);
 joint(r,11,6,0,-.265,.015,wrist,wristRoll,0);
 return r.matrices;
}
F.skeletonRig={create,pose,count};
})(globalThis.Frost);
