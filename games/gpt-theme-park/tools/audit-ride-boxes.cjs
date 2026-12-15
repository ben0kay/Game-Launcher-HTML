'use strict';
// COASTER-01A.3, developer only. Never called by the browser or simulation.
// Existing definitions are authoritative; this reports evidence, not corrections.
const {createCpuProbe}=require('./audit-asset-heights.cjs');
const EPS=1e-6,TAU=Math.PI*2,STRIDE=10;
const supported=new Set(['stationary','spinner','wheel','vertical-drop','radial-wave','coaster','custom-track']);
const round=n=>Math.round(n*1e6)/1e6;
function bounds(){return {min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]}}
function include(b,x,y,z){
 const a=[x,y,z];if(!a.every(Number.isFinite))throw Error('Nonfinite operating position');
 for(let i=0;i<3;i++){b.min[i]=Math.min(b.min[i],a[i]);b.max[i]=Math.max(b.max[i],a[i])}
}
function merge(to,b){include(to,...b.min);include(to,...b.max)}
function points(verts){
 if(!verts.length||verts.length%(STRIDE*3))throw Error('Empty/incomplete ride mesh');
 const out=[];for(let i=0;i<verts.length;i+=STRIDE){const p=verts.slice(i,i+3);if(!p.every(Number.isFinite))throw Error('Nonfinite ride mesh');out.push(p)}
 return out;
}
function corners(min,max){return [min[0],max[0]].flatMap(x=>[min[1],max[1]].flatMap(y=>[min[2],max[2]].map(z=>[x,y,z])))}
function declaredBox(item){if(![item.w,item.h,item.height].every(v=>Number.isFinite(v)&&v>0))throw Error('Missing declared box: '+item.id);return {min:[-item.w,0,-item.h],max:[item.w,item.height,item.h]}}
function exceed(box,b){return ['X','Y','Z'].flatMap((axis,i)=>[
 ...(b.min[i]<box.min[i]-EPS?[{axis,side:'min',amount:round(box.min[i]-b.min[i])}]:[]),
 ...(b.max[i]>box.max[i]+EPS?[{axis,side:'max',amount:round(b.max[i]-box.max[i])}]:[])
])}
function rounded(b){return {min:b.min.map(round),max:b.max.map(round)}}
function transform(p,pose){
 return [pose.x,pose.y,pose.z].map((n,i)=>n+p[0]*pose.side[i]+p[1]*pose.up[i]+p[2]*pose.forward[i]);
}
function yawPose(x,y,z,a){const c=Math.cos(a),s=Math.sin(a);return {x,y,z,side:[c,0,s],up:[0,1,0],forward:[-s,0,c]}}
function centre(model,b){const f=model.footprint(b.id,b.x,b.z,b.rot);return [(f.x+f.w/2)*2,(f.z+f.h/2)*2]}
function local(p,b,model){const [x,z]=centre(model,b),a=-b.rot*Math.PI/2,c=Math.cos(a),s=Math.sin(a),X=p[0]-x,Z=p[2]-z;return [X*c-Z*s,p[1],X*s+Z*c]}
function range(a,b,lo,hi){
 const candidates=[lo,hi],phase=Math.atan2(b,a);
 for(let k=Math.ceil((lo-phase)/Math.PI);phase+k*Math.PI<hi;k++)candidates.push(phase+k*Math.PI);
 const values=candidates.map(t=>a*Math.cos(t)+b*Math.sin(t));
 return [Math.min(...values),Math.max(...values)];
}
// Conservative passenger cuboids from current CharacterBody/Hair/Clothing/Equipment
// geometry and Crowd's +.10 vertical origin. Include standing accessible-seat fallback,
// wheelchairs, canes and maximum head multiplier 1.10; do not assume a seated adult
// is merely a point. Age profile scale is read from the live balance registry.
function passengerCorners(scale,accessible){
 const h=Math.max(1,scale)*.5;
 const top=accessible?Math.max(.48*scale,.45)+(.74+.35*1.10)*scale+.10:(.12+.74+.35*1.10)*scale+.10;
 return corners([-h,accessible?.10:-.45*scale+.10,-h],[h,top,h]);
}
function seatLocal(slot,c){return [c[0]+(slot.lateral??slot.x),c[1]+slot.y,c[2]+(slot.forward??slot.z)]}
function radiusBounds(out,r,lo,hi){include(out,-r,lo,-r);include(out,r,hi,r)}
// Authoring-only interval arithmetic follows Track Core's normalized linear
// tangent/side interpolation and Gram-Schmidt frame. Enclose each full
// parameter subinterval, not just endpoints. Near a degenerate frame use
// the orthonormal sphere for that subinterval only.
const iv=(a,b=a)=>[Math.min(a,b),Math.max(a,b)];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],neg=a=>[-a[1],-a[0]],sub=(a,b)=>add(a,neg(b));
const mul=(a,b)=>{const v=[a[0]*b[0],a[0]*b[1],a[1]*b[0],a[1]*b[1]];return [Math.min(...v),Math.max(...v)]};
const sq=a=>[a[0]<=0&&a[1]>=0?0:Math.min(a[0]**2,a[1]**2),Math.max(a[0]**2,a[1]**2)];
const dot=(a,b)=>a.reduce((sum,v,i)=>add(sum,mul(v,b[i])),[0,0]);
function normal(v){
 const q=v.map(sq).reduce(add,[0,0]),lo=Math.sqrt(q[0]),hi=Math.sqrt(q[1]);
 if(lo<=1e-8)return null;
 return v.map(c=>{const r=mul(c,[1/hi,1/lo]);return [Math.max(-1,r[0]),Math.min(1,r[1])]});
}
const cross=(a,b)=>[sub(mul(a[1],b[2]),mul(a[2],b[1])),sub(mul(a[2],b[0]),mul(a[0],b[2])),sub(mul(a[0],b[1]),mul(a[1],b[0]))].map(v=>[Math.max(-1,v[0]),Math.min(1,v[1])]);
function circuitEnvelope(samples,localPoints,subdivisions=32){
 if(!samples.length||!localPoints.length||!Number.isInteger(subdivisions)||subdivisions<1)throw Error('Missing circuit envelope input');
 const out=bounds(),localBox=bounds();let radius=0;
 for(const p of localPoints){include(localBox,...p);radius=Math.max(radius,Math.hypot(...p))}
 const coeff=localBox.min.map((v,i)=>iv(v,localBox.max[i]));
 for(let j=0;j<samples.length;j++){
  const a=samples[j],b=samples[(j+1)%samples.length];
  for(let k=0;k<subdivisions;k++){
   const lo=k/subdivisions,hi=(k+1)/subdivisions;
   const span=(a,b)=>iv(a+(b-a)*lo,a+(b-a)*hi);
   const centre=['x','y','z'].map(key=>span(a[key],b[key]));
   const forward=normal(a.tangent.map((v,i)=>span(v,b.tangent[i])));
   const rawSide=normal(a.side.map((v,i)=>span(v,b.side[i])));
   const projection=forward&&rawSide?dot(rawSide,forward):null;
   const side=projection?normal(rawSide.map((v,i)=>sub(v,mul(projection,forward[i])))):null;
   const up=side?cross(side,forward):null;
   const intervals=centre.map((v,i)=>{
    if(!up)return add(v,[-radius,radius]);
    const delta=add(add(mul(coeff[0],side[i]),mul(coeff[1],up[i])),mul(coeff[2],forward[i]));
    return add(v,[Math.max(-radius,delta[0]),Math.min(radius,delta[1])]);
   });
   include(out,...intervals.map(v=>v[0]-1e-9));include(out,...intervals.map(v=>v[1]+1e-9));
  }
 }
 return out;
}

