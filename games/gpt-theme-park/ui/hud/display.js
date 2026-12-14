'use strict';
const ParkHudDisplay=(()=>{
 function create({$,M,S,document,getPark,getVisitors,getRating=()=>null,animate,paintInsights,includeInsights=()=>false,onWeather=()=>{}}){
  // Read the loaded HTML release once, including when running offline.
  const version=$('perf-version');
  if(version){
   const release=document.querySelector?.('.title-footer .version')?.textContent?.match(/v\d+\.\d+\.\d+/)?.[0];
   version.textContent=release??'';version.hidden=!release;
  }
  // HUD feedback is presentation-only. Animate only a changed value, not every tick.
  function hudValue(id,value){const e=$(id),text=String(value);if(e.textContent===text)return;e.textContent=text;if(animate()&&typeof e.animate==='function'){for(const anim of e.getAnimations?.()||[])anim.cancel();e.animate([{transform:'translateY(3px)',opacity:.66},{transform:'translateY(0)',opacity:1}],{duration:200,easing:'ease-out'})}}
  let lastRating=null;
  function paintRating(rating){
   if(!rating||rating===lastRating)return;
   lastRating=rating;
   const node=$('park-rating');if(!node)return;
   $('park-rating-title').textContent=rating.title;
   $('park-rating-filled').textContent='★'.repeat(rating.stars);
   $('park-rating-empty').textContent='☆'.repeat(10-rating.stars);
   const summary=rating.provisional?'Park rating: New Park · awaiting visitor feedback ('+rating.completed+' completed visits, '+rating.evidence+' observations)':'Park rating: '+rating.stars+' of 10 stars · '+rating.title+' · '+rating.score+'/100';
   node.title=summary;node.setAttribute('aria-label',summary);
  }
  function paintGuests(){const visitors=getVisitors(),rating=getRating(),minutes=rating?getPark().minutes:0,ready=rating?.due(minutes)===true,stats=visitors.stats(ready,includeInsights());if(ready)rating.update(minutes,stats.ratingSample);paintRating(rating?.snapshot());hudValue('guest-count',stats.inside);paintInsights(stats);const t=visitors.transport?.stats();$('guest-entrance').textContent=visitors.network.roots.length?(t&&t.passengers?'Arrivals · '+t.parked+' parked cars':'Visitors arriving by road'):'Connect a path to the main gate';}
  function paintClock(){const state=getPark(),c=M.clock(state.minutes);const phase=S.daylight(state.minutes).phase;$('day').textContent=c.date+' · '+phase;$('time').textContent=c.time;const weather=M.weather.update(state,c);onWeather(weather);$('weather-status').textContent=M.weather.season(c.month).name+' · '+weather.name;const symbol=$('clock-symbol');if(symbol){symbol.setAttribute('href',weather.icon?'#'+weather.icon:phase==='Night'||phase==='Dusk'?'#i-moon':'#i-sun');symbol.dataset.phase=phase}const overlay=$('weather-overlay');if(overlay&&overlay.dataset.effect!==(weather.screenEffect??''))overlay.dataset.effect=weather.screenEffect??'';hudValue('cash','$'+state.cash.toLocaleString('en-US'));for(const b of document.querySelectorAll('[data-speed]'))b.setAttribute('aria-pressed',String(+b.dataset.speed===state.speed))}
  // The composition root supplies the same run flag as the simulation.
  let weatherRunning=null;
  function setWeatherRunning(run){
   const running=run===true;
   if(weatherRunning===running)return;
   weatherRunning=running;
   const overlay=$('weather-overlay');
   if(overlay)overlay.dataset.running=String(running);
  }
  return {paintGuests,paintClock,setWeatherRunning};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkHudDisplay;
