'use strict';
// Grid-aligned scenery rows using authoritative rotated footprints and validation.
const ParkSceneryLine=(function sceneryLine(){
 const LIMIT=24,STAGGER=90;
 function plan(M,s,id,a,b,rot=0,map=M.occupancy(s)){
  const empty=reason=>({ok:false,reason,entries:[],count:0,cost:0});
  if(!M.buildingTagIds(id).includes('scenery')||!a||!b||![a.x,a.z,b.x,b.z,rot].every(Number.isInteger)||rot<0||rot>3)return empty('Invalid scenery selection');
  const f=M.footprint(id,0,0,rot);
  if(!f)return empty('Invalid footprint');
  const horizontal=Math.abs(b.x-a.x)>=Math.abs(b.z-a.z),delta=horizontal?b.x-a.x:b.z-a.z;
  const step=horizontal?f.w:f.h,total=1+Math.floor(Math.abs(delta)/step),sign=Math.sign(delta);
  const entries=[];
  for(let i=0;i<Math.min(total,LIMIT);i++){
   const x=a.x-Math.floor(f.w/2)+(horizontal?i*step*sign:0),z=a.z-Math.floor(f.h/2)+(horizontal?0:i*step*sign);
   const r=M.check(s,id,x,z,rot,map);
   entries.push({x,z,rot,f:M.footprint(id,x,z,rot),ok:r.ok,reason:r.reason});
  }
  const count=entries.filter(e=>e.ok).length,cost=count*M.items[id].cost,ok=count>0&&s.cash>=cost;
  return {ok,reason:!count?(entries[0]?.reason||'No clear ground'):!ok?'Not enough cash':'Release to build',entries,count,cost,capped:total>LIMIT};
 }
 function place(M,s,id,a,b,rot=0){
  const r=plan(M,s,id,a,b,rot);
  if(!r.ok)return r;
  const work={...s,finance:undefined,builds:s.builds.slice()},builds=[];
  for(const e of r.entries)if(e.ok){
   const result=M.place(work,id,e.x,e.z,e.rot);
   if(!result.ok)return {...r,ok:false,reason:result.reason,builds:[]};
   builds.push(result.build);
  }
  s.builds.push(...builds);(typeof ParkFinance!=='undefined'?ParkFinance:require('../finance/ledger.js')).change(s,'construction',work.cash-s.cash);
  return {...r,builds};
 }
 return {LIMIT,STAGGER,plan,place};
})();
if(typeof module!=='undefined')module.exports=ParkSceneryLine;
