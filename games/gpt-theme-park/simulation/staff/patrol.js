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
 // Presentation colour is role metadata, not employee identity.
 const color=role=>role?.patrolColor??'#b5c4d4';
 // Free roaming: a real reachable destination, not a random hop at every tile.
 // Cache component membership and a bounded number of shared route fields.
 function createRoaming(random,center,routeMap){
  let graph=null,budget=0,hits=0,misses=0,evictions=0,invalidated=0;
  const components=new Map(),fields=new Map();
  function sync(net){
   if(graph&&graph.paths===net.paths&&graph.neighbors===net.neighbors&&graph.distance===net.distance)return false;
   graph=net;invalidated+=fields.size;components.clear();fields.clear();return true;
  }
  function component(start){
   if(components.has(start))return components.get(start);
   if(!graph.paths.has(start))return null;
   const nodes=[start];components.set(start,nodes);
   for(let i=0;i<nodes.length;i++)for(const n of graph.neighbors(nodes[i])){
    if(!components.has(n)){components.set(n,nodes);nodes.push(n);}
   }
   return nodes;
  }
  function plan(start){
   if(budget<=0||!graph)return null;
   const nodes=component(start);
   if(!nodes||nodes.length<2)return null;
   budget--;
   const origin=center(start),count=Math.min(4,nodes.length),offset=Math.floor(random()*nodes.length);
   let goal=null,best=-1;
   // Sample across the reachable park, preferring a longer walk.
   for(let i=0;i<count;i++){
    const k=nodes[(offset+Math.floor(i*nodes.length/count))%nodes.length];
    if(k===start)continue;
    const point=center(k),distance=Math.abs(point.x-origin.x)+Math.abs(point.z-origin.z);
    if(distance>best){best=distance;goal=k;}
   }
   if(goal===null)return null;
   let field=fields.get(goal);
   if(!field){
    misses++;field=routeMap(graph,goal);
    if(fields.size>=4){fields.delete(fields.keys().next().value);evictions++}
    fields.set(goal,field);
   }else hits++;
   // Keep just the committed hops on the employee, not a map-sized field.
   const next=Object.create(null);
   let k=start,steps=0;
   while(k!==goal){
    const n=field[k];
    if(!(n>=0)||!graph.paths.has(n)||!graph.neighbors(k).includes(n)||++steps>nodes.length)return null;
    next[k]=n;k=n;
   }
   return {goal,next};
  }
  return {sync,resources:()=>({entries:fields.size,capacity:4,components:components.size,hits,misses,evictions,invalidated}),beginTick:()=>{budget=2;},plan};
 }
 return {minPoints,maxPoints,valid,compile,reachable,nextGoal,color,createRoaming};
})();
if(typeof module!=='undefined')module.exports=ParkStaffPatrol;
