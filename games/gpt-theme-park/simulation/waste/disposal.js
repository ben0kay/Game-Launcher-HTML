'use strict';

const ParkWasteDisposal=(()=>{
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../time-climate/calendar.js');
 const Needs=typeof ParkNeeds!=='undefined'?ParkNeeds:require('../visitors/needs.js');
 const Balance=typeof ParkVisitorBalance!=='undefined'?ParkVisitorBalance:require('../visitors/behaviour-settings.js');
 const dining=Balance.takeawayDining;
 const stage='headingWasteBin',maxRadius=12,maxVisits=3,patienceSeconds=Calendar.toSimulationSeconds(30);
 const patience=g=>patienceSeconds*Math.max(.8,Math.min(1.3,g.personality?.patience??1));
 const scratchSize=1+2*maxRadius*(maxRadius+1);
 function searcher(bins){
  const nodes=new Int32Array(scratchSize),parents=new Int16Array(scratchSize),depths=new Uint8Array(scratchSize);
  const seen=new Set();
  return function search(net,start,radius,rejected,counters){
   counters.pings++;
   if(!net.paths.has(start)||net.distance[start]<0)return null;
   seen.clear();seen.add(start);
   nodes[0]=start;depths[0]=0;parents[0]=-1;
   const limit=Math.max(0,Math.min(maxRadius,radius|0));
   let size=1;
   for(let cursor=0;cursor<size;cursor++){
    const node=nodes[cursor];counters.nodes++;
    for(const site of bins.at(node)){
     if(!bins.available(site)||rejected.includes(site.build))continue;
     const route=new Int32Array(depths[cursor]);
     for(let i=cursor,j=route.length-1;j>=0;i=parents[i],j--)route[j]=nodes[i];
     return {site,node,route,index:0,origin:start};
    }
    if(depths[cursor]>=limit)continue;
    for(const next of net.neighbors(node)){
     if(net.distance[next]<0||seen.has(next)||size>=scratchSize)continue;
     seen.add(next);nodes[size]=next;parents[size]=cursor;depths[size]=depths[cursor]+1;size++;
    }
   }
   return null;
  };
 }
 function create({bins,mess,network,revision=()=>network(),random,tryUrgent}){
  const metrics={pings:0,nodes:0,failedDeposits:0,placementAttempts:0},search=searcher(bins);
  const canCarry=(g,effects)=>(g.waste?.length??0)<2&&(!effects||!g.waste?.some(item=>item.phase&&item.phase!=='finished'&&item.reliefs.some(([need])=>Object.hasOwn(effects,need))));
  function purchase(g,def,effects,thought){
   if(!canCarry(g,effects)||!Number.isFinite(g.visitTime)||!Number.isFinite(def?.minutes)||def.minutes<=0||!Number.isSafeInteger(def.units)||def.units<1)return false;
   const duration=Calendar.toSimulationSeconds(def.minutes),amount=def.units;
   const reliefs=effects?Object.entries(effects).filter(([need,effect])=>['hunger','thirst'].includes(need)&&Number.isFinite(effect.relief)&&effect.relief>0).map(([need,effect])=>[need,effect.relief]):[];
   (g.waste??=[]).push(reliefs.length?{phase:'pending',duration,amount,reliefs,thought,applied:0,seatedApplied:0}:{ready:g.visitTime+duration,amount});
   return true;
  }
  function startWalking(item,at){item.phase='walking';if(item.started===undefined){item.started=at;item.ready=at+item.duration;}}
  function beginPending(g,rest){
   const item=g.waste?.find(w=>w.phase==='pending');
   if(!item||g.target!==null||!network().paths.has(g.node))return false;
   if(g.waste.some(w=>w.phase==='walking'||w.phase==='seated'||w.phase==='seeking'))return false;
   const profile=Balance.ageProfiles.find(p=>g.age<p.before);
   const preference=g.personality?.diningPreference??profile?.diningPreference??.5;
   if(!g.departureReason&&g.mobility!=='wheelchair'&&random()<preference&&rest.reserveDining(g,item))return true;
   startWalking(item,g.visitTime);return false;
  }
  const isEating=g=>!!g.waste?.some(item=>item.phase==='walking'||item.phase==='seated');
  function progress(g,item,at){
   if(item.phase==='pending'&&g.departureReason)startWalking(item,at);
   if(item.phase==='walking'&&item.started===undefined)startWalking(item,at);
   if(item.phase!=='walking'&&item.phase!=='seated')return false;
   const elapsed=Math.max(0,Math.min(item.duration,at-item.started));
   if(elapsed<item.duration&&elapsed-item.applied<dining.reliefInterval)return false;
   const seated=item.seatedStart===undefined?0:Math.max(0,Math.min(at,item.ready,item.seatedEnd??Infinity)-item.seatedStart);
   const weighted=elapsed-item.applied+(dining.seatedReliefMultiplier-1)*(seated-item.seatedApplied);
   for(const [need,relief] of item.reliefs)Needs.relieve(g,need,relief*weighted/item.duration);
   item.applied=elapsed;item.seatedApplied=seated;
   if(elapsed<item.duration)return false;
   if(seated>0)Needs.applyEvent(g,{moodBonus:dining.seatedMoodBonus*seated/item.duration});
   item.phase='finished';return true;
  }
  function update(g,at=g.visitTime){
   if(!g.waste)return;
   for(const item of g.waste){
    if(item.deadline!==undefined)continue;
    if(item.phase){if(!progress(g,item,at))continue;}
    else if(at<item.ready)continue;
    item.deadline=item.ready+patience(g);
    item.rejected=[];
   }
  }
  function resolve(g,item){
   g.waste.splice(g.waste.indexOf(item),1);
   if(!g.waste.length)delete g.waste;
  }
  function drop(g,item){
   metrics.placementAttempts++;mess.place('litter',g.node,g.id);resolve(g,item);
  }
  function onPath(g){
   if(!g.inside||!g.waste||g.target!==null||!network().paths.has(g.node))return;
   for(let i=g.waste.length-1;i>=0;i--){const item=g.waste[i];if(g.visitTime>=item.deadline)drop(g,item);}
  }
  function toilet(g,at){
   if(!g.waste)return;
   update(g,at);
   for(let i=g.waste.length-1;i>=0;i--){const item=g.waste[i];if(at<item.deadline)resolve(g,item);}
  }
  // Interrupted approaches consume one instance attempt, not one access side.
  function abandon(item){
   const destination=item.destination;
   if(!destination)return;
   if(!item.rejected.includes(destination.site.build))item.rejected.push(destination.site.build);
   item.destination=null;
  }
  function routeValid(destination,net,node){
   if(!bins.available(destination.site)||node!==(destination.index?destination.route[destination.index-1]:destination.origin))return false;
   if(destination.revision===revision())return true;
   // Recheck at most 12 remaining hops once after a graph edit.
   for(let i=destination.index;i<destination.route.length;i++){
    const next=destination.route[i];
    if(net.distance[next]<0||!net.neighbors(node).includes(next))return false;
    node=next;
   }
   if(node!==destination.node)return false;
   destination.revision=revision();return true;
  }
  function approach(g,item){
   const net=network();
   if(item.destination&&!routeValid(item.destination,net,g.node))abandon(item);
   if(item.rejected.length>=maxVisits){drop(g,item);return false;}
   while(true){
    if(!item.destination){
     item.destination=search(net,g.node,g.personality?.binRadius??8,item.rejected,metrics);
     if(!item.destination){
      if(item.deferred)drop(g,item);
      else item.deferred=true;
      return false;
     }
     item.destination.revision=revision();
    }
    const destination=item.destination;
    if(g.node!==destination.node){
     g.target=destination.route[destination.index++];
     g.stage=stage;return true;
    }
    const result=bins.tryDeposit(destination.site,destination.node,item.amount);
    if(result==='accepted'){resolve(g,item);return false;}
    metrics.failedDeposits++;
    abandon(item);
    const left=(item.deadline-g.visitTime)/patienceSeconds;
    const retry=Math.min(.95,Math.max(0,(g.personality?.binRetry??.7)*left));
    if(item.rejected.length>=maxVisits||left<=0||random()>=retry){drop(g,item);return false;}
   }
  }
  function decide(g){
   if(!g.inside||!g.waste||g.target!==null||g.departureReason||!network().paths.has(g.node))return false;
   onPath(g);
   const item=g.waste?.find(w=>w.deadline!==undefined);
   if(!item)return false;
   if(g.visitTime>=(item.urgentRetryAt??0)){
    const urgent=tryUrgent(g);
    if(urgent===true){abandon(item);return true;}
    if(urgent===false)item.urgentRetryAt=g.visitTime+6;
   }
   return approach(g,item);
  }
  const provider={id:'waste-disposal',headingStage:stage,priority:25,skipPrioritiesThrough:25,retryAtNode:true,leavesWhileHeading:true,
   eligible:g=>!!g.waste,tryStart:decide,needsProfile:()=> 'walking',
   advance(g){g.stage='wandering';return decide(g);},
   route(g,{append,valid,center}){
    const destination=g.waste?.find(w=>w.destination)?.destination;
    if(destination?.revision===revision()){
     if(valid(g.target))append(center(g.target));
     for(let i=destination.index;i<destination.route.length;i++)append(center(destination.route[i]));
    }
    return {label:'Waste disposal',complete:true};
   }};
  return {provider,metrics,update,onPath,toilet,purchase,canCarry,beginPending,isEating};
 }
 return {create,searcher};
})();
if(typeof module!=='undefined')module.exports=ParkWasteDisposal;
