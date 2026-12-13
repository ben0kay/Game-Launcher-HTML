'use strict';
// TEMPORARY desktop test controls. Remove this script to disable the optional app hooks.
const ParkDebug=(()=>{
 const CASH=100000,TOTAL=500,BATCH=5,INTERVAL=.25,CEILING=536;
 function grantAll(park,model){
  const progress=park.progression??{},ids=Object.values(model.catalogue).flatMap(c=>c.ids??[]);
  const locked=ids.filter(id=>!model.assetAvailability(park,id).available);
  if(locked.length)park.progression={...progress,grantedAssets:[...new Set([...(progress.grantedAssets??[]),...locked])]};
  return locked.length;
 }
 function createSpawner(){
  let pending=0,elapsed=0;
  function start(){if(pending)return false;pending=TOTAL;elapsed=0;return true}
  function reset(){pending=0;elapsed=0}
  function tick(dt,spawn){
   if(!pending||!Number.isFinite(dt)||dt<=0)return 0;
   elapsed=Math.min(INTERVAL,elapsed+dt);
   if(elapsed+1e-8<INTERVAL)return 0;
   elapsed=0;
   const requested=Math.min(BATCH,pending),n=spawn(requested,CEILING);
   if(!Number.isSafeInteger(n)||n<0||n>requested)throw Error('Invalid debug guest count');
   pending-=n;return n;
  }
  return {start,reset,tick,get pending(){return pending}};
 }
 function connect({document,desktop,getPark,getVisitors,model,onCash,onUnlock,onSpawn,invalidate,configuration}){
  const panel=document.createElement('aside');panel.id='park-debug';panel.hidden=true;
  panel.setAttribute('aria-label','Temporary developer controls');
  const style=document.createElement('style');style.textContent=`
#park-debug{position:absolute;left:10px;top:20%;width:268px;max-height:72vh;overflow-y:auto;box-sizing:border-box;pointer-events:auto;z-index:6;padding:8px;display:grid;gap:5px;color:#e4edf7;background:#18293bed;border:1px solid #526c82;border-radius:7px;box-shadow:0 3px 12px #0004;font:12px system-ui,sans-serif}
#park-debug[hidden],#park-debug [hidden]{display:none!important}
#park-debug .debug-tabs,#park-debug .debug-actions{display:flex;gap:5px}#park-debug .debug-tabs button,#park-debug .debug-actions button{flex:1;text-align:center}
#park-debug .debug-tabs [aria-selected=true]{background:#47627c;border-color:#a2bfd5}
#park-debug .debug-page{display:grid;gap:6px;min-height:180px}
#park-debug .debug-timings{display:grid;gap:3px;font-size:11px}#park-debug .debug-timings>div{display:flex;justify-content:space-between;gap:4px}#park-debug .debug-timings b{font-variant-numeric:tabular-nums;white-space:nowrap}
#park-debug .debug-toggles{display:grid;gap:3px;border-top:1px solid #526c82;padding-top:5px}#park-debug .debug-toggles label{display:flex;align-items:center;gap:5px;font-size:11px}#park-debug textarea{width:100%;height:110px;box-sizing:border-box}
#park-debug header{font-weight:750;color:#f3c982;font-size:11px;letter-spacing:.06em;text-transform:uppercase}
#park-debug button{min-height:29px;text-align:left;padding:5px 7px;border:1px solid #506980;border-radius:4px;background:#2b4157;color:#eef5ff;font:600 12px system-ui,sans-serif;cursor:pointer}
#park-debug button:hover:not(:disabled){background:#38566f}#park-debug button:disabled{opacity:.6;cursor:default}
#park-debug output{font-size:11px;line-height:1.4;color:#b8cfe4;overflow-wrap:anywhere}
@media (max-width:760px),(hover:none),(pointer:coarse){#park-debug{display:none!important}}
`;
  document.head.append(style);
  const title=document.createElement('header');title.textContent='Debug · Temporary';
  const status=document.createElement('output');status.setAttribute('aria-live','polite');status.textContent='Ready';
  const spawner=createSpawner();
  let inPark=false;
  function enabled(){return inPark&&desktop.matches}
  function button(label,action){
   const b=document.createElement('button');b.type='button';b.textContent=label;
   b.addEventListener('click',()=>{if(enabled())action()});return b;
  }
  const cash=button('+$100,000',()=>{const park=getPark();park.cash+=CASH;onCash();status.textContent='Added $100,000';invalidate()});
  const spawn=button('Spawn 500 visitors',()=>{
   if(!spawner.start())return;
   spawn.disabled=true;status.textContent='0 / 500 spawned';invalidate();
  });
  const unlock=button('Unlock all assets',()=>{
   const n=grantAll(getPark(),model);onUnlock();
   status.textContent=n?n+' assets unlocked':'All assets already available';invalidate();
  });
  const tabs=document.createElement('div');tabs.className='debug-tabs';tabs.setAttribute('role','tablist');
  const cheats=document.createElement('div'),perfPage=document.createElement('div');
  cheats.className=perfPage.className='debug-page';cheats.append(cash,spawn,unlock,status);
  const perf=typeof ParkPerformance==='undefined'?null:ParkPerformance.mount({document,host:perfPage,enabled,invalidate,configuration});
  let tab='cheats';
  const cheatTab=button('Cheats',()=>selectTab('cheats')),profTab=button('Profiler',()=>selectTab('profiler'));
  for(const b of [cheatTab,profTab])b.setAttribute('role','tab');profTab.disabled=!perf;
  function selectTab(id){tab=id;cheats.hidden=id!=='cheats';perfPage.hidden=id!=='profiler';cheatTab.setAttribute('aria-selected',String(id==='cheats'));profTab.setAttribute('aria-selected',String(id==='profiler'));perf?.profiler.setActive(enabled()&&id==='profiler');invalidate()}
  tabs.append(cheatTab,profTab);panel.append(title,tabs,cheats,perfPage);selectTab('cheats');
  document.getElementById('park-screen').append(panel);
  function reset(active=false){inPark=active;spawner.reset();spawn.disabled=false;status.textContent='Ready';panel.hidden=!enabled();perf?.reset();selectTab('cheats')}
  function tick(dt){
   const visible=enabled();if(panel.hidden===visible)panel.hidden=!visible;
   if(!visible){perf?.profiler.setActive(false);return}if(tab==='profiler')perf?.profiler.setActive(true);
   if(!spawner.pending)return;
   const sim=getVisitors(),before=spawner.pending;
   const n=spawner.tick(dt,(count,ceiling)=>sim.spawnGuests(count,ceiling));
   if(n){onSpawn();status.textContent=(TOTAL-spawner.pending)+' / '+TOTAL+' spawned';if(!spawner.pending)spawn.disabled=false}
   else if(!sim.network.roots.length)status.textContent='Connect a path to the gate';
   else if(sim.guests.length>=CEILING)status.textContent='Waiting for room · '+(TOTAL-before)+' / '+TOTAL;
  }
  return {reset,tick,profiler:perf?.profiler,get diagnostics(){return enabled()?perf?.flags:null},get configuration(){return perf?.getConfig()}};
 }
 return {CASH,TOTAL,BATCH,INTERVAL,CEILING,grantAll,createSpawner,connect};
})();
if(typeof module!=='undefined')module.exports=ParkDebug;
