'use strict';
(function(F){
// Detached rigid pieces reuse the living mesh and joint palette. Trajectories are
// reconstructed from the lethal pose, never from the last visible frame.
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
function floor(m,o,b,x,z){
 // Sample terrain under every rotated bounding-box corner; no physics body or
 // per-vertex collision. Conservative contact prevents pieces clipping slopes.
 let y=-Infinity;for(let i=0;i<8;i++){
  const a=b.half[0]*(i&1?1:-1),d=b.half[1]*(i&2?1:-1),c=b.half[2]*(i&4?1:-1);
  const dx=m[o]*a+m[o+4]*d+m[o+8]*c,dy=m[o+1]*a+m[o+5]*d+m[o+9]*c,dz=m[o+2]*a+m[o+6]*d+m[o+10]*c;
  y=Math.max(y,F.terrain.ground(x+dx,z+dz)-dy);
 }return y+.012;
}
function create(mesh){
 const boxes=bounds(mesh),cache=new WeakMap(),source=F.skeletonRig.create(),m=new Float32Array(F.skeletonRig.count*16);
 function prepare(e){
  const original=F.skeletonRig.pose(source,e.deathPose||{...e,hp:1,state:'idle',gait:0},0),tracks=[];
  for(let i=0;i<boxes.length;i++){
   const o=i*16,b=boxes[i],q=quaternion(original,o),start=[original[o+12]+point(original,o,b.center,0),original[o+13]+point(original,o,b.center,1),original[o+14]+point(original,o,b.center,2)];
   const angle=e.yaw+i*2.399963+(e.phase||0)*.15,r=i===11?1.10:i===0?.30:.44+(i%4)*.16;
   const x=clamp(e.x+Math.sin(angle)*r,-C.limit,C.limit),z=clamp(e.z+Math.cos(angle)*r,-C.limit,C.limit);
   const pitch=i===2?.95:Math.PI/2,half=pitch*.5,hy=(angle+.8)*.5;
   const end=[Math.cos(hy)*Math.sin(half),Math.sin(hy)*Math.cos(half),-Math.sin(hy)*Math.sin(half),Math.cos(hy)*Math.cos(half)];
   if(q.reduce((sum,v,j)=>sum+v*end[j],0)<0)for(let j=0;j<4;j++)end[j]*=-1;
   rotation(m,o,...end);const y=floor(m,o,b,x,z);
   tracks.push({start,q,end,x,y,z,land:e.def.death.scatter*(.62+(i%5)*.095),arc:i===2?.29:i===11?.22:.12});
  }const entry={tracks,settled:null};cache.set(e,entry);return entry;
 }
 function pose(e){
  const entry=cache.get(e)||prepare(e);if(entry.settled)return entry.settled;const tracks=entry.tracks;
  for(let i=0;i<tracks.length;i++){
   const o=i*16,b=boxes[i],a=tracks[i],u=clamp(e.elapsed/a.land,0,1),k=u*u*(3-2*u);
   rotation(m,o,a.q[0]+(a.end[0]-a.q[0])*k,a.q[1]+(a.end[1]-a.q[1])*k,a.q[2]+(a.end[2]-a.q[2])*k,a.q[3]+(a.end[3]-a.q[3])*k);
   const travel=1-(1-u)*(1-u),x=a.start[0]+(a.x-a.start[0])*travel,z=a.start[2]+(a.z-a.start[2])*travel;
   let y=a.start[1]+(a.y-a.start[1])*u*u+4*a.arc*u*(1-u);
   if(u>=1){const bounce=clamp((e.elapsed-a.land)/.23,0,1);y=a.y+Math.sin(bounce*Math.PI)*.035*(1-bounce);}
   else if(u>0)y=Math.max(y,floor(m,o,b,x,z));
   m[o+12]=x-point(m,o,b.center,0);m[o+13]=y-point(m,o,b.center,1);m[o+14]=z-point(m,o,b.center,2);
  }if(e.elapsed>=e.def.death.scatter+.23){entry.settled=new Float32Array(m);return entry.settled;}return m;
 }
 return {pose,forget:e=>cache.delete(e)};
}
F.skeletonDeath={create,coverage};
})(globalThis.Frost);
