'use strict';
// TRACK-CORE-01: pure 3D track math, independent of models, assets, DOM and saves.
// World units. Pillar yaw 0 faces +Z; yaw, pitch and bank use radians.
const ParkTrackCore=(()=>{
 const finite3=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
 const xyz=p=>[p.x,p.y,p.z];
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
 function positive(v,name){if(!Number.isFinite(v)||v<=0)throw RangeError(name+' must be positive');return v}
 function count(v,max){if(!Number.isInteger(v)||v<1||v>max)throw RangeError('Sample or vehicle count out of range');return v}
 function cubic(a,b,c,d,n=16){
  if(![a,b,c,d].every(finite3))throw TypeError('Expected finite cubic control points');
  count(n,4096);const out=[a.slice()];
  for(let i=1;i<=n;i++){const t=i/n,u=1-t;out.push(a.map((v,j)=>u*u*u*v+3*u*u*t*b[j]+3*u*t*t*c[j]+t*t*t*d[j]))}
  return out;
 }
 // A pillar is a track endpoint pose, not a mesh. Reusing it in adjacent
 // spans shares heading, grade and bank; optional handle controls curvature.
 function pillarControls(a,b){
  for(const p of [a,b])if(!p||![p.x,p.y,p.z,p.yaw,p.pitch,p.bank??0].every(Number.isFinite))throw TypeError('Invalid pillar pose');
  const span=positive(gap(a,b),'Pillar separation');
  const tangent=p=>[Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),Math.cos(p.yaw)*Math.cos(p.pitch)];
  const pa=xyz(a),pb=xyz(b),ta=tangent(a),tb=tangent(b);
  const ha=positive(a.handle??span/3,'Start handle'),hb=positive(b.handle??span/3,'End handle');
  return [pa,pa.map((v,i)=>v+ta[i]*ha),pb.map((v,i)=>v-tb[i]*hb),pb];
 }
 function samplePillar(a,b,controls,steps){
  const pts=cubic(...controls,steps);
  return pts.map(([x,y,z],i)=>({x,y,z,bank:(a.bank??0)+((b.bank??0)-(a.bank??0))*i/steps}));
 }
 function pillarSegment(a,b,steps=24){
  return samplePillar(a,b,pillarControls(a,b),steps);
 }
 function pillarClearance(a,b,steps=24){
  const controls=pillarControls(a,b),[p,q,r,s]=controls;
  const samples=samplePillar(a,b,controls,steps);
  // Linear interpolation error is at most max |P''| times the squared parameter span / 8.
  const secondDifference=(u,v,w)=>Math.hypot(...u.map((n,i)=>n-2*v[i]+w[i]));
  const deviation=.75*Math.max(secondDifference(p,q,r),secondDifference(q,r,s))/(steps*steps);
  return {samples,deviation};
 }
 // An intentional station join stays on the outward side of its socket
 // plane. The cubic is inside the convex hull of its four controls.
 function stationJoin(a,b){
  const socket=!a.id?a:!b.id?b:null;
  if(!socket)return true;
  const sign=socket===a?1:-1,dx=sign*Math.sin(socket.yaw),dz=sign*Math.cos(socket.yaw);
  return pillarControls(a,b).every(([x,,z])=>(x-socket.x)*dx+(z-socket.z)*dz>=-1e-8);
 }
 // Bound the complete cubic using derivative control hulls. Subdivision
 // tightens ambiguous bounds without allowing unchecked gaps between samples.
 function pillarDiagnostic(a,b,limits){
  const controls=pillarControls(a,b);
  const dx=b.x-a.x,dz=b.z-a.z,distance=Math.hypot(dx,dz);
  if(distance<1e-8)return {reason:'Track needs a forward horizontal direction',interval:[0,1]};
  const midpoint=(u,v)=>u.map((n,i)=>(n+v[i])/2);
  const diff=(u,v,k)=>u.map((n,i)=>k*(v[i]-n));
  function check([p,q,r,s],bank,depth,lo,hi){
   const velocity=[diff(p,q,3),diff(q,r,3),diff(r,s,3)];
   const acceleration=[diff(velocity[0],velocity[1],2),diff(velocity[1],velocity[2],2)];
   const forward=v=>(v[0]*dx+v[2]*dz)/distance;
   const projection=Math.min(...velocity.map(forward));
   const [x,y,z]=velocity[0].map((v,i)=>v+2*velocity[1][i]+velocity[2][i]);
   const length=Math.hypot(x,y,z)||1,horizontal=Math.hypot(x,z)||1;
   const speed=Math.min(...velocity.map(v=>(v[0]*x+v[1]*y+v[2]*z)/length));
   const run=Math.min(...velocity.map(v=>(v[0]*x+v[2]*z)/horizontal));
   const grade=Math.max(...velocity.map(v=>Math.abs(v[1])));
   let curvature=0;
   for(const [x,y,z] of velocity)for(const [X,Y,Z] of acceleration)
    curvature=Math.max(curvature,Math.hypot(y*Z-z*Y,z*X-x*Z,x*Y-y*X));
   const issue=projection<=1e-10||speed<=1e-10||run<=1e-10?'Track reverses or has a degenerate tangent':
    grade>limits.maxGrade*run+1e-8?'Track gradient exceeds the permitted limit':
    curvature*limits.minRadius>speed**3+1e-12?'Turn is too sharp':
    bank>limits.maxBankRate*speed+1e-8?'Banking changes too quickly':'';
   if(!issue)return null;
   if(depth===0)return {reason:issue,interval:[lo,hi]};
   const pq=midpoint(p,q),qr=midpoint(q,r),rs=midpoint(r,s);
   const left=midpoint(pq,qr),right=midpoint(qr,rs),center=midpoint(left,right);
   const mid=(lo+hi)/2;
   return check([p,pq,left,center],bank/2,depth-1,lo,mid)||check([center,right,rs,s],bank/2,depth-1,mid,hi);
  }
  return check(controls,Math.abs((b.bank??0)-(a.bank??0)),8,0,1);
 }
 const pillarIssue=(a,b,limits)=>pillarDiagnostic(a,b,limits)?.reason??'';
 function pillarPath(pillars,{closed=false,steps=24}={}){
  if(!Array.isArray(pillars)||pillars.length<(closed?3:2))throw RangeError('Not enough pillars');
  count(steps,4096);
  if(pillars.length*steps>65536)throw RangeError('Too many track samples');
  const points=[];
  for(let i=0;i<pillars.length-(closed?0:1);i++){
   const part=pillarSegment(pillars[i],pillars[(i+1)%pillars.length],steps);
   points.push(...(i?part.slice(1):part));
  }
  if(closed)points.pop();
  return points;
 }
 function sampleFrame(p,a,b){const t=p.tangentHint??[b.x-a.x,b.y-a.y,b.z-a.z],l=Math.hypot(...t)||1;const tangent=t.map(v=>v/l);let side=p.sideHint?p.sideHint.slice():[-tangent[2],0,tangent[0]];const dot=side.reduce((sum,v,j)=>sum+v*tangent[j],0);side=side.map((v,j)=>v-dot*tangent[j]);if(Math.hypot(...side)<1e-8){const axis=Math.abs(tangent[0])<.8?[1,0,0]:[0,0,1],d=axis.reduce((sum,v,j)=>sum+v*tangent[j],0);side=axis.map((v,j)=>v-d*tangent[j])}const s=Math.hypot(...side)||1;side=side.map(v=>v/s);let up=[side[1]*tangent[2]-side[2]*tangent[1],side[2]*tangent[0]-side[0]*tangent[2],side[0]*tangent[1]-side[1]*tangent[0]];if(p.bank){const c=Math.cos(p.bank),s=Math.sin(p.bank);side=side.map((v,j)=>v*c+up[j]*s);up=[side[1]*tangent[2]-side[2]*tangent[1],side[2]*tangent[0]-side[0]*tangent[2],side[0]*tangent[1]-side[1]*tangent[0]]}return {...p,tangent,side,up}}
 // Bound orientation changes along the same normalized frame interpolation
 // used by createCircuit.sample. Infinity means retain the original sphere.
 function frameSweepBound(a,b,body){
  const df=Math.hypot(...a.tangent.map((v,i)=>v-b.tangent[i])),ds=Math.hypot(...a.side.map((v,i)=>v-b.side[i]));
  const nf=Math.sqrt(1-df*df/4),ns=Math.sqrt(1-ds*ds/4),skew=Math.min(1,(df+ds)*.5/(nf*ns));
  if(!Number.isFinite(skew)||skew>=.7)return Infinity;
  const f=df/nf,s=(2*ds/ns+(1+skew)*f)/Math.sqrt(1-skew*skew);
  return body.halfLength*f+body.halfWidth*s+Math.max(body.above,body.below)*(s+f);
 }
 function circuitPath(points,{open=false,cars=1,carSpacing=2.65}={}){
 if(!Array.isArray(points)||points.length<(open?2:3)||points.length>65536)throw RangeError('Expected 3–65536 circuit samples');
 points=points.map(p=>{if(!p||!finite3(xyz(p))||!Number.isFinite(p.bank??0)||(p.sideHint&&!finite3(p.sideHint))||(p.tangentHint&&(!finite3(p.tangentHint)||Math.hypot(...p.tangentHint)<1e-8)))throw TypeError('Invalid track sample');return {...p,...(p.sideHint?{sideHint:p.sideHint.slice()}:{})}});
 const last=points.length-1,edges=open?last:points.length;
 const previous=i=>points[open?Math.max(0,i-1):(i+last)%points.length];
 const next=i=>points[open?Math.min(last,i+1):(i+1)%points.length];
 for(let i=0;i<edges;i++){
  if(gap(points[i],next(i))<1e-7||gap(previous(i),next(i))<1e-8)throw RangeError('Degenerate circuit samples; omit repeated closing point');
 }
 count(cars,128);positive(carSpacing,'Car spacing');
 const samples=points.map((p,i)=>sampleFrame(p,previous(i),next(i)));
 const distances=[0];
 for(let i=0;i<edges;i++)distances.push(distances[i]+gap(samples[i],samples[(i+1)%samples.length]));
 const length=distances.at(-1);
 const normalize=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)};
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 function sample(distance){const d=open?Math.max(0,Math.min(length,distance)):((distance%length)+length)%length;let lo=0,hi=edges;while(lo+1<hi){const mid=(lo+hi)>>1;if(distances[mid]<=d)lo=mid;else hi=mid}
  const a=samples[lo],b=samples[(lo+1)%samples.length],t=(d-distances[lo])/(distances[lo+1]-distances[lo]),lerp=(x,y)=>x+(y-x)*t;
  const forward=normalize(a.tangent.map((v,i)=>lerp(v,b.tangent[i])));let side=normalize(a.side.map((v,i)=>lerp(v,b.side[i])));const dot=side.reduce((sum,v,i)=>sum+v*forward[i],0);side=normalize(side.map((v,i)=>v-dot*forward[i]));if(Math.hypot(...forward)<1e-8)throw RangeError('Opposing track tangents');if(Math.hypot(...side)<1e-8){const axis=Math.abs(forward[0])<.8?[1,0,0]:[0,0,1],d=axis.reduce((sum,v,j)=>sum+v*forward[j],0);side=normalize(axis.map((v,j)=>v-d*forward[j]))}const up=cross(side,forward);
  return {x:lerp(a.x,b.x),y:lerp(a.y,b.y),z:lerp(a.z,b.z),forward,side,up}
 }
 return {samples,distances,length,cars,carSpacing,sample,open};
 }
 // Compile the operational time table once for each certified circuit.
 // Optional powered slope/momentum model. This runs only when compiling a
 // circuit. Distance-based acceleration retains speed through a valley;
 // a backward braking pass anticipates the fixed station speed cap.
 function momentumTable(sample,station,length,steps,profile,stationZone,times,travel){
  for(const key of ['acceleration','deceleration','stationBrake','uphillAngle','downhillAngle'])positive(profile[key],key);
  if(profile.uphillAngle>90||profile.downhillAngle>90||profile.min>Math.min(profile.uphill,profile.flat,profile.downhill)||profile.uphill>profile.flat||profile.downhill<profile.flat)
   throw RangeError('Invalid slope momentum profile');
  const ds=length/steps,velocity=new Float64Array(steps+1),caps=new Float64Array(steps+1);
  for(let i=0;i<=steps;i++){
   const d=i*ds,grade=Math.max(-1,Math.min(1,sample(station+d).forward[1]));
   const angle=Math.asin(Math.abs(grade))*180/Math.PI;
   const fraction=Math.min(1,angle/(grade>=0?profile.uphillAngle:profile.downhillAngle));
   const target=grade>=0?profile.flat+(profile.uphill-profile.flat)*Math.pow(fraction,.7):
    profile.flat+(profile.downhill-profile.flat)*fraction;
   const edge=Math.min(1,(d+.5)/profile.departure,(length-d+.5)/profile.arrival);
   // Cover boundary-crossing cells as well as nodes actually in the station.
   const cap=stationZone&&(d<=stationZone.after+ds||length-d<=stationZone.before+ds)?stationZone.speed:Infinity;
   caps[i]=Math.max(profile.min,Math.min(cap,profile.downhill*(.28+.72*edge)));
   if(i===0||i===steps)caps[i]=profile.min;
   if(i===0){velocity[i]=profile.min;continue}
   const prev=velocity[i-1],rise=Math.sqrt(prev*prev+2*profile.acceleration*ds);
   const fall=Math.sqrt(Math.max(profile.min**2,prev*prev-2*profile.deceleration*ds));
   velocity[i]=Math.min(caps[i],Math.max(fall,Math.min(rise,target)));
  }
  for(let i=steps-1;i>=0;i--)velocity[i]=Math.min(velocity[i],Math.sqrt(velocity[i+1]**2+2*profile.stationBrake*ds));
  for(let i=1;i<=steps;i++){
   travel.push(i===steps?length:i*ds);
   times.push(times.at(-1)+2*ds/(velocity[i-1]+velocity[i]));
  }
 }
 function createCircuit({points,station=0,carSpacing=2.65,cars=1,width=24,depth=width,tileSize=2,speeds={},stationZone=null}){
 const {samples,distances,length,sample}=circuitPath(points,{cars,carSpacing});
 positive(width,'Footprint width');positive(depth,'Footprint depth');positive(tileSize,'Tile size');
 if(stationZone&&(![stationZone.before,stationZone.after,stationZone.speed].every(Number.isFinite)||stationZone.before<0||stationZone.after<0||stationZone.speed<=0||stationZone.before+stationZone.after>=length))throw RangeError('Invalid station speed zone');if(!Number.isFinite(station)||station<0||station>=length||(cars-1)*carSpacing>=length)throw RangeError('Station or train outside circuit');
 // Precompute a time-to-distance lookup: slower on the lift, faster after the crest, brake at station.
 const profile={uphill:2.3,downhill:7.5,flat:5.6,min:.85,upGrade:.18,downGrade:-.15,departure:4,arrival:5,steps:512,...speeds};for(const key of ['uphill','downhill','flat','min','departure','arrival'])positive(profile[key],key);if(!Number.isFinite(profile.upGrade)||!Number.isFinite(profile.downGrade)||profile.upGrade<profile.downGrade)throw RangeError('Invalid grade thresholds');const times=[0],travel=[0],steps=count(profile.steps,8192);
 if(profile.momentum===true)momentumTable(sample,station,length,steps,profile,stationZone,times,travel);
 else for(let i=0;i<steps;i++){const d=length*(i+.5)/steps,p=sample(station+d),edge=Math.min(1,(d+.5)/profile.departure,(length-d+.5)/profile.arrival),base=p.forward[1]>profile.upGrade?profile.uphill:p.forward[1]<profile.downGrade?profile.downhill:profile.flat,cap=stationZone&&(d<=stationZone.after||length-d<=stationZone.before)?Math.min(base,stationZone.speed):base,speed=Math.max(profile.min,cap*(.28+.72*edge));travel.push(length*(i+1)/steps);times.push(times.at(-1)+length/steps/speed)}
 function progress(f){const t=Math.max(0,Math.min(1,f))*times.at(-1);let lo=0,hi=steps;while(lo+1<hi){const mid=(lo+hi)>>1;if(times[mid]<=t)lo=mid;else hi=mid}return travel[lo]+(travel[hi]-travel[lo])*(t-times[lo])/(times[hi]-times[lo])}
 function localPose(car,phase=0){return sample(station+progress(phase)-car*carSpacing)}
 function pose(b,car,phase=0){const p=localPose(car,phase),a=b.rot*Math.PI/2,c=Math.cos(a),s=Math.sin(a),turn=v=>[v[0]*c-v[2]*s,v[1],v[0]*s+v[2]*c];const pos=turn([p.x,p.y,p.z]);return {x:(b.x+(b.rot%2?depth:width)/(2*tileSize))*tileSize+pos[0],y:pos[1],z:(b.z+(b.rot%2?width:depth)/(2*tileSize))*tileSize+pos[2],forward:turn(p.forward),side:turn(p.side),up:turn(p.up)}}
 function passenger(b,slot,phase){const p=pose(b,slot.car,phase),v=[p.x,p.y,p.z].map((v,i)=>v+p.forward[i]*slot.forward+p.side[i]*slot.lateral+p.up[i]*slot.y);return {x:v[0],y:v[1],z:v[2],heading:Math.atan2(p.forward[0],p.forward[2]),rideBasis:{right:p.side,up:p.up,forward:p.forward}}}
 return {samples,distances,length,cars,station,carSpacing,sample,progress,localPose,pose,passenger,nominalDuration:times.at(-1)};
 }
 // Shared authored/custom track placement timeline. Each group falls, contacts
 // its supports at 68% of the drop animation, then settles. Times are in the
 // renderer's construction-progress units, not real-time seconds.
 const PLACEMENT_DROP=.72,PLACEMENT_CONTACT=.68,DEFAULT_FINISH_PROGRESS=3.32;
 const placementProgress=(finish,duration=DEFAULT_FINISH_PROGRESS)=>Math.max(0,Math.min(1,finish))*duration;
 function placementTimeline(samples,{groups=24,stagger=.11,drop=PLACEMENT_DROP,contact=PLACEMENT_CONTACT,duration}={}){
  if(!Array.isArray(samples)||!samples.length||samples.length>65536||!samples.every(p=>p&&finite3(xyz(p))))throw new TypeError('Invalid placement samples');
  count(groups,128);
  if(!Number.isFinite(stagger)||stagger<0||drop!==PLACEMENT_DROP||contact!==PLACEMENT_CONTACT)
   throw new RangeError('Invalid placement timing; drop and contact must match the shared shader');
  const n=Math.min(groups,samples.length),end=(n-1)*stagger+drop;
  duration=duration===undefined?Math.max(DEFAULT_FINISH_PROGRESS,end):duration;
  if(!Number.isFinite(duration)||duration<end||duration<=0)throw new RangeError('Placement duration must cover the last settling segment');
  const delay=i=>{
   if(!Number.isInteger(i)||i<0||i>=samples.length)throw new RangeError('Invalid placement sample index');
   return Math.floor(i*n/samples.length)*stagger;
  };
  const cues=[];
  for(let i=0;i<n;i++){
   const first=Math.ceil(i*samples.length/n),last=Math.ceil((i+1)*samples.length/n)-1,p=samples[Math.floor((first+last)/2)];
   cues.push(Object.freeze({id:i,at:i*stagger+drop*contact,x:p.x,y:p.y,z:p.z}));
  }
  // One value per vertex: supports, rails and ties may share the same group.
  function appendDelays(target,from,to,value){for(let i=from;i<to;i++)target.push(value)}
  return Object.freeze({delay,appendDelays,progress:finish=>placementProgress(finish,duration),duration,cues:Object.freeze(cues)});
 }
 // Mesh builders return triangle-aligned vertex ranges. Repeated orders
 // combine disconnected geometry into one physical piece. Omitted ranges
 // mean a continuous section that drops as one unit.
 function meshPlacement(vertexCount,ranges=[],fallback={x:0,y:0,z:0},{stagger=.13}={}){
  if(!Number.isSafeInteger(vertexCount)||vertexCount<=0||vertexCount%3)throw new RangeError('Invalid assembly vertex count');
  if(!ranges.length)ranges=[{order:0,from:0,to:vertexCount,point:fallback}];
  const points=new Map(),sorted=[...ranges].sort((a,b)=>a.from-b.from);
  let cursor=0;
  for(const r of sorted){
   if(!Number.isSafeInteger(r.order)||r.order<0||!Number.isSafeInteger(r.from)||!Number.isSafeInteger(r.to)||
    r.from!==cursor||r.from%3||r.to%3||r.to<=r.from||r.to>vertexCount||!r.point||!finite3(xyz(r.point)))
    throw new RangeError('Invalid mesh assembly range');
   cursor=r.to;if(!points.has(r.order))points.set(r.order,r.point);
  }
  if(cursor!==vertexCount||points.size>128)throw new RangeError('Incomplete mesh assembly ranges');
  const orders=[...points.keys()].sort((a,b)=>a-b),indices=new Map(orders.map((order,i)=>[order,i]));
  const duration=(orders.length-1)*stagger+PLACEMENT_DROP;
  const timeline=placementTimeline(orders.map(order=>points.get(order)),{groups:orders.length,stagger,duration});
  const delays=new Float32Array(vertexCount);
  for(const r of sorted)delays.fill(timeline.delay(indices.get(r.order)),r.from,r.to);
  return {delays,duration,cues:timeline.cues};
 }
 return {cubic,pillarSegment,pillarClearance,sampleFrame,frameSweepBound,pillarIssue,pillarDiagnostic,stationJoin,pillarPath,circuitPath,createCircuit,placementTimeline,placementProgress,meshPlacement};
})();
if(typeof module!=='undefined')module.exports=ParkTrackCore;
