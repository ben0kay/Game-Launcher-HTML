'use strict';
// Optional compact population snapshot. Only plain values cross the save boundary;
// facility claims, navigation graphs, vehicle reservations and GPU caches do not.
const ParkPopulationSave=(()=>{
 const version=1,limit=20000;
 const numbers=['age','pace','money','hunger','thirst','toilet','stamina','mood','boredom','visitTime','ridesTaken','heading','walk','patience','visitLength','needPace','scale','boredomSeconds','sceneryAppreciation','cooldown','rideDecisionCooldown','recreationCooldown','shopCooldown','carnivalCooldown','lastDepartureCheck','criticalFor','thinkIn','turnWait'];
 const strings=['name','gender','accessibility','shirt','skin','hair','departureReason','ageGroup'];
 const personality=['activity','staminaUse','recovery','thrill','gentle','family','appetite','patience','binRadius','binRetry','diningPreference','shopping','carnival','exhibition','experience','cleanlinessSensitivity'];
 const bounded=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
 const number=(key,n)=>bounded(n,key==='heading'?-1e6:0,['hunger','thirst','toilet','stamina','mood','boredom'].includes(key)?100:key==='age'?120:1e9)?n:null;
 const colorKeys=new Set(['shirt','skin','hair']);
 const label=(key,value)=>colorKeys.has(key)&&!(typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value))?null:string(value);
 const string=s=>typeof s==='string'&&s.length<=80?s:null;
 const keyOk=(net,k)=>Number.isSafeInteger(k)&&net.paths.has(k);
 function context(model,builds){
  const paths=new Set(builds.filter(b=>model.publicPath(b.id)).map(model.tileKey));
  return {paths,center:k=>{const p=model.tilePosition(k);return {x:(p.x+.5)*model.TILE,z:(p.z+.5)*model.TILE}},adjacent:model.adjacentKeys,tile:model.TILE};
 }
 function validPose(raw,ctx){
  if(!Array.isArray(raw)||raw.length!==6)return null;
  const [node,target,x,z,heading,walk]=raw;
  if(!keyOk(ctx,node)||target!==null&&(!keyOk(ctx,target)||!ctx.adjacent(node).includes(target))||
     ![x,z,heading,walk].every(Number.isFinite)||Math.abs(heading)>1e6||walk<0||walk>1e9)return null;
  const a=ctx.center(node),b=target===null?a:ctx.center(target),margin=ctx.tile*.51;
  if(x<Math.min(a.x,b.x)-margin||x>Math.max(a.x,b.x)+margin||z<Math.min(a.z,b.z)-margin||z>Math.max(a.z,b.z)+margin)return null;
  return [node,target,x,z,heading,walk];
 }
 function capturePose(person,ctx,fallback=[]){
  const {node,target,x,z}=person,heading=Number.isFinite(person.heading)?person.heading:0,walk=Number.isFinite(person.walk)?Math.max(0,person.walk):0;
  if(!person.hidden&&Math.abs(person.y??0)<.05){
   const exact=validPose([node,target??null,x,z,heading,walk],ctx)||
    validPose([target,null,x,z,heading,walk],ctx);
   if(exact)return exact;
  }
  const safe=[...fallback,node,target,ctx.root].find(k=>keyOk(ctx,k));
  if(safe===undefined)return null;
  const p=ctx.center(safe);return [safe,null,p.x,p.z,heading,walk];
 }
 function capture(visitors,workers,model){
  const net=visitors.network,ctx={...context(model,[]),paths:net.paths,root:net.roots[0]??net.paths.values().next().value};
  const guests=[],staff=[];
  const patients=new Set((visitors.medical?.snapshot()?.active??[]).map(row=>row.patientId));
  for(const g of visitors.guests){
   if(!g.inside||patients.has(g.id))continue;
   const ride=visitors.rides.rides.get(g.rideId),shop=visitors.shops.shops.get(g.shopId);
   const pose=capturePose(g,ctx,[ride?.entryKey,shop?.entry,g.rest?.entry]);
   if(!pose)continue;
   guests.push([g.id,pose,numbers.map(k=>number(k,g[k])),strings.map(k=>label(k,g[k])),
    personality.map(k=>number(k,g.personality?.[k])),Object.keys(g.spawnTraits??{}).filter(k=>g.spawnTraits[k]===true),
    Object.values(g.merchandise??{}).map(item=>item.id)]);
  }
  for(const w of workers){
   if(w.pendingDismissal)continue;
   const pose=capturePose(w,ctx,[w.rest?.entry,w.job?.target?.entry]);
   if(pose)staff.push([w.record.id,pose,Number.isSafeInteger(w.goal)?w.goal:0]);
  }
  return {version,guests,staff};
 }
 function normalize(raw,model,park){
  if(raw===undefined)return undefined;
  if(!raw||raw.version!==version||!Array.isArray(raw.guests)||!Array.isArray(raw.staff)||raw.guests.length>limit||raw.staff.length>limit)return null;
  const ctx=context(model,park.builds),employees=new Set((park.staff??[]).map(w=>w.id)),patients=new Set((park.medical?.active??[]).map(row=>row.patientId));
  const guests=[],staff=[],seen=new Set(),seenStaff=new Set();
  for(const row of raw.guests){
   if(!Array.isArray(row)||row.length!==7)continue;
   const [id,pose,values,labels,traits,flags,items]=row;
   const safe=validPose(pose,ctx);
   if(!Number.isSafeInteger(id)||id<1||id>=Number.MAX_SAFE_INTEGER||seen.has(id)||patients.has(id)||!safe||
      !Array.isArray(values)||values.length!==numbers.length||!Array.isArray(labels)||labels.length!==strings.length||
      !Array.isArray(traits)||traits.length!==personality.length||!Array.isArray(flags)||!Array.isArray(items))continue;
   const data=numbers.map((k,i)=>number(k,values[i])),words=strings.map((k,i)=>label(k,labels[i]));
   if(data[0]===null||data[1]===null||data[1]<=0||data[2]===null||data.slice(3,9).some(v=>v===null)||!['male','female'].includes(words[1]))continue;
   const profile=personality.map((k,i)=>number(k,traits[i]));
   seen.add(id);guests.push([id,safe,data,words,profile,[...new Set(flags.slice(0,32).filter(s=>typeof s==='string'&&/^[a-z][a-z0-9-]{0,79}$/.test(s)))],[...new Set(items.slice(0,8).filter(s=>typeof s==='string'&&/^[a-z][a-z0-9_]{0,79}$/.test(s)))]]);
  }
  for(const row of raw.staff){
   if(!Array.isArray(row)||row.length!==3)continue;
   const [id,pose,goal]=row,safe=validPose(pose,ctx);
   if(!employees.has(id)||seenStaff.has(id)||!safe)continue;
   seenStaff.add(id);staff.push([id,safe,Number.isSafeInteger(goal)&&goal>=0&&goal<12?goal:0]);
  }
  return {version,guests,staff};
 }
 function pose(person,row){const [node,target,x,z,heading,walk]=row;Object.assign(person,{node,target,x,z,y:0,heading,walk,previous:-1});}
 function guest(row){
  const [id,position,values,labels,profile,flags,items]=row,patient={},preferences={};
  numbers.forEach((k,i)=>{if(values[i]!==null)patient[k]=values[i]});
  strings.forEach((k,i)=>{if(labels[i]!==null)patient[k]=labels[i]});
  personality.forEach((k,i)=>{if(profile[i]!==null)preferences[k]=profile[i]});
  return {id,position,patient,preferences,flags,items};
 }
 return {capture,normalize,pose,guest};
})();
if(typeof module!=='undefined')module.exports=ParkPopulationSave;
