'use strict';

// One bounded cardinal search serves all eligible local providers for a worker.
const ParkStaffLocalJobs=(()=>{
 const defaults=Object.freeze({radius:8,intervalMinutes:3,searchesPerTick:2});
 const priorities=Object.freeze({toilet:30,bin:20,ground:10});
 const maxRadius=12,size=1+2*maxRadius*(maxRadius+1);
 function create(providers,options={}){
  const {radius,intervalMinutes,searchesPerTick}={...defaults,...options};
  if(!Number.isInteger(radius)||radius<1||radius>maxRadius||!Number.isFinite(intervalMinutes)||intervalMinutes<=0||
   !Number.isInteger(searchesPerTick)||searchesPerTick<1||searchesPerTick>8)throw new TypeError('Invalid local staff search policy');
  const roles=new Map(),due=new WeakMap(),nodes=new Int32Array(size),parents=new Int16Array(size),
   distances=new Uint8Array(size),seen=new Set();
  for(const provider of providers){
   if(!provider.localAt)continue;
   for(const role of provider.roleIds){
    let entries=roles.get(role);
    if(!entries)roles.set(role,entries=[]);
    entries.push(provider);
   }
  }
  const hasWork=provider=>!provider.hasLocalWork||provider.hasLocalWork();
  let now=0,budget=0;
  function tick(minutes){now+=minutes;budget=searchesPerTick;}
  function firstDelay(id){
   let hash=2166136261;
   for(let i=0;i<id.length;i++)hash=Math.imul(hash^id.charCodeAt(i),16777619);
   return intervalMinutes*((hash>>>0)/4294967296);
  }
  function scan(worker,net,claimed,providers){
   const start=worker.target??worker.node;
   seen.clear();seen.add(start);
   nodes[0]=start;parents[0]=-1;distances[0]=0;
   let count=1,best=null,bestProvider=null,bestIndex=0;
   for(let cursor=0;cursor<count;cursor++){
    const tile=nodes[cursor];
    for(const provider of providers){
     if(bestProvider&&provider.priority<=bestProvider.priority)break;
     const candidate=provider.localAt(tile);
     if(!candidate||claimed(provider,provider.localKey(candidate))||(provider.eligible&&!provider.eligible(worker,candidate)))continue;
     best=candidate;bestProvider=provider;bestIndex=cursor;
     if(provider===providers[0])break;
    }
    if(bestProvider===providers[0])break;
    if(distances[cursor]>=radius)continue;
    for(const next of net.neighbors(tile)){
     if(seen.has(next)||net.distance[next]<0||count>=size)continue;
     seen.add(next);nodes[count]=next;parents[count]=cursor;distances[count]=distances[cursor]+1;count++;
    }
   }
   if(!best)return null;
   const route=new Int32Array(distances[bestIndex]);
   for(let i=bestIndex,j=route.length-1;j>=0;i=parents[i],j--)route[j]=nodes[i];
   return {provider:bestProvider,target:bestProvider.target(best),route};
  }
  function discover(worker,net,claimed){
   const providers=roles.get(worker.roleId);
   const start=worker.target??worker.node;
   if(!providers||start===null||!net.paths.has(start)||net.distance[start]<0)return null;
   if(!due.has(worker))due.set(worker,now+firstDelay(worker.id));
   if(!budget||now<due.get(worker)||!providers.some(hasWork))return null;
   budget--;due.set(worker,now+intervalMinutes);
   return scan(worker,net,claimed,providers);
  }
  function rescan(worker){due.set(worker,now);}
  return {tick,discover,rescan};
 }
 return {create,defaults,priorities};
})();
if(typeof module!=='undefined')module.exports=ParkStaffLocalJobs;
