'use strict';
const ParkAssetRegistry=(()=>{
 const Utilities=typeof ParkUtilities!=='undefined'?ParkUtilities:require('../simulation/utilities/manager.js');
 const WasteBins=typeof ParkWasteBins!=='undefined'?ParkWasteBins:require('../simulation/waste/bins.js');
 const Maintenance=typeof ParkConditionMaintenance!=='undefined'?ParkConditionMaintenance:require('../simulation/maintenance/condition.js');
 const UpgradeVisuals=typeof ParkUpgradeVisuals!=='undefined'?ParkUpgradeVisuals:require('./models/upgrade-visuals.js');
 // Optional asset tiers are independent of categories, condition and research.
 // Attraction and happiness compound by 20%; patience adds 50% of the T1 baseline.
 const tierProfiles=Object.freeze(Object.fromEntries([
  ['unranked',null,'Unranked'],[1,1,'Basic'],[2,2,'Established'],
  [3,3,'Major'],[4,4,'Signature'],[5,5,'Landmark']
 ].map(([key,tier,label])=>[key,Object.freeze({
  tier,label,attractionMultiplier:1.2**((tier??1)-1),queuePatienceMultiplier:1+.5*((tier??1)-1),happinessMultiplier:1.2**((tier??1)-1)
 })])));
 function tierProfile(item){
  const tier=item?.tier;
  if(tier===undefined)return tierProfiles.unranked;
  if(!Number.isInteger(tier)||tier<1||tier>5)throw new Error('Invalid asset tier for '+item.id);
  return tierProfiles[tier];
 }
 // Compile one bounded four-neighbour local graph per asset, never per guest.
 // The same unrotated tile layout drives geometry and corridor movement.
 function resolveWalkthrough(item){
  const raw=item.service?.walkthrough;if(raw===undefined)return undefined;
  const {layout,pace}=raw,{w,h,id,service}=item;
  const fail=()=>{throw Error('Invalid walk-through layout for '+id)};
  if(!service.indoor||!service.recreation||!service.centerAccess||w%2!==1||w*h>400||
   service.doorInset!==1||!Number.isFinite(pace)||pace<=0||pace>1||!Array.isArray(layout)||layout.length!==h||
   layout.some(row=>typeof row!=='string'||row.length!==w||/[^.#]/.test(row)))fail();
  const entry=(h-1)*w+Math.floor(w/2),open=[];
  for(let r=0;r<h;r++)for(let c=0;c<w;c++)if(layout[r][c]==='.'){
   const i=r*w+c;
   if((r===0||r===h-1||c===0||c===w-1)&&i!==entry)fail();
   open.push(i);
  }
  if(!open.includes(entry)||open.length<2||service.slots?.length)fail();
  const cells=new Set(open),nodes=Array(w*h).fill(null);
  for(const i of open){const c=i%w,r=Math.floor(i/w),neighbors=[c>0?i-1:-1,c<w-1?i+1:-1,r>0?i-w:-1,r<h-1?i+w:-1].filter(n=>cells.has(n));
   nodes[i]={x:2*c+1-w,z:2*r+1-h,neighbors:Object.freeze(neighbors),exitNext:null};}
  const queue=[entry],seen=new Set(queue);
  for(let k=0;k<queue.length;k++)for(const n of nodes[queue[k]].neighbors)if(!seen.has(n)){
   seen.add(n);nodes[n].exitNext=queue[k];queue.push(n);
  }
  if(seen.size!==open.length)fail();
  return Object.freeze({layout:Object.freeze([...layout]),pace,entry,nodes:Object.freeze(nodes.map(n=>n?Object.freeze(n):null))});
 }
 // Two-player recreation profiles use authored, unobstructed approach routes.
 function resolvePairedPlay(item){
  const raw=item.service?.pairedPlay;if(raw===undefined)return undefined;
  const {routes,waitSeconds,lateral,rallySeconds}=raw,{w,h,id,service}=item;
  const fail=()=>{throw Error('Invalid paired recreation for '+id)};
  if(!service.indoor||service.recreation!=='experience'||item.catalogueGroup!=='sports'||!service.centerAccess||
   w%2!==1||service.capacity!==2||service.maxCapacity!==2||service.queueCapacity||service.walkthrough||service.slots||
   !Number.isFinite(service.doorInset)||service.doorInset<=0||service.doorInset>=h||
   item.settings?.includes('visitCapacity')||!Number.isFinite(waitSeconds)||waitSeconds<=0||waitSeconds>120||
   !Number.isFinite(lateral)||lateral<=0||!Number.isFinite(rallySeconds)||rallySeconds<.25||
   !Array.isArray(routes)||routes.length!==2||routes.some(route=>!Array.isArray(route)||route.length<1||route.length>16||
    route.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||Math.abs(p[0])>=w||Math.abs(p[1])>=h)))fail();
  const [a,b]=routes.map(route=>route.at(-1));
  if(a[1]*b[1]>=0||a[0]!==b[0]||Math.abs(a[0])+lateral>=w)fail();
  return Object.freeze({routes:Object.freeze(routes.map(route=>Object.freeze(route.map(p=>Object.freeze([...p]))))),waitSeconds,lateral,rallySeconds});
 }
 const categories={
  paths:{title:'Paths',icon:'path'},
  rides:{title:'Rides',icon:'wheel',defaultGroup:'gentle',groups:[
   {key:'scenic',title:'Scenic',symbol:'ride-scenic'},
   {key:'thrill',title:'Thrill',symbol:'ride-thrill'},
   {key:'gentle',title:'Gentle',symbol:'i-wheel'},
   {key:'children',title:'Children',symbol:'i-play-area'}
  ]},
  attractions:{title:'Attractions',icon:'attractions',defaultGroup:'carnival',groups:[
   {key:'carnival',title:'Carnival',symbol:'i-carnival'},
   {key:'shows',title:'Shows',symbol:'attraction-shows',future:['Theatre','Magic show','Musical']},
   {key:'exhibitions',title:'Exhibitions',symbol:'attraction-exhibitions',future:['Museum','Aquarium']},
   {key:'experiences',title:'Experiences',symbol:'attraction-experiences',future:['Gardens']},
   {key:'events',title:'Events',symbol:'attraction-events',future:['Parade','Fireworks']},
   {key:'sports',title:'Sports',symbol:'attraction-sports',future:['Crazy golf','Rock climbing','Bowling']}
  ]},
  shops:{title:'Shops',icon:'shop',defaultGroup:'food',groups:[
   {key:'food',title:'Food',symbol:'shop-food'},
   {key:'drink',title:'Drink',symbol:'shop-drink'},
   {key:'sweet',title:'Sweets',symbol:'shop-sweet'},
   {key:'clothing',title:'Clothing',symbol:'shop-clothing'},
   {key:'gifts',title:'Gifts',symbol:'shop-gifts'},
   {key:'photoshops',title:'Photo Shops',symbol:'shop-photo'},
   {key:'premium_luxury',title:'Premium Luxury',symbol:'shop-premium'}
  ]},
  scenery:{title:'Scenery',icon:'tree',defaultGroup:'trees',groups:[
   {key:'trees',title:'Trees',icon:'tree'},
   {key:'flowers',title:'Flowers',icon:'flower'},
   {key:'shrubs',title:'Shrubs',icon:'shrubs'},
   {key:'furniture',title:'Furniture',icon:'bench'},
   {key:'lighting',title:'Lighting',icon:'lighting',future:['Ground lights','String lights']},
   {key:'water',title:'Water',icon:'water',future:['Waterfall','Reflecting pool']},
   {key:'fences',title:'Fences & Walls',icon:'fences',future:['Wooden fence','Iron railing','Stone wall']},
   {key:'structures',title:'Structures',icon:'structures',future:['Pergola','Archway','Pavilion']},
   {key:'decor',title:'Decor',icon:'decor',future:['Decorative rocks','Flagpole']},
   {key:'theming',title:'Theming',icon:'theming',future:['Pirate props','Medieval props','Sci-fi props']}
  ]},
  facilities:{title:'Facilities',icon:'facility',defaultGroup:'staff',groups:[
   {key:'staff',title:'Staff',symbol:'i-staff'},
   {key:'hygiene',title:'Hygiene',symbol:'facility-hygiene',future:['Showers']},
   {key:'medical',title:'Medical & Emergency',symbol:'facility-medical',future:['Fire station','Ambulance station','Emergency shelter']},
   {key:'waste',title:'Waste',symbol:'facility-waste'},
   {key:'utilities',title:'Utilities',symbol:'facility-utilities',future:['Power','Water']},
   {key:'security',title:'Security',symbol:'facility-security'},
   {key:'transport',title:'Transport',symbol:'facility-transport',future:['Monorail station','Cable car station','Railway station','Shuttle boat terminal']},
   {key:'logistics',title:'Industrial & Logistics',symbol:'facility-logistics',future:['Central warehouse','Delivery depot','Central kitchen','Vehicle depot']},
   {key:'hospitality',title:'Hospitality',symbol:'facility-hospitality',future:['Hotel','Holiday cabins','VIP lounge','Conference centre']},
   {key:'guest_services',title:'Guest Services',symbol:'facility-guest-services',future:['Information booth','Lost property office','Locker facility','Family care centre','Mobility hire centre']}
  ]},
  manage:{title:'Park management',icon:'chart',future:['Finances','Guest thoughts','Park rating']}
 };
 const assetCategories=new Set([...Object.keys(categories).filter(key=>key!=='facilities'),'staff','play','carnival']);
 const capabilityValidators={
  placement:value=>['publicPath','queuePath','landPurchase','scenery'].includes(value),
  paving:value=>value==='plaza',
  access:value=>['publicFrontage','plazaFrontage'].includes(value),
  maintenance:value=>value==='condition',
  injuryRisk:value=>Number.isFinite(value)&&value>=0&&value<=1,
  // The renderer resolves these keys against its actual model families at startup.
  model:value=>typeof value==='string'&&/^[a-zA-Z][a-zA-Z0-9_]*$/.test(value)&&!['constructor','prototype'].includes(value),
  catalogueArt:value=>typeof value==='string'&&/^art-[a-z][a-z0-9_-]*$/.test(value)
 };
 const definitionKeys=new Set([
  'id','name','description','cat','w','h','height','cost','catalogueCategory','catalogueGroup','catalogueOrder','tier','tags',
  'capabilities','facing','ports','access','placementEffect','clearancePadding','construction','utilities','sceneryInfluence',
  'lights','groundLight','visualAttachments','upgradeMaterialGroups','maintenanceProfile','maintenanceStats','conditionProfile',
  'service','ride','carnival','amenity','track','coasterProfile','coasterStation','attendantPost','settings','unlockRequirements',
  'staffRest','staffWelfare','recruitment','researchPosts','mechanicBase','medicalFacility','securityOffice','securityCamera',
  'wasteReceiver','wasteDisposal','sanitation','linkedAddon'
 ]);
 const serviceKeys=new Set([
  'activity','attractiveness','capacity','centerAccess','doorInset','durationRange','dwellVariation','effects',
  'indoor','maxCapacity','merchandise','moodBonus','pairedPlay','price','queueCapacity','recreation','seconds',
  'seekWithoutShop','seekingThought','servedThought','slots','tables','takeaway','unit','visitRelief','waitingThought','walkthrough'
 ]);
 const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
 const nonnegative=value=>Number.isFinite(value)&&value>=0;
 // Public-path sockets are independent of dedicated queue ports. Until the
 // provider migration, explicit layouts are an authoring/test contract only.
 function resolvePublicAccess(item){
  const a=item.access;if(a===undefined)return;
  const invalid=()=>{throw new Error('Invalid public access for '+item.id)};
  if(!record(a)||Object.keys(a).some(k=>!['queue','entrance','exit'].includes(k))||a.queue!==false||
     !item.capabilities?.access||item.ports||item.ride||item.track||item.coasterProfile||
     !(item.service||item.carnival)||item.catalogueOrder!==undefined)invalid();
  const socket=p=>{
   if(!record(p)||Object.keys(p).some(k=>!['x','z'].includes(k))||![p.x,p.z].every(Number.isSafeInteger))invalid();
   const {x,z}=p,{w,h}=item;
   if(x>=0&&x<w&&(z===-1||z===h))return Object.freeze({x,z,dx:0,dz:z===-1?-1:1});
   if(z>=0&&z<h&&(x===-1||x===w))return Object.freeze({x,z,dx:x===-1?-1:1,dz:0});
   invalid();
  };
  return Object.freeze({queue:false,entrance:socket(a.entrance),exit:socket(a.exit)});
 }
 function validateService(item,capabilities){
  const s=item.service;
  if(s===undefined)return;
  const invalid=()=>{throw Error('Invalid service for '+item.id);};
  if(!record(s)||!['shops','attractions'].includes(item.cat)||!capabilities.access||
     !Number.isSafeInteger(s.capacity)||s.capacity<1||!Number.isFinite(s.seconds)||s.seconds<=0||
     !nonnegative(s.price)||!record(s.effects))invalid();
  for(const key of Object.keys(s))if(!serviceKeys.has(key))throw Error('Unknown service property for '+item.id+': '+key);
  for(const key of ['indoor','centerAccess','seekWithoutShop'])if(s[key]!==undefined&&typeof s[key]!=='boolean')invalid();
  for(const key of ['doorInset','dwellVariation','moodBonus','visitRelief'])if(s[key]!==undefined&&!nonnegative(s[key]))invalid();
  if(s.maxCapacity!==undefined&&(!Number.isSafeInteger(s.maxCapacity)||s.maxCapacity<s.capacity)||
     s.queueCapacity!==undefined&&(!Number.isSafeInteger(s.queueCapacity)||s.queueCapacity<0)||
     s.durationRange!==undefined&&(!Array.isArray(s.durationRange)||s.durationRange.length!==2||
      !s.durationRange.every(v=>Number.isFinite(v)&&v>0)||s.durationRange[0]>s.durationRange[1])||
     s.activity!==undefined&&(!s.indoor||!['dining','indoorAttraction'].includes(s.activity)))invalid();
  for(const [need,effect] of Object.entries(s.effects)){
   if(!['hunger','thirst','toilet'].includes(need)||!record(effect)||
      Object.keys(effect).some(key=>!['threshold','relief'].includes(key))||
      ![effect.threshold,effect.relief].every(v=>nonnegative(v)&&v<=100))invalid();
  }
 }
 // Resolve once at registration. Explicit overrides win; rule order is priority.
 const placementDefaults=Object.freeze({tags:Object.freeze({nature:'grow'}),categories:Object.freeze({scenery:'drop'})});
 function resolvePlacementEffect(item){
  if(item.placementEffect!==undefined){
   if(!['none','grow','drop'].includes(item.placementEffect)||item.placementEffect!=='none'&&item.cat!=='scenery')
    throw new Error('Invalid placement effect for '+item.id);
   return item.placementEffect;
  }
  // Only lightweight scenery participates; operational construction remains separate.
  if(item.cat!=='scenery')return undefined;
  for(const [tag,effect] of Object.entries(placementDefaults.tags))if(item.tags?.includes(tag))return effect;
  return placementDefaults.categories[item.cat];
 }
 // Operational profiles are resolved once, independently of cosmetic placement.
 const constructionProfiles=Object.freeze({
  assembly:Object.freeze({shell:4,finish:4,lift:2.4}),
  track:Object.freeze({shell:6,finish:10,lift:5.4})
 });
 const constructionCategories=new Set(['rides','play','carnival','attractions','shops','staff']);
 const legacyLifts=Object.freeze({office:3.45,shop:2.55,assembly:5.4});
 function resolveConstruction(item){
  const raw=item.construction,operational=constructionCategories.has(item.cat)&&!item.capabilities?.placement;
  // Save-only records without a schedule retain their historic instant placement.
  if(raw===undefined&&(!operational||item.catalogueOrder===undefined))return undefined;
  if(!operational||!raw&&raw!==undefined||raw!==undefined&&(typeof raw!=='object'||Array.isArray(raw)))
   throw new Error('Invalid construction for '+item.id);
  const c=raw??{},profile=c.profile??'assembly';
  for(const key of Object.keys(c)){
   if(!['profile','style','geometry','shell','finish','lift','trackPreset'].includes(key))
    throw Error('Unknown construction property for '+item.id+': '+key);
  }
  if(!Object.hasOwn(constructionProfiles,profile)||c.profile===null)
   throw new Error('Invalid construction profile for '+item.id);
  if(c.style!==undefined&&(!Object.hasOwn(legacyLifts,c.style)||profile!=='assembly'))
   throw new Error('Invalid construction style for '+item.id);
  const geometry=c.geometry===undefined?(profile==='track'?'custom':'generic'):c.geometry;
  if(!['generic','custom'].includes(geometry)||profile==='track'&&geometry!=='custom')
   throw new Error('Invalid construction geometry for '+item.id);
  if(profile==='track'){
   if(typeof c.trackPreset!=='string'||!/^[a-z][a-z0-9_]*$/.test(c.trackPreset)||item.track)
    throw new Error('Invalid construction track preset for '+item.id);
  }else if(c.trackPreset!==undefined)throw new Error('Invalid construction track preset for '+item.id);
  const defaults=constructionProfiles[profile];
  const shell=c.shell===undefined?defaults.shell:c.shell;
  const finish=c.finish===undefined?defaults.finish:c.finish;
  const lift=c.lift===undefined?(c.style===undefined?defaults.lift:legacyLifts[c.style]):c.lift;
  if(![shell,finish].every(n=>Number.isFinite(n)&&n>0)||!Number.isFinite(shell+finish)||!Number.isFinite(lift)||lift<0)
   throw new Error('Invalid construction timing or lift for '+item.id);
  // Preserve legacy style metadata and allow a profile-only declaration.
  return {...c,profile,geometry,shell,finish,lift};
 }
 // Ground lights are authored in unrotated model-centred world units.
 // Normalize once; old centred groundLight records remain accepted.
 function resolveLights(item){
  if(item.lights===undefined&&item.groundLight===undefined)return undefined;
  const invalid=()=>{throw new Error('Invalid ground lights for '+item.id)};
  if(item.lights!==undefined&&item.groundLight!==undefined)invalid();
  const raw=item.lights===undefined?[item.groundLight]:item.lights;
  if(!Array.isArray(raw)||!raw.length||raw.length>128)invalid();
  return Object.freeze(Array.from(raw,light=>{
   if(!light||typeof light!=='object'||Array.isArray(light)||Object.keys(light).some(k=>!['x','z','height','radius','spread','strength','color'].includes(k)))invalid();
   const {x=0,z=0,height,radius,spread=1.2,strength=.30,color}=light;
   if(![x,z,strength].every(Number.isFinite)||strength<=0||strength>1||
      (height!==undefined&&(!Number.isFinite(height)||height<=0))||
      (radius!==undefined&&(!Number.isFinite(radius)||radius<=0||radius>64))||
      (radius===undefined&&(height===undefined||!Number.isFinite(spread)||spread<=0||height*spread>64))||
      (radius!==undefined&&light.spread!==undefined)||
      (color!==undefined&&(typeof color!=='string'||!/^#[0-9a-f]{6}$/i.test(color))))invalid();
   return Object.freeze({x,z,strength,...(height===undefined?{}:{height}),...(radius===undefined?{spread}:{radius}),...(color===undefined?{}:{color:color.toLowerCase()})});
  }));
 }
 // Optional stationary staff post in unrotated model-centred world units.
 function resolveAttendantPost(item){
  const post=item.attendantPost;
  if(post===undefined)return undefined;
  const invalid=()=>{throw new Error('Invalid attendant post for '+item.id)};
  if(!item.ride||item.ride.operational===false||!post||typeof post!=='object'||Array.isArray(post)||
     Object.keys(post).some(k=>!['access','x','y','z','facing','approach'].includes(k))||
     post.access!=='exit'||!item.ports?.some(p=>p.role===post.access)||
     !Number.isFinite(post.facing)||Math.abs(post.facing)>2*Math.PI||
     !Array.isArray(post.approach)||!post.approach.length||post.approach.length>8)invalid();
  const point=p=>{
   if(!p||typeof p!=='object'||![p.x,p.y,p.z].every(Number.isFinite)||
      Math.abs(p.x)>item.w||Math.abs(p.z)>item.h||p.y<0||(item.height!==undefined&&p.y>item.height))invalid();
   return Object.freeze({x:p.x,y:p.y,z:p.z});
  };
  return Object.freeze({...point(post),access:post.access,facing:post.facing,approach:Object.freeze(post.approach.map(p=>{
   if(!p||Object.keys(p).some(k=>!['x','y','z'].includes(k)))invalid();
   return point(p);
  }))});
 }
 // Stationary audience metadata is validated and frozen once at registration.
 function resolveStationaryRide(item){
  const ride=item.ride;
  if(ride?.motion!=='stationary')return undefined;
  const invalid=()=>{throw new Error('Invalid stationary ride for '+item.id)};
  if(item.track||ride.wheel||ride.walkUp||ride.spinRate!==undefined||
     ride.operational===false||!Number.isFinite(ride.duration)||ride.duration<=0||
     (ride.dispatchDelay!==undefined&&(!Number.isFinite(ride.dispatchDelay)||ride.dispatchDelay<=0))||
     !Array.isArray(ride.slots)||!ride.slots.length||ride.slots.length>512||
     !Array.isArray(item.ports)||item.ports.filter(p=>p?.role==='entrance').length!==1||
     item.ports.filter(p=>p?.role==='exit').length!==1)invalid();
  const portKeys=new Set();
  for(const p of item.ports){
   if(!p||!['entrance','exit'].includes(p.role)||![p.x,p.z,p.dx,p.dz].every(Number.isInteger)||
      Math.abs(p.dx)+Math.abs(p.dz)!==1||
      !(p.dx===-1&&p.x===-1&&p.z>=0&&p.z<item.h||
        p.dx===1&&p.x===item.w&&p.z>=0&&p.z<item.h||
        p.dz===-1&&p.z===-1&&p.x>=0&&p.x<item.w||
        p.dz===1&&p.z===item.h&&p.x>=0&&p.x<item.w))invalid();
   const key=p.x+':'+p.z;
   if(portKeys.has(key))invalid();
   portKeys.add(key);
  }
  const positions=new Set();
  const slots=Object.freeze(Array.from(ride.slots,slot=>{
   if(!slot||![slot.x,slot.y,slot.z,slot.heading??0].every(Number.isFinite)||
      Math.abs(slot.x)>item.w||Math.abs(slot.z)>item.h||slot.y<0||
      (item.height!==undefined&&slot.y>item.height)||
      (slot.accessible!==undefined&&typeof slot.accessible!=='boolean'))invalid();
   const key=slot.x+':'+slot.y+':'+slot.z;
   if(positions.has(key))invalid();
   positions.add(key);
   return Object.freeze({x:slot.x,y:slot.y,z:slot.z,heading:slot.heading??0,accessible:slot.accessible===true});
  }));
  return Object.freeze({...ride,slots});
 }
 const Configuration=typeof ParkAssetConfiguration!=='undefined'?ParkAssetConfiguration:require('./configuration.js');
 function create(definitions,configuration=Configuration.builtins,trackProfiles,constructionProfiles){
  const items=Object.create(null),members=new Map(),orders=new Set();
  for(const item of definitions){
   if(!record(item))throw Error('Invalid asset definition');
   const {id,cat,w,h,catalogueOrder,catalogueGroup,catalogueCategory=cat,capabilities={}}=item;
   if(typeof id!=='string'||!/^[a-z][a-z0-9_]*$/.test(id))throw new Error('Invalid asset ID: '+id);
   if(Object.hasOwn(items,id))throw new Error('Duplicate asset ID: '+id);
   for(const key of Object.keys(item))if(!definitionKeys.has(key))throw Error('Unknown asset property for '+id+': '+key);
   if(typeof item.name!=='string'||!item.name.trim())throw Error('Invalid name for '+id);
   if(!nonnegative(item.cost))throw Error('Invalid cost for '+id);
   if(!record(capabilities))throw Error('Invalid capabilities for '+id);
   if(item.facing!==undefined&&typeof item.facing!=='boolean')throw Error('Invalid facing for '+id);
   if(item.tags!==undefined&&(!Array.isArray(item.tags)||Array.from(item.tags).some(tag=>typeof tag!=='string'||!tag.trim())))
    throw Error('Invalid tags for '+id);
   validateService(item,capabilities);
   tierProfile(item); // Validate metadata once; no per-instance tier state.
   const utilities=Utilities.resolveProfile(item);
   if(![w,h].every(n=>Number.isSafeInteger(n)&&n>0))throw new Error('Invalid footprint for '+id);
   const publicAccess=resolvePublicAccess(item);
   if((item.description!==undefined||catalogueOrder!==undefined)&&(typeof item.description!=='string'||!item.description.trim()||item.description.length>240))throw new Error('Invalid description for '+id);
   if((item.height!==undefined||capabilities.placement!=='landPurchase')&&(!Number.isFinite(item.height)||item.height<=0))throw new Error('Invalid height for '+id);
   if(!assetCategories.has(cat))throw new Error('Unknown category for '+id+': '+cat);
   if(capabilities.paving!==undefined&&capabilities.placement!=='publicPath')throw Error('Paving requires a public path: '+id);
   if(capabilities.injuryRisk!==undefined&&!item.ride)throw new Error('Injury risk requires a ride: '+id);
   for(const [name,value] of Object.entries(capabilities)){
    if(!Object.hasOwn(capabilityValidators,name))throw new Error('Unknown capability for '+id+': '+name);
    if(!capabilityValidators[name](value))throw new Error('Invalid capability for '+id+': '+name);
   }
   if(item.securityCamera!==undefined){
    const c=item.securityCamera;
    if(cat!=='staff'||!c||typeof c!=='object'||Array.isArray(c)||Object.keys(c).some(k=>!['radius','deterrence','viewHeight','viewPitch','viewOffset','viewAspect','viewFov','scanHoldSeconds','scanTurnSeconds','scanStepDegrees'].includes(k))||!Number.isSafeInteger(c.radius)||c.radius<1||c.radius>32||!Number.isFinite(c.deterrence)||c.deterrence<0||c.deterrence>=1||!Number.isFinite(c.viewHeight)||c.viewHeight<=0||c.viewHeight>item.height||!Number.isFinite(c.viewPitch)||Math.abs(c.viewPitch)>Math.PI/2||!Number.isFinite(c.viewOffset)||c.viewOffset<0||c.viewOffset>Math.min(w,h)||!Number.isFinite(c.viewAspect)||c.viewAspect<.5||c.viewAspect>4||(c.viewFov!==undefined&&(!Number.isFinite(c.viewFov)||c.viewFov<35||c.viewFov>95))||!Number.isFinite(c.scanHoldSeconds)||c.scanHoldSeconds<=0||c.scanHoldSeconds>600||!Number.isFinite(c.scanTurnSeconds)||c.scanTurnSeconds<=0||c.scanTurnSeconds>60||!Number.isInteger(c.scanStepDegrees)||c.scanStepDegrees<1||c.scanStepDegrees>180||360%c.scanStepDegrees!==0||item.facing!==true)throw new Error('Invalid security camera definition for '+id);
   }
   if(item.medicalFacility!==undefined){
    const f=item.medicalFacility;
    if(cat!=='staff'||capabilities.access!=='publicFrontage'||!f||typeof f!=='object'||Array.isArray(f)||Object.keys(f).some(k=>!['capacity','severities','door','beds','standby'].includes(k))||!Number.isSafeInteger(f.capacity)||f.capacity<1||f.capacity>100||!Array.isArray(f.severities)||!f.severities.length||new Set(f.severities).size!==f.severities.length||f.severities.some(k=>!['minor','major','critical'].includes(k)))throw new Error('Invalid medical facility for '+id);
    const anchor=a=>a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).every(k=>['x','y','z'].includes(k))&&[a.x,a.y,a.z].every(Number.isFinite)&&Math.abs(a.x)<w&&Math.abs(a.z)<h&&a.y>=0&&a.y<item.height;
    const positions=list=>Array.isArray(list)&&list.every(anchor)&&new Set(list.map(a=>a.x+':'+a.z)).size===list.length;
    if(!anchor(f.door)||f.door.z<=0||!positions(f.beds)||f.beds.length!==f.capacity||!positions(f.standby)||f.standby.length>16)throw new Error('Invalid medical anchors for '+id);
   }
   if(item.securityOffice!==undefined){
    const office=item.securityOffice;
    if(cat!=='staff'||capabilities.access!=='publicFrontage'||!office||typeof office!=='object'||Array.isArray(office)||Object.keys(office).some(key=>key!=='cameraCapacity')||!Number.isSafeInteger(office.cameraCapacity)||office.cameraCapacity<1||office.cameraCapacity>1000)throw new Error('Invalid security office capacity for '+id);
   }
   if(item.researchPosts!==undefined&&(!Number.isInteger(item.researchPosts)||item.researchPosts<1||item.researchPosts>8||capabilities.access!=='publicFrontage'))throw new Error('Invalid research posts for '+id);
   if(item.sceneryInfluence!==undefined){
    const s=item.sceneryInfluence;
    if(cat!=='scenery'||!s||typeof s!=='object'||Array.isArray(s)||!Number.isInteger(s.radius)||s.radius<1||s.radius>16||!Number.isFinite(s.strength)||s.strength<=0||s.strength>1)
     throw new Error('Invalid scenery influence for '+id);
   }
   if(item.clearancePadding!==undefined&&(!Number.isFinite(item.clearancePadding)||item.clearancePadding<0))
    throw new Error('Invalid horizontal clearance padding for '+id);
   let trackProfile,coasterStation;
   if(item.coasterProfile!==undefined){
    const Profiles=typeof ParkTrackProfiles!=='undefined'?ParkTrackProfiles:require('../simulation/tracks/profiles.js');
    trackProfile=(constructionProfiles??Profiles.drafts).get(item.coasterProfile);
    coasterStation=Profiles.resolveStation(item,trackProfile);
   }
   if(item.track){
    const TrackProfiles=typeof ParkTrackProfiles!=='undefined'?ParkTrackProfiles:require('../simulation/tracks/profiles.js');
    const profile=(trackProfiles??TrackProfiles.builtins).get(item.track.profile);
    trackProfile=profile;
    if(!profile||profile.mode==='flat-channel'&&(![item.track.launch,item.track.return,item.track.dock].every(Number.isInteger)||
     item.track.launch<0||item.track.return<0||item.track.launch>=w||item.track.return>=w||
     item.track.launch===item.track.return||item.track.dock<0||item.track.dock+1>=h))
     throw new Error('Invalid track profile or station anchors for '+id);
   }
   // Individual scores opt in; existing races retain their original format.
   if(item.carnival?.scoreTarget!==undefined&&(cat!=='carnival'||!Number.isFinite(item.carnival.scoreTarget)||item.carnival.scoreTarget<=0||item.carnival.scoreTarget>1||item.carnival.capacity!==1))
    throw new Error('Invalid individual carnival score target for '+id);
   const recreation=item.service?.recreation;
   if(recreation!==undefined){
    const service=item.service,group=service.pairedPlay&&recreation==='experience'?'sports':{exhibition:'exhibitions',experience:'experiences'}[recreation];
    if(!group||cat!=='attractions'||catalogueGroup!==group||!service.indoor||Object.keys(service.effects??{}).length||service.merchandise||service.takeaway||
     !Number.isInteger(service.capacity)||service.capacity<1||!Number.isFinite(service.seconds)||service.seconds<=0||
     !Number.isFinite(service.attractiveness)||service.attractiveness<=0||service.attractiveness>1||service.activity!=='indoorAttraction')
     throw new Error('Invalid indoor recreation service for '+id);
   }
   if(item.service?.merchandise!==undefined){
    const Merchandise=typeof ParkVisitorItems!=='undefined'?ParkVisitorItems:require('./visitor-items.js');
    if(!item.service.indoor||!Merchandise.get(item.service.merchandise)||!Number.isSafeInteger(item.service.price)||item.service.price<0||Object.keys(item.service.effects??{}).length)
     throw new Error('Invalid merchandise service for '+id);
   }
   const stationaryRide=resolveStationaryRide(item);
   const placementEffect=resolvePlacementEffect(item);
   const construction=resolveConstruction(item);
   const resolved=placementEffect===undefined||placementEffect===item.placementEffect?item:{...item,placementEffect};
   const visualMetadata=UpgradeVisuals.normalizeAsset(item),lights=resolveLights(item),attendantPost=resolveAttendantPost(item);
   const registered=Object.keys(visualMetadata).length||lights!==undefined||attendantPost!==undefined||stationaryRide!==undefined?{...resolved,...visualMetadata,...(lights===undefined?{}:{lights}),...(attendantPost===undefined?{}:{attendantPost}),...(stationaryRide===undefined?{}:{ride:stationaryRide})}:resolved;
   const amenity=item.amenity;
   if(amenity?.diningPreference!==undefined&&(!Number.isFinite(amenity.diningPreference)||amenity.diningPreference<=0||!Array.isArray(amenity.slots)||!amenity.slots.length))throw new Error('Invalid dining amenity for '+id);
   if(amenity?.slots?.some(slot=>slot.heading!==undefined&&!Number.isFinite(slot.heading)))throw new Error('Invalid amenity seat heading for '+id);
   const takeaway=item.service?.takeaway;
   if(takeaway!==undefined&&(!record(takeaway)||Object.keys(takeaway).some(key=>!['minutes','units'].includes(key))||
    item.service.indoor||!Number.isFinite(takeaway.minutes)||takeaway.minutes<=0||
    !Number.isSafeInteger(takeaway.units)||takeaway.units<1))
    throw new Error('Invalid takeaway definition for '+id);
   const WasteFacilityState=typeof ParkWasteFacilityState!=='undefined'?ParkWasteFacilityState:require('../simulation/waste/facility-state.js');
   WasteFacilityState.validate(item);
   const conditionProfile=Maintenance.resolveProfile(item);
   items[id]=construction===undefined&&conditionProfile===undefined&&!Object.hasOwn(registered,'conditionProfile')?registered:{...registered,
    ...(construction===undefined?{}:{construction}),conditionProfile};
   if(publicAccess!==undefined)items[id]={...items[id],access:publicAccess};
   if(utilities!==undefined)items[id]={...items[id],utilities};
   if(item.medicalFacility)items[id]={...items[id],medicalFacility:Object.freeze({...item.medicalFacility,severities:Object.freeze([...item.medicalFacility.severities]),door:Object.freeze({...item.medicalFacility.door}),beds:Object.freeze(item.medicalFacility.beds.map(a=>Object.freeze({...a}))),standby:Object.freeze(item.medicalFacility.standby.map(a=>Object.freeze({...a})))})};
   if(item.securityOffice)items[id]={...items[id],securityOffice:Object.freeze({...item.securityOffice})};
   if(item.securityCamera)items[id]={...items[id],securityCamera:Object.freeze({...item.securityCamera})};
   const pairedPlay=resolvePairedPlay(item);
   if(pairedPlay)items[id]={...items[id],service:Object.freeze({...items[id].service,pairedPlay})};
   const walkthrough=resolveWalkthrough(item);
   if(walkthrough)items[id]={...items[id],service:Object.freeze({...items[id].service,walkthrough})};
   const wasteDisposal=WasteBins.resolveDefinition(item);
   if(wasteDisposal)items[id]={...items[id],wasteDisposal};
   if(coasterStation)items[id]={...items[id],coasterStation,coasterTrackProfile:trackProfile,ports:coasterStation.ports,
    ...(item.ride.motion==='pillar-coaster'?{ride:{...item.ride,slots:trackProfile.slots}}:{})};
   else if(trackProfile)items[id]={...items[id],trackProfile};
   if(item.mechanicBase!==undefined){
    const positions=item.mechanicBase?.positions;
    if(capabilities.access!=='publicFrontage'||!Array.isArray(positions)||!positions.length||positions.length>16||
     positions.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||Math.abs(p[0])>=w||p[1]<=0||p[1]>=2*h))
     throw new Error('Invalid mechanic base for '+id);
    items[id]={...items[id],mechanicBase:Object.freeze({positions:Object.freeze(positions.map(p=>Object.freeze([...p])))})};
   }
   const fleet=item.ride?.fleet;
   if(fleet!==undefined){
    const slots=item.ride.slots;
    if(!fleet||item.ride.motion!=='custom-track'||!item.track||!Number.isFinite(item.track.speed)||item.track.speed<=0||
     fleet.count!==1||!Number.isInteger(fleet.maxCount)||fleet.maxCount<1||fleet.maxCount>4||!Number.isInteger(fleet.passengers)||
     !Array.isArray(slots)||slots.length>32||fleet.passengers<1||fleet.passengers>slots.length||
     !Number.isInteger(fleet.dispatch)||fleet.dispatch<5||fleet.dispatch>30||
     !Number.isInteger(fleet.spacing)||fleet.spacing<4||fleet.spacing>10||
     !slots.every(slot=>slot&&[slot.forward,slot.lateral,slot.y].every(Number.isFinite)))
     throw new Error('Invalid ride fleet for '+id);
    items[id]={...items[id],ride:Object.freeze({...item.ride,fleet:Object.freeze({...fleet}),
     slots:Object.freeze(slots.map(slot=>Object.freeze({...slot})))})};
   }
   const trainConfiguration=item.ride?.trainConfiguration;
   if(trainConfiguration!==undefined){
    const profile=items[id].coasterTrackProfile,train=profile?.train,slots=profile?.slots?.filter(s=>s.car===0);
    const t=trainConfiguration;
    if(!t||item.ride.motion!=='pillar-coaster'||!train||!slots?.length||t.cars!==train.cars||
     !Number.isInteger(t.maxCars)||t.maxCars<t.cars||t.maxCars>16||
     !Number.isInteger(t.passengers)||t.passengers<1||t.passengers!==slots.length||t.maxPassengers!==slots.length||
     !Number.isInteger(t.dispatch)||t.dispatch<5||t.dispatch>30)throw new Error('Invalid train configuration for '+id);
    items[id]={...items[id],ride:Object.freeze({...items[id].ride,trainConfiguration:Object.freeze({...t})})};
   }
   const settings=configuration===Configuration.builtins&&conditionProfile?.mechanic?
    [...new Set([...(item.settings??[]),'maintenancePolicy'])]:item.settings;
   if(settings!==undefined)items[id]={...items[id],settings:configuration.resolve({...items[id],settings})};
   if(catalogueOrder===undefined&&catalogueGroup===undefined&&item.catalogueCategory===undefined)continue;
   if(id.endsWith('_legacy')||item.linkedAddon!==undefined)throw Error('Non-public asset in catalogue: '+id);
   if(!Number.isSafeInteger(catalogueOrder)||catalogueOrder<0)throw new Error('Invalid catalogue order for '+id);
   if(!Object.hasOwn(categories,catalogueCategory))throw new Error('Unknown catalogue category for '+id+': '+catalogueCategory);
   const groups=categories[catalogueCategory].groups;
   if(groups?!groups.some(group=>group.key===catalogueGroup):catalogueGroup!==undefined)
    throw new Error('Unknown catalogue group for '+id+': '+catalogueGroup);
   const orderKey=JSON.stringify([catalogueCategory,catalogueGroup,catalogueOrder]);
   if(orders.has(orderKey))throw Error('Duplicate catalogue order for '+id);
   orders.add(orderKey);
   if(!members.has(catalogueCategory))members.set(catalogueCategory,[]);
   members.get(catalogueCategory).push(item);
  }

  const catalogue={};
  for(const [key,{groups,...category}] of Object.entries(categories)){
   const ordered=(members.get(key)??[]).sort((a,b)=>a.catalogueOrder-b.catalogueOrder);
   if(groups){
    const groupEntries=groups.map(group=>({...group,ids:ordered.filter(item=>item.catalogueGroup===group.key).map(item=>item.id)}));
    const {defaultGroup,...label}=category;
    catalogue[key]={...label,ids:groupEntries.flatMap(group=>group.ids),groups:groupEntries};
    if(defaultGroup)catalogue[key].defaultGroup=defaultGroup;
   }else{
    catalogue[key]={...category,ids:ordered.map(item=>item.id)};
   }
  }
  return {items,catalogue};
 }
 return {create,constructionProfiles,tierProfiles,tierProfile};
})();
if(typeof module!=='undefined')module.exports=ParkAssetRegistry;
