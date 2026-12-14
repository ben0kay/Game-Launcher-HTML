'use strict';
const ParkCustomTrackModels=(()=>{
 function create(geo,ParkModel,ParkTrack){
 const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface}=geo;
 function channelSections(points){
  const sections=points.map((p,i)=>{
   const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
   const d=Math.hypot(b.x-a.x,b.z-a.z)||1;
   return (w,y)=>[p.x+(b.z-a.z)*w/d,y+(p.y||0),p.z-(b.x-a.x)*w/d];
  });
  return sections;
 }
 // Arc length is stored in the existing auxiliary vertex buffer. The GPU
 // scrolls soft bands downstream; no particles, per-frame mesh uploads or routes.
 function waterFlow(line){
  if(!line||line.points.length<2)return [];
  const {points}=line,sections=channelSections(points),distance=[];
  for(let i=1;i<points.length;i++){
   const a=sections[i-1],b=sections[i],start=points[i-1].s,end=points[i].s;
   quad(a(.55,.271),b(.55,.271),b(-.32,.271),a(-.32,.271),'#47bdce');
   distance.push(start,end,end,start,end,start);
  }
  return distance;
 }
 function channel(line,color=null,occupied=null){
  const {points}=line;
  const sections=channelSections(points);
  const period=ParkTrack.same(points[0],points.at(-1))?line.length:0;
  const spans=points.slice(1).map((point,i)=>{
   const side=(j,width)=>{const [x,,z]=sections[j](width,0);return {x,z}};
   const corners=[side(i,-.79),side(i,.79),side(i+1,.79),side(i+1,-.79)];
   return {start:points[i].s,end:point.s,period,corners,
    minX:Math.min(...corners.map(p=>p.x)),maxX:Math.max(...corners.map(p=>p.x)),
    minZ:Math.min(...corners.map(p=>p.z)),maxZ:Math.max(...corners.map(p=>p.z))};
  });
  let lastSupport=-Infinity;
  for(let i=1;i<sections.length;i++){
   const a=sections[i-1],b=sections[i],point=points[i];
   const edge=(w,y,t)=>a(w,y).map((v,j)=>v+(b(w,y)[j]-v)*t);
   const strip=(w,y,W,Y,c,lo=0,hi=1)=>quad(edge(w,y,lo),edge(w,y,hi),edge(W,Y,hi),edge(W,Y,lo),color||c);
   if(color){strip(-.38,.66,.38,.66,color);continue}
   // Water extends under the bank caps to meet the other branch through the opening.
   strip(-.76,.265,.76,.265,'#47bdce');
   const raised=(point.y||0)>0||(points[i-1].y||0)>0;
   if(raised)strip(.79,.045,-.79,.045,'#275767');
   if(occupied&&point.y>.85&&point.s-lastSupport>3.2){
    const free=(x,z)=>!occupied.has(ParkModel.tileKey({x:Math.floor(x/2),z:Math.floor(z/2)}));
    const edges=[b(-.56,0),b(.56,0)];
    if(edges.every(([x,,z])=>[-.25,.25].every(dx=>[-.25,.25].every(dz=>free(x+dx,z+dz))))){
     for(const [x,y,z] of edges){
      box(x,.045,z,.5,.13,.5,'#abafa2');
      cylinder(x,.175,z,.135,.175,y-.175,'#537882',8);
     }
     rod(b(-.67,.03),b(.67,.03),.095,'#315d68',6);
     lastSupport=point.s;
    }
   }
   const visible=width=>{
    const [ax,,az]=a(width,0),[bx,,bz]=b(width,0);
    return ParkTrack.bankSpans({x:ax,z:az},{x:bx,z:bz},spans[i-1],spans);
   };
   for(const [lo,hi] of visible(-.39))strip(-.42,.269,-.36,.269,'#84dfdf',lo,hi);
   for(const sign of [-1,1]){
    for(const [lo,hi] of visible(.69*sign)){
     strip(.58*sign,.265,.66*sign,.53,'#348c9c',lo,hi);
     strip(.66*sign,.53,.76*sign,.53,'#b0e5dd',lo,hi);
     strip(.76*sign,.53,.79*sign,.045,'#317183',lo,hi);
    }
   }
  }
 }
 function trackGhost(g){
  const T=ParkTrack,p=T.center(g.tail),a=T.center(g.before),r=T.center(g.return);
  const l=Math.hypot(p.x-a.x,p.z-a.z),dx=(p.x-a.x)/l,dz=(p.z-a.z)/l;
  const arrow=(d,w)=>[p.x+dx*d+dz*w,.78,p.z+dz*d-dx*w];
  quad(arrow(-.54,-.19),arrow(-.54,.19),arrow(.51,.19),arrow(.51,-.19),'#ffe46f');
  tri(arrow(.43,-.66),arrow(.43,.66),arrow(1.65,0),'#fff2a0');
  cylinder(r.x,.09,r.z,.56,.56,.08,'#ffbc45',18);
  for(const offset of [-.46,.46])cylinder(r.x+offset,.12,r.z,.073,.052,.68,'#edaa4e',8);
  if(!g.target)return;
  const t=T.center(g.target);
  if(g.ok){channel(g.line,'#65eec0');cylinder(t.x,.66,t.z,.23,.19,.10,'#e6fff0',12)}
  else if(Number.isFinite(t.x)&&Number.isFinite(t.z)&&Math.hypot(t.x-p.x,t.z-p.z)<34)rod([p.x,.65,p.z],[t.x,.65,t.z],.09,'#e86660',6);
 }
 // COASTER-03: render only the committed section, using its authoritative
 // samples and endpoint poses. Preview, collision, payments and saves stay separate.
 function coasterSection(record,profile,level=1){
  const {section,a,end}=record,{samples,supports}=section;
  if(samples.length<2)return [];
  const groups=[],vertexCount=geo.vertexCount,origin=vertexCount();
  const mark=(order,from,point)=>{const to=vertexCount();if(to>from)groups.push({order,from:from-origin,to:to-origin,point});};
  const style=profile.visual??{},metal=(color)=>geo.surface(color,'paintedMetal');
  const rail=metal(style.rail??'#a5da37'),spine=metal(style.spine??'#39464c'),
   tie=metal(style.tie??'#839344'),column=metal(style.column??'#38454e'),
   collar=metal(style.collar??'#849097'),foot=geo.surface(style.foot??'#a3a8a1','concrete');
  const sides=level===0?6:level===2?12:8,spacing=level===0?1.35:level===2?.60:.82;
  const normalize=v=>{const n=Math.hypot(...v);return n>1e-9?v.map(x=>x/n):null};
  const cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const tangent=p=>[Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),Math.cos(p.yaw)*Math.cos(p.pitch)];
  const frame=(p,t)=>{
   const lateral=normalize([-t[2],0,t[0]])??[1,0,0],vertical=cross(lateral,t);
   const c=Math.cos(p.bank??0),s=Math.sin(p.bank??0),side=lateral.map((v,k)=>v*c+vertical[k]*s);
   return {p,side,up:cross(side,t),t};
  };
  const frames=samples.map((p,i)=>{
   const left=samples[Math.max(0,i-1)],right=samples[Math.min(samples.length-1,i+1)];
   const t=i===0&&a?tangent(a):i===samples.length-1&&end?tangent(end):
    normalize([right.x-left.x,right.y-left.y,right.z-left.z])??[0,0,1];
   return frame(p,t);
  });
  const lengths=[0];
  for(let i=1;i<samples.length;i++)lengths.push(lengths[i-1]+Math.hypot(samples[i].x-samples[i-1].x,samples[i].y-samples[i-1].y,samples[i].z-samples[i-1].z));
  const assemblyLength=style.assemblyLength??2.4;
  // Physical assembly grouping is independent of visual tessellation and LOD.
  const groupAt=distance=>1+(assemblyLength>0?Math.min(126,Math.floor(distance/assemblyLength)):0);
  const at=(f,l=0,h=0)=>[f.p.x+f.side[0]*l+f.up[0]*h,f.p.y+f.side[1]*l+f.up[1]*h,f.p.z+f.side[2]*l+f.up[2]*h];
  // Shared cross-section rings at every sample keep the banked tube seams
  // continuous; authored endpoint tangents make adjacent paid spans meet.
  function tube(l,h,r,n,color){
   const ring=f=>Array.from({length:n},(_,j)=>{const angle=j*2*Math.PI/n;return at(f,l+r*Math.cos(angle),h+r*Math.sin(angle))});
   let previous=ring(frames[0]);
   for(let i=1;i<frames.length;i++){
    const next=ring(frames[i]),from=vertexCount();
    for(let j=0;j<n;j++){const k=(j+1)%n;quad(previous[j],next[j],next[k],previous[k],color)}
    mark(groupAt((lengths[i-1]+lengths[i])/2),from,frames[i].p);
    previous=next;
   }
  }
  const half=profile.rail.gauge/2,radius=profile.rail.radius;
  tube(-half,0,radius,sides,rail);tube(half,0,radius,sides,rail);
  tube(0,-.25,.135,level===0?4:6,spine);
  // Ties are spaced by distance rather than sample index, so stretched spans
  // do not produce implausibly long gaps or a pile of sleepers at each joint.
  let distance=0,nextTie=spacing/2;
  for(let i=1;i<frames.length;i++){
   const A=frames[i-1],B=frames[i],len=Math.hypot(B.p.x-A.p.x,B.p.y-A.p.y,B.p.z-A.p.z);
   if(len<1e-8)continue;
   while(nextTie<distance+len){
    const u=(nextTie-distance)/len,lerp=(x,y)=>x+(y-x)*u;
    const p={x:lerp(A.p.x,B.p.x),y:lerp(A.p.y,B.p.y),z:lerp(A.p.z,B.p.z),bank:lerp(A.p.bank??0,B.p.bank??0)};
    const t=normalize(A.t.map((v,k)=>lerp(v,B.t[k])))??B.t,f=frame(p,t);
    const from=vertexCount();
    rod(at(f,-half-.04,-.085),at(f,half+.04,-.085),.072,tie,level===0?4:6);
    if(level!==0)for(const side of [-1,1])rod(at(f,side*half,-.08),at(f,0,-.25),.045,spine,4);
    mark(groupAt(nextTie),from,p);
    nextTie+=spacing;
   }
   distance+=len;
  }
  // Each support uses ONLY its registered support box. Footing, column,
  // collars and diagonal braces never borrow neighbouring ground tiles.
  for(const p of supports){
   const x=(p.minX+p.maxX)/2,z=(p.minZ+p.maxZ)/2,w=p.maxX-p.minX,d=p.maxZ-p.minZ;
   // The column terminates at the spine, below the car's running gear.
   const top=p.maxY-(profile.trainClearance?.supportGap??0),H=top-p.minY;
   if(H<=0)continue;
   const from=vertexCount();
   const base=Math.min(.24,H*.25),cap=Math.min(.20,H*.15),r=Math.min(profile.support.columnRadius,w*.24,d*.24);
   box(x,p.minY,z,w*.92,base,d*.92,foot);
   box(x,p.minY+base,z,w*.65,Math.min(.12,H*.12),d*.65,collar);
   cylinder(x,p.minY+base,z,r*1.16,r*.86,H-base,column,sides);
   if(H>1.1){
    box(x,top-cap,z,w*.62,cap,d*.62,collar);
    for(const sign of [-1,1]){
     const h=Math.min(1.7,H*.42);
     rod([x+sign*w*.31,top-h,z],[x,top-cap,z],r*.37,column,level===0?4:6);
     if(level!==0)rod([x,top-h,z+sign*d*.31],[x,top-cap,z],r*.30,column,4);
    }
   }
   if(level!==0&&H>2.2){
    for(const y of [p.minY+base+.12,top-cap-.24])cylinder(x,y,z,r*1.22,r*1.22,.10,collar,sides);
    for(const X of [-1,1])for(const Z of [-1,1])cylinder(x+X*w*.32,p.minY+base,z+Z*d*.32,.045,.045,.07,collar,6);
   }
   mark(0,from,{x,y:top,z});
  }
  return groups;
 }
 return {channel,waterFlow,trackGhost,coasterSection};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkCustomTrackModels;
