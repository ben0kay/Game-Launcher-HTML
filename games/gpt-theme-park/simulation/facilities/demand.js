'use strict';

const ParkFacilityDemand=(()=>{
 const Needs=typeof ParkNeeds!=='undefined'?ParkNeeds:require('../visitors/needs.js');
 const reasons=['No facility','No reachable entrance','Facilities closed or building','No suitable facility','Too expensive','Full','Left before service'];
 function create(){
  const hour=30,hours=24; // 30 simulation seconds equal one park hour.
  const buckets=Array.from({length:hours},()=>({stamp:-1,counts:new Map()}));
  const lastMiss=new WeakMap();
  let elapsed=0;
  const shouldCheck=(guest,need)=>elapsed-(lastMiss.get(guest)?.get(need)??-Infinity)>=hour;
  function miss(guest,need,reason){
   if(!Needs.serviceNeed(need)||!Number.isInteger(reason)||!reasons[reason]||!shouldCheck(guest,need))return;
   let last=lastMiss.get(guest);
   if(!last){last=new Map();lastMiss.set(guest,last);}
   last.set(need,elapsed);
   const stamp=Math.floor(elapsed/hour),bucket=buckets[stamp%hours];
   if(bucket.stamp!==stamp){bucket.stamp=stamp;bucket.counts.clear();}
   if(!bucket.counts.has(need))bucket.counts.set(need,new Uint32Array(reasons.length));
   bucket.counts.get(need)[reason]++;
   // Reuse the existing per-need, 30-second deduplication. These reports
   // are experiences, not additional one-off happiness penalties.
   Needs.remember(guest,{kind:'needMiss',subject:Needs.serviceNeed(need).label,detail:reasons[reason]});
  }
  function summary(){
   const stamp=Math.floor(elapsed/hour);
   const active=buckets.filter(bucket=>bucket.stamp>=0&&stamp-bucket.stamp<hours);
   return Needs.serviceNeeds().map(({id:need,label})=>{
    const counts=new Uint32Array(reasons.length);
    for(const bucket of active)bucket.counts.get(need)?.forEach((count,index)=>{counts[index]+=count;});
    const missed=counts.reduce((total,count)=>total+count,0);
    const leading=counts.indexOf(Math.max(...counts));
    const level=missed>=15?'High':missed>=5?'Moderate':'Low';
    return {need,label,missed,level,reason:missed?reasons[leading]:'',occupied:0,capacity:0,waiting:0};
   });
  }
  return {miss,shouldCheck,summary,advance:dt=>{elapsed+=dt;}};
 }
 function summarize(demand,facilities){
  const rows=demand.summary(),byNeed=new Map(rows.map(row=>[row.need,row]));
  for(const facility of facilities){
   for(const need of Object.keys(facility.effects??{})){
    const row=byNeed.get(need);
    if(!row)continue;
    row.occupied+=facility.occupied;
    // Keep occupied places visible while a closed facility finishes service.
    row.capacity+=facility.available?facility.capacity:facility.occupied;
    row.waiting+=facility.waiting??0;
   }
  }
  return rows;
 }
 return {create,summarize};
})();
if(typeof module!=='undefined')module.exports=ParkFacilityDemand;
