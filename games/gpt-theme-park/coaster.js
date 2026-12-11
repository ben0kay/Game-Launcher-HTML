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
 return {samples,loopCount:1,footprint:24};
})();
if(typeof module!=='undefined')module.exports=ParkCoaster;
