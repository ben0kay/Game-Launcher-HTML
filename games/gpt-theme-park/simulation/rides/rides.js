'use strict';
// Generic ride lifecycle. Queue progress is a scalar distance along a shared curved lane.
const ParkRides=(()=>{
 const Balance=typeof ParkVisitorBalance!=='undefined'?ParkVisitorBalance:require('../visitors/behaviour-settings.js');
 const Policy=typeof ParkRecreationPolicy!=='undefined'?ParkRecreationPolicy:require('../visitors/recreation-policy.js');
 const Patience=typeof ParkQueuePatience!=='undefined'?ParkQueuePatience:require('../visitors/queue-patience.js');
 const Needs=typeof ParkNeeds!=='undefined'?ParkNeeds:require('../visitors/needs.js');
 const RouteChoice=typeof ParkRouteChoice!=='undefined'?ParkRouteChoice:require('../visitors/route-choice.js');
 const M=typeof ParkModel!=='undefined'?ParkModel:require('../../model.js');
 // Shared ride queue spacing, in world units (half the former 1.55).
 const QUEUE_SPACING=.775;
 const DEFAULT_DISPATCH_DELAY=10;
 const DEFAULT_UNLOAD_INTERVAL=.4;
 const T=typeof ParkTrack!=='undefined'?ParkTrack:require('../tracks/track.js');
 const Fleet=typeof ParkRideFleet!=='undefined'?ParkRideFleet:require('./fleet.js');
 const Motion=typeof ParkRideMotion!=='undefined'?ParkRideMotion:require('./motion.js');
 const {seat,partPose,trackPose,wheelPose,radialWavePose}=Motion;
 const Movement=typeof ParkMovement!=='undefined'?ParkMovement:require('../movement.js');
 const {tileCenter:center}=Movement,{routeMap}=RouteChoice,key=M.tileKey;
 function lane(q){
  const pts=[];let length=0;
  const push=(x,z)=>{const p=pts.at(-1);if(p)length+=Math.hypot(x-p.x,z-p.z);pts.push({x,z,s:length})};
  for(let i=q.chain.length-1;i>=0;i--){const b=q.chain[i],p=center(b),a=center(q.chain[i+1]||q.connection),d=center(q.chain[i-1]||{x:b.x-q.entry.dx,z:b.z-q.entry.dz});
   const A={x:(p.x+a.x)/2,z:(p.z+a.z)/2},B={x:(p.x+d.x)/2,z:(p.z+d.z)/2};
   for(let j=0;j<=12;j++){if(pts.length&&j===0)continue;const t=j/12,u=1-t;push(u*u*A.x+2*u*t*p.x+t*t*B.x,u*u*A.z+2*u*t*p.z+t*t*B.z)}
  }
  return {pts,length};
 }
 function sample(l,s){const a=l.pts;s=Math.max(0,Math.min(l.length,s));let i=1;while(i<a.length-1&&a[i].s<s)i++;const p=a[i-1],q=a[i],t=(s-p.s)/Math.max(.00001,q.s-p.s);return {x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t,heading:Math.atan2(q.x-p.x,q.z-p.z)}}
 function create({random=Math.random,getQueueSettings=()=>Patience.balance,onCompleted=null,utilities=null,utilityMinute,getMechanics,getDeveloperTuning=()=>null}={}){
  let rides=new Map(),net=null,park=null;
  const editing=new WeakSet();
  const schedules=new WeakMap();
  // ASTRA-PERF-02B: transient, occupant-keyed stationary poses. Lane objects
  // are replaced by sync; exact coordinates also detect external pose writes.
  let astraEnabled=true,queuePoses=new WeakMap();
  function setAstraOptimization(enabled){
   if(astraEnabled===enabled)return;
   astraEnabled=enabled;queuePoses=enabled?new WeakMap():null;
  }
  function fleetPlan(r,overrideId,overrideValue){
   const profile=r.def.fleet;
   const setting=(id,key)=>(id===overrideId?overrideValue:r.build.configuration?.[id])??profile[key];
   const requested=setting('fleetCount','count'),passengers=setting('fleetPassengers','passengers');
   const dispatch=setting('fleetDispatch','dispatch'),spacing=setting('fleetSpacing','spacing');
   let schedule;
   if(r.track&&requested>1){
    // Bridge revisions change elevation, while the conservative swept spans
    // deliberately use the same immutable horizontal channel layout.
    const route=r.build.route;
    let variants=schedules.get(route);
    if(!variants)schedules.set(route,variants=new Map());
    if(!variants.has(spacing))variants.set(spacing,Fleet.compile(r.track,r.duration,spacing));
    schedule=variants.get(spacing);
   }
   return {requested,count:Math.min(requested,schedule?.capacity(dispatch,profile.maxCount)??1),passengers,dispatch,spacing,schedule};
  }
  function applyFleet(r){
   if(!r.def.fleet)return;
   const plan=fleetPlan(r),previous=r.fleetPlan;
   if(previous&&previous.requested===plan.requested&&previous.count===plan.count&&previous.dispatch===plan.dispatch&&
    previous.passengers===plan.passengers&&previous.spacing===plan.spacing&&previous.schedule===plan.schedule)return;
   r.fleetPlan=plan;
   r.slots=Fleet.seats(r.def.slots,plan.passengers);
   r.capacity=plan.count*r.slots.length;
   r.physicalCapacity=plan.count*r.def.slots.length;
   r.fleet=plan.count>1?Fleet.create(plan.count,plan.schedule):null;
  }
  function trainPlan(build,def,overrideId,overrideValue){
   const profile=def.trainConfiguration;
   if(!profile)return {circuit:Motion.compileCustomCoaster(build)};
   const setting=(id,key)=>(id===overrideId?overrideValue:build.configuration?.[id])??profile[key];
   const cars=setting('trainCars','cars'),passengers=setting('trainPassengers','passengers');
   const dispatch=setting('fleetDispatch','dispatch');
   const circuit=cars===profile.cars&&passengers===profile.passengers?
    Motion.compileCustomCoaster(build):Motion.compileCustomCoaster(build,{cars,passengersPerCar:passengers});
   return {cars,passengers,dispatch,circuit};
  }
  function certifiedTrain(build,def){
   const plan=trainPlan(build,def);
   if(plan.circuit&&!plan.circuit.clearanceIssue||!def.trainConfiguration)return plan;
   // Retain saved requests after a track edit; use a certified default or close.
   const fallback=Motion.compileCustomCoaster(build),p=def.trainConfiguration;
   if(fallback&&!fallback.clearanceIssue)return {...plan,circuit:fallback,cars:p.cars,passengers:p.passengers};
   return plan;
  }
  function applyTrain(r,plan){
   r.trainPlan=plan;
   r.circuit=r.coasterValid&&plan.circuit&&!plan.circuit.clearanceIssue?plan.circuit:null;
   r.circuitIssue=r.circuit?null:plan.circuit?.clearanceIssue||r.coasterWarning||
    (r.build.coasterRoute?.closed?'Train does not fit the certified circuit or station':'Complete the custom circuit');
   r.slots=r.circuit?.slots??r.def.slots;
   r.capacity=r.circuit?r.slots.length:0;
   r.physicalCapacity=r.circuit?.physicalSlots.length??0;
   r.duration=r.circuit?.duration??r.def.duration;
   r.ready=r.accessReady&&!!r.circuit;
   if(r.ready&&!r.route)r.route=routeMap(net,r.entryKey,r.route);
   if(!r.ready)r.route=null;
  }
  function configurationIssue(build,id,value){
   const r=rides.get(M.ownerKey(build));
   if(r?.build!==build)return null;
   if(r.def.trainConfiguration&&(id==='trainCars'||id==='trainPassengers')){
    if(!r.coasterValid)return 'Complete and validate the circuit before changing the train';
    const plan=trainPlan(build,r.def,id,value);
    if(!plan.circuit||plan.circuit.clearanceIssue)return plan.circuit?.clearanceIssue||'The requested train does not fit the station or route';
    return null;
   }
   if(!r.def.fleet||!id.startsWith('fleet'))return null;
   const plan=fleetPlan(r,id,value);
   if(plan.requested>plan.count)return 'The route needs more clear space for this fleet and dispatch timeout';
   return null;
  }
  function refreshFleet(build){
   const r=rides.get(M.ownerKey(build));
   if(r?.build===build){
    if(r.def.trainConfiguration)applyTrain(r,certifiedTrain(build,r.def));
    else applyFleet(r);
   }
  }
  function effectiveFleetSetting(build,id){
   const r=rides.get(M.ownerKey(build));
   if(r?.build!==build)return undefined;
   if(id==='fleetCount')return r.fleetPlan?.count;
   if(id==='trainCars')return r.circuit?.cars??(r.def.trainConfiguration?0:undefined);
   if(id==='trainPassengers')return r.circuit?r.circuit.slots.length/r.circuit.cars:(r.def.trainConfiguration?0:undefined);
  }
  function sync(builds,network,layout,only=null,scope=null){
   const sameTopology=net?.distance===network.distance&&net?.neighbors===network.neighbors;
   net=network;park={builds};let map;const next=only?rides:new Map();
   const geometryPark=layout??park;
   let world;
   for(const b of only?[only]:builds){const def=M.items[b.id]?.ride;if(!def||def.operational===false)continue;
    const id=M.ownerKey(b),previous=rides.get(id);
    // Append-only non-ride placement cannot alter paths, ports or queues. Custom
    // coaster readiness still checks the changed occupancy/clearance environment.
    if(!only&&sameTopology&&scope?.reuseFixedRides&&previous?.build===b&&def.motion!=='pillar-coaster'){next.set(id,previous);continue;}
    const q=M.queueInfo(park,id,map??=M.occupancy(park)),exit=M.buildingPorts(b).find(p=>p.role==='exit'),exitKey=exit?key(exit):-1;
    if(q?.complete)q.connection=q.connections.find(p=>net.distance[key(p)]>=0)||q.connection;
    const entryKey=def.walkUp?exitKey:q?.connection?key(q.connection):-1;
    const track=b.route?.complete?M.trackLine(b,net.paths):null;
    const train=def.motion==='pillar-coaster'?certifiedTrain(b,def):null,compiled=train?.circuit??null;
    const validation=def.motion==='pillar-coaster'&&b.coasterRoute?.closed?M.coaster.readiness(geometryPark,b,world??=M.coaster.environment(geometryPark)):null;
    const circuit=validation?.valid&&compiled&&!compiled.clearanceIssue?compiled:null;
    const circuitIssue=def.motion==='pillar-coaster'&&!circuit?(compiled?.clearanceIssue||validation?.warning||
     (b.coasterRoute?.closed?'Circuit failed geometry validation':'Complete the custom circuit')):null;
    const duration=circuit?.duration??(track?Math.max(8,track.length/M.items[b.id].track.speed):def.duration);
    const warnings=[];
    const resume=T.resumeTile(b,M.items[b.id]);
    if(resume)warnings.push({...resume,kind:'track',label:'Complete the custom track'});
    if(q&&!q.chain.length)warnings.push({...q.entry,kind:'entrance',label:'Build a queue from the entrance'});
    else if(q&&!(entryKey>=0&&net.distance[entryKey]>=0)){
     warnings.push({...q.tail,kind:'queue',label:'Connect the queue end to the gate'});
    }
    if(exit&&!(exitKey>=0&&net.distance[exitKey]>=0))warnings.push({...exit,kind:'exit',label:def.walkUp?'Connect a public path to the gate':'Connect the exit to the gate'});
    const accessReady=!!(!M.constructing(b)&&(!M.items[b.id].track||track)&&(def.walkUp?entryKey>=0:q?.complete)&&!warnings.length);
    const ready=accessReady&&!circuitIssue;
    const r=previous?.build===b?previous:{id,phase:'loading',angle:0,time:0,sinceBoarding:0,queue:[],exiting:[],riders:[],cycles:0,get condition(){return M.condition(this.build)},revenue:0};
    r.utilityActive=!!utilities?.profileFor(b.id).active;
    r.utilityDispatch=!!utilities?.profileFor(b.id).perDispatch;
    const queueLane=q?.complete?lane(q):null;
    const queueCapacity=queueLane?Math.floor(queueLane.length/QUEUE_SPACING)+1:0;
    Object.assign(r,{build:b,def,tierProfile:M.assetTier(b.id),motion:Motion.resolve(b),ready,track,circuit,circuitIssue,duration,entryKey,exitKey,warnings,lane:queueLane,route:ready?routeMap(net,entryKey,r.route):null,queueCapacity});
    if(train){
     Object.assign(r,{coasterValid:!!validation?.valid,coasterWarning:validation?.warning,accessReady});
     applyTrain(r,train);
    }
    if(!previous||!hasGuests(r)&&r.phase!=='running')applyFleet(r);
    if(r.motion.stationary){
     const cached=r.stationarySeats;
     r.stationarySeats=Motion.stationarySeats(b,def,cached,r.riders);
     if(cached!==r.stationarySeats)for(const g of r.riders)Object.assign(g,seat(r,g.seat,g.rideCarrier));
    }
    if(r.track)for(const g of r.riders)Object.assign(g,seat(r,g.seat,g.rideCarrier));
    next.set(id,r);
   }rides=next;
  }
  const price=r=>M.guestPrice(r.build)??r.def.price;
  const canRide=(guest,ride,checkPrice=true)=>{
   if(!ride||checkPrice&&guest.money<price(ride))return false;
   const min=ride.def.minAge,max=M.rideMaxAge(ride.build)??ride.def.maxAge;
   return (min==null&&max==null||Number.isFinite(guest.age)&&guest.age>=(min??0)&&guest.age<=(max??Infinity))&&
   (ride.stationarySeats?(guest.mobility==='wheelchair'?ride.stationarySeats.hasAccessible:ride.stationarySeats.hasOrdinary):
    guest.mobility!=='wheelchair'||(ride.slots??ride.def.slots).some(slot=>slot.accessible));
  };
  const hasGuests=r=>!!(r.queue?.length||r.riders?.length||r.exiting?.length||r.unloading?.length);
  const open=r=>!editing.has(r.build)&&M.operationalAvailable(r.build,!r.evacuating,true);
  const available=r=>!!r?.ready&&open(r);
  function editBlocked(build){
   const r=rides.get(M.ownerKey(build));
   return !!(build.upgradeWork||r?.build===build&&(hasGuests(r)||r.phase==='running'||r.evacuating));
  }
  function beginTrackEdit(build){
   if(editBlocked(build))return false;
   editing.add(build);return true;
  }
  const endTrackEdit=build=>editing.delete(build);
  function certifyAdjustment(build,route){
   const config=M.items[build.id].ride.trainConfiguration;
   const composition=config?{cars:build.configuration?.trainCars??config.cars,
    passengersPerCar:build.configuration?.trainPassengers??config.passengers}:undefined;
   const clearance=Motion.checkCustomCoaster(build,route,composition);
   return clearance?clearance.diagnostic:{code:'train-route',reason:'The configured train does not fit the edited track'};
  }
  function adjustmentBlocked(layout,build){
   if(!layout?.builds.includes(build)||!M.coaster.profile(build))return 'Select a custom coaster station';
   if(!net||rides.get(M.ownerKey(build))?.build!==build)return 'Synchronize the ride before editing its track';
   if(editBlocked(build))return 'Wait for guests to exit and active work to finish';
   return '';
  }
  function blockedAdjustment(reason){
   return {ok:false,reason,diagnostics:[{code:'edit-unavailable',reason}]};
  }
  // Use the live ride instance for paid edits. Hold the existing track-edit
  // lock across an interactive session if guests should stop joining during
  // previews. Select by stable pillar/section ID, then pass absolute patches
  // {x,y,z,yaw,pitch,bank} or {start,end} to preview/commit. Re-select after
  // any paid revision. Refresh an optional preview world after layout changes.
  // Diagnostics use normalized cubic intervals; overlap includes a second
  // location in other. The fixed station lane has a null section ID.
  // Callers own render invalidation using sections on commit and the new
  // paid route on undo.
  const coasterEditing={
   select:M.coaster.select,
   inspect(layout,build,world){
    const ready=M.coaster.readiness(layout,build,world);
    if(!ready.valid)return {ok:false,diagnostics:ready.diagnostics,reason:ready.reason};
    const diagnostic=certifyAdjustment(build,build.coasterRoute);
    return {ok:!diagnostic,diagnostics:diagnostic?[diagnostic]:[],reason:diagnostic?.reason??''};
   },
   repair(layout,build,target,patch){
    const reason=adjustmentBlocked(layout,build);
    if(reason)return blockedAdjustment(reason);
    // A deliberately saved repair draft may still fail the train sweep.
    // Never waive geometry/land/collision/cash checks or the operational certificate.
    if(!certifyAdjustment(build,build.coasterRoute))return blockedAdjustment('Only an already uncertified train route can be saved as a repair draft');
    const previous=build.coasterRoute;
    let remaining=null;
    const result=M.coaster.adjust(layout,build,target,patch,(b,route)=>{remaining=certifyAdjustment(b,route);return null});
    if(result.ok&&build.coasterRoute!==previous&&net)sync(layout.builds,net,layout,build);
    return result.ok?{...result,remainingDiagnostic:remaining}:result;
   },
   preview(layout,build,target,patch,world){
    const reason=adjustmentBlocked(layout,build);
    return reason?blockedAdjustment(reason):M.coaster.previewAdjustment(layout,build,target,patch,certifyAdjustment,world);
   },
   commit(layout,build,target,patch){
    const reason=adjustmentBlocked(layout,build);
    if(reason)return blockedAdjustment(reason);
    const previous=build.coasterRoute;
    const result=M.coaster.adjust(layout,build,target,patch,certifyAdjustment);
    if(result.ok&&build.coasterRoute!==previous&&net)sync(layout.builds,net,layout,build);
    return result;
   },
   undo(layout,build){
    const reason=adjustmentBlocked(layout,build);
    if(reason)return blockedAdjustment(reason);
    const result=M.coaster.undo(layout,build);
    if(result.ok&&net)sync(layout.builds,net,layout,build);
    return result;
   }
  };
  function setOpen(r,value){
   M.setDownReason(r.build,'manual',!value);
   if(M.isDown(r.build)&&hasGuests(r)){
    r.evacuating=true;
    for(const guest of r.queue){guest.stage='queueExit';guest.thought='rideClosed';}
   }
  }
  const hasWalkUpSpace=r=>r.phase==='loading'&&r.riders.length<(r.slots??r.def.slots).length;
  const canApproach=(g,r)=>available(r)&&canRide(g,r,false)&&M.priceVisitAllowed(g,r.build)&&(!r.def.walkUp||hasWalkUpSpace(r));
  function eligible(g,reachableOnly=false){
   getMechanics?.()?.count('visitor.ride-candidates',rides.size);
   const suitable=r=>canApproach(g,r)&&(g.lastRide!==r.id||g.personality)&&!(g.fullRideCooldown>0&&g.fullRide===r.id);
   const reachable=r=>g.node===r.entryKey||r.route?.[g.node]>=0;
   if(!astraEnabled){
    const pool=[...rides.values()].filter(suitable);
    return reachableOnly?pool.filter(reachable):pool;
   }
   const pool=[];
   for(const ride of rides.values())if(suitable(ride)&&(!reachableOnly||reachable(ride)))pool.push(ride);
   return pool;
  }
  // Prepare only reachable, suitable rides. Channel appeal is independent of catalogue size.
  function recreationOffer(g){
   const pool=eligible(g,true);let appeal=0;
   for(const r of pool)appeal=Math.max(appeal,Patience.appeal(g,r.def));
   return appeal>0?{pool,appeal}:null;
  }
  const tierFor=r=>r.tierProfile??M.assetTier(r.build?.id);
  const attractionWeight=(g,r,power)=>Patience.appeal(g,r.def)**power*tierFor(r).attractionMultiplier;
  const recreationWeight=(g,r,settings=Balance.decisions)=>attractionWeight(g,r,settings.appealPower)*(g.lastRide===r.id?settings.repeatRide:1);
  function chooseRecreation(g,offer,random,settings=Balance.decisions){return Policy.weighted(offer.pool,r=>recreationWeight(g,r,settings),random)}
  // A real ride decision has two outcomes: opt in, then select among suitable interests,
  // or opt out and keep exploring. Use one random draw for both steps.
  function destination(g,random){
   const pool=eligible(g);
   if(!pool.length)return null;
   const profile=g.personality;
   if(!profile)return Policy.weighted(pool,r=>tierFor(r).attractionMultiplier,random);
   let best=0,total=0;
   const weights=pool.map(r=>{
    const appeal=Patience.appeal(g,r.def);
    best=Math.max(best,appeal);
    const repeat=r.id===g.lastRide ? .35 : 1;
    const weight=repeat*attractionWeight(g,r,3);
    total+=weight;
    return weight;
   });
   if(total<=0)return null;
   // Cubic odds of accepting vs declining the best available attraction.
   // Independent of catalogue size: duplicating a disliked ride cannot force a visit.
   const accept=best**3/(best**3+(1-best)**3),roll=random();
   if(roll>=accept)return null;
   let pick=roll/accept*total,last=null;
   for(let i=0;i<pool.length;i++){
    if(weights[i]<=0)continue;
    last=pool[i];
    if((pick-=weights[i])<0)return last;
   }
   return last;
  }
  function freeSeat(r,g,car=null,carrier=null){if(r.stationarySeats)return r.stationarySeats.free(g.mobility==='wheelchair');const occupied=new Set((carrier?.riders??r.riders).map(v=>v.seat));const free=(r.slots??r.def.slots).map((s,i)=>({s,i})).filter(({s,i})=>!occupied.has(i)&&(car===null||s.car===car));if(g.mobility==='wheelchair')return free.find(({s})=>s.accessible)?.i??-1;return (free.find(({s})=>!s.accessible)||free[0])?.i??-1}
  function join(g,r,onPayment=()=>{},mechanics){
   if(!canApproach(g,r)||g.node!==r.entryKey||r.queue.includes(g)||r.riders.includes(g))return false;
   const walkUp=r.def.walkUp,slot=walkUp?freeSeat(r,g):-1;
   if(walkUp?slot<0:r.queue.length>=r.queueCapacity||r.queue.at(-1)?.queueS<QUEUE_SPACING)return false;
   const fee=price(r),tolerance=M.priceTolerance(g),priceMark=mechanics?.mark(),decision=M.purchaseDecision(g,r.build,random,null,fee,tolerance);
   mechanics?.end('visitor.price',priceMark);
   if(mechanics)mechanics.count(decision==='accepted'?'visitor.price-accepted':decision==='unaffordable'?'visitor.price-unaffordable':'visitor.price-refused');
   if(decision!=='accepted'){
    M.rememberPriceRefusal(g,r.build,decision);Needs.priceFeedback(g,'tooExpensive',M,r.build,fee,tolerance,decision);
    g.rideDecisionCooldown=Balance.decisions.rideDecisionRetry;return null;
   }
   g.rideValueTolerance=tolerance;
   if(walkUp){boardGuest(r,g,slot,fee,onPayment);r.sinceBoarding=0;return true;}
   queuePoses?.delete(g);
   g.stage='queue';g.rideId=r.id;g.node=null;g.target=null;g.queueS=0;g.quotedPrice=fee;g.y=0;Patience.enter(g,r.def,getQueueSettings(),r.attendantState?.read().queueToleranceMultiplier??1,tierFor(r).queuePatienceMultiplier*(getDeveloperTuning()?.rideQueuePatience??1));Object.assign(g,sample(r.lane,0));r.queue.push(g);return true;
  }
  function discharge(g,r){
   delete g.rideUnloading;
   const p=center(M.tilePosition(r.exitKey));g.x=p.x;g.z=p.z;g.y=0;g.node=r.exitKey;g.target=null;g.previous=-1;g.stage='wandering';g.rideId=null;g.lastRide=r.id;g.ridesTaken=(g.ridesTaken||0)+1;Needs.applyEvent(g,{...Needs.events.rideEnjoyed,moodBonus:Needs.events.rideEnjoyed.moodBonus*M.rideHappinessMultiplier(r.build)*tierFor(r).happinessMultiplier*(getDeveloperTuning()?.rideEnjoyment??1)},{kind:'ride',subject:M.items[r.build.id]?.name});g.thought='enjoyed';g.cooldown=5;Needs.priceFeedback(g,'goodValue',M,r.build,g.rideFare,g.rideValueTolerance);delete g.rideValueTolerance;delete g.quotedPrice;delete g.rideCarrier;delete g.rideFare;g.seat=-1;g.accessibleSeat=false;g.rideBasis=null;
   onCompleted?.(g,r);
  }
  function leaveWithoutRide(g,node,thought='rideClosed'){
   queuePoses?.delete(g);
   delete g.rideUnloading;
   Patience.clear(g);delete g.rideCarrier;delete g.rideFare;delete g.rideValueTolerance;delete g.quotedPrice;
   Object.assign(g,center(M.tilePosition(node)),{y:0,node,target:null,previous:-1,stage:'wandering',
    rideId:null,thought,cooldown:5,seat:-1,accessibleSeat:false,rideBasis:null});
  }
  // An abandoning visitor leaves the boarding FIFO immediately, then walks
  // alongside the line on its existing lane, never reserving a seat or paying.
  // The reverse stream has its own spacing and remains protected from demolition.
  function advanceIndividualExits(r,dt){
   if(!r.exiting?.length)return;
   const exit=center(M.tilePosition(r.entryKey)),start=sample(r.lane,0);
   const distance=Math.max(.01,Math.hypot(exit.x-start.x,exit.z-start.z));
   r.exiting.sort((a,b)=>a.queueS-b.queueS);
   let leader=null,write=0;
   for(const g of r.exiting){
    const before=g.queueS,limit=leader?leader.queueS+QUEUE_SPACING:-distance;
    g.queueS=Math.min(before,Math.max(limit,before-Needs.walkingPace(g)*dt));
    g.walk+=(before-g.queueS)*5;
    g.thought=g.departureReason?'leaving':'unhappy';
    if(g.queueS<=-distance){
     leaveWithoutRide(g,r.entryKey,g.thought);
     if(!g.departureReason){g.fullRide=r.id;g.fullRideCooldown=getQueueSettings().retrySeconds;}
     continue;
    }
    if(g.queueS<0){
     const t=-g.queueS/distance;
     Object.assign(g,{x:start.x+(exit.x-start.x)*t,z:start.z+(exit.z-start.z)*t,heading:Math.atan2(exit.x-start.x,exit.z-start.z)});
     const offset=.48*(1-t);g.x+=Math.cos(g.heading)*offset;g.z-=Math.sin(g.heading)*offset;
    }else{
     Object.assign(g,sample(r.lane,g.queueS));g.heading+=Math.PI;
     // Small local offset keeps outbound guests beside, not on top of, the FIFO.
     g.x+=Math.cos(g.heading)*.48;g.z-=Math.sin(g.heading)*.48;
    }
    r.exiting[write++]=g;leader=g;
   }
   r.exiting.length=write;
  }
  function abandonQueue(r,g){
   queuePoses?.delete(g);
   g.stage='queueExit';g.queueAbandoned=!g.departureReason;g.thought=g.departureReason?'leaving':'unhappy';
   Patience.clear(g);
   if(!g.departureReason)Needs.applyEvent(g,Needs.events.rideQueueAbandoned,{kind:'queueAbandoned',subject:M.items[r.build.id]?.name});
   (r.exiting??=[]).push(g);
  }
  function clearQueue(r,dt){
   if(!r.queue.length)return;
   const exit=center(M.tilePosition(r.entryKey)),start=sample(r.lane,0);
   const distance=Math.max(.01,Math.hypot(exit.x-start.x,exit.z-start.z));
   for(let i=r.queue.length-1;i>=0;i--){
    const g=r.queue[i],ahead=r.queue[i+1];
    queuePoses?.delete(g);
    const limit=ahead?Math.max(-distance,ahead.queueS+QUEUE_SPACING):-distance;
    const before=g.queueS;
    g.queueS=Math.min(before,Math.max(limit,before-Needs.walkingPace(g)*dt));
    g.walk+=(before-g.queueS)*5;
    g.stage='queueExit';g.thought='rideClosed';
    if(g.queueS<=-distance){
     leaveWithoutRide(g,r.entryKey);r.queue.pop();continue;
    }
    if(g.queueS<0){
     const t=-g.queueS/distance;
     Object.assign(g,{x:start.x+(exit.x-start.x)*t,z:start.z+(exit.z-start.z)*t,
      heading:Math.atan2(exit.x-start.x,exit.z-start.z)});
    }else{
     Object.assign(g,sample(r.lane,g.queueS));g.heading+=Math.PI;
    }
   }
  }
  // Shared queue progression and boarding; indexed rides only restrict which seats are at the platform.
  function advanceQueue(r,dt){
   const settings=getQueueSettings(),mechanics=getMechanics?.(),poses=queuePoses,lane=r.lane;
   let write=0,stationary=0,skipped=0;
   for(let i=0;i<r.queue.length;i++){
    const g=r.queue[i];
    if(g.departureReason==='securityExpulsion'||g.departureReason==='securityFamilyDeparture'||Patience.tick(g,dt,random,settings)){abandonQueue(r,g);continue}
    const limit=write===0?r.lane.length:Math.max(0,r.queue[write-1].queueS-QUEUE_SPACING);
    const before=g.queueS;g.queueS=Math.min(limit,g.queueS+Needs.walkingPace(g)*dt);g.walk+=(g.queueS-before)*5;
    const unchanged=g.queueS===before;
    // Never cache a moving sample or an exit pose. Only reuse a pose actually
    // sampled for this occupant, lane and scalar distance. Do not skip any
    // patience, walk, feedback, ordering or boarding work.
    const cached=poses&&unchanged&&g.stage==='queue'?poses.get(g):null;
    if(cached&&cached.lane===lane&&Object.is(cached.distance,g.queueS)&&
     Object.is(cached.x,g.x)&&Object.is(cached.z,g.z)&&Object.is(cached.heading,g.heading)){
     if(mechanics)skipped++;
    }else{
     const pose=sample(lane,g.queueS);
     Object.assign(g,pose);
     if(poses&&unchanged&&g.stage==='queue')poses.set(g,{lane,distance:g.queueS,...pose});
     if(mechanics&&unchanged)stationary++;
    }
    g.thought=(g.entertainmentFeedback&&Needs.entertainmentThought(g))||'queue';
    r.queue[write++]=g;
   }
   r.queue.length=write;
   if(stationary)mechanics.count('visitor.stationary-queue-samples',stationary);
   if(skipped)mechanics.count('visitor.stationary-queue-skipped',skipped);
  }
  function boardGuest(r,g,slot,fee,onPayment,carrier=null){
   queuePoses?.delete(g);
   Patience.clear(g);g.queueAbandoned=false;
   g.money=M.roundGuestMoney(g.money-fee);g.rideFare=fee;onPayment(fee);r.revenue=M.roundGuestMoney(r.revenue+fee);
   Object.assign(g,{stage:'riding',rideId:r.id,node:null,target:null,seat:slot,accessibleSeat:!!(r.slots??r.def.slots)[slot].accessible,thought:'riding'});
   if(r.def.wheel)g.wheelExitStep=r.wheelSteps+r.def.wheel.cars;
   if(carrier){g.rideCarrier=carrier.id;carrier.riders.push(g)}
   Object.assign(g,seat(r,g.seat,g.rideCarrier));r.stationarySeats?.occupy(slot);r.riders.push(g);
  }
  function board(r,onPayment,car=null,carrier=null){
   const manifest=carrier?.riders??r.riders,before=manifest.length;
   while(r.queue.length&&manifest.length<(r.slots??r.def.slots).length&&r.queue[0].queueS>=r.lane.length-.03){
    const g=r.queue[0],fee=g.quotedPrice??price(r),slot=freeSeat(r,g,car,carrier);if(slot<0)break;r.queue.shift();
    if(!Number.isFinite(g.money)||g.money<fee){leaveWithoutRide(g,r.exitKey);continue}
    boardGuest(r,g,slot,fee,onPayment,carrier);
   }
   return manifest.length-before;
  }
  // Completed passengers retain ride ownership until their timed exit.
  // Fleet boats transfer passengers to a logical dock manifest to preserve
  // the certified travel / berth schedule independently of staff efficiency.
  function queueUnload(r,guest,detached=false){
   (r.unloading??=[]).push(guest);
   if(detached){
    guest.rideUnloading=true;delete guest.rideCarrier;
    guest.rideBasis=null;guest.seat=-1;guest.accessibleSeat=false;
   }
  }
  function advanceUnloading(r,dt){
   const pending=r.unloading;
   if(!pending?.length)return;
   const rate=r.attendantState?.read().unloadingSpeedMultiplier??1,configured=r.def.unloadInterval;
   const interval=Number.isFinite(configured)&&configured>0?configured:DEFAULT_UNLOAD_INTERVAL;
   r.unloadProgress=(r.unloadProgress??0)+dt*(Number.isFinite(rate)?Math.max(1,Math.min(2,rate)):1);
   while(pending.length&&r.unloadProgress+1e-8>=interval){
    r.unloadProgress=Math.max(0,r.unloadProgress-interval);
    const g=pending.shift(),i=r.riders.indexOf(g);
    if(i>=0)r.riders.splice(i,1);
    discharge(g,r);
   }
   if(!pending.length){
    r.unloadProgress=0;
    if(r.phase==='unloading'){
     r.phase='loading';r.time=0;r.sinceBoarding=0;
     r.stationarySeats?.reset();
    }
   }
  }
  function meterDispatch(r){
   if(r.utilityDispatch)utilities.record(r.build,'perDispatch',utilityMinute?.());
  }
  function tickWheel(r,dt,onPayment){
   const w=r.def.wheel,step=2*Math.PI/w.cars;
   r.wheelSteps??=0;r.wheelDwell??=0;
   if(r.evacuating)clearQueue(r,dt);else if(open(r))advanceQueue(r,dt);
   if(r.unloading?.length)return;
   if(r.phase==='running'){
    r.time=Math.min(w.moveSeconds,r.time+dt);
    const t=r.time/w.moveSeconds,ease=t*t*(3-2*t);
    r.angle=(r.wheelSteps%w.cars+ease)*step;
    for(const g of r.riders)Object.assign(g,seat(r,g.seat,g.rideCarrier));
    if(t<1)return;
    r.wheelSteps++;r.angle=(r.wheelSteps%w.cars)*step;r.phase='loading';r.time=0;r.wheelDwell=0;
    // Only the returning gondola unloads; all other passengers stay aboard.
    for(const g of r.riders){
     if(g.wheelExitStep>r.wheelSteps)continue;
     delete g.wheelExitStep;queueUnload(r,g);
    }
    if(r.unloading?.length)r.phase='unloading';
    if(r.wheelSteps%w.cars===0){r.cycles++}
    return;
   }
   if(r.evacuating&&!hasGuests(r)){r.evacuating=false;return}
   const car=(w.cars-r.wheelSteps%w.cars)%w.cars;
   if(open(r))board(r,onPayment,car);
   const occupied=r.riders.filter(g=>r.def.slots[g.seat].car===car).length;
   if(!r.riders.length&&!r.queue.length){r.wheelDwell=0;return}
   r.wheelDwell+=dt;
   // Empty gondolas keep moving if somebody is aboard, including during closure.
   const wait=r.evacuating||(!r.queue.length&&!occupied)?.65:w.dwellSeconds/M.upgradeEffects.factor(r.build,'boardingSpeedMultiplier');
   if(occupied===2||r.wheelDwell>=wait){r.phase='running';r.time=0;r.wheelDwell=0;meterDispatch(r)}
  }
  function unloadCarrier(r,carrier,onPayment,refund){
   for(const g of carrier.riders){
    if(refund){
     const fare=g.rideFare??0;
     g.money=M.roundGuestMoney(g.money+fare);r.revenue=M.roundGuestMoney(r.revenue-fare);
     if(fare)onPayment(-fare);
     leaveWithoutRide(g,r.exitKey);
    }else queueUnload(r,g,true);
    const i=r.riders.indexOf(g);if(i>=0)r.riders.splice(i,1);
   }
   carrier.riders.length=0;
   Fleet.release(r.fleet,carrier);
  }
  function tickFleet(r,dt,onPayment,parkOpen){
   if(!Number.isFinite(dt)||dt<=0)return;
   const fleet=r.fleet,end=fleet.clock+dt;
   const accepting=parkOpen&&open(r);
   let station=fleet.station;
   if(!accepting&&station)unloadCarrier(r,station,onPayment,true);
   else if(station&&station.deadline<=end){
    // A late tick still launches at the reserved deadline. Neither this
    // carrier nor an earlier departure can jump through an occupied span.
    fleet.clock=station.deadline;
    Fleet.dispatch(fleet,station);meterDispatch(r);
   }
   fleet.clock=end;
   for(const carrier of fleet.carriers){
    if(carrier.state!=='travelling')continue;
    carrier.time=end-carrier.launched;
    if(carrier.time>=r.duration){
     unloadCarrier(r,carrier,onPayment,false);
     r.cycles++;
    }else for(const g of carrier.riders)Object.assign(g,seat(r,g.seat,carrier));
   }
   if(r.evacuating)clearQueue(r,dt);
   if(accepting){
    advanceQueue(r,dt);
    if(!r.unloading?.length&&r.queue[0]?.queueS>=r.lane.length-.03){
     const delay=r.fleetPlan.dispatch/M.upgradeEffects.factor(r.build,'boardingSpeedMultiplier');
     station=Fleet.reserve(fleet,delay);
     if(station){
      board(r,onPayment,null,station);
      if(!station.riders.length)Fleet.release(fleet,station);
      else if(station.riders.length===r.slots.length||
       !r.queue.length&&M.upgradeEffects.hasCapability(r.build,'ride.dispatch_when_queue_empty')){Fleet.dispatch(fleet,station);meterDispatch(r);}
     }
    }
   }
   r.phase=fleet.carriers.some(carrier=>carrier.state==='travelling')?'running':r.unloading?.length?'unloading':'loading';
   if(r.evacuating&&!hasGuests(r))r.evacuating=false;
  }
  function tickRide(r,dt,onPayment,parkOpen){
   if(!r.ready)return;
   if((!parkOpen||M.isDown(r.build))&&hasGuests(r))r.evacuating=true;
   advanceIndividualExits(r,dt);
   advanceUnloading(r,dt);
   if(r.fleet){tickFleet(r,dt,onPayment,parkOpen);return}
   if(r.def.wheel){tickWheel(r,dt,onPayment);return}
   if(r.phase==='running'){
    r.time+=dt;if(r.def.spinRate)r.angle=(r.angle+r.def.spinRate*dt)%(Math.PI*2);
    if(!r.stationarySeats)for(const g of r.riders)Object.assign(g,seat(r,g.seat,g.rideCarrier));
    if(r.time>=r.duration){
     r.phase='loading';r.time=0;r.sinceBoarding=0;r.cycles++;
     if(r.def.motion==='stationary'){for(const g of r.riders)discharge(g,r);r.riders=[];r.stationarySeats?.reset();}
     else if(r.riders.length){
      for(const g of r.riders){queueUnload(r,g);Object.assign(g,seat(r,g.seat,g.rideCarrier));}
      r.phase='unloading';
     }
    }
   }
   if(r.evacuating){
    clearQueue(r,dt);
    if(r.phase==='loading'){
     // Riders already seated before dispatch get their fare back.
     for(const g of r.riders){
      const refund=g.rideFare??0;
      g.money=M.roundGuestMoney(g.money+refund);r.revenue=M.roundGuestMoney(r.revenue-refund);
      if(refund)onPayment(-refund);
      leaveWithoutRide(g,r.exitKey);
     }
     r.riders=[];r.stationarySeats?.reset();r.sinceBoarding=0;
    }
    if(!hasGuests(r))r.evacuating=false;
    return;
   }
   if(!parkOpen||!open(r))return;
   advanceQueue(r,dt);
   if(r.phase!=='loading')return;
   const ridersBefore=r.riders.length;
   board(r,onPayment);
   // Each successful boarding resets the shared dispatch timer.
   if(!r.riders.length||r.riders.length>ridersBefore)r.sinceBoarding=0;
   else r.sinceBoarding+=dt;
   const delay=(r.fleetPlan?.dispatch??r.trainPlan?.dispatch??r.def.dispatchDelay??DEFAULT_DISPATCH_DELAY)/M.upgradeEffects.factor(r.build,'boardingSpeedMultiplier');
   const early=!r.stationarySeats&&!r.queue.length&&M.upgradeEffects.hasCapability(r.build,'ride.dispatch_when_queue_empty');
   if(r.riders.length&&(r.riders.length===(r.slots??r.def.slots).length||early||r.sinceBoarding>=delay-1e-6)){
    r.phase='running';r.time=0;meterDispatch(r);
   }
  }
  function tick(dt,onPayment,parkOpen=true){
   for(const r of rides.values()){
    tickRide(r,dt,onPayment,parkOpen);
    if(r.utilityActive)utilities.setActive(r.build,!!(r.phase==='running'||r.unloading?.length||
     r.evacuating&&r.riders.length),utilityMinute?.());
   }
  }
  function cancelApproach(g,ride){
   if(g.stage!=='headingRide'||g.rideId!==ride.id)return false;
   g.stage='wandering';g.rideId=null;g.cooldown=3;
   return true;
  }
  function protectsBatch(builds,removed,net){
   const active=[...rides.values()].filter(hasGuests);
   if(!active.length)return false;
   const owners=new Set(active.map(r=>r.id)),stations=new Set(active.map(r=>r.build));
   if(removed.some(b=>stations.has(b)||b.id==='queue'&&owners.has(b.owner)))return true;
   if(!net)return false;
   const cut=new Set(removed),state={builds:builds.filter(b=>!cut.has(b))},map=M.occupancy(state);
   return active.some(r=>{
    const q=M.queueInfo(state,r.id,map);
    return (!r.def.walkUp&&!q?.connections.some(p=>key(p)===r.entryKey))||
     net.distance[r.entryKey]<0||net.distance[r.exitKey]<0;
   });
  }
  function protects(builds,b){
   if(![...rides.values()].some(hasGuests))return false;
   const altered=builds.filter(o=>o!==b),state={builds:altered},map=M.occupancy(state);
   for(const r of rides.values()){if(!hasGuests(r))continue;if(b===r.build||b.id==='queue'&&b.owner===r.id)return true;
    if(M.publicPath(b.id)){const q=M.queueInfo(state,r.id,map);if((!r.def.walkUp&&!q?.connections.some(p=>key(p)===r.entryKey))||key(b)===r.exitKey)return true;
     // Check both access points remain connected to the main gate.
     const paths=new Set(altered.filter(o=>M.publicPath(o.id)).map(key)),seen=new Set(),work=[];
     for(const k of M.gateKeys)if(paths.has(k)){seen.add(k);work.push(k)}
     for(let i=0;i<work.length;i++)for(const n of M.adjacentKeys(work[i]))if(paths.has(n)&&!seen.has(n)){seen.add(n);work.push(n)}
     if(!seen.has(r.entryKey)||!seen.has(r.exitKey))return true;
    }
   }return false;
  }
  return {sync,setAstraOptimization,configurationIssue,refreshFleet,effectiveFleetSetting,editBlocked,beginTrackEdit,endTrackEdit,coasterEditing,destination,recreationOffer,chooseRecreation,recreationWeight,join,tick,protects,protectsBatch,cancelApproach,price,open,available,canRide,canApproach,hasWalkUpSpace,setOpen,get rides(){return rides}};
 }
 return {create,lane,sample,seat,trackPose,routeMap,partPose,wheelPose,radialWavePose};
})();
if(typeof module!=='undefined')module.exports=ParkRides;
