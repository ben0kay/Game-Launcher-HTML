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
 function install({activities,rides,shops,carnival,rest,guests,chooseNext,onPayment,random,Needs,Model,getDecisions=()=>Balance.decisions,getUrgency=()=>Balance.urgency,recreationChannels}){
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
  function headToShop(g,shop){
   if(!shops.hasBrowse(g,shop))g.browseTrip=false;
   if(g.shopId!==shop.id)g.serviceTripStart=g.visitTime;
   g.stage='headingShop';g.shopId=shop.id;g.indoorTrip=!!shop.def.indoor;
   if(g.node===shop.access.entry)return shops.join(g,shop);
   g.target=shop.route[g.node];
   return true;
  }
  function seekShop(g) {
   const preferred=shops.destination(g,random);
   const shop=preferred&&shops.priceDestination?shops.priceDestination(g,preferred):preferred;
   const previousMemory=g.experiences;
   shops.audit(g,shop);
   if(shop)return headToShop(g,shop);
   if(preferred){delete g.earlyService;g.stage='wandering';g.shopId=null;g.indoorTrip=false;g.shopCooldown=6;return false;}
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
     if(headToShop(g,toilet))return true;
     delete g.earlyService;g.stage='wandering';g.shopId=null;g.indoorTrip=false;
    }
   }
   if(g.rainwearTrip||!g.rainwearPending)return false;
   g.rainwearPending=false;
   const preferred=shops.weatherDestination(g);
   const shop=preferred&&shops.priceDestination?shops.priceDestination(g,preferred,null,false,'weather'):preferred;
   if(!shop){Merchandise.finishWeatherTrip(g);return false;}
   if(g.stage==='headingRide'){
    const ride=rides.rides.get(g.rideId);if(ride)rides.cancelApproach(g,ride);
    g.rideId=null;g.stage='wandering';g.queueWait=0;g.turnWait=0;
   }
   g.rainwearTrip=true;
   if(headToShop(g,shop))return true;
   abandonWeatherTrip(g);return false;
  }
  function advanceShop(g){
   const shop=shops.shops.get(g.shopId);
   if(g.rainwearTrip){
    if(shops.weatherTripAvailable(g,shop)){
     if(g.node===shop.access.entry){if(shops.join(g,shop))return true;}
     else if(shop.route?.[g.node]>=0){g.target=shop.route[g.node];return true;}
    }
    abandonWeatherTrip(g);return false;
   }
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
     if(rides.join(g,r,ridePayment))return true;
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
  function decisionPlan(g,settings,curves){
   const services=g.shopCooldown<=0?shops.serviceChoices(g,false,true):[];
   const missing=g.shopCooldown<=0&&!services.length&&shops.wantsService(g);
   const seat=rest.restOffer(g,true)?.best;
   const offers=recreationPolicy.offersFor(g,missing),odds=recreationPolicy.distribution(g,offers,settings);
   return {...Urgency.distribution(g,services,seat,odds,curves),offers,seat,missing};
  }
  function previewDecision(g,settings=getDecisions(),curves=getUrgency()){
   const plan=decisionPlan(g,settings,curves),details=[],destinations=new Map();
   const label=record=>Model.items[record.build.id]?.name??record.build.id;
   for(const option of plan.options){const target=option.shop??option.seat;if(target)destinations.set(target,(destinations.get(target)??0)+option.probability)}
   for(const [target,probability] of destinations)details.push({label:label(target),probability});
   recreationPolicy.preview(g,plan.offers,plan.probabilities,settings,details,label);
   return {probabilities:plan.probabilities,details,reason:plan.missing?'Essential service unavailable; other available activities remain possible. Probabilities describe initial intent, before the price-acceptance check.':'Need urgency and recreation share the next activity decision. Probabilities describe initial intent, before the price-acceptance check.'};
  }
  function startRecreation(g){
   if(g.recreationCooldown>0)return false;
   delete g.earlyService;
   const settings=getDecisions(),plan=decisionPlan(g,settings,getUrgency()),offers=plan.offers;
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
    const target=shops.priceDestination?shops.priceDestination(g,chosen.shop,need,true):chosen.shop;
    if(target&&headToShop(g,target))return true;
    if(!target)g.shopCooldown=6;
    delete g.earlyService;g.stage='wandering';g.shopId=null;g.indoorTrip=false;
    return false;
   }
   if(chosen.seat)return rest.reserve(g,chosen.seat,true);
   return recreationPolicy.start(chosen.channel,g,offers,settings);
  }

  function tryUrgent(g){
   if(g.departureReason)return null;
   const need=g.toilet>=85?'toilet':g.thirst>=85?'thirst':g.hunger>=85?'hunger':null;
   if(need){
    const preferred=shops.serviceChoices(g,false,true,need)[0]?.shop;
    const target=preferred&&shops.priceDestination?shops.priceDestination(g,preferred,need,true):preferred;
    if(target){
     g.earlyService=true;
     if(headToShop(g,target))return true;
     delete g.earlyService;g.stage='wandering';g.shopId=null;g.indoorTrip=false;
    }
   }
   if(g.stamina<=15){
    const seat=rest.restOffer(g,true)?.best;
    return !!seat&&rest.reserve(g,seat,true);
   }
   return need?false:null;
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
     if(g.rainwearTrip)Merchandise.finishWeatherTrip(g);
     if(shop)shops.cancel(g,shop,6);
    },tickPriority:10,tick:(dt,open)=>shops.tick(dt,onPayment,open)},
   {id:'rest',priority:priority.rest,
    tryStart:()=>false,advance:rest.advance,onDeparture:rest.release,tickPriority:40,tick:rest.tick},
   {id:'carnival',priority:priority.carnival,leavesWhileHeading:true,
    tryStart:()=>false,advance:carnival.advance,
    tickPriority:30,tick:(dt,open)=>carnival.tick(dt,carnivalPayment,open)},
   {id:'rides',priority:priority.rides,retryAtNode:true,leavesWhileHeading:true,
    // An abandoned ride previously resumed at the rest/carnival tier.
    skipPrioritiesThrough:priority.services,
    tryStart:()=>false,advance:advanceRide,
    tickPriority:20,tick:(dt,open)=>rides.tick(dt,ridePayment,open)}
  ]){
   const view=views[provider.id];
   activities.register({...provider,spreadPublicPath:true,headingStage:view.headingStage,managedStages:view.managedStages,needsProfile:profileFor,
    thoughtPriority:view.thoughtPriority,thought:view.thought(facilities),
    route:(g,context)=>view.route(g,context,facilities,Model.items),
    publicRoute:g=>view.route(g,{},facilities,Model.items).next});
  }
  return {setRideOpen,previewDecision,recreationPolicy,tryUrgent,tryWeatherPurchase};
 }
 return {install,legacyRoute,profileFor};
})();
if(typeof module!=='undefined')module.exports=ParkVisitorActivities;
