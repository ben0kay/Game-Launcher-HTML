'use strict';
// TEMPORARY desktop test controls. Remove this script to disable the optional app hooks.
const ParkDebug=(()=>{
 const Finance=typeof ParkFinance!=='undefined'?ParkFinance:require('../simulation/finance/ledger.js');
 const CASH=100000,TOTAL=500,BATCH=5,INTERVAL=.25,CEILING=536;
 const SPAWN_OPTIONS=Object.freeze([10,50,100,250,500,1000,2000,5000]),MAX_PEOPLE=SPAWN_OPTIONS.at(-1)+36;
 const SPAWN_PACES=Object.freeze({
  trickle:Object.freeze({label:'Trickle · 1/s',batch:1,interval:1}),
  gentle:Object.freeze({label:'Gentle · 10/s',batch:5,interval:.5}),
  standard:Object.freeze({label:'Original · adaptive',batch:null,interval:INTERVAL}),
  fast:Object.freeze({label:'Fast · 100/s',batch:25,interval:.25}),
  stress:Object.freeze({label:'Stress · 500/s',batch:50,interval:.1})
 });
 // Category/action metadata is debug-only. Unimplemented entries have no handler.
 const CHEAT_CATEGORIES=Object.freeze([
  {id:'visitors',label:'Visitors',actions:[
   {id:'visitor-happy',label:'Maximize happiness'},
   {id:'visitor-mood-random',label:'Randomize happiness'},
   {id:'visitor-hunger',label:'Trigger hunger'},
   {id:'visitor-thirst',label:'Trigger thirst'},
   {id:'visitor-toilet',label:'Trigger toilet need'},
   {id:'visitor-stamina',label:'Exhaust stamina'},
   {id:'visitor-depart',label:'Force departures'},
   {id:'visitor-age',label:'Spawn specific age groups'},
   {id:'visitor-freeze',label:'Freeze visitor needs'},
   {id:'visitor-clear',label:'Remove all visitors safely'}
  ]},
  {id:'staff',label:'Staff',actions:[
   {id:'staff-restore',label:'Restore staff stamina'},
   {id:'staff-exhaust',label:'Exhaust staff stamina'},
   {id:'staff-hunger',label:'Trigger staff hunger'},
   {id:'staff-thirst',label:'Trigger staff thirst'},
   {id:'staff-qualifications',label:'Maximize qualifications'},
   {id:'staff-spawn',label:'Spawn employees by role'}
  ]},
  {id:'incidents',label:'Park incidents',actions:[
   {id:'break-ride',label:'Breakdown · random ride',description:'Trigger an ordinary breakdown on one eligible operating ride.'},
   {id:'break-major',label:'Major Breakdown · random ride',description:'Requires two mechanics.'},
   {id:'break-critical',label:'Critical Breakdown · random ride',description:'Requires approval and three mechanics.'},
   {id:'break-many',label:'Break multiple rides'},
   {id:'vandalism',label:'Trigger vandalism'},
   {id:'theft',label:'Trigger theft'},
   {id:'rubbish',label:'Scatter rubbish'},
   {id:'fill-bins',label:'Fill all bins'},
   {id:'dirty-toilets',label:'Dirty all toilets'},
   {id:'mass-injury',label:'Mass injury event'}
  ]}
 ].map(category=>Object.freeze({...category,actions:Object.freeze(category.actions.map(Object.freeze))})));
 function breakRandomRide(park,model,operations,random=Math.random,severity='breakdown'){
  if(!['breakdown','major_breakdown','critical_breakdown'].includes(severity))return null;
  const candidates=(park?.builds??[]).filter(b=>{
   if(!model.items[b.id]?.ride||!model.mechanicRepair(b)||!model.operationalAvailable(b))return false;
   const operation=operations?.get(model.ownerKey(b));
   return operation?.ready===true&&!operation.evacuating;
  });
  if(!candidates.length)return null;
  const value=random();
  if(!Number.isFinite(value)||value<0||value>=1)return null;
  const build=candidates[Math.floor(value*candidates.length)];
  return model.setDownReason(build,'breakdown',true,park,null,severity)?build:null;
 }
 function grantAll(park,model){
  const progress=park.progression??{},ids=Object.values(model.catalogue).flatMap(c=>c.ids??[]);
  const locked=ids.filter(id=>!model.assetAvailability(park,id).available);
  if(locked.length)park.progression={...progress,grantedAssets:[...new Set([...(progress.grantedAssets??[]),...locked])]};
  return locked.length;
 }
 function createSpawner(){
  let pending=0,elapsed=0,total=0,ceiling=CEILING,batch=BATCH,interval=INTERVAL,pace='standard',paused=false;
  function start(count=TOTAL,population=0,paceId='standard'){
   if(pending||!SPAWN_OPTIONS.includes(count)||!Number.isSafeInteger(population)||population<0||population>=MAX_PEOPLE||!Object.hasOwn(SPAWN_PACES,paceId))return false;
   total=Math.min(count,MAX_PEOPLE-population);
   ceiling=Math.min(MAX_PEOPLE,Math.max(count+36,population+total));
   const profile=SPAWN_PACES[paceId];pace=paceId;interval=profile.interval;batch=profile.batch??Math.max(BATCH,Math.ceil(count/100));pending=total;elapsed=0;paused=false;return true;
  }
  function reset(){pending=0;elapsed=0;total=0;ceiling=CEILING;batch=BATCH;interval=INTERVAL;pace='standard';paused=false}
  function setPaused(value){paused=!!value&&pending>0;return paused}
  function tick(dt,spawn){
   if(!pending||paused||!Number.isFinite(dt)||dt<=0)return 0;
   // Keep a fractional remainder, never catch up with multiple batches per frame.
   elapsed=Math.min(interval*2,elapsed+dt);
   if(elapsed+1e-8<interval)return 0;
   elapsed=Math.max(0,Math.min(interval,elapsed-interval));
   const requested=Math.min(batch,pending),n=spawn(requested,ceiling);
   if(!Number.isSafeInteger(n)||n<0||n>requested)throw Error('Invalid debug guest count');
   pending-=n;if(!pending)paused=false;return n;
  }
  return {start,reset,tick,setPaused,get pending(){return pending},get total(){return total},get ceiling(){return ceiling},get batch(){return batch},get interval(){return interval},get pace(){return pace},get paused(){return paused}};
 }
 // Lighting preview only: never write absolute park time or simulation deadlines.
 const TIME_PRESETS=Object.freeze([
  {id:'follow',label:'Follow park clock',minutes:null},
  {id:'midnight',label:'00:00 · Midnight',minutes:0},
  {id:'dawn',label:'06:00 · Dawn',minutes:360},
  {id:'midday',label:'12:00 · Midday',minutes:720},
  {id:'sunset',label:'18:00 · Evening',minutes:1080},
  {id:'night',label:'22:00 · Night',minutes:1320}
 ].map(Object.freeze));
 function createTimePreview(){
  let selected=TIME_PRESETS[0];
  function select(id){const next=TIME_PRESETS.find(p=>p.id===id);if(!next)return false;selected=next;return true}
  function reset(){selected=TIME_PRESETS[0]}
  return {select,reset,get id(){return selected.id},get minutes(){return selected.minutes}};
 }
 // Real elapsed session time, independent of simulation dt, speed and frame cadence.
 function createSessionClock(now=()=>performance.now()){
  let started=null;
  function reset(active=false){started=active?now():null}
  function seconds(){return started===null?0:Math.max(0,Math.floor((now()-started)/1000))}
  function format(value){const hours=Math.floor(value/3600),minutes=Math.floor(value/60)%60,secs=value%60;return [hours,minutes,secs].map(n=>String(n).padStart(2,'0')).join(':')}
  return {reset,seconds,format};
 }
 function connect({document,desktop,getPark,getVisitors,model,onCash,onUnlock,onSpawn,onWeather=()=>{},onBreakdown=()=>{},invalidate,configuration,createGpuCapture,readResources}){
  const panel=document.createElement('aside');panel.id='park-debug';panel.hidden=true;
  panel.setAttribute('aria-label','Temporary developer controls');
  const style=document.createElement('style');style.textContent=`
#park-debug{position:absolute;left:10px;top:20%;width:268px;max-height:72vh;overflow-y:auto;box-sizing:border-box;pointer-events:auto;z-index:6;padding:8px;display:grid;gap:5px;color:#e4edf7;background:#18293bed;border:1px solid #526c82;border-radius:7px;box-shadow:0 3px 12px #0004;font:12px system-ui,sans-serif}
#park-debug[hidden],#park-debug [hidden]{display:none!important}
#park-debug .debug-tabs,#park-debug .debug-actions{display:flex;gap:5px}#park-debug .debug-tabs button,#park-debug .debug-actions button{flex:1;text-align:center}
#park-debug .debug-tabs [aria-selected=true]{background:#47627c;border-color:#a2bfd5}
#park-debug .debug-page{display:grid;gap:6px;min-height:180px}
#park-debug[data-tab=cheats]{width:min(460px,calc(100vw - 20px))}
#park-debug[data-tab=profiler]:not([data-minimized=true]){width:min(500px,calc(100vw - 20px));height:min(72vh,780px);overflow:hidden;grid-template-rows:auto minmax(0,1fr)}
#park-debug[data-tab=profiler]:not([data-minimized=true]) #park-debug-body{grid-template-rows:auto minmax(0,1fr);min-height:0}
#park-debug .debug-profiler-page{grid-template-rows:auto minmax(0,1fr);min-height:0;min-width:0;overflow:hidden}
#park-debug .debug-profiler-toolbar{display:grid;gap:4px;min-width:0;padding:5px 6px;border:1px solid #425a70;border-radius:5px;background:#14243780}
#park-debug .debug-profiler-headline{font-size:13px;font-weight:750;font-variant-numeric:tabular-nums;color:#e4edf7}
#park-debug .debug-profiler-controls{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:4px}
#park-debug .debug-profiler-controls button{font-size:11px;padding:4px;text-align:center;min-width:0}
#park-debug .debug-profiler-controls .debug-actions{gap:4px;min-width:0}
#park-debug .debug-profiler-scope{display:flex;align-items:center;gap:6px;font-size:11px;min-width:0}
#park-debug .debug-profiler-scope select{flex:1;min-width:0}
#park-debug .debug-profiler-columns{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:7px;min-height:0;min-width:0}
#park-debug .debug-profiler-column{display:grid;grid-template-rows:auto minmax(0,1fr);gap:4px;min-height:0;min-width:0;border:1px solid #425a70;border-radius:5px;padding:5px;background:#14243760}
#park-debug .debug-profiler-column>strong{font-size:11px;color:#f3c982}
#park-debug .debug-profiler-scroll{overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-gutter:stable;min-height:0;min-width:0;display:grid;align-content:start;gap:6px;padding-right:3px}
#park-debug .debug-profiler-scroll:focus-visible{outline:1px solid #a2bfd5;outline-offset:-1px}
#park-debug .debug-profiler-page .debug-timings,#park-debug .debug-profiler-page .debug-toggles{grid-template-columns:minmax(0,1fr);gap:3px}
#park-debug .debug-profiler-page .debug-timings>div{min-width:0;align-items:center;border-bottom:1px solid #425a7055;padding:3px 0}
#park-debug .debug-profiler-page .debug-timings span{min-width:0;overflow-wrap:anywhere}
#park-debug .debug-profiler-page .debug-toggles{border-top:0;padding-top:0}
#park-debug .debug-profiler-page .debug-toggles input{flex-shrink:0}
#park-debug .debug-profiler-page .debug-toggles label:has(select){display:grid;gap:3px;margin-top:3px}
#park-debug .debug-profiler-page select{max-width:100%;min-width:0;background:#23394e;color:#eef5ff;border:1px solid #506980;border-radius:4px;padding:3px;font:11px system-ui,sans-serif}
#park-debug .debug-profiler-scroll details{border-top:1px solid #425a70;padding-top:5px;min-width:0}
#park-debug .debug-profiler-scroll details .debug-actions{flex-wrap:wrap;margin:4px 0}
#park-debug .debug-profiler-scroll details .debug-actions button{flex:1 1 auto;font-size:10px;padding:3px}
@media (max-height:560px){#park-debug[data-tab=profiler]:not([data-minimized=true]){top:8px;height:calc(100vh - 16px);max-height:none}}
#park-debug .debug-profiler-mode{text-align:center;border-color:#708699;background:#263747}
#park-debug .debug-profiler-mode[aria-pressed=true]{border-color:#e0ad67;background:#594329;color:#ffe4b6}
#park-debug .debug-cheats{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);align-items:start;gap:5px}
#park-debug .debug-cheat-column,#park-debug .debug-cheat-group{display:grid;gap:5px;min-width:0}
#park-debug .debug-cheat-group{border:1px solid #425a70;border-radius:5px;padding:6px;background:#14243780}
#park-debug .debug-cheat-group>strong{font-size:11px;color:#f3c982}
#park-debug .debug-time-grid [aria-pressed=true]{background:#47627c;border-color:#a2bfd5}
#park-debug .debug-time-grid button:first-child{grid-column:1/-1}
#park-debug .debug-cheat-status{grid-column:1/-1}
#park-debug .debug-cheat-nav{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
#park-debug .debug-cheat-nav button{text-align:center;white-space:normal}
#park-debug .debug-cheat-nav [aria-pressed=true]{background:#47627c;border-color:#a2bfd5}
#park-debug .debug-cheat-body{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);align-items:start;gap:5px}
#park-debug .debug-cheat-body[data-category]:not([data-category=overview]){grid-template-columns:repeat(2,minmax(0,1fr))}
#park-debug .debug-cheat-heading,#park-debug .debug-cheat-hint{grid-column:1/-1;margin:0}
#park-debug .debug-cheat-heading{color:#f3c982;font-size:12px}
#park-debug .debug-action{display:flex;align-items:center;justify-content:space-between;gap:4px;min-width:0}
#park-debug .debug-action small{font-size:9px;white-space:nowrap;color:#a6bdd0;font-weight:500}
#park-debug .debug-action[data-ready=true]{border-color:#659e99;background:#244b50}
#park-debug .debug-action[data-ready=true] small{color:#a3e6cf}
#park-debug .debug-pace{display:grid;gap:3px;color:#b8cfe4;font-size:11px}
#park-debug .debug-pace select{min-width:0;width:100%;padding:5px 3px;background:#23394e;color:#eef5ff;border:1px solid #506980;border-radius:4px;font:11px system-ui,sans-serif}
#park-debug .debug-cheats button{min-height:26px;padding:4px;font-size:11px}
#park-debug .debug-spawn-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}#park-debug .debug-spawn-grid button{text-align:center}
#park-debug .debug-timings{display:grid;gap:3px;font-size:11px}#park-debug .debug-timings>div{display:flex;justify-content:space-between;gap:4px}#park-debug .debug-timings b{font-variant-numeric:tabular-nums;white-space:nowrap}
#park-debug .debug-toggles{display:grid;gap:3px;border-top:1px solid #526c82;padding-top:5px}#park-debug .debug-toggles label{display:flex;align-items:center;gap:5px;font-size:11px}#park-debug textarea{width:100%;height:110px;box-sizing:border-box}
#park-debug header{font-weight:750;color:#f3c982;font-size:11px;letter-spacing:.06em;text-transform:uppercase;display:flex;justify-content:space-between;align-items:center;gap:6px}
#park-debug #park-debug-body{display:grid;gap:5px;min-width:0}
#park-debug[data-minimized=true]{width:min(245px,calc(100vw - 20px));max-height:none;overflow:visible;padding:5px 7px}
#park-debug #park-debug-minimize{min-width:28px;min-height:27px;padding:2px 5px;text-align:center;font-size:15px;line-height:1;flex:none}
#park-debug .debug-session-time{font:700 11px system-ui,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:0;color:#b8cfe4;white-space:nowrap;text-transform:none}
#park-debug button{min-height:29px;text-align:left;padding:5px 7px;border:1px solid #506980;border-radius:4px;background:#2b4157;color:#eef5ff;font:600 12px system-ui,sans-serif;cursor:pointer}
#park-debug button:hover:not(:disabled){background:#38566f}#park-debug button:disabled{opacity:.6;cursor:default}
#park-debug output{font-size:11px;line-height:1.4;color:#b8cfe4;overflow-wrap:anywhere}
@media (max-width:760px),(hover:none),(pointer:coarse){#park-debug{display:none!important}}
`;
  document.head.append(style);
  const title=document.createElement('header');title.textContent='Debug · Temporary';
  const sessionClock=createSessionClock(),sessionTime=document.createElement('span');sessionTime.className='debug-session-time';sessionTime.title='Real elapsed time since this park loaded (includes pauses)';
  let lastSessionSecond=-1;
  function paintSessionTime(){const seconds=sessionClock.seconds();if(seconds===lastSessionSecond)return;lastSessionSecond=seconds;sessionTime.textContent='Session '+sessionClock.format(seconds)}
  paintSessionTime();title.append(sessionTime);
  const status=document.createElement('output');status.setAttribute('aria-live','polite');status.textContent='Ready';
  const spawner=createSpawner(),timePreview=createTimePreview();
  let inPark=false;
  function enabled(){return inPark&&desktop.matches}
  function button(label,action){
   const b=document.createElement('button');b.type='button';b.textContent=label;
   b.addEventListener('click',()=>{if(enabled())action()});return b;
  }
  const cash=button('+$100,000',()=>{const park=getPark();Finance.change(park,'debug',CASH);onCash();status.textContent='Added $100,000';invalidate()});
  const spawnStatus=document.createElement('output');spawnStatus.setAttribute('aria-live','polite');spawnStatus.textContent='Choose a staggered arrival batch';
  const spawnGrid=document.createElement('div');spawnGrid.className='debug-spawn-grid';
  const fmt=n=>n.toLocaleString('en-US');
  const paceLabel=document.createElement('label');paceLabel.className='debug-pace';paceLabel.textContent='Arrival pace';
  const paceSelect=document.createElement('select');paceSelect.title='Approximate debug arrivals per second; original pace scales with batch size';
  for(const [id,profile] of Object.entries(SPAWN_PACES)){const option=document.createElement('option');option.value=id;option.textContent=profile.label;paceSelect.append(option)}
  paceSelect.value='standard';paceLabel.append(paceSelect);
  const spawnButtons=SPAWN_OPTIONS.map(count=>button('+'+fmt(count),()=>{
   if(!spawner.start(count,getVisitors().guests.length,paceSelect.value)){spawnStatus.textContent='Stress-test limit reached ('+fmt(MAX_PEOPLE)+')';return}
   setSpawnBusy(true);paintSpawn('Starting');invalidate();
  }));
  spawnGrid.append(...spawnButtons);
  const cancel=button('Cancel arrivals',()=>{
   const done=spawner.total-spawner.pending;spawner.reset();setSpawnBusy(false);
   spawnStatus.textContent='Cancelled · '+fmt(done)+' spawned';invalidate();
  });cancel.disabled=true;
  const pause=button('Pause arrivals',()=>{spawner.setPaused(!spawner.paused);pause.textContent=spawner.paused?'Resume':'Pause arrivals';paintSpawn(spawner.paused?'Paused':'Arriving');invalidate()});pause.disabled=true;
  function setSpawnBusy(busy){for(const b of spawnButtons)b.disabled=busy;paceSelect.disabled=busy;cancel.disabled=pause.disabled=!busy;if(!busy)pause.textContent='Pause arrivals'}
  function paintSpawn(prefix=''){
   const sim=getVisitors(),done=spawner.total-spawner.pending;
   const message=(prefix?prefix+' · ':'')+fmt(done)+' / '+fmt(spawner.total)+' spawned · '+fmt(sim.guests.length)+' active';
   if(spawnStatus.textContent!==message)spawnStatus.textContent=message;
  }
  const unlock=button('Unlock all assets',()=>{
   const n=grantAll(getPark(),model);onUnlock();
   status.textContent=n?n+' assets unlocked':'All assets already available';invalidate();
  });
  const tabs=document.createElement('div');tabs.className='debug-tabs';tabs.setAttribute('role','tablist');
  const cheats=document.createElement('div'),perfPage=document.createElement('div'),visitorPage=document.createElement('div');
  visitorPage.className='debug-page';visitorPage.hidden=true;
  const lab=typeof ParkVisitorLab==='undefined'?null:ParkVisitorLab.mount({document,host:visitorPage,getVisitors,enabled,invalidate});
  const weatherGrid=document.createElement('div');weatherGrid.className='debug-spawn-grid';
  for(const weather of Object.values(model.weather?.types??{}))weatherGrid.append(button(weather.name,()=>{
   if(!model.weather.setToday(getPark(),weather.id))return;
   onWeather();status.textContent=weather.name+' · Random weather resumes tomorrow';invalidate();
  }));
  const weatherHint=document.createElement('output');weatherHint.textContent='Override for today only; each new day is random.';
  cheats.className='debug-page debug-cheats';perfPage.className='debug-page debug-profiler-page';
  function group(heading,...children){const g=document.createElement('section');g.className='debug-cheat-group';const title=document.createElement('strong');title.textContent=heading;g.append(title,...children);return g}
  function column(...children){const c=document.createElement('div');c.className='debug-cheat-column';c.append(...children);return c}
  const arrivalActions=document.createElement('div');arrivalActions.className='debug-actions';arrivalActions.append(pause,cancel);
  const spawnGroup=group('Spawn extra visitors',spawnGrid,paceLabel,arrivalActions,spawnStatus);
  const parkGroup=group('Park cheats',cash,unlock),weatherGroup=group('Set today’s weather',weatherGrid,weatherHint);
  const timeGrid=document.createElement('div');timeGrid.className='debug-spawn-grid debug-time-grid';
  const timeHint=document.createElement('output');timeHint.textContent='Lighting preview only. Park clock and operations continue normally.';
  const timeButtons=TIME_PRESETS.map(preset=>{
   const control=button(preset.label,()=>{timePreview.select(preset.id);paintTimePreview();status.textContent=preset.minutes===null?'Lighting follows park clock':'Lighting preview · '+preset.label;invalidate()});
   control.title=preset.minutes===null?'Restore automatic lighting':'Preview lighting at this time, without changing park time';
   return control;
  });
  function paintTimePreview(){for(let i=0;i<TIME_PRESETS.length;i++)timeButtons[i].setAttribute('aria-pressed',String(TIME_PRESETS[i].id===timePreview.id))}
  timeGrid.append(...timeButtons);paintTimePreview();
  const timeGroup=group('Time of day · preview',timeGrid,timeHint);
  status.className='debug-cheat-status';
  const securityStatus=document.createElement('output');
  const medicalStatus=document.createElement('output');
  const injure=['minor','major','critical'].map(severity=>button('Trigger '+severity+' injury',()=>{
   const incident=getVisitors()?.triggerMedical?.(undefined,severity);
   status.textContent=incident?(incident.pending?'First aid will trigger at the next path tile for ':'First aid requested for ')+incident.guest.name:'No eligible visitor on public paving';
   securityRefresh=0;invalidate();
  }));
  const incidentGroup=group('Medical & security',...injure,medicalStatus,securityStatus);
  const cheatNav=document.createElement('nav');cheatNav.className='debug-cheat-nav';cheatNav.setAttribute('aria-label','Cheat categories');
  const cheatBody=document.createElement('div');cheatBody.className='debug-cheat-body';
  const overview=[column(spawnGroup,parkGroup),column(timeGroup,weatherGroup,incidentGroup)];
  function triggerBreakdown(severity){
   const broken=breakRandomRide(getPark(),model,getVisitors()?.rides?.rides,Math.random,severity);
   status.textContent=broken?model.maintenance.breakdownInfo(broken).label+' triggered · '+model.items[broken.id].name+' ('+broken.x+', '+broken.z+')':'No eligible operating ride to break';
   if(broken)onBreakdown(broken);
   invalidate();
  }
  const cheatHandlers=Object.freeze({
   'break-ride':()=>triggerBreakdown('breakdown'),
   'break-major':()=>triggerBreakdown('major_breakdown'),
   'break-critical':()=>triggerBreakdown('critical_breakdown')
  });
  const categoryPages=new Map([['overview',overview]]);
  for(const category of CHEAT_CATEGORIES){
   const heading=document.createElement('h3');heading.className='debug-cheat-heading';heading.textContent=category.label+' cheats';
   const hint=document.createElement('p');hint.className='debug-cheat-hint';hint.textContent='Planned actions are previews only.';
   const actions=category.actions.map(action=>{
    const handler=Object.hasOwn(cheatHandlers,action.id)?cheatHandlers[action.id]:null;
    const control=button(action.label,()=>handler?.());control.className='debug-action';control.dataset.action=action.id;control.dataset.ready=String(!!handler);
    control.disabled=!handler;control.title=action.description??'Planned — not implemented';
    const state=document.createElement('small');state.textContent=handler?'Ready':'Planned';control.append(state);
    return control;
   });
   categoryPages.set(category.id,[heading,hint,...actions]);
  }
  const categoryButtons=new Map();
  function selectCheatCategory(id){
   if(!categoryPages.has(id))return;
   cheatBody.dataset.category=id;cheatBody.replaceChildren(...categoryPages.get(id));
   for(const [key,control] of categoryButtons)control.setAttribute('aria-pressed',String(key===id));
  }
  for(const category of [{id:'overview',label:'Overview'},...CHEAT_CATEGORIES]){
   const control=button(category.label,()=>selectCheatCategory(category.id));
   categoryButtons.set(category.id,control);cheatNav.append(control);
  }
  cheats.append(cheatNav,cheatBody,status);selectCheatCategory('overview');
  let securityRefresh=0;
  const perf=typeof ParkPerformance==='undefined'?null:ParkPerformance.mount({document,host:perfPage,enabled,invalidate,configuration,createGpuCapture,readResources});
  let tab='cheats';
  const cheatTab=button('Cheats',()=>selectTab('cheats')),profTab=button('Profiler',()=>selectTab('profiler')),visitorTab=button('Visitors',()=>selectTab('visitors'));
  for(const b of [cheatTab,profTab,visitorTab])b.setAttribute('role','tab');profTab.disabled=!perf;visitorTab.disabled=!lab;
  function selectTab(id){if(tab!==id)panel.scrollTop=0;tab=id;panel.dataset.tab=id;cheats.hidden=id!=='cheats';perfPage.hidden=id!=='profiler';visitorPage.hidden=id!=='visitors';cheatTab.setAttribute('aria-selected',String(id==='cheats'));profTab.setAttribute('aria-selected',String(id==='profiler'));visitorTab.setAttribute('aria-selected',String(id==='visitors'));perf?.setVisible(enabled()&&id==='profiler');if(id==='visitors')lab?.show();else lab?.hide();invalidate()}
  const debugBody=document.createElement('div');debugBody.id='park-debug-body';
  const minimize=button('−',()=>setMinimized(!debugBody.hidden));
  minimize.id='park-debug-minimize';minimize.setAttribute('aria-controls',debugBody.id);
  function setMinimized(value){
   debugBody.hidden=!!value;panel.dataset.minimized=String(!!value);
   minimize.textContent=value?'+':'−';minimize.title=value?'Restore debug window':'Minimize debug window';
   minimize.setAttribute('aria-label',minimize.title);minimize.setAttribute('aria-expanded',String(!value));
   invalidate();
  }
  title.append(minimize);tabs.append(cheatTab,profTab,visitorTab);
  debugBody.append(tabs,cheats,perfPage,visitorPage);panel.append(title,debugBody);selectTab('cheats');setMinimized(false);
  document.getElementById('park-screen').append(panel);
  function reset(active=false){inPark=active;timePreview.reset();paintTimePreview();sessionClock.reset(active);paintSessionTime();securityRefresh=0;securityStatus.textContent=medicalStatus.textContent='';lab?.reset();spawner.reset();setSpawnBusy(false);paceSelect.value='standard';spawnStatus.textContent='Choose a staggered arrival batch';status.textContent='Ready';panel.hidden=!enabled();perf?.reset();selectCheatCategory('overview');selectTab('cheats')}
  function tick(dt){
   const visible=enabled();if(panel.hidden===visible)panel.hidden=!visible;
   if(!visible){perf?.setVisible(false);if(perf?.profiler.recording)perf.profiler.cancel();return}paintSessionTime();perf?.setVisible(tab==='profiler');
   if(tab==='cheats'&&(securityRefresh-=dt)<=0){
    securityRefresh=1;
    const sim=getVisitors();
    const medical=sim?.medical?.statistics();
    if(medical)medicalStatus.textContent=medical.active+' medical incidents · '+medical.waiting+' waiting · '+
     medical.assigned+' medics assigned · '+medical.treating+' treating · '+medical.resolved+' resolved · '+medical.unmet+' unmet';
    const service=sim?.securityIncidents;
    if(service){
     const {active,detected,warnings,expulsions}=service.statistics();
     securityStatus.textContent=active+' active incidents · '+detected+' detected · '+warnings+' warnings · '+expulsions+' expulsions';
    }
   }
   if(!spawner.pending||spawner.paused||dt<=0)return;
   const sim=getVisitors();
   const n=spawner.tick(dt,(count,ceiling)=>sim.spawnGuests(count,ceiling));
   if(n){onSpawn();paintSpawn(spawner.pending?'Arriving':'Complete');if(!spawner.pending)setSpawnBusy(false)}
   else if(!sim.network.roots.length)paintSpawn('Connect a path to the gate');
   else if(sim.guests.length>=spawner.ceiling)paintSpawn('Waiting for room');
  }
  return {reset,tick,get lightingMinutes(){return enabled()?timePreview.minutes:null},profiler:perf?.profiler,resourceMonitor:perf?.resourceMonitor,get diagnostics(){return enabled()?perf?.flags:null},get astraOptimization(){return perf?.flags.astraOptimization!==false},get configuration(){return perf?.getConfig()}};
 }
 return {CASH,TOTAL,BATCH,INTERVAL,CEILING,SPAWN_OPTIONS,SPAWN_PACES,MAX_PEOPLE,CHEAT_CATEGORIES,TIME_PRESETS,breakRandomRide,grantAll,createSpawner,createTimePreview,createSessionClock,connect};
})();
if(typeof module!=='undefined')module.exports=ParkDebug;
