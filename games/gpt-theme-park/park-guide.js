'use strict';
// Shared accessible tabs and read-only guide content. No simulation or save mutations.
const ParkGuide=(()=>{
 function tabs(root){
  const bar=root.querySelector('[role="tablist"]'),buttons=[...bar.querySelectorAll('[role="tab"]')];
  const panels=buttons.map(btn=>root.querySelector('#'+btn.getAttribute('aria-controls')));
  function select(index,focus=false){
   buttons.forEach((btn,i)=>{btn.setAttribute('aria-selected',String(i===index));btn.tabIndex=i===index?0:-1;panels[i].hidden=i!==index});
   if(focus)buttons[index].focus();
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
  paths:'Garden paths and plazas connect the park gate to attractions and services. Dedicated queue paths lead to ride entrances; public paths connect exits.',
  rides:'Rides are grouped into Scenic, Thrill, Gentle and Children. Queued rides need a connected queue and exit; custom tracks need a complete circuit. Walk-up children’s rides use public access with no standing queue. Age restrictions and preferences affect who rides.',
  attractions:'Carnival, Shows, Exhibitions, Experiences, Events and Sports group non-ride entertainment. The Water Blaster Race is a walk-up carnival game with short sessions and prizes; provide connected frontage. Planned attractions are not yet buildable.',
  shops:'Shops are grouped into Food, Drink, Sweets, Clothing, Gifts, Photo Shops and Premium Luxury. Restaurants serve groups and lemonade relieves thirst; gifts support browsing. Empty categories are reserved for future content. Indoor services have limited capacity and may have waiting lines.',
  scenery:'Trees, Flowers, Shrubs, Furniture, Lighting, Water, Fences & Walls, Structures, Decor and Theming organize decorative assets. Usable benches provide rest; scenery is placed on clear ground. Planned cards are not buildable and decorative lighting does not imply functional illumination.',
  facilities:'Staff, Hygiene, Medical, Waste, Utilities and Security group park services. Recruit staff at a Recruitment Centre, provide a connected Staff Lounge and toilets, and place bins. Toilets belong to Hygiene, and bins to Waste; neither is classified as a shop or scenery in the build tags. Planned cards are not yet buildable.',
  manage:'Purchase neighbouring land plots to expand your park. Use the separate Facility Demand and Guest Happiness windows to inspect park performance.'
 };
 const thoughtDetails={
  dining:'The guest is currently seated or inside a restaurant for a meal.',mealEnjoyed:'A completed meal has satisfied the guest.',toiletWait:'A toilet is busy and the guest is waiting for a turn.',toiletRelieved:'The guest has finished using the toilet.',resting:'The guest is taking a break to recover stamina.',carnivalWait:'The guest is waiting for a carnival game.',carnivalPlay:'The guest is participating in a carnival session.',carnivalWin:'The guest won a game and received its reward.',excited:'A visitor is enthusiastic about exploring the park.',curious:'The guest is looking for something interesting to do.',bored:'The guest has gone too long without an enjoyable activity.',hungry:'Provide a food outlet or restaurant with available capacity.',thirsty:'Provide drinks at an accessible service facility.',toilet:'The guest needs an accessible toilet.',tired:'The guest has low stamina; provide resting opportunities.',leaving:'The visitor is travelling toward the park exit.',unhappy:'The guest has low mood; inspect their needs for the cause.',queue:'The guest is waiting in a ride queue.',riding:'The guest is currently aboard an attraction.',enjoyed:'The guest has completed an enjoyable ride.',shopping:'The guest is getting a drink.',browsing:'The guest is visiting a shop to browse.',browsed:'The guest has completed a shop visit.',shopBusy:'The guest could not obtain a drink at a shop.',fed:'The guest has eaten a burger.',refreshed:'The guest has received a drink.',rideClosed:'The ride is unavailable and the guest is leaving or changing destination.',queueFull:'The guest could not enter a full ride queue.',destination:'The guest is travelling to an attraction.'
 };
 const mechanics=[
 ['Guest happiness','Mood is a 0–100 measure; the park mood is the average of current guests. Food, drinks, rest and enjoyable attractions help; unmet needs, boredom and long waits can reduce mood. The happiness window also reports departing guest ratings.'],
 ['Needs & preferences','Guests have hunger, thirst, toilet need, stamina and boredom. High stamina and mood are good; high hunger, thirst, toilet need and boredom indicate greater need. Age and personality affect ride interest, patience and visit duration.'],
 ['Facility demand','The demand window helps identify unmet service needs and capacity issues. Provide gate-connected paths, enough service capacity and suitable facilities.'],
 ['Ride access & operation','Use the blue entrance for a dedicated queue and orange exit for a public path. Complete custom tracks before operation. The warning markers let you resume unfinished access or track work.'],
 ['Building condition','Maintainable structures have a 0–100% condition rating. Rides wear much slower when idle or closed; running rides wear more with passenger load. Durability reduces wear and resistance reduces breakdown risk.'],
 ['Breakdowns & repairs','Mechanical rides can break down at 40% condition or lower. Existing riders finish safely and queues clear. Use Repair when the ride is empty; repair restores condition and clears the breakdown only. Manual and hazard closures are independent.'],
 ['Construction & time','Large buildings assemble over park time behind temporary walls. Pause stops simulation time, and the speed buttons accelerate it. Construction and condition are saved with your map.'],
 ['Economy & prices','Building, buying land and repairing cost cash. Visitors pay at participating attractions and shops; select an existing building to adjust its supported guest price.'],
 ['Arrivals & families','Visitors arrive through the gate, including families arriving by car and groups arriving by bus. Preferences and needs influence their destinations and departure decisions.'],
 ['Land & demolition','Buy neighbouring plots through Park management. Bulldozing paths is immediate when safe; demolishing structures or an area requires confirmation. Occupied structures and essential access are protected.']
 ];
 const controls=[
 ['Desktop','Outside placement, middle-drag or left-drag pans the camera. In placement, left-drag pans (land/demolition still use drag selection); hold the middle mouse button and drag horizontally to rotate a directional or rectangular building in 90° steps. R also rotates. Right-drag orbits, and scrolling always zooms.'],
 ['Phone & tablet','Drag to pan while browsing. Pinch to zoom and twist two fingers to orbit. In building placement, drag anywhere to move the preview relative to your finger; Move camera changes one-finger dragging to pan. Tap Place to confirm.'],
 ['Building & inspection','Choose a category and asset, then place on valid tiles. Public paths: click or tap the start once, then select successive endpoints to extend straight lines or rectangular paving. Click or tap a blue entrance or free queue end, then place successive straight queue segments; each new segment starts at the last queue tile. Choose Done (or right-click on desktop) to finish; right-drag still orbits. Scenery: hold and drag a straight row, release to build, or tap for one item. Rotated footprints determine spacing; blocked spots are skipped. Toggle Randomize on square scenery for varied 360° angles and ±10% heights, including rows. Move camera or use two fingers on touch. Other buildings return to the build catalogue. Tap or click a visitor or structure to inspect it.'],
 ['Pause & saving','Open the menu to pause, change settings, read this guide or save. Resume returns to your previous simulation speed. Save & return keeps the map before leaving; Return without saving discards unsaved progress.']
 ];
 function content(M,V){
  return {thoughts:Object.entries(V.thoughts).map(([id,t])=>({id,...t,description:thoughtDetails[id]||t.label})),
   buildings:Object.entries(M.catalogue).map(([id,c])=>({id,title:c.title,icon:c.icon,description:categories[id]||'See the building inspector for its available services and access requirements.',examples:[...new Set(c.ids||c.groups?.flatMap(g=>g.ids)||[])].map(id=>M.items[id]?.name).filter(Boolean)})),
   tags:M.buildingTagGuide().map(tag=>({...tag,title:tag.label})),mechanics:mechanics.map(([title,description])=>({title,description})),controls:controls.map(([title,description])=>({title,description}))};
 }
 function render(root,M,V){
  const data=content(M,V),el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  for(const [key,entries] of Object.entries(data)){
   const list=root.querySelector('#guide-'+key);list.replaceChildren();
   for(const entry of entries){
    const card=el('article','guide-card'),body=el('div','guide-card-body');
    if(key==='thoughts'){const icon=el('span','guest-thought guide-thought-icon',entry.icon);icon.dataset.color=entry.color;icon.setAttribute('aria-hidden','true');card.append(icon);body.append(el('strong',null,entry.label),el('p',null,entry.description));}
    else{
     if(entry.icon){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),use=document.createElementNS('http://www.w3.org/2000/svg','use');svg.setAttribute('class','icon guide-building-icon');svg.setAttribute('aria-hidden','true');use.setAttribute('href','#i-'+entry.icon);svg.append(use);card.append(svg)}
     body.append(el('strong',null,entry.title),el('p',null,entry.description));
     if(entry.examples?.length)body.append(el('small',null,(key==='tags'?'Examples: ':'')+entry.examples.join(' · ')));
     else if(key==='tags')body.append(el('small',null,'No current catalogue examples'));
    }
    card.append(body);list.append(card);
   }
  }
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
 return {tabs,content,render};
})();
if(typeof module!=='undefined')module.exports=ParkGuide;
