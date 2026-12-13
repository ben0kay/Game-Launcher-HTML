'use strict';
const ParkModel=(function createForMap(definition){
 const Limits=typeof ParkLimits!=='undefined'?ParkLimits:require('./simulation/limits.js');
 const T=typeof ParkTrack!=='undefined'?ParkTrack:require('./simulation/tracks/track.js');
 const AssetRegistry=typeof ParkAssetRegistry!=='undefined'?ParkAssetRegistry:require('./assets/registry.js');
 const definitions=typeof ParkAssetDefinitions!=='undefined'?ParkAssetDefinitions:require('./assets/definitions.js');
 const {items,catalogue}=AssetRegistry.create(definitions);
 const layouts=typeof ParkAssetLayouts!=='undefined'?ParkAssetLayouts:require('./assets/layouts.js');
 const Migrations=typeof ParkSaveMigrations!=='undefined'?ParkSaveMigrations:require('./persistence/migrations.js');
 const MapSlots=typeof ParkMapSlots!=='undefined'?ParkMapSlots:require('./persistence/map-slots.js');
 const {stamp,restoreBuilding}=Migrations.create(items,layouts);
 const Progression=typeof ParkProgression!=='undefined'?ParkProgression:require('./simulation/progression/state.js');
 const progressionDefinitions=typeof ParkProgressionDefinitions!=='undefined'?ParkProgressionDefinitions:require('./assets/progression/definitions.js');
 const progression=Progression.create(items,progressionDefinitions);
 const UpgradeRegistry=typeof ParkUpgradeRegistry!=='undefined'?ParkUpgradeRegistry:require('./simulation/progression/upgrade-registry.js');
 const upgradeDefinitions=typeof ParkUpgradeDefinitions!=='undefined'?ParkUpgradeDefinitions:require('./assets/progression/upgrades.js');
 const upgrades=UpgradeRegistry.create(items,progressionDefinitions,upgradeDefinitions);
 const UpgradeEffects=typeof ParkUpgradeEffects!=='undefined'?ParkUpgradeEffects:require('./simulation/progression/upgrade-effects.js');
 const upgradeEffects=UpgradeEffects.create(upgrades);
 const UpgradeState=typeof ParkUpgradeState!=='undefined'?ParkUpgradeState:require('./simulation/progression/upgrade-state.js');
 const upgradeState=UpgradeState.create(upgrades,upgradeEffects,progression.blueprintAvailability,b=>constructing(b));
 const Payroll=typeof ParkPayroll!=='undefined'?ParkPayroll:require('./simulation/staff/payroll.js');
 const Statistics=typeof ParkStatistics!=='undefined'?ParkStatistics:require('./simulation/progression/statistics.js');
 const assetAvailability=(s,id)=>progression.assetStatus(s.progression,id);
 const progressionPrerequisites=(s,kind,id)=>progression.prerequisiteStatus(s.progression,kind,id);
 const placementLock=(s,id)=>progression.placementLock(s.progression,id);
 const {clock}=typeof ParkCalendar!=='undefined'?ParkCalendar:require('./simulation/time-climate/calendar.js');
 const weather=typeof ParkWeather!=='undefined'?ParkWeather:require('./simulation/time-climate/weather-system.js');
 const Maps=typeof ParkMapConfiguration!=='undefined'?ParkMapConfiguration:require('./maps/configuration.js');
 const defaultMap=typeof ParkSunshineMeadows!=='undefined'?ParkSunshineMeadows:require('./maps/sunshine-meadows.js');
 if(definition&&definition!==defaultMap&&definition.id===defaultMap.id)throw new Error('Map variants require a distinct id');
 const MAP=Maps.create(definition??defaultMap);
 const mapIdentity=MAP.id===defaultMap.id?{}:{mapId:MAP.id};
 const SAVE='gpt-theme-park-save-v1',MAPS='gpt-theme-park-maps-v1',PREF='gpt-theme-park-settings-v1';
 const {tile:TILE,starter:STARTER,starterTiles,bounds:BOUNDS,land:LAND,frontage:FRONTAGE,
  arrival:ARRIVAL,parkingSlots:PARKING_SLOTS,keyCount:KEY_COUNT,arrivalShoreX,
  inside,tileKey,tilePosition,validKey,adjacentKeys,gateKeys,reserved}=MAP;
 const SIZE=STARTER.w,GRID=SIZE/TILE,PLOT=items.land.w,PLOT_PRICE=items.land.cost;
 const starterOwns=(x,z)=>x>=starterTiles.minX&&x<starterTiles.maxX&&z>=starterTiles.minZ&&z<starterTiles.maxZ;
 function plotAt(x,z) {
  if(!inside(x,z)||starterOwns(x,z))return null;
  const sx=starterTiles.minX,sz=starterTiles.minZ;
  const origin=z>=sz&&x>=starterTiles.maxX?starterTiles.maxX:sx;
  const p={x:origin+Math.floor((x-origin)/PLOT)*PLOT,z:sz+Math.floor((z-sz)/PLOT)*PLOT};
  return inside(p.x,p.z)&&inside(p.x+PLOT-1,p.z+PLOT-1)?p:null;
 }
 const plotKey=p=>p.x+':'+p.z,parcelCache=new WeakMap(),emptyPlots=new Set();
 function parcelSet(parcels) {
  if(!parcels?.length)return emptyPlots;
  let set=parcelCache.get(parcels);
  if(!set){set=new Set(parcels.map(plotKey));parcelCache.set(parcels,set)}
  return set;
 }
 function owns(x,z,plots) {
  if(starterOwns(x,z))return true;
  const p=plotAt(x,z);
  return !!p&&plots.has(plotKey(p));
 }
 function owned(s,x,z){return inside(x,z)&&owns(x,z,parcelSet(s.parcels))}
 function touchesOwned(p,plots) {
  for(let n=0;n<PLOT;n++){
   if(owns(p.x+n,p.z-1,plots)||owns(p.x+n,p.z+PLOT,plots)||
      owns(p.x-1,p.z+n,plots)||owns(p.x+PLOT,p.z+n,plots))return true;
  }
  return false;
 }
 // Both selection modes share ownership, connectivity and affordability checks.
 function landSelection(s,candidates) {
  const plots=new Map(),existing=parcelSet(s.parcels);
  const fail=(reason,plots=[])=>({ok:false,reason,plots,cost:plots.length*PLOT_PRICE});
  const locked=placementLock(s,'land');if(locked)return {...fail(locked.reason),...locked};
  for(const p of candidates){
   if(!p)continue;
   const q=plotAt(p.x,p.z);
   if(q&&q.x===p.x&&q.z===p.z&&!existing.has(plotKey(q)))plots.set(plotKey(q),q);
  }
  if(!plots.size)return fail('No unowned expansion plots selected');
  const chosen=new Set(existing),ordered=[];
  let added;
  do{
   added=false;
   for(const [k,p] of plots){
    if(!touchesOwned(p,chosen))continue;
    plots.delete(k);chosen.add(k);ordered.push(p);added=true;
   }
  }while(added&&plots.size);
  if(!ordered.length)return fail('Plots must share an edge with owned land',[...plots.values()]);
  const cost=ordered.length*PLOT_PRICE;
  if(s.cash<cost)return fail('Not enough cash for these plots',ordered);
  return {ok:true,reason:'Release to buy',plots:ordered,cost};
 }
 function landPlan(s,a,b=a) {
  if(!a||!b||![a.x,a.z,b.x,b.z].every(Number.isInteger))return {ok:false,reason:'Choose expansion land beside the park',plots:[],cost:0};
  // Clip large rectangles to the finite map. Owned and public land are skipped.
  const plots=new Map();
  for(let z=Math.max(BOUNDS.minZ,Math.min(a.z,b.z));z<=Math.min(BOUNDS.maxZ-1,Math.max(a.z,b.z));z++)for(let x=Math.max(BOUNDS.minX,Math.min(a.x,b.x));x<=Math.min(BOUNDS.maxX-1,Math.max(a.x,b.x));x++){
   const p=plotAt(x,z);
   if(p)plots.set(plotKey(p),p);
  }
  return landSelection(s,plots.values());
 }
 // Interpolate sparse pointer samples with cardinal steps, storing unique plots.
 function landStroke(plots,a,b=a) {
  if(!a||!b||!inside(a.x,a.z)||!inside(b.x,b.z))return;
  let x=a.x,z=a.z,ix=0,iz=0;
  const nx=Math.abs(b.x-x),nz=Math.abs(b.z-z),dx=Math.sign(b.x-x),dz=Math.sign(b.z-z);
  function add(){const p=plotAt(x,z);if(p)plots.set(plotKey(p),p)}
  add();
  while(ix<nx||iz<nz){
   if(ix<nx&&(iz===nz||(1+2*ix)*nz<=(1+2*iz)*nx)){x+=dx;ix++}
   else {z+=dz;iz++}
   add();
  }
 }
 function purchaseLand(s,plan) {
  if(plan.ok){s.parcels=[...(s.parcels||[]),...plan.plots];s.cash-=plan.cost}
  return plan;
 }
 function buyLand(s,a,b=a){return purchaseLand(s,landPlan(s,a,b))}
 function buyLandBrush(s,plots){return purchaseLand(s,landSelection(s,plots))}
 function boundary(s) {
  const plots=parcelSet(s.parcels),runs=new Map();
  function add(x,z,dx,dz){
   if(owns(x+dx,z+dz,plots))return;
   const alongX=dz!==0,line=alongX?z+(dz>0?1:0):x+(dx>0?1:0),side=dx||dz,start=alongX?x:z;
   if(alongX&&side===1&&reserved(x,z))return;
   const key=[alongX,line,side].join(':');
   if(!runs.has(key))runs.set(key,{alongX,line,side,starts:[]});
   runs.get(key).starts.push(start);
  }
  function trace(x,z,w,h){
   for(let X=x;X<x+w;X++){add(X,z,0,-1);add(X,z+h-1,0,1)}
   for(let Z=z;Z<z+h;Z++){add(x,Z,-1,0);add(x+w-1,Z,1,0)}
  }
  trace(starterTiles.minX,starterTiles.minZ,STARTER.w/TILE,STARTER.h/TILE);
  for(const p of s.parcels||[])trace(p.x,p.z,PLOT,PLOT);
  const segments=[];
  for(const {alongX,line,side,starts} of runs.values()){
   starts.sort((a,b)=>a-b);
   let start=starts[0],end=start+1;
   for(const n of starts.slice(1)){if(n===end){end++;continue}segments.push({alongX,line,side,start,end});start=n;end=n+1}
   segments.push({alongX,line,side,start,end});
  }
  return segments;
 }
 function availableLand(s,segments=boundary(s)) {
  const result=new Map();
  for(const {alongX,line,side,start,end} of segments){
   const outside=line+(side<0?-1:0);
   for(let i=start;i<end;i++){
    const p=alongX?plotAt(i,outside):plotAt(outside,i);
    if(p&&!owned(s,p.x,p.z))result.set(plotKey(p),p);
   }
  }
  return [...result.values()];
 }
 // Role metadata is the single source for recruitment, job eligibility and staff appearance.
 const staffRoles=Object.freeze({
  mechanic:{id:'mechanic',name:'Mechanic',icon:'⚙',description:'Repair broken rides and install paid retrofits.',qualification:'All qualifications; higher skill reduces repair time.',wages:Object.freeze([30,40,50,65,80]),recruitable:true,uniform:{hair:'#392d2a',shirt:'#f5f2e9',bib:'#346da3',hat:'#f7d34e',hatStyle:'helmet',trousers:'#405474',portrait:'#397f89'}},
  janitor:{id:'janitor',name:'Janitor',icon:'✦',description:'Patrol public paths; cleaning jobs arrive in OPS-05.',qualification:'All qualifications; cleaning duties are planned.',wages:Object.freeze([20,25,35,45,55]),recruitable:true,uniform:{shirt:'#f0e8cf',bib:'#34865b',hat:'#34865b',hatStyle:'cap',trousers:'#315b48',portrait:'#34865b',tool:'mop',pouch:'#bda875'}},
  security:{id:'security',name:'Security',icon:'⬟',description:'Help maintain a safe and orderly park.'},
  medic:{id:'medic',name:'Medic',icon:'✚',description:'Provide first aid and visitor care.'},
  scientist:{id:'scientist',name:'Scientist',icon:'⚗',description:'Work in connected Research Centres to discover new attractions and improvements.',qualification:'All qualifications; higher skill produces more research.',wages:Object.freeze([40,50,65,85,110]),recruitable:true,uniform:{shirt:'#f5f6ef',trousers:'#34435b',portrait:'#d9e6e9',tool:'clipboard'}},
  entertainer:{id:'entertainer',name:'Entertainer',icon:'★',description:'Bring energy and enjoyment to visitors.'}
 });
 const staffCandidates=Object.freeze({
  maya:{roleId:'mechanic',name:'Maya Patel',age:29,stars:4,pace:2.2,hunger:18,cost:350,skin:'#b9815d',portrait:{hair:'#302337',light:'#d99e77',shirt:'#397f89',bg:'#345d72',style:'long'}},
  lucas:{roleId:'mechanic',name:'Lucas Chen',age:42,stars:5,pace:1.95,hunger:24,cost:450,skin:'#d7a07b',portrait:{hair:'#252d39',light:'#edbb98',shirt:'#436d9d',bg:'#3c587c',style:'short',glasses:true}},
  sam:{roleId:'mechanic',name:'Sam Brooks',age:24,stars:3,pace:2.45,hunger:15,cost:250,skin:'#a06b4c',portrait:{hair:'#3b2a25',light:'#c18c68',shirt:'#437f79',bg:'#315f60',style:'curl'}},
  janitor_ella:{roleId:'janitor',name:'Ella Morgan',age:32,stars:4,pace:2.2,hunger:18,cost:300,skin:'#d5a17d',portrait:{hair:'#623b2e',light:'#eac19f',bg:'#365f51',style:'long'}},
  janitor_noah:{roleId:'janitor',name:'Noah Rivera',age:46,stars:5,pace:1.95,hunger:22,cost:400,skin:'#ad7656',portrait:{hair:'#352b26',light:'#ca946f',bg:'#385e51',style:'short',glasses:true}},
  janitor_amina:{roleId:'janitor',name:'Amina Okafor',age:25,stars:3,pace:2.45,hunger:15,cost:200,skin:'#875a43',portrait:{hair:'#2e2523',light:'#ab7858',bg:'#345b54',style:'curl'}},
  scientist_alex:{roleId:'scientist',name:"Alex Murphy",age:23,stars:1,pace:2.35,hunger:16,cost:200,skin:'#e0aa82',portrait:{hair:'#704b32',light:'#f2c29f',bg:'#435b75',style:'short'}},
  scientist_leila:{roleId:'scientist',name:"Leila Hassan",age:27,stars:2,pace:2.25,hunger:18,cost:300,skin:'#ae795a',portrait:{hair:'#302636',light:'#cc9575',bg:'#4a6275',style:'long',glasses:true}},
  scientist_ines:{roleId:'scientist',name:"Ines Santos",age:34,stars:3,pace:2.15,hunger:19,cost:450,skin:'#c69170',portrait:{hair:'#402b27',light:'#e1ad87',bg:'#455f73',style:'curl'}},
  scientist_adrian:{roleId:'scientist',name:"Adrian Park",age:40,stars:4,pace:2.05,hunger:21,cost:650,skin:'#d7a482',portrait:{hair:'#29323b',light:'#edbb98',bg:'#4d617c',style:'short',glasses:true}},
  scientist_priya:{roleId:'scientist',name:"Priya Raman",age:47,stars:5,pace:1.95,hunger:22,cost:900,skin:'#996647',portrait:{hair:'#30242d',light:'#ba8764',bg:'#45596e',style:'long',glasses:true}}
 });
 const staffRoleFor=id=>staffRoles[staffCandidates[id]?.roleId]??null;
 const staffDailyWage=(id,stars=staffCandidates[id]?.stars)=>Payroll.daily(staffRoleFor(id),stars);
 const staffApplicants=roleId=>Object.entries(staffCandidates).filter(([,candidate])=>candidate.roleId===roleId);
 const categoryTags={paths:'path',rides:'ride',play:'ride',shops:'shop',carnival:'carnival-game',attractions:'attraction',scenery:'scenery',staff:'facility',facilities:'facility',manage:'management'};
 // Device-local build shortcuts contain stable, currently catalogued asset IDs only.
 const FAVORITES='gpt-theme-park-favorites-v1',FAVORITE_LIMIT=10;
 const favoriteAssets=new Set(Object.entries(catalogue).filter(([key])=>key!=='manage').flatMap(([,c])=>c.ids||[]));
 const canFavorite=id=>favoriteAssets.has(id);
 function normalizeFavorites(raw){
  const result=[];
  if(Array.isArray(raw))for(const id of raw){
   if(canFavorite(id)&&!result.includes(id))result.push(id);
   if(result.length===FAVORITE_LIMIT)break;
  }
  return result;
 }
 function toggleFavorite(raw,id){
  const ids=normalizeFavorites(raw);
  if(!canFavorite(id))return {ok:false,ids,reason:'This tool cannot be favorited'};
  const index=ids.indexOf(id);
  if(index>=0){ids.splice(index,1);return {ok:true,ids}}
  if(ids.length>=FAVORITE_LIMIT)return {ok:false,ids,reason:'Favorites full · Remove an item first (10 maximum)'};
  ids.push(id);return {ok:true,ids};
 }
 const rideTypeTags={coaster:'coaster',track:'water-ride'};
 // Public classification follows the menu, not internal simulation categories.
 const tagDefinitions=Object.freeze(Object.fromEntries(Object.entries({
  path:['Path','Paving for guest and staff movement.'],
  ride:['Ride','An attraction using the ride lifecycle.'],
  'play-area':['Play Area','Play-oriented attractions, including children’s rides.'],
  shop:['Shop','Food, drinks, gifts or other retail services.'],
  attraction:['Attraction','Non-ride entertainment and experiences for park visitors.'],
  'carnival-game':['Carnival Game','Walk-up games with short sessions and possible prizes.'],
  shows:['Shows','Live theatre, magic and musical performances.'],
  exhibitions:['Exhibitions','Educational or display-oriented venues such as museums and aquariums.'],
  experiences:['Experiences','Walkthrough or exploratory attractions such as gardens and mazes.'],
  events:['Events','Special scheduled entertainment such as parades and fireworks.'],
  sports:['Sports','Recreational activities such as mini golf, climbing and bowling.'],
  scenery:['Scenery','Decorative or amenity objects placed on park ground.'],
  nature:['Nature','Natural scenery such as trees, shrubs, flowers, plants and rocks.'],
  facility:['Facility','Park support services, including staff, hygiene and waste.'],
  staff:['Staff','Facilities for recruiting or supporting employees.'],
  'staff-only':['Staff only','Intended for employees rather than ordinary visitors.'],
  recruitment:['Recruitment','Allows staff to be hired.'],
  hygiene:['Hygiene','Facilities for visitor hygiene, such as toilets.'],
  medical:['Medical','Medical or first-aid services.'],
  waste:['Waste','Waste collection and disposal facilities.'],
  utilities:['Utilities','Park infrastructure such as power and water.'],
  security:['Security','Security facilities and equipment.'],
  management:['Management','Park-level management and expansion tools.'],
  'land-expansion':['Land expansion','Purchase neighbouring plots to enlarge the park.'],
  'public-path':['Public path','General pedestrian paving connected to the park network.'],
  'garden-path':['Garden path','Standard garden-style pedestrian path.'],
  'plaza-paving':['Plaza paving','Public paving suitable for plaza-frontage activities.'],
  'queue-path':['Queue path','Dedicated waiting lane leading to a ride entrance.'],
  scenic:['Scenic','Sightseeing-oriented rides.'],
  thrill:['Thrill','Activities appealing to guests seeking excitement.'],
  gentle:['Gentle','Activities offering a calmer experience.'],
  children:['Children','Attractions designed for younger guests; check individual age rules.'],
  family:['Family','An attraction or game with family-oriented appeal.'],
  coaster:['Coaster','A roller coaster following a track.'],
  'water-ride':['Water ride','A ride using a water-based track.'],
  competitive:['Competitive','A game with a competitive activity or prize outcome.'],
  food:['Food','Provides food or meal services.'],
  drinks:['Drinks','Provides beverages (the Drink shop group).'],
  sweet:['Sweets','Shops selling sweet treats.'],
  clothing:['Clothing','Shops selling clothing.'],
  gifts:['Gifts','A shop offering gifts.'],
  photoshops:['Photo Shops','Shops offering photographs or photo souvenirs.'],
  premium_luxury:['Premium Luxury','Shops offering premium or luxury products.'],
  souvenirs:['Souvenirs','A shop offering items to remember the visit.'],
  hunger:['Hunger','Can satisfy a visitor’s hunger need.'],
  thirst:['Thirst','Can satisfy a visitor’s thirst need.'],
  toilet:['Toilet','Provides a restroom service to relieve toilet need.'],
  rest:['Rest','Supports stamina recovery for eligible guests or staff.'],
  water:['Water','A water-themed asset or activity.'],
  seating:['Seating','Contains seats; actual usable seats depend on the declared service or amenity.'],
  shelter:['Shelter','Provides a covered structure; not necessarily a simulated weather effect.'],
  'waste-disposal':['Waste disposal','An asset intended for waste collection; litter simulation is not implied.'],
  trees:['Trees','Tree scenery.'],flowers:['Flowers','Flower beds and floral scenery.'],
  shrubs:['Shrubs','Hedges, shrubs and ornamental planting.'],
  furniture:['Furniture','Benches, tables and other park furnishings.'],
  lighting:['Lighting','Decorative lamps and light fixtures; functional illumination is a separate capability.'],
  fences:['Fences & Walls','Decorative fences, railings and walls; navigation blocking is not implied.'],
  structures:['Structures','Gazebos, shelters, archways and other decorative structures.'],
  decor:['Decor','Decorative structures and props.'],
  theming:['Theming','Decorative props for themed areas of the park.']
 }).map(([id,[label,description]])=>[id,Object.freeze({id,label,description})])));
 const tagAlias=key=>key==='stamina'?'rest':key==='drink'?'drinks':key==='carnival'?'carnival-game':key;
 function buildingTagIds(id){
  const item=items[id];if(!item)return [];
  const category=item.catalogueCategory??item.cat,group=item.catalogueGroup??(item.cat==='staff'?'staff':undefined);
  const subtype=item.ride?rideTypeTags[item.ride.kind]:undefined;
  return [...new Set([categoryTags[category],group,subtype,item.cat==='play'?'play-area':undefined,...(item.tags||[]),
   ...Object.keys(item.service?.effects||{}),...Object.keys(item.amenity?.effects||{}),...(item.ride?.appeal||item.carnival?.appeal||[])].map(tagAlias))]
   .filter(key=>Object.hasOwn(tagDefinitions,key));
 }
 const buildingTags=id=>buildingTagIds(id).map(key=>tagDefinitions[key].label);
 function buildingTagGuide(){
  const examples=new Map(Object.keys(tagDefinitions).map(id=>[id,new Set()]));
  for(const c of Object.values(catalogue))for(const id of c.ids||[])
   for(const tag of buildingTagIds(id))examples.get(tag).add(items[id].name);
  return Object.values(tagDefinitions).map(tag=>({...tag,examples:[...examples.get(tag.id)]}));
 }
 const defaults=()=>({version:Migrations.currentVersion,...mapIdentity,minutes:540,speed:1,cash:100000,builds:[],progression:progression.normalize({researchField:'all'}),statistics:Statistics.normalize()});
 // Cosmetic variation is separate from the quarter-turn grid rotation.
 function sceneryRandomizable(id){const i=items[id];return !!(i&&i.cat==='scenery'&&i.w===i.h&&buildingTagIds(id).includes('scenery')&&!i.ports&&!i.track)}
 function sceneryAppearance(b){const v=b?.sceneryVariant;
  if(!sceneryRandomizable(b?.id)||!v||!Number.isFinite(v.yaw)||v.yaw<0||v.yaw>=360||!Number.isFinite(v.height)||v.height<.9||v.height>1.1)return null;
  return {yaw:v.yaw,height:v.height};
 }
 function setSceneryVariation(b,v){const a=sceneryAppearance({...b,sceneryVariant:v});if(a)b.sceneryVariant=a;else delete b.sceneryVariant;return a}
 function sceneryVariation(id,seed,x,z){
  if(!sceneryRandomizable(id)||!Number.isInteger(seed)||!Number.isInteger(x)||!Number.isInteger(z))return null;
  // Stable per-cell draws: pointer movement and re-rendering never consume randomness.
  let k=(seed^Math.imul(x,0x9e3779b1)^Math.imul(z,0x85ebca77))>>>0;
  const next=()=>{k=(k+0x6d2b79f5)>>>0;let t=Math.imul(k^(k>>>15),k|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296};
  return {yaw:next()*360,height:.9+next()*.2};
 }
 function footprint(id,x,z,rot=0){const i=items[id];if(!i)return null;return {x,z,w:rot%2?i.h:i.w,h:rot%2?i.w:i.h}}
 const publicPath=id=>items[id]?.capabilities?.placement==='publicPath';
 const same=(a,b)=>!!a&&!!b&&a.x===b.x&&a.z===b.z;
 const adjacent=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z)===1;
 const ownerKey=b=>b.x+':'+b.z;
 function ports(id,x,z,rot=0){
  const i=items[id];if(!i?.ports)return [];
  return i.ports.map(p=>{let X=p.x,Z=p.z,dx=p.dx,dz=p.dz,w=i.w,h=i.h;
   for(let k=0;k<rot;k++){[X,Z]=[h-1-Z,X];[dx,dz]=[-dz,dx];[w,h]=[h,w]}
   return {role:p.role,x:x+X,z:z+Z,dx,dz,owner:x+':'+z};
  });
 }
 const buildingPorts=b=>ports(b.id,b.x,b.z,b.rot);
 function accessMap(s){const m=new Map();for(const b of s.builds)for(const p of buildingPorts(b))if(inside(p.x,p.z))m.set(tileKey(p),p);return m}
 function at(s,map,x,z){return inside(x,z)?s.builds[map.get(tileKey({x,z}))]:undefined}
 function cells(f){const a=[];for(let z=f.z;z<f.z+f.h;z++)for(let x=f.x;x<f.x+f.w;x++)a.push(tileKey({x,z}));return a}
 // Public paths remain the primary occupancy layer; scenery is a separate removable overlay.
 function register(map,b,i){if(!map.scenery)map.scenery=new Map();for(const k of cells(footprint(b.id,b.x,b.z,b.rot))){if(items[b.id].cat==='scenery'){map.scenery.set(k,i);if(!map.has(k))map.set(k,i)}else map.set(k,i)}}
 function occupancy(s){const map=new Map();s.builds.forEach((b,i)=>register(map,b,i));return map}
 function removalIndex(s,x,z,map=occupancy(s)){if(!inside(x,z))return undefined;const k=tileKey({x,z});return map.scenery?.get(k)??map.get(k)}
 function sceneryPaving(s,b,map=occupancy(s)){if(items[b.id]?.cat!=='scenery')return null;for(const k of cells(footprint(b.id,b.x,b.z,b.rot))){const base=s.builds[map.get(k)];if(publicPath(base?.id))return base.id}return null}
 const visitLimits={visitCapacity:[1,24],visitSeconds:[1,120]};
 function setVisitSetting(b,key,value){
  if(!items[b.id]?.service?.indoor||!Object.hasOwn(visitLimits,key)||!Number.isFinite(value))return false;
  const [min,defaultMax]=visitLimits[key],max=key==='visitCapacity'?(items[b.id].service.maxCapacity??defaultMax):defaultMax;
  b[key]=Math.min(max,Math.max(min,Math.round(value)));
  return true;
 }
 function rideMaxAge(b){return b.maxRideAge??items[b.id]?.ride?.maxAge}
 function setRideMaxAge(b,value){
  const ride=items[b.id]?.ride;
  if(!ride?.adjustableMaxAge||!Number.isFinite(value))return false;
  b.maxRideAge=Math.max(ride.minAge??0,Math.min(ride.maxAge,Math.round(value)));
  return true;
 }
 function usesFrontage(id){
  return !!items[id]?.capabilities?.access;
 }
 // A facing capability is separate from path access: future cameras and props
 // can opt in without becoming shops or changing their navigation.
 function hasFacing(id){const item=items[id];return !!(item&&(item.facing??(item.ports?.length>0||usesFrontage(id))))}
 function wheelRotates(id){const item=items[id];return !!(item&&item.cat!=='paths'&&item.capabilities?.placement!=='landPurchase'&&(hasFacing(id)||item.w!==item.h))}
 function placementFacing(id,f,rot=0){
  if(!f||!hasFacing(id))return null;
  const [dx,dz]=[[0,1],[-1,0],[0,-1],[1,0]][rot];
  const x=(f.x+f.w/2)*TILE,z=(f.z+f.h/2)*TILE,edge=(dx?f.w:f.h)*TILE/2;
  return {x:x+dx*edge,z:z+dz*edge,dx,dz,width:(dx?f.h:f.w)*TILE};
 }
 function shopFront(b) {
  if(!usesFrontage(b.id))return null;
  const f=footprint(b.id,b.x,b.z,b.rot),[dx,dz]=[[0,1],[-1,0],[0,-1],[1,0]][b.rot];
  const x=f.x+(f.w-1)/2,z=f.z+(f.h-1)/2,depth=dx?f.w:f.h,width=dx?f.h:f.w;
  const edge=(depth+1)/2,offset=(width-1)/2;
  return {x:x*TILE+1,z:z*TILE+1,dx,dz,edge:depth*TILE/2,
   ...(width%2?{middle:{x:x+dx*edge,z:z+dz*edge}}:{}),
   left:{x:x+dx*edge-dz*offset,z:z+dz*edge+dx*offset},
   right:{x:x+dx*edge+dz*offset,z:z+dz*edge-dx*offset}};
 }
 function frontageTiles(front) {
  const {left,right,dx,dz}=front;
  const width=Math.round(Math.hypot(right.x-left.x,right.z-left.z))+1;
  return Array.from({length:width},(_,i)=>({x:left.x+dz*i,z:left.z-dx*i}));
 }
 function shopPaving(s,b,map) {
  const front=shopFront(b);
  if(!front)return null;
  const plaza=items[b.id].capabilities?.access==='plazaFrontage';
  for(const p of plaza||items[b.id].researchPosts?frontageTiles(front):[front.middle,front.left,front.right].filter(Boolean)){
   const tile=at(s,map,p.x,p.z);
   if(plaza?items[tile?.id]?.capabilities?.paving==='plaza':publicPath(tile?.id))return tile.id;
  }
  return null;
 }
 function shopPlacement(s,id,t,rotation,map=occupancy(s),lockRotation=false) {
  return findShopPlacement(s,id,t,rotation,map,lockRotation,check);
 }
 function findShopPlacement(s,id,t,rotation,map,lockRotation,validate) {
  const f=footprint(id,0,0,rotation),fallback={id,x:t.x-Math.floor(f.w/2),z:t.z-Math.floor(f.h/2),rot:rotation};
  if(!usesFrontage(id))return fallback;
  if(shopPaving(s,fallback,map)&&validate(s,id,fallback.x,fallback.z,rotation,map).ok)return fallback;
  const candidates=[],wideFrontage=items[id].capabilities?.access==='plazaFrontage';
  for(let rot=0;rot<4;rot++){
   if(lockRotation&&rot!==rotation)continue;
   const size=footprint(id,0,0,rot),radius=wideFrontage?Math.ceil(Math.max(size.w,size.h)/2):1;
   for(let dz=-radius;dz<=radius;dz++)for(let dx=-radius;dx<=radius;dx++){
    const x=t.x-Math.floor(size.w/2)+dx,z=t.z-Math.floor(size.h/2)+dz,b={id,x,z,rot};
    const distance=Math.hypot(x+(size.w-1)/2-t.x,z+(size.h-1)/2-t.z);
    if(distance>(wideFrontage?radius+.6:1.7)||!shopPaving(s,b,map))continue;
    if(validate(s,id,x,z,rot,map).ok)candidates.push({b,score:distance+(rot===rotation?0:.15)});
   }
  }
  return candidates.sort((a,b)=>a.score-b.score)[0]?.b||fallback;
 }
 const trackCache=new WeakMap();
 function routeTiles(b) {
  let tiles=trackCache.get(b.route);
  if(!tiles){tiles=T.covered(T.route(b,items[b.id]));trackCache.set(b.route,tiles)}
  return tiles;
 }
 function tracks(builds,skip=null) {
  const tiles=new Set();
  for(const b of builds){
   if(b===skip||!b.route)continue;
   for(const p of routeTiles(b))if(inside(p.x,p.z))tiles.add(tileKey(p));
   tiles.add(tileKey(T.anchors(b,items[b.id]).return));
  }
  return tiles;
 }
 function trackPlan(s,b,p) {
  if(!b?.route||!s.builds.includes(b))return {ok:false,reason:'Select an unfinished ride'};
  const map=occupancy(s),access=accessMap(s),other=tracks(s.builds,b);
  return T.plan(b,items[b.id],p,tile=>{
   const k=tileKey(tile);
   if(!owned(s,tile.x,tile.z)||reserved(tile.x,tile.z))return 'Keep track within owned land and clear of the gate';
   if(other.has(k))return 'Flat tracks cannot intersect each other';
   if(map.has(k)||access.has(k))return 'Track needs clear ground';
   return '';
  });
 }
 function addTrack(s,b,p) {
  const plan=trackPlan(s,b,p);
  if(plan.ok)b.route=plan.route;
  return plan;
 }
 function undoTrack(b) {
  if(!b?.route||b.route.complete||!b.route.points.length)return false;
  b.route={points:b.route.points.slice(0,-1),complete:false};
  return true;
 }
 const bridgeCache=new WeakMap();
 function trackLine(b,paths) {
  const line=T.route(b,items[b.id]);
  if(!b.route.complete)return line;
  const tiles=routeTiles(b).filter(p=>paths.has(tileKey(p)));
  if(!tiles.length)return line;
  const key=tiles.map(tileKey).join(',');
  const cached=bridgeCache.get(b.route);
  if(cached?.key===key)return cached.line;
  const raised=T.bridge(line,tiles);
  bridgeCache.set(b.route,{key,line:raised});
  return raised;
 }
 function check(s,id,x,z,rot=0,map=occupancy(s)){
  return placementLock(s,id)||validateFootprint(s,id,x,z,rot,map);
 }
 function validateFootprint(s,id,x,z,rot,map,restoring=false){
 const f=footprint(id,x,z,rot);if(!f||!Number.isInteger(x)||!Number.isInteger(z)||!Number.isInteger(rot)||rot<0||rot>3)return {ok:false,reason:'Invalid footprint'};
 const placement=items[id].capabilities?.placement;
 if(placement==='landPurchase')return {ok:false,reason:'Use the land purchase tool'};
 if(!inside(x,z)||!inside(x+f.w-1,z+f.h-1))return {ok:false,reason:'Outside owned park land'};
 for(let Z=z;Z<z+f.h;Z++)for(let X=x;X<x+f.w;X++){if(!owned(s,X,Z))return {ok:false,reason:'Outside owned park land'};if(reserved(X,Z)&&items[id].cat!=='paths')return {ok:false,reason:'Keep the entrance clear'};const k=tileKey({x:X,z:Z}),base=s.builds[map.get(k)];if(map.has(k)&&!(restoring&&placement==='scenery'&&publicPath(base?.id)&&!map.scenery?.has(k)))return {ok:false,reason:'Space already occupied'}}
 if(!restoring){
  if(placement==='queuePath')return {ok:false,reason:'Start a queue from a ride entrance'};
  const access=accessMap(s),channels=tracks(s.builds);
  for(const k of cells(f))if(channels.has(k)&&!publicPath(id))return {ok:false,reason:'Keep the ride track clear'};
  for(let Z=z;Z<z+f.h;Z++)for(let X=x;X<x+f.w;X++){const p=access.get(tileKey({x:X,z:Z}));if(p&&!(p.role==='exit'&&publicPath(id)))return {ok:false,reason:p.role==='entrance'?'Reserved ride queue entrance':'Keep ride exit clear'}}
  for(const p of ports(id,x,z,rot)){
   if(!owned(s,p.x,p.z)||reserved(p.x,p.z)||access.has(tileKey(p))||channels.has(tileKey(p)))return {ok:false,reason:'Entrance and exit need clear tiles'};
   const b=at(s,map,p.x,p.z);if(map.scenery?.has(tileKey(p))||b&&!(p.role==='exit'&&publicPath(b.id)))return {ok:false,reason:'Entrance and exit need clear tiles'};
  }
  if(items[id].track){
   const sockets=T.anchors({id,x,z,rot},items[id]);
   for(const p of [sockets.launch,sockets.return])if(!owned(s,p.x,p.z)||reserved(p.x,p.z)||map.has(tileKey(p))||access.has(tileKey(p))||channels.has(tileKey(p)))return {ok:false,reason:'Leave space behind the station for both track sockets'};
  }
  if(publicPath(id)&&tracks(s.builds.filter(b=>b.route&&!b.route.complete)).has(tileKey({x,z})))return {ok:false,reason:'Complete the ride circuit before crossing it'};
 }
 if(!restoring&&s.cash<items[id].cost)return {ok:false,reason:'Not enough cash'};
 return {ok:true,reason:'Ready to build',f};
 }
 const HOARD_RISE=1.4; // park minutes, included in the existing shell phase
 function constructionTime(id){
  const c=items[id]?.construction;
  return c?c.shell+c.finish:0;
 }
 // Shared building lifecycle: legacy open=false is manual closure.
 const shutdownReasons=Object.freeze(['manual','breakdown','hazard']);
 const maintainable=b=>items[b?.id]?.capabilities?.maintenance==='condition';
 const condition=b=>Math.max(0,Math.min(100,Number.isFinite(b?.condition)?b.condition:100));
 // Shared ratings and maintenance attributes; 50 is the neutral baseline.
 const conditionRatings=Object.freeze([
  {min:95,id:'excellent',label:'Excellent',happiness:1.10},
  {min:85,id:'very-good',label:'Very good',happiness:1.05},
  {min:70,id:'good',label:'Good',happiness:1},
  {min:55,id:'fair',label:'Fair',happiness:.98},
  {min:40,id:'worn',label:'Worn',happiness:.95},
  {min:20,id:'poor',label:'Poor',happiness:.90},
  {min:0,id:'critical',label:'Critical',happiness:.80}
 ].map(Object.freeze));
 const failedRating=Object.freeze({id:'failed',label:'Failed',happiness:0});
 function conditionRating(b){const c=condition(b);return c===0?failedRating:conditionRatings.find(r=>c>=r.min)}
 const maintenanceAttribute=(b,key)=>{
  const base=items[b?.id]?.maintenanceStats?.[key]??50;
  const bonus=b?.[key+'Bonus'];
  return Math.max(0,Math.min(100,base+(Number.isFinite(bonus)?bonus:0)));
 };
 const durability=b=>maintenanceAttribute(b,'durability');
 const resistance=b=>maintenanceAttribute(b,'resistance');
 const maintenanceFactor=value=>1-(value-50)/100;
 const rideHappinessMultiplier=b=>conditionRating(b).happiness;
 const breakdownThreshold=b=>items[b.id]?.carnival?.maintenance.threshold??40;
 const isDown=b=>!!b&&(b.open===false||b.breakdown===true||b.hazard===true||!!b.upgradeWork||!!(items[b.id]?.carnival&&condition(b)<breakdownThreshold(b)));
 function downReasons(b){const reasons=shutdownReasons.filter(reason=>reason==='manual'?b.open===false:reason==='breakdown'?b.breakdown===true||!!(items[b.id]?.carnival&&condition(b)<breakdownThreshold(b)):b.hazard===true);if(b.upgradeWork)reasons.push('retrofit');return reasons}
 function setDownReason(b,reason,active){
  if(!maintainable(b)||!shutdownReasons.includes(reason))return false;
  if(reason==='manual')b.open=!active;
  else if(active)b[reason]=true;
  else {delete b[reason];if(reason==='breakdown')delete b.repairWork;}
  return true;
 }
 function copyLifecycle(b,source){
  if(!maintainable(b))return;
  if(Number.isFinite(source.condition))b.condition=condition(source);
  for(const key of ['durabilityBonus','resistanceBonus'])if(Number.isFinite(source[key]))b[key]=Math.max(-100,Math.min(100,source[key]));
  if(Number.isFinite(source.wearMultiplier))b.wearMultiplier=Math.max(.8,Math.min(2.25,source.wearMultiplier));
  for(const reason of ['breakdown','hazard'])if(source[reason]===true)b[reason]=true;
  if(b.breakdown&&items[b.id]?.ride&&Number.isFinite(source.repairWork))
   b.repairWork=Math.max(0,Math.min(1,source.repairWork));
 }
 // One pass per elapsed park minute, not per frame or guest.
 function tickWear(builds,minutes,random=Math.random,rideOperations=null){
  if(!Number.isFinite(minutes)||minutes<=0)return;
  for(const b of builds){
   if(!maintainable(b)||constructing(b))continue;
   const item=items[b.id],ride=!!item.ride,mechanical=ride||!!item.carnival;
   if(!Number.isFinite(b.wearMultiplier))b.wearMultiplier=ride&&random()<.15?1.5+random()*.75:.8+random()*.4;
   const base=mechanical?1.2:.6;
   const operation=ride&&rideOperations?.get(ownerKey(b));
   // A stationary ride ages slowly; mechanical motion and passenger load cause most wear.
   // Finish an occupied cycle at its normal wear rate even during safe evacuation.
   let rate=isDown(b)?.25:1;
   if(ride){
    if(operation?.phase==='running'){
     const count=operation.riders?.length??0;
     const capacity=Math.max(1,operation.def?.slots?.length??item.ride.slots.length);
     rate=count>0?.65+.45*Math.min(1,count/capacity):.25;
    }else if(isDown(b))rate=.05;
    else if(rideOperations)rate=operation?.riders?.length?.15:.10;
   }
   b.condition=Math.max(0,condition(b)-base*b.wearMultiplier*minutes/1440*rate*maintenanceFactor(durability(b))*upgradeEffects.factor(b,'conditionDecayMultiplier'));
   const threshold=breakdownThreshold(b);
   if(mechanical&&!b.breakdown&&b.condition<=threshold){
    const hazardPerHour=(.01+.11*(1-b.condition/threshold))*maintenanceFactor(resistance(b))*upgradeEffects.factor(b,'breakdownRiskMultiplier');
    if(b.condition<=0||random()<1-Math.exp(-hazardPerHour*minutes/60))setDownReason(b,'breakdown',true);
   }
  }
 }
 const repairCost=b=>items[b.id]?.carnival?.maintenance.cost??Math.max(10,Math.ceil((items[b.id]?.cost??0)*.12*(100-condition(b))/100));
 function finishRepair(b){
  if(!maintainable(b)||constructing(b))return false;
  b.condition=100;setDownReason(b,'breakdown',false);return true;
 }
 function repairBuilding(b,state){
  if(!maintainable(b)||constructing(b)||(condition(b)>=100&&!b.breakdown)||state.cash<repairCost(b))return false;
  const cost=repairCost(b);
  state.cash-=cost;Statistics.recordPaidRepair(state,cost);return finishRepair(b);
 }
 function buildingState(b,operation){
  if(operation?.evacuating||(isDown(b)&&(operation?.queue?.length||operation?.riders?.length)))return 'closing';
  if(operation?.broken||downReasons(b).includes('breakdown'))return 'broken';
  if(b.hazard===true)return 'hazard';
  if(b.upgradeWork)return 'retrofit';
  if(b.open===false)return 'closed';
  if(constructing(b))return 'construction';
  if(operation&&!operation.ready)return 'setup';
  return 'active';
 }
 function constructing(b){return Number.isFinite(b?.completesAt)&&constructionTime(b.id)>0}
 function constructionStatus(b,minutes){
  if(!constructing(b)||b.completesAt<=minutes)return null;
  const c=items[b.id].construction,remaining=b.completesAt-minutes;
  const rawElapsed=c.shell+c.finish-remaining,rise=Math.min(HOARD_RISE,c.shell*.5),elapsed=Math.abs(rawElapsed-rise)<1e-8?rise:rawElapsed;
  return {remaining,wallRise:Math.max(0,Math.min(1,elapsed/rise)),
   shell:Math.max(0,Math.min(1,(elapsed-rise)/(c.shell-rise))),
   finish:Math.max(0,1-remaining/c.finish)};
 }
 function finishConstruction(builds,minutes){
  let changed=false;
  for(const b of builds){
   if(!constructing(b)||b.completesAt>minutes)continue;
   delete b.completesAt;changed=true;
  }
  return changed;
 }
 function newBuild(s,id,x,z,rot){
  const build=stamp({id,x,z,rot}),duration=constructionTime(id);
  if(duration)build.completesAt=s.minutes+duration;
  if(items[id].track)build.route={points:[],complete:false};
  return build;
 }
 function place(s,id,x,z,rot=0){
  const r=check(s,id,x,z,rot);if(!r.ok)return r;
  r.build=newBuild(s,id,x,z,rot);s.builds.push(r.build);s.cash-=items[id].cost;return r;
 }
 // Fill the available tiles in a bounded rectangle with one transaction.
 const PATH_LIMIT=Limits.maximum('pathSelectionSide'); // compatibility export
 function pathRect(s,id,a,b,map=occupancy(s)){
  if(!a||!b||![a.x,a.z,b.x,b.z].every(Number.isInteger)||!items[id]||!publicPath(id))return {ok:false,reason:'Invalid path selection',f:null,tiles:[],cost:0};
  const f={x:Math.min(a.x,b.x),z:Math.min(a.z,b.z),w:Math.abs(a.x-b.x)+1,h:Math.abs(a.z-b.z)+1};
  const fail=reason=>({ok:false,reason,f,tiles:[],count:0,cost:0});
  const locked=placementLock(s,id);if(locked)return {...fail(locked.reason),...locked};
  if(!inside(f.x,f.z)||!inside(f.x+f.w-1,f.z+f.h-1))return fail('Outside park boundary');
  if(!Limits.check('pathSelectionSide',Math.max(f.w,f.h)).ok)return fail('Maximum '+PATH_LIMIT+' × '+PATH_LIMIT+' tiles per selection');
  const tiles=[],access=accessMap(s),drafts=tracks(s.builds.filter(b=>b.route&&!b.route.complete));
  for(let z=f.z;z<f.z+f.h;z++)for(let x=f.x;x<f.x+f.w;x++){
   const k=tileKey({x,z});
   if(!owned(s,x,z)||map.has(k)||drafts.has(k)||access.get(k)?.role==='entrance')continue;
   tiles.push({id,x,z,rot:0});
  }
  const count=tiles.length,cost=count*items[id].cost;
  if(!count)return fail('No open tiles to pave');
  if(s.cash<cost)return {ok:false,reason:'Not enough cash',f,tiles,count,cost};
  // Order the visual cascade from the selected start corner.
  tiles.sort((p,q)=>(Math.abs(p.x-a.x)+Math.abs(p.z-a.z))-(Math.abs(q.x-a.x)+Math.abs(q.z-a.z)));
  return {ok:true,reason:'Select end to build',f,tiles,count,cost};
 }
 function placePaths(s,id,a,b){const r=pathRect(s,id,a,b);if(!r.ok)return r;s.builds.push(...r.tiles);s.cash-=r.cost;return r}
 function queueChain(s,owner){return s.builds.filter(b=>b.id==='queue'&&b.owner===owner).sort((a,b)=>a.order-b.order)}
 function publicNeighbors(s,map,p){return [{x:p.x+1,z:p.z},{x:p.x-1,z:p.z},{x:p.x,z:p.z+1},{x:p.x,z:p.z-1}].filter(n=>publicPath(at(s,map,n.x,n.z)?.id)).sort((a,b)=>map.get(tileKey(a))-map.get(tileKey(b)))}
 function queueInfo(s,owner,map=occupancy(s)){
  const ride=s.builds.find(b=>items[b.id]?.ports&&ownerKey(b)===owner);if(!ride)return null;
  const entry=buildingPorts(ride).find(p=>p.role==='entrance');if(!entry)return null;const chain=queueChain(s,owner),tail=chain.at(-1)||entry;
  const links=chain.length?publicNeighbors(s,map,tail):[];
  return {ride,entry,chain,tail,complete:links.length>0,connection:links[0]||null,connections:links};
 }
 function queueStart(s,a,map=occupancy(s)){
  if(!a||!inside(a.x,a.z))return null;
  const b=at(s,map,a.x,a.z),p=accessMap(s).get(tileKey(a));
  const q=b?.id==='queue'?queueInfo(s,b.owner,map):p?.role==='entrance'?queueInfo(s,p.owner,map):null;
  return q&&same(q.tail,a)?q:null;
 }
 function queueLimit(current,additional=0){
  const result=Limits.check('rideQueueTiles',current,additional);
  return {current,proposed:current+additional,maximum:result.maximum,over:!result.ok,remaining:result.remaining,reason:result.reason};
 }
 function queuePlan(s,a,b,map=occupancy(s)){
  return planQueue(s,a,b,map,placementLock(s,'queue'));
 }
 function planQueue(s,a,b,map,locked=null){
  const f=a&&b?{x:Math.min(a.x,b.x),z:Math.min(a.z,b.z),w:Math.abs(a.x-b.x)+1,h:Math.abs(a.z-b.z)+1}:null;
  let limit=null;
  const fail=reason=>({ok:false,reason,f,tiles:[],count:0,cost:0,...(limit?{limit}:{})});
  if(locked)return {...fail(locked.reason),...locked};
  if(!a||!b||!owned(s,a.x,a.z)||!owned(s,b.x,b.z))return fail('Outside park boundary');
  if(a.x!==b.x&&a.z!==b.z)return fail('Queue must be a single straight line');
  const q=queueStart(s,a,map);if(!q)return fail('Start at a ride entrance or queue endpoint');
  // An existing public connection is provisional: only the final chain tile connects.
  const dx=Math.sign(b.x-a.x),dz=Math.sign(b.z-a.z),len=Math.abs(b.x-a.x)+Math.abs(b.z-a.z);
  // Calculate the full proposed total, even when it exceeds the cap.
  const tiles=[],access=accessMap(s),channels=tracks(s.builds),start=q.chain.length?1:0,owner=ownerKey(q.ride);
  const additional=Math.max(0,len+1-start-(publicPath(at(s,map,b.x,b.z)?.id)?1:0));
  limit=queueLimit(q.chain.length,additional);
  if(limit.over&&additional>0)return fail(limit.reason+' · '+limit.remaining+' tiles remaining');
  for(let n=start;n<=len;n++){
   const x=a.x+dx*n,z=a.z+dz*n,existing=at(s,map,x,z),p=access.get(tileKey({x,z}));
   if(existing){if(n===len&&publicPath(existing.id)&&tiles.length)break;return fail('Queue cannot intersect existing construction')}
   if(channels.has(tileKey({x,z})))return fail('Queue cannot cross a ride track');
   if(!owned(s,x,z)||reserved(x,z)||p&&(p.role!=='entrance'||p.owner!==owner))return fail('Keep entrances and exits clear');
   
   tiles.push({id:'queue',x,z,rot:0,owner,order:q.chain.length+tiles.length});
  }
  if(!tiles.length)return fail('Choose an end beyond the queue endpoint');
  const cost=tiles.length*items.queue.cost;if(cost>s.cash)return fail('Not enough cash');
  return {ok:true,reason:publicNeighbors(s,map,tiles.at(-1)).length?'Connect to public path':'Extend queue',f,tiles,count:tiles.length,cost,limit};
 }
 function placeQueue(s,a,b){const r=queuePlan(s,a,b);if(r.ok){s.builds.push(...r.tiles);s.cash-=r.cost}return r}
 function removalReason(s,b){if(b?.upgradeWork)return 'Finish the paid retrofit before removing this building';if(b?.id==='queue'&&queueChain(s,b.owner).at(-1)!==b)return 'Remove queue from its free end';if(items[b?.id]?.ports&&queueChain(s,ownerKey(b)).length)return 'Remove the ride queue from its end first';return ''}
 function remove(s,x,z){if(!inside(x,z))return false;const n=removalIndex(s,x,z);if(n===undefined||removalReason(s,s.builds[n]))return false;s.builds.splice(n,1);return true}
 // Pure selection and dependency planning: no mutation until the UI confirms.
 // A rectangle includes both occupancy layers and entire intersected objects.
 function demolitionSelection(s,a,b){
  if(!a||!b||![a.x,a.z,b.x,b.z].every(Number.isInteger))return {f:null,objects:[]};
  const f={x:Math.min(a.x,b.x),z:Math.min(a.z,b.z),w:Math.abs(a.x-b.x)+1,h:Math.abs(a.z-b.z)+1};
  const objects=s.builds.filter(o=>{const p=footprint(o.id,o.x,o.z,o.rot);return p&&p.x<f.x+f.w&&p.x+p.w>f.x&&p.z<f.z+f.h&&p.z+p.h>f.z});
  return {f,objects};
 }
 function demolitionPlan(s,objects){
  const fail=reason=>({ok:false,reason});
  const live=new Set(s.builds),chosen=new Set(objects);
  if(!chosen.size)return fail('Nothing to remove');
  for(const b of chosen)if(!live.has(b))return fail('Selection changed · Select again');
  if([...chosen].some(b=>b.upgradeWork))return fail('Finish paid retrofits before demolishing their buildings');
  const owners=new Set([...chosen].filter(b=>items[b.id]?.ports).map(ownerKey));
  let attached=0;
  for(const b of s.builds)if(b.id==='queue'&&owners.has(b.owner)&&!chosen.has(b)){chosen.add(b);attached++}
  // A queue can only be shortened from its free end unless its ride is removed.
  const first=new Map();
  for(const b of chosen)if(b.id==='queue')first.set(b.owner,Math.min(first.get(b.owner)??Infinity,b.order));
  for(const b of s.builds)if(b.id==='queue'&&first.has(b.owner)&&b.order>=first.get(b.owner)&&!chosen.has(b))return fail('Include the remaining queue tiles to its free end');
  const removed=[...chosen],paths=removed.filter(b=>items[b.id]?.cat==='paths').length;
  return {ok:true,removed,builds:s.builds.filter(b=>!chosen.has(b)),paths,objects:removed.length-paths,attached};
 }
 const moveEdits=new WeakMap();
 function prepareStructureEdit(s,b,{move=false}={}){
  if(!s.builds.includes(b))return {ok:false,reason:'Select a placed object'};
  if(move&&b.upgradeWork)return {ok:false,reason:'Finish the paid retrofit before moving this building'};
  if(b.id==='queue'&&move&&removalReason(s,b))return {ok:false,reason:'Move queues from the free end'};
  const owner=b.id==='queue'?b.owner:items[b.id].ride?ownerKey(b):null;
  const firstOrder=b.id==='queue'?b.order:0;
  const builds=s.builds.filter(o=>o!==b&&!(o.id==='queue'&&o.owner===owner&&o.order>=firstOrder));
  const edit={ok:true,builds};
  if(move)moveEdits.set(edit,{park:s,build:b,source:s.builds,builds:Object.freeze(builds)});
  return edit;
 }
 function structureMovePlan(s,b,t,rot=b?.rot,edit=prepareStructureEdit(s,b,{move:true}),lockRotation=false){
  if(!s.builds.includes(b))return {ok:false,reason:'Select a placed object'};
  if(b.upgradeWork)return {ok:false,reason:'Finish the paid retrofit before moving this building'};
  if(!edit?.ok)return edit||{ok:false,reason:'Select a placed object'};
  const prepared=moveEdits.get(edit);
  if(prepared?.park!==s||prepared.build!==b||prepared.source!==s.builds)return {ok:false,reason:'Select a placed object'};
  const id=b.id==='recruitment_legacy'?'recruitment':b.id==='staff_lounge_legacy'?'staff_lounge':b.id==='ferris_wheel_legacy'?'ferris_wheel':b.id==='kraken_legacy'?'kraken':b.id,item=items[id];
  // Geometry applies the normal construction rules. Relocating has no purchase cost.
  const work={...s,builds:prepared.builds,cash:Math.max(s.cash,item.cost)},map=occupancy(work);
  const target=usesFrontage(id)?findShopPlacement(work,id,t,rot,map,lockRotation,validateFootprint):
   {x:t.x-Math.floor((rot%2?item.h:item.w)/2),z:t.z-Math.floor((rot%2?item.w:item.h)/2),rot};
  const {x,z}=target;
  rot=target.rot;
  const f=footprint(id,x,z,rot);
  if(id===b.id&&same(b,target)&&rot===b.rot)return {ok:false,reason:'Choose a new location',f,rot};
  if(b.id==='queue'){
   const q=queueInfo(work,b.owner,map);
   if(!q?.chain.length)return {ok:false,reason:'The queue entrance stays attached to the ride',f};
   if(!adjacent(q.tail,target))return {ok:false,reason:'The queue end must touch the previous tile',f};
   const plan=planQueue(work,q.tail,target,map);
   if(!plan.ok)return {...plan,f};
   const build=plan.tiles[0];
   return {ok:true,build,builds:[...work.builds,build],f};
  }
  const checkResult=validateFootprint(work,id,x,z,rot,map);
  if(!checkResult.ok)return {...checkResult,f,rot};
  const build=newBuild(s,id,x,z,rot);
  setSceneryVariation(build,b.sceneryVariant);
  for(const key of Object.keys(visitLimits))setVisitSetting(build,key,b[key]);
  setGuestPrice(build,b.price);
  setRideMaxAge(build,b.maxRideAge);
  if(item.carnival)copyCarnivalSettings(build,b);
  if(typeof b.open==='boolean')build.open=b.open;
   copyLifecycle(build,b);
  if(!upgradeState.copy(build,b,s.progression))return {ok:false,reason:'This move would lose installed upgrades or paid work',f,rot};
  return {ok:true,build,builds:[...work.builds,build],f,
   paving:shopPaving(work,build,map),sceneryBase:sceneryPaving(work,build,map)};
 }
 // Guest-facing prices belong to individual placed buildings, never the asset cost.
 const PRICE_MAX=100;
 function defaultGuestPrice(b){const item=items[b?.id],def=item?.ride||item?.service||item?.carnival;return Number.isFinite(def?.price)?def.price:null}
 function guestPrice(b){const base=defaultGuestPrice(b);return base===null?null:Number.isFinite(b.price)?Math.max(0,Math.min(PRICE_MAX,Math.round(b.price))):base}
 function setGuestPrice(b,value){if(defaultGuestPrice(b)===null||!Number.isFinite(value))return false;b.price=Math.max(0,Math.min(PRICE_MAX,Math.round(value)));return true}
 function resetGuestPrice(b){if(defaultGuestPrice(b)===null)return false;delete b.price;return true}
 function copyCarnivalSettings(build,source){
  for(const [key,min,max] of [['waitLimit',1,8],['condition',0,100],['carnivalSessions',0,Number.MAX_SAFE_INTEGER],['carnivalRevenue',0,Number.MAX_SAFE_INTEGER]]){
   if(Number.isFinite(source[key]))build[key]=Math.min(max,Math.max(min,key==='condition'?source[key]:Math.round(source[key])));
  }
 }
 function normalize(s){if(!s||!Migrations.supports(s.version)||(s.mapId===undefined?MAP.id!==defaultMap.id:s.mapId!==MAP.id)||!Number.isFinite(s.minutes)||s.minutes<0||!Number.isFinite(s.cash)||s.cash<0||![0,1,2,4].includes(s.speed))return null;
 const out={version:Migrations.currentVersion,...mapIdentity,minutes:s.minutes,cash:s.cash,speed:s.speed,builds:[],progression:progression.normalize(s.version===1?undefined:s.progression),statistics:Statistics.normalize(s.statistics)};const savedPayroll=Payroll.normalize(s.payroll);if(savedPayroll===null)return null;if(savedPayroll!==undefined)out.payroll=savedPayroll;const savedWeather=weather.restore(s.weather,s.minutes);if(savedWeather)out.weather=savedWeather;if(s.version===1)return out;if(!Array.isArray(s.builds)||s.builds.length>2*KEY_COUNT)return null;
 if(s.parcels!==undefined){
  if(!Array.isArray(s.parcels)||s.parcels.length>KEY_COUNT/(PLOT*PLOT))return null;
  const ownedPlots=new Set(),parcels=[];
  for(const p of s.parcels){
   if(!p||!same(p,plotAt(p.x,p.z))||ownedPlots.has(plotKey(p))||!touchesOwned(p,ownedPlots))return null;
   ownedPlots.add(plotKey(p));parcels.push({x:p.x,z:p.z});
  }
  if(parcels.length)out.parcels=parcels;
 }
 const routes=[],map=new Map();
 for(const raw of s.builds){
  const b=restoreBuilding(raw,s.version);
  if(!b||!validateFootprint(out,b.id,b.x,b.z,b.rot,map,true).ok)return null;
  const entry=stamp({id:b.id,x:b.x,z:b.z,rot:b.rot}),item=items[b.id];
  setSceneryVariation(entry,b.sceneryVariant);
  if(constructing(b)&&b.completesAt>out.minutes)entry.completesAt=Math.min(b.completesAt,out.minutes+constructionTime(b.id));
  if(item.track)routes.push([entry,b.route]);
  setGuestPrice(entry,b.price);
  setRideMaxAge(entry,b.maxRideAge);
  if(item.carnival)copyCarnivalSettings(entry,b);
  if(typeof b.open==='boolean')entry.open=b.open;
  copyLifecycle(entry,b);
  if(!upgradeState.copy(entry,b,out.progression))return null;
  if(b.id==='queue'){
   if(typeof b.owner!=='string'||!Number.isInteger(b.order)||b.order<0)return null;
   entry.owner=b.owner;
   entry.order=b.order;
  }
  for(const key of Object.keys(visitLimits))setVisitSetting(entry,key,b[key]);
  const index=out.builds.length;
  out.builds.push(entry);
  register(map,entry,index);
 }
 const access=accessMap(out);for(const b of out.builds)if(items[b.id].cat==='scenery'&&cells(footprint(b.id,b.x,b.z,b.rot)).some(k=>access.has(k)))return null;
 const validation={parcels:out.parcels,builds:out.builds.filter(b=>!publicPath(b.id))};
 for(const [b,raw] of routes){
  if(!raw||typeof raw.complete!=='boolean'||!Array.isArray(raw.points)||raw.points.length>65)return null;
  const sockets=T.anchors(b,items[b.id]),used=occupancy(validation),access=accessMap(out),other=tracks(validation.builds);
  for(const p of [sockets.launch,sockets.return])if(!owned(out,p.x,p.z)||reserved(p.x,p.z)||used.has(tileKey(p))||access.has(tileKey(p))||other.has(tileKey(p)))return null;
  b.route={points:[],complete:false};
  for(const p of raw.points)if(!addTrack(validation,b,p).ok)return null;
  if(b.route.complete!==raw.complete)return null;
  if(!b.route.complete){const draft=tracks([b]);if(out.builds.some(p=>publicPath(p.id)&&draft.has(tileKey(p))))return null;}
 }
 for(const owner of new Set(out.builds.filter(b=>b.id==='queue').map(b=>b.owner))){const q=queueInfo(out,owner,map);if(!q||!same(q.entry,q.chain[0]))return null;for(let i=0;i<q.chain.length;i++){const b=q.chain[i];if(b.order!==i||i>0&&!adjacent(b,q.chain[i-1]))return null}}
 if(Array.isArray(s.staff)){
  const staff=[],seen=new Set();
  for(const raw of s.staff){
   if(!raw||!Object.hasOwn(staffCandidates,raw.id)||seen.has(raw.id))continue;
   const record={id:raw.id,home:typeof raw.home==='string'&&/^-?\d+:-?\d+$/.test(raw.home)?raw.home:''};
   const role=staffRoleFor(raw.id);
   if(!role?.recruitable)continue;
   // Legacy mechanic records omit roleId; stable candidate IDs still identify their role.
   if(raw.roleId!==undefined||role.id!=='mechanic')record.roleId=role.id;
   if(Array.isArray(raw.patrol)&&raw.patrol.length===2&&raw.patrol[0]!==raw.patrol[1]&&
    raw.patrol.every(validKey))record.patrol=raw.patrol.slice();
   for(const key of ['hunger','thirst','toilet','mood'])if(Number.isFinite(raw[key]))record[key]=Math.max(0,Math.min(100,raw[key]));
   const stamina=raw.stamina??raw.energy;
   if(Number.isFinite(stamina))record.stamina=Math.max(0,Math.min(100,stamina));
   seen.add(raw.id);staff.push(record);
  }
  if(staff.length)out.staff=staff;
 }
 return out}
 const {read,write}=MapSlots;
 const {savedMaps,saveMap}=MapSlots.create(normalize,weather.update,{legacyKey:SAVE,mapsKey:MAPS});
 const graphicsDefaults={quality:1,dynamicShadows:false,directionalSunlight:false,softDiffuse:true,sunIntensity:.75,ambientFill:1,sunBearing:0,reflections:0,reflectionStrength:.65,contactOcclusion:0,contactStrength:.75,groundDetail:0,modelDetail:1,smoothModels:true};
 const graphicsPresets={
  classic:{},performance:{quality:.75,modelDetail:0},balanced:{directionalSunlight:true},
  enhanced:{quality:1.5,dynamicShadows:true,directionalSunlight:true,reflections:1,contactOcclusion:2,groundDetail:2,modelDetail:2}
 };
 function graphicsPreset(name,phone=false){
  const preset=Object.hasOwn(graphicsPresets,name)?name:'classic';
  return {...graphicsDefaults,graphicsVersion:2,graphicsPresetId:preset,quality:preset==='classic'&&phone ? .75 : 1,...graphicsPresets[preset]};
 }
 function graphicsPrefs(raw){
  const saved=[1,2].includes(raw?.graphicsVersion)?raw:null;
  const bounded=(key,min,max)=>Number.isFinite(saved?.[key])?Math.max(min,Math.min(max,saved[key])):graphicsDefaults[key];
  return {
   graphicsVersion:2,graphicsPresetId:Object.hasOwn(graphicsPresets,saved?.graphicsPresetId)?saved.graphicsPresetId:'classic',
   quality:[.75,1,1.5].includes(raw?.quality)?raw.quality:1,
   dynamicShadows:raw?.dynamicShadows===true,directionalSunlight:saved?.directionalSunlight===true,
   softDiffuse:saved?.softDiffuse!==false,sunIntensity:bounded('sunIntensity',0,1.25),
   ambientFill:bounded('ambientFill',.55,1.25),sunBearing:bounded('sunBearing',-180,180),
   reflections:[1,2].includes(saved?.reflections)?saved.reflections:0,reflectionStrength:bounded('reflectionStrength',0,1),
   contactOcclusion:[1,2].includes(saved?.contactOcclusion)?saved.contactOcclusion:0,contactStrength:bounded('contactStrength',0,1),
   groundDetail:[1,2].includes(saved?.groundDetail)?saved.groundDetail:0,
   modelDetail:[0,1,2].includes(saved?.modelDetail)?saved.modelDetail:graphicsDefaults.modelDetail,
   smoothModels:saved?.smoothModels!==false
  };
 }
 function prefs(raw,reduced=false){return {...graphicsPrefs(raw),motion:typeof raw?.motion==='boolean'?raw.motion:!reduced,menuMotion:typeof raw?.menuMotion==='boolean'?raw.menuMotion:!reduced,pathMotion:typeof raw?.pathMotion==='boolean'?raw.pathMotion:!reduced,thoughtDisplay:['always','change','hidden'].includes(raw?.thoughtDisplay)?raw.thoughtDisplay:'always'}}
 return {MAP,limits:Limits,createForMap,sceneryRandomizable,sceneryAppearance,setSceneryVariation,sceneryVariation,SAVE,PREF,FAVORITES,FAVORITE_LIMIT,canFavorite,normalizeFavorites,toggleFavorite,savedMaps,saveMap,SIZE,TILE,GRID,LAND,STARTER,FRONTAGE,ARRIVAL,arrivalShoreX,PARKING_SLOTS,KEY_COUNT,PLOT,inside,owned,tilePosition,adjacentKeys,gateKeys,landPlan,buyLand,landSelection,landStroke,buyLandBrush,boundary,availableLand,items,catalogue,upgrades,upgradeEffects,upgradeState,assetAvailability,progressionPrerequisites,recordProgression:progression.record,selectResearchField:progression.selectField,blueprintAvailability:progression.blueprintAvailability,acquireBlueprint:progression.acquireBlueprint,staffRoles,staffCandidates,staffRoleFor,staffApplicants,staffDailyWage,buildingTagIds,buildingTags,buildingTagGuide,defaults,footprint,ports,buildingPorts,accessMap,ownerKey,publicPath,tileKey,visitLimits,setVisitSetting,rideMaxAge,setRideMaxAge,PRICE_MAX,defaultGuestPrice,guestPrice,setGuestPrice,resetGuestPrice,usesFrontage,hasFacing,wheelRotates,placementFacing,shopFront,frontageTiles,shopPaving,shopPlacement,tracks,trackPlan,addTrack,undoTrack,trackLine,queueChain,queueInfo,queueStart,queueLimit,queuePlan,placeQueue,removalReason,demolitionSelection,demolitionPlan,prepareStructureEdit,structureMovePlan,cells,occupancy,removalIndex,sceneryPaving,check,place,buildingState,constructing,HOARD_RISE,constructionStatus,finishConstruction,PATH_LIMIT,pathRect,placePaths,remove,normalize,read,write,prefs,clock,weather,maintainable,condition,conditionRating,durability,resistance,rideHappinessMultiplier,isDown,downReasons,setDownReason,tickWear,repairCost,finishRepair,repairBuilding,graphicsPreset};
})();
if(typeof module!=='undefined')module.exports=ParkModel;
