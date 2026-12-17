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
 const mechanics=[
  ["operations","Indoor services","Inspect supported indoor services to adjust visit capacity and visit duration within their allowed limits. Larger capacities help serve more guests; longer visits keep spaces occupied. Prices are adjustable where the inspector offers a price control."],
  ["operations","Facility demand","Open Facility Demand to identify unmet needs and busy services. Provide gate-connected paths, enough service capacity, toilets, food, drinks and resting places. Benches provide rest; restaurants and indoor services have limited capacity."],
  ["operations","Ride access & operation","Connect the blue entrance to a dedicated queue and the orange exit to a public path. Complete custom tracks before operating. Walk-up children’s rides use public access instead of a dedicated queue. Ride age limits and preferences affect eligibility; adjustable age limits appear in the ride inspector. Warning markers resume unfinished access or track work."],
  ["operations","Ride loading & dispatch","Guests board in queue order when seats become available. Most rides dispatch when full or after a loading timer (normally 10 simulation seconds since the last boarding). Wheel cabins and other indexed rides board at their platforms. Ride-specific operation and installed upgrades can change loading behaviour."],
  ["operations","Carnival games","The Water Blaster Race needs connected plaza frontage. It is self-service, with four player positions and a default four-person waiting limit. Guests pay when the session starts; winning gives a bonus to happiness. Use the game’s Service action when maintenance is needed."],
  ["operations","Closing & reopening","Use a ride or building’s open/close controls to manage operation. Rides finish running cycles and clear their queues before closing. Reopening a manually closed ride cannot override a breakdown, hazard, unfinished setup or ongoing retrofit."],
  ["maintenance","Building condition","Maintainable structures have a 0–100% condition rating. Rides wear much slower when idle or closed; running rides wear more with passenger load. Durability reduces wear and resistance reduces breakdown risk. Condition affects ride enjoyment, as shown in the rating legend below."],
  ["maintenance","Breakdowns & repairs","Mechanical rides can break down at any condition. Lower condition increases failure risk. Rides stop admissions, finish running cycles safely and clear queues; boarded but undispatched ordinary riders are refunded. Random ride failures are Breakdown (70%, one mechanic, normal repair time), Major Breakdown (25%, two mechanics, twice the repair time) or Critical Breakdown (5%, three mechanics, four times the repair time). Click the red warning triangle above a critical breakdown or Review repair in the building inspector to open its approval window: 10% of the ride’s purchase cost, rounded up, minimum $100. Decline to defer; approve later when funds permit. Mechanics are not reserved until a critical repair is approved. Everyone required must reach the site before work progresses; interrupted work and approved parts payments survive saves. Base repair time is 60 park minutes before complexity, crew skill and severity. Travel and safe access take additional time. Debug Cheats → Park incidents can trigger each severity. Legacy/forced failures use ordinary Breakdown. Major and critical smoke is progressively denser. Non-ride equipment uses existing repair rules. Repairs restore condition to 100% but do not clear independent manual or hazard closures."],
  ["maintenance","Preventative maintenance","Mechanics service eligible rides and equipment at the selected condition threshold. Balanced requests servicing at 75%. Service takes 30 park minutes before complexity and skill, and restores condition to 90–100% depending on the crew. Guests finish their active visits before work starts. The optional Maintenance Depot provides up to six idle mechanic standby positions and displays service history, availability and maintenance activity. Qualification changes work speed and service quality; progress is retained if interrupted. Change the park policy in Staff Management or override it under an eligible asset’s settings."],
  ["staff","Staff recruitment & rest","Build an operational Recruitment Centre to hire mechanics, janitors, security guards, scientists, ride attendants and entertainers for a one-time hiring cost plus qualification-linked daily wages. Janitors clean discovered ground rubbish and bins while roaming or following assigned patrols, and respond to dirty toilet requests. Higher qualifications reduce work time and improve toilet cleaning quality. Wages accrue in park time; staff suspend work safely when funds run out and resume when funded. The roster shows daily wages and payroll status. Mechanics handle breakdowns, servicing and retrofits; scientists occupy available Research Centre posts. Connect staff-only facilities to public paving. Employees use Canteens for hunger and thirst, Staff Restrooms for toilet relief, and Staff Lounges for stamina. Breaks are free and employees reserve space before walking there. Most breaks wait until a job finishes. Staff can leave other jobs safely for a critical need where supported. Janitors finish active cleaning or carried-waste delivery before ordinary welfare breaks, even at zero stamina. A toilet request can interrupt ground cleaning or bin emptying before pickup, but not a carried load. After completion they check their needs. Inspect employees for current needs and destinations."],
  ["staff","Medical response & treatment","Recruit medics to treat rare ride injuries. Only visitors with the injury-prone spawn trait (5%) can receive a spontaneous injury roll after a completed ride; thrill rides have the highest risk. Minor cases receive on-site first aid (90% of injuries); major cases are escorted by one medic (9%), and critical cases are transported by two medics (1%). Connect the central entrance of the 10 × 9 Trauma Centre to public paving. Six beds are reserved before transport; one on-duty medic supervises occupied beds. Major recovery takes 1–2 park hours and critical recovery 3–5 hours with uninterrupted care. Recovery pauses without a medic. Assign medics to one of four centre standby posts, patrol or automatic deployment; emergency jobs override standby. Critical patients leave after discharge. Unserved cases use nonfatal assisted departure on foot; stretchers appear only with a complete medic team. All injury severities use the same bandaged-leg visitor icon, with existing status colours. Debug Cheats can trigger each severity."],
  ["staff","Staff retention","After a two park-hour new-hire grace period, happiness at 25% or below accumulates low-happiness time while paid and active. Three hours trigger a warning; another three hours can trigger resignation. Raising happiness above 25% reduces the timer; 40% clears it. Staff cards and the roster show risk and existing welfare factors. Improve access to staff facilities and recreation. Resignation uses safe job and facility exit, stops wages and releases assignments; paid course fees are not refunded. Timers persist in saves and do not advance during pause, offline time or unpaid suspension."],
  ["staff","Training Centre","Build a connected Training Centre and select an employee and a role-specific course in its inspector. Paid courses raise qualification by one star up to five, increasing wages and existing skill-based job benefits. Six staff can train at a centre. Progress is saved and pauses for essential breaks or unavailable training. Fees are charged once; cancellation is nonrefundable."],
  ["staff","Staff patrol circuits","Select an employee and choose Set patrol or Edit patrol. Tap ordered connected public path tiles, use Undo or right-click to remove the last point, and Done to close the route back to the first. Cancel leaves the previous patrol unchanged. Staff return to their loop after jobs and breaks. Opening Staff Management displays all valid routes with translucent enclosed areas in staff-role colours matching the roster; selecting a worker emphasizes their circuit. Closing Staff Management hides the overview. Disconnected routes remain saved until paving is restored."],
  ["staff","Entertainers","Hire entertainers at the Recruitment Centre. They roam connected public paths or follow an assigned patrol. One to five stars cost $25/$35/$45/$60/$80 per park day and cover 3/4/5/6/7 tiles respectively. Nearby walking guests gain up to 2/3/4/5/6 happiness points and 5/8/12/16/20 boredom relief before distance and age adjustments; children appreciate entertainment most. Only the strongest source applies and guests share a 45 park-minute cooldown. Newly admitted guests may receive a welcome in their first 15 park minutes. At reachable ride queue mouths, entertainers can soften waiting mood loss for up to eight park minutes without changing queue tolerance, boarding or capacity. Breaks, unpaid suspension, other jobs and park closure disable new encounters. Entertainment is free to visitors; no entertainer is required for the Open-air Stage. Select an entertainer for live coverage, optional patrol coverage and session-only daily results. The park map supports coverage. Festival performers, jesters, magicians and bear mascots have cosmetic outfits and gestures; costumes do not affect skill."],
  ["staff","Ride attendants","Hire optional ride attendants and assign them manually to eligible vacant ride posts or let them find work automatically. Rides can operate without attendants. A stationed attendant improves queue tolerance according to qualification, up to 20% at five stars; the bonus is captured at queue admission. Breaks, closures and unpaid wages interrupt coverage. Walk-up rides do not get a queue bonus. Completed passengers exit one at a time at 0.4 simulation-second intervals; active attendants increase unloading speed by 20/40/60/80/100% for one to five stars. Full-cycle rides and the wheel wait for disembarkation; independent boats continue travelling while their dock passengers leave in sequence."],
  ["finance","Park entrance & tickets","Select the permanent entrance or rating shortcut to inspect the gate. Admission is free by default; set a whole-dollar ticket price in Tickets. New arrivals receive a quote and guests who cannot afford it turn away without entering. Ticket income is separate from ride and shop sales."],
  ["finance","Park rating","The park has ten rating stars based on visitor satisfaction and cleanliness. It begins as New Park until at least 25 completed visits. Satisfaction weights the latest 200 completed visit happiness scores at 70% and eligible live visitor happiness at 30%; live guests qualify after 60 simulation seconds. If no eligible live visitors remain, use completed feedback alone. Stars round to the nearest star (minimum one for a rated park). Confirmed rating increases arrival demand. Reviews, further rating components and milestone-based rank eligibility are planned."],
  ["finance","Park finances","The entrance Finances tab shows cash, lifetime ticket income, other guest sales, refunds, paid repairs and paid wages. These are recorded totals, not a complete profit statement; full operating accounts remain planned."],
  ["operations","Seated shows","The Open-air Stage seats up to 80 visitors, uses dedicated entrance and exit access and includes automatic performers. Wheelchair spaces are reserved for eligible guests. No separate entertainer hire is needed to operate the stage."],
  ["operations","Steel Viper","Place Steel Viper under Thrill, select its station and choose Build Track. Adjust pillars, review the curved preview and cost, then confirm valid spans. Finish Editing preserves paid track; Complete Circuit previews the return span. Elevated spans may cross above buildings, paths and other custom track when the clearance preview allows it; supports need clear ground and access ports remain protected. Sharp turns, excessive grades and rapid banking changes are rejected. Paid older layouts can be repaired. A completed circuit can run one 12-seat train after train clearance checks, station construction and connected queue/exit access. Resolve clearance warnings before opening; close and empty the ride before editing. Skyloop and Splash Ride keep their existing rules."],
  ["operations","Asset settings","Use a placed asset’s inspector to adjust supported prices, operational settings and maintenance overrides. Available controls depend on the asset. Settings and paid work are retained on the individual building."],
  ["staff","Cleanliness and guest happiness","Ground litter and full bins lower happiness only while a guest is nearby on public paving. Influence extends two tiles in a circle. Ground litter drains 0.15 happiness points per park minute and full bins 0.10, adding up to a maximum of 0.60. The additional drain stops when the guest leaves or the waste is removed. Visitors on public paving, including outdoor counter waiting, can be affected. The cleanliness panel shows actual litter, full bins, dirty toilets and janitor activity. Dirty toilets affect cleanliness without a proximity mood effect."],
  ["staff","Cleanliness & waste","Guests carrying finished takeaway waste search nearby reachable bins (age-based radius). A bin holds 100 units by default and accepts deposits from all connected sides. A full bin may prompt another search, up to three attempts and a personality-adjusted 30 park-minute budget; expired waste becomes a ground-mess record where space allows. Urgent needs take priority; entering a toilet before expiry disposes of carried waste. Ground rubbish is visible and saved; full bins have a red marker and live inspector capacity. Janitors search up to eight connected path steps every three park minutes, staggered across staff. They remember nearby rubbish and bins, cleaning known rubbish first. Ground cleaning takes five base park minutes; bin emptying takes four. Full bins need a reachable operational Recycling Centre; the bin becomes available immediately on pickup, and waste is carried to the centre without a processing limit. Public toilets lose eight cleanliness points per completed use and close at 35% or below; the nearest eligible janitor is requested without a local ping. Carried loads cannot be interrupted. Toilet cleaning takes twelve base park minutes and restores 70–100% cleanliness depending on staff qualification. Personal needs are checked after jobs."],
  ["research","Park research","Build and connect a Research Centre, hire scientists and wait for them to occupy its three lab posts. Open Research, choose a field or All Fields — Random, and enable funding. Funding starts Off. Higher funding and scientist qualifications increase research output. Each 1,440 minutes of active project work, the working team rolls once for a breakthrough, ordinary progress or a setback. Reliability is weighted by each scientist’s research output. A setback loses 5% of accumulated progress, at most twice per project; reaching 100% always discovers the design. The Research tab shows conditional current-progress odds and the latest result. One project is active at a time; progress is retained when changing fields. Research consumes park cash while the simulation runs."],
  ["research","Discoveries & blueprints","Undiscovered designs remain anonymous behind padlocks. Fund an eligible field until a design is revealed, then review it in Discoveries. Acquire its blueprint once per park when requirements and funds allow. Construction costs are separate. Some designs require earlier acquired blueprints before they become eligible for research. The Research screen shows available fields and requirements without revealing undiscovered designs."],
  ["research","Ride upgrades & retrofits","Discover an Engineering & Upgrades design and buy its blueprint once per park. Select a compatible placed ride, shop or Staff Lounge and use Upgrades to pay for installation on that building. Connect its access and hire a mechanic. The building stops admitting new guests or staff, clears existing users safely, and stays unavailable until the mechanic finishes. Breakdown, hazard and other engineering work can delay installation. Reinforced machinery reduces wear by 20%; precision components reduces random breakdown hazard by 25% and requires the reinforced machinery blueprint. Rapid loading increases loading/dispatch speed by 20% on compatible rides. Improved service equipment increases service speed by 20% at compatible shops. Expanded staff seating increases lounge capacity by 25%, rounded to whole spaces; premium staff furnishings increases boredom relief by 20%. Speed multipliers divide durations, so a 10-second timer at 1.2× lasts about 8.33 seconds. Installation is per building and persists with paid work in saves; upgrades do not add ride seats or change meshes."],
  ["research","Milestones & unlocks","The Milestones tab tracks achievements such as peak attendance and operating both gentle and thrill rides. Some awards have prerequisites or cash rewards. Progress and awarded rewards are saved per park. Future milestone entries (currently the 100- and 1,000-guest goals) are not active objectives yet."],
  ["park","Construction & time","Large buildings assemble over park time behind temporary walls. Connect required access and finish construction before operation. Pause stops simulation time; speed buttons accelerate it. Nature scenery grows and other eligible decorations drop into place when Placement animations are enabled; these effects are cosmetic."],
  ["park","Park clock & speed","At normal speed, one real-time second advances the park clock by one minute (one simulation second). A full park day takes 24 real-time minutes at 1×. 2× and 4× accelerate simulation, including guest queue waits and staff work. Cosmetic placement effects and thought bubble lifetimes use real time. New parks begin paused."],
  ["park","Calendar & lighting","New parks start May 1 at 09:00. The calendar cycles through the months and four seasons; Sunny is currently the only weather. Daylight changes through the day and night, with lamps, lanterns and supported signs illuminating after dusk."],
  ["finance","Economy & prices","Construction, land, hiring, research funding, blueprint purchases, retrofits and paid repairs use cash. Guests pay admission if a ticket fee is set, then pay at participating attractions and shops. Select a building to adjust supported guest prices. Research purchases and individual installation fees are separate."],
  ["park","Visitor & staff POV","Select a visible visitor or employee and choose POV to follow them at eye level. Guest POV follows them onto supported rides and back onto paths. Indoor visits hold the last outdoor view until the person returns. Enable Look around to drag the view left or right; Exit POV returns to management view."],
  ["park","Land & demolition","Buy neighbouring plots through Park management. Purchased land is brighter than unowned meadow. Bulldoze paths immediately when safe; demolishing structures or an area requires confirmation. Occupied structures and essential access are protected. Construction, park progression and placed buildings are retained in named saves."]
 ];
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
 const cards=rows=>rows.map(([,title,description])=>({title,description}));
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
 return {tabs,content,render,mountSubcategories,buildingCards};
})();
if(typeof module!=='undefined')module.exports=ParkGuide;
