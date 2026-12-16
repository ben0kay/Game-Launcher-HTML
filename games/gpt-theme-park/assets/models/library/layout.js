'use strict';
// Pure bounded local-coordinate placement recipes; no park state or runtime scans.
const ParkModelLayout=(()=>{
 const finite=(...v)=>v.every(Number.isFinite);
 function span(a,b,maxSpacing){
  if(!Array.isArray(a)||!Array.isArray(b)||a.length!==2||b.length!==2||!finite(...a,...b,maxSpacing)||maxSpacing<=0)throw Error('Invalid layout span');
  const dx=b[0]-a[0],dz=b[1]-a[1],n=Math.ceil(Math.hypot(dx,dz)/maxSpacing);
  if(n>512)throw Error('Layout span too dense');
  if(!n)return [a.slice()];
  // Preserve authored scalar arithmetic (including the final endpoint).
  return Array.from({length:n+1},(_,i)=>[a[0]+dx*i/n,a[1]+dz*i/n]);
 }
 function perimeter({width,depth,inset=.1,spacing=2.4,openingHalfWidth=1.18,ports=[]}){
  if(!finite(width,depth,inset,spacing,openingHalfWidth)||width<=2*inset||depth<=2*inset||inset<0||spacing<=0||openingHalfWidth<0||!Array.isArray(ports)||ports.length>128)throw Error('Invalid perimeter layout');
  const ex=width/2-inset,ez=depth/2-inset;
  function side(axis,fixed,half,dx,dz){
   const dimension=axis==='x'?width:depth;
   const gaps=ports.filter(p=>p.dx===dx&&p.dz===dz).map(p=>{
    const mid=((dx?p.z:p.x)+.5)*2-dimension/2;
    if(!Number.isFinite(mid))throw Error('Invalid perimeter port');
    return [Math.max(-half,mid-openingHalfWidth),Math.min(half,mid+openingHalfWidth)];
   }).filter(([a,b])=>a<=b).sort((a,b)=>a[0]-b[0]);
   const intervals=[];let from=-half;
   for(const [a,b] of gaps){if(a>from)intervals.push([from,a]);from=Math.max(from,b)}
   if(from<half)intervals.push([from,half]);
   return intervals.map(([a,b])=>span(axis==='x'?[a,fixed]:[fixed,a],axis==='x'?[b,fixed]:[fixed,b],spacing));
  }
  const sides={back:side('x',-ez,ex,0,-1),right:side('z',ex,ez,1,0),front:side('x',ez,ex,0,1),left:side('z',-ex,ez,-1,0)};
  const panels=Object.values(sides).flatMap(runs=>runs.flatMap(points=>points.slice(1).map((b,i)=>({a:points[i],b}))));
  return {sides,panels};
 }
 function every(points,step,{start=0,includeLast=false}={}){
  if(!Number.isInteger(step)||step<1||!Number.isInteger(start)||start<0||!Array.isArray(points))throw Error('Invalid layout selection');
  return points.filter((_,i)=>i>=start&&((i-start)%step===0||(includeLast&&i===points.length-1)));
 }
 return {span,perimeter,every};
})();
if(typeof module!=='undefined')module.exports=ParkModelLayout;
