'use strict';

const ParkRideFleet=(()=>{
 // Route samples are linear in distance. Partition long spans before
 // indexing swept bounds so one long straight does not reserve a whole bend.
 function compile(track,duration,spacing){
  const bounds=[],buckets=new Map(),dock=[],offsets=[];
  const pad=spacing/2,cell=spacing;
  const start=track.points[0],seconds=duration/track.length;
  function limits(a,b){
   return [Math.min(a.x,b.x)-pad,Math.max(a.x,b.x)+pad,Math.min(a.z,b.z)-pad,Math.max(a.z,b.z)+pad];
  }
  const overlaps=(a,b)=>a[0]<=b[1]&&b[0]<=a[1]&&a[2]<=b[3]&&b[2]<=a[3];
  const dockBounds=limits(start,start);
  for(let i=1;i<track.points.length;i++){
   const a=track.points[i-1],b=track.points[i],length=b.s-a.s;
   const count=Math.ceil(length/Math.min(1,spacing/4));
   let from=a;
   for(let n=1;n<=count;n++){
    const fraction=n/count;
    const to={x:a.x+(b.x-a.x)*fraction,z:a.z+(b.z-a.z)*fraction,s:a.s+length*fraction};
    const box=limits(from,to),begin=from.s*seconds,end=to.s*seconds;
    if(overlaps(box,dockBounds))dock.push([begin,end]);
    const candidates=new Set(),index=bounds.length;
    for(let x=Math.floor(box[0]/cell);x<=Math.floor(box[1]/cell);x++){
     for(let z=Math.floor(box[2]/cell);z<=Math.floor(box[3]/cell);z++){
      const key=x+','+z;
      let bucket=buckets.get(key);
      if(!bucket)buckets.set(key,bucket=[]);
      for(const other of bucket)candidates.add(other);
      bucket.push(index);
     }
    }
    for(const other of candidates){
     const prior=bounds[other];
     if(overlaps(box,prior.box))offsets.push([Math.max(0,begin-prior.end),end-prior.begin]);
    }
    offsets.push([0,end-begin]);
    bounds.push({box,begin,end});
    from=to;
   }
  }
  function merge(intervals){
   const result=[];
   intervals.sort((a,b)=>a[0]-b[0]);
   for(const span of intervals){
    const last=result.at(-1);
    if(last&&span[0]<=last[1]+1e-7)last[1]=Math.max(last[1],span[1]);
    else result.push(span);
   }
   return result;
  }
  const blocked=merge(offsets),station=merge(dock);
  function intersects(intervals,from,to){
   let lo=0,hi=intervals.length;
   while(lo<hi){
    const middle=(lo+hi)>>1;
    if(intervals[middle][1]<from-1e-7)lo=middle+1;
    else hi=middle;
   }
   return lo<intervals.length&&intervals[lo][0]<=to+1e-7;
  }
  const safe=(from,to)=>from>duration||!intersects(blocked,from,to)&&!intersects(station,from,to);
  // Each launch reserves a full loading window against every active departure.
  // Prove feasible multi-carrier headways at configuration time, not per tick.
  let cursor=0,window=0;
  const gaps=[],epsilon=1e-5;
  for(const [begin,end] of merge([...blocked.map(span=>span.slice()),...station.map(span=>span.slice()),[duration,duration]])){
   const stop=Math.min(duration,begin);
   if(stop>cursor){gaps.push([cursor,stop]);window=Math.max(window,stop-cursor);}
   cursor=Math.max(cursor,end);
  }
  const capacities=new Map();
  function capacity(delay,maxCount=4){
   const key=delay+':'+maxCount;
   if(capacities.has(key))return capacities.get(key);
   let count=1,possible=[[0,duration]];
   // Uniform end-of-window departures are a conservative existence proof:
   // each pair k headways apart must leave the whole boarding window clear.
   for(let k=1;k<maxCount;k++){
    const allowed=gaps.map(([a,b])=>[(a+delay+epsilon)/k,(b-epsilon)/k]).filter(([a,b])=>b>=a);
    const next=[];
    let i=0,j=0;
    while(i<possible.length&&j<allowed.length){
     const [a,b]=possible[i],[c,d]=allowed[j],lo=Math.max(a,c),hi=Math.min(b,d);
     if(lo<=hi)next.push([lo,hi]);
     if(b<d)i++;else j++;
    }
    if(!next.length)break;
    possible=next;
    count=k+1;
   }
   capacities.set(key,count);
   return count;
  }
  return {safe,window,capacity};
 }

 function create(count,schedule){
  const carriers=Array.from({length:count},(_,id)=>({id,state:'parked',time:0,launched:0,riders:[]}));
  return {carriers,schedule,station:null,clock:0};
 }

 function reserve(fleet,delay){
  if(fleet.station)return fleet.station;
  const carrier=fleet.carriers.find(candidate=>candidate.state==='parked');
  if(!carrier||fleet.carriers.some(other=>other.state==='travelling'&&
   !fleet.schedule.safe(fleet.clock-other.launched,fleet.clock-other.launched+delay)))return null;
  carrier.state='boarding';
  carrier.deadline=fleet.clock+delay;
  return fleet.station=carrier;
 }

 function release(fleet,carrier){
  if(fleet.station===carrier)fleet.station=null;
  carrier.state='parked';
  carrier.time=0;
  carrier.pose=null;
 }

 function dispatch(fleet,carrier){
  fleet.station=null;
  carrier.state='travelling';
  carrier.launched=fleet.clock;
  carrier.pose=null;
 }

 // The effective limit disables physical seats while preserving their indices.
 function seats(slots,limit){
  if(limit>=slots.length)return slots;
  return Object.freeze(slots.slice(0,limit));
 }

 return {compile,create,reserve,release,dispatch,seats};
})();
if(typeof module!=='undefined')module.exports=ParkRideFleet;
