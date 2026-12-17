'use strict';

const ParkVisitorActivities=(()=>{
 const Balance=typeof ParkVisitorBalance!=='undefined'?ParkVisitorBalance:require('./behaviour-settings.js');
 const Urgency=typeof ParkVisitorUrgency!=='undefined'?ParkVisitorUrgency:require('./urgency.js');
 const Merchandise=typeof ParkVisitorItems!=='undefined'?ParkVisitorItems:require('../../assets/visitor-items.js');
 const Recreation=typeof ParkRecreationChannels!=='undefined'?ParkRecreationChannels:require('./recreation-channels.js');
 const {fullQueueWait:FULL_QUEUE_WAIT,queueRetry:QUEUE_RETRY,fullRideCooldown:FULL_RIDE_COOLDOWN}=Balance.decisions;
 const nameOf=(record,items,fallback)=>record?items[record.build.id].name:fallback;
 const views={
  rest:{
   publicRoute:(g,maps)=>maps.amenities?.get(g.restId)?.route,
   headingStage:'headingRest',managedStages:['resting','restApproach'],
   profiles:{headingRest:'walking',restApproach:'walking',resting:g=>g.diningMeal?'dining':'resting'},
   thoughtPriority:1,thought:()=>g=>g.stage==='headingRest'?'resting':null,
   route(g,_context,maps,items){
    const rest=maps.amenities?.get(g.restId),name=nameOf(rest,items,'Seat');
    if(g.stage==='resting')return {label:(g.diningMeal?'Dining · ':'Resting · ')+name,complete:true};
    if(g.diningMeal)return {label:'Dining seat · '+name,next:g.stage==='headingRest'?rest?.route:null};
    return {label:name,next:g.stage==='headingRest'?rest?.route:null};
   }
  },
  carnival:{
   publicRoute:(g,maps)=>maps.carnivals?.get(g.carnivalId)?.route,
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
   publicRoute:(g,maps)=>maps.shops?.get(g.shopId)?.route,
   headingStage:'headingShop',managedStages:['shopLine','shopEntry','shopInside','shopExit'],
   profiles:{headingShop:'walking',shopLine:'waiting',shopExit:'shopExit',
    shopInside:g=>g.shopActivity==='dining'?'dining':g.shopActivity==='indoorAttraction'?'indoorAttraction':null},
   thoughtPriority:3,thought:maps=>g=>{
    if(g.stage==='shopLine'||g.stage==='headingShop')
     return maps.shops.get(g.shopId)?.def?.seekingThought||(g.indoorTrip?'browsing':'shopping');
    return g.shopCooldown>8?g.shopThought:null;
   },
   route(g,{append},maps,items){
    const shop=maps.shops?.get(g.shopId),name=nameOf(shop,items,'Shop');
    switch(g.stage){
    case 'shopInside':
     if(g.shopPair)return {label:(shop?.pair?.phase==='playing'?'Playing · ':shop?.pair?.phase==='draining'?'Leaving · ':'Waiting for opponent · ')+name,complete:true};
     if(g.shopWalkthrough){const s=g.shopWalkthrough;append(shop?.walkthrough?.points[s.next]);return {label:(s.leaving?'Finding the exit · ':'Exploring · ')+name,complete:true};}
     return {label:(g.shopSeat!=null?'Dining at ':'Inside ')+name,complete:true,hidden:true};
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
   publicRoute:(g,maps)=>maps.rides?.get(g.rideId)?.route,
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
    if(g.stage==='riding')return {label:(g.rideUnloading?'Unloading · ':'On ')+name,complete:true};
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
  const stage=guest.stage,profile=byStage.get(stage)?.profiles[stage];
  return typeof profile==='function'?profile(guest):profile;
 }
 function legacyRoute(guest,context,maps,items){return byStage.get(guest.stage)?.route(guest,context,maps,items);}
 function install({activities,rides,shops,carnival,rest,guests,chooseNext,onPayment,random,Needs,Model,getDecisions=()=>Balance.decisions,getUrgency=()=>Balance.urgency,recreationChannels,getMechanics=()=>null}){
  const ridePayment=fee=>onPayment(fee,'ride'),carnivalPayment=fee=>onPayment(fee,'attraction');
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
  function clearRejectedShop(g){
   if(g.rainwearTrip)Merchandise.finishWeatherTrip(g);
   delete g.earlyService;delete g.serviceNeed;
   g.stage='wandering';g.shopId=null;g.indoorTrip=false;g.browseTrip=false;g.target=null;g.turnWait=0;
  }
  function headToShop(g,shop,need=null){
   g.serviceNeed=need;
   if(!shops.hasBrowse(g,shop))g.browseTrip=false;
   if(g.shopId!==shop.id)g.serviceTripStart=g.visitTime;
   g.stage='headingShop';g.shopId=shop.id;g.indoorTrip=!!shop.def.indoor;
   if(g.node===shop.access.entry){const result=shops.join(g,shop,getMechanics());if(result===null)clearRejectedShop(g);return result===true;}
   g.target=shop.route[g.node];
   return true;
  }
  function seekShop(g) {
   const shop=shops.destination(g,random);
   const previousMemory=g.experiences;
   shops.audit(g,shop);
   if(shop)return headToShop(g,shop);
   if(Model.priceServiceRetryPending?.(g)){
    clearRejectedShop(g);g.shopCooldown=getDecisions().recreationRetry;return false;
   }
   delete g.earlyService;g.stage='wandering';g.shopId=null;g.shopCooldown=12;g.shopThought='shopBusy';
   Needs.applyEvent(g,Needs.events.shopUnavailable,g.experiences===previousMemory?{kind:'serviceUnavailable'}:null);g.thought='shopBusy';
   return false;
  }
  function abandonWeatherTrip(g){
   Merchandise.finishWeatherTrip(g);g.stage='wandering';g.shopId=null;g.indoorTrip=false;g.browseTrip=false;g.turnWait=0;
  }
  function tryWeatherPurchase(g){
   if(g.departureReason||(!g.rainwearPending&&!g.rainwearTrip)||(g.stage!=='wandering'&&g.stage!=='headingRide'&&g.stage!=='headingShop'))return false;
   if(g.stage==='headingShop'&&!g.rainwearTrip)return false;
   if(g.rainwearTrip&&g.rainwearTripCancelled){abandonWeatherTrip(g);return false;}
   if(g.toilet>=85){
    const toilet=shops.serviceChoices(g,false,true,'toilet')[0]?.shop;
    if(toilet){
     if(g.rainwearTrip)abandonWeatherTrip(g);
     else if(g.stage==='headingRide'){g.rideId=null;g.stage='wandering';}
     g.earlyService=true;
     if(headToShop(g,toilet,'toilet'))return true;
     delete g.earlyService;g.stage='wandering';g.shopId=null;g.indoorTrip=false;
    }
   }
   if(g.rainwearTrip||!g.rainwearPending)return false;
   g.rainwearPending=false;
   const shop=shops.weatherDestination(g);
   if(!shop){Merchandise.finishWeatherTrip(g);return false;}
   if(g.stage==='headingRide'){
    const ride=rides.rides.get(g.rideId);if(ride)rides.cancelApproach(g,ride);
    g.rideId=null;g.stage='wandering';g.queueWait=0;g.turnWait=0;
   }
   g.rainwearTrip=true;
   if(headToShop(g,shop))return true;
   abandonWeatherTrip(g);return false;
  }
  function canContinueShop(g,shop=shops.shops.get(g.shopId)){
   if(g.rainwearTrip)return shops.weatherTripAvailable(g,shop);
   return !!shop?.access&&(!g.brain?.simple||shops.available(shop))&&(!g.browseTrip||shops.hasBrowse(g,shop))&&
    (!g.indoorTrip||(shops.canApproach??shops.canEnter)(g,shop));
  }
  function advanceShop(g){
   const shop=shops.shops.get(g.shopId);
   if(g.rainwearTrip){
    if(shops.weatherTripAvailable(g,shop)){
     if(g.node===shop.access.entry){const result=shops.join(g,shop,getMechanics());if(result===true)return true;if(result===null){clearRejectedShop(g);return false;}}
     else if(shop.route?.[g.node]>=0){g.target=shop.route[g.node];return true;}
    }
    abandonWeatherTrip(g);return false;
   }
   if(canContinueShop(g,shop)){
    if(g.node===shop.access.entry){const result=shops.join(g,shop,getMechanics());if(result===true)return true;if(result===null){clearRejectedShop(g);return false;}}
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
     const result=rides.join(g,r,ridePayment,getMechanics());if(result===true)return true;
     if(result===null){g.stage='wandering';g.rideId=null;g.target=null;g.cooldown=3;return false;}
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
  const recreationPolicy=Recreation.create({rides,shops,carnival,guests,chooseNext,headToShop,random,recreationChannels,Model,Needs});
  // The same plan is sampled live and read by the Visitor Lab.
  function decisionPlan(g,settings,curves,mechanics){
   const services=g.shopCooldown<=0?shops.serviceChoices(g,false,true):[];
   const missing=g.shopCooldown<=0&&!services.length&&shops.wantsService(g)&&!Model.priceServiceRetryPending?.(g);
   const seat=rest.restOffer(g,true)?.best;
   const offers=recreationPolicy.offersFor(g,missing,mechanics),odds=recreationPolicy.distribution(g,offers,settings);
   return {...Urgency.distribution(g,services,seat,odds,curves),offers,seat,missing};
  }
  function previewDecision(g,settings=getDecisions(),curves=getUrgency()){
   const plan=decisionPlan(g,settings,curves),details=[],destinations=new Map();
   const label=record=>Model.items[record.build.id]?.name??record.build.id;
   for(const option of plan.options){
    const target=option.shop??option.seat;if(!target)continue;
    const row=destinations.get(target)??{label:label(target),probability:0};
    row.probability+=option.probability;
    if(option.shop&&Model.priceAcceptance){
     const fee=Model.guestPrice(target.build),need=option.channel==='food'?'hunger':option.channel==='drink'?'thirst':option.channel==='toilet'?'toilet':null;
     row.purchaseProbability=(row.purchaseProbability??0)+option.probability*(g.money>=fee?Model.priceAcceptance(g,target.build,need,fee):0);
    }
    destinations.set(target,row);
   }
   for(const row of destinations.values())details.push(row);
   recreationPolicy.preview(g,plan.offers,plan.probabilities,settings,details,label);
   return {probabilities:plan.probabilities,details,reason:plan.missing?'Essential service unavailable; other available activities remain possible. Destination shares describe intent; purchase estimates use current prices and needs as if the guest were at the entrance.':'Need urgency and recreation share the next activity decision. Destination shares describe intent; purchase estimates use current prices and needs as if the guest were at the entrance.'};
  }
  function startRecreation(g){
   if(g.recreationCooldown>0)return false;
   delete g.earlyService;
   const settings=getDecisions(),plan=decisionPlan(g,settings,getUrgency(),getMechanics()),offers=plan.offers;
   if(plan.missing){if(seekShop(g))return true}
   const chosen=Urgency.choose(plan,random);
   shops.audit(g,chosen?.shop);
   if(!plan.seat&&g.stamina<=58)rest.seek(g);
   recreationPolicy.afterDecision(g,offers);
   g.recreationCooldown=settings.recreationRetry;
   if(!chosen)return false;
   if(chosen.shop){
    g.earlyService=true;
    const need=chosen.channel==='food'?'hunger':chosen.channel==='drink'?'thirst':chosen.channel==='toilet'?'toilet':null;
    if(headToShop(g,chosen.shop,need))return true;
    delete g.earlyService;g.stage='wandering';g.shopId=null;g.indoorTrip=false;
    return false;
   }
   if(chosen.seat)return rest.reserve(g,chosen.seat,true);
   return recreationPolicy.start(chosen.channel,g,offers,settings);
  }

  // Reuse access, availability, price and reservation gates at a public node.
  function tryRecovery(g,need){
   if(g.departureReason||g.stage!=='wandering')return null;
   if(need==='stamina'){
    const seat=rest.restOffer(g,true)?.best;
    return seat?rest.reserve(g,seat,true):null;
   }
   const shop=shops.serviceChoices(g,false,true,need)[0]?.shop;
   if(!shop){shops.audit(g);return null}
   g.earlyService=true;
   if(headToShop(g,shop,need))return true;
   clearRejectedShop(g);
   g.shopCooldown=Math.max(g.shopCooldown??0,getDecisions().recreationRetry);
   return false;
  }
  function tryUrgent(g){
   if(g.departureReason)return null;
   const need=g.toilet>=85?'toilet':g.thirst>=85?'thirst':g.hunger>=85?'hunger':null;
   if(need){
    const target=shops.serviceChoices(g,false,true,need)[0]?.shop;
    if(target){
     g.earlyService=true;
     if(headToShop(g,target,need))return true;
     delete g.earlyService;g.stage='wandering';g.shopId=null;g.indoorTrip=false;
    }
   }
   if(g.stamina<=15){
    const seat=rest.restOffer(g,true)?.best;
    return !!seat&&rest.reserve(g,seat,true);
   }
   return need?false:null;
  }
  const restRecoveryService=Object.freeze({effects:Object.freeze({stamina:1})});
  const priority={services:10,rest:20,recreation:30,carnival:40,rides:50};
  activities.register({id:'recreation',priority:priority.recreation,tryStart:startRecreation});
  for(const provider of [
   {id:'shops',priority:priority.services,retryAtNode:true,leavesWhileHeading:true,
    tryStart:()=>false,advance:advanceShop,canContinue:canContinueShop,
    departureService:g=>{
     if(g.stage==='shopExit')return null;
     const shop=shops.shops.get(g.shopId);
     return shop?.access&&!Model.isDown(shop.build)&&
      (g.stage!=='headingShop'||(shops.canApproach??shops.canEnter)(g,shop)&&(g.node===shop.access.entry||shop.route?.[g.node]>=0))?shop.def:null;
    },
    onDeparture:g=>{
     if(g.stage!=='headingShop')return;
     const shop=shops.shops.get(g.shopId);
     shops.releaseBrowse(g);g.browseTrip=false;delete g.earlyService;
     if(g.rainwearTrip)Merchandise.finishWeatherTrip(g);
     if(shop)shops.cancel(g,shop,6);
    },tickPriority:10,tick:(dt,open)=>shops.tick(dt,onPayment,open)},
   {id:'rest',priority:priority.rest,
    tryStart:()=>false,advance:rest.advance,canContinue:rest.canContinue,onDeparture:rest.release,tickPriority:40,tick:rest.tick,
    departureService:g=>{const site=rest.sites.get(g.restId);return site&&rest.open(site)?restRecoveryService:null}},
   {id:'carnival',priority:priority.carnival,leavesWhileHeading:true,
    tryStart:()=>false,canContinue:carnival.canContinue,advance:g=>carnival.advance(g,getMechanics()),
    tickPriority:30,tick:(dt,open)=>carnival.tick(dt,carnivalPayment,open)},
   {id:'rides',priority:priority.rides,retryAtNode:true,leavesWhileHeading:true,
    // An abandoned ride previously resumed at the rest/carnival tier.
    skipPrioritiesThrough:priority.services,
    tryStart:()=>false,advance:advanceRide,canContinue:g=>rides.canApproach(g,rides.rides.get(g.rideId)),
    tickPriority:20,tick:(dt,open)=>rides.tick(dt,ridePayment,open)}
  ]){
   const view=views[provider.id];
   activities.register({...provider,spreadPublicPath:true,headingStage:view.headingStage,managedStages:view.managedStages,
    needsProfile:g=>{const profile=view.profiles[g.stage];return typeof profile==='function'?profile(g):profile;},
    thoughtPriority:view.thoughtPriority,thought:view.thought(facilities),
    route:(g,context)=>view.route(g,context,facilities,Model.items),
    publicRoute:(g,fast=false)=>fast?view.publicRoute(g,facilities):view.route(g,{},facilities,Model.items).next});
  }
  return {setRideOpen,previewDecision,recreationPolicy,tryUrgent,tryRecovery,tryWeatherPurchase};
 }
 return {install,legacyRoute,profileFor};
})();
if(typeof module!=='undefined')module.exports=ParkVisitorActivities;
