'use strict';
const ParkModel=(function createForMap(definition,{additionalAssets=[],constructionProfiles}={}){
 const Limits=typeof ParkLimits!=='undefined'?ParkLimits:require('./simulation/limits.js');
 const T=typeof ParkTrack!=='undefined'?ParkTrack:require('./simulation/tracks/track.js');
 const AssetRegistry=typeof ParkAssetRegistry!=='undefined'?ParkAssetRegistry:require('./assets/registry.js');
 const definitions=typeof ParkAssetDefinitions!=='undefined'?ParkAssetDefinitions:require('./assets/definitions.js');
 const WasteBins=typeof ParkWasteBins!=='undefined'?ParkWasteBins:require('./simulation/waste/bins.js');
 const {items,catalogue}=AssetRegistry.create(additionalAssets.length?[...definitions,...additionalAssets]:definitions,undefined,undefined,constructionProfiles);
 const assetTier=id=>AssetRegistry.tierProfile(items[id]);
 const prestigeNumerals=Object.freeze(['','I','II','III','IV','V']);
 function assetPrestige(id,detailed=false){
  const profile=assetTier(id);
  return profile.tier===null?'':'Prestige '+prestigeNumerals[profile.tier]+(detailed?' — '+profile.label:'');
 }
 const layouts=typeof ParkAssetLayouts!=='undefined'?ParkAssetLayouts:require('./assets/layouts.js');
 const Migrations=typeof ParkSaveMigrations!=='undefined'?ParkSaveMigrations:require('./persistence/migrations.js');
 const MedicalPersistence=typeof ParkMedicalPersistence!=='undefined'?ParkMedicalPersistence:require('./simulation/medical/persistence.js');
 const MapSlots=typeof ParkMapSlots!=='undefined'?ParkMapSlots:require('./persistence/map-slots.js');
 const {stamp,restoreBuilding,relocationId}=Migrations.create(items,layouts);
 const Progression=typeof ParkProgression!=='undefined'?ParkProgression:require('./simulation/progression/state.js');
 const progressionDefinitions=typeof ParkProgressionDefinitions!=='undefined'?ParkProgressionDefinitions:require('./assets/progression/definitions.js');
 const progression=Progression.create(items,progressionDefinitions);
 const UpgradeRegistry=typeof ParkUpgradeRegistry!=='undefined'?ParkUpgradeRegistry:require('./simulation/progression/upgrade-registry.js');
 const upgradeDefinitions=typeof ParkUpgradeDefinitions!=='undefined'?ParkUpgradeDefinitions:require('./assets/progression/upgrades.js');
 const upgrades=UpgradeRegistry.create(items,progressionDefinitions,upgradeDefinitions);
 const UpgradeEffects=typeof ParkUpgradeEffects!=='undefined'?ParkUpgradeEffects:require('./simulation/progression/upgrade-effects.js');
 const Linked=typeof ParkLinkedBuildings!=='undefined'?ParkLinkedBuildings:require('./simulation/placement/linked-buildings.js');
 const linked=Linked.create({items,footprint,researchDefinitions:progressionDefinitions.research,constructing:b=>constructing(b),
  blocksFrontage(parent,f){
   const front=shopFront(parent);
   return !!front&&frontageTiles(front).some(({x,z})=>x>=f.x&&x<f.x+f.w&&z>=f.z&&z<f.z+f.h);
  },
  validateEffects:(id,compatibleAssets,stats)=>UpgradeEffects.validate({id,compatibleAssets,effects:{stats,capabilities:[]}},items)});
 const upgradeEffects=UpgradeEffects.create(upgrades,linked.factors);
 const UpgradeState=typeof ParkUpgradeState!=='undefined'?ParkUpgradeState:require('./simulation/progression/upgrade-state.js');
 const upgradeState=UpgradeState.create(upgrades,upgradeEffects,progression.blueprintAvailability,b=>constructing(b));
 const Assignments=typeof ParkStaffAssignments!=='undefined'?ParkStaffAssignments:require('./simulation/staff/assignments.js');
 const StaffPatrol=typeof ParkStaffPatrol!=='undefined'?ParkStaffPatrol:require('./simulation/staff/patrol.js');
 const StaffLife=typeof ParkStaffLife!=='undefined'?ParkStaffLife:require('./simulation/staff/life.js');
 const Payroll=typeof ParkPayroll!=='undefined'?ParkPayroll:require('./simulation/staff/payroll.js');
 const Finance=typeof ParkFinance!=='undefined'?ParkFinance:require('./simulation/finance/ledger.js');
 const Statistics=typeof ParkStatistics!=='undefined'?ParkStatistics:require('./simulation/progression/statistics.js');
 const Rating=typeof ParkRating!=='undefined'?ParkRating:require('./simulation/progression/park-rating.js');
 const Gate=typeof ParkGate!=='undefined'?ParkGate:require('./simulation/transport/gate.js');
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
 const {tile:TILE,starter:STARTER,land:LAND,frontage:FRONTAGE,
  arrival:ARRIVAL,parkingSlots:PARKING_SLOTS,keyCount:KEY_COUNT,arrivalShoreX,
  inside,tileKey,tilePosition,validKey,adjacentKeys,gateKeys,reserved}=MAP;
 const SIZE=STARTER.w,GRID=SIZE/TILE,PLOT=items.land.w;
 const {owned,plotAt,plotKey,touchesOwned,landPlan,buyLand,landSelection,landStroke,buyLandBrush,boundary,availableLand}=
  (typeof ParkLandOwnership!=='undefined'?ParkLandOwnership:require('./simulation/land/ownership.js')).create(MAP,items.land,placementLock);
 const {staffRoles,staffCandidates,staffRoleFor,staffApplicants}=
  (typeof ParkStaffCatalogue!=='undefined'?ParkStaffCatalogue:require('./assets/staff/catalogue.js')).create();
 const staffDailyWage=(id,stars=staffCandidates[id]?.stars)=>Payroll.daily(staffRoleFor(id),stars);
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
 const tagTopics=Object.freeze({"family":"audience","competitive":"audience","staff-only":"audience","hunger":"services","thirst":"services","toilet":"services","rest":"services","recruitment":"services","waste-disposal":"services","research":"services","training":"services","mechanic-standby":"services","staff-welfare":"services","takeaway":"services","functional-seating":"services","rain-protection":"services","medical-treatment":"services","recycling":"services","sanitation":"services","public-path":"access","garden-path":"access","plaza-paving":"access","queue-path":"access","dedicated-queue":"access","direct-access":"access","public-frontage":"access","plaza-frontage":"access","maintainable":"operations","research-unlock":"operations","attendant-support":"operations","electricity":"operations","water-consumption":"operations","cctv-monitoring":"operations","security-deterrence":"operations","scenery-influence":"environment","functional-lighting":"environment","nature":"visual","water":"visual","seating":"visual","shelter":"visual","souvenirs":"visual"});
 const tagDefinitions=Object.freeze(Object.fromEntries(Object.entries({
  path:['Path','Paving for guest and staff movement.'],
  ride:['Ride','An asset classified as a ride in the build catalogue; seated shows can share its operating engine without being classified as rides.'],
  'play-area':['Play Area','Play-oriented attractions, including children’s rides.'],
  shop:['Shop','Food, drinks, gifts or other retail services.'],
  attraction:['Attraction','Non-ride entertainment and experiences for park visitors.'],
  'carnival-game':['Carnival Game','Walk-up games with short sessions and possible prizes.'],
  shows:['Shows','Seated or staged entertainment, including the Open-air Stage.'],
  exhibitions:['Exhibitions','Educational or display-oriented venues, including the Space Science Center.'],
  experiences:['Experiences','Recreational or exploratory visits, including the Hedge Maze; actual movement depends on the service profile.'],
  events:['Events','Special scheduled entertainment such as parades and fireworks.'],
  sports:['Sports','Recreational activities, including two-player Tennis Court sessions.'],
  scenery:['Scenery','Decorative or amenity objects; registered scenery influence reduces nearby walking boredom-related mood loss, without reducing boredom itself.'],
  nature:['Nature','Natural scenery such as trees, shrubs, flowers, plants and rocks.'],
  facility:['Facility','Park support services, including staff, hygiene and waste.'],
  staff:['Staff','Facilities for recruiting or supporting employees.'],
  'staff-only':['Staff only','Intended for employees rather than ordinary visitors.'],
  recruitment:['Recruitment','Allows staff to be hired.'],
  hygiene:['Hygiene','Facilities for visitor hygiene, such as toilets.'],
  medical:['Medical','Medical or first-aid services.'],
  waste:['Waste','Waste collection and disposal facilities.'],
  utilities:['Utilities','Park infrastructure such as power and water.'],
  security:['Security','Security facilities and equipment, including linked CCTV cameras that detect and deter misconduct.'],
  management:['Management','Park-level management and expansion tools.'],
  'land-expansion':['Land expansion','Purchase neighbouring plots to enlarge the park.'],
  'public-path':['Public path','General pedestrian paving connected to the park network.'],
  'garden-path':['Garden path','Standard garden-style pedestrian path.'],
  'plaza-paving':['Plaza paving','Public paving suitable for plaza-frontage activities.'],
  'queue-path':['Queue path','Dedicated waiting lane leading to a ride or seated-show entrance.'],
  scenic:['Scenic','Sightseeing-oriented rides.'],
  thrill:['Thrill','Thrill-category or thrill-appeal activities; individual preferences still apply.'],
  gentle:['Gentle','Gentle-category or gentle-appeal activities; individual preferences still apply.'],
  children:['Children','Attractions designed for younger guests; check individual age rules.'],
  family:['Family','An attraction or game with family-oriented appeal.'],
  coaster:['Coaster','A roller coaster following a track.'],
  'water-ride':['Water ride','A ride using a water-based track.'],
  competitive:['Competitive','A game with a competitive activity or prize outcome.'],
  food:['Food','Provides food or meal services.'],
  drinks:['Drinks','Provides beverages (the Drink shop group).'],
  sweet:['Sweets','Shops selling sweet treats.'],
  clothing:['Clothing','Clothing and accessory shops, including umbrellas that protect guests from rain when equipped.'],
  gifts:['Gifts','A shop offering gifts.'],
  photoshops:['Photo Shops','Shops offering photographs or photo souvenirs.'],
  premium_luxury:['Premium Luxury','Shops offering premium or luxury products.'],
  souvenirs:['Souvenirs','A shop offering items to remember the visit.'],
  hunger:['Hunger','Provides hunger relief for eligible visitors or staff; check the service audience.'],
  thirst:['Thirst','Provides thirst relief for eligible visitors or staff; check the service audience.'],
  toilet:['Toilet','Provides a restroom service to relieve toilet need.'],
  rest:['Rest','Supports stamina recovery for eligible guests or staff.'],
  water:['Water','A water-themed asset or activity.'],
  seating:['Seating','Contains seats; actual usable seats depend on the declared service or amenity.'],
  shelter:['Shelter','Provides a covered structure; not necessarily a simulated weather effect.'],
  'waste-disposal':['Waste disposal','A functional waste bin that accepts finished takeaway waste. Janitors collect due bins and deliver contents to an operational Recycling Centre.'],
  trees:['Trees','Tree scenery.'],flowers:['Flowers','Flower beds and floral scenery.'],
  shrubs:['Shrubs','Hedges, shrubs and ornamental planting.'],
  furniture:['Furniture','Benches, tables and other park furnishings.'],
  lighting:['Lighting','Lighting-category scenery, including functioning garden lanterns and tall park lamps with scheduled night electricity use. Check Functional lighting for registered effects.'],
  fences:['Fences & Walls','Decorative fences, railings and walls; navigation blocking is not implied.'],
  structures:['Structures','Gazebos, shelters, archways and other decorative structures.'],
  decor:['Decor','Decorative structures and props.'],
  theming:['Theming','Decorative props for themed areas of the park.'],
  "transport":["Transport","Facilities classified in the transport build group."],
  "logistics":["Industrial & Logistics","Facilities classified in the logistics build group."],
  "hospitality":["Hospitality","Facilities classified in the hospitality build group."],
  "guest_services":["Guest Services","Facilities classified in the guest-services build group."],
  "research":["Research","Provides scientist workstations for funded research."],
  "training":["Training","Provides supported paid qualification courses."],
  "mechanic-standby":["Mechanic standby","Provides standby positions for idle mechanics."],
  "staff-welfare":["Staff welfare","Provides staff need relief, rest or leisure."],
  "dedicated-queue":["Dedicated queue","Requires a connected dedicated queue entrance and public exit."],
  "direct-access":["Direct access","Uses direct public access without a dedicated standing queue."],
  "public-frontage":["Public frontage","Requires compatible connected public frontage."],
  "plaza-frontage":["Plaza frontage","Requires compatible connected plaza paving at the frontage."],
  "takeaway":["Takeaway","Supplies food or drink consumed over time, generating packaging waste."],
  "functional-seating":["Functional seating","Provides reservable rest or takeaway seating, or staff lounge rest spaces; not merely decorative seats."],
  "rain-protection":["Rain protection","Supplies umbrellas that prevent extra rain-related happiness loss when equipped."],
  "medical-treatment":["Medical treatment","Provides treatment beds for supported injury severities with appropriate medic care."],
  "maintainable":["Maintainable","Uses the shared condition and maintenance system; repair rules vary."],
  "research-unlock":["Research unlock","Has a registered progression requirement before construction."],
  "attendant-support":["Attendant support","Has a registered ride-attendant post; benefits depend on staffing and ride type."],
  "electricity":["Electricity","Has positive metered electricity demand in at least one mode or event."],
  "water-consumption":["Water consumption","Has positive metered water demand in at least one mode or event."],
  "scenery-influence":["Scenery influence","Has a registered local scenery field that softens walking boredom-related mood loss."],
  "functional-lighting":["Functional lighting","Has registered light sources or ground-light effects."],
  "cctv-monitoring":["CCTV monitoring","Provides CCTV office capacity or a linked camera that scans for misconduct."],
  "security-deterrence":["Security deterrence","Provides registered camera deterrence in effective coverage while operational."],
  "recycling":["Recycling","Receives collected bin waste delivered by janitors; not a guest disposal bin."],
  "sanitation":["Sanitation","Has a registered toilet cleanliness profile; use can trigger closure and cleaning."]
 }).map(([id,[label,description]])=>[id,Object.freeze({id,label,description,group:tagTopics[id]??'categories'})])));
 const tagAliases=Object.freeze({stamina:'rest',drink:'drinks',carnival:'carnival-game',experience:'experiences',exhibition:'exhibitions'});
 const tagAlias=key=>Object.hasOwn(tagAliases,key)?tagAliases[key]:key;
 // Read-only metadata; raw gameplay tags remain unchanged.
 const unknownBuildingTags=id=>(items[id]?.tags??[]).filter(tag=>!Object.hasOwn(tagDefinitions,tagAlias(tag)));
 function buildingAccessTag(item){
  if(item.ride?.walkUp||item.access?.queue===false)return 'direct-access';
  if(item.ports?.some(p=>p.role==='entrance'))return 'dedicated-queue';
  if(item.capabilities?.access==='plazaFrontage')return 'plaza-frontage';
  if(item.capabilities?.access==='publicFrontage')return 'public-frontage';
 }
 function buildingAccessLabel(item){
  const id=buildingAccessTag(item);
  return id==='direct-access'?'Direct public access':id==='dedicated-queue'?'Dedicated queue + public exit':tagDefinitions[id]?.label??'';
 }
 function utilityDemand(item,rate,event){
  const u=item.utilities;
  return !!u&&([u,u.idle,u.active,u.standby].some(p=>(p?.[rate]??0)>0)||[u.perService,u.perDispatch].some(p=>(p?.[event]??0)>0));
 }
 const capabilityTags=Object.freeze({
  research:i=>i.researchPosts>0,training:i=>i.staffWelfare?.courses?.length>0,
  'mechanic-standby':i=>i.mechanicBase?.positions?.length>0,
  'staff-welfare':i=>!!(i.staffRest||i.staffWelfare?.leisure||Object.keys(i.staffWelfare?.effects??{}).length),
  takeaway:i=>!!i.service?.takeaway,'functional-seating':i=>!!(i.amenity?.slots?.length||i.staffRest?.capacity),
  'rain-protection':i=>i.service?.merchandise==='umbrella','medical-treatment':i=>!!i.medicalFacility,
  maintainable:i=>i.capabilities?.maintenance==='condition','research-unlock':i=>i.unlockRequirements!==undefined,
  'attendant-support':i=>!!i.attendantPost,electricity:i=>utilityDemand(i,'electricityKw','electricityKwh'),
  'water-consumption':i=>utilityDemand(i,'waterLitresPerHour','waterLitres'),
  'scenery-influence':i=>!!i.sceneryInfluence,'functional-lighting':i=>!!(i.lights?.length||i.groundLight),
  'cctv-monitoring':i=>!!(i.securityOffice||i.securityCamera),'security-deterrence':i=>i.securityCamera?.deterrence>0,
  recycling:i=>i.wasteReceiver===true,sanitation:i=>!!i.sanitation
 });
 const buildingTagCache=new Map();
 function buildingTagIds(id){
  const item=items[id];if(!item)return [];
  if(!buildingTagCache.has(id)){
   const category=item.catalogueCategory??item.cat,group=item.catalogueGroup??(item.cat==='staff'?'staff':undefined);
   const subtype=item.ride?rideTypeTags[item.ride.kind]:undefined;
   const keys=[categoryTags[category],group,subtype,item.cat==='play'?'play-area':undefined,...(item.tags||[]),
    ...Object.keys(item.service?.effects||{}),...Object.keys(item.amenity?.effects||{}),...(item.ride?.appeal||item.carnival?.appeal||[]),
    ...Object.keys(item.staffWelfare?.effects||{}),buildingAccessTag(item),...Object.entries(capabilityTags).filter(([,read])=>read(item)).map(([key])=>key)];
   buildingTagCache.set(id,Object.freeze([...new Set(keys.map(tagAlias))].filter(key=>Object.hasOwn(tagDefinitions,key))));
  }
  return buildingTagCache.get(id).slice();
 }
 const buildingTags=id=>buildingTagIds(id).map(key=>tagDefinitions[key].label);
 function buildingTagGuide(){
  const examples=new Map(Object.keys(tagDefinitions).map(id=>[id,new Map()]));
  for(const c of Object.values(catalogue))for(const id of c.ids||[])
   for(const tag of buildingTagIds(id))examples.get(tag).set(id,items[id].name);
  return Object.values(tagDefinitions).map(tag=>({...tag,count:examples.get(tag.id).size,examples:[...new Set(examples.get(tag.id).values())]}));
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
 function rotateAccessSocket(i,p,x,z,rot,role=p.role){
  let X=p.x,Z=p.z,dx=p.dx,dz=p.dz,w=i.w,h=i.h;
  for(let k=0;k<rot;k++){[X,Z]=[h-1-Z,X];[dx,dz]=[-dz,dx];[w,h]=[h,w]}
  return {role,x:x+X,z:z+Z,dx,dz,owner:x+':'+z};
 }
 function ports(id,x,z,rot=0){
  const i=items[id];if(!i?.ports)return [];
  return i.ports.map(p=>rotateAccessSocket(i,p,x,z,rot));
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
  if(key==='visitCapacity'&&items[b.id].service.pairedPlay)return false;
  const [min,defaultMax]=visitLimits[key],max=key==='visitCapacity'?(items[b.id].service.maxCapacity??defaultMax):defaultMax;
  const step=key==='visitSeconds'?.5:1;
  b[key]=Math.min(max,Math.max(min,Math.round(value/step)*step));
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
 // Wide medical entrances use the middle one or two tiles, not the remote corners.
 function frontageAccessTiles(b){
  const front=shopFront(b);
  if(!front)return [];
  const item=items[b.id];
  if(item.medicalFacility){
   const tiles=frontageTiles(front),middle=Math.floor(tiles.length/2);
   return tiles.length%2?[tiles[middle]]:tiles.slice(middle-1,middle+1);
  }
  return item.capabilities?.access==='plazaFrontage'||item.researchPosts?frontageTiles(front):[front.middle,front.left,front.right].filter(Boolean);
 }
 // Shared access candidates are ordered from the physical center outward.
 // Keep historical edge connections usable in saved parks. Authored single
 // doorways retain their stricter access contract.
 function sharedFrontageTiles(b){
  const front=shopFront(b);
  if(!front)return [];
  const item=items[b.id],tiles=frontageTiles(front),mid=(tiles.length-1)/2;
  if(item.service?.walkthrough||item.service?.pairedPlay)return front.middle?[front.middle]:[];
  if(!item.service&&!item.carnival)return frontageAccessTiles(b);
  return tiles.map((p,i)=>({p,i})).sort((a,b)=>Math.abs(a.i-mid)-Math.abs(b.i-mid)||a.i-b.i).map(v=>v.p);
 }
 function explicitPublicAccess(b){
  const i=items[b.id],a=i?.access;if(!a)return [];
  const e=rotateAccessSocket(i,a.entrance,b.x,b.z,b.rot,'entrance');
  const x=rotateAccessSocket(i,a.exit,b.x,b.z,b.rot,'exit');
  return same(e,x)?[{...e,role:'shared'}]:[e,x];
 }
 function placementAccess(b){
  const i=items[b.id];
  if(i?.access)return explicitPublicAccess(b);
  if(i?.ports){
   const ports=buildingPorts(b);
   return i.ride?.walkUp&&ports.length===1&&ports[0].role==='exit'?[{...ports[0],role:'shared'}]:ports;
  }
  const front=shopFront(b);
  if(!front)return [];
  const candidates=sharedFrontageTiles(b);
  return candidates.filter((p,i,a)=>a.findIndex(q=>q.x===p.x&&q.z===p.z)===i).map(p=>({...p,role:'shared',dx:front.dx,dz:front.dz,owner:ownerKey(b)}));
 }
 // Resolve at provider synchronization, never in a per-visitor update.
 // Plaza-only providers supply their existing plaza membership predicate.
 function resolvePublicAccess(b,net,compatible=()=>true,preferred=null){
  const explicit=explicitPublicAccess(b);
  if(explicit.length){
   const keys=[];
   for(const p of explicit){
    if(!inside(p.x,p.z))return null;
    const key=tileKey(p);
    if(!(net.distance[key]>=0)||!compatible(key))return null;
    keys.push(key);
   }
   return {entry:keys[0],exit:keys[keys.length-1]};
  }
  const item=items[b.id];
  if(item?.ride?.walkUp){
   const ports=placementAccess(b),p=ports.length===1&&ports[0].role==='shared'?ports[0]:null;
   if(!p||!inside(p.x,p.z))return null;
   const key=tileKey(p);return net.distance[key]>=0&&compatible(key)?{entry:key,exit:key}:null;
  }
  let first=null;
  for(const p of sharedFrontageTiles(b)){
   if(!inside(p.x,p.z))continue;
   const key=tileKey(p);
   if(!(net.distance[key]>=0)||!compatible(key))continue;
   if(key===preferred)return {entry:key,exit:key};
   if(first===null)first=key;
  }
  return first===null?null:{entry:first,exit:first};
 }
 // Legacy providers still assume one front doorway. Do not admit explicit
 // layouts until their movement/egress contract is implemented.
 function sharedAccess(b,net,compatible=()=>true,preferred=null){
  return items[b.id]?.access?null:resolvePublicAccess(b,net,compatible,preferred);
 }
 function seedFrontageAccess(s,b){
  const tiles=[],blocked=[];let cost=0;
  const item=items[b?.id],walkUp=item?.ride?.walkUp&&item.ports?.length===1&&item.ports[0].role==='exit';
  if((!usesFrontage(b?.id)&&!walkUp)||(item?.ports&&!walkUp)||!s.builds.includes(b))return {tiles,blocked,cost};
  const plazaOnly=item.capabilities?.access==='plazaFrontage',map=occupancy(s);
  for(const p of placementAccess(b)){
   if(!inside(p.x,p.z)||!owned(s,p.x,p.z)){blocked.push(p);continue}
   const existing=at(s,map,p.x,p.z);
   if(existing){
    if(!(plazaOnly?items[existing.id]?.capabilities?.paving==='plaza':publicPath(existing.id)))blocked.push(p);
    continue;
   }
   // Use the existing paid public-path transaction, including clearance and cash checks.
   const result=placePaths(s,'plaza',p,p);
   if(result.ok){tiles.push(...result.tiles);cost+=result.cost}
   else blocked.push(p);
  }
  return {tiles,blocked,cost};
 }
 function shopPaving(s,b,map) {
  const front=shopFront(b);
  if(!front)return null;
  const plaza=items[b.id].capabilities?.access==='plazaFrontage';
  for(const p of items[b.id].access?explicitPublicAccess(b).filter(p=>p.role!=='exit'):sharedFrontageTiles(b)){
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
 const Clearance=typeof ParkTrackClearance!=='undefined'?ParkTrackClearance:require('./simulation/tracks/clearance.js');
 const UpgradeVisuals=typeof ParkUpgradeVisuals!=='undefined'?ParkUpgradeVisuals:require('./assets/models/upgrade-visuals.js');
 function fixedClearance(build,options){
  const volumes=Clearance.fixed({items,footprint,TILE,sceneryAppearance,ports},build,options);
  const item=items[build?.id];
  // Reserve the supported attachment volumes from placement onward, so
  // completing a paid retrofit can never grow into an overhead track.
  if(volumes&&options?.protectedAccess&&item?.visualAttachments){
   const f=footprint(build.id,build.x,build.z,build.rot);
   const cx=(f.x+f.w/2)*TILE,cz=(f.z+f.h/2)*TILE;
   const a=build.rot*Math.PI/2,c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a));
   for(const {anchor,radius,height} of UpgradeVisuals.clearanceAttachments(item)){
    const x=cx+anchor.x*c-anchor.z*s,z=cz+anchor.x*s+anchor.z*c;
    volumes.push(Clearance.box(x-radius,z-radius,2*radius,2*radius,anchor.y,anchor.y+height));
   }
  }
  if(volumes&&options?.protectedAccess&&item?.track){
   const {launch,return:arrival}=T.anchors(build,item);
   for(const socket of [launch,arrival])volumes.push(Clearance.box(socket.x*TILE,socket.z*TILE,TILE,TILE,0,Infinity));
  }
  return volumes;
 }
 const trackCache=new WeakMap();
 function routeTiles(b) {
  let tiles=trackCache.get(b.route);
  if(!tiles){tiles=T.covered(T.route(b,items[b.id]),T.profile(items[b.id]));trackCache.set(b.route,tiles)}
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
 function trackPlan(s,b,p,restoring=false) {
  if(!b?.route||!s.builds.includes(b))return {ok:false,reason:'Select an unfinished ride'};
  const map=occupancy(s),access=accessMap(s),other=tracks(s.builds,b),strict=restoring?null:coaster.strictTiles(s.builds);
  return T.plan(b,items[b.id],p,tile=>{
   const k=tileKey(tile);
   if(!owned(s,tile.x,tile.z)||reserved(tile.x,tile.z))return 'Keep track within owned land and clear of the gate';
   if(other.has(k)||strict?.has(k))return 'Tracks cannot intersect each other';
   if(map.has(k)||access.has(k))return 'Track needs clear ground';
   return '';
  });
 }
 function addTrack(s,b,p,restoring=false) {
  const plan=trackPlan(s,b,p,restoring);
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
 const CoasterConstruction=typeof ParkCoasterConstruction!=='undefined'?ParkCoasterConstruction:require('./simulation/tracks/coaster-construction.js');
 const coaster=CoasterConstruction.create({items,tile:TILE,inside,owned,reserved,tileKey,legacyTracks:tracks,
  fixed:fixedClearance,footprint,sceneryRandomizable});
 const {check:checkFootprint,validateFootprint}=
  (typeof ParkFootprintValidation!=='undefined'?ParkFootprintValidation:require('./simulation/placement/footprint-validation.js')).create({
   items,T,footprint,inside,owned,reserved,tileKey,publicPath,accessMap,tracks,cells,ports,at,placementLock,occupancy,coaster
  });
 const Construction=typeof ParkConstructionLifecycle!=='undefined'?ParkConstructionLifecycle:require('./simulation/construction/lifecycle.js');
 const {HOARD_RISE,constructionTime,constructing,constructionStatus,finishConstruction:finishBuilds}=Construction.create(items);
 const Infrastructure=typeof ParkTransportInfrastructure!=='undefined'?ParkTransportInfrastructure:require('./simulation/transport/infrastructure.js');
 const infrastructure=Infrastructure.create(MAP,Finance,Construction);
 function finishConstruction(builds,minutes){
  const changed=finishBuilds(builds,minutes);
  if(changed)linked.finish(builds);
  return changed;
 }
 function check(s,id,x,z,rot=0,map){
  return items[id]?.linkedAddon?{ok:false,reason:'Place this add-on from its parent Upgrades tab'}:checkFootprint(s,id,x,z,rot,map);
 }
 function checkAddon(s,parent,id,x,z,rot=0,map=occupancy(s)){
  if(!parent||at(s,map,parent.x,parent.z)!==parent)return {ok:false,reason:'Select a placed parent'};
  const plan=linked.check(s,parent,id,x,z,rot);
  return plan.ok?checkFootprint(s,id,x,z,rot,map):plan;
 }
 function placeAddon(s,parent,id,x,z,rot=0){
  const r=checkAddon(s,parent,id,x,z,rot);
  if(!r.ok)return r;
  const link=linked.check(s,parent,id,x,z,rot);
  r.build=newBuild(s,id,x,z,rot);
  linked.attach(s.builds,parent,r.build,link.id);
  Finance.change(s,'construction',-items[id].cost);
  return r;
 }
 // Shared building lifecycle: legacy open=false is manual closure.
 const Operational=typeof ParkOperationalState!=='undefined'?ParkOperationalState:require('./simulation/facilities/operational-state.js');
 const shutdownReasons=Operational.shutdownReasons;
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
 const rideHappinessMultiplier=b=>conditionRating(b).happiness;
 const Maintenance=typeof ParkConditionMaintenance!=='undefined'?ParkConditionMaintenance:require('./simulation/maintenance/condition.js');
 const maintenance=Maintenance.create({
  items,constructing,condition,durability,resistance,ownerKey,isDown:b=>isDown(b),setDownReason,upgradeEffects,
  recordPaidRepair:Statistics.recordPaidRepair
 });
 const {implicitBreakdown,mechanicRepair,tickWear,repairCost,finishRepair,repairBuilding}=maintenance;
 const {isDown,downReasons,hasBreakdown,available:operationalAvailable,buildingState,resolve:operationalState}=Operational.create({constructing,implicitBreakdown});
 const Utilities=typeof ParkUtilities!=='undefined'?ParkUtilities:require('./simulation/utilities/manager.js');
 const utilities=Utilities.create({items,available:operationalAvailable,constructing});
 function setDownReason(b,reason,active,park,worker,severity){
  if(!maintainable(b)||!(reason==='maintenance'?mechanicRepair(b):shutdownReasons.includes(reason)))return false;
  if(reason==='manual')b.open=!active;
  else if(active){
   if(b[reason]!==true){
    b[reason]=true;
    if(reason==='breakdown'&&!implicitBreakdown(b))Maintenance.record(b,'breakdowns',park,worker);
    if(reason==='breakdown'&&severity!==undefined)maintenance.startBreakdown(b,severity);
    if(reason==='maintenance')Maintenance.record(b,'maintenanceClosures',park,worker);
   }
  }
  else {
   if(reason==='breakdown'){
    if(maintenance.teamBreakdown(b))return false;
    delete b.repairWork;delete b.breakdownIncident;
   }
   delete b[reason];
  }
  return true;
 }
 const WasteFacilityState=typeof ParkWasteFacilityState!=='undefined'?ParkWasteFacilityState:require('./simulation/waste/facility-state.js');
 const SecurityCameras=typeof ParkSecurityCameras!=='undefined'?ParkSecurityCameras:require('./simulation/security/cameras.js');
 function copyLifecycle(b,source){
  SecurityCameras.copyLink(b,source,items);
  WasteFacilityState.copyBuild(b,source,items[b.id]);
  if(!maintainable(b))return;
  if(Number.isFinite(source.condition))b.condition=condition(source);
  for(const key of ['durabilityBonus','resistanceBonus'])if(Number.isFinite(source[key]))b[key]=Math.max(-100,Math.min(100,source[key]));
  if(Number.isFinite(source.wearMultiplier))b.wearMultiplier=Math.max(.8,Math.min(2.25,source.wearMultiplier));
  for(const reason of ['breakdown','hazard'])if(source[reason]===true)b[reason]=true;
  Maintenance.copyService(b,source);
  Maintenance.copyBreakdown(b,source,items[b.id]);
  if(!mechanicRepair(b)){delete b.serviceWork;delete b.serviceQuality;}
  if(b.breakdown&&mechanicRepair(b)&&!maintenance.awaitingApproval(b)&&Number.isFinite(source.repairWork))
   b.repairWork=Math.max(0,Math.min(1,source.repairWork));
 }
 function newBuild(s,id,x,z,rot){
  const build=stamp({id,x,z,rot}),duration=constructionTime(id);
  if(duration)build.completesAt=s.minutes+duration;
  if(items[id].track)build.route={points:[],complete:false};
  if(items[id].coasterProfile)build.coasterRoute=coaster.empty;
  return build;
 }
 function place(s,id,x,z,rot=0){
  const r=check(s,id,x,z,rot);if(!r.ok)return r;
  r.build=newBuild(s,id,x,z,rot);s.builds.push(r.build);Finance.change(s,'construction',-items[id].cost);return r;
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
  const tiles=[],access=accessMap(s),drafts=tracks(s.builds.filter(b=>b.route&&!b.route.complete)),clearance=coaster.spatial(s);
  for(let z=f.z;z<f.z+f.h;z++)for(let x=f.x;x<f.x+f.w;x++){
   const k=tileKey({x,z});
   if(!owned(s,x,z)||map.has(k)||drafts.has(k)||coaster.footprintBlocked({id,x,z,rot:0},clearance)||access.get(k)?.role==='entrance')continue;
   tiles.push({id,x,z,rot:0});
  }
  const count=tiles.length,cost=count*items[id].cost;
  if(!count)return fail('No open tiles to pave');
  if(s.cash<cost)return {ok:false,reason:'Not enough cash',f,tiles,count,cost};
  // Order the visual cascade from the selected start corner.
  tiles.sort((p,q)=>(Math.abs(p.x-a.x)+Math.abs(p.z-a.z))-(Math.abs(q.x-a.x)+Math.abs(q.z-a.z)));
  return {ok:true,reason:'Select end to build',f,tiles,count,cost};
 }
 function placePaths(s,id,a,b){const r=pathRect(s,id,a,b);if(!r.ok)return r;s.builds.push(...r.tiles);Finance.change(s,'construction',-r.cost);return r}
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
  const tiles=[],access=accessMap(s),channels=tracks(s.builds),clearance=coaster.spatial(s),start=q.chain.length?1:0,owner=ownerKey(q.ride);
  const additional=Math.max(0,len+1-start-(publicPath(at(s,map,b.x,b.z)?.id)?1:0));
  limit=queueLimit(q.chain.length,additional);
  if(limit.over&&additional>0)return fail(limit.reason+' · '+limit.remaining+' tiles remaining');
  for(let n=start;n<=len;n++){
   const x=a.x+dx*n,z=a.z+dz*n,existing=at(s,map,x,z),p=access.get(tileKey({x,z}));
   if(existing){if(n===len&&publicPath(existing.id)&&tiles.length)break;return fail('Queue cannot intersect existing construction')}
   if(channels.has(tileKey({x,z}))||coaster.footprintBlocked({id:'queue',x,z,rot:0},clearance))return fail('Queue cannot cross a ride track');
   if(!owned(s,x,z)||reserved(x,z)||p&&(p.role!=='entrance'||p.owner!==owner))return fail('Keep entrances and exits clear');
   
   tiles.push({id:'queue',x,z,rot:0,owner,order:q.chain.length+tiles.length});
  }
  if(!tiles.length)return fail('Choose an end beyond the queue endpoint');
  const cost=tiles.length*items.queue.cost;if(cost>s.cash)return fail('Not enough cash');
  return {ok:true,reason:publicNeighbors(s,map,tiles.at(-1)).length?'Connect to public path':'Extend queue',f,tiles,count:tiles.length,cost,limit};
 }
 function placeQueue(s,a,b){const r=queuePlan(s,a,b);if(r.ok){s.builds.push(...r.tiles);Finance.change(s,'construction',-r.cost)}return r}
 function removalReason(s,b){if(b?.upgradeWork)return 'Finish the paid retrofit before removing this building';if(b?.id==='queue'&&queueChain(s,b.owner).at(-1)!==b)return 'Remove queue from its free end';if(items[b?.id]?.ports&&queueChain(s,ownerKey(b)).length)return 'Remove the ride queue from its end first';return ''}
 function remove(s,x,z){if(!inside(x,z))return false;const n=removalIndex(s,x,z);if(n===undefined||removalReason(s,s.builds[n]))return false;const plan=demolitionPlan(s,[s.builds[n]]);if(!plan.ok)return false;s.builds=plan.builds;SecurityCameras.clearRemoved(s.builds,plan.removed,items,ownerKey);linked.sync(s.builds);return true}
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
  let attachments=0;
  for(const b of objects){
   const group=linked.group(s.builds,b);
   if(group[0]!==b)continue;
   for(const child of group.slice(1))if(!chosen.has(child)){chosen.add(child);attachments++;}
  }
  if([...chosen].some(b=>b.upgradeWork))return fail('Finish paid retrofits before demolishing their buildings');
  const owners=new Set([...chosen].filter(b=>items[b.id]?.ports).map(ownerKey));
  let attached=0;
  for(const b of s.builds)if(b.id==='queue'&&owners.has(b.owner)&&!chosen.has(b)){chosen.add(b);attached++}
  // A queue can only be shortened from its free end unless its ride is removed.
  const first=new Map();
  for(const b of chosen)if(b.id==='queue')first.set(b.owner,Math.min(first.get(b.owner)??Infinity,b.order));
  for(const b of s.builds)if(b.id==='queue'&&first.has(b.owner)&&b.order>=first.get(b.owner)&&!chosen.has(b))return fail('Include the remaining queue tiles to its free end');
  const removed=[...chosen],paths=removed.filter(b=>items[b.id]?.cat==='paths').length;
  return {ok:true,removed,builds:s.builds.filter(b=>!chosen.has(b)),paths,objects:removed.length-paths,attached,attachments};
 }
 const moveEdits=new WeakMap();
 function prepareStructureEdit(s,b,{move=false}={}){
  if(!s.builds.includes(b))return {ok:false,reason:'Select a placed object'};
  if(move&&b.coasterRoute?.pillars.length)return {ok:false,reason:'Remove the coaster track before moving its station'};
  if(move&&b.upgradeWork)return {ok:false,reason:'Finish the paid retrofit before moving this building'};
  if(b.id==='queue'&&move&&removalReason(s,b))return {ok:false,reason:'Move queues from the free end'};
  const group=linked.group(s.builds,b);
  if(move&&group.some(member=>member.upgradeWork))return {ok:false,reason:'Finish paid retrofits before moving this group'};
  if(move&&group.length&&group[0]!==b)return {ok:false,reason:'Move the linked buildings from their parent'};
  const owner=b.id==='queue'?b.owner:items[b.id].ride?ownerKey(b):null;
  const firstOrder=b.id==='queue'?b.order:0;
  const builds=s.builds.filter(o=>o!==b&&!group.includes(o)&&!(o.id==='queue'&&o.owner===owner&&o.order>=firstOrder));
  const edit={ok:true,builds};
  if(move)moveEdits.set(edit,{park:s,build:b,source:s.builds,length:s.builds.length,builds:Object.freeze(builds),group});
  return edit;
 }
 function structureMovePlan(s,b,t,rot=b?.rot,edit=prepareStructureEdit(s,b,{move:true}),lockRotation=false){
  if(!s.builds.includes(b))return {ok:false,reason:'Select a placed object'};
  if(b.coasterRoute?.pillars.length)return {ok:false,reason:'Remove the coaster track before moving its station'};
  if(b.upgradeWork)return {ok:false,reason:'Finish the paid retrofit before moving this building'};
  if(!edit?.ok)return edit||{ok:false,reason:'Select a placed object'};
  const prepared=moveEdits.get(edit);
  if(prepared?.park!==s||prepared.build!==b||(prepared.source!==s.builds||prepared.length!==s.builds.length))return {ok:false,reason:'Select a placed object'};
  const id=relocationId(b.id),item=items[id];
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
  WasteBins.copyFill(build,b,item.wasteDisposal);
  for(const key of Object.keys(visitLimits))setVisitSetting(build,key,b[key]);
  setGuestPrice(build,b.price);
  setRideMaxAge(build,b.maxRideAge);
  configuration.restore(build,b);
  if(item.carnival)copyCarnivalSettings(build,b);
  if(typeof b.open==='boolean')build.open=b.open;
   copyLifecycle(build,b);
  if(!upgradeState.copy(build,b,s.progression))return {ok:false,reason:'This move would lose installed upgrades or paid work',f,rot};
  const group=prepared.group;
  if(group.length){
   build.addonGroup=b.addonGroup;
   if(constructing(b))build.completesAt=b.completesAt;else delete build.completesAt;
   const trial={...work,builds:[...work.builds,build]};
   const trialMap=occupancy(trial);
   const moved=group.slice(1).map(child=>linked.relocation(b,build,child));
   for(const next of moved){
    const check=validateFootprint({...trial,cash:Math.max(s.cash,items[next.id].cost)},next.id,next.x,next.z,next.rot,trialMap);
    if(!check.ok)return {...check,f,rot,attachments:moved};
    register(trialMap,next,trial.builds.length);
    trial.builds.push(next);
   }
   if(!linked.sync(trial.builds))return {ok:false,f,rot,attachments:moved,reason:'The linked buildings cannot move together'};
   return {ok:true,build,builds:trial.builds,f,attachments:moved,paving:shopPaving(work,build,map)};
  }
  if(b.addonGroup!==undefined)build.addonGroup=b.addonGroup;
  return {ok:true,build,builds:[...work.builds,build],f,
   paving:shopPaving(work,build,map),sceneryBase:sceneryPaving(work,build,map)};
 }
 // Guest-facing prices belong to individual placed buildings, never the asset cost.
 const {PRICE_MAX,defaultGuestPrice,guestPrice,setGuestPrice,resetGuestPrice,guestPriceAdjustment,setGuestPriceAdjustment,roundGuestMoney,spendingPolicy,priceTolerance,priceAcceptance,acceptsPrice,purchaseDecision,priceVisitAllowed,priceServiceRetryPending,rememberPriceRefusal}=
  (typeof ParkGuestPricing!=='undefined'?ParkGuestPricing:require('./simulation/finance/guest-pricing.js')).create(items);
 function copyCarnivalSettings(build,source){
  for(const [key,min,max] of [['waitLimit',1,8],['condition',0,100],['carnivalSessions',0,Number.MAX_SAFE_INTEGER],['carnivalRevenue',0,Number.MAX_SAFE_INTEGER]]){
   if(Number.isFinite(source[key]))build[key]=Math.min(max,Math.max(min,key==='condition'?source[key]:key==='carnivalRevenue'?roundGuestMoney(source[key]):Math.round(source[key])));
  }
 }
 function normalize(s){if(!s||!Migrations.supports(s.version)||(s.mapId===undefined?MAP.id!==defaultMap.id:s.mapId!==MAP.id)||!Number.isFinite(s.minutes)||s.minutes<0||!Number.isFinite(s.cash)||s.cash<0||![0,1,2,4].includes(s.speed))return null;
 const out={version:Migrations.currentVersion,...mapIdentity,minutes:s.minutes,cash:s.cash,speed:s.speed,builds:[],progression:progression.normalize(s.version===1?undefined:s.progression),statistics:Statistics.normalize(s.statistics)};maintenance.setPolicy(out,s.maintenancePolicy);Maintenance.copyPark(out,s,items);const entrancePrice=Gate.normalizePrice(s.entrancePrice);if(entrancePrice!==undefined)out.entrancePrice=entrancePrice;if(s.parkOpen===false)out.parkOpen=false;const feedback=Rating.normalizeFeedback(s.ratingFeedback);if(feedback)out.ratingFeedback=feedback;if(s.version===Migrations.currentVersion&&s.introCoachPending===true)out.introCoachPending=true;const savedFinance=Finance.normalize(s.finance,s.minutes);if(savedFinance===null)return null;if(savedFinance!==undefined)out.finance=savedFinance;const savedUtility=Utilities.normalize(s.utilityMeter,s.minutes);if(savedUtility===null)return null;if(savedUtility!==undefined)out.utilityMeter=savedUtility;const savedPayroll=Payroll.normalize(s.payroll);if(savedPayroll===null)return null;if(savedPayroll!==undefined)out.payroll=savedPayroll;const savedWeather=weather.restore(s.weather,s.minutes);if(savedWeather)out.weather=savedWeather;if(s.version===1)return out;
 const medical=MedicalPersistence.normalize(s.medical);if(medical)out.medical=medical;
 const savedSites=infrastructure.restore(s.transportSites,s.minutes);
 if(savedSites===null)return null;
 if(savedSites!==undefined)out.transportSites=savedSites;
 if(!Array.isArray(s.builds)||s.builds.length>2*KEY_COUNT)return null;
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
  if(b.addonGroup!==undefined)entry.addonGroup=b.addonGroup;
  if(b.addonParent!==undefined)entry.addonParent=b.addonParent;
  setSceneryVariation(entry,b.sceneryVariant);
  WasteBins.copyFill(entry,b,item.wasteDisposal);
  if(constructing(b)&&b.completesAt>out.minutes)entry.completesAt=Math.min(b.completesAt,out.minutes+constructionTime(b.id));
  if(item.track)routes.push([entry,b.route]);
  if(item.coasterProfile){
   entry.coasterRoute=coaster.restore(entry,b.coasterRoute===undefined?coaster.empty:b.coasterRoute);
   if(!entry.coasterRoute||b.route!==undefined)return null;
  }else if(b.coasterRoute!==undefined)return null;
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
  configuration.restore(entry,b);
  const index=out.builds.length;
  out.builds.push(entry);
  register(map,entry,index);
 }
 SecurityCameras.sanitize(out.builds,items,ownerKey);
 if(!linked.sync(out.builds))return null;
 const access=accessMap(out);for(const b of out.builds)if((items[b.id].cat==='scenery'||items[b.id].linkedAddon)&&cells(footprint(b.id,b.x,b.z,b.rot)).some(k=>access.has(k)))return null;
 const validation={parcels:out.parcels,builds:out.builds.filter(b=>!publicPath(b.id))};
 for(const [b,raw] of routes){
  if(!raw||typeof raw.complete!=='boolean'||!Array.isArray(raw.points)||raw.points.length>65)return null;
  const sockets=T.anchors(b,items[b.id]),used=occupancy(validation),access=accessMap(out),other=tracks(validation.builds);
  for(const p of [sockets.launch,sockets.return])if(!owned(out,p.x,p.z)||reserved(p.x,p.z)||used.has(tileKey(p))||access.has(tileKey(p))||other.has(tileKey(p)))return null;
  b.route={points:[],complete:false};
  for(const p of raw.points)if(!addTrack(validation,b,p,true).ok)return null;
  if(b.route.complete!==raw.complete)return null;
  if(!b.route.complete){const draft=tracks([b]);if(out.builds.some(p=>publicPath(p.id)&&draft.has(tileKey(p))))return null;}
 }
 // Saved paid coaster routes retain their geometry; readiness revalidates it for repair.
 for(const owner of new Set(out.builds.filter(b=>b.id==='queue').map(b=>b.owner))){const q=queueInfo(out,owner,map);if(!q||!same(q.entry,q.chain[0]))return null;for(let i=0;i<q.chain.length;i++){const b=q.chain[i];if(b.order!==i||i>0&&!adjacent(b,q.chain[i-1]))return null}}
 if(Array.isArray(s.staff)){
  const staff=[],seen=new Set(),claimed=new Map();
  for(const raw of s.staff){
   if(!raw||!Object.hasOwn(staffCandidates,raw.id)||seen.has(raw.id))continue;
   const record={id:raw.id,home:typeof raw.home==='string'&&/^-?\d+:-?\d+$/.test(raw.home)?raw.home:''};
   const role=staffRoleFor(raw.id);
   if(!role?.recruitable)continue;
   // Legacy mechanic records omit roleId; stable candidate IDs still identify their role.
   if(raw.roleId!==undefined||role.id!=='mechanic')record.roleId=role.id;
   if(StaffPatrol.valid(raw.patrol,validKey))record.patrol=raw.patrol.slice();
   for(const key of ['hunger','thirst','toilet','mood','boredom'])if(Number.isFinite(raw[key]))record[key]=Math.max(0,Math.min(100,raw[key]));
   const stamina=raw.stamina??raw.energy;
   if(Number.isFinite(stamina))record.stamina=Math.max(0,Math.min(100,stamina));
   StaffLife.restore(record,raw,staffCandidates[raw.id].stars);
   const assignment=Assignments.normalize(raw.assignment,role.id,out.builds,items,claimed);
   if(assignment)record.assignment=assignment;
   seen.add(raw.id);staff.push(record);
  }
  if(staff.length)out.staff=staff;
 }
 const GroundMess=typeof ParkGroundMess!=='undefined'?ParkGroundMess:require('./simulation/waste/ground-mess.js');
 GroundMess.restore(out,s,{publicPath,tileKey});
 WasteFacilityState.restore(out,s,validKey,staffRoleFor);
 if(s.population!==undefined){
  const Population=typeof ParkPopulationSave!=='undefined'?ParkPopulationSave:require('./persistence/population.js');
  const population=Population.normalize(s.population,{publicPath,tileKey,tilePosition,adjacentKeys,TILE},out);
  if(population===null)return null;if(population!==undefined)out.population=population;
 }
 return out}
 const {read,write}=MapSlots;
 const {savedMaps,saveMap}=MapSlots.create(normalize,weather.update,{legacyKey:SAVE,mapsKey:MAPS});
 const {graphicsPreset,prefs}=
  (typeof ParkSettings!=='undefined'?ParkSettings:require('./persistence/settings.js')).create();
 const Configuration=typeof ParkBuildingConfiguration!=='undefined'?ParkBuildingConfiguration:require('./simulation/configuration/settings.js');
 const configuration=Configuration.create({items,setVisitSetting,setRideMaxAge,upgradeEffects,constructing,downReasons});
 return {MAP,infrastructure,utilities,finance:Finance,linked,checkAddon,placeAddon,maintenance,configuration,limits:Limits,createForMap,sceneryRandomizable,sceneryAppearance,setSceneryVariation,sceneryVariation,SAVE,PREF,FAVORITES,FAVORITE_LIMIT,canFavorite,normalizeFavorites,toggleFavorite,savedMaps,saveMap,SIZE,TILE,GRID,LAND,STARTER,FRONTAGE,ARRIVAL,arrivalShoreX,PARKING_SLOTS,KEY_COUNT,PLOT,inside,owned,tilePosition,adjacentKeys,gateKeys,landPlan,buyLand,landSelection,landStroke,buyLandBrush,boundary,availableLand,items,catalogue,assetTier,assetPrestige,upgrades,upgradeEffects,upgradeState,assetAvailability,progressionPrerequisites,recordProgression:progression.record,selectResearchField:progression.selectField,blueprintAvailability:progression.blueprintAvailability,acquireBlueprint:progression.acquireBlueprint,staffRoles,staffCandidates,staffRoleFor,staffApplicants,staffDailyWage,moveStaffAssignments:Assignments.moved,buildingTagIds,buildingTags,buildingTagGuide,unknownBuildingTags,buildingAccessLabel,defaults,footprint,ports,buildingPorts,accessMap,ownerKey,publicPath,tileKey,visitLimits,setVisitSetting,rideMaxAge,setRideMaxAge,PRICE_MAX,defaultGuestPrice,guestPrice,setGuestPrice,resetGuestPrice,guestPriceAdjustment,setGuestPriceAdjustment,roundGuestMoney,spendingPolicy,priceTolerance,priceAcceptance,acceptsPrice,purchaseDecision,priceVisitAllowed,priceServiceRetryPending,rememberPriceRefusal,usesFrontage,hasFacing,wheelRotates,placementFacing,shopFront,frontageTiles,frontageAccessTiles,sharedFrontageTiles,sharedAccess,resolvePublicAccess,placementAccess,seedFrontageAccess,shopPaving,shopPlacement,coaster,fixedClearance,tracks,trackPlan,addTrack,undoTrack,trackLine,queueChain,queueInfo,queueStart,queueLimit,queuePlan,placeQueue,removalReason,demolitionSelection,demolitionPlan,prepareStructureEdit,structureMovePlan,cells,occupancy,removalIndex,sceneryPaving,check,place,buildingState,operationalState,operationalAvailable,hasBreakdown,constructing,HOARD_RISE,constructionStatus,finishConstruction,PATH_LIMIT,pathRect,placePaths,remove,normalize,read,write,prefs,clock,weather,maintainable,condition,conditionRating,durability,resistance,rideHappinessMultiplier,isDown,downReasons,setDownReason,tickWear,repairCost,finishRepair,repairBuilding,mechanicRepair,graphicsPreset};
})();
if(typeof module!=='undefined')module.exports=ParkModel;
