'use strict';
const WorldNewsMap=(()=>{
 const $=id=>document.getElementById(id), NS='http://www.w3.org/2000/svg';
 let countries=[],index=[],data=[],country=null,zoom=1,center=[500,230],coverage=null,region='All',hours=72,loaded=false,loading=false,failed=false,drag=null,dragged=false;
 let profileData={},profileSearch='';
 let mode='news',catalog={},countryIndex={},localData=null,localError='',localLoading=false,localKey=0,eventData=null,eventError='',eventLoading=false,eventKey=0,eventSelected=null;
 const create=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
 function svg(tag,attrs){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e}
 function clampCenter(){const w=1000/zoom,h=460/zoom;center=[Math.min(1000-w/2,Math.max(w/2,center[0])),Math.min(460-h/2,Math.max(h/2,center[1]))]}
 function view(){clampCenter();const w=1000/zoom,h=460/zoom;$('world-svg').setAttribute('viewBox',[center[0]-w/2,center[1]-h/2,w,h].join(' '));$('map-zoom-out').disabled=zoom<=1;$('map-zoom-in').disabled=zoom>=4;$('world-svg').classList.toggle('zoomed',zoom>1)}
 function choose(id){if(mode!=='news')return;country=id||null;profileSearch='';$('map-country').value=country||'';localData=null;localError='';localLoading=!!(country&&catalog[country]);draw();loadCountry()}
 function showRegion(){region=$('map-region').value;country=null;localData=null;localKey++;zoom=1;center=[500,230];draw()}
 function selection(){return countries.filter(c=>region==='All'||c.region===region)}
 function count(c){return coverage?.byCountry.get(c.id)?.length||0}
 function ranked(){return selection().filter(c=>count(c)>0||catalog[c.id]).sort((a,b)=>count(b)-count(a)||a.name.localeCompare(b.name))}
 function reportLink(a){const l=create('a',a.title);try{const u=new URL(a.url);if(!['http:','https:'].includes(u.protocol))return create('span',a.title);l.href=u.href}catch{return create('span',a.title)}l.target='_blank';l.rel='noopener noreferrer';return l}
 function renderList(){if(mode!=='news'){renderEvents();return}const out=$('map-reports');out.replaceChildren();const selected=countries.find(c=>c.id===country);$('map-selection').textContent=selected?selected.name+' · intelligence profile':'Top news locations';$('map-clear').hidden=!selected;
 if(selected){
  const p=profileData[selected.id]||{},head=create('div',undefined,'country-profile'),title=create('div',undefined,'country-profile-head');
  title.append(create('span',p.flag||'◉','country-flag'),create('strong',selected.name));head.append(title,create('p',[selected.region,p.subregion].filter(Boolean).join(' · '),'map-meta'));
  const facts=create('div',undefined,'country-facts');
  const fact=(label,value)=>{const item=create('div');item.append(create('small',label),create('strong',value===null||value===undefined||value===''?'Not available':String(value)));facts.append(item)};
  fact('Capital',(p.capital||[]).join(', '));fact('Population'+(p.populationYear?' ('+p.populationYear+')':''),Number.isFinite(p.population)?p.population.toLocaleString():null);
  fact('Currency',(p.currencies||[]).map(x=>x.code).join(' / '));fact('Area',Number.isFinite(p.area)?p.area.toLocaleString()+' km²':null);
  let localTime=null;if(p.timezone)try{localTime=new Intl.DateTimeFormat(undefined,{timeZone:p.timezone,hour:'2-digit',minute:'2-digit',timeZoneName:'short'}).format(new Date())}catch{}
  fact('Capital / reference time',localTime);fact('Languages',(p.languages||[]).slice(0,4).join(', '));head.append(facts);
  head.append(create('p','Reference data: Natural Earth (dated population estimates), countries dataset and IANA time zones.','map-disclaimer'));
  if(selected.id==='CAN'){const a=create('a','Open GTA Local →','country-local-link');a.href='news-local.html';head.append(a)}
  out.append(head);
  const query=create('input');query.type='search';query.placeholder='Search this country’s news';query.value=profileSearch;query.setAttribute('aria-label','Search country headlines');query.className='country-search';
  query.oninput=()=>{profileSearch=query.value;renderList();const next=out.querySelector('.country-search');next?.focus();try{next?.setSelectionRange(profileSearch.length,profileSearch.length)}catch{}};
  out.append(query);
  const matches=a=>!profileSearch||[a.title,a.source].join(' ').toLowerCase().includes(profileSearch.toLowerCase());
  const articles=(coverage?.byCountry.get(selected.id)||[]).filter(matches);
  const domestic=create('h4','National news','map-subtitle');out.append(domestic);
  if(catalog[selected.id]){
    if(localLoading)out.append(create('p','Loading national outlets…','map-disclaimer'));
    if(localError)out.append(create('p',localError,'map-disclaimer'));
    if(localData?.country===selected.id){
      const online=(localData.feeds||[]).filter(x=>x.ok).length,total=(localData.feeds||[]).length;
      const stale=localData.clientStale||Date.now()-Date.parse(localData.generatedAt)>45*60000;
      out.append(create('p',online+'/'+total+' feeds online · collected '+new Date(localData.generatedAt).toLocaleString()+(stale?' · stale snapshot':''),'map-disclaimer'));
      for(const a of (localData.articles||[]).filter(matches).slice(0,35)){const row=create('div',undefined,'map-report');row.append(create('div',a.source+' · '+(a.language||'en').toUpperCase()+' · '+(a.publishedAt?new Date(a.publishedAt).toLocaleString():'Time unavailable'),'map-meta'),reportLink(a));out.append(row)}
      if(!(localData.articles||[]).filter(matches).length)out.append(create('p','No national reports match these filters.','map-disclaimer'));
      for(const s of (localData.feeds||[]).filter(x=>!x.ok))out.append(create('p',s.name+': '+(s.error||'Unavailable'),'map-disclaimer'));
    }
    const links=create('div',undefined,'map-outlet-links');for(const s of catalog[selected.id])links.append(reportLink({url:s.website,title:s.name+' ↗'}));out.append(links);
  }else out.append(create('p','Dedicated national outlets not configured yet. International mentions below.','map-disclaimer'));
  out.append(create('h4','International coverage · '+articles.length+' mentions','map-subtitle'));
  const note=create('p','Country mentioned in headline; not necessarily the event location.','map-disclaimer');out.append(note);
  for(const a of articles.slice(0,35)){const row=create('div',undefined,'map-report');row.append(create('div',a.source+' · '+new Date(a.publishedAt).toLocaleString(),'map-meta'),reportLink(a));out.append(row)}
  if(articles.length>35)out.append(create('p','Showing 35 of '+articles.length+' matching reports.','map-disclaimer'));
  if(!articles.length)out.append(create('p','No matching headline mentions in this time range.','map-disclaimer'));
 }else{
  for(const c of ranked().slice(0,20)){const b=create('button',undefined,'map-rank');b.type='button';b.append(create('span',c.name+(catalog[c.id]?' · local':'')),create('strong',String(count(c))));b.onclick=()=>choose(c.id);out.append(b)}
  if(!ranked().length)out.append(create('p','No country mentions match these filters.','map-disclaimer'));
 }}
 function draw(){if(!loaded)return;if(mode!=='news'){drawEventMap();return}coverage=geoCoverage(data,index,hours);const allowed=selection(), ids=new Set(allowed.map(c=>c.id));if(country&&!ids.has(country))country=null;
 const mapped=coverage.eligible.filter(a=>coverage.mapped.has(a.url)).length;
 $('map-stat').textContent=mapped+' / '+coverage.eligible.length+' reports mention a mapped country · '+selection().filter(c=>count(c)>0).length+' locations with mentions · '+selection().filter(c=>catalog[c.id]).length+' national feeds'+(region==='All'?'':' in '+region);
 const options=$('map-country');options.replaceChildren();const any=create('option','All locations');any.value='';options.append(any);for(const c of allowed.slice().sort((a,b)=>a.name.localeCompare(b.name))){const o=create('option',c.name+' ('+count(c)+' mentions'+(catalog[c.id]?', national':'')+')');o.value=c.id;options.append(o)}options.value=country||'';
 const land=$('world-land'), pins=$('world-pins');land.replaceChildren();pins.replaceChildren();const peak=Math.max(1,...allowed.map(count));
 for(const c of countries){if(!c.path)continue;const n=count(c), on=ids.has(c.id), path=svg('path',{d:c.path,fill:!on?'#15212c':c.id===country?'#76b9ae':n?'#285d66':'#203649',stroke:'#0e202d','stroke-width':.6,'fill-rule':'evenodd','vector-effect':'non-scaling-stroke'});if(on){path.classList.add('map-land');path.addEventListener('click',()=>{if(!dragged)choose(c.id)});path.append(svg('title',{}));path.lastChild.textContent=c.name+' · '+n+' mentions'}land.append(path)}
 for(const c of allowed.filter(c=>count(c)>0||c.id===country||catalog[c.id]).sort((a,b)=>count(b)-count(a))){const n=count(c), r=n?4+Math.sqrt(n/peak)*11:3.5, [x,y]=c.point;const g=svg('g',{transform:'translate('+x+' '+y+')',class:'map-pin'+(c.id===country?' selected':''),role:'button',tabindex:'0','aria-label':c.name+', '+n+' reports'});g.append(svg('circle',{r:r+3,fill:'#91e9d4',opacity:.15}),svg('circle',{r,fill:c.id===country?'#f3cc87':n?'#83dfc8':'#7898cf',stroke:'#0b222e','stroke-width':1.3}));if(n){const t=svg('text',{'text-anchor':'middle','dominant-baseline':'central',fill:'#102631','font-size':Math.max(6,Math.min(11,r)), 'font-weight':800});t.textContent=n;g.append(t)}g.onclick=()=>{if(!dragged)choose(c.id)};g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(c.id);$('map-country').focus()}};const title=svg('title',{});title.textContent=c.name+' · '+n+' reports';g.append(title);pins.append(g)}
 renderList();view();
 }
 async function open(){if(loaded||loading)return;loading=true;failed=false;$('map-stat').textContent='Loading map boundaries…';try{const res=await fetch('news/world-map.json?v=5');if(!res.ok)throw Error('Map file unavailable');countries=await res.json();try{const p=await fetch('news/country-profiles.json?v=1');if(p.ok)profileData=(await p.json()).profiles||{}}catch{}try{const cr=await fetch('news/country-sources.json?v=6');if(cr.ok)catalog=await cr.json()}catch{}if(!Array.isArray(countries)||!countries.length)throw Error('Invalid map');index=geoIndex(countries);loaded=true;for(const name of [...new Set(countries.map(c=>c.region))].sort()){const o=create('option',name);o.value=name;$('map-region').append(o)}draw()}catch{failed=true;$('map-stat').textContent='Map unavailable. Close and reopen the map to retry.'}finally{loading=false}}
 function update(articles){data=articles;if(loaded&&!$('map-panel').hidden){draw();if(mode==='news'&&country&&!localLoading)loadCountry();if(mode!=='news'&&!eventLoading)loadEvents()}}
 async function loadCountry(force=false){
  const id=country,key=++localKey;
  if(mode!=='news'||!id||!catalog[id])return;
  localLoading=!localData;localError='';if(localLoading)renderList();
  try{const d=await MapData.load('country-'+id,force);if(key!==localKey||mode!=='news'||country!==id)return;localData=d}
  catch{if(key!==localKey||mode!=='news'||country!==id)return;localError='National feed snapshot unavailable. Use the publisher links below.'}
  finally{if(key===localKey&&mode==='news'&&country===id){localLoading=false;renderList()}}
 }
 function changeMode(next){
  if(next===mode)return;mode=next;country=null;localData=null;localKey++;eventSelected=null;eventData=null;eventError='';eventKey++;eventLoading=false;zoom=1;center=[500,230];
  for(const b of document.querySelectorAll('[data-map-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mapMode===mode));
  $('news-map-controls').hidden=mode!=='news';$('event-map-controls').hidden=mode==='news';$('map-news-note').hidden=mode!=='news';$('map-event-note').hidden=mode==='news';$('magnitude-control').hidden=mode!=='earthquakes';
  $('event-hours').querySelector('[value="720"]').disabled=mode==='earthquakes';$('event-hours').value=mode==='wildfires'?'720':'168';
  $('map-legend').textContent=mode==='news'?'Teal: country mentions · blue: dedicated national outlets':mode==='earthquakes'?'Amber circles: earthquake magnitude (USGS)':'Orange markers: latest reported wildfire points (NASA EONET)';
  draw();if(mode!=='news')loadEvents();
 }
 async function loadEvents(force=false){
  if(mode==='news')return;const key=++eventKey,kind=mode;eventLoading=!eventData;eventError='';if(eventLoading)draw();
  try{const d=await MapData.load(kind,force);if(key!==eventKey||mode!==kind)return;eventData=d}
  catch{if(key!==eventKey||mode!==kind)return;eventError='Dataset unavailable. Try refresh or check the next collection.'}
  finally{if(key===eventKey&&mode===kind){eventLoading=false;draw()}}
 }
 function events(){
  const h=Number($('event-hours').value),min=Number($('map-mag').value),cutoff=Date.now()-h*3600000;
  return (eventData?.events||[]).filter(e=>Number.isFinite(e.lon)&&Number.isFinite(e.lat)&&Date.parse(e.time)>=cutoff&&(mode!=='earthquakes'||e.magnitude>=min)).sort((a,b)=>Date.parse(b.time)-Date.parse(a.time))
 }
 function drawEventMap(){
  const land=$('world-land'),pins=$('world-pins');land.replaceChildren();pins.replaceChildren();
  for(const c of countries){if(c.path)land.append(svg('path',{d:c.path,fill:'#203649',stroke:'#0e202d','stroke-width':.6,'fill-rule':'evenodd','vector-effect':'non-scaling-stroke'}))}
  const list=events(), color=mode==='earthquakes'?'#f2c36b':'#fa8055';
  const status=eventLoading?'Loading dataset…':eventError||(!eventData?'Awaiting collection':(eventData.ok?'':'Feed unavailable · showing last available data · ')+((eventData.clientStale||Date.now()-Date.parse(eventData.lastSuccess)>45*60000)?'Stale · ':'')+list.length+' '+(mode==='earthquakes'?'earthquakes':'reported wildfire events')+' · '+(eventData.lastSuccess?'collected '+new Date(eventData.lastSuccess).toLocaleString():'no successful collection'));
  $('map-stat').textContent=status;
  for(const e of list.slice().sort((a,b)=>(b.magnitude||0)-(a.magnitude||0))){
   if(e.lat>85||e.lat< -70)continue;const x=(e.lon+180)/360*1000,y=(85-e.lat)/155*460,r=mode==='earthquakes'?Math.max(2.5,Math.min(12,2+(e.magnitude-2.5)*2)):4.5;
   const g=svg('g',{transform:'translate('+x+' '+y+')',class:'map-pin',role:'button',tabindex:'0','aria-label':e.title});
   g.append(svg('circle',{r:r+3,fill:color,opacity:.14}),svg('circle',{r,fill:e.id===eventSelected?'#fff':color,stroke:'#0b1825','stroke-width':.8,opacity:.9}));
   const t=svg('title',{});t.textContent=e.title+(mode==='earthquakes'?' · M'+e.magnitude:'');g.append(t);
   const pick=()=>{eventSelected=e.id;drawEventMap()};g.onclick=()=>{if(!dragged)pick()};g.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();pick();$('map-clear').focus()}};pins.append(g)
  }
  renderEvents();view()
 }
 function renderEvents(){
  const out=$('map-reports');out.replaceChildren();const list=events(),item=list.find(e=>e.id===eventSelected);
  $('map-selection').textContent=item?item.title:mode==='earthquakes'?'Recent earthquakes':'Reported wildfires';$('map-clear').hidden=!item;
  if(item){
    const p=create('p',(mode==='earthquakes'?'Magnitude '+item.magnitude+(item.magType?' '+item.magType:'')+' · depth '+item.depth+' km · ':'')+item.lat.toFixed(2)+'°, '+item.lon.toFixed(2)+'°','map-disclaimer');out.append(p,create('p','Reported '+new Date(item.time).toLocaleString(),'map-meta'));
    if(item.url)out.append(reportLink({url:item.url,title:'Official event record ↗'}));
    for(const s of (item.links||[]))out.append(reportLink({url:s.url,title:(s.id||'Source')+' ↗'}));
    return
  }
  if(!list.length)out.append(create('p',eventLoading?'Loading events…':'No events in this filter or dataset unavailable.','map-disclaimer'));
  for(const e of list.slice(0,60)){const b=create('button',undefined,'map-event-row');b.type='button';b.append(create('strong',mode==='earthquakes'?'M '+e.magnitude+' · '+e.title:e.title),create('span',new Date(e.time).toLocaleString(),'map-meta'));b.onclick=()=>{eventSelected=e.id;drawEventMap()};out.append(b)}
  if(list.length>60)out.append(create('p','Showing 60 of '+list.length+' events; all available points appear on map.','map-disclaimer'));
 }
 function init(){
 $('map-toggle').onclick=()=>{const panel=$('map-panel'),show=panel.hidden;panel.hidden=!show;$('map-toggle').setAttribute('aria-expanded',String(show));$('map-toggle').textContent=show?'Hide world map':'Open world map';if(show){open();draw();if(mode==='news'&&country)loadCountry();if(mode!=='news')loadEvents()}};
 $('map-region').onchange=showRegion;$('map-hours').onchange=()=>{hours=Number($('map-hours').value);draw()};$('map-country').onchange=()=>choose($('map-country').value);$('map-clear').onclick=()=>{if(mode==='news')choose(null);else{eventSelected=null;drawEventMap()}};for(const b of document.querySelectorAll('[data-map-mode]'))b.onclick=()=>changeMode(b.dataset.mapMode);$('event-hours').onchange=$('map-mag').onchange=()=>{eventSelected=null;draw()};$('map-refresh').onclick=()=>{if(mode==='news'){if(country)loadCountry(true);else $('refresh').click()}else loadEvents(true)};
 $('map-zoom-in').onclick=()=>{zoom=Math.min(4,zoom*1.5);view()};$('map-zoom-out').onclick=()=>{zoom=Math.max(1,zoom/1.5);view()};$('map-reset').onclick=()=>{zoom=1;center=[500,230];view()};
 const el=$('world-svg');el.addEventListener('pointerdown',e=>{dragged=false;if(zoom===1||e.button!==0)return;drag={x:e.clientX,y:e.clientY,c:[...center],id:e.pointerId}});el.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5){dragged=true;el.setPointerCapture(e.pointerId);const rect=el.getBoundingClientRect(),scale=Math.min(rect.width/(1000/zoom),rect.height/(460/zoom));center=[drag.c[0]-dx/scale,drag.c[1]-dy/scale];view()}});for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,()=>{drag=null});el.addEventListener('pointerleave',()=>{if(!dragged)drag=null});
 }
 return {init,update};
})();
