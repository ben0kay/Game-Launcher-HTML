'use strict';
// Shared accessible tabs and read-only guide content. No simulation or save mutations.
const ParkGuide=(()=>{
 function tabs(root){
  const bar=root.querySelector('[role="tablist"]'),buttons=[...bar.querySelectorAll('[role="tab"]')];
  const panels=buttons.map(btn=>root.querySelector('#'+btn.getAttribute('aria-controls')));
  const guide=root.id==='guide-dialog'?root:root.closest?.('#guide-dialog');
  let current=-1;
  function select(index,focus=false){
   if(!buttons[index])return;
   const changed=current!==index,previous=current;current=index;
   buttons.forEach((btn,i)=>{btn.setAttribute('aria-selected',String(i===index));btn.tabIndex=i===index?0:-1;panels[i].hidden=i!==index});
   if(guide&&changed&&previous>=0){const content=guide.querySelector('.guide-content');if(content)content.scrollTop=0;}
   if(focus)buttons[index].focus();
   if(guide&&changed&&previous>=0&&bar.scrollWidth>bar.clientWidth)buttons[index].scrollIntoView?.({block:'nearest',inline:'nearest'});
  }
  buttons.forEach((btn,i)=>btn.addEventListener('click',()=>select(i)));
  bar.addEventListener('keydown',e=>{
   const i=buttons.indexOf(e.target);if(i<0)return;
   const next={ArrowRight:(i+1)%buttons.length,ArrowLeft:(i+buttons.length-1)%buttons.length,Home:0,End:buttons.length-1}[e.key];
   if(next===undefined)return;e.preventDefault();select(next,true);
  });
  select(0);return {select};
 }
 const categories={
  paths:'Garden paths and plazas link the gate to destinations. Dedicated queues lead to ride and show entrances; connect their exits to public paving. New queued attractions can seed paid starter paving where legal and affordable.',
  rides:'Age, preferences and Prestige influence ride choice, enjoyment and queue patience. Connect the appropriate access, finish construction and complete custom circuits before operation. Direct boarding differs from dedicated queues. Optional attendants, upgrades and supported operating settings can improve service; maintain condition and account for utilities.',
  attractions:'Carnival games offer short walk-up sessions, the stage runs seated shows, the maze supports physical exploration, tennis pairs two guests, and the science exhibition is research-unlocked. Some experiences support direct player interaction in walking POV. Follow the indicated access type and service limits.',
  shops:'Food and drink meet guest needs; restaurant groups dine at tables, takeaway customers can eat or drink while walking or seated, and used packaging creates waste. Balloon and umbrella purchases equip carried items; umbrellas protect against rain when equipped. Connected frontage, capacity, individual prices and affordability affect service. Supported retail interiors can be explored in walking POV.',
  scenery:'Place scenery on clear owned tiles; protect reserved access and tracks. Older saves may retain scenery on public paving. Nearby supported scenery softens walking boredom-related mood loss without removing boredom itself. Benches and picnic tables provide rest and takeaway seating. Supported nature assets grow or vary visually; lamps illuminate paths after dusk and consume electricity.',
  facilities:'Connect staff welfare, recruitment, research, training and maintenance facilities to public paths. Use lounge upgrades for extra recreation; hire medics and provide treatment beds, link CCTV cameras to operational security offices, and maintain hygiene and waste services. Janitors clean dirty toilets and ground rubbish and deliver full-bin waste to a reachable Recycling Centre. Applicable buildings consume metered electricity and water; see Mechanics for detailed staff and medical rules.',
  manage:'Purchase neighbouring land to expand the park. Inspect the entrance for admission prices, rating and finances; use Facility Demand and Guest Insights to plan capacity. Finance includes utility history, costs and current loads. Research and acquired blueprints unlock additional assets.'
 };
 // Read-only encyclopedia: public catalogue membership, not current park discovery.
 // Access labels describe declared requirements, not a live connectivity check.
 function buildingCards(M){
  return Object.entries(M.catalogue).map(([id,c])=>{
   const ids=[...new Set(c.ids??c.groups?.flatMap(g=>g.ids??[])??[])].filter(key=>M.items[key]);
   const assets=ids.map(key=>({id:key,name:M.items[key].name,access:M.buildingAccessLabel(M.items[key]),requiresUnlock:M.items[key].unlockRequirements!==undefined}));
   const byId=new Map(assets.map(asset=>[asset.id,asset]));
   const groups=(c.groups??[]).map(g=>({id:g.key,title:g.title,assets:[...new Set(g.ids??[])].map(key=>byId.get(key)).filter(Boolean),future:[...(g.future??[])]}));
   const accessCounts=new Map();
   for(const asset of assets)if(asset.access)accessCounts.set(asset.access,(accessCounts.get(asset.access)??0)+1);
   return {id,title:c.title,icon:c.icon,description:categories[id]||'See the building inspector for its available services and access requirements.',
    count:assets.length,assets,groups,examples:assets.map(asset=>asset.name),accessSummary:[...accessCounts].map(([label,count])=>({label,count}))};
  });
 }
 const thoughtDetails={
  dining:'The guest is currently seated or inside a restaurant for a meal.',mealEnjoyed:'A completed meal has satisfied the guest.',toiletWait:'A toilet is busy and the guest is waiting for a turn.',toiletRelieved:'The guest has finished using the toilet.',resting:'The guest is taking a break to recover stamina.',carnivalWait:'The guest is waiting for a carnival game.',carnivalPlay:'The guest is participating in a carnival session.',carnivalWin:'The guest won a game and received its reward.',excited:'A visitor is enthusiastic about exploring the park.',curious:'The guest is looking for something interesting to do.',bored:'The guest has gone too long without an enjoyable activity.',hungry:'Provide a food outlet or restaurant with available capacity.',thirsty:'Provide drinks at an accessible service facility.',toilet:'The guest needs an accessible toilet.',tired:'The guest has low stamina; provide resting opportunities.',leaving:'The visitor is travelling toward the park exit.',unhappy:'The guest is unhappy, which can include abandoning a long ride queue. Inspect their needs and recent activity for context.',queue:'The guest is waiting in a ride queue.',riding:'The guest is currently aboard an attraction.',enjoyed:'The guest has completed an enjoyable ride.',shopping:'The guest is getting a drink.',browsing:'The guest is visiting a shop to browse.',browsed:'The guest has completed a shop visit.',shopBusy:'The guest could not obtain a drink at a shop.',fed:'The guest has eaten a burger.',refreshed:'The guest has received a drink.',rideClosed:'The ride is unavailable and the guest is leaving or changing destination.',queueFull:'The guest could not enter a full ride queue.',destination:'The guest is travelling to an attraction.'
 };
 // Player-facing rules only; distinguish live features from future roadmap ideas.
 const Condition=typeof ParkConditionMaintenance!=='undefined'?ParkConditionMaintenance:require('../../simulation/maintenance/condition.js');
 const Life=typeof ParkStaffLife!=='undefined'?ParkStaffLife:require('../../simulation/staff/life.js');
 const Repairs=typeof ParkRideRepairs!=='undefined'?ParkRideRepairs:require('../../simulation/staff/ride-repairs.js');
 const Waste=typeof ParkStaffWasteService!=='undefined'?ParkStaffWasteService:require('../../simulation/staff/waste-service.js');
 const LocalJobs=typeof ParkStaffLocalJobs!=='undefined'?ParkStaffLocalJobs:require('../../simulation/staff/local-jobs.js');
 const Mess=typeof ParkGroundMess!=='undefined'?ParkGroundMess:require('../../simulation/waste/ground-mess.js');
 const Clean=typeof ParkCleanliness!=='undefined'?ParkCleanliness:require('../../simulation/maintenance/cleanliness.js');
 const Medical=typeof ParkMedicalDefinitions!=='undefined'?ParkMedicalDefinitions:require('../../simulation/medical/definitions.js');
 const Staff=typeof ParkStaffCatalogue!=='undefined'?ParkStaffCatalogue:require('../../assets/staff/catalogue.js');
 const Attendants=typeof ParkRideAttendantPosts!=='undefined'?ParkRideAttendantPosts:require('../../simulation/staff/ride-attendant-posts.js');
 const Rating=typeof ParkRating!=='undefined'?ParkRating:require('../../simulation/progression/park-rating.js');
 const Research=typeof ParkResearchDefinitions!=='undefined'?ParkResearchDefinitions:require('../../assets/progression/research.js');
 const Upgrades=typeof ParkUpgradeDefinitions!=='undefined'?ParkUpgradeDefinitions:require('../../assets/progression/upgrades.js');
 const Registry=typeof ParkAssetRegistry!=='undefined'?ParkAssetRegistry:require('../../assets/registry.js');
 const Utilities=typeof ParkUtilities!=='undefined'?ParkUtilities:require('../../simulation/utilities/manager.js');
 const Weather=typeof ParkWeatherTypes!=='undefined'?ParkWeatherTypes:require('../../simulation/time-climate/weather-types.js');
 const Climate=typeof ParkClimateProfiles!=='undefined'?ParkClimateProfiles:require('../../simulation/time-climate/climate-profiles.js');
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../../simulation/time-climate/calendar.js');
 const Security=typeof ParkSecurityDefinitions!=='undefined'?ParkSecurityDefinitions:require('../../simulation/security/definitions.js');
 const pct=n=>Math.round(n*10000)/100+'%';
 const hrs=n=>n/60+' park hours';
 const weights=(rows,key)=>{const total=rows.reduce((sum,row)=>sum+row[key],0);return rows.map(row=>pct(row[key]/total))};
 // Read registered definitions only, on Guide content creation; never read or mutate a live park.
 function mechanicsRows(M){
  const A=M.items??(typeof ParkModel!=='undefined'?ParkModel:require('../../model.js')).items;
  const roles=M.staffRoles??Staff.create().staffRoles;
  const retention=Life.defaults.retention,clean=Clean.defaults,rate=Rating.rules,medical=Medical.severities;
  const medWeights=weights(Object.values(medical),'weight'),breakdowns=Object.values(Condition.breakdownSeverities),breakWeights=weights(breakdowns,'weight');
  const critical=Condition.breakdownSeverities.critical_breakdown,ent=roles.entertainer.entertainment;
  const qual=[1,2,3,4,5].map(stars=>Repairs.qualification({stars})),att=[1,2,3,4,5].map(stars=>Attendants.modifierFor(stars));
  const policies=Object.values(Condition.policies).map(p=>p.label+': '+(p.threshold===null?'no automatic servicing':p.threshold+'% condition')).join(' · ');
  const funding=Object.values(Research.funding).map(f=>f.label+' $'+f.daily+'/park day ('+pct(f.multiplier)+' speed)').join(' · ');
  const upgrades=Object.values(Upgrades).map(u=>u.name+' — '+u.description+' Installation $'+u.installation.cost+', '+u.installation.duration+' park minutes.').join(' ');
  const toilets=Object.values(A).filter(a=>a.sanitation&&a.catalogueOrder!==undefined).map(a=>a.name+': '+a.sanitation.useDirt+' dirt/use, closes at '+a.sanitation.threshold+'%, '+a.sanitation.minutes+' base park minutes to clean').join(' · ');
  const prestige=Object.values(Registry.tierProfiles).filter(p=>p.tier!==null).map(p=>'Prestige '+p.tier+': attraction '+pct(p.attractionMultiplier)+', happiness '+pct(p.happinessMultiplier)+', queue tolerance '+pct(p.queuePatienceMultiplier)).join(' · ');
  const bin=A.bin.wasteDisposal,camera=A.security_camera.securityCamera,office=A.security_office.securityOffice,trauma=A.trauma_centre;
  const fleet=A.splash.ride.fleet,train=A.custom_coaster_station.ride.trainConfiguration;
  const weather=Object.values(Weather).map(w=>w.name).join(' and ');
  const climate=Object.values(Climate.seasons).map(s=>s.name+': '+Object.entries(s.weights).map(([id,w])=>(Weather[id]?.name??id)+' '+pct(w/Object.values(s.weights).reduce((a,b)=>a+b,0))).join(', ')).join(' · ');
  const ratingWeights=weights([{w:1},{w:clean.ratingWeight}],'w');
  return [
  ["operations","Indoor services","Inspect supported indoor services to adjust visit capacity and visit duration within their allowed limits. Larger capacities help serve more guests; longer visits keep spaces occupied. Prices are adjustable where the inspector offers a price control."],
  ["operations","Facility demand","Open Facility Demand to identify unmet needs and busy services. Provide gate-connected paths, enough service capacity, toilets, food, drinks and resting places. Benches provide rest; restaurants and indoor services have limited capacity."],
  ["operations","Ride access & operation","Connect the blue entrance to a dedicated queue and the orange exit to public paving. Placement can seed paid starter queues and plazas where space and funds allow. Complete custom tracks before operation. Walk-up rides such as Mini Swing Roundabout use a shared public access marker instead of a dedicated queue; Little Meadow Railway still uses separate queue/exit ports. Age limits and preferences affect eligibility. Warning markers resume unfinished access or track work. Explicit separate queue-free access is still a foundation, not a universal live building feature."],
  ["operations","Ride loading & dispatch","Guests board in queue order when seats become available. Most rides dispatch when full or after their configured loading timer. Wheel cabins and other indexed rides board at their platforms. Ride-specific operation, installed upgrades and attendant posts can change loading and unloading behaviour."],
  ["operations","Carnival games",[A.carnival_water_blaster,A.carnival_strength_tester].map(a=>a.name+' — '+a.carnival.capacity+' player position(s), '+a.carnival.waitLimit+' waiting spaces, '+a.carnival.seconds+' simulation seconds per session by default.').join(' ')+' Both need connected plaza frontage and operate without dedicated attendants. Guests pay when a session starts; successful play grants a happiness bonus. Use the inspector maintenance controls when needed.'],
  ["operations","Closing & reopening","Use a ride or building’s open/close controls to manage operation. Rides finish running cycles and clear their queues before closing. Reopening a manually closed ride cannot override a breakdown, hazard, unfinished setup or ongoing retrofit."],
  ["maintenance","Building condition","Maintainable structures have a 0–100% condition rating. Rides wear much slower when idle or closed; running rides wear more with passenger load. Durability reduces wear and resistance reduces breakdown risk. Condition affects ride enjoyment, as shown in the rating legend below."],
  ["maintenance","Breakdowns & repairs",'Mechanical rides can break down at any condition; lower condition increases risk. Rides stop admissions, finish running cycles safely and clear queues; boarded but undispatched ordinary riders are refunded. Random failure severities: '+breakdowns.map((b,i)=>b.label+' ('+breakWeights[i]+', '+b.mechanics+' mechanic(s), '+b.duration+'× repair time)').join('; ')+'. Critical failures need approval via Review repair or the warning marker: '+pct(critical.partsRate)+' of purchase cost rounded up, minimum $'+critical.minimumParts+'. Mechanics are not reserved before approval. All required mechanics must reach the site before work progresses. Base repair time is '+Repairs.defaults.minutes+' park minutes before complexity, crew skill and severity. Mechanics handle ordinary jobs automatically; interrupted work and approved parts payments persist. Debug Cheats can trigger severity cases. Repairs restore condition to 100% without overriding independent closures.'],
  ["maintenance","Preventative maintenance",'Mechanics service eligible assets at the chosen policy threshold: '+policies+'. Base service time is '+Condition.servicePolicy.minutes+' park minutes before complexity and qualification. Service restores '+qual[0].quality+'–'+qual.at(-1).quality+'% condition. Active visits finish first. The optional Maintenance Depot offers '+A.maintenance_depot.mechanicBase.positions.length+' idle mechanic positions, service history and maintenance activity. Interrupted progress is retained. Set the park policy in Staff Management or override it on an eligible asset.'],
  ["staff","Staff recruitment & rest",'Build an operational Recruitment Centre to hire '+Object.values(roles).filter(r=>r.recruitable).map(r=>r.name).join(', ')+'. Hiring costs and qualification-linked daily wages apply. Wages accrue in park time; staff suspend work safely if unfunded. Mechanics repair, service and retrofit; scientists occupy lab posts; janitors clean ground mess, bins and toilets; medics respond to injuries. Employees reserve free breaks at connected Staff Canteens, Staff Restrooms and Staff Lounges. Most breaks wait until jobs finish; urgent needs can interrupt supported jobs. Janitors finish carried waste delivery before ordinary welfare breaks, and a toilet request can interrupt ground cleaning or bin emptying before pickup. Inspect staff to view needs and destinations.'],
  ["staff","Medical response & treatment",'Only visitors with the injury-prone trait can receive spontaneous post-ride injury rolls; thrill rides carry the highest risk. Severity outcomes: '+medWeights[0]+' minor (on-site first aid), '+medWeights[1]+' major ('+medical.major.requiredStaff+' medic), '+medWeights[2]+' critical ('+medical.critical.requiredStaff+' medics). Connect the Trauma Centre central entrance to public paving. '+trauma.medicalFacility.capacity+' beds are reserved before transport; one on-duty medic supervises occupied beds. Recovery: major '+medical.major.recovery.map(n=>n/60).join('–')+' park hours, critical '+medical.critical.recovery.map(n=>n/60).join('–')+' park hours with uninterrupted care. Recovery pauses without care. Assign medics to '+trauma.medicalFacility.standby.length+' standby posts, patrol or automatic deployment; emergencies take priority. Critical patients leave after discharge. Unserved cases use nonfatal assisted departure. Debug Cheats can trigger severity cases.'],
  ["staff","Staff retention",'After a '+hrs(retention.graceMinutes)+' new-hire grace period, happiness at '+retention.low+'% or below accumulates low-happiness time. '+hrs(retention.warningMinutes)+' of low happiness triggers a warning; another '+hrs(retention.responseMinutes)+' can trigger resignation. Above '+retention.low+'% reduces the timer; '+retention.recover+'% clears it. Improve welfare and recreation. Resignation uses safe job and facility exit, releases assignments and stops wages. Paid course fees are not refunded. Timers persist in saves; unpaid or inactive time does not advance the retention timer.'],
  ["staff","Training Centre",'Build a connected Training Centre with '+A.staff_training_centre.staffWelfare.capacity+' training places. Select an eligible employee and course; completion raises qualification one star up to five. Current courses: '+Life.builtinCourses.map(c=>c.name+' ($'+c.cost+', '+c.minutes+' park minutes)').join(' · ')+'. Progress is saved and pauses for essential breaks or unavailable training. Fees are charged once and cancellation is nonrefundable.'],
  ["staff","Staff patrol circuits","Select an employee and choose Set patrol or Edit patrol. Tap ordered connected public path tiles, use Undo or right-click to remove the last point, and Done to close the route back to the first. Cancel leaves the previous patrol unchanged. Staff return to their loop after jobs and breaks. Opening Staff Management displays all valid routes with translucent enclosed areas in staff-role colours matching the roster; selecting a worker emphasizes their circuit. Closing Staff Management hides the overview. Disconnected routes remain saved until paving is restored."],
  ["staff","Entertainers",'Hire entertainers to roam or patrol public paths. One to five stars: daily wages '+ent.grades.map(g=>'$'+g.wage).join('/')+', coverage '+ent.grades.map(g=>g.radius).join('/')+' tiles, happiness '+ent.grades.map(g=>g.happiness).join('/')+' and boredom relief '+ent.grades.map(g=>g.boredom).join('/')+' before age and distance adjustments. The strongest source applies; shared cooldown '+ent.cooldownMinutes+' park minutes. Welcome encounters occur within the first '+ent.welcomeMinutes+' park minutes; queue-mouth entertainment can soften mood loss for up to '+ent.queueMinutes+' park minutes without changing queue tolerance. Breaks, unpaid suspension, other jobs and park closure disable new encounters. Entertainment is free to visitors. The park map supports coverage; cosmetic costumes do not alter skills.'],
  ["staff","Ride attendants",'Optional attendants can be manually assigned or automatically find eligible vacant ride posts. Rides operate without them. Queue tolerance bonuses for one to five stars: '+att.map(a=>pct(a.queueToleranceMultiplier-1)).join('/')+'; captured on admission. Walk-up rides get no queue bonus. Unloading speed bonuses: '+att.map(a=>pct(a.unloadingSpeedMultiplier-1)).join('/')+'. Breaks, closures and unpaid wages interrupt coverage. Full-cycle rides wait for disembarkation; independent boats can continue travelling while dock passengers exit.'],
  ["finance","Park entrance & tickets","Select the permanent entrance or rating shortcut to inspect the gate. Admission is free by default; set a whole-dollar ticket price in Tickets. New arrivals receive a quote and guests who cannot afford it turn away without entering. Ticket income is separate from ride and shop sales."],
  ["finance","Park rating",'Ten stars reflect visitor satisfaction and cleanliness. New Park remains unrated until '+rate.minimumCompleted+' completed visits. Satisfaction uses the latest '+rate.feedbackLimit+' completed scores at '+pct(rate.completedWeight)+' and eligible live guests at '+pct(rate.liveWeight)+'; live guests qualify after '+rate.minimumVisitSeconds+' simulation seconds. Missing groups are excluded. When both rating components are available, satisfaction contributes '+ratingWeights[0]+' and cleanliness '+ratingWeights[1]+'. Stars round to the nearest star, at least one for a rated park. Confirmed rating and attraction diversity/appeal influence arrival demand; milestone-based rank eligibility and reviews remain planned.'],
  ["finance","Park finances","Open the Finance dashboard from the park controls or entrance inspector. Overview, Income, Expenses and Utilities show recorded financial activity across day, week, month and year. Switch between all cash flows, operating cash flows and operating profit where supported. Operating expenses include wages, repairs, research, training and utilities; construction, land, blueprints and retrofits are capital spending. Grants and debug adjustments are separate funding. Older saves may have incomplete history. Recorded operating profit is not a forecast."],
  ["operations","Seated shows","The Open-air Stage seats up to 80 visitors, uses dedicated entrance and exit access and includes automatic performers. Wheelchair spaces are reserved for eligible guests. No separate entertainer hire is needed to operate the stage."],
  ["operations","Steel Viper",'Place Steel Viper under Thrill, select its station and choose Build Track. Adjust pillars, review the curved preview and cost, then confirm valid spans. Finish Editing preserves paid track; Complete Circuit previews the return span. Elevated spans may cross above buildings, paths and other track when clearance permits; supports need clear ground. Close and empty the ride before editing. Its single configurable train defaults to '+train.cars+' cars and '+(train.cars*train.passengers)+' seats, with up to '+train.maxCars+' cars subject to circuit clearance. Adjust passengers per car and dispatch timing in supported settings; construction, connected queue/exit and a certified circuit are required.'],
  ["operations","Asset settings","Use a placed asset’s inspector to adjust supported prices, operational settings and maintenance overrides. Available controls depend on the asset. Settings and paid work are retained on the individual building."],
  ["staff","Cleanliness and guest happiness",'Ground litter, vomit and full bins lower happiness nearby on public paving within '+clean.radius+' tiles: litter '+clean.litterRate+', vomit '+clean.vomitRate+', full bins '+clean.binRate+' happiness points per park minute, capped at '+clean.maxDrain+' combined. Extra drain ends when the guest leaves or waste is removed. Dirty toilets affect cleanliness but not proximity mood. The cleanliness panel shows ground mess, bins, toilets and janitor activity.'],
  ["staff","Cleanliness & waste",'Finished takeaway waste can be deposited in nearby reachable bins. Default bin capacity '+bin.capacity+' units; janitor collection is due at '+pct(bin.emptyingThreshold)+' fill, not only when full. Visitors can retry other bins, and expired waste may become ground litter; urgent needs take priority. Janitors discover jobs within '+LocalJobs.defaults.radius+' connected path steps on a staggered '+LocalJobs.defaults.intervalMinutes+' park-minute schedule. Base work: litter '+Mess.type('litter').cleaningMinutes+', vomit '+Mess.type('vomit').cleaningMinutes+', bin emptying '+Waste.emptyMinutes+' park minutes. Collected loads go to a reachable operational Recycling Centre; bins become available on pickup. Toilet profiles: '+toilets+'. Requested toilet jobs can bypass the local discovery radius. Cleaning restores '+Waste.toiletQuality[0]+'–'+Waste.toiletQuality.at(-1)+'% cleanliness by qualification. Personal needs are checked after jobs; carried waste loads cannot be interrupted.'],
  ["research","Park research",'Build and connect a Research Centre; hired scientists occupy its '+A.research_centre.researchPosts+' lab posts. Open Research, select a field or All Fields — Random and enable funding. Default funding: '+funding+'. Higher scientist qualification increases output. Every '+Research.outcomes.checkpointMinutes+' park minutes ('+hrs(Research.outcomes.checkpointMinutes)+') of active project work, the team rolls for a breakthrough, progress or setback. A setback loses '+pct(Research.outcomes.setbackLoss)+' of accumulated progress, at most '+Research.outcomes.maxSetbacks+' times per project. Reaching 100% discovers the design. One project is active at a time; progress is retained when changing fields.'],
  ["research","Discoveries & blueprints","Research uses fields, linked prerequisites and the Research Tree. Undiscovered build designs remain anonymous in the research interface; the Guide is an encyclopedia and may list their names. Discover eligible designs and acquire building blueprints once per park when requirements and funds allow. Construction costs are separate. Some designs require earlier acquired blueprints. Engineering research unlocks upgrades directly, without a separate blueprint acquisition fee."],
  ["research","Ride upgrades & retrofits",'Discover Engineering & Upgrades research, then select a compatible placed asset and pay for installation through Upgrades. Engineering unlocks do not require a separate blueprint fee. Connect access and hire a mechanic. The building clears users and stays unavailable until work completes; other closures can delay installation. Precision components requires reinforced machinery research. '+upgrades+' Speed multipliers divide durations. Installation is per building and paid work persists in saves; ordinary stat upgrades do not add ride seats or replace meshes.'],
  ["research","Milestones & unlocks","The Milestones tab tracks achievements such as peak attendance and operating both gentle and thrill rides. Some awards have prerequisites or cash rewards. Progress and awarded rewards are saved per park. Future milestone entries (currently the 100- and 1,000-guest goals) are not active objectives yet."],
  ["park","Construction & time","Large buildings assemble over park time behind temporary walls. Connect required access and finish construction before operation. Pause stops simulation time; speed buttons accelerate it. Nature scenery grows and other eligible decorations drop into place when Placement animations are enabled; these effects are cosmetic."],
  ["park","Park clock & speed",'At normal speed one real-time second advances '+Calendar.MINUTES_PER_SIMULATION_SECOND+' park minute (one simulation second). A full park day takes '+Calendar.toSimulationSeconds(Calendar.MINUTES_PER_DAY)/60+' real-time minutes at 1×. 2× and 4× accelerate simulation, including queues and staff work. Cosmetic placement effects and thought bubbles use real time. New parks begin paused.'],
  ["park","Calendar & lighting",'New parks begin May 1 at 09:00. The calendar cycles through months and four seasons. Implemented weather: '+weather+'. Weather is selected for each park day from seasonal weights: '+climate+'. The debug weather override affects the current day only. Rain adds outdoor mood loss for unprotected visitors; equipped umbrellas and qualifying indoor visits protect them. Daylight changes through the day and night; supported lamps, lanterns and signs illuminate after dusk.'],
  ["finance","Economy & prices","Construction, land, hiring, research funding, blueprint purchases, retrofits and paid repairs use cash. Guests pay admission if a ticket fee is set, then pay at participating attractions and shops. Select a building to adjust supported guest prices. Research purchases and individual installation fees are separate."],
  ["park","Visitor & staff POV","Select a visible visitor or employee and choose POV to follow them at eye level. Guest POV follows them onto supported rides and back onto paths. Indoor visits hold the last outdoor view until the person returns. Enable Look around to drag the view left or right; Exit POV returns to management view."],
  ["park","Land & demolition","Buy neighbouring plots through Park management. Purchased land is brighter than unowned meadow. Bulldoze paths immediately when safe; demolishing structures or an area requires confirmation. Occupied structures and essential access are protected. Construction, park progression and placed buildings are retained in named saves."],
  ["operations","Ride Prestige",'Prestige is separate from park rating and condition. The current registered ride modifiers relative to the unranked/Prestige I baseline: '+prestige+'. Actual ride choice, patience and completion happiness also depend on guest preferences and other modifiers.'],
  ["operations","Splash Ride fleets",'Build a complete connected water-channel circuit. The registered default fleet has '+fleet.count+' boat(s), up to '+fleet.maxCount+' when the circuit supports safe spacing. Default capacity '+fleet.passengers+' passengers per boat, dispatch '+fleet.dispatch+' simulation seconds and spacing '+fleet.spacing+'. Inspector settings adjust fleet count, capacity, timing and spacing subject to certification.'],
  ["operations","Managed attractions","The Hedge Maze uses a local walkthrough layout, Tennis Court pairs guests for a rally, and Space Science Center provides indoor exhibition visits. Connect their declared public access, unlock research designs where required and adjust supported duration or capacity controls. Visitors consider admission price and availability."],
  ["staff","Staff recreation",'Research Staff recreation facilities to unlock the linked Recreation Add-on for a Staff Lounge. It increases boredom relief and mood recovery by '+pct(A.staff_recreation_addon.linkedAddon.stats.staffLeisureReliefMultiplier-1)+' and '+pct(A.staff_recreation_addon.linkedAddon.stats.staffLeisureMoodMultiplier-1)+' respectively, without adding seats. Place from the parent Upgrades tab; linked access and construction requirements apply.'],
  ["staff","Security & CCTV",'Security guards patrol, deter and respond to misconduct, including queue jumping, disruption, deliberate littering and altercations. Witness reports, guards and cameras can detect incidents. A connected operational Security Office supports '+office.cameraCapacity+' linked cameras. Each camera deters by up to '+pct(camera.deterrence)+' within '+camera.radius+' tiles; directional detection follows rotating scan sectors. The office CCTV panel displays active feeds. Coverage and reported incidents are available from the security tools.'],
  ["finance","Utilities & billing",'Applicable buildings meter electricity and water by operational state and service/dispatch events; some lighting operates at night. Default tariffs: $'+Utilities.defaultTariffs.electricity+' per kWh and $'+Utilities.defaultTariffs.water+' per 1,000 L. Charges accrue over park time and are settled daily when funds permit; outstanding balances carry forward. The Utilities dashboard shows demand, consumption, accrued and paid charges, history and adjustable forecast assumptions. Forecasts estimate costs rather than charging the park.'],
  ["finance","Guest prices & arrival demand","Guests have limited money and can refuse prices; happier visitors tolerate higher prices, while urgency and price adjustment affect acceptance. Prices can be edited per supported asset; refused services may be temporarily avoided. Park rating and operational attractions influence arrival chances and car-arrival intervals. Transport capacity and screening also constrain actual admission."],
  ["finance","Park admission & screening","The gate can open or close; closing stops new admissions and allows existing guests to depart. Arriving passengers proceed through available security scanners in a shared screening queue. Additional lanes can be purchased through the infrastructure controls, then become available after construction. Admission ticket quotes and affordability checks remain separate from ride and shop prices."],
  ["park","Play as Visitor & immersive interaction","Use Play as Visitor for controllable first-person walking on connected paths and supported walkable building spaces. Supported shops have interiors and interaction points; carnival games include Test Your Strength and Water Blaster Race. Available interaction prompts depend on access, occupancy and operating state. This mode is separate from following a visitor or staff member."],
  ["park","Transport infrastructure & saved parks","Purchase supported transport expansions and additional security screening lanes via infrastructure controls. Construction must finish before new facilities are usable. The title menu and in-game pause menu open the saved park browser; choose a named park card to load. In-game loading requires confirmation because unsaved changes may be lost."],
 ];
 }
 const controls=[
 ['camera','Desktop','Middle-drag pans the camera in every placement mode. Left-drag pans unless the selected tool uses drag construction or selection, including scenery, land and demolition. R rotates buildings, right-drag orbits, and scrolling always zooms.'],
 ['camera','Keyboard shortcuts','WASD or arrow keys pan the camera, Q/E rotate, plus/minus zoom and R rotates the placement preview. Alt-drag also rotates the camera.'],
 ['camera','Phone & tablet','Drag to pan while browsing. Pinch to zoom and twist two fingers to orbit. In building placement, drag anywhere to move the preview relative to your finger; Move camera changes one-finger dragging to pan. Tap Place to confirm.'],
 ['building','Building & inspection','Choose a category and asset, then place on valid tiles. Public paths: click or tap the start once, then select successive endpoints to extend straight lines or rectangular paving. Click or tap a blue entrance or free queue end, then place successive straight queue segments; each new segment starts at the last queue tile. Choose Done (or right-click on desktop) to finish; right-drag still orbits. Scenery: hold and drag a straight row, release to build, or tap for one item. Rotated footprints determine spacing; blocked spots are skipped. Toggle Randomize on square scenery for varied 360° angles and ±10% heights, including rows. Move camera or use two fingers on touch. Other buildings return to the build catalogue. Tap or click a visitor or structure to inspect it.'],
 ['building','Construction shortcuts','The separate bottom dock includes Eyedropper (pick an existing buildable asset), Search (find discovered assets by name or category), Recent assets (reuse recently selected buildable assets), and Bulldozer (remove paths or structures when safe). Picking an asset does not copy its settings or bypass its normal placement rules.'],
 ['management','Staff assignment','After hiring a ride attendant, choose Yes to select an eligible highlighted ride or skip to allow automatic assignment. Existing attendants can be reassigned from their inspector; use the ride inspector to review coverage or return the post to automatic assignment.'],
 ['management','Pause & saving','Open the menu to pause, change settings or save. Use the open-book button in the top-right toolbar to open this guide directly; the park pauses while it is open. Closing the guide or resuming from the menu restores your previous simulation speed. Save & return keeps the map before leaving; Return without saving discards unsaved progress.']
 ];
 // Stable topic keys are authored with each card; the same entries power the flat
 // content API and grouped view. Existing mounts remain available to callers.
 const mechanicsTopics=[{id:'operations',label:'Rides & services'},{id:'maintenance',label:'Maintenance',mountId:'guide-mechanics',entriesInMount:true},{id:'staff',label:'Staff & welfare'},{id:'finance',label:'Tickets & finances'},{id:'research',label:'Research & milestones'},{id:'park',label:'Park & time'}];
 const controlTopics=[{id:'camera',label:'Camera & shortcuts',mountId:'guide-controls',entriesInMount:true},{id:'building',label:'Construction'},{id:'management',label:'Staff & saving'}];
 const cards=rows=>rows.map(row=>{if(!Array.isArray(row)||row.length!==3||row.some(value=>typeof value!=='string'))throw Error('Invalid Guide card row');const [,title,description]=row;return {title,description}});
 const topics=(rows,definitions)=>definitions.map(def=>({...def,entries:cards(rows.filter(([topic])=>topic===def.id))}));
 const Icons=typeof ParkVisitorIcons!=='undefined'?ParkVisitorIcons:require('../visitors/visitor-icons.js');
 const Visitors=typeof ParkVisitorGuide!=='undefined'?ParkVisitorGuide:require('./visitor-guide.js');
 const Charts=typeof ParkGuideCharts!=='undefined'?ParkGuideCharts:require('./guide-charts.js');
 const tagTopics=[
  ['categories','Categories','Catalogue and activity classifications; these do not by themselves guarantee gameplay effects.'],
  ['audience','Audience','Intended audiences and activity appeal, not automatic eligibility.'],
  ['services','Services','Registered visitor and employee services; capacity, access and availability still apply.'],
  ['access','Access','Declared access requirements and paving types, not a live connectivity check.'],
  ['operations','Operations','Registered condition, research, staffing, security and utility capabilities.'],
  ['environment','Environment','Functional environmental effects from registered metadata.'],
  ['visual','Visual','Appearance and descriptive tags; shelter or decorative seating does not guarantee rain protection or usable seats.']
 ];
 function tagSections(tags){
  return tagTopics.map(([id,label,intro],i)=>({id,label,intro,kind:'tags',...(i===0?{mountId:'guide-tags',entriesInMount:true}:{}),entries:tags.filter(t=>(t.group??'categories')===id)}));
 }
 function content(M,V){
  const tags=M.buildingTagGuide().map(tag=>({...tag,title:tag.label}));
  const mechanics=mechanicsRows(M);
  return {thoughts:[...Object.entries(V.thoughts).filter(([,t])=>Icons.overhead(t)).map(([id,t])=>({id,...t,description:thoughtDetails[id]||t.label})),...Object.entries(Icons.memoryOnly).map(([id,t])=>({id:'memory-'+id,...t,description:'Experience history only.'}))],
   buildings:buildingCards(M),
   tags,mechanics:cards(mechanics),controls:cards(controls),subcategories:{thoughts:Visitors.sections(M),tags:tagSections(tags),mechanics:topics(mechanics,mechanicsTopics),controls:topics(controls,controlTopics)}};
 }
 // Any top-level category can declare groups. Existing content mounts may be
 // moved into a subpanel without changing their IDs or external controllers.
 function mountSubcategories(panel,groups,renderCards,doc=panel.ownerDocument){
  if(!groups.length)return null;
  const prefix=panel.id,seen=new Set();
  const el=(tag,cls,value)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n};
  const mounts=groups.map(group=>{
   if(!/^[a-z][a-z0-9-]*$/.test(group.id)||seen.has(group.id))throw Error('Invalid guide subcategory: '+group.id);
   seen.add(group.id);
   const node=group.mountId?panel.querySelector('#'+group.mountId):null;
   if(group.mountId&&!node)throw Error('Missing guide mount '+group.mountId);
   return node;
  });
  const bar=el('div','park-dialog-tabs guide-subtabs');bar.setAttribute('role','tablist');bar.setAttribute('aria-label','Guide topics');
  const sections=groups.map((group,i)=>{
   const id=prefix+'-topic-'+group.id,btn=el('button','',group.label);btn.type='button';btn.id=id+'-tab';btn.setAttribute('role','tab');btn.setAttribute('aria-controls',id);bar.append(btn);
   const section=el('section','guide-subpanel');section.id=id;section.setAttribute('role','tabpanel');section.setAttribute('aria-labelledby',btn.id);section.tabIndex=0;
   if(group.intro)section.append(el('p','guide-topic-intro',group.intro));
   if(group.charts?.length){const visuals=el('div','guide-chart-grid');for(const chart of group.charts)visuals.append(Charts.render(doc,chart));section.append(visuals)}
   if(group.entries?.length){const list=group.entriesInMount&&mounts[i]?mounts[i]:el('div','guide-grid');renderCards(list,group.entries,group.kind??'cards');section.append(list)}
   if(mounts[i]&&(!group.entries?.length||!group.entriesInMount))section.append(mounts[i]);
   return section;
  });
  panel.replaceChildren(bar,...sections);return tabs(panel);
 }
 function render(root,M,V){
  const data=content(M,V),doc=root.ownerDocument??document,el=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  function renderCards(list,entries,key){
   list.replaceChildren();
   for(const entry of entries){
    const card=el('article','guide-card'),body=el('div','guide-card-body');
    if(key==='thoughts'){const icon=el('span','guest-thought guide-thought-icon');icon.dataset.color=entry.color??'';Icons.paint(icon,entry,doc);icon.setAttribute('aria-hidden','true');card.append(icon);body.append(el('strong',null,entry.label),el('p',null,entry.description));}
    else{
     if(entry.icon){const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg'),use=doc.createElementNS('http://www.w3.org/2000/svg','use');svg.setAttribute('class','icon guide-building-icon');svg.setAttribute('aria-hidden','true');use.setAttribute('href','#i-'+entry.icon);svg.append(use);card.append(svg)}
     body.append(el('strong',null,entry.title),el('p',null,entry.description));
     if(key==='buildings'){
      body.append(el('small','guide-building-count',entry.count+' registered '+(entry.count===1?'asset':'assets')+' · Includes locked designs'));
      const names=assets=>assets.map(a=>a.name+(a.requiresUnlock?' (unlock required)':'')).join(' · ');
      const groups=entry.groups.filter(g=>g.assets.length);
      if(groups.length){
       const list=el('div','guide-building-groups');
       for(const group of groups){
        const line=el('div','guide-building-group');
        line.append(el('strong',null,group.title+' · '+group.assets.length),el('small',null,names(group.assets)));list.append(line);
       }
       body.append(list);
      }else if(entry.assets.length)body.append(el('small',null,names(entry.assets)));
      const empty=entry.groups.filter(g=>!g.assets.length);
      if(empty.length)body.append(el('small','guide-building-empty','No registered assets yet: '+empty.map(g=>g.title).join(' · ')));
      if(entry.accessSummary.length)body.append(el('small','guide-building-access','Declared access: '+entry.accessSummary.map(a=>a.label+' ('+a.count+')').join(' · ')));
     }
     else if(key==='tags'){
      const count=entry.count??entry.examples?.length??0;
      body.append(el('small',null,count?count+' registered '+(count===1?'asset':'assets'):'No current catalogue assets · reserved or unused'));
      if(entry.examples?.length)body.append(el('small',null,'Examples: '+entry.examples.join(' · ')));
     }
     else if(entry.examples?.length)body.append(el('small',null,entry.examples.join(' · ')));
    }
    card.append(body);list.append(card);
   }
  }
  for(const [key,entries] of Object.entries(data)){if(Array.isArray(entries)&&key!=='mechanics'&&key!=='controls'&&key!=='tags')renderCards(root.querySelector('#guide-'+key),entries,key)}
  for(const [key,groups] of Object.entries(data.subcategories??{}))mountSubcategories(root.querySelector('#guide-panel-'+key),groups,renderCards,doc);
  // Keep the rating legend tied to the actual model API.
  const card=el('article','guide-card guide-ratings'),body=el('div','guide-card-body');
  body.append(el('strong',null,'Condition ratings & ride happiness'));
  for(const c of [100,85,70,55,40,20,1,0]){
   const rating=M.conditionRating({condition:c}),line=el('div','guide-rating-row');
   const label=el('span',null,rating.label);label.dataset.rating=rating.id;
   const range={excellent:'95–100%', 'very-good':'85–<95%',good:'70–<85%',fair:'55–<70%',worn:'40–<55%',poor:'20–<40%',critical:'>0–<20%',failed:'0%'}[rating.id];
   line.append(label,el('span',null,range),el('span',null,rating.happiness===0?'Unavailable':Math.round((rating.happiness-1)*100)>0?'+'+Math.round((rating.happiness-1)*100)+'%':Math.round((rating.happiness-1)*100)+'%'));body.append(line);
  }
  body.append(el('small',null,'Modifiers apply to the happiness gained on ride completion, not total guest mood.'));card.append(body);root.querySelector('#guide-mechanics').append(card);
 }
 return {tabs,content,render,mountSubcategories,buildingCards,mechanicsRows};
})();
if(typeof module!=='undefined')module.exports=ParkGuide;
