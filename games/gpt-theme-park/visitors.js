'use strict';
// Visitor foundation: one shared multi-source gate graph, no per-frame route searches.
const ParkVisitors=(()=>{
 const FULL_QUEUE_WAIT=2,QUEUE_RETRY=.5,FULL_RIDE_COOLDOWN=20,RIDE_DECISION_RETRY=15;
 const OUTSIDE=87.5;
 const Needs=typeof ParkNeeds!=='undefined'?ParkNeeds:require('./needs.js');
 const M=typeof ParkModel!=='undefined'?ParkModel:require('./model.js');
 function center(k){const p=M.tilePosition(k);return {x:(p.x+.5)*M.TILE,z:(p.z+.5)*M.TILE}}
 const isPath=b=>M.publicPath(b.id);
 const R=typeof ParkRides!=='undefined'?ParkRides:(typeof require==='function'?require('./rides.js'):null);
 const Facilities=typeof ParkFacilities!=='undefined'?ParkFacilities:require('./facilities.js');
 const Carnival=typeof ParkCarnival!=='undefined'?ParkCarnival:require('./carnival.js');
 const Shops=typeof ParkShops!=='undefined'?ParkShops:require('./shops.js');
 function graph(builds){
  const paths=new Set(builds.filter(isPath).map(M.tileKey)),distance=new Int32Array(M.KEY_COUNT).fill(-1),next=new Int32Array(M.KEY_COUNT).fill(-1),roots=[],queue=[];
  function neighbors(k){return M.adjacentKeys(k).filter(n=>paths.has(n))}
  for(const k of M.gateKeys)if(paths.has(k)){roots.push(k);distance[k]=0;queue.push(k)}
  for(let i=0;i<queue.length;i++){const k=queue[i];for(const n of neighbors(k)){if(distance[n]>=0)continue;distance[n]=distance[k]+1;next[n]=k;queue.push(n)}}
  return {paths,roots,distance,next,reachable:queue,neighbors};
 }
 const names={male:['Oliver','Noah','Leo','Ben','James','Amir','Lucas','Ethan','Kai','Oscar'],female:['Amelia','Sofia','Maya','Ava','Isla','Zoe','Nina','Grace','Lily','Chloe']};
 const shirts=['#e86b5d','#3a9cc2','#edb33f','#846cbd','#35ac83','#e78da9','#6177b5','#f0a166'],skins=['#f0c29c','#b77e56','#8b5437','#e0a77d','#f7d6b3','#63412f'];
 const thoughts={dining:{icon:'🍽',label:'Having a meal',color:'green'},mealEnjoyed:{icon:'♥',label:'Enjoyed a meal',color:'green'},toiletWait:{icon:'WC',label:'Waiting for the toilet',color:'blue'},toiletRelieved:{icon:'✓',label:'Used the toilet',color:'green'},resting:{icon:'Zz',label:'Taking a break',color:'green'},carnivalWait:{icon:'✦',label:'Waiting for a carnival game',color:'gold'},carnivalPlay:{icon:'◎',label:'Playing a carnival game',color:'blue'},carnivalWin:{icon:'★',label:'Won a carnival game',color:'gold'},excited:{icon:'★',label:'Excited to explore',color:'gold'},curious:{icon:'?',label:'Looking around',color:'blue'},bored:{icon:'…',label:'Nothing to do',color:'gray'},hungry:{icon:'🍔',label:'Hungry',color:'orange'},thirsty:{icon:'💧',label:'Thirsty',color:'blue'},toilet:{icon:'WC',label:'Needs the toilet',color:'blue'},tired:{icon:'Zz',label:'Tired',color:'gray'},leaving:{icon:'↗',label:'Leaving the park',color:'gray'},unhappy:{icon:'☹',label:'Unhappy',color:'orange'},queue:{icon:'⌛',label:'Waiting for the ride',color:'blue'},riding:{icon:'★',label:'Enjoying the ride',color:'gold'},enjoyed:{icon:'♥',label:'Enjoyed the ride',color:'gold'},shopping:{icon:'💧',label:'Getting a drink',color:'blue'},browsing:{icon:'✦',label:'Browsing the shop',color:'blue'},browsed:{icon:'✦',label:'Visited a shop',color:'blue'},shopBusy:{icon:'☹',label:'Couldn’t get a drink',color:'orange'},fed:{icon:'🍔',label:'Had a burger',color:'green'},refreshed:{icon:'♥',label:'Enjoyed a drink',color:'gold'},rideClosed:{icon:'↩',label:'Ride closed',color:'gray'},queueFull:{icon:'☹',label:'The queue was full',color:'orange'},destination:{icon:'🎠',label:'Heading to an attraction',color:'blue'}};
 // Read the current movement plan without choosing targets or searching the graph.
 function destinationRoute(g,net,rides,shops,carnivals,amenities){
  if(!g||g.stage==='gone')return {label:'',points:[]};
  const points=[{x:g.x,z:g.z}],append=q=>{if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.z))return;const last=points.at(-1);if(Math.hypot(q.x-last.x,q.z-last.z)>.001)points.push({x:q.x,z:q.z})};
  const valid=k=>Number.isInteger(k)&&k>=0&&net.paths.has(k);
  const ride=rides.get(g.rideId),shop=shops.get(g.shopId);
  const rideName=ride?M.items[ride.build.id].name:'Attraction',shopName=shop?M.items[shop.build.id].name:'Shop';
  const carnival=carnivals?.get(g.carnivalId);
  const carnivalName=carnival?M.items[carnival.build.id].name:'Carnival game';
  let label=g.stage==='headingCarnival'?carnivalName:'Exploring · next path tile';
  if(g.stage==='carnivalPlay'||g.stage==='carnivalWait'||g.stage==='carnivalExit')
   return {label:(g.stage==='carnivalPlay'?'Playing · ':g.stage==='carnivalExit'?'Leaving · ':'In line · ')+carnivalName,points};
  const rest=amenities?.get(g.restId),restName=rest?M.items[rest.build.id].name:'Seat';
  if(g.stage==='resting')return {label:'Resting · '+restName,points};
  if(g.stage==='headingRest'||g.stage==='restApproach')label=restName;
  if(g.stage==='riding')return {label:'On '+rideName,points};
  if(g.stage==='queueExit'){
   const lane=ride?.lane?.pts||[];
   for(let i=lane.length-1;i>=0;i--)if(lane[i].s<g.queueS)append(lane[i]);
   if(valid(ride?.entryKey))append(center(ride.entryKey));
   return {label:'Leaving queue · '+rideName,points};
  }
  if(g.stage==='queue'){
   for(const q of ride?.lane?.pts||[])if(q.s>g.queueS)append(q);
   return {label:'Queue · '+rideName,points};
  }
  if(g.stage==='shopInside')return {label:(g.shopSeat!=null?'Dining at ':'Inside ')+shopName,points:[]};
  if(g.stage==='shopEntry'){append(shop?.door);return {label:'Entering '+shopName,points}}
  if(g.stage==='shopLine')return {label:(shop?.def.indoor?'Waiting at ':'At ')+shopName,points};
  if(g.stage==='shopExit'){
   for(const q of (g.shopWalk||[]).slice(g.shopStep||0))append(q);
   return {label:'Leaving '+shopName,points};
  }
  if(g.external)for(const q of g.external.slice(g.externalIndex||0))append(q);
  if(g.stage==='outside'){
   if(!g.external)append({x:g.x,z:OUTSIDE});
   return {label:g.returnWalk?'Returning to car':'Leaving park',points};
  }
  if(g.stage==='arriving')label='Park entrance';
  if(g.stage==='headingRide')label=rideName;
  if(g.stage==='headingShop')label=shopName;
  if(g.stage==='leaving')label='Park exit'+(g.departureReason?' · '+departureLabels[g.departureReason]:'');
  let k=valid(g.target)?g.target:g.node;
  if(valid(g.target))append(center(g.target));
  const next=g.stage==='headingRest'?rest?.route:g.stage==='headingCarnival'?carnival?.route:g.stage==='headingRide'?ride?.route:g.stage==='headingShop'?shop?.route:g.stage==='leaving'?net.next:null;
  if(next&&valid(k)){
   const seen=new Set([k]);
   while(seen.size<=net.paths.size){
    const n=next[k];
    if(!valid(n)||seen.has(n)||!net.neighbors(k).includes(n))break;
    append(center(n));seen.add(n);k=n;
   }
  }
  if(g.stage==='leaving'&&valid(k)&&net.distance[k]===0){
   if(g.returnWalk)for(const q of g.returnWalk)append(q);
   else append({x:center(k).x,z:OUTSIDE});
  }
  if(g.stage==='wandering'&&!valid(g.target))label='Exploring · choosing direction';
  return {label,points};
 }
 const ageProfiles=[
  {before:13,label:'Child',scale:.72,pace:1.02,activity:1.22,staminaUse:1.16,recovery:1.18,thrill:.52,gentle:.76,family:.88,appetite:1.20,patience:.87,outing:82},
  {before:19,label:'Teen',scale:.88,pace:1.13,activity:1.19,staminaUse:1.08,recovery:1.10,thrill:.94,gentle:.40,family:.56,appetite:1.13,patience:.93,outing:88},
  {before:65,label:'Adult',scale:1,pace:1,activity:1,staminaUse:1,recovery:1,thrill:.65,gentle:.67,family:.73,appetite:1,patience:1,outing:92},
  {before:Infinity,label:'Older adult',scale:1,pace:.87,activity:.81,staminaUse:.89,recovery:.83,thrill:.35,gentle:.98,family:.66,appetite:.90,patience:1.18,outing:100}
 ];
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
 const preferenceSpread=.65,rareTailZ=3.719016485;
 // Continuous tail calibration, not a cutoff: roughly 0.01% of teenagers
 // score <=20% thrill; roughly 0.01% of older adults score >=80%.
 const thrillSpreads=Object.freeze({
  Teen:(logOdds(.94)-logOdds(.20))/rareTailZ,
  'Older adult':(logOdds(.80)-logOdds(.35))/rareTailZ
 });
 function preference(value,random,spread=preferenceSpread){
  return 1/(1+Math.exp(-(logOdds(value)+spread*normalQuantile(random()))));
 }
 function profileForAge(age,mobility,paceRoll,random){
  const profile=ageProfiles.find(group=>age<group.before);
  const varied=(value,range)=>value+(random()*2-1)*range;
  const mobilityPace=mobility==='cane'?.73:mobility==='wheelchair'?.93:1;
  const personality={
   activity:varied(profile.activity,.29),
   staminaUse:varied(profile.staminaUse,.25),
   recovery:varied(profile.recovery,.25),
   thrill:preference(profile.thrill,random,thrillSpreads[profile.label]??preferenceSpread),gentle:preference(profile.gentle,random),family:preference(profile.family,random),
   appetite:varied(profile.appetite,.27),patience:varied(profile.patience,.25)
  };
  return {ageGroup:profile.label,scale:profile.scale,pace:paceRoll*profile.pace*mobilityPace,
   personality,visitLength:varied(profile.outing,25)};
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
 const visitBalance={
  checkSeconds:5,happyMood:65,happyCheckSeconds:10,veryHappyMood:85,veryHappyCheckSeconds:15,arrivalGrace:25,serviceGrace:24,criticalThreshold:96,criticalSeconds:15,
  unhappyMood:40,urgentMood:15,plannedExtension:45,maxVisit:210,needPace:.65
 };
 function criticalNeed(g,threshold){
  return ['hunger','thirst','toilet'].reduce((worst,need)=>
   g[need]>=threshold&&(!worst||g[need]>g[worst])?need:worst,null);
 }
 function departureInterval(g,parkOpen,balance=visitBalance){
  if(!parkOpen||g.money<=0||g.criticalNeed||g.visitTime>=balance.maxVisit)return balance.checkSeconds;
  if(g.mood>=balance.veryHappyMood)return balance.veryHappyCheckSeconds;
  if(g.mood>=balance.happyMood)return balance.happyCheckSeconds;
  return balance.checkSeconds;
 }
 function departureDecision(g,service,parkOpen,random,balance=visitBalance){
  if(!parkOpen)return 'parkClosed';
  if(g.visitTime>=balance.maxVisit)return 'visitLimit';
  if(g.visitTime<balance.arrivalGrace)return null;
  const need=criticalNeed(g,balance.criticalThreshold);
  const needsService=need&&service?.effects?.[need]>0;
  const serviceGrace=needsService&&g.visitTime-g.serviceTripStart<balance.serviceGrace&&g.criticalFor<balance.criticalSeconds+balance.serviceGrace;
  if(serviceGrace)return null;
  if(need&&g.criticalFor>=balance.criticalSeconds)return 'urgentNeed';
  if(g.mood<=balance.urgentMood)return 'unhappy';
  if(g.mood<balance.unhappyMood&&random()<.12+.63*(balance.unhappyMood-g.mood)/(balance.unhappyMood-balance.urgentMood))return 'unhappy';
  if(g.money<=0)return 'budget';
  const extension=balance.plannedExtension*Math.max(0,(g.mood-balance.unhappyMood)/(100-balance.unhappyMood));
  if(g.visitTime>=g.visitLength+extension)return 'visitComplete';
  return null;
 }
 const departureLabels={parkClosed:'Park closed',visitLimit:'End of visit',urgentNeed:'Unmet needs',unhappy:'Unhappy',budget:'Budget spent',visitComplete:'Visit complete'};
 // Priority is between activity types. Each provider ranks its own destinations
 // and owns its admission, prices, appeal, reservations and service lifecycle.
 function createActivityPlanner(){
  const providers=new Map(),stages=new Map();
  let decisions=[],updates=[];
  function register(provider){
   if(!provider.id||providers.has(provider.id))throw Error('Duplicate or missing activity provider ID');
   if(!Number.isFinite(provider.priority)||typeof provider.tryStart!=='function')throw Error('Activity provider requires a priority and start handler');
   const owned=[provider.headingStage,...(provider.managedStages??[])].filter(Boolean);
   if(new Set(owned).size!==owned.length||owned.some(stage=>stages.has(stage)||stage==='wandering'||stage==='leaving'))
    throw Error('Activity provider stage is already registered');
   providers.set(provider.id,provider);
   for(const stage of owned)stages.set(stage,provider);
   decisions=[...providers.values()].sort((a,b)=>a.priority-b.priority);
   updates=[...providers.values()].filter(p=>p.tick).sort((a,b)=>(a.tickPriority??a.priority)-(b.tickPriority??b.priority));
  }
  function seek(guest,after=-Infinity){
   for(const provider of decisions){
    if(guest.stage!=='wandering')return false;
    if(provider.priority>after&&(!provider.eligible||provider.eligible(guest))&&provider.tryStart(guest))return true;
   }
   return false;
  }
  function tick(dt){for(const provider of updates)provider.tick(dt)}
  return {register,seek,tick,forStage:stage=>stages.get(stage)};
 }
 function create({random=Math.random,cap=36,onPayment=()=>{},vehicleArrivals=false,carnivalStaffCount,parkOpen=()=>true,visitSettings={}}={}){
  const balance={...visitBalance,...visitSettings},departureReasons={};
  let lastDeparture=null,departureMood=0;
  const demand=Facilities.createDemand();
  const rides=R.create(),shops=Shops.create(random,demand),carnival=Carnival.create(random,carnivalStaffCount);const transport=vehicleArrivals?(typeof ParkTransport!=='undefined'?ParkTransport:require('./transport.js')).create({random,limit:cap<=20?5:8}):null;
  const facilities=Facilities.create(rides,shops,carnival,demand),rest=facilities.amenities;
  let net=graph([]),guests=[],serial=0,spawnClock=0,arrivals=0,departures=0,activeCap=cap;
  const rnd=(lo,hi)=>lo+(hi-lo)*random(),pick=a=>a[Math.min(a.length-1,Math.floor(random()*a.length))];
  function make(root,assignedAge){
   const gender=random()<.5?'male':'female',age=assignedAge??Math.floor(rnd(7,83));
   const d=random(),accessibility=d<.055?'Wheelchair user':d<.10?'Uses a walking aid':d<.14?'Low vision':d<.18?'Hearing impairment':'No specific access need';
   const mobility=accessibility==='Wheelchair user'?'wheelchair':accessibility==='Uses a walking aid'?'cane':'walking';
   const p=center(root);
   const guest={id:++serial,name:pick(names[gender]),gender,age,accessibility,mobility,shirt:pick(shirts),skin:pick(skins),hair:pick(['#4d392f','#6b4a32','#ad7a42','#2d3037','#ada4a0']),
    x:p.x,z:OUTSIDE,node:null,target:root,previous:-1,stage:'arriving',inside:false,heading:Math.PI,pace:rnd(1.55,2.35),walk:0,
    money:Math.floor(rnd(18,65)),rideId:null,lastRide:null,ridesTaken:0,cooldown:0,rideDecisionCooldown:0,y:0,hunger:rnd(8,55),thirst:rnd(10,58),toilet:rnd(4,45),stamina:rnd(62,100),mood:rnd(68,94),boredom:0,patience:rnd(19,36),elapsed:0,thought:'excited',thinkIn:rnd(.5,2),turnWait:0,queueWait:0,fullRide:null,fullRideCooldown:0,shopId:null,shopCooldown:0,visitTime:0,needPace:balance.needPace,criticalFor:0,lastDepartureCheck:0};
   Object.assign(guest,profileForAge(age,mobility,guest.pace,random));
   guest.patience*=guest.personality.patience;
   guest.appearance=appearanceFor(guest);
   return guest;
  }
   // Group arrivals become ordinary visitors at the gate; exterior waypoints never enter the park path graph.
  function unload(v){
   if(!net.roots.length||guests.length+v.count>activeCap)return 0;
   const root=pick(net.roots);
   for(let i=0;i<v.count;i++){
    const family=v.type==='car';
    const age=family?Math.floor(i===0?rnd(24,58):i===1?rnd(24,62):rnd(7,18)):undefined;
    const g=make(root,age);
    g.groupId=v.id;g.arrivalType=v.type;g.family=family;g.external=v.walk.map(p=>({...p}));g.externalIndex=0;g.externalDelay=i*.48;
    g.x=g.external[0].x+(i%2?.28:-.28);g.z=g.external[0].z;g.stage='arriving';g.target=root;
    if(family)g.returnWalk=v.walk.slice().reverse().map(p=>({...p}));guests.push(g);
   }return v.count;
  }
  function updateNetwork(builds){net=graph(builds);facilities.sync(builds,net)}
  function canRemove(builds,b){
   if(rides.protects(builds,b,guests)||facilities.protects(b))return false;if(!isPath(b)||!guests.length)return true;
   const n=graph(builds.filter(o=>o!==b));
   return !facilities.protects(b,n)&&guests.every(g=>g.stage==='outside'||g.stage==='gone'||((g.node===null||n.distance[g.node]>=0)&&(g.target===null||n.distance[g.target]>=0)));
  }
  // Validate an entire proposed deletion against the final network once.
  // Do not mutate guests, facilities, rides or the original park during planning.
  function canRemoveBatch(builds,removed){
   const cut=new Set(removed),remaining=builds.filter(b=>!cut.has(b));
   for(const b of removed)if(facilities.protects(b))return false;
   const active=[...rides.rides.values()].filter(r=>r.queue.length||r.riders.length);
   const owners=new Set(active.map(r=>r.id));
   if(removed.some(b=>active.some(r=>r.build===b)||b.id==='queue'&&owners.has(b.owner)))return false;
   if(!removed.some(isPath))return true;
   const n=graph(remaining),state={builds:remaining},map=active.length?M.occupancy(state):null;
   for(const r of active){
    const q=M.queueInfo(state,r.id,map);
    if((!r.def.walkUp&&!q?.connections.some(p=>M.tileKey(p)===r.entryKey))||n.distance[r.entryKey]<0||n.distance[r.exitKey]<0)return false;
   }
   if(facilities.protects(null,n))return false;
   return guests.every(g=>g.stage==='outside'||g.stage==='gone'||((g.node===null||n.distance[g.node]>=0)&&(g.target===null||n.distance[g.target]>=0)));
  }
  function setRideOpen(ride,value){
   if(!ride)return;
   rides.setOpen(ride,value);
   if(value)return;
   // Finish the current path segment, then choose a new destination.
   for(const g of guests)if(g.stage==='headingRide'&&g.rideId===ride.id){
    g.stage='wandering';g.rideId=null;g.cooldown=3;g.turnWait=0;g.thought='rideClosed';
   }
  }
  function setCap(n){activeCap=Math.max(1,Math.min(cap,n))}
  function headToShop(g,shop){
   if(g.shopId!==shop.id)g.serviceTripStart=g.visitTime;
   g.stage='headingShop';g.shopId=shop.id;g.indoorTrip=!!shop.def.indoor;
   if(g.node===shop.access.entry)return shops.join(g,shop);
   g.target=shop.route[g.node];
   return true;
  }
  function seekShop(g) {
   const shop=shops.destination(g,random);
   shops.audit(g,shop);
   if(shop)return headToShop(g,shop);
   g.stage='wandering';g.shopId=null;g.shopCooldown=12;g.shopThought='shopBusy';
   Needs.applyEvent(g,Needs.events.shopUnavailable);g.thought='shopBusy';
   return false;
  }
  function advanceShop(g){
   const shop=shops.shops.get(g.shopId);
   if(shop?.access&&(!g.indoorTrip||shops.canEnter(g,shop))){
    if(shops.join(g,shop))return true;
    const next=shop.route[g.node];
    if(g.node!==shop.access.entry&&next>=0){g.target=next;return true}
   }
   if(!g.indoorTrip)return seekShop(g);
   shops.audit(g);
   g.stage='wandering';g.shopId=null;g.indoorTrip=false;g.shopCooldown=6;g.thought='curious';
   return false;
  }
  function startShop(g){
   if(shops.wantsService(g)){
    if(seekShop(g))return true;
   }else shops.audit(g);
   if(g.stage!=='wandering'||g.shopCooldown>0)return false;
   const indoor=shops.destination(g,random,true);
   return !!indoor&&headToShop(g,indoor);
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
     g.fullRide=r.id;
     g.fullRideCooldown=FULL_RIDE_COOLDOWN;
     Needs.applyEvent(g,Needs.events.rideQueueFull);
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
  function startRide(g){
   const ride=rides.destination(g,random);
   if(!ride){g.rideDecisionCooldown=RIDE_DECISION_RETRY;return false}
   g.stage='headingRide';g.rideId=ride.id;g.queueWait=0;
   chooseNext(g);
   return true;
  }

  const priority={services:10,rest:20,carnival:30,rides:40};
  const activities=createActivityPlanner();
  for(const provider of [
   {id:'shops',priority:priority.services,headingStage:'headingShop',retryAtNode:true,leavesWhileHeading:true,
    managedStages:['shopLine','shopEntry','shopInside','shopExit'],
    eligible:g=>g.shopCooldown<=0,tryStart:startShop,advance:advanceShop,
    departureService:g=>{
     if(g.stage==='shopExit')return null;
     const shop=shops.shops.get(g.shopId);
     return shop?.access&&!M.isDown(shop.build)?shop.def:null;
    },
    onDeparture:g=>{
     const shop=shops.shops.get(g.shopId);
     if(g.stage==='headingShop'&&shop)shops.cancel(g,shop,6);
    },tickPriority:10,tick:dt=>shops.tick(dt,onPayment)},
   {id:'rest',priority:priority.rest,headingStage:'headingRest',managedStages:['resting','restApproach'],
    tryStart:rest.seek,advance:rest.advance,onDeparture:rest.release,tickPriority:40,tick:rest.tick},
   {id:'carnival',priority:priority.carnival,headingStage:'headingCarnival',leavesWhileHeading:true,
    managedStages:['carnivalWait','carnivalPlay','carnivalExit'],
    eligible:g=>g.cooldown<=0,tryStart:g=>carnival.reserve(g,guests,true),advance:carnival.advance,
    tickPriority:30,tick:dt=>carnival.tick(dt,onPayment)},
   {id:'rides',priority:priority.rides,headingStage:'headingRide',retryAtNode:true,leavesWhileHeading:true,
    // An abandoned ride previously resumed at the rest/carnival tier.
    managedStages:['queue','queueExit','riding'],skipPrioritiesThrough:priority.services,
    eligible:g=>g.cooldown<=0&&!(g.rideDecisionCooldown>0),tryStart:startRide,advance:advanceRide,
    tickPriority:20,tick:dt=>rides.tick(dt,onPayment)}
  ])activities.register(provider);

  function chooseNext(g){
   const active=activities.forStage(g.stage);
   if(active?.headingStage===g.stage&&active.advance?.(g))return;
   if(g.stage==='leaving'){if(net.distance[g.node]===0){g.stage='outside';g.inside=false;g.target=null;if(g.returnWalk){g.external=g.returnWalk;g.externalIndex=0}return}g.target=net.next[g.node];return}
   if(activities.seek(g,active?.skipPrioritiesThrough))return;
   const options=net.neighbors(g.node).filter(n=>net.distance[n]>=0);
   const preferred=options.filter(n=>n!==g.previous);
   g.target=pick(preferred.length?preferred:options)??null;
   // Tile zero is a valid node.
   if(g.target===null&&options.includes(0))g.target=0;
   if(g.target===null)g.turnWait=.5;
  }
  function thought(g){
   if(g.stage==='headingRest')return 'resting';
   if(g.stage==='headingCarnival')return 'carnivalWait';
   if(g.thought==='carnivalWin'&&g.carnivalCooldown>20)return 'carnivalWin';
   if(g.stage==='shopLine'||g.stage==='headingShop'){const def=shops.shops.get(g.shopId)?.def;return def?.seekingThought||(g.indoorTrip?'browsing':'shopping')}if(g.shopCooldown>8&&g.shopThought)return g.shopThought;if(g.stage==='riding')return 'riding';if(g.stage==='queue')return 'queue';if(g.fullRideCooldown>FULL_RIDE_COOLDOWN-4)return 'queueFull';if(g.stage==='headingRide')return 'destination';if(g.cooldown>2&&g.ridesTaken>0)return 'enjoyed';
   if(g.stage==='leaving'||g.stage==='outside')return g.hunger>84?'hungry':g.thirst>84?'thirsty':g.toilet>84?'toilet':'leaving';
   const needs=[['hungry',g.hunger],['thirsty',g.thirst],['toilet',g.toilet],['tired',100-g.stamina]];
   needs.sort((a,b)=>b[1]-a[1]);if(needs[0][1]>72)return needs[0][0];
   if(g.boredom>55)return 'bored';if(g.mood<35)return 'unhappy';return g.elapsed<6?'excited':'curious';
  }
  function move(g,dt){
   let destination;
   if(g.externalDelay>0){g.externalDelay-=dt;return}
   if(g.external&&g.externalIndex<g.external.length)destination=g.external[g.externalIndex];
   else if(g.stage==='outside')destination={x:g.x,z:OUTSIDE};
   else if(g.target!==null&&g.target>=0)destination=center(g.target);
   else return;
   const dx=destination.x-g.x,dz=destination.z-g.z,d=Math.hypot(dx,dz),step=Needs.walkingPace(g)*dt;
   if(d>.0001){g.heading=Math.atan2(dx,dz);g.walk+=Math.min(d,step)*5}
   if(d>step){g.x+=dx/d*step;g.z+=dz/d*step;return}
   g.x=destination.x;g.z=destination.z;
   if(g.external&&g.externalIndex<g.external.length){g.externalIndex++;if(g.externalIndex<g.external.length)return;g.external=null;if(g.stage==='outside'){recordDeparture(g);return}return}
   if(g.stage==='outside'){recordDeparture(g);return}
   if(g.stage==='arriving'){g.stage='wandering';g.inside=true;arrivals++;if(!parkOpen())g.departureReason='parkClosed'}
   if(g.departureReason&&g.stage==='wandering')g.stage='leaving';
   g.previous=g.node;g.node=g.target;g.target=null;
   chooseNext(g);
  }
  function recordDeparture(g){
   g.stage='gone';departures++;departureMood+=g.mood;
   const reason=g.departureReason??'visitComplete';
   departureReasons[reason]=(departureReasons[reason]||0)+1;
   lastDeparture={id:g.id,reason,mood:Math.round(g.mood),visitSeconds:Math.round(g.visitTime)};
  }
  function checkDeparture(g,dt,open){
   g.visitTime+=dt;
   const need=criticalNeed(g,balance.criticalThreshold);
   g.criticalFor=need?(g.criticalNeed===need?g.criticalFor:0)+dt:0;
   g.criticalNeed=need;
   if(g.stage==='leaving'||g.departureReason)return;
   if(g.visitTime-g.lastDepartureCheck+1e-6<departureInterval(g,open,balance))return;
   g.lastDepartureCheck=g.visitTime;
   const service=activities.forStage(g.stage)?.departureService?.(g)??null;
   g.departureReason=departureDecision(g,service,open,random,balance);
  }
  function step(dt){
   if(!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,.25);
   demand.advance(dt);
   const open=parkOpen();
   if(transport)transport.tick(dt,{room:Math.max(0,activeCap-guests.length),gate:open&&!!net.roots.length,unload,groupPresent:id=>guests.some(g=>g.groupId===id&&g.stage!=='gone')});
   else {spawnClock+=dt;if(open&&net.roots.length&&guests.length<activeCap&&spawnClock>=2.6){spawnClock=0;guests.push(make(pick(net.roots)))}else if(!net.roots.length)spawnClock=Math.min(spawnClock,2.6);}
   activities.tick(dt);
   for(const g of guests){
    g.cooldown=Math.max(0,g.cooldown-dt);
     if(g.rideDecisionCooldown>0)g.rideDecisionCooldown=Math.max(0,g.rideDecisionCooldown-dt);
    g.fullRideCooldown=Math.max(0,g.fullRideCooldown-dt);
    g.shopCooldown=Math.max(0,g.shopCooldown-dt);
    if(g.carnivalCooldown>0)g.carnivalCooldown=Math.max(0,g.carnivalCooldown-dt);
    Needs.tick(g,dt);
    if(g.inside)checkDeparture(g,dt,open);
    let activity=activities.forStage(g.stage);
    if(g.departureReason){
     activity?.onDeparture?.(g);
     activity=activities.forStage(g.stage);
     if(g.stage==='wandering'||(activity?.headingStage===g.stage&&activity.leavesWhileHeading)){
      g.stage='leaving';g.rideId=null;g.shopId=null;g.thought='leaving';
      if(g.target===null)chooseNext(g);
      activity=activities.forStage(g.stage);
     }
    }
    if(activity&&activity.headingStage!==g.stage)continue;
    if((g.stage==='wandering'||activity?.retryAtNode)&&g.target===null){
     g.turnWait-=dt;if(g.turnWait<=0)chooseNext(g);
    }
    move(g,dt);g.thinkIn-=dt;if(g.thinkIn<=0){g.thinkIn=rnd(.9,1.8);g.thought=thought(g)}
   }
   guests=guests.filter(g=>g.stage!=='gone');
  }
  function tick(dt){for(let left=Math.min(dt,1.5);left>1e-6;){const slice=Math.min(.1,left);step(slice);left-=slice}}
  function stats(){const inside=guests.filter(g=>g.inside);return {inside:inside.length,arrivals,departures,departureReasons:{...departureReasons},lastDeparture:lastDeparture&&{...lastDeparture},finalMood:departures?Math.round(departureMood/departures):null,mood:inside.length?Math.round(inside.reduce((sum,g)=>sum+g.mood,0)/inside.length):null}}
  return {registerActivity:activities.register,updateNetwork,canRemove,canRemoveBatch,setRideOpen,setCap,tick,stats,rides,shops,carnival,transport,facilities,destinationRoute:g=>destinationRoute(g,net,rides.rides,shops.shops,carnival.games,rest.sites),get guests(){return guests},get network(){return net}};
 }
 return {create,createActivityPlanner,graph,center,profileForAge,appearanceFor,hairStyles,outfits,isPath,thoughts,destinationRoute,departureDecision,departureInterval,visitBalance};
})();
if(typeof module!=='undefined')module.exports=ParkVisitors;
