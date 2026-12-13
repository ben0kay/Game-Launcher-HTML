'use strict';
// Keep the original next-hop array for all existing consumers. Sparse additional
// choices are owned by the same map and garbage-collected when it is replaced.
const ParkRouteChoice=(()=>{
 const alternatives=new WeakMap();
 function build(length,neighbors,roots){
  const distance=new Int32Array(length).fill(-1),next=new Int32Array(length).fill(-1),queue=[],choices=new Map();
  for(const root of roots)if(Number.isInteger(root)&&root>=0&&root<length&&distance[root]<0){distance[root]=0;queue.push(root)}
  for(let i=0;i<queue.length;i++){
   const k=queue[i],d=distance[k]+1;
   for(const n of neighbors(k)){
    if(distance[n]===-1){distance[n]=d;next[n]=k;queue.push(n)}
    else if(distance[n]===d){
     const list=choices.get(n);
     if(list){if(!list.includes(k))list.push(k)}
     else if(next[n]!==k)choices.set(n,[next[n],k]);
    }
   }
  }
  alternatives.set(next,choices);
  return {distance,next,reachable:queue};
 }
 function hash(x){x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return (x^(x>>>16))>>>0}
 function choose(route,node,id,enabled=true){
  const original=route?.[node];
  if(!enabled||!Number.isSafeInteger(id)||!(original>=0))return original;
  const list=alternatives.get(route)?.get(node);
  return list?list[hash(Math.imul(id,0x9e3779b1)^Math.imul(node+1,0x85ebca6b))%list.length]:original;
 }
 function routeMap(net,root){
  return build(net.distance.length,net.neighbors,[root]).next;
 }
 return {build,choose,routeMap};
})();
if(typeof module!=='undefined')module.exports=ParkRouteChoice;
