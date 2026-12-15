'use strict';

// Payment and saved work are building-local. Staff assignments are runtime-only.
const ParkRetrofit=(()=>{
 const Finance=typeof ParkFinance!=='undefined'?ParkFinance:require('../finance/ledger.js');
 const id='building-retrofit';
 const rideSite={
  get(M,b,rides){const ride=rides?.get(M.ownerKey(b));return ride?.build===b?ride:null},
  access:ride=>({ready:ride.ready,entry:ride.entryKey,route:ride.route,waypoints:ride.lane?.pts??[]}),
  safe:ride=>ride.ready&&!ride.evacuating&&!ride.queue.length&&!ride.riders.length&&!ride.exiting?.length&&ride.phase!=='running'
 };
 // Mechanics need connected access during paid shutdown. Manual closure and
 // the retrofit flag itself do not prevent work.
 const connected=access=>!!(access?.ready&&access.route&&Number.isInteger(access.entry)&&access.entry>=0);
 const labels={approach:'Mechanic on the way',waiting:'Mechanic waiting for safe access',enter:'Mechanic entering',work:'Installing',exit:'Mechanic leaving'};
 const reasons={cash:'Insufficient funds',construction:'Finish construction first','active-work':'A retrofit is already in progress',blueprint:'Acquire the blueprint first'};
 function create(M,park,onComplete=()=>{},siteProviders=[rideSite]){
  const pending=new Set((park.builds??[]).filter(b=>b.upgradeWork));
  let shops;
  // Use the existing live shop records, including the admitted queue and egress.
  const shopSite={
   get(M,b){const site=shops?.get(M.ownerKey(b));return site?.build===b?site:null;},
   access:shop=>({ready:!!shop.access,entry:shop.access?.entry,route:shop.route,waypoints:[shop.door??{x:shop.front.x+shop.front.dx*(shop.front.edge-.33),z:shop.front.z+shop.front.dz*(shop.front.edge-.33)}]}),
   safe:shop=>!!shop.access&&!shop.line.length&&!shop.indoorGuests.length&&!shop.departing.length&&!shop.browseClaims?.size
  };
  const adapters=[...siteProviders,shopSite];
  function operation(build,operations){
   for(const adapter of adapters){
    const site=adapter.get(M,build,operations);
    if(site)return {build,site,access:adapter.access(site),safe:()=>adapter.safe(site)};
   }
   return null;
  }
  function request(build,upgradeId,rides){
   const fail=reason=>({ok:false,reason});
   if(!park.builds.includes(build))return fail('Select a placed building');
   const status=M.upgradeState.status(park,build,upgradeId);
   if(!status.available)return fail(reasons[status.reason]??'This upgrade is unavailable');
   const access=operation(build,rides)?.access;
   if(!connected(access))return fail('Connect building access before installing');
   const {cost,duration}=M.upgrades.get(upgradeId).installation;
   build.upgradeWork={id:upgradeId,paidCost:cost,duration,elapsed:0};
   Finance.change(park,'retrofits',-cost);
   pending.add(build);
   return {ok:true};
  }
  const blocked=b=>b.breakdown===true||M.hasBreakdown?.(b)||b.hazard===true||b.maintenance===true||!!b.pendingConfiguration;
  const provider={
   id,engineeringPriority:()=>2,roleIds:['mechanic'],label:'Retrofitting',exclusiveBuilding:true,
   sync(builds,_net,_rides,facilities){
    shops=facilities?.shops;
    if(!pending.size)return;
    const live=new Set(builds);
    for(const b of pending)if(!live.has(b))pending.delete(b);
   },
   sites(_builds,rides){
    return pending.size?[...pending].map(b=>operation(b,rides)).filter(Boolean):[];
   },
   target(operation){
    const {build,access}=operation,work=build.upgradeWork;
    if(!work||blocked(build)||!connected(access))return null;
    // Re-read the active record after a facility/network refresh, but only for
    // the small number of active paid jobs; never scan guests or buildings.
    const safe=()=>build.upgradeWork===work&&!blocked(build)&&operation.safe();
    return {build,entry:access.entry,route:access.route,waypoints:access.waypoints,safe,
     advance(_worker,minutes){
      work.elapsed=Math.min(work.duration,work.elapsed+minutes);
      return work.elapsed>=work.duration;
     },
     complete(){
      if(!safe()||work.elapsed<work.duration)return;
      const design=M.upgrades.get(work.id);
      build.installedUpgrades=[...(build.installedUpgrades??[]),work.id].sort();
      delete build.upgradeWork;
      pending.delete(build);
      onComplete(build,design);
     }};
   }
  };
  function info(build,rides,job){
   const work=build.upgradeWork;
   if(!work)return null;
   const site=operation(build,rides);
   const status=build.breakdown?'Paused for repairs':build.hazard?'Paused for hazard clearance':
    build.maintenance?'Paused for servicing':build.pendingConfiguration?'Paused for configuration':!connected(site?.access)?'Waiting for connected access':
    !site.safe()?'Finishing operations and clearing guests':labels[job?.phase]??'Waiting for a mechanic';
   return {status,progress:Math.floor(100*work.elapsed/work.duration),entry:site?.access.entry};
  }
  return {request,provider,info,pending};
 }
 return {create,id,rideSite};
})();
if(typeof module!=='undefined')module.exports=ParkRetrofit;
