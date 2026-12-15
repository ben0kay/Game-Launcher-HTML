'use strict';
(function(F){
// Column-major rigid hierarchy. All arrays are allocated once per renderer.
const count=14;
function create(){return {matrices:new Float32Array(count*16),local:new Float32Array(16),attack:new Float32Array(19)};}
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
// Body-led overhead strike. Values: torso pitch/twist, sword shoulder
// pitch/yaw/roll, elbow, wrist pitch/roll, free shoulder, hip forward,
// hip drop, torso roll, free elbow, front/rear foot Z, front/rear
// foot lift and front/rear ankle pitch. +Z faces the opponent.
const frames=[
 [0,   .10,-.06,-.70, 0,-.16,-.58,-.12,0,-.32, 0,0, 0,-.54,.10,-.10,0,0,0,0],
 [.13, .22,-.26,-1.05,-.12,-.23,-.72,-.15,.08,-.56,-.035,.09,.10,-.82,.19,-.16,.085,.015,-.16,.04],
 [.29,-.06,-.53,-2.16,-.25,-.31,-.73,-.22,.16,.22,-.10,.12,.12,-.95,.34,-.27,0,0,0,0],
 [.48,-.19,-.60,-2.48,-.14,-.22,-.54,-.22,.14,.44,-.08,.145,.10,-.78,.34,-.27,0,0,0,0],
 [.54, .06,-.29,-2.03,-.06,-.14,-.32,-.16,.65,.05,.035,.17,.03,-.64,.34,-.27,0,.025,0,.18],
 [.60, .43,.03,-1.68,0,-.07,-.12,-.12,Math.PI/2,-.62,.15,.16,-.05,-.85,.34,-.27,0,.045,0,.32],
 [.72, .49,.35,-1.10,.15,-.22,-.25,-.18,1.30,-.83,.16,.20,-.10,-1.08,.34,-.27,0,.025,0,.18],
 [.83, .28,.24,-.86,.10,-.20,-.38,-.16,.82,-.55,.10,.13,-.05,-.76,.34,-.18,0,.07,0,-.10],
 [.94, .17,.02,-.72,.03,-.17,-.55,-.12,.17,-.37,.035,.065,-.02,-.60,.22,-.10,.07,0,-.12,0],
 [1.07,.10,-.06,-.70,0,-.16,-.58,-.12,0,-.32,0,0,0,-.54,.10,-.10,0,0,0,0]
];
// Monotone cubic interpolation: no overshoot, but no artificial stop at
// each intermediate key. A zero tangent is used only at reversals/endpoints.
function tangent(i,j){
 if(i===0||i===frames.length-1)return 0;
 const a=frames[i-1],b=frames[i],c=frames[i+1];
 const l=(b[j]-a[j])/(b[0]-a[0]),r=(c[j]-b[j])/(c[0]-b[0]);
 return l*r<=0?0:2*l*r/(l+r);
}
function attackPose(r,e){
 // Map the authored anticipation, impact and recovery to the content profile.
 const d=e.def,t=F.clamp(e.elapsed,0,d.duration);
 const at=t<=d.windup?t/d.windup*.48:t<=d.impact?.48+(t-d.windup)/(d.impact-d.windup)*.12:.60+(t-d.impact)/(d.duration-d.impact)*.47;
 let i=1;while(i<frames.length-1&&at>frames[i][0])i++;
 const a=frames[i-1],b=frames[i],span=b[0]-a[0],u=F.clamp((at-a[0])/span,0,1),u2=u*u,u3=u2*u;
 for(let j=1;j<a.length;j++)r.attack[j-1]=(2*u3-3*u2+1)*a[j]+(u3-2*u2+u)*span*tangent(i-1,j)+(-2*u3+3*u2)*b[j]+(u3-u2)*span*tangent(i,j);
 return r.attack;
}
// The stance half-cycle follows actual distance travelled (5 radians/metre).
// Two-link sagittal IK keeps the ankle on its target; the separate foot
// counter-rotates the shin so the sole stays level during stance.
const TAU=Math.PI*2,THIGH=.385,SHIN=.37,SOLE=.059,STRIDE=Math.PI/10;
function leg(r,upper,lower,foot,side,phase,gait,height,shift,attack,blend){
 const cycle=((phase%TAU)+TAU)%TAU/TAU,swing=cycle>=.5,u=swing?(cycle-.5)*2:cycle*2;
 const reach=swing?-STRIDE+2*STRIDE*smooth(u):STRIDE-2*STRIDE*u;
 let lift=swing?Math.sin(Math.PI*u)**2*.145*gait:0;
 let target=reach*gait+side*.10*(1-gait),toe=swing?Math.sin(2*Math.PI*u)*.23*gait:0;
 if(attack){const k=side>0?0:1;target+=(attack[13+k]-target)*blend;lift+=(attack[15+k]-lift)*blend;toe+=(attack[17+k]-toe)*blend;}
 const z=target-shift,down=height-.025-SOLE-lift;
 const d=F.clamp(Math.hypot(down,z),.08,THIGH+SHIN-.001);
 const bend=Math.acos(F.clamp((d*d-THIGH*THIGH-SHIN*SHIN)/(2*THIGH*SHIN),-1,1));
 const pitch=Math.atan2(-z,down)-Math.acos(F.clamp((THIGH*THIGH+d*d-SHIN*SHIN)/(2*THIGH*d),-1,1));
 joint(r,upper,0,side*.135,-.025,0,pitch,0,0);
 joint(r,lower,upper,0,-THIGH,0,bend,0,0);
 joint(r,foot,lower,0,-SHIN,0,-pitch-bend+toe,0,0);
}
function pose(r,e,time){
 const dead=e.hp<=0,attacking=e.state==='attack',gait=dead?0:(e.gait??Number(e.state==='walk')),phase=e.walk||0;
 const step=Math.sin(phase)*gait,fall=dead?smooth(e.elapsed/.78):0,idle=dead?0:Math.sin(time*2.1+(e.phase||0))*.005;
 let torso=.10+.075*gait,twist=-.06-step*.12,arm=-.70+step*.22,armYaw=0,armRoll=-.16,elbow=-.58,wrist=-.12,wristRoll=0,free=-.32-step*.42,shift=0,drop=0,roll=step*.045,freeElbow=-.54-Math.abs(step)*.18;
 let attack=null,blend=0;
 if(attacking){
  attack=attackPose(r,e);blend=smooth(e.elapsed/.10);
  torso+=(attack[0]-torso)*blend;twist+=(attack[1]-twist)*blend;arm+=(attack[2]-arm)*blend;armYaw=attack[3]*blend;armRoll+=(attack[4]-armRoll)*blend;elbow+=(attack[5]-elbow)*blend;wrist+=(attack[6]-wrist)*blend;wristRoll=attack[7]*blend;free+=(attack[8]-free)*blend;
  shift=attack[9]*blend;drop=attack[10]*blend;roll+=(attack[11]-roll)*blend;freeElbow+=(attack[12]-freeElbow)*blend;
 }
 const height=.78-.022*gait+Math.abs(Math.sin(phase))*.012*gait+idle*(1-blend)-drop,sy=Math.sin(e.yaw),cy=Math.cos(e.yaw);
 joint(r,0,-1,e.x+sy*shift,e.y+height*(1-fall)+.18*fall,e.z+cy*shift,-fall*Math.PI/2,e.yaw,-fall*.10);
 joint(r,1,0,0,.025,0,torso,twist,roll);
 joint(r,2,1,0,.52,0,-torso*.75+.025,-twist*.78,-roll*.65);
 joint(r,3,1,.23,.44,0,free,Math.min(.22,Math.abs(twist+.06)*.55)*blend,.20+Math.abs(roll)*.8);joint(r,4,3,0,-.28,0,freeElbow,0,0);
 joint(r,5,1,-.23,.44,0,arm,armYaw,armRoll);joint(r,6,5,0,-.28,0,elbow,0,0);
 leg(r,7,8,12,1,phase,gait,height,shift,attack,blend);
 leg(r,9,10,13,-1,phase+Math.PI,gait,height,shift,attack,blend);
 joint(r,11,6,0,-.265,.015,wrist,wristRoll,0);
 return r.matrices;
}
F.skeletonRig={create,pose,count};
})(globalThis.Frost);