function analyticParts(item,parts,coaster,scale){
 const out=bounds(),def=item.ride,mode=def.motion;
 const passengers=def.slots.map(slot=>({slot,points:passengerCorners(scale,!!slot.accessible)}));
 if(mode==='stationary')return null; // actual finite actor frames and fixed seats
 if(mode==='spinner'){
  for(const part of parts)for(const [x,y,z] of part.localPoints)radiusBounds(out,Math.hypot(x,z),y,y);
  for(const {slot,points:ps} of passengers)for(const p of ps)radiusBounds(out,Math.hypot(slot.x,slot.z)+Math.hypot(p[0],p[2]),slot.y+p[1],slot.y+p[1]);
 }else if(mode==='wheel'){
  const w=def.wheel;
  for(const [i,part] of parts.entries())for(const [x,y,z] of part.localPoints){
   if(i===0){const r=Math.hypot(x,y);include(out,-r,w.hub-r,z);include(out,r,w.hub+r,z)}
   else {include(out,x-w.radius,w.hub-w.radius+y,z);include(out,x+w.radius,w.hub+w.radius+y,z)}
  }
  for(const {slot,points:ps} of passengers)for(const p of ps){const [x,y,z]=seatLocal(slot,p);include(out,x-w.radius,w.hub-w.radius+y,z);include(out,x+w.radius,w.hub+w.radius+y,z)}
 }else if(mode==='vertical-drop'){
  const d=def.verticalDrop;
  for(const part of parts)for(const [x,y,z] of part.localPoints){include(out,x,d.load+y,z);include(out,x,d.peak+y,z)}
  for(const {slot,points:ps} of passengers)for(const p of ps){
   const v=transform(p,yawPose(slot.x,slot.y,slot.z,slot.yaw));include(out,v[0],d.load+v[1],v[2]);include(out,v[0],d.peak+v[1],v[2])
  }
 }else if(mode==='radial-wave'){
  const w=def.radialWave,P=w.maxPitch;
  function pod([x,y,z]){
   const lo=w.root+w.length*Math.cos(P)+z,hi=w.root+w.length+z;
   radiusBounds(out,Math.hypot(x,Math.max(Math.abs(lo),Math.abs(hi))),w.hub+y,w.hub+w.length*Math.sin(P)+y);
  }
  for(const [i,part] of parts.entries())for(const [x,y,z] of part.localPoints){
   if(i===0)radiusBounds(out,Math.hypot(x,z),w.hub+y,w.hub+y);
   else if(i%2===0)pod([x,y,z]);
   else{
    const [lo,hi]=range(z,-y,0,P),[yl,yh]=range(y,z,0,P);
    radiusBounds(out,Math.hypot(x,Math.max(Math.abs(w.root+lo),Math.abs(w.root+hi))),w.hub+yl,w.hub+yh);
   }
  }
  for(const {slot,points:ps} of passengers)for(const p of ps)pod(seatLocal(slot,p));
 }else if(mode==='coaster'||mode==='custom-track'){
  // Every interpolated center lies on a segment between compiled samples; an
  // orthonormal orientation cannot extend a local vertex beyond its radius.
  // This bound is intentionally conservative. If it crosses the box but
  // sampled meshes don't, report unresolved rather than a confirmed escape.
  let radius=0;
  for(const part of parts)for(const p of part.localPoints)radius=Math.max(radius,Math.hypot(...p));
  for(const {slot,points:ps} of passengers)for(const p of ps)radius=Math.max(radius,Math.hypot(...seatLocal(slot,p)));
  if(mode==='custom-track')return {routeRadius:round(radius),centerYOffset:.34};
  return circuitEnvelope(coaster.samples,[...parts.flatMap(part=>part.localPoints),...passengers.flatMap(({slot,points:ps})=>ps.map(p=>seatLocal(slot,p)))]);
 }else throw Error('Unsupported motion '+mode);
 return out;
}
function createRideProbe(model){
 // Reuse the CPU scene setup, including registered art and real motion.draw
 // callbacks. Upload only captures local CPU positions; no WebGL, no runtime.
 return createCpuProbe(model,String.raw`
 ;return (b,level,smooth)=>{
  geo.setModelProfile(ParkModelDetail.profile(level,smooth));
  const visual=visuals[b.id],motion=visual.motion;
  if(!motion)throw Error('Missing registered ride motion visual: '+b.id);
  const capture=make=>{const saved=verts;try{verts=[];make();return verts}finally{verts=saved}};
  const art=capture(()=>object(b,null,null,null));
  const upload=make=>({verts:capture(make)});
  motion.prepare?.(upload,ParkModel.items[b.id]);
  const instance=motion.build?upload(()=>motion.build(b)):null;
  return {art,draw(r,animate=true){
   const result=[];
   motion.draw((mesh,_angle,_progress,spin,pivot,_tint,pose)=>{if(!mesh?.verts)throw Error('Missing CPU mesh');result.push({verts:mesh.verts,spin,pivot,pose})},b,r,0,instance,animate,()=>true);
   return result;
  }};
 };`);
}
function timeSamples(item,stage,steps){
 const def=item.ride,d=def.duration??10,times=new Set([0,d]);
 if(def.motion==='stationary'){
  // Actual stage renderer has a finite frame bank: enumerate all loop and bow
  // frame midpoints, plus idle. An unknown stationary visual remains review-only.
  if(stage){for(let i=0;i<stage.LOOP_FRAMES;i++)times.add((i+.5)*4/stage.LOOP_FRAMES);for(let i=0;i<stage.BOW_FRAMES;i++)times.add(d-2+(i+.5)*2/stage.BOW_FRAMES)}
 }else for(let i=0;i<=steps;i++)times.add(d*i/steps);
 if(def.verticalDrop){let t=0;for(const k of ['ascent','hold','fall','brake','settle']){t+=def.verticalDrop[k];times.add(t)}}
 return [...times].filter(t=>t>=0&&t<=d).sort((a,b)=>a-b);
}
function audit(options={}){
 const model=options.model??require('../model.js'),motion=options.motion??require('../simulation/rides/motion.js'),presets=options.presets??require('../assets/tracks/presets.js');
 const balance=options.balance??require('../simulation/visitors/behaviour-settings.js'),scale=Math.max(...balance.ageProfiles.map(p=>p.scale));
 const probe=options.probe??createRideProbe(model),steps=options.steps??128,assetId=options.assetId??null;
 if(!Number.isInteger(steps)||steps<16||steps>2048)throw Error('Steps must be 16–2048');
 if(assetId!==null&&!model.items[assetId]?.ride)throw Error('Unknown ride: '+assetId);
 const rows=[];
 for(const item of Object.values(model.items)){
  if(!item.ride||(assetId&&item.id!==assetId))continue;
  if(item.coasterProfile){
   const row=require('./audit-asset-heights.cjs').audit({model,assetId:item.id})[0];
   if(!row?.bounds?.length)throw Error('Missing static station audit for '+item.id);
   const box=declaredBox(item),staticBound=bounds();
   for(const bound of row.bounds){
    const odd=bound.rotation%2;
    include(staticBound,Math.min(odd?bound.min[2]:bound.min[0],-(odd?bound.max[2]:bound.max[0])),
     bound.min[1],Math.min(odd?bound.min[0]:bound.min[2],-(odd?bound.max[0]:bound.max[2])));
    include(staticBound,Math.max(odd?bound.max[2]:bound.max[0],-(odd?bound.min[2]:bound.min[0])),
     bound.max[1],Math.max(odd?bound.max[0]:bound.max[2],-(odd?bound.min[0]:bound.min[2])));
   }
   const meshExceeds=exceed(box,staticBound);
   rows.push({id:item.id,mode:'station',box,status:meshExceeds.length?'mesh-escape':'station-only',
    static:rounded(staticBound),meshExceeds,conservativeExceeds:meshExceeds});
   continue;
  }
  const def=item.ride,mode=def.motion,box=declaredBox(item);
  if(!supported.has(mode)){rows.push({id:item.id,mode,status:'unsupported-motion',box});continue}
  const staticBound=bounds(),sampledMesh=bounds(),sampledPassenger=bounds(),continuous=bounds();
  const evidence=[],stage=mode==='stationary'&&item.id==='open_air_stage'?{LOOP_FRAMES:32,BOW_FRAMES:12}:null;
  let routeProfile=null,poses=0;
  const times=timeSamples(item,stage,steps);
  const trace=(component,pts,pose,b,t,target)=>{
   const q=bounds();
   for(const p of pts){const world=pose?transform(p,pose):p;include(q,...local(world,b,model))}
   merge(target,q);
   const hits=exceed(box,q);
   if(hits.length&&evidence.length<24)evidence.push({component,time:round(t),rotation:b.rot,axes:hits,bounds:rounded(q)});
  };
  for(const level of [0,1,2])for(const smooth of [false,true])for(const rot of [0,1,2,3]){
   const b={id:item.id,x:20,z:20,rot},[cx,cz]=centre(model,b),capture=probe(b,level,smooth);
   trace('static',points(capture.art),null,b,0,staticBound);
   // Dynamic geometry uses the same rotated local pose for all four cardinal
   // orientations. Check the continuous envelope in local axes and actual
   // mesh/seat samples at rot=0; validate every rotated static assembly.
   if(rot!==0)continue;
   if(mode==='custom-track')b.route={points:[],complete:true};
   const track=mode==='custom-track'?{length:10,points:[{x:cx,y:0,z:cz,s:0,grade:0},{x:cx,y:0,z:cz+10,s:10,grade:0}]}:undefined;
   const makeRide=(t,phase='running')=>({build:b,def,ready:true,phase,time:t,duration:def.duration??10,angle:TAU*t/(def.duration??10),track});
   const first=capture.draw(makeRide(0));
   if(!first.length)throw Error('No moving mesh for '+item.id);
   const cache=new Map(),meshPoints=m=>{if(!cache.has(m.verts))cache.set(m.verts,points(m.verts));return cache.get(m.verts)};
   const parts=first.map(m=>({localPoints:meshPoints(m).map(p=>m.pose?p:local(p,b,model))}));
   const preset=mode==='coaster'?(item.construction.trackPreset==='skyloop'&&options.coaster?options.coaster:presets.get(item.construction.trackPreset)):null;
   const proof=analyticParts(item,parts,preset,scale);
   if(mode==='custom-track'){routeProfile=proof;continue}
   if(proof)merge(continuous,proof);
   for(const t of times.concat(mode==='stationary'?[-1]:[])){
    const ride=makeRide(Math.max(0,t),t<0?'loading':'running');poses++;
    const meshes=capture.draw(ride,t>=0);
    for(const [i,m] of meshes.entries()){
     if(m.pose)trace('mesh '+i,meshPoints(m),m.pose,b,t,sampledMesh);
     else{
      const pivot=m.pivot??[cx,cz],c=Math.cos(m.spin??0),s=Math.sin(m.spin??0);
      const pts=meshPoints(m).map(([x,y,z])=>{const X=x-pivot[0],Z=z-pivot[1];return [pivot[0]+X*c-Z*s,y,pivot[1]+X*s+Z*c]});
      trace('mesh '+i,pts,null,b,t,sampledMesh);
     }
    }
    for(const [i,slot] of def.slots.entries()){
     const seat=motion.seat(ride,i),basis=seat.rideBasis;
     const pose=basis?{x:seat.x,y:seat.y,z:seat.z,side:basis.right,up:basis.up,forward:basis.forward}:yawPose(seat.x,seat.y,seat.z,-seat.heading);
     trace('passenger envelope '+i,passengerCorners(scale,!!slot.accessible),pose,b,t,sampledPassenger);
    }
   }
  }
  const actual=bounds();merge(actual,staticBound);
  if(mode!=='custom-track'){merge(actual,sampledMesh);merge(actual,sampledPassenger)}
  const verified=bounds();merge(verified,actual);
  if(mode!=='stationary'&&mode!=='custom-track')merge(verified,continuous);
  const meshExceeds=[...exceed(box,staticBound),...(mode==='custom-track'?[]:exceed(box,sampledMesh))];
  const conservativeExceeds=exceed(box,verified);
  const status=meshExceeds.length?'mesh-escape':conservativeExceeds.length?'envelope-review':mode==='custom-track'?'station-only':mode==='stationary'&&!stage?'unverified-stationary':'contained';
  rows.push({id:item.id,mode,status,box,static:rounded(staticBound),
   ...(mode==='custom-track'?{routeProfile}:{sampledMesh:rounded(sampledMesh),sampledPassengerEnvelope:rounded(sampledPassenger),continuousEnvelope:rounded(verified)}),
   meshExceeds,conservativeExceeds,evidence,poses});
 }
 return rows;
}
function main(args=process.argv.slice(2)){
 let assetId=null,json=false,steps=128,strict=false;
 for(let i=0;i<args.length;i++){
  if(args[i]==='--json')json=true;else if(args[i]==='--strict')strict=true;
  else if(args[i]==='--asset'&&args[i+1])assetId=args[++i];else if(args[i]==='--steps'&&args[i+1])steps=Number(args[++i]);
  else throw Error('Usage: node games/gpt-theme-park/tools/audit-ride-boxes.cjs [--asset ID] [--steps N] [--json] [--strict]');
 }
 const rows=audit({assetId,steps});
 if(json)console.log(JSON.stringify(rows,null,2));
 else console.table(rows.map(r=>({id:r.id,status:r.status,declaredY:r.box.max[1],meshY:r.sampledMesh?.max[1]??r.static?.max[1],boundY:r.continuousEnvelope?.max[1],axes:r.conservativeExceeds?.map(x=>x.axis+x.side+':'+x.amount).join(', ')})));
 if(strict&&rows.some(r=>!['contained','station-only'].includes(r.status)))process.exitCode=1;
}
module.exports={audit,createRideProbe,analyticParts,circuitEnvelope,declaredBox,passengerCorners,range,bounds,include,exceed,main};
if(require.main===module){try{main()}catch(error){console.error(error.stack);process.exitCode=1}}
