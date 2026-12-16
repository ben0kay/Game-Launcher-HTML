'use strict';
const ParkHudDisplay=(()=>{
 // FIN-UX-01: one presentation-only counter, using observed balance changes.
 const cashTiming=Object.freeze({batch:120,ramp:650,minimumHold:250,hold:1200,fade:300});
 const easeCash=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 const formatCash=value=>'$'+(Math.trunc(value)||0).toLocaleString('en-US');
 const formatCashDelta=(cents,sign,precise=false)=>(sign<0?'−':'+')+'$'+(Math.abs(cents)/100).toLocaleString('en-US',{minimumFractionDigits:precise?2:0,maximumFractionDigits:2});
 function createCashFeedback({render,animate=()=>true,now=()=>performance.now(),requestFrame=fn=>requestAnimationFrame(fn),cancelFrame=id=>cancelAnimationFrame(id)}){
  let owner=null,last=0,pending=0,queuedAt=0,active=null,frame=null,lastText='',lastSign=0,lastOpacity=-1;
  function draw(text='',sign=0,opacity=0){
   if(text===lastText&&sign===lastSign&&opacity===lastOpacity)return;
   lastText=text;lastSign=sign;lastOpacity=opacity;render(text,sign,opacity);
  }
  function schedule(){if(frame===null)frame=requestFrame(step);}
  function reset(){if(frame!==null)cancelFrame(frame);frame=null;owner=null;last=0;pending=0;queuedAt=0;active=null;draw();}
  function start(time){
   const amount=pending;pending=0;if(!amount)return;
   active={amount,start:time,duration:animate()?cashTiming.ramp:0};
  }
  function step(time){
   frame=null;
   if(active){
    const elapsed=Math.max(0,time-active.start),end=active.duration,after=elapsed-end;
    if(pending&&after>=cashTiming.minimumHold){start(time);}
    else if(after>=cashTiming.hold+(animate()?cashTiming.fade:0)){active=null;draw();}
   }
   if(!active&&pending&&time-queuedAt>=cashTiming.batch)start(time);
   if(active){
    const elapsed=Math.max(0,time-active.start),end=active.duration,after=elapsed-end;
    const sign=Math.sign(active.amount),precise=Math.abs(active.amount)%100!==0,quantum=precise?1:100;
    const progress=end?easeCash(elapsed/end):1;
    const magnitude=Math.min(Math.abs(active.amount),Math.round(Math.abs(active.amount)*progress/quantum)*quantum);
    const opacity=after>cashTiming.hold&&animate()?Math.max(0,1-(after-cashTiming.hold)/cashTiming.fade):1;
    draw(formatCashDelta(magnitude,sign,precise),sign,opacity);
   }
   if(active||pending)schedule();
  }
  function observe(park){
   const cents=Math.trunc(park.cash)*100;if(!Number.isSafeInteger(cents))return;
   if(owner!==park){reset();owner=park;last=cents;return;}
   const change=cents-last;last=cents;if(!change)return;
   if(!pending)queuedAt=now();pending+=change;if(pending||active)schedule();
  }
  return {observe,reset};
 }
 function create({$,M,S,document,getPark,getVisitors,getRating=()=>null,animate,paintInsights,includeInsights=()=>false,onWeather=()=>{}}){
  // Read the loaded HTML release once, including when running offline.
  const version=$('perf-version');
  if(version){
   const release=document.querySelector?.('.title-footer .version')?.textContent?.match(/v\d+\.\d+\.\d+/)?.[0];
   version.textContent=release??'';version.hidden=!release;
  }
  // HUD feedback is presentation-only. Animate only a changed value, not every tick.
  function hudValue(id,value){const e=$(id),text=String(value);if(e.textContent===text)return;e.textContent=text;if(animate()&&typeof e.animate==='function'){for(const anim of e.getAnimations?.()||[])anim.cancel();e.animate([{transform:'translateY(3px)',opacity:.66},{transform:'translateY(0)',opacity:1}],{duration:200,easing:'ease-out'})}}
  const cashNode=$('cash'),deltaNode=$('cash-delta');
  const cashFeedback=deltaNode?createCashFeedback({animate,render(text,sign,opacity){
   if(deltaNode.textContent!==text)deltaNode.textContent=text;
   deltaNode.hidden=!text;
   deltaNode.dataset.sign=sign<0?'negative':'positive';
   deltaNode.style.opacity=String(opacity);
  }}):null;
  function paintCash(state){
   const text=formatCash(state.cash);
   if(cashNode.textContent!==text)cashNode.textContent=text;
   cashFeedback?.observe(state);
  }
  const resetCashFeedback=()=>cashFeedback?.reset();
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
  function paintClock(){const state=getPark(),c=M.clock(state.minutes);const phase=S.daylight(state.minutes).phase;$('day').textContent=c.date+' · '+phase;$('time').textContent=c.time;const weather=M.weather.update(state,c);onWeather(weather);$('weather-status').textContent=M.weather.season(c.month).name+' · '+weather.name;const symbol=$('clock-symbol');if(symbol){symbol.setAttribute('href',weather.icon?'#'+weather.icon:phase==='Night'||phase==='Dusk'?'#i-moon':'#i-sun');symbol.dataset.phase=phase}const overlay=$('weather-overlay');if(overlay&&overlay.dataset.effect!==(weather.screenEffect??''))overlay.dataset.effect=weather.screenEffect??'';paintCash(state);for(const b of document.querySelectorAll('[data-speed]'))b.setAttribute('aria-pressed',String(+b.dataset.speed===state.speed))}
  // The composition root supplies the same run flag as the simulation.
  let weatherRunning=null;
  function setWeatherRunning(run){
   const running=run===true;
   if(weatherRunning===running)return;
   weatherRunning=running;
   const overlay=$('weather-overlay');
   if(overlay)overlay.dataset.running=String(running);
  }
  return {paintGuests,paintClock,setWeatherRunning,resetCashFeedback};
 }
 return {create,createCashFeedback,easeCash,cashTiming,formatCash};
})();
if(typeof module!=='undefined')module.exports=ParkHudDisplay;
