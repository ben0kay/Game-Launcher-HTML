'use strict';
// Local coordinates (world units), centre of a 24 x 24 footprint.
// A single closed circuit, retained independently of rendering for future train simulation.
const ParkCoaster=(()=>{
 const start=[-7,1.25,8.5],points=[];
 const add=(p,loop=false)=>points.push({x:p[0],y:p[1],z:p[2],loop});
 function bez(a,b,c,d,n=16){if(!points.length)add(a);for(let i=1;i<=n;i++){const t=i/n,u=1-t;add(a.map((v,j)=>u*u*u*v+3*u*u*t*b[j]+3*u*t*t*c[j]+t*t*t*d[j]))}}
 bez(start,[-3,1.25,8.5],[3,1.25,8.5],[6,1.25,8.5],20);
 bez([6,1.25,8.5],[10,1.25,8.5],[10,4.5,6],[10,5.7,3.5],16);
 bez([10,5.7,3.5],[10,7.5,1],[10,8.2,-2],[9,7.5,-3.5],16);
 bez([9,7.5,-3.5],[8,6.8,-6],[7,1.7,-7],[4,1.7,-7],20);
 // One vertical inversion, with lateral separation of its entry and exit rails.
 for(let i=1;i<=64;i++){const t=i/64,a=t*Math.PI*2;add([4-3.25*Math.sin(a)-2*t,1.7+3.25*(1-Math.cos(a)),-7+2.1*t],true)}
 bez([2,1.7,-4.9],[-1,1.7,-4.6],[-7,2.9,-5.7],[-9,3,-3.8],20);
 bez([-9,3,-3.8],[-11,3.1,-1.9],[-10,2.5,2.8],[-10,1.9,5],16);
 bez([-10,1.9,5],[-10,1.5,7.5],[-9,1.25,8.5],start,16);
 points.pop(); // Closed implicitly by wrapping indices.
 const samples=points.map((p,i)=>{const a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length],t=[b.x-a.x,b.y-a.y,b.z-a.z],l=Math.hypot(...t)||1;const tangent=t.map(v=>v/l);let side=p.loop?[0,0,-1]:[-tangent[2],0,tangent[0]];const dot=side.reduce((sum,v,j)=>sum+v*tangent[j],0);side=side.map((v,j)=>v-dot*tangent[j]);const s=Math.hypot(...side)||1;side=side.map(v=>v/s);const up=[side[1]*tangent[2]-side[2]*tangent[1],side[2]*tangent[0]-side[0]*tangent[2],side[0]*tangent[1]-side[1]*tangent[0]];return {...p,tangent,side,up}});
 const distances=[0];for(let i=0;i<samples.length;i++){const a=samples[i],b=samples[(i+1)%samples.length];distances.push(distances[i]+Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z))}
 const length=distances.at(-1),station=8.6,carSpacing=2.65,cars=3;
 const normalize=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)};
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 function sample(distance){const d=((distance%length)+length)%length;let lo=0,hi=samples.length;while(lo+1<hi){const mid=(lo+hi)>>1;if(distances[mid]<=d)lo=mid;else hi=mid}
  const a=samples[lo],b=samples[(lo+1)%samples.length],t=(d-distances[lo])/(distances[lo+1]-distances[lo]),lerp=(x,y)=>x+(y-x)*t;
  const forward=normalize(a.tangent.map((v,i)=>lerp(v,b.tangent[i])));let side=normalize(a.side.map((v,i)=>lerp(v,b.side[i])));const dot=side.reduce((sum,v,i)=>sum+v*forward[i],0);side=normalize(side.map((v,i)=>v-dot*forward[i]));const up=cross(side,forward);
  return {x:lerp(a.x,b.x),y:lerp(a.y,b.y),z:lerp(a.z,b.z),forward,side,up}
 }
 // Precompute a time-to-distance lookup: slower on the lift, faster after the crest, brake at station.
 const times=[0],travel=[0],steps=512;
 for(let i=0;i<steps;i++){const d=length*(i+.5)/steps,p=sample(station+d),edge=Math.min(1,(d+.5)/4,(length-d+.5)/5),speed=Math.max(.85,(p.forward[1]>.18?2.3:p.forward[1]<-.15?7.5:5.6)*(.28+.72*edge));travel.push(length*(i+1)/steps);times.push(times.at(-1)+length/steps/speed)}
 function progress(f){const t=Math.max(0,Math.min(1,f))*times.at(-1);let lo=0,hi=steps;while(lo+1<hi){const mid=(lo+hi)>>1;if(times[mid]<=t)lo=mid;else hi=mid}return travel[lo]+(travel[hi]-travel[lo])*(t-times[lo])/(times[hi]-times[lo])}
 function pose(b,car,phase=0){const p=sample(station+progress(phase)-car*carSpacing),a=b.rot*Math.PI/2,c=Math.cos(a),s=Math.sin(a),turn=v=>[v[0]*c-v[2]*s,v[1],v[0]*s+v[2]*c];const pos=turn([p.x,p.y,p.z]);return {x:(b.x+6)*2+pos[0],y:pos[1],z:(b.z+6)*2+pos[2],forward:turn(p.forward),side:turn(p.side),up:turn(p.up)}}
 // Authored perimeter panels in local footprint coordinates. Gaps derive from the
 // same unrotated access ports as the station; the renderer rotates the whole assembly.
 function fencePanels(ports){
  const edge=11.90,panels=[];
  function side(axis,fixed,openings){
   const gaps=openings.sort((a,b)=>a[0]-b[0]),runs=[];
   let from=-edge;
   for(const [a,b] of gaps){if(a>from)runs.push([from,a]);from=Math.max(from,b)}
   if(from<edge)runs.push([from,edge]);
   for(const [a,b] of runs){
    const n=Math.ceil((b-a)/2.4);
    for(let i=0;i<n;i++){
     const p=a+(b-a)*i/n,q=a+(b-a)*(i+1)/n;
     panels.push(axis==='x'?{a:[p,fixed],b:[q,fixed]}:{a:[fixed,p],b:[fixed,q]});
    }
   }
  }
  const gaps=(dx,dz)=>ports.filter(p=>p.dx===dx&&p.dz===dz).map(p=>{const mid=((dx?p.z:p.x)+.5)*2-12;return [Math.max(-edge,mid-1.18),Math.min(edge,mid+1.18)]});
  side('x',-edge,gaps(0,-1));side('z',edge,gaps(1,0));side('x',edge,gaps(0,1));side('z',-edge,gaps(-1,0));
  return panels;
 }
 function passenger(b,slot,phase){const p=pose(b,slot.car,phase),v=[p.x,p.y,p.z].map((v,i)=>v+p.forward[i]*slot.forward+p.side[i]*slot.lateral+p.up[i]*slot.y);return {x:v[0],y:v[1],z:v[2],heading:Math.atan2(p.forward[0],p.forward[2]),rideBasis:{right:p.side,up:p.up,forward:p.forward}}}
 return {samples,fencePanels,loopCount:1,footprint:24,length,cars,station,carSpacing,sample,progress,pose,passenger};
})();
if(typeof module!=='undefined')module.exports=ParkCoaster;
