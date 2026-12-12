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
 return {channel,waterFlow,trackGhost};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkCustomTrackModels;
