'use strict';
(function(F){
// Detached rigid pieces reuse the living mesh and joint palette. Trajectories are
// integrated at a fixed step from the lethal pose, with a per-kill visual seed.
// Cosmetic rigid pieces only: no gameplay colliders or full physics engine.
const C=F.config,clamp=F.clamp;
function coverage(e){const d=e.def.death;return e.hp>0?1:clamp((d.duration-e.elapsed)/(d.duration-d.fadeStart),0,1);}
function bounds(mesh){
 const parts=Array.from({length:F.skeletonRig.count},()=>({min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]}));
 for(let i=0;i<mesh.length;i+=C.stride){const b=parts[mesh[i+9]];for(let j=0;j<3;j++){b.min[j]=Math.min(b.min[j],mesh[i+j]);b.max[j]=Math.max(b.max[j],mesh[i+j]);}}
 return parts.map(b=>({center:b.min.map((v,i)=>(v+b.max[i])*.5),half:b.min.map((v,i)=>(b.max[i]-v)*.5)}));
}
function quaternion(m,o=0){
 const tr=m[o]+m[o+5]+m[o+10];let x,y,z,w,s;
 if(tr>0){s=Math.sqrt(tr+1)*2;w=s/4;x=(m[o+6]-m[o+9])/s;y=(m[o+8]-m[o+2])/s;z=(m[o+1]-m[o+4])/s;}
 else if(m[o]>m[o+5]&&m[o]>m[o+10]){s=Math.sqrt(1+m[o]-m[o+5]-m[o+10])*2;w=(m[o+6]-m[o+9])/s;x=s/4;y=(m[o+4]+m[o+1])/s;z=(m[o+8]+m[o+2])/s;}
 else if(m[o+5]>m[o+10]){s=Math.sqrt(1+m[o+5]-m[o]-m[o+10])*2;w=(m[o+8]-m[o+2])/s;x=(m[o+4]+m[o+1])/s;y=s/4;z=(m[o+9]+m[o+6])/s;}
 else{s=Math.sqrt(1+m[o+10]-m[o]-m[o+5])*2;w=(m[o+1]-m[o+4])/s;x=(m[o+8]+m[o+2])/s;y=(m[o+9]+m[o+6])/s;z=s/4;}
 return [x,y,z,w];
}
function rotation(m,o,x,y,z,w){
 const l=Math.hypot(x,y,z,w)||1;x/=l;y/=l;z/=l;w/=l;
 m[o]=1-2*(y*y+z*z);m[o+1]=2*(x*y+z*w);m[o+2]=2*(x*z-y*w);m[o+3]=0;
 m[o+4]=2*(x*y-z*w);m[o+5]=1-2*(x*x+z*z);m[o+6]=2*(y*z+x*w);m[o+7]=0;
 m[o+8]=2*(x*z+y*w);m[o+9]=2*(y*z-x*w);m[o+10]=1-2*(x*x+y*y);m[o+11]=0;m[o+15]=1;
}
function point(m,o,c,j){return m[o+j]*c[0]+m[o+4+j]*c[1]+m[o+8+j]*c[2];}
function floor(m,o,b,x,z,ground=F.terrain.ground){
 // Sample terrain under every rotated bounding-box corner; no physics body or
 // per-vertex collision. Conservative contact prevents pieces clipping slopes.
 let y=-Infinity;for(let i=0;i<8;i++){
  const a=b.half[0]*(i&1?1:-1),d=b.half[1]*(i&2?1:-1),c=b.half[2]*(i&4?1:-1);
  const dx=m[o]*a+m[o+4]*d+m[o+8]*c,dy=m[o+1]*a+m[o+5]*d+m[o+9]*c,dz=m[o+2]*a+m[o+6]*d+m[o+10]*c;
  y=Math.max(y,ground(x+dx,z+dz)-dy);
 }return y+.012;
}
const STEP=1/60;
function random(seed){let n=seed>>>0;return ()=>{n=(n+0x6D2B79F5)>>>0;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
// Cache the nearby heightfield vertices, preserving exactly the terrain triangle rule.
function groundSampler(){
 const heights=new Map(),step=C.step;
 function h(x,z){const key=x+':'+z;if(!heights.has(key))heights.set(key,F.terrain.height(x,z));return heights.get(key);}
 return (x,z)=>{const ix=Math.floor(x/step)*step,iz=Math.floor(z/step)*step,u=(x-ix)/step,v=(z-iz)/step;
 const a=h(ix,iz),b=h(ix+step,iz),c=h(ix,iz+step),d=h(ix+step,iz+step);return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v);};
}
function normalize(q){const l=Math.hypot(...q)||1;for(let i=0;i<4;i++)q[i]/=l;}
function spin(q,wx,wy,wz){
 const x=q[0],y=q[1],z=q[2],w=q[3],t=STEP*.5;
 q[0]+=t*(wx*w+wy*z-wz*y);q[1]+=t*(-wx*z+wy*w+wz*x);q[2]+=t*(wx*y-wy*x+wz*w);q[3]-=t*(wx*x+wy*y+wz*z);normalize(q);
}
function toward(q,end,k){const sign=q[0]*end[0]+q[1]*end[1]+q[2]*end[2]+q[3]*end[3]<0?-1:1;for(let i=0;i<4;i++)q[i]+=(end[i]*sign-q[i])*k;normalize(q);}
function create(mesh){
 const boxes=bounds(mesh),cache=new WeakMap(),source=F.skeletonRig.create(),m=new Float32Array(F.skeletonRig.count*16),scratch=new Float32Array(16);
 function prepare(e){
  const original=F.skeletonRig.pose(source,e.deathPose||{...e,hp:1,state:'idle',gait:0},0),tracks=[],motion=e.deathMotion||{seed:0,x:0,z:0,lift:0},rng=random(motion.seed),ground=groundSampler();
  for(let i=0;i<boxes.length;i++){
   const o=i*16,b=boxes[i],q=quaternion(original,o),x=original[o+12]+point(original,o,b.center,0),y=original[o+13]+point(original,o,b.center,1),z=original[o+14]+point(original,o,b.center,2);
   const angle=e.yaw+i*2.399963+(rng()-.5)*1.8,force=(.45+rng()*.85)*(i===0||i===1?.72:1),bias=.55+rng()*.55;
   const pitch=i===2?.55+rng()*1.4:Math.PI/2+(rng()-.5)*.18,half=pitch*.5,hy=(angle+rng()*Math.PI)*.5;
   const end=[Math.cos(hy)*Math.sin(half),Math.sin(hy)*Math.cos(half),-Math.sin(hy)*Math.sin(half),Math.cos(hy)*Math.cos(half)];
   const t={x,y,z,q,end,vx:Math.sin(angle)*force+motion.x*bias,vy:(i===2?.65:.18)+rng()*.65+motion.lift,vz:Math.cos(angle)*force+motion.z*bias,wx:(rng()-.5)*10,wy:(rng()-.5)*9,wz:(rng()-.5)*10,contacts:0,rest:false};
   t.previous={x,y,z,q:q.slice()};tracks.push(t);
  }
  const entry={tracks,ground,step:0,settled:null};cache.set(e,entry);return entry;
 }
 function advance(entry,e){
  const d=e.def.death,limit=Math.ceil(d.scatter/STEP);entry.step++;
  for(let i=0;i<entry.tracks.length;i++){
   const a=entry.tracks[i],b=boxes[i],prev=a.previous;prev.x=a.x;prev.y=a.y;prev.z=a.z;for(let j=0;j<4;j++)prev.q[j]=a.q[j];
   if(a.rest)continue;
   a.vy-=d.gravity*STEP;a.x=clamp(a.x+a.vx*STEP,-C.limit,C.limit);a.z=clamp(a.z+a.vz*STEP,-C.limit,C.limit);a.y+=a.vy*STEP;
   spin(a.q,a.wx,a.wy,a.wz);rotation(scratch,0,...a.q);
   let support=floor(scratch,0,b,a.x,a.z,entry.ground);
   if(a.y<=support){
    a.y=support;
    if(a.vy<-.55){a.vy=-a.vy*d.restitution;a.contacts++;}
    else a.vy=0;
    const friction=Math.exp(-d.groundDrag*STEP)*(a.contacts===1?.78:1);a.vx*=friction;a.vz*=friction;a.wx*=.80;a.wy*=.80;a.wz*=.80;
    toward(a.q,a.end,.14);rotation(scratch,0,...a.q);a.y=Math.max(a.y,floor(scratch,0,b,a.x,a.z,entry.ground));
    if(Math.abs(a.vy)<.08&&Math.hypot(a.vx,a.vz)<.10&&Math.hypot(a.wx,a.wy,a.wz)<.18)a.rest=true;
   }
   if(entry.step>=limit||a.rest){
    // The bounded effect comes to rest before dissolve; no indefinite solver work.
    a.rest=true;toward(a.q,a.end,1);rotation(scratch,0,...a.q);a.y=floor(scratch,0,b,a.x,a.z,entry.ground);
    a.vx=a.vy=a.vz=a.wx=a.wy=a.wz=0;
   }
  }
 }
 function pose(e){
  let entry=cache.get(e)||prepare(e);
  const t=clamp(e.elapsed,0,e.def.death.scatter),wanted=Math.ceil(t/STEP-1e-9);
  if(wanted<entry.step)entry=prepare(e);
  if(entry.settled&&t>=e.def.death.scatter)return entry.settled;
  while(entry.step<wanted)advance(entry,e);
  const u=wanted===0?1:clamp(t/STEP-(wanted-1),0,1);
  for(let i=0;i<entry.tracks.length;i++){
   const a=entry.tracks[i],p=a.previous,o=i*16,b=boxes[i],sign=p.q.reduce((sum,v,j)=>sum+v*a.q[j],0)<0?-1:1;
   rotation(m,o,p.q[0]+(a.q[0]*sign-p.q[0])*u,p.q[1]+(a.q[1]*sign-p.q[1])*u,p.q[2]+(a.q[2]*sign-p.q[2])*u,p.q[3]+(a.q[3]*sign-p.q[3])*u);
   const x=p.x+(a.x-p.x)*u,z=p.z+(a.z-p.z)*u;let y=p.y+(a.y-p.y)*u;
   if(t>0)y=Math.max(y,floor(m,o,b,x,z,entry.ground));
   m[o+12]=x-point(m,o,b.center,0);m[o+13]=y-point(m,o,b.center,1);m[o+14]=z-point(m,o,b.center,2);
  }
  if(e.elapsed>=e.def.death.scatter){entry.settled=new Float32Array(m);return entry.settled;}return m;
 }
 return {pose,forget:e=>cache.delete(e)};
}
F.skeletonDeath={create,coverage};
})(globalThis.Frost);
