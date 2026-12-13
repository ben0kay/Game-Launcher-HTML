'use strict';
const ParkHudDisplay=(()=>{
 function create({$,M,S,document,getPark,getVisitors,animate,paintInsights}){
  // Read the loaded HTML release once, including when running offline.
  const version=$('perf-version');
  if(version){
   const release=document.querySelector?.('.title-footer .version')?.textContent?.match(/v\d+\.\d+\.\d+/)?.[0];
   version.textContent=release??'';version.hidden=!release;
  }
  // HUD feedback is presentation-only. Animate only a changed value, not every tick.
  function hudValue(id,value){const e=$(id),text=String(value);if(e.textContent===text)return;e.textContent=text;if(animate()&&typeof e.animate==='function'){for(const anim of e.getAnimations?.()||[])anim.cancel();e.animate([{transform:'translateY(3px)',opacity:.66},{transform:'translateY(0)',opacity:1}],{duration:200,easing:'ease-out'})}}
  function paintGuests(){const visitors=getVisitors(),stats=visitors.stats();hudValue('guest-count',stats.inside);paintInsights(stats);const t=visitors.transport?.stats();$('guest-entrance').textContent=visitors.network.roots.length?(t&&t.passengers?'Arrivals · '+t.parked+' parked cars':'Visitors arriving by road'):'Connect a path to the main gate';}
  function paintClock(){const state=getPark(),c=M.clock(state.minutes);const phase=S.daylight(state.minutes).phase;$('day').textContent=c.date+' · '+phase;$('time').textContent=c.time;const weather=M.weather.update(state,c);$('weather-status').textContent=M.weather.season(c.month).name+' · '+weather.name;const symbol=$('clock-symbol');if(symbol){symbol.setAttribute('href',phase==='Night'||phase==='Dusk'?'#i-moon':'#i-sun');symbol.dataset.phase=phase}hudValue('cash','$'+state.cash.toLocaleString('en-US'));for(const b of document.querySelectorAll('[data-speed]'))b.setAttribute('aria-pressed',String(+b.dataset.speed===state.speed))}
  return {paintGuests,paintClock};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkHudDisplay;
