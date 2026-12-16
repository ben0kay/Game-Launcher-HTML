'use strict';
// Shared shops use public paving for access, with counter service or indoor visits.
const ParkShops=(()=>{
 const Finance=typeof ParkFinance!=='undefined'?ParkFinance:require('../finance/ledger.js');
 const Merchandise=typeof ParkVisitorItems!=='undefined'?ParkVisitorItems:require('../../assets/visitor-items.js');
 const Balance=typeof ParkVisitorBalance!=='undefined'?ParkVisitorBalance:require('../visitors/behaviour-settings.js');
 const Urgency=typeof ParkVisitorUrgency!=='undefined'?ParkVisitorUrgency:require('../visitors/urgency.js');
 const Needs=typeof ParkNeeds!=='undefined'?ParkNeeds:require('../visitors/needs.js');
 const M=typeof ParkModel!=='undefined'?ParkModel:require('../../model.js');
 const RouteChoice=typeof ParkRouteChoice!=='undefined'?ParkRouteChoice:require('../visitors/route-choice.js');
 const Movement=typeof ParkMovement!=='undefined'?ParkMovement:require('../movement.js');
 const Pair=typeof ParkPairedActivity!=='undefined'?ParkPairedActivity:require('./paired-activity.js');
 const defaultServices=Object.values(M.items).flatMap(item=>item.service?.seekWithoutShop?[item.service]:[]);
 const needThresholds=new Map();
 for(const item of Object.values(M.items)){
  for(const [need,effect] of Object.entries(item.service?.effects??{})){
   needThresholds.set(need,Math.min(needThresholds.get(need)??Infinity,effect.threshold));
  }
 }
 function wantsEffect(guest,service,early=false){
  for(const need in service.effects){
   if(early?Urgency.earlyEligible(guest,need,service.effects[need].threshold):guest[need]>=service.effects[need].threshold)return true;
  }
  return false;
 }
 const {center}=Movement;
 // Compare squared world-space distance to the public entrance. No extra route field.
 function proximity(g,shop){
  const p=shop.entryPoint;if(!p)return Infinity;
  const from=Number.isFinite(g.x)&&Number.isFinite(g.z)?g:Number.isInteger(g.node)&&g.node>=0?center(g.node):null;
  if(!from)return Infinity;
  const dx=from.x-p.x,dz=from.z-p.z;return dx*dx+dz*dz;
 }
 function nearest(g,records,allowed=()=>true){
  let best=null,distance=Infinity;
  for(const shop of records){if(!allowed(shop))continue;const d=proximity(g,shop);if(!best||d<distance){best=shop;distance=d;}}
  return best;
 }
 function access(build,net) {
  const f=M.shopFront(build);
  const key=p=>M.inside(p.x,p.z)&&net.distance[M.tileKey(p)]>=0?M.tileKey(p):-1;
  if(M.items[build.id].service.centerAccess&&f.middle){const middle=key(f.middle);if(middle>=0)return {entry:middle,exit:middle}}
  if(M.items[build.id].service.walkthrough||M.items[build.id].service.pairedPlay)return null; // Only the authored doorway is passable.
  const left=key(f.left),right=key(f.right);
  if(left<0&&right<0)return null;
  return {entry:left>=0?left:right,exit:right>=0?right:left};
 }
 function position(shop,side) {
  const {x,z,dx,dz,edge}=shop.front;
  return {x:x+dx*(edge-.33)+dz*side,z:z+dz*(edge-.33)-dx*side};
 }
 const walk=(guest,point,dt)=>Movement.walk(guest,point,dt,1e-5);
 const needDriven=def=>Object.keys(def.effects||{}).length>0;
 const attractionWeight=(_g,shop)=>shop.def.attractiveness*(M.assetTier(shop.build.id).attractionMultiplier??1);
 const queueCapacity=shop=>shop.def.indoor?Math.max(0,shop.def.queueCapacity||0):0;
 const eligible=(g,def)=>!def.gender||g.gender===def.gender;
 const price=shop=>M.guestPrice(shop.build)??shop.def.price;
 const capacity=shop=>shop.def.pairedPlay?shop.def.capacity:shop.build.visitCapacity??shop.def.capacity;
 const serviceSpeed=shop=>M.upgradeEffects.factor(shop.build,'serviceSpeedMultiplier');
 const duration=shop=>(shop.build.visitSeconds??shop.def.seconds)/serviceSpeed(shop);
 const Sanitation=typeof ParkWasteFacilityState!=='undefined'?ParkWasteFacilityState:require('../waste/facility-state.js');
 const available=shop=>!!shop&&M.operationalAvailable(shop.build,!!shop.access);
 function canEnter(g,shop,early=g.earlyService===true,weather=null,checkPrice=true){
  if(!available(shop)||!eligible(g,shop.def)||checkPrice&&g.money<price(shop))return false;
  if(shop.def.pairedPlay&&Pair.busy(shop))return false;
  if(shop.def.merchandise&&(!Number.isFinite(g.money)||!Merchandise.wantsPurchase(g,shop.def.merchandise,weather)))return false;
  if(shop.def.indoor){
   if(needDriven(shop.def)?!wantsEffect(g,shop.def,early):g.lastIndoorShop===shop.id)return false;
   return (!shop.line.length&&shop.indoorGuests.length<capacity(shop))||shop.line.length<queueCapacity(shop);
  }
  return shop.line.length<capacity(shop)&&wantsEffect(g,shop.def,early);
 }
 function leaveShop(shop,g,waypoints){
  g.stage='shopExit';g.shopStep=0;g.shopWalk=[...waypoints,center(g.shopExit)];
  shop.departing.push(g);
 }
 function completeService(shop,g,pay,waste,weather){
  const {effects,servedThought}=shop.def,fee=g.shopQuote??price(shop);
  const valueTolerance=g.shopValueTolerance;
  delete g.shopQuote;delete g.shopValueTolerance;
  if(!Number.isFinite(g.money)||g.money<fee)return false;
  // The accepted quote is authoritative; grant only when the paid service completes.
  if(shop.def.merchandise){
   if(Merchandise.isWeatherItem(shop.def.merchandise)&&(g.rainwearTripCancelled||!Merchandise.wantsPurchase(g,shop.def.merchandise,weather)))return false;
   if(!Number.isFinite(g.money)||g.money<fee||!Merchandise.acquire(g,shop.def.merchandise,weather)){g.shopCooldown=6;return false;}
  }
  if(shop.def.takeaway&&waste&&!waste.purchase(g,shop.def.takeaway,effects,servedThought))return false;
  g.money=M.roundGuestMoney(g.money-fee);
  for(const [need,effect] of Object.entries(effects)){
   const deferred=shop.def.takeaway&&waste&&(need==='hunger'||need==='thirst')&&Number.isFinite(effect.relief)&&effect.relief>0;
   if(!deferred)Needs.relieve(g,need,effect.relief);
  }
  const reward=shop.def.recreation?{...shop.def,moodBonus:(shop.def.moodBonus??0)*M.assetTier(shop.build.id).happinessMultiplier}:shop.def;
  Needs.applyEvent(g,reward,{kind:Object.hasOwn(effects,'toilet')?'toilet':'service',thoughtId:servedThought,subject:M.items[shop.build.id]?.name});
  g.shopCooldown=12;g.shopThought=servedThought;g.thought=servedThought;
  Needs.priceFeedback(g,'goodValue',M,shop.build,fee,valueTolerance);
  shop.served++;shop.revenue=M.roundGuestMoney(shop.revenue+fee);
  if(fee)pay(fee,Finance.serviceCategory(M.items[shop.build.id]));
  return true;
 }
 // Queue slots occupy the facility's recessed frontage, not the public graph.
 function waitingPosition(shop,i){const {x,z,dx,dz,edge}=shop.front,side=(i%2?1:-1)*.95,depth=edge-.23-Math.floor(i/2)*.38;return {x:x+dx*depth+dz*side,z:z+dz*depth-dx*side}}
 const sameFamily=(a,b)=>a.family&&b.family&&a.groupId!=null&&a.groupId===b.groupId;
 function dwellMultiplier(g,def){
  const profile=g.personality;
  if(!profile||!def.dwellVariation)return 1;
  const relaxed=(profile.gentle-.67)*.45+(profile.patience-1)*.35-(profile.activity-1)*.50;
  return 1+def.dwellVariation*Math.max(-.28,Math.min(.35,relaxed));
 }
 function enterIndoor(shop,g,random){
  g.stage='shopEntry';
  const range=shop.def.durationRange;
  const baseline=range&&shop.build.visitSeconds===undefined?(range[0]+random()*(range[1]-range[0]))/serviceSpeed(shop):duration(shop);
  g.serviceTime=baseline*dwellMultiplier(g,shop.def);
  g.thought=shop.def.seekingThought||'browsing';
  g.shopApproach=!!shop.apron;shop.indoorGuests.push(g);
  if(shop.def.pairedPlay)Pair.admit(shop,g);
 }
 // Indoor services may declare visible local seat slots; the rest stay offscreen.
 function seatGuest(shop,g){
  const slots=shop.def.slots;if(!slots?.length)return;
  const used=new Set(shop.indoorGuests.filter(other=>other!==g&&other.shopSeat!=null).map(other=>other.shopSeat));
  let i=-1;
  if(g.family&&shop.def.tables?.length){
   const familyTables=new Set(shop.indoorGuests.filter(other=>other.shopSeat!=null&&sameFamily(g,other)).map(other=>slots[other.shopSeat].table));
   i=slots.findIndex((slot,index)=>!used.has(index)&&familyTables.has(slot.table));
   if(i<0){
    const occupiedTables=new Set([...used].map(index=>slots[index].table));
    i=slots.findIndex((slot,index)=>!used.has(index)&&!occupiedTables.has(slot.table));
   }
  }
  if(i<0)i=slots.findIndex((_,index)=>!used.has(index));
  if(i<0)return;
  const slot=slots[i],{x,z,dx,dz}=shop.front;
  Object.assign(g,{shopSeat:i,x:x+dz*slot.x+dx*slot.z,z:z-dx*slot.x+dz*slot.z,y:g.mobility==='wheelchair'?.15:slot.y,heading:slot.heading+Math.atan2(dx,dz),walk:0});
 }
 // Walk-through guests use the same accepted visit and egress transaction.
 // Paths are rotated once per building sync; each guest owns only a node,
 // target and previous node. No pathfinding or mesh work in the visitor loop.
 function prepareWalkthrough(shop){
  const def=shop.def.walkthrough;if(!def)return null;
  const {x,z,dx,dz}=shop.front;
  return {def,points:def.nodes.map(n=>n?{x:x+dz*n.x+dx*n.z,z:z-dx*n.x+dz*n.z}:null)};
 }
 function startWalkthrough(shop,g){
  const {def}=shop.walkthrough;
  g.shopWalkthrough={node:def.entry,next:null,previous:null,leaving:false};
 }
 function tickWalkthrough(shop,g,dt,random,parkOpen){
  const {def,points}=shop.walkthrough,s=g.shopWalkthrough;
  if(g.serviceTime<=1e-6||g.departureReason||!parkOpen||!available(shop))s.leaving=true;
  if(s.next===null){
   if(s.leaving){
    if(s.node===def.entry)return true;
    s.next=def.nodes[s.node].exitNext;
   }else{
    const neighbors=def.nodes[s.node].neighbors;
    const choices=neighbors.length>1?neighbors.filter(n=>n!==s.previous):neighbors;
    s.next=choices[Math.min(choices.length-1,Math.floor(random()*choices.length))];
   }
  }
  if(walk(g,points[s.next],dt*def.pace)){
   s.previous=s.node;s.node=s.next;s.next=null;
   if(s.leaving&&s.node===def.entry)return true;
  }
  return false;
 }
 function create(random=Math.random,demand=null,waste=null,onSanitation,getWeather=()=>null,onServiceCompleted,getMechanics) {
  const canEnterCurrent=(g,shop,early=g.earlyService===true)=>canEnter(g,shop,early,getWeather());
  const canApproach=(g,shop,early=g.earlyService===true)=>canEnter(g,shop,early,getWeather(),false)&&M.priceVisitAllowed(g,shop.build);
  const toiletRequests=new Set();
  let shops=new Map(),activeServices=defaultServices,indoorShops=[],weatherShops=[],attractions=new Map(),serviceClock=0;
  // Structural membership follows shop synchronization. Every offer still checks live admission.
  let astraEnabled=true,serviceIndex=null;
  const noCandidates=Object.freeze([]),allowAny=()=>true;
  function indexServices(){
   const all=[],byNeed=new Map();
   for(const shop of shops.values()){
    if(shop.def.indoor&&!needDriven(shop.def))continue;
    all.push(shop);
    for(const need of Object.keys(shop.def.effects??{})){
     if(!byNeed.has(need))byNeed.set(need,[]);
     byNeed.get(need).push(shop);
    }
   }
   return {all,byNeed};
  }
  function setAstraOptimization(enabled){
   if(enabled===astraEnabled)return;
   astraEnabled=enabled;serviceIndex=enabled?indexServices():null;
  }
  // Read-only cosmetic signal: only a successful existing service completion stamps it.
  function finishService(shop,g,pay){
   const completed=completeService(shop,g,pay,waste,getWeather());
   if(completed){shop.lastServedAt=serviceClock;onServiceCompleted?.(shop.build);}
   return completed;
  }
  function serviceAge(build){
   const shop=shops.get(M.ownerKey(build));
   return shop?.build===build&&available(shop)?serviceClock-(shop.lastServedAt??-Infinity):null;
  }
  const browseClaims=new Map();
  function releaseBrowse(g){const claim=browseClaims.get(g);if(!claim)return;claim.shop.browseClaims.delete(g);browseClaims.delete(g)}
  function browseRoom(shop){if(shop.def.pairedPlay&&Pair.busy(shop))return 0;return capacity(shop)+queueCapacity(shop)-shop.indoorGuests.length-shop.line.length-(shop.browseClaims?.size??0)}
  function browseOffer(g){getMechanics?.()?.count('visitor.shop-candidates',indoorShops.length);const shop=nearest(g,indoorShops,shop=>browseRoom(shop)>0&&canApproach(g,shop)&&(g.node===shop.access.entry||shop.route?.[g.node]>=0));return shop?{pool:[shop]}:null}
  function attractionOffer(g,channel){
   const candidates=attractions.get(channel);
   if(candidates)getMechanics?.()?.count('visitor.shop-candidates',candidates.length);
   const pool=candidates?.filter(shop=>browseRoom(shop)>0&&canApproach(g,shop)&&(g.node===shop.access.entry||shop.route?.[g.node]>=0));
   if(!pool?.length)return null;
   let appeal=0;for(const shop of pool)appeal=Math.max(appeal,attractionWeight(g,shop));
   return {pool,appeal};
  }
  function reserveBrowse(g,shop){if(browseClaims.has(g)||!shop||needDriven(shop.def)||browseRoom(shop)<=0||!canApproach(g,shop))return false;shop.browseClaims.add(g);browseClaims.set(g,{shop,until:g.visitTime+Balance.decisions.browseClaimSeconds});return true}
  function hasBrowse(g,shop){return browseClaims.get(g)?.shop===shop}

  const wantsService=g=>activeServices.some(def=>wantsEffect(g,def));
  function sync(builds,net) {
   const next=new Map(),offered=new Set(defaultServices);
   for(const build of builds){
    const def=M.items[build.id]?.service;
    if(!def)continue;
    if(!def.indoor||needDriven(def))offered.add(def);
    const id=M.ownerKey(build),point=access(build,net);
    const previous=shops.get(id);
    const shop=previous?.build===build?previous:{id,line:[],indoorGuests:[],departing:[],served:0,revenue:0,browseClaims:new Set()};
    Object.assign(shop,{build,def,front:M.shopFront(build),access:point,entryPoint:point?center(point.entry):null,route:point?RouteChoice.routeMap(net,point.entry,shop.route):null});
    if(def.indoor){
     const {x,z,dx,dz,edge}=shop.front;
     const inset=def.doorInset??.55;
     shop.door={x:x+dx*(edge-inset),z:z+dz*(edge-inset)};
     shop.apron=def.slots?.length?{x:x+dx*(edge-.18),z:z+dz*(edge-.18)}:null;
     if(def.pairedPlay&&!shop.pairGeometry)shop.pairGeometry=Pair.prepare(shop);
     if(def.walkthrough){
      if(!shop.walkthrough||shop.walkthrough.def!==def.walkthrough||shop.walkthroughKey!==[build.x,build.z,build.rot].join(':')){
       shop.walkthrough=prepareWalkthrough(shop);shop.walkthroughKey=[build.x,build.z,build.rot].join(':');
      }
      shop.door=shop.walkthrough.points[def.walkthrough.entry];
     }
    }
    next.set(id,shop);
   }
   for(const [g,claim] of browseClaims)if(next.get(claim.shop.id)!==claim.shop||!claim.shop.access)releaseBrowse(g);
   toiletRequests.clear();
   for(const shop of next.values())if(shop.build.sanitationClosed&&M.items[shop.build.id].sanitation)toiletRequests.add(shop);
   if(onSanitation){
    for(const shop of shops.values())if(M.items[shop.build.id].sanitation&&next.get(shop.id)!==shop)onSanitation(shop,false);
    for(const shop of next.values())if(M.items[shop.build.id].sanitation)onSanitation(shop,true);
   }
   shops=next;serviceIndex=astraEnabled?indexServices():null;
   activeServices=[...offered];
   indoorShops=[];weatherShops=[];attractions=new Map();
   for(const shop of next.values())if(shop.def.indoor&&!needDriven(shop.def)){
    const channel=shop.def.recreation;
    if(Merchandise.isWeatherItem(shop.def.merchandise))weatherShops.push(shop);
     else if(!channel)indoorShops.push(shop);
    else {if(!attractions.has(channel))attractions.set(channel,[]);attractions.get(channel).push(shop);}
   }
  }
  // Rainwear compares nearby entrances; actual travel still uses cached next hops.
  function weatherTripAvailable(g,shop){
   return !!shop&&available(shop)&&eligible(g,shop.def)&&Number.isFinite(g.money)&&Merchandise.isWeatherItem(shop.def.merchandise)&&Merchandise.wantsPurchase(g,shop.def.merchandise,getWeather())&&!g.rainwearTripCancelled;
  }
  function weatherDestination(g,allowed=()=>true){
   getMechanics?.()?.count('visitor.shop-candidates',weatherShops.length);
   return nearest(g,weatherShops,shop=>allowed(shop)&&weatherTripAvailable(g,shop)&&canApproach(g,shop)&&(g.node===shop.access.entry||shop.route?.[g.node]>=0));
  }
  // The same candidate/weight computation drives live selection and lab previews.
  function serviceChoices(g,indoor=false,early=g.earlyService===true,need=null,allowed=allowAny){
   if(indoor&&!indoorShops.length)return [];
   let candidates=indoorShops;
   if(!indoor){
    if(astraEnabled)candidates=need?serviceIndex?.byNeed.get(need)??noCandidates:serviceIndex?.all??noCandidates;
    else candidates=[...shops.values()].filter(shop=>!shop.def.indoor||needDriven(shop.def));
   }
   getMechanics?.()?.count('visitor.shop-candidates',candidates.length);
   const allowedNow=shop=>(!need||Object.hasOwn(shop.def.effects,need))&&(!shop.def.takeaway||!waste||waste.canCarry(g,shop.def.effects))&&canApproach(g,shop,early)&&(g.node===shop.access.entry||shop.route[g.node]>=0)&&allowed(shop);
   if(astraEnabled&&need&&allowed===allowAny){
    const shop=nearest(g,candidates,allowedNow);
    return shop?[{shop,weight:1,distance:proximity(g,shop)}]:[];
   }
   const choices=candidates.filter(allowedNow);
   if(need){const shop=nearest(g,choices);return shop?[{shop,weight:1,distance:proximity(g,shop)}]:[];}
   const together=g.family&&choices.find(shop=>shop.def.tables?.length&&(shop.indoorGuests.some(other=>sameFamily(g,other))||shop.line.some(other=>sameFamily(g,other))));
   if(together)return [{shop:together,weight:1}];
   const quickPreference=indoor?0:Math.max(0,(g.personality?.activity??1)-1);
   const quick=quickPreference&&choices.some(shop=>shop.def.activity==='dining');
   return choices.map(shop=>({shop,weight:quick&&!shop.def.indoor?1+2*quickPreference:1,distance:proximity(g,shop)}));
  }
  function destination(g,random,indoor=false){
   if(indoor&&!indoorShops.length)return null;
   const choices=serviceChoices(g,indoor);
   if(!astraEnabled)return nearest(g,choices.map(c=>c.shop));
   // Family choices contain just one shop. Other rows already carry the entrance distance.
   let best=null;
   for(const choice of choices)if(!best||choice.distance<best.distance)best=choice;
   return best?.shop??null;
  }
  function audit(g,selected){
   if(!demand)return;
   for(const [need,threshold] of needThresholds){
    if(!(g[need]>=threshold)||Object.hasOwn(selected?.def.effects??{},need)||!demand.shouldCheck(g,need))continue;
    let reason=0;
    for(const shop of shops.values()){
     const effect=shop.def.effects[need];
     if(!effect||g[need]<effect.threshold)continue;
     reason=Math.max(reason,1);
     if(!shop.access||(g.node!==shop.access.entry&&!(shop.route[g.node]>=0)))continue;
     reason=Math.max(reason,2);
     if(!available(shop))continue;
     reason=Math.max(reason,3);
     if(!eligible(g,shop.def))continue;
     reason=Math.max(reason,4);
     if(canEnter(g,shop,g.earlyService===true,getWeather(),false)){reason=-1;break}
     reason=5;
    }
    if(reason>=0)demand.miss(g,need,reason);
   }
  }
  function cancel(g,shop,reason){
   for(const [need,effect] of Object.entries(shop.def.effects)){
    if(g[need]>=effect.threshold)demand?.miss(g,need,reason);
   }
  }
  function join(g,shop,mechanics) {
   if(shop?.def.takeaway&&waste&&!waste.canCarry(g,shop.def.effects))return false;
   if(g.shopQuote!==undefined||g.stage==='shopExit'||!shop?.access||g.node!==shop.access.entry||!canApproach(g,shop))return false;
   if(Merchandise.isWeatherItem(shop.def.merchandise)&&(shop.line.length||shop.indoorGuests.length>=capacity(shop)||g.rainwearTripCancelled))return false;
   if(shop.def.pairedPlay&&!hasBrowse(g,shop)&&browseRoom(shop)<=0)return false;
   const fee=price(shop),tolerance=M.priceTolerance(g);
   const priceMark=mechanics?.mark();
   const decision=M.purchaseDecision(g,shop.build,random,g.serviceNeed,fee,tolerance);
   mechanics?.end('visitor.price',priceMark);
   if(mechanics)mechanics.count(decision==='accepted'?'visitor.price-accepted':decision==='unaffordable'?'visitor.price-unaffordable':'visitor.price-refused');
   if(decision!=='accepted'){
    M.rememberPriceRefusal(g,shop.build,decision);
    Needs.priceFeedback(g,'tooExpensive',M,shop.build,fee,tolerance,decision);
    for(const [need,effect] of Object.entries(shop.def.effects))
     if((!g.serviceNeed||g.serviceNeed===need)&&Urgency.earlyEligible(g,need,effect.threshold))demand?.miss(g,need,4);
    releaseBrowse(g);g.shopCooldown=Math.max(g.shopCooldown??0,Balance.decisions.recreationRetry);
    return null;
   }
   releaseBrowse(g);delete g.earlyService;delete g.serviceNeed;g.shopQuote=fee;g.shopValueTolerance=tolerance;
   if(shop.def.indoor){
    g.shopId=shop.id;g.target=null;g.shopExit=shop.access.entry;
    if(!shop.line.length&&shop.indoorGuests.length<capacity(shop))enterIndoor(shop,g,random);
    else {g.stage='shopLine';g.thought=shop.def.waitingThought||'browsing';shop.line.push(g)}
    return true;
   }
   g.stage='shopLine';g.shopId=shop.id;g.target=null;g.shopExit=shop.access.exit;g.serviceTime=0;g.y=.15;
   shop.line.push(g);return true;
  }
  function cancelWaiting(g,shop,reason=6){
   // Counter guests have already been admitted. Indoor queue entries can back out.
   const index=shop.def.indoor?shop.line.indexOf(g):-1;
   if(index<0)return false;
   shop.line.splice(index,1);
   cancel(g,shop,reason);
   delete g.shopQuote;delete g.shopValueTolerance;
   g.shopCooldown=6;
   leaveShop(shop,g,[]);
   return true;
  }
  function tick(dt,pay,parkOpen=true) {
   serviceClock+=dt;
   for(const [g,claim] of browseClaims)if(g.stage!=='headingShop'||g.shopId!==claim.shop.id||g.departureReason||g.visitTime>=claim.until||!claim.shop.access||M.isDown(claim.shop.build))releaseBrowse(g);
   for(const shop of shops.values()){
    for(let i=shop.departing.length-1;i>=0;i--){
     const g=shop.departing[i];
     if(!walk(g,g.shopWalk[g.shopStep],dt))continue;
     g.shopStep++;
     if(g.shopStep<g.shopWalk.length)continue;
     if(g.rainwearTrip)Merchandise.finishWeatherTrip(g);
      g.stage='wandering';g.shopId=null;g.indoorTrip=false;g.browseTrip=false;g.node=g.shopExit;g.target=null;g.previous=-1;g.y=0;g.turnWait=0;
     shop.departing.splice(i,1);
    }
    if(shop.def.pairedPlay){
     if(shop.pair){
      Pair.tick(shop,dt,parkOpen&&available(shop),walk,(g,completed)=>{
       if(completed&&finishService(shop,g,pay))g.lastIndoorShop=shop.id;
       else {delete g.shopQuote;delete g.shopValueTolerance;g.shopCooldown=12;}
       leaveShop(shop,g,[]);
      },duration);
      if(!shop.indoorGuests.length&&!shop.departing.length)shop.pair=null;
     }
     continue;
    }
    for(let i=0;i<shop.indoorGuests.length;i++){
     const g=shop.indoorGuests[i];
     if(g.stage==='shopEntry'){
      if(g.shopApproach){if(walk(g,shop.apron,dt))g.shopApproach=false;continue}
      if(walk(g,shop.door,dt)){if(Object.hasOwn(shop.def.effects,'toilet'))waste?.toilet(g,g.visitTime+dt);g.stage='shopInside';g.shopActivity=shop.def.activity;if(shop.walkthrough)startWalkthrough(shop,g);else seatGuest(shop,g)}
      continue;
     }
     g.serviceTime-=dt;
     if(Merchandise.isWeatherItem(shop.def.merchandise)&&(g.rainwearTripCancelled||!Merchandise.wantsPurchase(g,shop.def.merchandise,getWeather())))g.serviceTime=0;
     if(g.shopWalkthrough){if(!tickWalkthrough(shop,g,dt,random,parkOpen))continue;}
     else if(g.serviceTime>1e-6)continue;
     if(finishService(shop,g,pay)){
      if(!needDriven(shop.def))g.lastIndoorShop=shop.id;
      const sanitation=M.items[shop.build.id].sanitation;
      if(sanitation){
       if(Sanitation.cleanliness(shop.build)<=70)
        Needs.rememberWithCooldown(g,{kind:'dirtyToilet',subject:M.items[shop.build.id].name});
       Sanitation.recordUse(shop.build,sanitation);
       onSanitation?.(shop,true);
       if(shop.build.sanitationClosed)toiletRequests.add(shop);
      }
     }
     shop.indoorGuests.splice(i--,1);
     delete g.shopSeat;delete g.shopActivity;delete g.shopApproach;delete g.shopWalkthrough;
     Object.assign(g,shop.door,{y:0});
     leaveShop(shop,g,shop.apron?[shop.apron]:[]);
    }
    if(shop.def.indoor){
     // Cancel waiting guests safely; admitted guests finish their accepted service.
     for(let i=shop.line.length-1;i>=0;i--){const g=shop.line[i];if(!parkOpen||g.departureReason||!available(shop))cancelWaiting(g,shop,g.departureReason?6:2)}
     while(shop.line.length&&shop.indoorGuests.length<capacity(shop))enterIndoor(shop,shop.line.shift(),random);
     for(let i=0;i<shop.line.length;i++){const g=shop.line[i];walk(g,waitingPosition(shop,i),dt);g.heading=Math.atan2(-shop.front.dx,-shop.front.dz)}
     continue;
    }
    if(!parkOpen){
     // Only the counter guest whose service started has an occupied service.
     const active=shop.line[0]?.serviceTime>0?1:0;
     while(shop.line.length>active){
      const g=shop.line.pop();
      delete g.shopQuote;delete g.shopValueTolerance;
      leaveShop(shop,g,[]);
     }
    }
    for(let i=0;i<shop.line.length;i++){
     const g=shop.line[i],side=-.2-i*1.2;
     if(!walk(g,position(shop,side),dt)||i>0)continue;
     g.heading=Math.atan2(-shop.front.dx,-shop.front.dz);
     g.serviceTime+=dt;
     if(g.serviceTime<shop.def.seconds/serviceSpeed(shop))continue;
     finishService(shop,g,pay);
     leaveShop(shop,g,[position(shop,1.35)]);
     shop.line.shift();
     break;
    }
   }
  }
  function protects(build,alternateNet) {
   for(const shop of shops.values()){
    const active=[...shop.line,...shop.indoorGuests,...shop.departing];
    if(!active.length)continue;
    if(shop.build===build)return true;
    if(alternateNet&&active.some(g=>alternateNet.distance[g.shopExit]<0))return true;
   }
   return false;
  }
  function cleanToilet(shop,quality){
   Sanitation.setCleanliness(shop.build,M.items[shop.build.id].sanitation,quality);
   toiletRequests.delete(shop);onSanitation?.(shop,true);
  }
  return {setAstraOptimization,serviceAge,pairedStatus:Pair.status,pairedBusy:Pair.busy,toiletRequests,cleanToilet,sync,wantsService,destination,canApproach,weatherDestination,weatherTripAvailable,serviceChoices,browseOffer,attractionOffer,attractionWeight,reserveBrowse,releaseBrowse,hasBrowse,audit,cancel,cancelWaiting,available,canEnter:canEnterCurrent,join,tick,protects,price,capacity,duration,queueCapacity,get shops(){return shops}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkShops;
