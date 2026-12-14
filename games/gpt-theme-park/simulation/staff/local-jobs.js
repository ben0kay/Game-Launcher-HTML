'use strict';

// One bounded cardinal search serves all eligible local providers for a worker.
const ParkStaffLocalJobs=(()=>{
 const defaults=Object.freeze({radius:8,intervalMinutes:3,searchesPerTick:2});
 const priorities=Object.freeze({toilet:30,ground:20,bin:10});
 const maxRadius=12,size=1+2*maxRadius*(maxRadius+1);
 function create(providers,options={}){
  const {radius,intervalMinutes,searchesPerTick}={...defaults,...options};
  if(!Number.isInteger(radius)||radius<1||radius>maxRadius||!Number.isFinite(intervalMinutes)||intervalMinutes<=0||
   !Number.isInteger(searchesPerTick)||searchesPerTick<1||searchesPerTick>8)throw new TypeError('Invalid local staff search policy');
  const roles=new Map(),due=new WeakMap(),nodes=new Int32Array(size),parents=new Int16Array(size),
   distances=new Uint16Array(size),seen=new Set();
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
  const memory=new WeakMap(),expiry=30,limit=512;
  function scan(net,start,allowed=null){
   seen.clear();seen.add(start);
   nodes[0]=start;parents[0]=-1;distances[0]=0;
   let count=1;
   for(let cursor=0;cursor<count;cursor++){
    if(!allowed&&distances[cursor]>=radius)continue;
    for(const next of net.neighbors(nodes[cursor])){
     if(seen.has(next)||net.distance[next]<0||count>=size||allowed&&!allowed.has(next))continue;
     seen.add(next);nodes[count]=next;parents[count]=cursor;distances[count]=distances[cursor]+1;count++;
    }
   }
   return count;
  }
  function observe(net,start,providers){
   const count=scan(net,start),entries=[],tiles=new Set(seen);
   const found=new Map(providers.map(provider=>[provider,new Map()]));
   for(let i=0;i<count;i++){
    const entry=nodes[i];
    for(const provider of providers){
     const observations=provider.localAt(entry);
     if(!observations)continue;
     const add=candidate=>{
      const key=provider.localKey(candidate),index=found.get(provider);
      let row=index.get(key);
      if(!row){
       if(entries.length>=limit)return;
       const observed=provider.observe?.(candidate);
       row={provider,key,candidate,observed,access:[],at:now};
       index.set(key,row);entries.push(row);
      }
      row.access.push(entry);
     };
     if(Array.isArray(observations)){for(const candidate of observations)add(candidate);}
     else add(observations);
    }
   }
   return {entries,tiles,origin:start,retry:now,count};
  }
  function reconnect(net,start,origin){
   if(net.distance[origin]<0)return null;
   // Reuse the existing gate tree to reconnect to an observed neighborhood
   // after a delivery or a requested job outside the discovery radius.
   const ancestors=new Map(),prefix=[];
   for(let node=start;node>=0;node=net.next[node]){
    ancestors.set(node,prefix.length);
    const parent=net.next[node];
    if(parent>=0)prefix.push(parent);
   }
   const tail=[];
   for(let node=origin;node>=0;node=net.next[node]){
    if(ancestors.has(node))return prefix.slice(0,ancestors.get(node)).concat(tail.reverse());
    tail.push(node);
   }
   return null;
  }
  function select(worker,net,start,batch,claimed,observedCount=null){
   if(batch.retry>now)return null;
   batch.retry=now+intervalMinutes;
   const inside=batch.tiles.has(start),connector=inside?[]:reconnect(net,start,batch.origin);
   if(!connector)return null;
   // Fresh observations already own the BFS buffers; do not traverse twice.
   const count=observedCount??scan(net,inside?start:batch.origin,batch.tiles),indexes=new Map();
   for(let i=0;i<count;i++)indexes.set(nodes[i],i);
   const choices=[];
   batch.entries=batch.entries.filter(row=>{
    const {provider,key,candidate,observed,access,at}=row;
    if(now-at>=expiry||claimed(provider,key))return false;
    if(provider.valid&&!access.some(tile=>provider.valid(candidate,tile)))return false;
    if(observed?.due===false||(provider.eligible&&!provider.eligible(worker,candidate)))return true;
    let best=-1;
    for(const tile of access){
     const i=indexes.get(tile);
     if(i!==undefined&&(best<0||i<best)&&(!provider.valid||provider.valid(candidate,tile)))best=i;
    }
    if(best>=0)choices.push({row,best});
    return true;
   });
   choices.sort((a,b)=>b.row.provider.priority-a.row.provider.priority||
    Number(!!b.row.observed?.full)-Number(!!a.row.observed?.full)||a.best-b.best);
   for(const {row,best} of choices){
    const {provider,candidate}=row,target=provider.target(candidate,nodes[best],worker);
    if(!target)continue;
    const hops=[];
    for(let i=best;parents[i]>=0;i=parents[i])hops.push(nodes[i]);
    return {provider,target,route:Int32Array.from(connector.concat(hops.reverse()))};
   }
   return null;
  }
  function discover(worker,net,claimed){
   const providers=roles.get(worker.roleId),start=worker.target??worker.node;
   if(!providers||start===null||!net.paths.has(start)||net.distance[start]<0)return null;
   if(!due.has(worker))due.set(worker,now+firstDelay(worker.id));
   const known=memory.get(worker);
   if(known?.entries.length&&known.retry<=now){
    // Remembered-target routing also traverses the graph. Share the budget.
    if(!budget)return null;
    budget--;
    const match=select(worker,net,start,known,claimed);
    if(match){due.set(worker,now+intervalMinutes);return match;}
   }
   if(!budget||now<due.get(worker)||!providers.some(hasWork))return null;
   budget--;due.set(worker,now+intervalMinutes);
   const batch=observe(net,start,providers);
   memory.set(worker,batch);
   return select(worker,net,start,batch,claimed,batch.count);
  }
  function rescan(worker){
   const batch=memory.get(worker);
   if(batch)batch.retry=now;
   due.set(worker,now);
  }
 return {tick,discover,rescan};
 }
 return {create,defaults,priorities};
})();
if(typeof module!=='undefined')module.exports=ParkStaffLocalJobs;
