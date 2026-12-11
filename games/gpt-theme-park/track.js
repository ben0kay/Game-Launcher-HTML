'use strict';
// Flat, point-authored routes. The same sampled centreline drives the channel and vehicles.
const ParkTrack = (() => {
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
 function separation(a,b,c,d) {
  if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0)return 0;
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
 function covered(line) {
  const tiles=new Map();
  const radius=.79;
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
  if(distance(tail,p)<1||distance(tail,p)>16)return reject('Choose a point 1–16 tiles away');
  if(closing&&b.route.points.length<2)return reject('Add at least two turns before returning');
  const previous=nodes.at(-2);
  if(dot(previous,tail,p)<-.13*distance(previous,tail)*distance(tail,p))return reject('Turn more gradually');
  if(closing&&dot(tail,p,a.unload)<-1e-8)return reject('Approach the return from behind or from the side');
  for(let i=1;i<nodes.length-1;i++){
   if(separation(tail,p,nodes[i-1],nodes[i])<.9)return reject('Flat track cannot cross or overlap itself');
  }
  if(!closing&&pointDistance(a.return,tail,p)<.85)return reject('Keep the return socket clear');
  const points=[...b.route.points,{x:p.x,z:p.z}],draft={...b,route:{points,complete:closing}};
  // Check the curved span as well as the straight chord. The latter reserves room for a future bend.
  const prior=nodes.slice(2);
  const external=sampleLine([a.launch,...prior,p].map(center));
  for(const tile of [...covered(external),...covered(sampleLine([tail,p].map(center)))]){
   const reason=blocked(tile);
   if(reason)return reject(reason);
  }
  return {ok:true,reason:closing?'Complete circuit':'Add track point',route:draft.route,line:route(draft,item)};
 }
 function pose(line,progress=0) {
  const s=Math.max(0,Math.min(1,progress))*line.length;
  let lo=0,hi=line.points.length-1;
  while(hi-lo>1){const mid=(lo+hi)>>1;if(line.points[mid].s<=s)lo=mid;else hi=mid}
  const a=line.points[lo],b=line.points[hi],d=b.s-a.s;
  const p=mix(a,b,(s-a.s)/d),dx=(b.x-a.x)/d,dz=(b.z-a.z)/d;
  return {...p,y:.34,forward:[dx,0,dz],side:[dz,0,-dx],up:[0,1,0]};
 }
 return {anchors,center,covered,mix,plan,pose,route,same};
})();
if(typeof module!=='undefined')module.exports=ParkTrack;
