'use strict';
// Visitor foundation: one shared multi-source gate graph, no per-frame route searches.
const ParkVisitors=(()=>{
 const Medical=typeof ParkMedicalIncidents!=='undefined'?ParkMedicalIncidents:require('../medical/incidents.js');
 const GroundMess=typeof ParkGroundMess!=='undefined'?ParkGroundMess:require('../waste/ground-mess.js');
 const WasteDisposal=typeof ParkWasteDisposal!=='undefined'?ParkWasteDisposal:require('../waste/disposal.js');
 const WasteBins=typeof ParkWasteBins!=='undefined'?ParkWasteBins:require('../waste/bins.js');
 const Planner=typeof ParkActivityPlanner!=='undefined'?ParkActivityPlanner:require('./activity-planner.js');
 const Builtins=typeof ParkVisitorActivities!=='undefined'?ParkVisitorActivities:require('./built-in-activities.js');
 const Route=typeof ParkVisitorRoute!=='undefined'?ParkVisitorRoute:require('./route-preview.js');
 const RouteChoice=typeof ParkRouteChoice!=='undefined'?ParkRouteChoice:require('./route-choice.js');
 const Frequency=typeof ParkWalkingFrequency!=='undefined'?ParkWalkingFrequency:require('./walking-frequency.js');
 const Walking=typeof ParkWalkingWaypoints!=='undefined'?ParkWalkingWaypoints:require('./walking-waypoints.js');
 const SceneryInfluence=typeof ParkSceneryInfluence!=='undefined'?ParkSceneryInfluence:require('./scenery-influence.js');
 const EnvironmentExposure=typeof ParkEnvironmentExposure!=='undefined'?ParkEnvironmentExposure:require('./environment-exposure.js');
 const QueuePatience=typeof ParkQueuePatience!=='undefined'?ParkQueuePatience:require('./queue-patience.js');
 const Needs=typeof ParkNeeds!=='undefined'?ParkNeeds:require('./needs.js');
 const Brain=typeof ParkVisitorBrain!=='undefined'?ParkVisitorBrain:require('./brain.js');
 const M=typeof ParkModel!=='undefined'?ParkModel:require('../../model.js');
 const Rating=typeof ParkRating!=='undefined'?ParkRating:require('../progression/park-rating.js');
 const Movement=typeof ParkMovement!=='undefined'?ParkMovement:require('../movement.js');
 const {center}=Movement;
 const OUTSIDE=M.FRONTAGE.roadZ-2.5;
 const WALK_IN_Z=M.FRONTAGE.debugWalkInZ;
 const outsideZ=g=>g?.walkInOutsideZ??OUTSIDE;
 const isPath=b=>M.publicPath(b.id);
 const R=typeof ParkRides!=='undefined'?ParkRides:(typeof require==='function'?require('../rides/rides.js'):null);
 const Facilities=typeof ParkFacilities!=='undefined'?ParkFacilities:require('../facilities/facilities.js');
 const Carnival=typeof ParkCarnival!=='undefined'?ParkCarnival:require('../facilities/carnival.js');
 const Merchandise=typeof ParkVisitorItems!=='undefined'?ParkVisitorItems:require('../../assets/visitor-items.js');
 const Shops=typeof ParkShops!=='undefined'?ParkShops:require('../facilities/shops.js');
 function graph(builds,model=M){
  const paths=new Set(builds.filter(b=>model.publicPath(b.id)).map(model.tileKey)),roots=[];
  function neighbors(k){return model.adjacentKeys(k).filter(n=>paths.has(n))}
  for(const k of model.gateKeys)if(paths.has(k))roots.push(k);
  const routes=RouteChoice.build(model.KEY_COUNT,neighbors,roots),wanderCache=new Map();
  let hits=0,misses=0;
  // The graph is replaced on topology changes. Keep only the ordered
  // reachable neighbors of nodes actually visited by wandering guests.
  function reachableNeighbors(k){
   let list=wanderCache.get(k);
   if(!list){misses++;list=neighbors(k).filter(n=>routes.distance[n]>=0);wanderCache.set(k,list);}else hits++;
   return list;
  }
  return {paths,roots,...routes,neighbors,reachableNeighbors,wanderResources:()=>({entries:wanderCache.size,keySpace:model.KEY_COUNT,hits,misses})};
 }
 const names={male:['Oliver','Noah','Leo','Ben','James','Amir','Lucas','Ethan','Kai','Oscar'],female:['Amelia','Sofia','Maya','Ava','Isla','Zoe','Nina','Grace','Lily','Chloe']};
 const shirts=['#e86b5d','#3a9cc2','#edb33f','#846cbd','#35ac83','#e78da9','#6177b5','#f0a166'],skins=['#f0c29c','#b77e56','#8b5437','#e0a77d','#f7d6b3','#63412f'];
 const thoughts=(typeof ParkVisitorThoughts!=='undefined'?ParkVisitorThoughts:require('./thought-definitions.js')).thoughts;
 const Balance=typeof ParkVisitorBalance!=='undefined'?ParkVisitorBalance:require('./behaviour-settings.js');
 const SpawnTraits=typeof ParkVisitorSpawnTraits!=='undefined'?ParkVisitorSpawnTraits:require('./spawn-traits.js');
 const Sickness=typeof ParkVisitorSickness!=='undefined'?ParkVisitorSickness:require('./sickness.js');
 const ageProfiles=Balance.ageProfiles;
 const Insights=typeof ParkGuestInsights!=='undefined'?ParkGuestInsights:require('./guest-insights.js');
 // Continuous logit-normal preferences: a Gaussian deviation in log-odds,
 // mapped smoothly into (0,1), with no clipping spikes or special rare-event roll.
 // Rational inverse-normal approximation (absolute z error < 0.0005).
 function normalQuantile(p){
  p=Math.max(Number.EPSILON,Math.min(1-Number.EPSILON,p));
  if(p===.5)return 0;
  const t=Math.sqrt(-2*Math.log(Math.min(p,1-p)));
  const z=t-(2.515517+.802853*t+.010328*t*t)/(1+1.432788*t+.189269*t*t+.001308*t*t*t);
  return p<.5?-z:z;
 }
 const logOdds=p=>Math.log(p/(1-p));
 const {preferenceSpread,rareTailZ,variation}=Balance.personality;
 // Continuous tail calibration, not a cutoff: roughly 0.01% of teenagers
 // score <=20% thrill; roughly 0.01% of older adults score >=80%.
 const thrillSpreads=Object.freeze({
  Teen:(logOdds(ageProfiles.find(p=>p.label==='Teen').thrill)-logOdds(.20))/rareTailZ,
  'Older adult':(logOdds(.80)-logOdds(ageProfiles.find(p=>p.label==='Older adult').thrill))/rareTailZ
 });
 function preference(value,random,spread=preferenceSpread){
  return 1/(1+Math.exp(-(logOdds(value)+spread*normalQuantile(random()))));
 }
 function profileForAge(age,mobility,paceRoll,random,settings=Balance,cleanlinessRoll=.5){
  const profile=settings.ageProfiles.find(group=>age<group.before);
  const varied=(value,range)=>value+(random()*2-1)*range;
  const mobilityPace=Balance.mobilityPace(mobility);
  const personality={
   activity:varied(profile.activity,variation.activity),
   staminaUse:varied(profile.staminaUse,variation.staminaUse),
   recovery:varied(profile.recovery,variation.recovery),
   thrill:preference(profile.thrill,random,thrillSpreads[profile.label]??preferenceSpread),gentle:preference(profile.gentle,random),family:preference(profile.family,random),
   appetite:varied(profile.appetite,variation.appetite),patience:varied(profile.patience,variation.patience),binRadius:profile.binRadius,binRetry:profile.binRetry,
   diningPreference:Math.min(1,profile.diningPreference+(age>=Balance.takeawayDining.elderAge?Balance.takeawayDining.elderBonus:0))
  };
  // Preserve legacy short Lab presets without generating nonpositive durations.
  const visitLength=varied(profile.outing,Math.min(variation.outing,profile.outing-1));
  personality.shopping=preference(profile.shopping,random);personality.carnival=preference(profile.carnival,random);
  // Independent age-tuned interests; preserve legacy RNG order for existing content.
  personality.exhibition=profile.exhibition;personality.experience=profile.experience;
  personality.cleanlinessSensitivity=Balance.cleanlinessSensitivity(profile.cleanlinessSensitivity??1,cleanlinessRoll);
  return {ageGroup:profile.label,scale:profile.scale,boredomSeconds:profile.boredomSeconds??Balance.needs.defaultBoredomSeconds,pace:paceRoll*profile.pace*mobilityPace,
   personality,sceneryAppreciation:profile.sceneryAppreciation,visitLength};
 }
 // Cosmetic choices use a private deterministic stream, not simulation RNG.
 const hairStyles=['crop','side_part','messy','bob','ponytail','bun','shoulder','pigtails'];
 const outfits={
  tee_shorts:{top:'tee',bottom:'shorts'},tee_jeans:{top:'tee',bottom:'trousers'},
  polo:{top:'polo',bottom:'trousers'},hoodie:{top:'hoodie',bottom:'trousers'},
  blouse_skirt:{top:'blouse',bottom:'skirt'},dress:{top:'dress',bottom:'skirt'},
  cardigan:{top:'cardigan',bottom:'trousers'},cardigan_skirt:{top:'cardigan',bottom:'skirt'},
  blouse_shorts:{top:'blouse',bottom:'shorts'},jacket:{top:'jacket',bottom:'trousers'}
 };
 const appearancePools={
  Child:{male:{hair:['crop','side_part','messy','bob'],outfits:['tee_shorts','tee_jeans','hoodie','polo']},female:{hair:['bob','pigtails','ponytail','crop','shoulder'],outfits:['tee_shorts','blouse_shorts','tee_jeans','dress','hoodie']}},
  Teen:{male:{hair:['crop','messy','side_part','ponytail'],outfits:['tee_shorts','tee_jeans','hoodie','jacket']},female:{hair:['bob','ponytail','bun','shoulder','messy'],outfits:['tee_jeans','hoodie','dress','blouse_skirt','blouse_shorts']}},
  Adult:{male:{hair:['crop','side_part','messy','bun','ponytail'],outfits:['tee_shorts','tee_jeans','polo','hoodie','jacket','cardigan']},female:{hair:['bob','ponytail','bun','shoulder','crop','side_part'],outfits:['blouse_skirt','dress','tee_jeans','cardigan','cardigan_skirt','blouse_shorts','jacket']}},
  'Older adult':{male:{hair:['crop','side_part','messy','bob'],outfits:['polo','cardigan','jacket','tee_jeans','tee_shorts']},female:{hair:['bob','bun','crop','shoulder','side_part'],outfits:['cardigan_skirt','cardigan','dress','blouse_skirt','jacket','tee_jeans']}}
 };
 const bodyProfiles={Child:{head:1.10,shoulder:.91,torso:.95},Teen:{head:1.02,shoulder:.96,torso:1},Adult:{head:1,shoulder:1,torso:1},'Older adult':{head:1,shoulder:.95,torso:1.02}};
 function appearanceFor(g){
  let seed=(Math.imul(Number(g.id)||1,2654435761)^Math.imul(g.age||35,2246822519))>>>0;
  const roll=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const pick=a=>a[Math.floor(roll()*a.length)];
  const group=appearancePools[g.ageGroup]?g.ageGroup:'Adult',sex=g.gender==='female'?'female':'male',pool=appearancePools[group][sex],body=bodyProfiles[group];
  const style=pick(pool.hair),outfit=pick(pool.outfits),clothes=outfits[outfit],female=sex==='female',child=group==='Child';
  const topColor=group==='Older adult'?pick(['#75929a','#a6947d','#8b9a79','#8d799c','#b5857d']):g.shirt;
  return Object.freeze({style,outfit,top:clothes.top,bottom:clothes.bottom,
   shoulder:body.shoulder*(child?1:female?.91:1.12)*(.96+roll()*.08),
   waist:child?.94:female?.79:.94,head:body.head,torso:body.torso,
   hairColor:group==='Older adult'&&roll()<.65?pick(['#b4b3af','#777b81','#d0c5b8']):g.hair,
   topColor,bottomColor:clothes.top==='dress'?topColor:pick(['#405474','#516b78','#a68f74','#55505e','#7796b3','#586b55']),
   shoes:pick(['#343e46','#6a5041','#e4e0d6']),accent:pick(['#eee3ce','#e0bb76','#526e86','#b9d6ce'])});
 }
 const visitBalance=Balance.visit;
 function criticalNeed(g,threshold){
  let worst=g.hunger>=threshold?'hunger':null;
  if(g.thirst>=threshold&&(!worst||g.thirst>g[worst]))worst='thirst';
  if(g.toilet>=threshold&&(!worst||g.toilet>g[worst]))worst='toilet';
  return worst;
 }
 // Recovery episodes are bounded and never renewed by changing destinations.
 const recoveryNeeds=['toilet','thirst','hunger','stamina'];
 const severity=(g,need)=>need==='stamina'?100-g.stamina:g[need];
 function worstRecoveryNeed(g,balance=visitBalance){
  let need=null,max=balance.recoveryThreshold;
  for(const id of recoveryNeeds){const n=severity(g,id);if(Number.isFinite(n)&&n>=balance.recoveryThreshold&&(need===null||n>max)){need=id;max=n}}
  return need;
 }
 function serviceRelieves(service,need){
  const effect=service?.effects?.[need];
  return (typeof effect==='number'?effect:effect?.relief)>0;
 }
 function carriedRelief(g,need){
  return !!g.waste?.some(item=>item.phase&&item.phase!=='finished'&&item.reliefs?.some(([id,amount])=>id===need&&amount>0));
 }
 function recoveryRelevant(g,balance){
  return g.mood<balance.unhappyMood||!!criticalNeed(g,balance.criticalThreshold);
 }
 function recoveryStatus(g,service,open,balance=visitBalance){
  if(!g.inside||g.screening||g.departureReason||!open||g.money<=0||g.visitTime>=balance.maxVisit||g.visitTime<balance.arrivalGrace||g.stage==='leaving'||g.stage==='outside'||g.stage==='gone')return null;
  const worst=worstRecoveryNeed(g,balance);
  if(!worst&&g.mood>=balance.unhappyMood){delete g.needRecovery;return null}
  if(!worst||!recoveryRelevant(g,balance)||g.stage==='queue')return null;
  const critical=criticalNeed(g,balance.criticalThreshold);
  const active=recoveryNeeds.some(need=>severity(g,need)>=balance.recoveryThreshold&&(serviceRelieves(service,need)||carriedRelief(g,need)));
  if(!g.needRecovery)g.needRecovery={until:g.visitTime+balance.recoverySeconds,attempts:0,nextAttempt:g.visitTime,exhausted:false};
  const state=g.needRecovery;
  if(state.exhausted||g.visitTime>=state.until)return null;
  const pending=state.attempts<balance.recoveryAttempts;
  if(!active&&!pending)return null;
  // Existing admitted activities finish safely. Pending recovery does not
  // suppress critical departure while riding or in unrelated queues.
  const criticalService=critical&&(serviceRelieves(service,critical)||carriedRelief(g,critical));
  return {unhappy:active||pending,critical:!!(criticalService||critical&&pending&&g.stage==='wandering')};
 }
 function recoveryAtNode(g,tryNeed,balance=visitBalance){
  const state=g.needRecovery;
  if(!state||state.exhausted||g.departureReason||g.stage!=='wandering'||g.visitTime>=state.until||g.visitTime<state.nextAttempt||state.attempts>=balance.recoveryAttempts||!recoveryRelevant(g,balance))return false;
  const needs=recoveryNeeds.filter(id=>severity(g,id)>=balance.recoveryThreshold).sort((a,b)=>severity(g,b)-severity(g,a));
  if(!needs.length)return false;
  state.nextAttempt=g.visitTime+balance.recoveryRetry;
  let deferred=false;
  for(const need of needs){
   if(carriedRelief(g,need))return false;
   if(need==='stamina'?g.visitTime<(g.restRetry??0):(g.shopCooldown??0)>0){deferred=true;continue}
   const result=tryNeed(g,need);
   if(result===null)continue;
   state.attempts++;
   return result===true;
  }
  if(!deferred)state.exhausted=true;
  return false;
 }
 function departureInterval(g,parkOpen,balance=visitBalance){
  if(!parkOpen||g.money<=0||g.criticalNeed||g.visitTime>=balance.maxVisit)return balance.checkSeconds;
  if(g.mood>=balance.veryHappyMood)return balance.veryHappyCheckSeconds;
  if(g.mood>=balance.happyMood)return balance.happyCheckSeconds;
  return balance.checkSeconds;
 }
 function departureDecision(g,service,parkOpen,random,balance=visitBalance,recovery=null){
  if(!parkOpen)return 'parkClosed';
  if(g.visitTime>=balance.maxVisit)return 'visitLimit';
  if(g.visitTime<balance.arrivalGrace)return null;
  const need=criticalNeed(g,balance.criticalThreshold);
  const needsService=need&&serviceRelieves(service,need);
  const serviceGrace=needsService&&g.visitTime-g.serviceTripStart<balance.serviceGrace&&g.criticalFor<balance.criticalSeconds+balance.serviceGrace;
  if(serviceGrace)return null;
  if(need&&g.criticalFor>=balance.criticalSeconds&&!recovery?.critical)return 'urgentNeed';
  // Ride queues own discretionary abandonment; security waiting has no patience cutoff.
  // Happiness still changes, but maximum boredom cannot directly interrupt waiting.
  if(g.stage==='queue'||g.screening?.phase==='waiting')return null;
  if(!recovery?.unhappy){
   const chance=Balance.unhappyChance(g.mood,balance);
   if(chance>=1||chance>0&&random()<chance)return 'unhappy';
  }
  if(g.money<=0)return 'budget';
  const extension=balance.plannedExtension*Math.max(0,(g.mood-balance.unhappyMood)/(100-balance.unhappyMood));
  if(g.visitTime>=g.visitLength+extension)return 'visitComplete';
  return null;
 }
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../time-climate/calendar.js');
 const walkInInterval=Calendar.toSimulationSeconds(5.2);
 const departureLabels={parkClosed:'Park closed',visitLimit:'End of visit',urgentNeed:'Unmet needs',unhappy:'Unhappy',budget:'Budget spent',visitComplete:'Visit complete'};
 const createActivityPlanner=Planner.create;
 function routePreview(g,net,activityRoute,waypoint,chooseHop){
  return Route.read(g,net,{center,outside:outsideZ(g),departureLabels,activityRoute,waypoint,chooseHop});
 }
 // Compatibility for callers that supply the facility maps directly.
 function destinationRoute(g,net,rides,shops,carnivals,amenities){
  return routePreview(g,net,(guest,context)=>Builtins.legacyRoute(guest,context,{rides,shops,carnivals,amenities},M.items));
 }
 function create({random=Math.random,vehicleArrivals=false,cap=vehicleArrivals?Infinity:36,vehicleLimit=cap<=20?5:8,arrivalDemand=vehicleArrivals&&!Number.isFinite(cap)?{}:null,onPayment=()=>{},onGateCrossing=()=>{},carnivalStaffCount,parkOpen=null,visitSettings={},onThoughtChange=null,onVisitorRemoved=null,onVisitorDeparture=null,gateAdmission=null,recreationChannels,park,cleanliness,securityOptions,enableEntertainment=false,medicalOptions={},utilities=null,getDeveloperTuning=()=>null}={}){
  parkOpen??=gateAdmission?.isOpen??(()=>true);
  const balance={...visitBalance,...visitSettings},departureReasons={};
  let tuning=Balance.normalizeTuning();
  function setTuning(raw){tuning=Balance.normalizeTuning(raw);return tuning}
  let lastDeparture=null,departureMood=0,visitDurationSum=0,visitDurationSamples=0;
  const sources=cleanliness?.connectWaste();
  const demand=Facilities.createDemand(),bins=WasteBins.create(M,sources?.bin),groundMess=GroundMess.create(M,park,sources?.ground);
  const waste=WasteDisposal.create({bins,mess:groundMess,network:()=>net,revision:()=>wasteRevision,random,tryUrgent(g){
   if(!parkOpen())return false;
   if(g.brain&&!g.brain.simple)brain.flush(g,'decision');
   return tryUrgent(g);
  }});
  const sickness=Sickness.create({model:M,mess:groundMess,network:()=>net,applyMood:(g,delta)=>Needs.applyEvent(g,{moodBonus:delta}),canHold:g=>!incidents?.held(g)&&!waste.isEating(g)});
  let currentWeather=M.weather?.types[park?.weather?.id]??null;
  const rainwear=Merchandise.createWeatherDecisions();rainwear.setWeather(currentWeather);
  // SIM-PROF: capture-scoped optional sink; never persisted on a guest.
  let activeMechanics=null;
  let meteredMinute;
  const utilityMinute=()=>meteredMinute;
  const rides=R.create({random,utilities,utilityMinute,getMechanics:()=>activeMechanics,getQueueSettings:()=>tuning.queue,getDeveloperTuning,
   onCompleted:(guest,ride)=>{
    const asset=M.items[ride.build.id];let result;
    if(medical&&SpawnTraits.has(guest,'injury-prone')){const mark=activeMechanics?.mark();result=medical.rideCompleted(guest,ride,asset);activeMechanics?.end('visitor.medical-roll',mark);}
    if(SpawnTraits.has(guest,Sickness.trait))sickness.rideCompleted(guest,asset);
    return result;
   }}),shops=Shops.create(random,demand,waste,sources?.toilet,()=>currentWeather,utilities?b=>utilities.record(b,'perService',meteredMinute):null,()=>activeMechanics),carnival=Carnival.create(random,carnivalStaffCount,()=>activeMechanics);const transport=vehicleArrivals?(typeof ParkTransport!=='undefined'?ParkTransport:require('../transport/transport.js')).create({random,limit:vehicleLimit,arrivalDemand,park}):null;
  const facilities=Facilities.create(rides,shops,carnival,demand,g=>g.stage!==Medical.stage),rest=facilities.amenities;
  const sceneryInfluence=SceneryInfluence.create(M),environmentExposure=EnvironmentExposure.create(M,sceneryInfluence,cleanliness);
  let wasteRevision=0,net=graph([]),guests=[],serial=0,spawnClock=0,arrivals=0,departures=0,activeCap=cap;
  // Count car passengers from unloading through exterior departure.
  const carGroups=new Map();
  const families=new Map();
  const incidents=securityOptions?(typeof ParkSecurityIncidents!=='undefined'?ParkSecurityIncidents:require('../security/incidents.js')).create(M,{
   ...securityOptions,isOpen:parkOpen,getVisitors:()=>guests,queueEntry:guest=>rides.rides.get(guest.rideId)?.entryKey??null
  }):null;
  let savedMedical=park?.medical,pendingMedical=null;
  const medical=medicalOptions===false?null:Medical.create({
   ...medicalOptions,network:()=>net,release:releasePatient,saved:savedMedical,facilities:facilities.medical,
   getMinute:medicalOptions?.getMinute??(()=>park?.minutes??0),
   canHold:g=>!incidents?.held(g)&&!waste.isEating(g),
   onIncident(incident){
    sickness.cancel(incident.guest);
    // Settle previously accrued ordinary needs before medical hold begins.
    Needs.flushRoutine(incident.guest);
    incidents?.removeGuest(incident.guest);
    medicalOptions?.onIncident?.(incident);
   }
  });
  if(park&&medical)Object.defineProperty(park,'medical',{
   enumerable:true,configurable:true,get:()=>savedMedical??medical.snapshot()
  });
  function releasePatient(g,reason,severity){
   Needs.flushRoutine(g);
   g.stage='wandering';g.turnWait=0;g.thinkIn=0;g.thought='curious';
   g.y=0;g.target=null;
   if(reason==='park-closed')g.departureReason??='parkClosed';
   if(['critical-discharge','care-unavailable'].includes(reason)||['timeout','cancelled'].includes(reason)&&severity!=='minor')g.departureReason??='medicalAssistance';
   if(reason!=='path-unavailable'&&net.distance[g.node]>=0)return;
   // A disconnected patient leaves through a reachable gate with assistance.
   g.departureReason??='medicalAssistance';
   const root=net.roots[0];
   if(root!==undefined){
    Object.assign(g,center(root),{node:root,target:null,previous:-1});
   }else{
    if(g.brain)brain.leave(g);
    g.inside=false;onGateCrossing(false);recordDeparture(g);
   }
  }
  function restorePatients(){
   if(!savedMedical||!medical)return;
   const {active}=savedMedical;
   savedMedical=null;
   serial=Math.max(serial,...active.map(row=>row.patientId));
   for(const row of active){
    const entry=row.entry<M.KEY_COUNT?row.entry:net.roots[0]??0;
    const guest=make(net.roots[0]??entry,undefined,true,row);
    Object.assign(guest,center(entry),{inside:true,stage:'wandering',node:row.entry,target:null,previous:-1});
    if(medical.register(guest,{source:row.source,severity:row.severity},row))appendGuest(guest);
   }
  }
  const influence=incidents?.coverage.influence??(enableEntertainment?
   (typeof ParkDynamicInfluence!=='undefined'?ParkDynamicInfluence:require('../influence/dynamic.js')).create(M,{isOpen:parkOpen}):null);
  let entertainmentMinutes=park?.minutes??0,entertainersActive=false;
  const encounterMinute=()=>entertainmentMinutes;
  const entertainment=enableEntertainment?
   (typeof ParkEntertainment!=='undefined'?ParkEntertainment:require('./entertainment.js')).create(M,influence,{
    network:()=>net,isOpen:parkOpen,clock:encounterMinute,queueRide:guest=>rides.rides.get(guest.rideId)
   }):null;
  function expel(guest){
   guest.departureReason='securityExpulsion';
   if(!guest.family)return;
   for(const member of families.get(guest.groupId)??[]){
    if(member.stage!=='gone'&&member.stage!=='leaving')member.departureReason??='securityFamilyDeparture';
   }
  }
  const securityResponse=incidents?.createProvider(expel);
  const securityContext={
   queueAttempt:false,
   litter:tile=>!!groundMess.place('litter',tile)
  };

  // Only weather transitions scan the population; decisions reuse the existing loop.
  function setWeather(weather){
   currentWeather=weather;
   if(!rainwear.setWeather(weather))return;
   for(const guest of guests){rainwear.clear(guest);if(guest.merchandise?.weatherCarry)Merchandise.syncWeather(guest,weather);}
  }
  const exitEntrances=new Map(M.MAP.entrances.flatMap(entrance=>entrance.keys.map(key=>[key,entrance])));
  gateAdmission?.syncAccess(net);
  const plaza=gateAdmission?.main&&M.MAP.securityPlazas?.find(p=>p.entranceId===gateAdmission.main.descriptor.id);
  const security=plaza?(typeof ParkSecurityAdmission!=='undefined'?ParkSecurityAdmission:require('../transport/security-admission.js')).create(plaza,gateAdmission.main.descriptor,{random,getCompleted:()=>M.infrastructure?.completedAssets(park)}):null;
  const arrivalRoots=()=>gateAdmission?.main?(gateAdmission.main.available?gateAdmission.accessFor():[]):net.roots;
  const blockedDepartures=new Set();
  const EVACUATION_BATCH=12;
  const walking=Walking.create(center,M.TILE);
  const outsideDestination={x:0,z:0};
  let reuseWalkingRecords=true,extendedRideWaypoints=false;
  let randomRoutes=true,profileCursor=0,routineHz=0;
  let optimizedBrain=false,simplifiedBrain=false,terminalGuests=false,activeVisitorProfile=null;
  const brain=Brain.create(Needs,Calendar,()=>{terminalGuests=true;});
  const needsCauses=Brain.flushCauses;
  const routineMetrics={calls:0,flushes:0,deferred:0,...Object.fromEntries(needsCauses.map(cause=>[cause,0]))};
  function appendGuest(g){
   if(optimizedBrain)brain.enable(g,simplifiedBrain);
   guests.push(g);
  }
  const rnd=(lo,hi)=>lo+(hi-lo)*random(),pick=a=>a[Math.min(a.length-1,Math.floor(random()*a.length))];
  function make(root,assignedAge,syntheticWalkIn=false,restored=null){
   const snapshot=restored?.patient;
   let state=restored?.patientId;
   const draw=restored?()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/0x100000000;}:random;
   const range=restored?(lo,hi)=>lo+(hi-lo)*draw():rnd;
   const select=restored?values=>values[Math.floor(draw()*values.length)]:pick;
   const gender=snapshot?.gender==='male'||snapshot?.gender==='female'?snapshot.gender:draw()<.5?'male':'female';
   const age=Number.isFinite(snapshot?.age)&&snapshot.age>=0&&snapshot.age<=120?snapshot.age:
    assignedAge??Math.floor(range(...Balance.arrival.age));
   const access=(snapshot&&Balance.accessibility.find(item=>item.label===snapshot.accessibility))??Balance.accessibilityFor(draw()),accessibility=access.label,mobility=access.mobility;
   const p=center(root),entrance=exitEntrances.get(root),sideArrival=entrance&&entrance.side!=='south';
   const outside=sideArrival?{x:p.x+entrance.dx*7,z:p.z+entrance.dz*7}:{x:p.x,z:syntheticWalkIn?WALK_IN_Z:OUTSIDE};
   const guest={id:restored?.patientId??++serial,name:select(names[gender]),gender,age,accessibility,mobility,shirt:select(shirts),skin:select(skins),hair:select(['#4d392f','#6b4a32','#ad7a42','#2d3037','#ada4a0']),
    x:outside.x,z:outside.z,entranceId:entrance?.id,node:null,target:root,previous:-1,stage:'arriving',inside:false,heading:Math.PI,pace:range(...Balance.arrival.pace),walk:0,
    money:Math.floor(range(...Balance.arrival.money)),rideId:null,lastRide:null,ridesTaken:0,cooldown:0,rideDecisionCooldown:0,recreationCooldown:0,y:0,hunger:range(...Balance.arrival.hunger),thirst:range(...Balance.arrival.thirst),toilet:range(...Balance.arrival.toilet),stamina:range(...Balance.arrival.stamina),mood:range(...Balance.arrival.mood),boredom:0,patience:range(...Balance.arrival.patience),elapsed:0,thought:'excited',thinkIn:range(...Balance.arrival.think),turnWait:0,queueWait:0,fullRide:null,fullRideCooldown:0,shopId:null,shopCooldown:0,visitTime:0,needPace:balance.needPace,criticalFor:0,lastDepartureCheck:0};
   if(!restored)guest.money=Math.floor(guest.money*(getDeveloperTuning()?.visitorStartingMoney??1));
   if(sideArrival)guest.sideReturn=[outside];
   else if(syntheticWalkIn)guest.walkInOutsideZ=WALK_IN_Z;
   // Stable personality variation, independent of gameplay and cosmetic RNG.
   const cleanlinessRoll=(Math.imul(guest.id,2654435761)>>>0)/4294967296;
   Object.assign(guest,profileForAge(age,mobility,guest.pace,draw,tuning,cleanlinessRoll));
   if(restored?.population){
    const known=new Set(SpawnTraits.defaults.map(t=>t.id));
    const flags=Object.freeze(Object.fromEntries(restored.population.flags.filter(id=>known.has(id)).map(id=>[id,true])));
    Object.defineProperty(guest,'spawnTraits',{value:flags,enumerable:true,writable:false,configurable:false});
   }else SpawnTraits.inject(guest);
   guest.patience*=guest.personality.patience;
   if(snapshot){
    for(const field of ['name','pace','money','hunger','thirst','toilet','stamina','mood','boredom',
     'visitTime','ridesTaken','heading','departureReason']){
     if(snapshot[field]!==undefined)guest[field]=snapshot[field];
    }
   }
   if(restored?.population){
    const {ageGroup,accessibility,gender,...saved}=restored.population.patient;
    // These identity classifications are derived from the validated age and access profile.
    Object.assign(guest,saved);
    Object.assign(guest.personality,restored.population.preferences);
   }
   guest.appearance=appearanceFor(guest);
   if(restored?.population)for(const id of restored.population.items)Merchandise.acquire(guest,id,currentWeather);
   // Observe the public thought field only for consumers that subscribe; providers may write it directly.
   if(onThoughtChange){let value=guest.thought;Object.defineProperty(guest,'thought',{enumerable:true,configurable:true,get(){return value},set(next){if(value!==next){value=next;onThoughtChange(guest)}}});onThoughtChange(guest)}
   if(restored)incidents?.init(guest,draw);
   else {incidents?.init(guest);gateAdmission?.quote(guest);}
   return guest;
  }
   // Group arrivals become ordinary visitors at the gate; exterior waypoints never enter the park path graph.
  function unload(v){
   const roots=arrivalRoots();
   if(!roots.length||(!arrivalDemand&&guests.length+v.count>activeCap)||(security&&security.freeCount<v.count))return 0;
   const root=pick(roots),arrivalGroup=arrivalDemand?{admitted:false}:null;
   for(let i=0;i<v.count;i++){
    const family=v.type==='car';
    const age=family?Math.floor(i===0?rnd(24,58):i===1?rnd(24,62):rnd(7,18)):undefined;
    const g=make(root,age);
    g.entranceId=gateAdmission?.main?.descriptor.id;g.groupId=v.id;if(arrivalGroup)g.arrivalGroup=arrivalGroup;g.arrivalType=v.type;g.family=family;g.external=v.walk.map(p=>({...p}));g.externalIndex=0;g.externalDelay=i*.48;
    g.x=g.external[0].x+(i%2?.28:-.28);g.z=g.external[0].z;g.stage='arriving';g.target=root;
    if(family){
     let group=families.get(v.id);
     if(!group)families.set(v.id,group=new Set());
     group.add(g);
    }
    if(security){security.reserve(g,v,OUTSIDE)}else if(family)g.returnWalk=v.walk.slice().reverse().map(p=>({...p}));appendGuest(g);
   }
   if(v.type==='car')carGroups.set(v.id,v.count);
   return v.count;
  }
  const pendingConfiguration=new Set();
  const configuration={
   watch:build=>pendingConfiguration.add(build),
   configurationIssue:rides.configurationIssue,
   refreshFleet:rides.refreshFleet,
   effectiveSetting:rides.effectiveFleetSetting,
   idle(build){
    const key=M.ownerKey(build);
    const ride=rides.rides.get(key),shop=shops.shops.get(key);
    if(ride?.build===build)return ride.phase!=='running'&&!ride.evacuating&&!ride.riders.length&&!ride.queue.length&&!ride.exiting.length;
    if(shop?.build===build&&shop.def.indoor)return !shop.indoorGuests.length&&!shop.line.length&&!shop.departing.length;
    return null;
   }
  };
  function updateNetwork(builds,scope=null,measure=(_key,fn)=>fn(),park=null){
   pendingConfiguration.clear();
   for(const build of builds)if(build.pendingConfiguration)configuration.watch(build);
   if(scope?.graph!==false){net=measure('graph',()=>graph(builds));if(moveHz)cadence.resetPresentation();wasteRevision++;groundMess.sync(net);incidents?.sync(net);if(cleanliness)measure('cleanliness',()=>cleanliness.syncCoverage(net));gateAdmission?.syncAccess(net);}
   else if(scope?.facilities!==false)net={...net}; // refresh walking waypoint cache identity on facility changes
   if(scope?.scenery!==false)measure('scenery',()=>sceneryInfluence.rebuild(builds));
   if(scope?.facilities!==false)measure('facilities',()=>{facilities.sync(builds,net,park,scope);net.preciseWaypoints=walking.preciseNodes(net,facilities.all())});
   if(scope?.graph!==false||scope?.facilities!==false)measure('binAccess',()=>bins.sync(builds,net));
   restorePatients();
  }
  function canRemove(builds,b){
   if(facilities.protects(b,null,{builds}))return false;if(!isPath(b)||!guests.length)return true;
   const n=graph(builds.filter(o=>o!==b));
   return !facilities.protects(b,n)&&guests.every(g=>g.stage==='outside'||g.stage==='gone'||((g.node===null||n.distance[g.node]>=0)&&(g.target===null||n.distance[g.target]>=0)));
  }
  // Validate an entire proposed deletion against the final network once.
  // Do not mutate guests, facilities, rides or the original park during planning.
  function canRemoveBatch(builds,removed){
   const cut=new Set(removed),remaining=builds.filter(b=>!cut.has(b));
   const n=removed.some(isPath)?graph(remaining):null;
   if(facilities.protectsBatch(builds,removed,n))return false;
   if(!n)return true;
   return guests.every(g=>g.stage==='outside'||g.stage==='gone'||((g.node===null||n.distance[g.node]>=0)&&(g.target===null||n.distance[g.target]>=0)));
  }
  // Explicit finite caps remain for isolated legacy/test simulations only.
  function setCap(n){if(!arrivalDemand&&Number.isFinite(cap))activeCap=Math.max(1,Math.min(cap,n))}
  // Explicit arrivals use ordinary guest creation and gate routing. The optional
  // ceiling applies only to this call; normal traffic retains its usual cap.
  function spawnGuests(count,ceiling=Number.isFinite(activeCap)?activeCap:guests.length+count){
   if(!Number.isSafeInteger(count)||count<=0||!Number.isSafeInteger(ceiling)||ceiling<=0||(!parkOpen()&&!gateAdmission?.main)||!net.roots.length)return 0;
   const n=Math.max(0,Math.min(count,ceiling-guests.length));
   const direct=gateAdmission?.main&&!parkOpen();
   for(let i=0;i<n;i++){
    const root=pick(net.roots),g=make(root,undefined,true);
    if(direct){
     Object.assign(g,center(root),{stage:'wandering',inside:true,node:root,target:null,thinkIn:0});
     arrivals++;onGateCrossing(true);
    }
    appendGuest(g);
   }
   return n;
  }
  // Rehydrate after the public graph and medical cases exist. Ordinary managed
  // activities reacquire claims via the existing providers, not stale object references.
  function restorePopulation(rows){
   const Population=typeof ParkPopulationSave!=='undefined'?ParkPopulationSave:require('../../persistence/population.js');
   const used=new Set(guests.map(g=>g.id));
   for(const row of rows){
    const data=Population.guest(row),node=data.position[0];
    if(used.has(data.id)||!net.paths.has(node))continue;
    serial=Math.max(serial,data.id);used.add(data.id);
    const g=make(node,undefined,true,{patientId:data.id,patient:data.patient,population:data});
    Population.pose(g,data.position);
    Object.assign(g,{inside:true,stage:'wandering',entranceDecision:'admitted'});
    appendGuest(g);
   }
  }
  const activities=createActivityPlanner();
  const {setRideOpen,previewDecision,recreationPolicy,tryUrgent,tryRecovery,tryWeatherPurchase}=Builtins.install({activities,rides,shops,carnival,rest,guests:()=>guests,
   chooseNext,onPayment,random,Needs,Model:M,recreationChannels,getDecisions:()=>tuning.decisions,getUrgency:()=>tuning.urgency,getMechanics:()=>activeMechanics});
  activities.register(waste.provider);
  if(medical)activities.register(medical.activity);
  activities.register(sickness.activity);
  // Queue forecasts are hypothetical and independent of gate connectivity, availability and RNG.
  function queueRideOptions(){return Object.entries(M.items).filter(([id,item])=>item.ride&&item.ports&&item.ride.operational!==false&&!id.endsWith('_legacy')).map(([id,item])=>({id,name:item.name}))}
  function previewQueue(age,rideId,wait,raw=tuning){
   const def=M.items[rideId]?.ride;if(!def||!M.items[rideId].ports)return null;
   const settings=Balance.normalizeTuning(raw),profile=profileForAge(age,'walking',2,()=>.5,settings);
   const [lo,hi]=Balance.arrival.patience,guest={...profile,patience:(lo+hi)/2*profile.personality.patience};
   const threshold=QueuePatience.tolerance(guest,def,settings.queue,getDeveloperTuning()?.rideQueuePatience??1);
   return {ageGroup:profile.ageGroup,appeal:QueuePatience.appeal(guest,def),threshold,probability:QueuePatience.probability(Math.max(0,wait),threshold)};
  }
  function previewVisitor(scenario,raw=tuning){return prepareVisitorPreview(raw)(scenario)}
  // Prepared read-only preview: only the caller-owned RNG is used.
  function prepareVisitorPreview(raw=tuning){
   const settings=Balance.normalizeTuning(raw);
   return (scenario,random=()=>.5,rideId=null,wait=0)=>{
    const node=net.roots[0];if(node===undefined)return null;
    const age=Number.isFinite(scenario.age)?scenario.age:35,mobility=scenario.mobility??'walking';
    const g={...center(node),node,target:null,stage:'wandering',inside:true,visitTime:0,cooldown:0,shopCooldown:0,rideDecisionCooldown:0,recreationCooldown:0,carnivalCooldown:0,age,mobility,gender:scenario.gender??'female',money:scenario.money??40,hunger:scenario.hunger??25,thirst:scenario.thirst??30,toilet:scenario.toilet??15,stamina:scenario.stamina??85,mood:scenario.mood??85,...profileForAge(age,mobility,2,random,settings)};
    const result={guest:g,...previewDecision(g,settings.decisions,settings.urgency)};
    if(rideId){const def=M.items[rideId]?.ride;if(def&&M.items[rideId].ports){const [lo,hi]=Balance.arrival.patience;g.patience=(lo+(hi-lo)*random())*g.personality.patience*(scenario.patienceMultiplier??1);const threshold=QueuePatience.tolerance(g,def,settings.queue,getDeveloperTuning()?.rideQueuePatience??1);result.queue={threshold,probability:QueuePatience.probability(Math.max(0,wait),threshold)}}}
    return result;
   };
  }

  function publicRoute(g){
   if(g.stage==='leaving')return net.next;
   const active=activities.forStage(g.stage);
   return active?.headingStage===g.stage?active.publicRoute?.(g,reuseWalkingRecords):null;
  }
  // Experimental decision checkpoints only: retain every physical tile arrival,
  // live ride eligibility and the same deterministic shortest-route choice.
  function continueStraightRide(g){
   if(g.stage!=='headingRide'||!g.inside||g.departureReason||g.waste||g.rainwearPending||g.rainwearTrip||
    g.external||g.screening||pendingMedical?.guest===g||incidents?.held(g)||!parkOpen()||
    g.previous==null||g.node==null||net.distance[g.node]===0||net.preciseWaypoints?.has(g.node))return false;
   const threshold=Math.min(85,balance.criticalThreshold-2);
   if(g.hunger>=threshold||g.thirst>=threshold||g.toilet>=threshold)return false;
   const ride=rides.rides.get(g.rideId),route=ride?.route;
   if(!route||g.node===ride.entryKey||!(route[g.node]>=0))return false;
   const next=RouteChoice.choose(route,g.node,g.id,randomRoutes);
   if(!(next>=0)||!net.paths.has(next))return false;
   const a=M.tilePosition(g.previous),b=M.tilePosition(g.node),c=M.tilePosition(next);
   const dx=b.x-a.x,dz=b.z-a.z;
   if(Math.abs(dx)+Math.abs(dz)!==1||c.x-b.x!==dx||c.z-b.z!==dz||(dx?b.x:b.z)%5===0)return false;
   if(!rides.canApproach(g,ride))return false;
   g.target=next;
   activeMechanics?.count('visitor.straight-ride-waypoints-skipped');
   return true;
  }
  function continueSimplified(g){
   if(!g.brain.simple||!g.inside||g.stage===Medical.stage||incidents?.held(g)||pendingMedical?.guest===g)return false;
   const b=g.brain;
   if(g.stage==='wandering'&&!g.departureReason&&!b.reconsider&&!b.activityEnded){
    wander(g);
   }else{
    if(g.departureReason&&g.stage!=='leaving'||b.reconsider||
       !b.route||b.routeNetwork!==net||!(b.route[g.node]>=0))return false;
    const next=RouteChoice.choose(b.route,g.node,g.id,randomRoutes);
    if(!(next>=0)||!net.paths.has(next))return false;
    g.target=next;
   }
   activeVisitorProfile?.count('simplifiedWaypointsAvoided',1);
   return true;
  }
  function validateSimplified(g,activity,open){
   const b=g.brain;
   if(!b.validate)return;
   activeVisitorProfile?.count('simplifiedDestinationChecks',1);
   const route=g.stage==='leaving'?net.next:
    open&&activity?.canContinue?.(g)?activity.publicRoute?.(g,true):null;
   brain.cacheRoute(g,route?.[g.node]>=0?route:null,net);
  }
  function chooseNext(g){
   if(g.stage===Medical.stage||incidents?.held(g))return;
   const decisionMark=activeMechanics?.mark();
   const simplifiedMark=simplifiedBrain?activeVisitorProfile?.mark():null;
   if(simplifiedBrain){
    if(!g.brain.reconsider)activeVisitorProfile?.count('simplifiedImmediateUpdates',1);
    g.brain.reconsider=false;g.brain.activityEnded=false;
   }
   try{
   if(pendingMedical?.guest===g){
    const {severity}=pendingMedical;pendingMedical=null;
    if(parkOpen()&&!g.departureReason&&medical.register(g,{source:{type:'debug'},severity}))return;
   }
   // Decisions use needs accrued through the current movement step.
   if(optimizedBrain&&!simplifiedBrain)brain.flush(g,'decision');
   else if(routineHz&&g.routineNeeds?.elapsed>0)Needs.flushRoutine(g);
   activeMechanics?.count('visitor.node-decisions');
   chooseNextBase(g);
   // Only replace a canonical next hop chosen by a public route. Never change
   // wandering, service-owned targets, or a segment already being traversed.
   if(!(g.target>=0)||g.target===null)return;
   const activity=simplifiedBrain?activities.forStage(g.stage):null;
   const route=simplifiedBrain?
    (g.stage==='leaving'?net.next:activity?.canContinue&&activity.publicRoute?.(g,true)):
    randomRoutes?publicRoute(g):null;
   if(route&&route[g.node]===g.target){
    if(simplifiedBrain)brain.cacheRoute(g,route,net);
    if(randomRoutes)g.target=RouteChoice.choose(route,g.node,g.id);
   }
   }finally{
    activeMechanics?.end('visitor.node-decision-time',decisionMark);
    activeVisitorProfile?.end('simplifiedBrain',simplifiedMark);
   }
  }
  function chooseNextBase(g){
   // Keep walking until the short post-ride timer expires; departure takes priority.
   if(g.sicknessPending&&g.stage==='wandering'&&!g.departureReason){wander(g);return;}
   if(g.waste)waste.onPath(g);
   const recoveringHere=g.stage==='wandering'&&g.needRecovery&&!g.needRecovery.exhausted&&g.visitTime<g.needRecovery.until&&g.needRecovery.attempts<balance.recoveryAttempts&&recoveryRelevant(g,balance);
   if(parkOpen()&&!recoveringHere&&!waste.isEating(g)&&(g.rainwearPending||g.rainwearTrip)&&tryWeatherPurchase(g))return;
   const active=activities.forStage(g.stage);
   if(active?.headingStage===g.stage&&(!parkOpen()||active.advance?.(g)))return;
   if(g.stage==='leaving'){
    if(!(net.distance[g.node]>=0)){blockedDepartures.add(g);return}
    blockedDepartures.delete(g);
    if(net.distance[g.node]===0){g.stage='outside';if(g.inside){if(optimizedBrain)brain.leave(g);g.inside=false;delete g.waste;onGateCrossing(false)}g.target=null;const exit=exitEntrances.get(g.node);
    if((g.securityReturn||g.returnWalk)&&exit===M.MAP.entrances[0]){g.external=g.securityReturn??g.returnWalk;g.externalIndex=0}
    else if(security&&exit===M.MAP.entrances[0]&&g.walkInOutsideZ===undefined){g.external=security.exitRoute(outsideZ(g),g.id);g.externalIndex=0}
    else if(exit&&exit.side!=='south'){const p=center(g.node);g.external=[{x:p.x+exit.dx*7,z:p.z+exit.dz*7}];g.externalIndex=0}
    return}g.target=net.next[g.node];return}
   if(parkOpen()&&g.stage==='wandering'&&waste.beginPending(g,rest))return;
   if(parkOpen()&&g.stage==='wandering'&&!waste.isEating(g)&&recoveryAtNode(g,tryRecovery,balance))return;
   if(parkOpen()&&!waste.isEating(g)&&activities.seek(g,active?.skipPrioritiesThrough,activeMechanics))return;
   wander(g);
  }
  function wander(g){
   const options=reuseWalkingRecords?net.reachableNeighbors(g.node):net.neighbors(g.node).filter(n=>net.distance[n]>=0);
   if(reuseWalkingRecords){
    // Identical ordered choices and one RNG draw, including an empty list.
    // Exclude the previous node by index instead of allocating a second list.
    const skip=options.length>1?options.indexOf(g.previous):-1;
    const count=options.length-(skip>=0?1:0);
    const index=Math.min(count-1,Math.floor(random()*count));
    g.target=options[index+(skip>=0&&index>=skip?1:0)]??null;
   }else{
    const preferred=options.filter(n=>n!==g.previous);
    g.target=pick(preferred.length?preferred:options)??null;
   }
   // Tile zero is a valid node.
   if(g.target===null&&options.includes(0))g.target=0;
   if(g.target===null)g.turnWait=.5;
  }
  function thought(g){
   const priceThought=Needs.priceThought(g);if(priceThought)return priceThought;
   const entertainmentThought=g.entertainmentFeedback&&Needs.entertainmentThought(g);if(entertainmentThought)return entertainmentThought;
   const activityThought=activities.thought(g);
   if(activityThought)return activityThought;
   if(g.stage==='leaving'||g.stage==='outside')return g.hunger>84?'hungry':g.thirst>84?'thirsty':g.toilet>84?'toilet':'leaving';
   // Strict comparisons preserve the original stable-sort tie priority.
   const tired=100-g.stamina;
   if(Number.isNaN(g.hunger)||Number.isNaN(g.thirst)||Number.isNaN(g.toilet)||Number.isNaN(tired)){
    const needs=[['hungry',g.hunger],['thirsty',g.thirst],['toilet',g.toilet],['tired',tired]];
    needs.sort((a,b)=>b[1]-a[1]);if(needs[0][1]>72)return needs[0][0];
   }else{
    let need='hungry',severity=g.hunger;
    if(g.thirst>severity){need='thirsty';severity=g.thirst}
    if(g.toilet>severity){need='toilet';severity=g.toilet}
    if(tired>severity){need='tired';severity=tired}
    if(severity>72)return need;
   }
   if(g.boredom>55)return 'bored';if(g.mood<35)return 'unhappy';return g.elapsed<6?'excited':'curious';
  }
  // External activity providers retain exact centers unless they opt into public-path spread.
  const spreadWalking=g=>g.stage==='wandering'||g.stage==='leaving'||activities.forStage(g.stage)?.spreadPublicPath===true;
  const cadence=Frequency.create({advance:(g,p,d)=>Movement.walkDistance(g,p,d,.0001),pace:Needs.walkingPace});
  let moveHz=0,movementSession=false,profileWalking=false,movementSampleCursor=0;
  function move(g,dt){
   const eligible=moveHz>0&&g.stage==='wandering'&&g.inside&&g.target>=0&&g.target!==null&&
    !g.external&&!g.screening&&!g.departureReason&&net.paths.has(g.target);
   if(moveHz&&g.stage==='wandering'&&g.target!==null&&g.target>=0&&!net.paths.has(g.target)){
    cadence.invalidate(g);g.target=null;return;
   }
   let destination;
   if(g.externalDelay>0){g.externalDelay-=dt;return}
   if(security?.stationary(g))return;
   if(g.screening)security.started(g);
   if(g.external&&g.externalIndex<g.external.length)destination=g.external[g.externalIndex];
   else if(g.stage==='outside'){
    if(reuseWalkingRecords&&!movementSession){
     // Original movement consumes the point synchronously.
     outsideDestination.x=g.x;outsideDestination.z=outsideZ(g);destination=outsideDestination;
    }else destination={x:g.x,z:outsideZ(g)};
   }
   else if(g.target!==null&&g.target>=0)destination=walking.destination(g,net,spreadWalking(g),reuseWalkingRecords);
   else {if(movementSession)cadence.invalidate(g);return;}
   // Exterior bridge height is independent of public path walking cadence.
   const elevated=!!g.external&&(destination.y!==undefined||g.y>0);
   const beforeDistance=elevated?Math.hypot(destination.x-g.x,destination.z-g.z):0;
   const result=movementSession?cadence.walk(g,destination,dt,eligible,net.paths):
    (Movement.walk(g,destination,dt,.0001)?Frequency.arrived:0);
   if(elevated){
    const y=destination.y??0,remaining=Math.hypot(destination.x-g.x,destination.z-g.z);
    g.y=result===Frequency.arrived||beforeDistance<.0001?y:g.y+(y-g.y)*Math.max(0,Math.min(1,1-remaining/beforeDistance));
   }
   if(profileWalking&&result!==Frequency.skipped)cadence.metrics.updates++;
   if(result!==Frequency.arrived)return;
   if(g.external&&g.externalIndex<g.external.length){g.externalIndex++;if(g.externalIndex<g.external.length)return;g.external=null;if(g.stage==='outside'){recordDeparture(g);return}if(g.screening)security.arrive(g);return}
   if(g.stage==='outside'){recordDeparture(g);return}
   const admitting=g.stage==='arriving';
   if(admitting){
    if(gateAdmission&&!gateAdmission.admit(g,parkOpen())){g.stage='outside';g.target=null;g.thought='leaving';g.external=security?.cancel(g)??g.securityReturn??g.returnWalk??g.sideReturn??null;g.externalIndex=0;return}
    if(g.screening)security.release(g);
    g.stage='wandering';g.inside=true;arrivals++;if(g.arrivalGroup){transport?.recordAdmission(g.arrivalGroup);delete g.arrivalGroup}onGateCrossing(true);if(!parkOpen())g.departureReason='parkClosed'}
   if(g.departureReason&&g.stage==='wandering')g.stage='leaving';
   walking.arrived(g,reuseWalkingRecords);g.previous=g.node;g.node=g.target;g.target=null;
   if(admitting&&entertainment){
    g.entertainmentEntrance=g.node;
    if(entertainersActive&&!simplifiedBrain)entertainment.observeDue(g,encounterMinute(),true,departureInterval(g,true,balance));
   }
   if(simplifiedBrain){
    if(admitting||!continueSimplified(g))chooseNext(g);
   }else if(!extendedRideWaypoints||!continueStraightRide(g))chooseNext(g);
  }
  function recordDeparture(g){
   sickness.cancel(g);
   if(!optimizedBrain)Needs.flushRoutine(g);
   g.stage='gone';
   if(g.entranceDecision==='unaffordable'||g.entranceDecision==='closed'||g.entranceDecision==='abandoned')return;
   departures++;departureMood+=g.mood;
   const reason=g.departureReason??'visitComplete';
   departureReasons[reason]=(departureReasons[reason]||0)+1;
   lastDeparture={id:g.id,reason,mood:Math.round(g.mood),visitSeconds:Math.round(g.visitTime)};
   if(Number.isFinite(g.visitTime)&&g.visitTime>0){visitDurationSum+=g.visitTime;visitDurationSamples++;onVisitorDeparture?.(g.mood)}
  }
  function checkDeparture(g,dt,open,activity){
   // Skip interval selection before the shortest possible decision interval.
   // Keep critical duration and immediate closing/service flushes unchanged.
   const elapsed=g.visitTime+dt-g.lastDepartureCheck+1e-6;
   const earliest=!routineHz||elapsed>=balance.checkSeconds;
   if(routineHz&&g.routineNeeds?.elapsed>0&&(!open||g.departureReason||earliest&&elapsed>=departureInterval(g,open,balance)))Needs.flushRoutine(g);
   g.visitTime+=dt;
   const need=criticalNeed(g,balance.criticalThreshold);
   if(!routineHz||need||g.criticalNeed!==null||g.criticalFor!==0){g.criticalFor=need?(g.criticalNeed===need?g.criticalFor:0)+dt:0;g.criticalNeed=need;}
   if(g.stage==='leaving'||g.departureReason||!earliest)return;
   if(g.visitTime-g.lastDepartureCheck+1e-6<departureInterval(g,open,balance))return;
   g.lastDepartureCheck=g.visitTime;
   const service=activity?.departureService?.(g)??null;
   const recovery=recoveryStatus(g,service,open&&parkOpen(),balance);
   g.departureReason=departureDecision(g,service,open,random,balance,recovery);
  }
  function trackDirt(g,drain,dt,probe){
   if(drain<=0){g.dirtyExposure=0;return;}
   const minutes=Calendar.toParkMinutes(dt);
   if(probe){probe.count('visitor.cleanliness-positive');probe.count('visitor.cleanliness-loss',drain*minutes);}
   g.dirtyExposure=(g.dirtyExposure??0)+minutes;
   if(g.dirtyExposure>=2){
    Needs.rememberWithCooldown(g,{kind:'dirtySurroundings',subject:'rubbish nearby'});
    g.dirtyExposure=0;
   }
  }

  function checkBrainDeparture(g,dt,open,activity,brainDue,nearCritical){
   const b=brain.visit(g);
   // Reuse the pre-integration critical guard and recheck after a needs
   // update, rather than comparing three needs twice on ordinary steps.
   if(g.criticalNeed||nearCritical||brainDue){
    const need=criticalNeed(g,balance.criticalThreshold);
    if(need||g.criticalNeed){g.criticalFor=need?(g.criticalNeed===need?g.criticalFor:0)+dt:0;g.criticalNeed=need;}
   }
   if(g.departureReason||g.stage==='leaving')return;
   // Ordinary checks share the existing 5 Hz cadence. Critical needs,
   // exhausted budgets and closure retain their immediate eligibility path.
   if(!brainDue&&!g.criticalNeed&&open&&g.money>0)return;
   if(!brain.departureDue(g,b,open))return;
   const visit=g.visitTime,elapsed=visit-g.lastDepartureCheck;
   if(elapsed+1e-6<balance.checkSeconds){
    brain.scheduleDeparture(b,balance.checkSeconds-elapsed);
    return;
   }
   brain.flush(g,'departure');
   const interval=departureInterval(g,open,balance);
   if(elapsed+1e-6<interval){
    brain.scheduleDeparture(b,Math.min(interval-elapsed,balance.maxVisit-visit),
     g.mood>=balance.veryHappyMood?balance.veryHappyMood:balance.happyMood);
    return;
   }
   g.lastDepartureCheck=visit;brain.scheduleDeparture(b,balance.checkSeconds);
   const service=activity?.departureService?.(g)??null;
   const recovery=recoveryStatus(g,service,open&&parkOpen(),balance);
   g.departureReason=departureDecision(g,service,open,random,balance,recovery);
  }

  function sampleSimplifiedNeeds(g,profile,rainActive,visitorTuning){
   const dt=brain.sampleElapsed(g);
   if(profile===null||dt<=0)return;
   const exposure=environmentExposure.update(g,true);
   const scenery=environmentExposure.sceneryRate(g,profile,exposure);
   const drain=environmentExposure.cleanlinessRate(g,profile,exposure);
   const rain=rainActive?Needs.environmentRate('rain',g,profile):0;
   Needs.tick(g,dt,profile,scenery,Calendar.toParkMinutes(dt)*(drain+rain),null,undefined,undefined,null,visitorTuning);
   if(drain>0)Needs.rememberWithCooldown(g,{kind:'dirtySurroundings',subject:'rubbish nearby'});
  }

  function considerSimplifiedDeparture(g,open,activity){
   if(g.departureReason||g.stage==='leaving')return;
   const mark=activeVisitorProfile?.mark(),visit=g.visitTime;
   const need=criticalNeed(g,balance.criticalThreshold);
   g.criticalFor=need&&need===g.criticalNeed?g.criticalFor+visit-g.lastDepartureCheck:0;
   g.criticalNeed=need;g.lastDepartureCheck=visit;
   const service=activity?.departureService?.(g)??null;
   const recovery=recoveryStatus(g,service,open,balance);
   g.departureReason=departureDecision(g,service,gateAdmission?true:open,random,balance,recovery);
   activeVisitorProfile?.end('simplifiedBrain',mark);
  }

  function step(dt,prof,detailed=false,requestedHz=0,movementHz=0,requestedBrain=false,requestedSimple=false){
   if(!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,.25);
   // A single existing traversal reconciles any pending distance on live switches.
   movementSession=movementHz>0||moveHz>0;
   moveHz=movementHz;
   profileWalking=!!prof;
   if(movementSession||profileWalking)cadence.begin(dt,moveHz,profileWalking);
   if(prof)for(const key in routineMetrics)routineMetrics[key]=0;
   const switchingBrain=optimizedBrain!==requestedBrain||simplifiedBrain!==requestedSimple;
   const leavingBrainMode=optimizedBrain&&switchingBrain;
   if(optimizedBrain||requestedBrain)brain.countWith(prof?routineMetrics:null);
   // Reconcile existing clocks before any providers run under the new mode.
   if(switchingBrain||routineHz!==requestedHz){
    for(const g of guests){
     if(g.routineNeeds){Needs.flushRoutine(g);g.routineNeeds=null;}
     if(leavingBrainMode)brain.disable(g,'switch');
     if(switchingBrain&&requestedBrain)brain.enable(g,requestedSimple);
    }
    optimizedBrain=requestedBrain;simplifiedBrain=requestedSimple;routineHz=requestedHz;
   }
   if(optimizedBrain)brain.begin(dt);
   const visitorTuning=getDeveloperTuning();
   const mechanics=prof?.simulation;
   const capture=prof?.recording?prof:null;
   const populationBefore=capture?guests.length:0,admittedBefore=capture?arrivals:0,departedBefore=capture?departures:0;
   const arrivalMark=prof?.mark();
   demand.advance(dt);
   if(gateAdmission?.tick)gateAdmission.tick(dt,guests.length);
   const open=parkOpen(),closing=gateAdmission?.state==='closing',screeningOpen=open&&!!arrivalRoots().length;
   if(entertainment){
    entertainersActive=open&&entertainment.active();
    entertainment.resetMetrics();
   }
   const rainActive=rainwear.active();if(rainActive){const mark=mechanics?.mark();rainwear.advance(dt);mechanics?.end('visitor.weather-advance',mark);}
   if(security){const mark=mechanics?.mark();security.tick(dt,screeningOpen);mechanics?.end('visitor.screening-advance',mark);}
   if(incidents){const mark=mechanics?.mark();incidents.advance(Calendar.toParkMinutes(dt),open,mechanics);mechanics?.end('visitor.security-advance',mark);}
   let releases=EVACUATION_BATCH;
   if(transport){
    transport.tick(dt,{room:arrivalDemand?Infinity:Math.max(0,activeCap-guests.length),admissionRoom:security?.freeCount??Infinity,gate:screeningOpen,
     unload,groupPresent:id=>carGroups.has(id)});
   }
   else {const roots=arrivalRoots();spawnClock=open?spawnClock+dt:0;if(open&&roots.length&&guests.length<activeCap&&spawnClock+1e-9>=walkInInterval){spawnClock=0;appendGuest(make(pick(roots),undefined,true))}else if(!roots.length)spawnClock=Math.min(spawnClock,walkInInterval);}
   const populationAfterArrivals=capture?guests.length:0;
   prof?.end('visitorArrivals',arrivalMark);
   const activityMark=prof?.mark();sickness.advance(dt);activities.tick(dt,open,mechanics);
   if(pendingConfiguration.size)for(const build of pendingConfiguration){
    if(M.configuration.advance(build,configuration))pendingConfiguration.delete(build);
   }
   prof?.end('activities',activityMark);
   if(simplifiedBrain){
    const mark=activeVisitorProfile?.mark();
    const {pending,maxDelay}=brain.schedule();
    prof?.peak?.('simplifiedPending',pending);
    prof?.peak?.('simplifiedMaxDelay',maxDelay);
    activeVisitorProfile?.end('simplifiedBrain',mark);
   }
   const {pings,nodes,failedDeposits,placementAttempts}=waste.metrics;
   const loopMark=prof?.mark(),detailProf=detailed===true?prof:null,sampleOffset=detailProf?profileCursor++&31:-1;
   const sampleOffsetForMovement=prof?(movementSampleCursor++&31):-1;
   let processed=0,sampled=0,movementAttempts=0;
   for(const g of guests){
    // Rotating 1-in-32 sample; never uses simulation RNG or changes order.
    const detail=detailProf&&((processed&31)===sampleOffset)?detailProf:null;
    if(prof)processed++;
    let detailMark=detail?.mark();if(detail)sampled++;
    const stage=g.stage;
    if(optimizedBrain){
     brain.enter(g);
     if(stage==='gone')continue;
    }else{
     if(g.cooldown!==0)g.cooldown=Math.max(0,g.cooldown-dt);
     if(g.rideDecisionCooldown>0)g.rideDecisionCooldown=Math.max(0,g.rideDecisionCooldown-dt);
     if(g.recreationCooldown>0)g.recreationCooldown=Math.max(0,g.recreationCooldown-dt);
     if(g.fullRideCooldown!==0)g.fullRideCooldown=Math.max(0,g.fullRideCooldown-dt);
     if(g.shopCooldown!==0)g.shopCooldown=Math.max(0,g.shopCooldown-dt);
     if(g.carnivalCooldown>0)g.carnivalCooldown=Math.max(0,g.carnivalCooldown-dt);
    }
    let activity=activities.forStage(stage);
    let brainDue=!simplifiedBrain||g.brain.routineDue,nearCritical=true;
    const needsProfile=brainDue?
     (g.screening?(security.stationary(g)?'waiting':'walking'):activity?activity.needsProfile?.(g)??null:stage==='wandering'?'walking':null):null;
    detail?.end('visitorTimers',detailMark);detailMark=detail?.mark();
    const probe=mechanics?.sampleVisitor(processed-1)?mechanics:null;
    let probeMark;
    if(g.securityDiscomfort){probeMark=probe?.mark();incidents?.updateComfort(g);probe?.end('visitor.security-comfort',probeMark);}
    probeMark=probe?.mark();
    if(simplifiedBrain){
     const b=g.brain;
     if(brainDue||b.validate){
      const mark=activeVisitorProfile?.mark();
      if(brainDue){
       b.routineDue=false;b.reconsider=stage==='wandering';
       sampleSimplifiedNeeds(g,needsProfile,rainActive,visitorTuning);
       if(needsProfile!==null&&prof)routineMetrics.calls++;
       activeVisitorProfile?.count('simplifiedIntelligenceUpdates',1);
      }
      validateSimplified(g,activity,open);
      activeVisitorProfile?.end('simplifiedBrain',mark);
     }
    }else if(optimizedBrain){
     const rates=needsProfile===null?null:environmentExposure.brainRates(g,needsProfile,rainActive?currentWeather:null,Needs.environmentRate,Calendar.toParkMinutes);
     probe?.end('visitor.environment',probeMark);
     if(probe&&rates?.brainScenery>0)probe.count('visitor.scenery-positive');
     if(probe&&rates?.brainRain>0)probe.count('visitor.weather-loss',rates.brainRain*Calendar.toParkMinutes(dt));
     probeMark=probe?.mark();
     const drain=rates?.brainDrain??0;
     if((drain>0||g.brain.dirtySince!==null)&&brain.dirtyExposure(g,drain>0))Needs.rememberWithCooldown(g,{kind:'dirtySurroundings',subject:'rubbish nearby'});
     if(probe&&drain>0){probe.count('visitor.cleanliness-positive');probe.count('visitor.cleanliness-loss',drain*Calendar.toParkMinutes(dt));}
     probe?.end('visitor.cleanliness',probeMark);
     probeMark=probe?.mark();
     const threshold=balance.criticalThreshold-2;
     nearCritical=needsProfile===null||g.hunger>=threshold||g.thirst>=threshold||g.toilet>=threshold;
     let force=null;
     if(needsProfile!==null){
      if(!open||g.departureReason)force='closing';
      else if(nearCritical)force='critical';
      else if(g.stage===Medical.stage||g.queueEntertainment||g.securityDiscomfort)force='managed';
     }
     brainDue=brain.integrate(g,needsProfile,rates?.brainScenery??0,rates?.brainLoss??0,visitorTuning,force,probe);
     probe?.end('visitor.needs',probeMark);
    }else{
     // Cache physical tile rates; activity eligibility and elapsed effects remain live.
     const exposure=environmentExposure.update(g);
     const rates=routineHz?environmentExposure.routineRates(g,needsProfile,exposure,rainActive,Needs.environmentRate):null;
     const scenery=routineHz?(rates?.routineScenery??0):environmentExposure.sceneryRate(g,needsProfile,exposure);
     probe?.end('visitor.scenery',probeMark);
     if(probe&&scenery>0)probe.count('visitor.scenery-positive');
     probeMark=probe?.mark();
     let environmentLoss=rainActive?(routineHz?(rates?.routineRain??0):Needs.environmentRate('rain',g,needsProfile))*Calendar.toParkMinutes(dt):0;
     probe?.end('visitor.weather',probeMark);
     if(probe&&environmentLoss>0)probe.count('visitor.weather-loss',environmentLoss);
     probeMark=probe?.mark();
     const drain=routineHz?(rates?.routineDrain??0):environmentExposure.cleanlinessRate(g,needsProfile,exposure);
     if(drain>0)environmentLoss+=drain*Calendar.toParkMinutes(dt);
     if(drain>0||g.dirtyExposure)trackDirt(g,drain,dt,probe);
     probe?.end('visitor.cleanliness',probeMark);probeMark=probe?.mark();
     if(routineHz&&needsProfile!==null){
      // Critical need timing remains per-step near the departure threshold.
      const threshold=balance.criticalThreshold-2;
      const urgent=!open||!!g.departureReason||g.hunger>=threshold||g.thirst>=threshold||g.toilet>=threshold;
      Needs.accumulateRoutine(g,dt,routineHz,scenery,urgent,routineMetrics,needsProfile,environmentLoss,visitorTuning);
     }else{
      if(routineHz&&g.routineNeeds?.elapsed>0)Needs.flushRoutine(g);
      if(needsProfile!==null){
       const executionMark=probe?.mark();
       Needs.tick(g,dt,needsProfile,scenery,environmentLoss,null,undefined,undefined,null,visitorTuning);
       probe?.end('visitor.needs-execution',executionMark);
       if(prof)routineMetrics.calls++;
      }
     }
     probe?.end('visitor.needs',probeMark);
    }
    detail?.end('visitorNeeds',detailMark);detailMark=detail?.mark();
    if(g.stage===Medical.stage){
     if(optimizedBrain){brain.visit(g);brain.holdThought(g);}
     else g.visitTime+=dt;
     if(movementSession)cadence.invalidate(g);
     continue;
    }
    if(g.stage==='gone')continue;
    if(g.screening){
     probeMark=probe?.mark();
     const s=g.screening;s.elapsed+=dt;
     if(s.phase==='waiting')s.wait+=dt;
     const need=simplifiedBrain&&!brainDue?g.criticalNeed:criticalNeed(g,balance.criticalThreshold);
     g.criticalFor=need?(g.criticalNeed===need?g.criticalFor:0)+dt:0;g.criticalNeed=need;
     let abandon=false;
     if(screeningOpen&&(!simplifiedBrain||brainDue)&&s.elapsed>=s.nextCheck){
      s.nextCheck=s.elapsed+balance.checkSeconds;
      if(optimizedBrain)brain.flush(g,'departure');
      else if(routineHz&&g.routineNeeds?.elapsed>0)Needs.flushRoutine(g);
      const reason=departureDecision({...g,visitTime:s.elapsed,visitLength:Infinity},null,true,random,balance);
      // Security is a mandatory entry process, not a discretionary ride queue.
      // Keep ordinary departure safeguards, but never roll queue patience here.
      abandon=(s.phase==='approaching'||s.phase==='waiting'||s.phase==='cleared')&&!!reason;
     }
     if(!screeningOpen||abandon){
      g.entranceDecision=screeningOpen?'abandoned':'closed';g.stage='outside';g.target=null;g.thought='leaving';
      g.external=security.cancel(g);g.externalIndex=0;
     }
     probe?.end('visitor.screening',probeMark);
    }
    if(!open&&gateAdmission&&g.stage==='arriving'){
     g.entranceDecision='closed';g.stage='outside';g.target=null;g.thought='leaving';
     g.external=g.external?.slice(0,Math.max(1,g.externalIndex)).reverse()??g.returnWalk??g.sideReturn??null;
     g.externalIndex=0;g.externalDelay=0;
    }
    // Unmarked guests have no security deadline and never enter observation.
    if(incidents&&g.inside&&g.visitTime>=g.securityCheckAt){
     securityContext.queueAttempt=g.stage==='queue'||g.stage==='headingRide'&&g.queueWait>0;
     probeMark=probe?.mark();incidents.observe(g,securityContext,mechanics);probe?.end('visitor.security-observe',probeMark);
    }
    if(g.inside){
     if(rainActive&&open&&(!simplifiedBrain||brainDue)){
      probeMark=probe?.mark();rainwear.check(g);probe?.end('visitor.weather-decision',probeMark);
      if(simplifiedBrain&&g.stage==='headingRide'&&g.rainwearPending)g.brain.reconsider=true;
     }
     if(closing&&!g.departureReason&&releases>0){
      g.departureReason='parkClosed';
      releases--;
     }
     probeMark=probe?.mark();
     if(simplifiedBrain){
      brain.visit(g);
      if(brainDue)considerSimplifiedDeparture(g,open,activity);
     }else if(optimizedBrain)checkBrainDeparture(g,dt,gateAdmission?true:open,activity,brainDue,nearCritical);
     else checkDeparture(g,dt,gateAdmission?true:open,activity);
     probe?.end('visitor.departure',probeMark);
     if(entertainersActive&&!g.departureReason&&(simplifiedBrain?brainDue:g.visitTime+1e-6>=(g.entertainmentNextCheck??0))){
      const walking=g.stage==='wandering'||activity?.headingStage===g.stage;
      probeMark=probe?.mark();
      if(simplifiedBrain)entertainment.observe(g,encounterMinute(),walking);
      else entertainment.observeDue(g,encounterMinute(),walking,departureInterval(g,open,balance));
      probe?.end('visitor.entertainment',probeMark);
     }
     if(g.waste&&(!simplifiedBrain||brainDue)){
      probeMark=probe?.mark();waste.update(g);
      if(g.stage==='wandering'||g.stage==='leaving'||activity?.headingStage===g.stage)waste.onPath(g);
      probe?.end('visitor.waste',probeMark);
     }
    }
    if(g.departureReason){
     activity?.onDeparture?.(g);
     activity=activities.forStage(g.stage);
     if(g.stage==='wandering'||(activity?.headingStage===g.stage&&activity.leavesWhileHeading)){
      g.stage='leaving';g.rideId=null;g.shopId=null;g.thought='leaving';
      if(g.target===null)chooseNext(g);
      activity=activities.forStage(g.stage);
     }
    }
    detail?.end('visitorDeparture',detailMark);
    if(activity&&activity.headingStage!==g.stage){if(optimizedBrain)brain.holdThought(g);if(movementSession)cadence.invalidate(g);continue;}
    detailMark=detail?.mark();
    if(g.stage==='leaving'&&g.target!==null&&!(net.distance[g.target]>=0)){
     g.target=null;blockedDepartures.add(g);
    }
    if(g.stage==='leaving'&&g.target===null&&blockedDepartures.has(g)&&net.distance[g.node]>=0&&releases>0){
     releases--;chooseNext(g);
    }
    if((g.stage==='wandering'||activity?.retryAtNode)&&g.target===null){
     g.turnWait-=dt;
     if(g.turnWait<=0&&(!simplifiedBrain||!continueSimplified(g)))chooseNext(g);
    }
    if(prof)movementAttempts++;
    const movementMark=prof&&(processed&31)===sampleOffsetForMovement?prof.mark():null;
    move(g,dt);
    if(movementMark!==null){prof.end('walkingSample',movementMark);prof.count('walkingTimingSamples',1);}
    detail?.end('visitorMove',detailMark);detailMark=detail?.mark();
    if(simplifiedBrain){
     if(brainDue){
      const mark=activeVisitorProfile?.mark();
      g.thought=thought(g);
      activeVisitorProfile?.end('simplifiedBrain',mark);
     }
    }else if(optimizedBrain){
     // Explicit immediate thoughts and resuming a paused managed thought
     // clock bypass the routine gate; ordinary thoughts share the 5 Hz check.
     if((brainDue||g.brain.thoughtImmediate||g.brain.thoughtHold!==null)&&brain.thoughtDue(g)){
      brain.flush(g,'thought');g.thinkIn=rnd(.9,1.8);g.thought=thought(g);
     }
    }else{
     g.thinkIn-=dt;if(g.thinkIn<=0){if(routineHz&&g.routineNeeds?.elapsed>0)Needs.flushRoutine(g);g.thinkIn=rnd(.9,1.8);g.thought=thought(g)}
    }
    detail?.end('visitorThought',detailMark);
   }
   prof?.end('visitorLoop',loopMark);
   if(mechanics){
    mechanics.count('visitor.waste-pings',waste.metrics.pings-pings);mechanics.count('visitor.waste-nodes',waste.metrics.nodes-nodes);
    mechanics.count('visitor.waste-failed',waste.metrics.failedDeposits-failedDeposits);mechanics.count('visitor.waste-placement',waste.metrics.placementAttempts-placementAttempts);
    if(entertainment){const m=entertainment.metrics;mechanics.count('visitor.entertainment-queries',m.queries);mechanics.count('visitor.entertainment-candidates',m.candidates);mechanics.count('visitor.entertainment-encounters',m.encounters);}
   }
   if(prof){
    prof.count?.('wastePings',waste.metrics.pings-pings);prof.count?.('wasteSearchNodes',waste.metrics.nodes-nodes);
    prof.count?.('wasteFailedDeposits',waste.metrics.failedDeposits-failedDeposits);
    prof.count?.('groundMessAttempts',waste.metrics.placementAttempts-placementAttempts);
   }
   const cleanupMark=prof?.mark();
   const populationBeforeCleanup=capture?guests.length:0;
   // Only terminal transitions trigger ordered compaction in optimized mode.
   if(optimizedBrain?terminalGuests:guests.some(g=>g.stage==='gone'))guests=guests.filter(g=>{
    if(g.stage!=='gone')return true;
    if(optimizedBrain)brain.disable(g,'removal');
    else if(routineHz&&g.routineNeeds?.elapsed>0)Needs.flushRoutine(g);
    blockedDepartures.delete(g);sickness.cancel(g);
    if(pendingMedical?.guest===g)pendingMedical=null;
    security?.release(g);incidents?.removeGuest(g);
    if(g.family){
     const members=families.get(g.groupId);members?.delete(g);
     if(!members?.size)families.delete(g.groupId);
    }
    if(g.arrivalType==='car'&&carGroups.has(g.groupId)){
     const remaining=carGroups.get(g.groupId)-1;
     if(remaining>0)carGroups.set(g.groupId,remaining);
     else carGroups.delete(g.groupId);
    }
    onVisitorRemoved?.(g);
    return false;
   });
   terminalGuests=false;
   if(optimizedBrain||leavingBrainMode)brain.end();
   prof?.end('visitorCleanup',cleanupMark);
   if(capture){
    const added=populationAfterArrivals-populationBefore,removed=populationBeforeCleanup-guests.length;
    capture.count('visitorsAdded',added);capture.count('visitorsRemoved',removed);
    capture.count('visitorArrivals',arrivals-admittedBefore);capture.count('visitorDepartures',departures-departedBefore);
    if(added)mechanics?.count('visitor.population-added',added);
    if(removed)mechanics?.count('visitor.population-removed',removed);
   }
   if(prof?.count){
    const m=cadence.metrics;
    prof.count('movementAttempts',movementAttempts);
    prof.count('movementUpdates',m.updates);prof.count('movementDeferred',m.deferred);
    const eligible=moveHz?m.eligible:m.updates;
    prof.count('movementFlushes',m.flushes);prof.count('movementEligibleTime',eligible*m.seconds);
    prof.count('movementEffectiveUpdates',eligible-m.deferred);
   }
   if(prof?.count&&entertainment){
    const m=entertainment.metrics;prof.count('entertainmentQueries',m.queries);prof.count('entertainmentEncounters',m.encounters);prof.count('entertainmentCandidates',m.candidates);
   }
   if(capture&&(optimizedBrain||routineMetrics.switch))for(const cause of needsCauses){
    capture.count('visitorNeeds_'+cause,routineMetrics[cause]);
   }
   prof?.count?.('visitorSteps',1);prof?.count?.('visitorUpdates',processed);prof?.count?.('visitorSampledPeople',sampled);prof?.count?.('visitorNeedsCalls',routineMetrics.calls);prof?.count?.('visitorNeedsFlushes',routineMetrics.flushes);prof?.count?.('visitorNeedsDeferred',routineMetrics.deferred);
  }
  function tick(dt,prof,varyRoutes=true,detailed=false,brainMode=0,movementHz=0,astraOptimization=true,straightRideWaypoints=false){
   const requestedSimple=brainMode==='simplified';
   const requestedMovement=requestedSimple?0:Frequency.frequency(movementHz);randomRoutes=varyRoutes!==false;
   const requestedHz=Balance.routineNeedsHz(brainMode);
   if(entertainment&&park)entertainmentMinutes=park.minutes;
   const astraEnabled=astraOptimization!==false;
   extendedRideWaypoints=astraEnabled&&straightRideWaypoints===true;
   const requestedBrain=requestedSimple||astraEnabled&&brainMode==='optimized';
   // The optimized brain owns timestamps independently of waypoint records.
   // Numeric frequencies remain available to existing simulation-only callers.
   reuseWalkingRecords=astraEnabled&&!requestedHz;
   rides.setAstraOptimization?.(astraEnabled);
   shops.setAstraOptimization(astraEnabled);
   activeMechanics=prof?.simulation??null;
   activeVisitorProfile=prof??null;
   const interval=Math.min(dt,1.5);
   try{for(let left=interval;left>1e-6;){
    let slice=Math.min(.1,left);
    if(entertainment?.hasActivity()){
     const untilMidnight=Calendar.toSimulationSeconds(Calendar.MINUTES_PER_DAY-entertainmentMinutes%Calendar.MINUTES_PER_DAY);
     if(untilMidnight<=1e-6)entertainmentMinutes+=Calendar.toParkMinutes(untilMidnight);
     else slice=Math.min(slice,untilMidnight);
    }
    left-=slice;
    // Committed events use the end of this slice before the app advances the frame clock.
    if(utilities&&park)meteredMinute=park.minutes+Calendar.toParkMinutes(interval-left);
    step(slice,prof,detailed,requestedHz,requestedMovement,requestedBrain,requestedSimple);
    if(entertainment)entertainmentMinutes+=Calendar.toParkMinutes(slice);
   }}finally{activeMechanics=null;activeVisitorProfile=null;meteredMinute=undefined}}
  function stats(includeRating=false,includeInsights=false){
   const insights=includeInsights?Insights.create(tuning.ageProfiles):null;
   let inside=0,mood=0,count=0,sum=0;
   for(const g of guests)if(g.inside){inside++;mood+=g.mood;if(insights)insights.observe(g);
    if(includeRating&&g.visitTime>=Rating.rules.minimumVisitSeconds&&Number.isFinite(g.mood)&&g.mood>=0&&g.mood<=100){count++;sum+=g.mood}}
   const result={inside,arrivals,departures,departureReasons:{...departureReasons},lastDeparture:lastDeparture&&{...lastDeparture},finalMood:departures?Math.round(departureMood/departures):null,mood:inside?Math.round(mood/inside):null};
   if(includeRating)result.ratingSample={count,sum};
   if(insights){result.insights=insights.snapshot();result.meanVisitSeconds=visitDurationSamples?visitDurationSum/visitDurationSamples:null;result.visitDurationSamples=visitDurationSamples;result.departureLabels=departureLabels;}
   return result;
  }
  function triggerMedical(guest,severity='minor'){
   if(!medical||!parkOpen())return null;
   const canRequest=g=>g.inside&&g.stage==='wandering'&&!g.departureReason&&
    (medical.eligible(g)||net.distance[g.target]>=0);
   const patient=guest??guests.find(canRequest);
   if(!patient||!guests.includes(patient)||!canRequest(patient))return null;
   if(medical.eligible(patient))return medical.register(patient,{source:{type:'debug'},severity});
   pendingMedical={guest:patient,severity};
   return {guest:patient,pending:true};
  }
  return {medical,sickness,resources:()=>({families:families.size,carGroups:carGroups.size,blockedDepartures:blockedDepartures.size}),restorePopulation,triggerMedical,setWeather,movementPose:cadence.pose,configureMovementPresentation:cadence.configure,resetMovementPresentation:cadence.resetPresentation,get tuning(){return tuning},recreationPolicy,configuration,setTuning,previewVisitor,prepareVisitorPreview,queueRideOptions,previewQueue,registerActivity:activities.register,updateNetwork,canRemove,canRemoveBatch,setRideOpen,setCap,spawnGuests,tick,stats,rides,shops,carnival,transport,security,securityIncidents:incidents,securityResponse,influence,entertainment,facilities,bins,groundMess,thoughtInfo:id=>activities.thoughtInfo(id)??thoughts[id],destinationRoute:g=>routePreview(g,net,activities.forStage(g?.stage)?.route,(key)=>walking.point(g,key,net,spreadWalking(g)),(route,key)=>RouteChoice.choose(route,key,g.id,randomRoutes&&publicRoute(g)===route)),get remainingVisitors(){return guests.length},get blockedDepartures(){return blockedDepartures.size},get arrivals(){return arrivals},get departures(){return departures},get guests(){return guests},get network(){return net}};
 }
 return {create,createActivityPlanner,graph,center,profileForAge,appearanceFor,hairStyles,outfits,isPath,thoughts,destinationRoute,departureDecision,departureInterval,recoveryStatus,recoveryAtNode,visitBalance};
})();
if(typeof module!=='undefined')module.exports=ParkVisitors;
