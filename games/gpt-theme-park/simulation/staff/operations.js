'use strict';
// Read-only, panel-cadence aggregation. No dispatch, route building or new job clocks.
const ParkOperations=(()=>{
 const WAIT_MINUTES=60,ROW_LIMIT=12;
 const average=(sum,n)=>n?Math.round(sum/n):null;
 const labelFor=(M,b)=>M.items[b?.id]?.name??'Work site';
 const money=n=>'$'+Math.round(n).toLocaleString('en-US');
 function summarize({M,crew,construction=[],cleanliness,minutes}){
  const roles=new Map(),workers=crew.workers;let mood=0,boredom=0,moodCount=0,boredomCount=0,low=0,risk=0,training=0,welfareDemand=0,disconnected=0,leaving=0;
  for(const worker of workers){
   const id=worker.roleId,role=roles.get(id)??{id,name:worker.role,total:0,assigned:0,breaks:0,roaming:0,unavailable:0,wages:0};
   roles.set(id,role);role.total++;
   if(worker.pendingDismissal||worker.payrollPaused||worker.hidden||(worker.node==null&&worker.target==null&&!worker.job&&!worker.rest))role.unavailable++;
   else if(worker.rest)role.breaks++;
   else if(worker.job)role.assigned++;
   else role.roaming++;
   if(!worker.pendingDismissal)role.wages+=M.staffDailyWage(worker.record.id,worker.stars);
   if(Number.isFinite(worker.mood)){mood+=worker.mood;moodCount++}
   if(Number.isFinite(worker.boredom)){boredom+=worker.boredom;boredomCount++}
   const retention=crew.retentionInfo(worker);
   if(worker.mood<=retention.low)low++;
   if(retention.warning)risk++;
   if(worker.pendingDismissal)leaving++;
   if(crew.trainingInfo(worker))training++;
   if(worker.welfareWarning)welfareDemand++;
   if(worker.record.patrol&&!worker.routes)disconnected++;
  }
  const payroll=crew.payrollInfo(),live=crew.operationsInfo(),welfare=live.welfare.map(site=>({...site,name:labelFor(M,site.build)}));
  const rows=live.jobs.map(row=>({...row,name:row.name??labelFor(M,row.build),longWait:!row.stationary&&row.status==='Waiting for staff'&&Number.isFinite(row.waitingSince)&&minutes-row.waitingSince>=WAIT_MINUTES}));
  for(const build of construction){
   const stage=M.constructionStatus(build,minutes);if(!stage)continue;
   rows.push({id:'construction:'+M.ownerKey(build),category:'construction',label:'Construction',name:labelFor(M,build),build,status:stage.remaining<=0?'Completion due':Math.ceil(stage.remaining)+' min remaining',longWait:stage.remaining<=0});
  }
  const counts=cleanliness?.counts??{},ground=Object.entries(counts).filter(([id])=>id.startsWith('ground-')).reduce((n,[,v])=>n+v.total,0);
  const cleaning={ground,fullBins:counts.bin?.affected??0,closedToilets:counts['dirty-toilet']?.affected??0};
  const groups=new Map();
  for(const row of rows){const g=groups.get(row.category)??{id:row.category,total:0,waiting:0,longWait:0};g.total++;if(row.status==='Waiting for staff'||row.status==='Access unavailable')g.waiting++;if(row.longWait)g.longWait++;groups.set(row.category,g)}
  rows.sort((a,b)=>Number(!!b.longWait)-Number(!!a.longWait)||Number(b.status==='Access unavailable')-Number(a.status==='Access unavailable')||(a.waitingSince??Infinity)-(b.waitingSince??Infinity)||a.id.localeCompare(b.id));
  return {total:workers.length,mood:average(mood,moodCount),boredom:average(boredom,boredomCount),low,risk,training,welfareDemand,disconnected,leaving,payroll,roles:[...roles.values()].sort((a,b)=>a.name.localeCompare(b.name)),welfare,rows,groups:[...groups.values()],cleaning,longWait:rows.filter(r=>r.longWait).length};
 }
 return {summarize,WAIT_MINUTES,ROW_LIMIT,money};
})();
if(typeof module!=='undefined')module.exports=ParkOperations;
