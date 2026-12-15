'use strict';

const ParkStatistics=(()=>{
 const Attractiveness=typeof ParkAttractiveness!=='undefined'?ParkAttractiveness:require('./attractiveness.js');
 const metrics=Object.freeze({
  visitorsInside:{label:'Guests inside',description:'Guests who entered through the gate and have yet to cross back out.',peak:true},
  peakVisitors:{label:'Guests inside',currentMetric:'visitorsInside'},
  lifetimeAdmissions:{label:'Lifetime admissions',description:'Total gate entries recorded for this saved park.'},
  operatingAssets:{label:'Operating facilities',description:'Completed, open, accessible guest facilities, including those currently busy.',peak:true},
  gentleRides:{label:'Operating gentle rides',peak:true},
  thrillRides:{label:'Operating thrill rides',peak:true},
  grossSales:{label:'Gross guest sales',description:'Guest payments before refunds.',currency:true},
  operatingProfit:{label:'Operating profit',description:'Guest payments minus refunds and paid repairs. Construction, land, hiring and milestone grants are excluded.',currency:true}
 });
 const counters=['lifetimeAdmissions','grossSales','refunds','paidRepairs'];
 const peaks=Object.keys(metrics).filter(id=>metrics[id].peak);
 const safe=value=>Number.isFinite(value)&&value>0?Math.min(value,Number.MAX_SAFE_INTEGER):0;

 function normalize(raw){
  const totals=Object.fromEntries(counters.map(id=>[id,safe(raw?.[id])]));
  totals.lifetimeAdmissions=Math.floor(totals.lifetimeAdmissions);
  const ticketRevenue=Math.min(totals.grossSales,safe(raw?.ticketRevenue)),ticketTurnaways=Math.floor(safe(raw?.ticketTurnaways));
  if(ticketRevenue)totals.ticketRevenue=ticketRevenue;if(ticketTurnaways)totals.ticketTurnaways=ticketTurnaways;
  totals.best=Object.fromEntries(peaks.map(id=>[id,Math.floor(safe(raw?.best?.[id]))]));
  totals.best.visitorsInside=Math.min(totals.best.visitorsInside,totals.lifetimeAdmissions);
  return totals;
 }

 function recordPaidRepair(park,amount){
  if(!Number.isFinite(amount)||amount<=0)return;
  const totals=park.statistics??=normalize();
  totals.paidRepairs=safe(totals.paidRepairs+amount);
 }

 function create(park,items){
  const totals=park.statistics??=normalize();
  const current=Object.fromEntries(peaks.map(id=>[id,0]));
  let attractiveness=Attractiveness.empty;

  function setCurrent(id,value){
   current[id]=value;
   totals.best[id]=Math.max(totals.best[id],value);
  }

  function gateCrossed(entered){
   if(entered)totals.lifetimeAdmissions=safe(totals.lifetimeAdmissions+1);
   setCurrent('visitorsInside',Math.max(0,current.visitorsInside+(entered?1:-1)));
  }

  function guestPayment(amount,category){
   if(!Number.isFinite(amount)||amount===0)return;
   if(amount>0){totals.grossSales=safe(totals.grossSales+amount);if(category==='ticket')totals.ticketRevenue=safe((totals.ticketRevenue??0)+amount)}
   else totals.refunds=safe(totals.refunds-amount);
  }

   function ticketTurnaway(){totals.ticketTurnaways=safe((totals.ticketTurnaways??0)+1)}
 function refreshFacilities(facilities){
   let operating=0,gentle=0,thrill=0;
   const collector=Attractiveness.createCollector(items);
   for(const facility of facilities){
    if(!facility.available)continue;
    operating++;
    collector.add(facility);
    if(facility.kind!=='ride')continue;
    const asset=items[facility.assetId];
    const group=asset?.catalogueGroup??items[facility.assetId.replace(/_legacy$/,'')]?.catalogueGroup;
    if(group==='gentle')gentle++;
    if(group==='thrill')thrill++;
   }
   attractiveness=collector.snapshot();
   setCurrent('operatingAssets',operating);
   setCurrent('gentleRides',gentle);
   setCurrent('thrillRides',thrill);
  }

  function snapshot(){
   return {...current,peakVisitors:totals.best.visitorsInside,lifetimeAdmissions:totals.lifetimeAdmissions,grossSales:totals.grossSales,
    ticketRevenue:totals.ticketRevenue??0,ticketTurnaways:totals.ticketTurnaways??0,refunds:totals.refunds,paidRepairs:totals.paidRepairs,operatingProfit:totals.grossSales-totals.refunds-totals.paidRepairs,best:{...totals.best}};
  }

  return {gateCrossed,restorePopulation:count=>{current.visitorsInside=Math.max(0,Math.floor(safe(count)))},guestPayment,ticketTurnaway,refreshFacilities,snapshot,attractiveness:()=>attractiveness};
 }
 return {metrics,normalize,recordPaidRepair,create};
})();

if(typeof module!=='undefined')module.exports=ParkStatistics;
