'use strict';
// Authored cinematic course only. Rail mesh, train and camera share this table.
// Hermite knots define a continuous closed course; the four inversion knots
// progressively shift along Z so the entrance and exit do not intersect.
const ParkTitleCoasterCourse=(()=>{
 const TAU=Math.PI*2,wrap=n=>((n%1)+1)%1;
 const coaster=Object.freeze({lapSeconds:10});
 const knots=[
  {p:[39,13,-33],v:[-8,8,0],bank:0},
  {p:[27,23,-33],v:[-9,0,0],bank:0},
  {p:[15,5.8,-33],v:[-9.94,0,1.5],bank:0},
  {p:[9,11.8,-31.5],v:[0,9.94,1.5],bank:0},
  {p:[15,17.8,-30],v:[9.94,0,1.5],bank:0},
  {p:[21,11.8,-28.5],v:[0,-9.94,1.5],bank:0},
  {p:[15,5.8,-27],v:[-9.94,0,1.5],bank:0},
  {p:[2,5.8,-25],v:[-10,0,2],bank:-.35},
  {p:[-5,8,-18],v:[0,1,10],bank:-1.03},
  {p:[5,11,-12],v:[12,0,0],bank:-.42},
  {p:[34,10,-12],v:[14,-1,0],bank:.30},
  {p:[47,8,-21],v:[0,1,-12],bank:-1.05}
 ];
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const unit=a=>{const n=Math.hypot(...a);return a.map(v=>v/n)};
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 function evaluate(u){
  const f=wrap(u)*knots.length,i=Math.floor(f),t=f-i,a=knots[i],b=knots[(i+1)%knots.length],t2=t*t,t3=t2*t;
  const p=a.p.map((x,j)=>(2*t3-3*t2+1)*x+(t3-2*t2+t)*a.v[j]+(-2*t3+3*t2)*b.p[j]+(t3-t2)*b.v[j]);
  const v=a.p.map((x,j)=>(6*t2-6*t)*x+(3*t2-4*t+1)*a.v[j]+(-6*t2+6*t)*b.p[j]+(3*t2-2*t)*b.v[j]);
  const ease=t2*(3-2*t);
  return {p,forward:unit(v),bank:a.bank+(b.bank-a.bank)*ease};
 }
 const samples=[],N=knots.length*40;
 let side=[0,0,1],distance=0,travel=0;
 for(let i=0;i<=N;i++){
  const q=evaluate(i/N),prev=samples[i-1];
  // Parallel transport follows the whole inversion without an upright
  // singularity at vertical tangents. Bank is applied after transport.
  const d=dot(side,q.forward);side=unit(side.map((v,j)=>v-d*q.forward[j]));
  if(prev){const ds=Math.hypot(...q.p.map((v,j)=>v-prev.p[j]));distance+=ds;travel+=ds*(1+.43*(q.p[1]-prev.p[1])/ds)}
  samples.push({...q,side:side.slice(),distance,travel});
 }
 const length=distance,travelLength=travel;
 // Distribute residual twist around the closed loop so the seam is continuous.
 const first=samples[0],last=samples[N],twist=Math.atan2(dot(cross(last.side,first.side),first.forward),dot(last.side,first.side));
 for(const q of samples){
  const up=cross(q.forward,q.side),angle=q.bank+twist*q.distance/length,c=Math.cos(angle),s=Math.sin(angle);
  q.side=unit(q.side.map((v,i)=>v*c+up[i]*s));q.up=cross(q.forward,q.side);
 }
 function sampleBy(key,target){
  let lo=0,hi=N;
  while(hi-lo>1){const m=(lo+hi)>>1;if(samples[m][key]<=target)lo=m;else hi=m}
  const a=samples[lo],b=samples[hi],t=(target-a[key])/(b[key]-a[key]);
  return {a,b,t};
 }
 function distanceAt(seconds){
  const {a,b,t}=sampleBy('travel',wrap(seconds/coaster.lapSeconds)*travelLength);
  return a.distance+(b.distance-a.distance)*t;
 }
 function atDistance(d){
  const {a,b,t}=sampleBy('distance',wrap(d/length)*length);
  const forward=unit(mix(a.forward,b.forward,t)),raw=mix(a.side,b.side,t),k=dot(raw,forward),side=unit(raw.map((v,i)=>v-k*forward[i]));
  return {p:mix(a.p,b.p,t),forward,side,up:cross(forward,side)};
 }
 function filmTrack(t){return evaluate(t/TAU).p}
 function filmTrainPose(seconds,car=0){
  const q=atDistance(distanceAt(seconds)-car*.92),p=q.p.map((v,i)=>v+q.up[i]*.15);
  return {x:p[0],y:p[1],z:p[2],side:q.side,up:q.up,forward:q.forward};
 }
 function coasterCameraPose(seconds){
  const q=filmTrainPose(seconds),eye=.76,front=.23;
  const p=[q.x,q.y,q.z].map((v,i)=>v+q.up[i]*eye+q.forward[i]*front);
  // A small seat-local downward look keeps rails and park in frame.
  const a=.14,forward=unit(q.forward.map((v,i)=>v*Math.cos(a)-q.up[i]*Math.sin(a))),up=cross(forward,q.side);
  return {x:p[0],y:p[1]-.01,z:p[2],heading:Math.atan2(forward[0],forward[2]),pitch:Math.asin(Math.max(-1,Math.min(1,forward[1]))),basis:{side:q.side,up,forward}};
 }
 return Object.freeze({coaster,filmTrack,filmTrainPose,coasterCameraPose,atDistance,length,samples});
})();
if(typeof module!=='undefined')module.exports=ParkTitleCoasterCourse;
