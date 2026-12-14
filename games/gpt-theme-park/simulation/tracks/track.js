'use strict';
// Flat, point-authored routes. The same sampled centreline drives the channel and vehicles.
const ParkTrack = (() => {
 const Profiles=typeof ParkTrackProfiles!=='undefined'?ParkTrackProfiles:require('./profiles.js');
 const legacy=Profiles.builtins.get('splash_channel');
 const profile=item=>item?.trackProfile??Profiles.builtins.get(item?.track?.profile)??legacy;
 const mix = (a,b,t) => ({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
 const distance = (a,b) => Math.hypot(b.x-a.x,b.z-a.z);
 const dot = (a,b,c) => (b.x-a.x)*(c.x-b.x)+(b.z-a.z)*(c.z-b.z);
 const same = (a,b) => a.x===b.x&&a.z===b.z;
 const center = p => ({x:p.x*2+1,z:p.z*2+1});
 const cross = (a,b,p) => (b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x);
 function pointDistance(p,a,b) {
  const length = distance(a,b);
  const t = ((p.x-a.x)*(b.x-a.x)+(p.z-a.z)*(b.z-a.z))/Math.max(.001,length*length);
  return distance(p,mix(a,b,Math.max(0,Math.min(1,t))));
 }
 function crosses(a,b,c,d) {
  return cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0;
 }
 function separation(a,b,c,d) {
  return Math.min(pointDistance(a,c,d),pointDistance(b,c,d),pointDistance(c,a,b),pointDistance(d,a,b));
 }
 function anchors(b,item) {
  const def=item.track;
  function rotate(x,z) {
   let w=item.w,h=item.h;
   for(let i=0;i<b.rot;i++){[x,z]=[h-1-z,x];[w,h]=[h,w]}
   return {x:b.x+x,z:b.z+z};
  }
  return {
   launch:rotate(def.launch,-1),return:rotate(def.return,-1),
   dock:rotate(def.launch,def.dock),unload:rotate(def.return,def.dock+1),turn:rotate(def.launch,def.dock+1)
  };
 }
 // Any buildable-track ride can expose its unfinished endpoint through this
 // adapter. Keep the marker independent of a particular attraction asset ID.
 function resumeTile(b,item){
  if(!item?.track||!b?.route||b.route.complete)return null;
  const p=b.route.points?.at(-1)||anchors(b,item).launch;
  return Number.isInteger(p?.x)&&Number.isInteger(p?.z)?{x:p.x,z:p.z}:null;
 }
 function sampleLine(nodes) {
  const points=[];
  let length=0;
  function push(p) {
   const gap=points.length?distance(points.at(-1),p):0;
   if(points.length&&gap<1e-7)return;
   length+=gap;
   points.push({...p,s:length});
  }
  push(nodes[0]);
  for(let i=1;i<nodes.length-1;i++){
   const a=nodes[i-1],b=nodes[i],c=nodes[i+1];
   const inLength=distance(a,b),outLength=distance(b,c);
   const dx=(b.x-a.x)/inLength,dz=(b.z-a.z)/inLength;
   const ex=(c.x-b.x)/outLength,ez=(c.z-b.z)/outLength;
   const turn=Math.atan2(dx*ez-dz*ex,dx*ex+dz*ez);
   if(Math.abs(turn)<.0001){push(b);continue}
   const factor=Math.tan(Math.abs(turn)/2);
   const trim=Math.min(1.35*factor,inLength*.48,outLength*.48);
   const radius=trim/factor,sign=Math.sign(turn);
   const enter=mix(b,a,trim/inLength),leave=mix(b,c,trim/outLength);
   const pivot={x:enter.x-dz*radius*sign,z:enter.z+dx*radius*sign};
   const angle=Math.atan2(enter.z-pivot.z,enter.x-pivot.x),steps=Math.ceil(Math.abs(turn)*7);
   push(enter);
   for(let j=1;j<steps;j++){
    const next=angle+turn*j/steps;
    push({x:pivot.x+Math.cos(next)*radius,z:pivot.z+Math.sin(next)*radius});
   }
   push(leave);
  }
  push(nodes.at(-1));
  return {points,length};
 }
 function covered(line,placementProfile=legacy) {
  const tiles=new Map();
  const radius=placementProfile.placementRadius;
  for(let i=1;i<line.points.length;i++){
   const a=line.points[i-1],b=line.points[i];
   const steps=Math.ceil(distance(a,b)/.2);
   for(let n=0;n<=steps;n++){
    const p=mix(a,b,n/steps);
    for(let z=Math.floor((p.z-radius)/2);z<=Math.floor((p.z+radius)/2);z++){
     for(let x=Math.floor((p.x-radius)/2);x<=Math.floor((p.x+radius)/2);x++){
      const dx=Math.max(x*2-p.x,0,p.x-(x+1)*2),dz=Math.max(z*2-p.z,0,p.z-(z+1)*2);
      if(Math.hypot(dx,dz)<=radius)tiles.set(x+':'+z,{x,z});
     }
    }
   }
  }
  return [...tiles.values()];
 }
 const cache=new WeakMap();
 function route(b,item) {
  const cached=cache.get(b);
  if(cached&&cached.track===b.route)return cached.line;
  const a=anchors(b,item);
  const nodes=[a.dock,a.launch,...b.route.points];
  if(b.route.complete)nodes.push(a.unload,a.turn,a.dock);
  const line=sampleLine(nodes.map(center));
  cache.set(b,{track:b.route,line});
  return line;
 }
 function plan(b,item,p,blocked) {
  const reject=reason=>({ok:false,reason});
  if(b.route.complete)return reject('Circuit already complete');
  if(!p||!Number.isInteger(p.x)||!Number.isInteger(p.z))return reject('Choose a tile inside the park');
  const a=anchors(b,item),nodes=[a.dock,a.launch,...b.route.points],tail=nodes.at(-1);
  const closing=same(p,a.return);
  if(b.route.points.length>=64&&!closing)return reject('Track limit reached · connect to the return');
  const {span}=profile(item),length=distance(tail,p)*2;
  if(length<span.min||length>span.max)return reject('Choose a point 1–16 tiles away');
  if(closing&&b.route.points.length<2)return reject('Add at least two turns before returning');
  const previous=nodes.at(-2);
  if(dot(previous,tail,p)<-.13*distance(previous,tail)*distance(tail,p))return reject('Turn more gradually');
  if(closing&&dot(tail,p,a.unload)<-1e-8)return reject('Approach the return from behind or from the side');
  // Preserve every clicked point for undo, but treat consecutive straight spans as one bank.
  const banks=[];
  for(const node of nodes){
   const a=banks.at(-2),b=banks.at(-1);
   if(a&&cross(a,b,node)===0&&dot(a,b,node)>0)banks.pop();
   banks.push(node);
  }
  for(let i=1;i<banks.length-1;i++){
   const a=banks[i-1],b=banks[i];
   if(crosses(tail,p,a,b)){
    const sine=Math.abs(cross(tail,p,{x:tail.x+b.x-a.x,z:tail.z+b.z-a.z}))/(distance(tail,p)*distance(a,b));
    if(sine<.4)return reject('Cross the channel at a wider angle');
   }else if(separation(tail,p,a,b)<.9){
    return reject('Cross through the channel or leave space beside it');
   }
  }
  if(!closing&&pointDistance(a.return,tail,p)<.85)return reject('Keep the return socket clear');
  const points=[...b.route.points,{x:p.x,z:p.z}],draft={...b,route:{points,complete:closing}};
  // Check the curved span as well as the straight chord. The latter reserves room for a future bend.
  const prior=nodes.slice(2);
  const external=sampleLine([a.launch,...prior,p].map(center));
  for(const tile of [...covered(external,profile(item)),...covered(sampleLine([tail,p].map(center)),profile(item))]){
   const reason=blocked(tile);
   if(reason)return reject(reason);
  }
  return {ok:true,reason:closing?'Complete circuit':'Add track point',route:draft.route,line:route(draft,item)};
 }
 // Clip each bank against the footprint of distant spans so branches share open water.
 function bankSpans(a,b,own,sections) {
  const covered=[];
  const minX=Math.min(a.x,b.x),maxX=Math.max(a.x,b.x),minZ=Math.min(a.z,b.z),maxZ=Math.max(a.z,b.z);
  for(const other of sections){
   const gap=Math.max(own.start-other.end,other.start-own.end);
   if(gap<2.2||own.period&&Math.min(own.start,other.start)+own.period-Math.max(own.end,other.end)<2.2)continue;
   if(other.maxX<minX||other.minX>maxX||other.maxZ<minZ||other.minZ>maxZ)continue;
   let lo=0,hi=1;
   for(let j=0;j<other.corners.length;j++){
    const p=other.corners[j],q=other.corners[(j+1)%other.corners.length];
    const from=cross(p,q,a),to=cross(p,q,b);
    if(from<0&&to<0){lo=1;hi=0;break}
    if(from<0)lo=Math.max(lo,from/(from-to));
    if(to<0)hi=Math.min(hi,from/(from-to));
   }
   if(hi>lo)covered.push([lo,hi]);
  }
  const spans=[];
  let start=0;
  for(const [lo,hi] of covered.sort((a,b)=>a[0]-b[0])){
   if(lo>start)spans.push([start,lo]);
   start=Math.max(start,hi);
  }
  if(start<1)spans.push([start,1]);
  return spans;
 }
 function bridge(line,tiles) {
  if(!tiles.length)return line;
  const clearance=2.55,shoulder=.8,ramp=4.75,reach=shoulder+ramp;
  const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
  const areas=tiles.map(p=>({x:p.x*2,z:p.z*2}));
  const points=[];
  function push(p,s,areas){
   let nearest=reach;
   for(const tile of areas){
    const dx=Math.max(tile.x-p.x,0,p.x-tile.x-2),dz=Math.max(tile.z-p.z,0,p.z-tile.z-2);
    nearest=Math.min(nearest,Math.hypot(dx,dz));
   }
   // Distance to the paving gives crossing branches the same physical water level.
   const approach=ease(Math.min(s,line.length-s)/2.25);
   points.push({...p,s,y:clearance*ease((reach-nearest)/ramp)*approach});
  }
  push(line.points[0],0,areas);
  for(let i=1;i<line.points.length;i++){
   const a=line.points[i-1],b=line.points[i];
   const nearby=areas.filter(t=>t.x<=Math.max(a.x,b.x)+reach&&t.x+2>=Math.min(a.x,b.x)-reach&&
    t.z<=Math.max(a.z,b.z)+reach&&t.z+2>=Math.min(a.z,b.z)-reach);
   const steps=nearby.length?Math.ceil((b.s-a.s)/.28):1;
   for(let j=1;j<=steps;j++){
    const t=j/steps;
    push(mix(a,b,t),a.s+(b.s-a.s)*t,nearby);
   }
  }
  for(let i=0;i<points.length;i++){
   const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
   points[i].grade=(b.y-a.y)/(b.s-a.s);
  }
  points[0].grade=0;points.at(-1).grade=0;
  return {points,length:line.length};
 }
 function pose(line,progress=0) {
  const s=Math.max(0,Math.min(1,progress))*line.length;
  let lo=0,hi=line.points.length-1;
  while(hi-lo>1){const mid=(lo+hi)>>1;if(line.points[mid].s<=s)lo=mid;else hi=mid}
  const a=line.points[lo],b=line.points[hi],d=b.s-a.s;
  const t=(s-a.s)/d,p=mix(a,b,t),horizontal=distance(a,b);
  const dx=(b.x-a.x)/horizontal,dz=(b.z-a.z)/horizontal;
  const grade=(a.grade||0)*(1-t)+(b.grade||0)*t,scale=1/Math.hypot(1,grade);
  const y=.34+(a.y||0)*(1-t)+(b.y||0)*t;
  return {...p,y,forward:[dx*scale,grade*scale,dz*scale],side:[dz,0,-dx],up:[-dx*grade*scale,scale,-dz*grade*scale]};
 }
 return {profile,anchors,resumeTile,bankSpans,bridge,center,covered,mix,plan,pose,route,same};
})();
if(typeof module!=='undefined')module.exports=ParkTrack;
