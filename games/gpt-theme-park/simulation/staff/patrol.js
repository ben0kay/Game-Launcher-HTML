'use strict';
// Ordered patrol intent and path-certified cached circuit. No simulation-tick searches.
const ParkStaffPatrol=(()=>{
 const maxPoints=12,minPoints=2;
 function valid(points,validKey,min=minPoints){
  return Array.isArray(points)&&points.length>=min&&points.length<=maxPoints&&
   Array.from(points).every(validKey)&&new Set(points).size===points.length;
 }
 function compile(points,net,center,routeMap,previous=null){
  if(!valid(points,k=>Number.isInteger(k)&&net.paths.has(k),1))return null;
  if(previous&&previous.paths===net.paths&&previous.neighbors===net.neighbors&&
   previous.distance===net.distance&&points.length===previous.keys.length&&points.every((k,i)=>k===previous.keys[i]))return previous;
  const first=routeMap(net,points[0],previous?.routes[previous.keys.indexOf(points[0])]);
  if(points.some(k=>k!==points[0]&&!(first[k]>=0)))return null;
  const routes=points.map((k,i)=>i===0?first:routeMap(net,k,previous?.routes[previous.keys.indexOf(k)]));
  const corners=[],waypoints=points.map(center);
  const append=k=>{
   const p=center(k),b=corners.at(-1),a=corners.at(-2);
   // Compress straight runs, but never erase a turnaround.
   if(a&&b&&(b.x-a.x)*(p.z-b.z)===(b.z-a.z)*(p.x-b.x)&&
    (b.x-a.x)*(p.x-b.x)+(b.z-a.z)*(p.z-b.z)>0)corners[corners.length-1]=p;
   else corners.push(p);
  };
  append(points[0]);
  for(let i=0;i<points.length&&points.length>1;i++){
   const j=(i+1)%points.length,route=routes[j],goal=points[j];
   let k=points[i],steps=0;
   while(k!==goal){
    const next=route[k];
    if(!(next>=0)||!net.paths.has(next)||!net.neighbors(k).includes(next)||++steps>net.paths.size)return null;
    k=next;append(k);
   }
  }
  return {keys:points.slice(),routes,waypoints,corners,d:corners.length>1?'M '+corners.map(p=>p.x+' '+p.z).join(' L '):'',
   paths:net.paths,neighbors:net.neighbors,distance:net.distance};
 }
 const reachable=(plan,start)=>!!plan&&start!==null&&start!==undefined&&
  (start===plan.keys[0]||plan.routes[0][start]>=0);
 const nextGoal=(goal,count)=>(goal+1)%count;
 function color(id){
  let hash=2166136261;for(const ch of id)hash=Math.imul(hash^ch.charCodeAt(0),16777619);
  return 'hsl('+((hash>>>0)%360)+' 85% 72%)';
 }
 return {minPoints,maxPoints,valid,compile,reachable,nextGoal,color};
})();
if(typeof module!=='undefined')module.exports=ParkStaffPatrol;
