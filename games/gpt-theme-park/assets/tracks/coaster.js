'use strict';
// Skyloop preset: authored geometry and perimeter. Shared movement lives in track-core.js.
const ParkCoaster=(()=>{
 const T=typeof ParkTrackCore!=='undefined'?ParkTrackCore:require('../../simulation/tracks/track-core.js');
 const start=[-7,1.25,8.5],points=[];
 const add=(p,loop=false)=>points.push({x:p[0],y:p[1],z:p[2],loop,...(loop?{sideHint:[0,0,-1]}:{})});
 function bez(a,b,c,d,n=16){const curve=T.cubic(a,b,c,d,n);for(let i=points.length?1:0;i<curve.length;i++)add(curve[i])}
 bez(start,[-3,1.25,8.5],[3,1.25,8.5],[6,1.25,8.5],20);
 bez([6,1.25,8.5],[10,1.25,8.5],[10,5.5,6],[10,8.2,3.5],24);
 bez([10,8.2,3.5],[10,11.4,.54],[10,14.0,-2],[9,12.8,-3.5],24);
 bez([9,12.8,-3.5],[7.8,11.36,-5.3],[7,1.7,-7],[4,1.7,-7],32);
 // One vertical inversion, with lateral separation of its entry and exit rails.
 for(let i=1;i<=64;i++){const t=i/64,a=t*Math.PI*2;add([4-3.25*Math.sin(a)-2*t,1.7+4.0*(1-Math.cos(a)),-7+4*t],true)}
 bez([2,1.7,-3],[-1,1.7,-2.7],[-7,3.8,-5.7],[-9,4.0,-3.8],24);
 bez([-9,4.0,-3.8],[-11,4.2,-1.9],[-10,2.5,2.8],[-10,1.9,5],20);
 bez([-10,1.9,5],[-10,1.5,7.5],[-9,1.25,8.5],start,16);
 points.pop(); // Closed implicitly by wrapping indices.
 const circuit=T.createCircuit({points,station:8.6,carSpacing:2.65,cars:3,width:24,depth:24,speeds:{uphill:2.6,downhill:9.3,flat:6.2}});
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
 // Flat stadium-shaped miniature railway; station occupies the front straight.
 const railPoints=[],radius=4,halfStraight=4.7,railY=.25;
 const railAdd=(x,z)=>railPoints.push({x,y:railY,z});
 for(let i=0;i<=20;i++)railAdd(-halfStraight+2*halfStraight*i/20,radius);
 for(let i=1;i<=24;i++){const a=Math.PI*i/24;railAdd(halfStraight+radius*Math.sin(a),radius*Math.cos(a))}
 for(let i=1;i<=20;i++)railAdd(halfStraight-2*halfStraight*i/20,-radius);
 for(let i=1;i<24;i++){const a=Math.PI*i/24;railAdd(-halfStraight-radius*Math.sin(a),-radius*Math.cos(a))}
 const railway=T.createCircuit({points:railPoints,station:8,carSpacing:2.55,cars:3,width:20,depth:16,
  speeds:{flat:2.2,uphill:2.2,downhill:2.2,min:.65,departure:3,arrival:3}});
 const miniatureRailway=Object.freeze({...railway,placement:T.placementTimeline(railway.samples)});
 return {...circuit,fencePanels,placement:T.placementTimeline(circuit.samples),loopCount:1,footprint:24,miniatureRailway};
})();
if(typeof module!=='undefined')module.exports=ParkCoaster;
