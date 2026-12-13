'use strict';

const ParkVisitorActivities=(()=>{
 const Balance=typeof ParkVisitorBalance!=='undefined'?ParkVisitorBalance:require('./behaviour-settings.js');
 const Urgency=typeof ParkVisitorUrgency!=='undefined'?ParkVisitorUrgency:require('./urgency.js');
 const Policy=typeof ParkRecreationPolicy!=='undefined'?ParkRecreationPolicy:require('./recreation-policy.js');
 const {fullQueueWait:FULL_QUEUE_WAIT,queueRetry:QUEUE_RETRY,fullRideCooldown:FULL_RIDE_COOLDOWN,rideDecisionRetry:RIDE_DECISION_RETRY}=Balance.decisions;
 const nameOf=(record,items,fallback)=>record?items[record.build.id].name:fallback;
 const views={
  rest:{
   headingStage:'headingRest',managedStages:['resting','restApproach'],
   profiles:{headingRest:'walking',restApproach:'walking',resting:'resting'},
   thoughtPriority:1,thought:()=>g=>g.stage==='headingRest'?'resting':null,
   route(g,_context,maps,items){
    const rest=maps.amenities?.get(g.restId),name=nameOf(rest,items,'Seat');
    if(g.stage==='resting')return {label:'Resting · '+name,complete:true};
    return {label:name,next:g.stage==='headingRest'?rest?.route:null};
   }
  },
  carnival:{
   headingStage:'headingCarnival',managedStages:['carnivalWait','carnivalPlay','carnivalExit'],
   profiles:{headingCarnival:'walking',carnivalWait:'waiting',carnivalPlay:'carnivalPlay'},
   thoughtPriority:2,thought:()=>g=>{
    if(g.stage==='headingCarnival')return 'carnivalWait';
    if(g.thought==='carnivalWin'&&g.carnivalCooldown>20)return 'carnivalWin';
    return null;
   },
   route(g,_context,maps,items){
    const game=maps.carnivals?.get(g.carnivalId),name=nameOf(game,items,'Carnival game');
    if(g.stage==='headingCarnival')return {label:name,next:game?.route};
    const prefix={carnivalPlay:'Playing · ',carnivalExit:'Leaving · ',carnivalWait:'In line · '};
    return {label:prefix[g.stage]+name,complete:true};
   }
  },
  shops:{
   headingStage:'headingShop',managedStages:['shopLine','shopEntry','shopInside','shopExit'],
   profiles:{headingShop:'walking',shopLine:'waiting',shopExit:'shopExit',
    shopInside:g=>g.shopActivity==='dining'?'dining':null},
   thoughtPriority:3,thought:maps=>g=>{
    if(g.stage==='shopLine'||g.stage==='headingShop')
     return maps.shops.get(g.shopId)?.def?.seekingThought||(g.indoorTrip?'browsing':'shopping');
    return g.shopCooldown>8?g.shopThought:null;
   },
   route(g,{append},maps,items){
    const shop=maps.shops?.get(g.shopId),name=nameOf(shop,items,'Shop');
    switch(g.stage){
    case 'shopInside':return {label:(g.shopSeat!=null?'Dining at ':'Inside ')+name,complete:true,hidden:true};
    case 'shopEntry':append(shop?.door);return {label:'Entering '+name,complete:true};
    case 'shopLine':return {label:(shop?.def.indoor?'Waiting at ':'At ')+name,complete:true};
    case 'shopExit':
     for(let i=g.shopStep||0;i<(g.shopWalk?.length??0);i++)append(g.shopWalk[i]);
     return {label:'Leaving '+name,complete:true};
    default:return {label:name,next:shop?.route};
    }
   }
  },
  rides:{
   headingStage:'headingRide',managedStages:['queue','queueExit','riding'],
   profiles:{headingRide:'walking',queue:'waiting',riding:'riding'},
   thoughtPriority:4,thought:()=>g=>{
    if(g.stage==='riding'||g.stage==='queue')return g.stage;
    if(g.queueAbandoned&&g.cooldown>1&&g.stage==='wandering')return 'unhappy';
    if(!g.queueAbandoned&&g.fullRideCooldown>FULL_RIDE_COOLDOWN-4)return 'queueFull';
    if(g.stage==='headingRide')return 'destination';
    return g.cooldown>2&&g.ridesTaken>0?'enjoyed':null;
   },
   route(g,{append,valid,center},maps,items){
    const ride=maps.rides?.get(g.rideId),name=nameOf(ride,items,'Attraction');
    if(g.stage==='riding')return {label:'On '+name,complete:true};
    if(g.stage==='queue'||g.stage==='queueExit'){
     const lane=ride?.lane?.pts||[];
     if(g.stage==='queueExit'){
      for(let i=lane.length-1;i>=0;i--)if(lane[i].s<g.queueS)append(lane[i]);
      if(valid(ride?.entryKey))append(center(ride.entryKey));
      return {label:'Leaving queue · '+name,complete:true};
     }
     for(const point of lane)if(point.s>g.queueS)append(point);
     return {label:'Queue · '+name,complete:true};
    }
    return {label:name,next:ride?.route};
   }
  }
 };
 const byStage=new Map();
 for(const view of Object.values(views)){
  for(const stage of [view.headingStage,...view.managedStages])byStage.set(stage,view);
 }
 function profileFor(guest){
  const profile=byStage.get(guest.stage)?.profiles[guest.stage];
  return typeof profile==='function'?profile(guest):profile;
 }
 function legacyRoute(guest,context,maps,items){return byStage.get(guest.stage)?.route(guest,context,maps,items);}
 function install({activities,rides,shops,carnival,rest,guests,chooseNext,onPayment,random,Needs,Model,getDecisions=()=>Balance.decisions,getUrgency=()=>Balance.urgency}){
  // The engines replace their maps on network sync. Read their latest maps on demand.
  const facilities={get rides(){return rides.rides;},get shops(){return shops.shops;},
   get carnivals(){return carnival.games;},get amenities(){return rest.sites;}};
  function setRideOpen(ride,value){
   if(!ride)return;
   rides.setOpen(ride,value);
   if(value)return;
   // Finish the current path segment, then choose a new destination.
   for(const g of guests())if(g.stage==='headingRide'&&g.rideId===ride.id){
    rides.cancelApproach(g,ride);g.turnWait=0;g.thought='rideClosed';
   }
  }
  function headToShop(g,shop){
   if(!shops.hasBrowse(g,shop))g.browseTrip=false;
   if(g.shopId!==shop.id)g.serviceTripStart=g.visitTime;
   g.stage='headingShop';g.shopId=shop.id;g.indoorTrip=!!shop.def.indoor;
   if(g.node===shop.access.entry)return shops.join(g,shop);
   g.target=shop.route[g.node];
   return true;
  }
  function seekShop(g) {
   const shop=shops.destination(g,random);
   const previousMemory=g.experiences;
   shops.audit(g,shop);
   if(shop)return headToShop(g,shop);
   delete g.earlyService;g.stage='wandering';g.shopId=null;g.shopCooldown=12;g.shopThought='shopBusy';
   Needs.applyEvent(g,Needs.events.shopUnavailable,g.experiences===previousMemory?{kind:'serviceUnavailable'}:null);g.thought='shopBusy';
   return false;
  }
  function advanceShop(g){
   const shop=shops.shops.get(g.shopId);
   const browsing=!!g.browseTrip;
   if(shop?.access&&(!browsing||shops.hasBrowse(g,shop))&&(!g.indoorTrip||shops.canEnter(g,shop))){
    if(shops.join(g,shop))return true;
    const next=shop.route[g.node];
    if(g.node!==shop.access.entry&&next>=0){g.target=next;return true}
   }
   if(!g.indoorTrip||g.earlyService)return seekShop(g);
   shops.releaseBrowse(g);g.browseTrip=false;shops.audit(g);
   g.stage='wandering';g.shopId=null;g.indoorTrip=false;g.shopCooldown=6;g.thought='curious';
   return false;
  }
  function advanceRide(g){
   const r=rides.rides.get(g.rideId);
   if(rides.canApproach(g,r)){
    if(g.node===r.entryKey){
     if(rides.join(g,r,onPayment))return true;
     if(!r.def.walkUp&&g.queueWait<=FULL_QUEUE_WAIT*(g.personality?.patience??1)){
      g.queueWait+=QUEUE_RETRY;
      g.turnWait=QUEUE_RETRY;
      return true;
     }
     g.queueAbandoned=false;
     g.fullRide=r.id;
     g.fullRideCooldown=FULL_RIDE_COOLDOWN;
     Needs.applyEvent(g,Needs.events.rideQueueFull,{kind:'queueFull',subject:Model.items[r.build.id]?.name});
     g.thought='queueFull';
     g.stage='wandering';g.rideId=null;
    }else if(r.route[g.node]>=0){
     g.target=r.route[g.node];
     return true;
    }
   }
   if(g.stage==='headingRide'){
    g.stage='wandering';g.rideId=null;g.cooldown=3;
   }
   return false;
  }
  function recreationOffers(g,shopBlocked=false){
   return {
    ride:g.cooldown<=0&&!(g.rideDecisionCooldown>0)?rides.recreationOffer(g):null,
    shopping:!shopBlocked&&g.shopCooldown<=0?shops.browseOffer(g):null,
    carnival:g.cooldown<=0?carnival.recreationOffer(g):null
   };
  }
  // The same plan is sampled live and read by the Visitor Lab.
  function decisionPlan(g,settings,curves){
   const services=g.shopCooldown<=0?shops.serviceChoices(g,false,true):[];
   const missing=g.shopCooldown<=0&&!services.length&&shops.wantsService(g);
   const seat=rest.restOffer(g,true)?.best;
   const offers=recreationOffers(g,missing),odds=Policy.distribution(g,offers,settings);
   return {...Urgency.distribution(g,services,seat,odds,curves),offers,seat,missing};
  }
  function previewDecision(g,settings=getDecisions(),curves=getUrgency()){
   const plan=decisionPlan(g,settings,curves),details=[],destinations=new Map();
   const label=record=>Model.items[record.build.id]?.name??record.build.id;
   for(const option of plan.options){const target=option.shop??option.seat;if(target)destinations.set(target,(destinations.get(target)??0)+option.probability)}
   for(const [target,probability] of destinations)details.push({label:label(target),probability});
   const ride=plan.offers.ride;
   if(ride){const total=ride.pool.reduce((sum,r)=>sum+rides.recreationWeight(g,r,settings),0);for(const r of ride.pool)if(total>0)details.push({label:label(r),probability:plan.probabilities.ride*rides.recreationWeight(g,r,settings)/total})}
   return {probabilities:plan.probabilities,details,reason:plan.missing?'Essential service unavailable; other available activities remain possible.':'Need urgency and recreation share the next activity decision.'};
  }
  function startRecreation(g){
   if(g.recreationCooldown>0)return false;
   delete g.earlyService;
   const settings=getDecisions(),plan=decisionPlan(g,settings,getUrgency()),offers=plan.offers;
   if(plan.missing){if(seekShop(g))return true}
   const chosen=Urgency.choose(plan,random);
   shops.audit(g,chosen?.shop);
   if(!plan.seat&&g.stamina<=58)rest.seek(g);
   if(!offers.ride&&g.cooldown<=0&&!(g.rideDecisionCooldown>0))g.rideDecisionCooldown=RIDE_DECISION_RETRY;
   g.recreationCooldown=settings.recreationRetry;
   if(!chosen)return false;
   if(chosen.shop){
    g.earlyService=true;
    if(headToShop(g,chosen.shop))return true;
    delete g.earlyService;g.stage='wandering';g.shopId=null;g.indoorTrip=false;
    return false;
   }
   if(chosen.seat)return rest.reserve(g,chosen.seat,true);
   const channel=chosen.channel;
   if(channel==='ride'){
    const ride=rides.chooseRecreation(g,offers.ride,random,settings);
    if(!ride)return false;
    g.stage='headingRide';g.rideId=ride.id;g.queueWait=0;chooseNext(g);return true;
   }
   if(channel==='carnival')return carnival.chooseRecreation(g,offers.carnival,guests());
   if(channel==='shopping'){
    const pool=offers.shopping.pool,shop=pool[Math.min(pool.length-1,Math.floor(random()*pool.length))];
    if(!shops.reserveBrowse(g,shop))return false;
    g.browseTrip=true;
    if(headToShop(g,shop))return true;
    shops.releaseBrowse(g);g.browseTrip=false;g.stage='wandering';g.shopId=null;g.indoorTrip=false;
   }
   return false;
  }

  const priority={services:10,rest:20,recreation:30,carnival:40,rides:50};
  activities.register({id:'recreation',priority:priority.recreation,tryStart:startRecreation});
  for(const provider of [
   {id:'shops',priority:priority.services,retryAtNode:true,leavesWhileHeading:true,
    tryStart:()=>false,advance:advanceShop,
    departureService:g=>{
     if(g.stage==='shopExit')return null;
     const shop=shops.shops.get(g.shopId);
     return shop?.access&&!Model.isDown(shop.build)?shop.def:null;
    },
    onDeparture:g=>{
     if(g.stage!=='headingShop')return;
     const shop=shops.shops.get(g.shopId);
     shops.releaseBrowse(g);g.browseTrip=false;delete g.earlyService;
     if(shop)shops.cancel(g,shop,6);
    },tickPriority:10,tick:dt=>shops.tick(dt,onPayment)},
   {id:'rest',priority:priority.rest,
    tryStart:()=>false,advance:rest.advance,onDeparture:rest.release,tickPriority:40,tick:rest.tick},
   {id:'carnival',priority:priority.carnival,leavesWhileHeading:true,
    tryStart:()=>false,advance:carnival.advance,
    tickPriority:30,tick:dt=>carnival.tick(dt,onPayment)},
   {id:'rides',priority:priority.rides,retryAtNode:true,leavesWhileHeading:true,
    // An abandoned ride previously resumed at the rest/carnival tier.
    skipPrioritiesThrough:priority.services,
    tryStart:()=>false,advance:advanceRide,
    tickPriority:20,tick:dt=>rides.tick(dt,onPayment)}
  ]){
   const view=views[provider.id];
   activities.register({...provider,spreadPublicPath:true,headingStage:view.headingStage,managedStages:view.managedStages,needsProfile:profileFor,
    thoughtPriority:view.thoughtPriority,thought:view.thought(facilities),
    route:(g,context)=>view.route(g,context,facilities,Model.items),
    publicRoute:g=>view.route(g,{},facilities,Model.items).next});
  }
  return {setRideOpen,previewDecision};
 }
 return {install,legacyRoute,profileFor};
})();
if(typeof module!=='undefined')module.exports=ParkVisitorActivities;
