'use strict';
const WorldNewsMap=(()=>{
 const $=id=>document.getElementById(id), NS='http://www.w3.org/2000/svg';
 let countries=[],index=[],data=[],country=null,zoom=1,center=[500,230],coverage=null,region='All',hours=72,loaded=false,loading=false,failed=false,drag=null,dragged=false;
 let registry={},atlas=null,healthToken=0,clusterItems=null;
 let displayStyle='both';try{const stored=localStorage.getItem('news-map-display-v1');if(['markers','heat','both'].includes(stored))displayStyle=stored}catch{}
 const showHeat=()=>displayStyle!=='markers',showMarkers=()=>displayStyle!=='heat';
 function clearHeat(){ $('world-heat').replaceChildren();$('world-heat-borders').style.display='none'; }
 function setStyle(next){displayStyle=next;try{localStorage.setItem('news-map-display-v1',next)}catch{}syncStyle();draw()}
 function syncStyle(){for(const b of document.querySelectorAll('[data-map-style]'))b.setAttribute('aria-pressed',String(b.dataset.mapStyle===displayStyle));$('map-display-bar').hidden=mode==='satellite'}
 let profileData={},profileSearch='';
 let mode='news',catalog={},countryIndex={},localData=null,localError='',localLoading=false,localKey=0,eventData=null,eventError='',eventLoading=false,eventKey=0,eventSelected=null;
 const create=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
 function svg(tag,attrs){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e}
 function clampCenter(){const w=1000/zoom,h=460/zoom;center=[Math.min(1000-w/2,Math.max(w/2,center[0])),Math.min(460-h/2,Math.max(h/2,center[1]))]}
 function view(){clampCenter();const w=1000/zoom,h=460/zoom;$('world-svg').setAttribute('viewBox',[center[0]-w/2,center[1]-h/2,w,h].join(' '));$('map-zoom-out').disabled=zoom<=1;$('map-zoom-in').disabled=zoom>=8;$('world-svg').classList.toggle('zoomed',zoom>1);$('world-svg').classList.toggle('detail-zoom',zoom>=2.25)}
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
 function draw(){if(!loaded)return;if(mode!=='news'){drawEventMap();return}clearHeat();coverage=geoCoverage(data,index,hours);const allowed=selection(), ids=new Set(allowed.map(c=>c.id));if(country&&!ids.has(country))country=null;
 const mapped=coverage.eligible.filter(a=>coverage.mapped.has(a.url)).length;
 $('map-stat').textContent=mapped+' / '+coverage.eligible.length+' reports mention a mapped country · '+selection().filter(c=>count(c)>0).length+' locations with mentions · '+selection().filter(c=>catalog[c.id]).length+' national feeds'+(region==='All'?'':' in '+region);
 const options=$('map-country');options.replaceChildren();const any=create('option','All locations');any.value='';options.append(any);for(const c of allowed.slice().sort((a,b)=>a.name.localeCompare(b.name))){const o=create('option',c.name+' ('+count(c)+' mentions'+(catalog[c.id]?', national':'')+')');o.value=c.id;options.append(o)}options.value=country||'';
 const land=$('world-land'), pins=$('world-pins');land.replaceChildren();pins.replaceChildren();$('world-event-geometry').replaceChildren();const peak=Math.max(1,...allowed.map(count));
 for(const c of countries){if(!c.path)continue;const n=count(c), on=ids.has(c.id), path=svg('path',{d:c.path,fill:!on?'#15212c':c.id===country?'#76b9ae':n&&showHeat()?'rgb('+MapHeat.gradient(Math.sqrt(n/peak),[[0,'#284951'],[.35,'#367f83'],[.7,'#58b7a5'],[1,'#a2e7b9']]).join(',')+')':'url(#land-gradient)',stroke:'#779099','stroke-opacity':.48,'stroke-width':.48,'fill-rule':'evenodd','vector-effect':'non-scaling-stroke'});if(on){path.classList.add('map-land');path.addEventListener('click',()=>{if(!dragged)choose(c.id)});path.append(svg('title',{}));path.lastChild.textContent=c.name+' · '+n+' mentions'}land.append(path)}
 for(const c of allowed.filter(c=>c.id===country||(showMarkers()&&(count(c)>0||catalog[c.id]))).sort((a,b)=>count(b)-count(a))){const n=count(c), r=n?4+Math.sqrt(n/peak)*11:3.5, [x,y]=c.point;const g=svg('g',{transform:'translate('+x+' '+y+')',class:'map-pin'+(c.id===country?' selected':''),role:'button',tabindex:'0','aria-label':c.name+', '+n+' reports'});g.append(svg('circle',{r:r+3,fill:'#91e9d4',opacity:.15}),svg('circle',{r,fill:c.id===country?'#f3cc87':n?'#83dfc8':'#7898cf',stroke:'#0b222e','stroke-width':1.3}));if(n){const t=svg('text',{'text-anchor':'middle','dominant-baseline':'central',fill:'#102631','font-size':Math.max(6,Math.min(11,r)), 'font-weight':800});t.textContent=n;g.append(t)}g.onclick=()=>{if(!dragged)choose(c.id)};g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(c.id);$('map-country').focus()}};const title=svg('title',{});title.textContent=c.name+' · '+n+' reports';g.append(title);pins.append(g)}
 $('map-legend').textContent='News coverage · '+(showHeat()?'country shade = relative report mentions':'')+(showMarkers()?(showHeat()?' · ':'')+'teal: mentions, blue: national outlets':'')+' · not a severity measure';renderList();view();
 }
 async function open(){if(loaded||loading)return;loading=true;failed=false;$('map-stat').textContent='Loading map boundaries…';try{const res=await fetch('news/world-map.json?v=8');if(!res.ok)throw Error('Map file unavailable');countries=await res.json();const [lr,ar]=await Promise.allSettled([fetch('news/layer-registry.json?v=8').then(r=>{if(!r.ok)throw Error('Registry unavailable');return r.json()}),fetch('news/map-atlas.json?v=8').then(r=>r.json())]);if(lr.status==='fulfilled')registry=Object.fromEntries(lr.value.map(x=>[x.id,x]));if(ar.status==='fulfilled')atlas=ar.value;renderAtlas();try{const p=await fetch('news/country-profiles.json?v=1');if(p.ok)profileData=(await p.json()).profiles||{}}catch{}try{const cr=await fetch('news/country-sources.json?v=6');if(cr.ok)catalog=await cr.json()}catch{}if(!Array.isArray(countries)||!countries.length)throw Error('Invalid map');index=geoIndex(countries);MapHeat.initLand(countries);loaded=true;for(const name of [...new Set(countries.map(c=>c.region))].sort()){const o=create('option',name);o.value=name;$('map-region').append(o)}draw()}catch{failed=true;$('map-stat').textContent='Map unavailable. Close and reopen the map to retry.'}finally{loading=false}}
 function update(articles){data=articles;if(loaded&&!$('map-panel').hidden){if(document.querySelector('.map-health')?.open)refreshHealth();draw();if(mode==='news'&&country&&!localLoading)loadCountry();if(mode!=='news'&&!eventLoading)loadEvents()}}
 async function loadCountry(force=false){
  const id=country,key=++localKey;
  if(mode!=='news'||!id||!catalog[id])return;
  localLoading=!localData;localError='';if(localLoading)renderList();
  try{const d=await MapData.load('country-'+id,force);if(key!==localKey||mode!=='news'||country!==id)return;localData=d}
  catch{if(key!==localKey||mode!=='news'||country!==id)return;localError='National feed snapshot unavailable. Use the publisher links below.'}
  finally{if(key===localKey&&mode==='news'&&country===id){localLoading=false;renderList()}}
 }
 function renderAtlas(){
  const g=$('world-atlas');g.replaceChildren();if(!atlas)return;
  for(const d of atlas.lakes)g.append(svg('path',{d,fill:'#102c40',stroke:'#42677c','stroke-width':.35,'fill-rule':'evenodd'}));
  for(const d of atlas.rivers)g.append(svg('path',{d,fill:'none',stroke:'#6291a1','stroke-width':.38,opacity:.65}));
  for(const a of atlas.labels){const t=svg('text',{x:a.point[0],y:a.point[1],class:'atlas-region','text-anchor':'middle'});t.textContent=a.name;g.append(t)}
  for(const c of atlas.cities){const [x,y]=c.point;const k=svg('g',{class:'atlas-city'+(c.pop>=6000000?' atlas-major':'')});k.append(svg('circle',{cx:x,cy:y,r:.95,fill:'#b8dbdf'}));const t=svg('text',{x:x+2,y:y-2});t.textContent=c.name;k.append(t);g.append(k)}
 }
 async function refreshHealth(force=false){
  const token=++healthToken,el=$('map-health-list');el.textContent='Checking collected snapshots…';
  const defs=[...Object.values(registry),{id:'world-weather',title:'City weather',provider:'Open-Meteo',minutes:60},{id:'world-air',title:'Air quality',provider:'Open-Meteo / CAMS',minutes:120}];if(!defs.length){el.textContent='Layer configuration unavailable.';return}
  let manifest=null;try{manifest=await MapData.load('layer-health',force)}catch{};
  const results=await Promise.allSettled(defs.map(async d=>manifest?.layers?.[d.id]||MapData.load(d.id,force)));
  if(token!==healthToken)return;el.replaceChildren();
  for(let i=0;i<defs.length;i++){const d=defs[i],r=results[i],v=r.status==='fulfilled'?r.value:null,age=Date.now()-Date.parse(v?.lastSuccess||''),ok=v?.ok&&!v.clientStale&&!manifest?.clientStale&&Number.isFinite(age)&&age<(d.minutes*2+20)*60000;
   const row=create('div',undefined,'map-health-row');row.append(create('strong',d.title+' · '+d.provider),create('span',!v?'Unavailable':ok?'Online':v.ok?'Stale':'Degraded',ok?'health-good':'health-bad'),create('small',(v?.lastSuccess?'Last success '+new Date(v.lastSuccess).toLocaleString():'No successful collection')+' · every '+d.minutes+' min'+(v?.count!=null?' · '+v.count.toLocaleString()+' records':'')+(v?.durationMs!=null?' · '+v.durationMs+' ms':'')+(v?.error?' · '+v.error:'')));el.append(row)}
 }
 function changeMode(next){
  if(next===mode)return;if(next!=='news'&&!registry[next]&&!EnvironmentMap.has(next)){$('map-stat').textContent='Layer configuration unavailable; reopen the map.';return}
  EnvironmentMap.deactivate();mode=next;syncStyle();country=null;localData=null;localKey++;eventSelected=null;clusterItems=null;eventData=null;eventError='';eventKey++;eventLoading=false;zoom=1;center=[500,230];
  for(const b of document.querySelectorAll('[data-map-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mapMode===mode));
  $('news-map-controls').hidden=mode!=='news';$('event-map-controls').hidden=mode==='news'||EnvironmentMap.has(mode);$('map-news-note').hidden=mode!=='news';$('map-event-note').hidden=mode==='news';$('magnitude-control').hidden=mode!=='earthquakes';$('severity-control').hidden=mode!=='disaster-alerts';
  const cfg=registry[mode];if(EnvironmentMap.has(mode)){$('map-legend').textContent='Loading environmental data…';$('map-event-note').textContent='Model estimates or dated imagery; not an emergency warning service.';EnvironmentMap.activate(mode,drawEventMap);drawEventMap();return}if(cfg){const sel=$('event-hours');sel.replaceChildren();for(const h of cfg.options){const opt=create('option',h===24?'Last 24 hours':'Last '+h/24+' days');opt.value=String(h);sel.append(opt)}sel.value=String(cfg.hours)}
  $('map-legend').textContent=mode==='news'?'Teal: country mentions · blue: dedicated national outlets':cfg.provider+' · '+cfg.note;
  $('map-event-note').textContent=cfg?cfg.note+' Informational only; not an emergency warning service. Boundaries: Natural Earth.':'';
  draw();if(mode!=='news')loadEvents();
 }
 async function loadEvents(force=false){
  if(mode==='news')return;if(EnvironmentMap.has(mode)){await EnvironmentMap.refresh(force);return}const key=++eventKey,kind=mode;eventLoading=!eventData;eventError='';if(eventLoading)draw();
  try{const d=await MapData.load(kind,force);if(key!==eventKey||mode!==kind)return;eventData=d}
  catch{if(key!==eventKey||mode!==kind)return;eventError='Dataset unavailable. Try refresh or check the next collection.'}
  finally{if(key===eventKey&&mode===kind){eventLoading=false;draw()}}
 }
 function events(){
  const h=Number($('event-hours').value),min=Number($('map-mag').value),severity=$('map-severity').value,cutoff=Date.now()-h*3600000;
  return (eventData?.events||[]).filter(e=>Number.isFinite(e.lon)&&Number.isFinite(e.lat)&&Date.parse(e.time)>=cutoff&&(mode!=='earthquakes'||e.magnitude>=min)&&(mode!=='disaster-alerts'||severity==='all'||e.severity===severity)).sort((a,b)=>Date.parse(b.time)-Date.parse(a.time))
 }
 const xy=(lon,lat)=>[(lon+180)/360*1000,(85-lat)/155*460];
 function linePath(coords,closed=false){let s='',prev=null;for(const p of coords){const [x,y]=xy(p[0],p[1]);s+=(prev===null||Math.abs(p[0]-prev)>180?'M':'L')+x.toFixed(2)+','+y.toFixed(2);prev=p[0]}return s+(closed?'Z':'')}
 function eventColor(e){return mode==='disaster-alerts'?({red:'#ff6d75',orange:'#ffb454',green:'#7bdab0'}[e.severity]||'#a7b2bf'):registry[mode]?.color||'#83dfc8'}
 function showGeometry(e,highlight=false){const out=$('world-event-geometry'),color=eventColor(e);if(e.geometry?.type==='MultiPolygon'){for(const poly of e.geometry.coordinates){out.append(svg('path',{d:poly.map(r=>linePath(r,true)).join(''),fill:color,'fill-opacity':highlight?.38:.25,stroke:color,'stroke-width':highlight?1.3:.8,'fill-rule':'evenodd'}))}}if(e.track?.length>1){out.append(svg('path',{d:linePath(e.track),stroke:color,'stroke-width':1.1,'stroke-dasharray':'3 2',fill:'none',opacity:.85}))}}
 function pick(e){eventSelected=e.id;clusterItems=null;drawEventMap()}
 function drawEventMap(){
  clearHeat();const cfg=registry[mode];if(!cfg&&!EnvironmentMap.has(mode))return;const land=$('world-land'),pins=$('world-pins');land.replaceChildren();pins.replaceChildren();$('world-event-geometry').replaceChildren();
  for(const c of countries){if(c.path)land.append(svg('path',{d:c.path,fill:'url(#land-gradient)',stroke:'#779099','stroke-opacity':.48,'stroke-width':.48,'fill-rule':'evenodd','vector-effect':'non-scaling-stroke'}))}
  if(EnvironmentMap.has(mode)){EnvironmentMap.draw({zoom,land,pins,geometry:$('world-event-geometry'),heat:$('world-heat'),borders:$('world-heat-borders'),showHeat:showHeat(),showMarkers:showMarkers(),xy});view();return}
  const list=events(),age=Date.now()-Date.parse(eventData?.lastSuccess||'');
  $('map-stat').textContent=eventLoading?'Loading '+cfg.provider+'…':eventError||(!eventData?'Awaiting collection':(eventData.ok?'':'Feed unavailable · last available data · ')+((eventData.clientStale||!Number.isFinite(age)||age>(cfg.minutes*2+20)*60000)?'Stale · ':'')+list.length.toLocaleString()+' '+cfg.unit+' · '+(eventData.lastSuccess?'collected '+new Date(eventData.lastSuccess).toLocaleString():'no successful collection'));
  const selected=list.find(e=>e.id===eventSelected);
  if(showHeat()){
   if(mode!=='disaster-alerts'){const key=[eventData?.generatedAt,eventData?.lastSuccess,$('event-hours').value,$('map-mag').value,list.length,list[0]?.id,list.at(-1)?.id].join('|');MapHeat.eventLayer($('world-heat'),mode,list,key)}
   $('world-heat-borders').style.display='';
   for(const e of list){if(e.geometry?.type==='MultiPolygon'||(mode==='storms'&&e.track?.length>1))showGeometry(e);else if(mode==='disaster-alerts'){const [x,y]=xy(e.lon,e.lat);const color=eventColor(e);$('world-event-geometry').append(svg('circle',{cx:x,cy:y,r:9,fill:color,'fill-opacity':.18,stroke:color,'stroke-opacity':.6,'stroke-width':.7}))}}
  }
  if(selected)showGeometry(selected,true);
  $('map-legend').textContent=cfg.provider+' · '+(showHeat()?(mode==='disaster-alerts'?'Provider severity shading; point halos are not affected-area boundaries.':mode==='fire-hotspots'?'Relative thermal-detection density (not fire boundaries or severity).':'Relative report/event density; supplied footprints/tracks where available (not forecast or risk).'):'Markers only; select a record for details.')+(showMarkers()&&showHeat()?' · markers shown':'');
  const buckets=new Map(),cell=13/zoom;
  for(const e of list){if(!showMarkers()&&e.id!==eventSelected)continue;if(e.lat>85||e.lat< -70)continue;const [x,y]=xy(e.lon,e.lat);const k=e.id===eventSelected?'selected':Math.floor(x/cell)+','+Math.floor(y/cell);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(e)}
  for(const group of buckets.values()){
   const e=group[0],n=group.length,[x,y]=xy(e.lon,e.lat),color=eventColor(e),r=(n>1?Math.min(12,5+Math.log2(n)):mode==='earthquakes'?Math.max(2.5,Math.min(12,2+(e.magnitude-2.5)*2)):mode==='fire-hotspots'?Math.min(7,2+Math.log2(e.count||1)):4.5)/Math.sqrt(zoom);
   const g=svg('g',{transform:'translate('+x+' '+y+')',class:'map-pin',role:'button',tabindex:'0','aria-label':n>1?n+' events':e.title});
   g.append(svg('circle',{r:r+3/Math.sqrt(zoom),fill:color,opacity:.16}),svg('circle',{r,fill:e.id===eventSelected?'#fff':color,stroke:'#0b1825','stroke-width':.7,opacity:.92}));
   if(n>1){const t=svg('text',{'text-anchor':'middle','dominant-baseline':'central','font-size':Math.max(3,8/Math.sqrt(zoom)),fill:'#132333','font-weight':800});t.textContent=n;g.append(t)}
   const title=svg('title',{});title.textContent=n>1?n+' nearby records':e.title;g.append(title);
   const action=()=>{if(n>1){clusterItems=group;eventSelected=null;if(zoom<8){zoom=Math.min(8,zoom*1.7);center=[x,y]}drawEventMap()}else pick(e)};
   g.onclick=()=>{if(!dragged)action()};g.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();action()}};pins.append(g)
  }
  renderEvents();view()
 }
 function renderEvents(){
  const out=$('map-reports');out.replaceChildren();const list=events(),item=list.find(e=>e.id===eventSelected),cfg=registry[mode];if(!cfg)return;
  $('map-selection').textContent=item?item.title:clusterItems?clusterItems.length+' nearby records':cfg.title;$('map-clear').hidden=!item&&!clusterItems;
  if(item){
   const detail=[item.kind,item.country,item.severity?'Alert level: '+item.severity:null,mode==='earthquakes'?'Magnitude '+item.magnitude+' · depth '+item.depth+' km':null,mode==='fire-hotspots'?item.count+' detections · maximum fire radiative power '+item.maxFrp.toFixed(1)+' MW':null,item.unit&&item.magnitude!=null?item.magnitude+' '+item.unit:null,item.closed?'Closed report':null].filter(Boolean).join(' · ');
   out.append(create('p',detail,'map-disclaimer'),create('p',(item.geometry?.type==='MultiPolygon'?'Footprint vertex: ':mode==='fire-hotspots'?'Grid centre: ':'Reported point: ')+item.lat.toFixed(2)+'°, '+item.lon.toFixed(2)+'°','map-meta'),create('p','Observation/report date '+new Date(item.time).toLocaleString(),'map-meta'));
   if(item.url)out.append(reportLink({url:item.url,title:'Official source ↗'}));for(const s of (item.links||[]))out.append(reportLink({url:s.url,title:(s.id||'Source')+' ↗'}));return
  }
  const shown=clusterItems?clusterItems.filter(e=>list.some(x=>x.id===e.id)):list;
  if(!shown.length)out.append(create('p',eventLoading?'Loading events…':'No matching reports in this dataset and time range.','map-disclaimer'));
  for(const e of shown.slice(0,80)){const b=create('button',undefined,'map-event-row');b.type='button';b.append(create('strong',(mode==='earthquakes'?'M '+e.magnitude+' · ':mode==='fire-hotspots'?e.count+' detections · ':e.severity?e.severity.toUpperCase()+' · ':'')+e.title),create('span',new Date(e.time).toLocaleString(),'map-meta'));b.onclick=()=>pick(e);out.append(b)}
  if(shown.length>80)out.append(create('p','Showing 80 of '+shown.length+' records; map includes available locations.','map-disclaimer'));
  out.append(reportLink({url:cfg.sourceUrl,title:cfg.provider+' ↗'}))
 }
 function init(){
 EnvironmentMap.init();syncStyle();for(const b of document.querySelectorAll('[data-map-style]'))b.onclick=()=>setStyle(b.dataset.mapStyle);
 document.querySelector('.map-health')?.addEventListener('toggle',e=>{if(e.target.open&&loaded)refreshHealth()});
 $('map-toggle').onclick=()=>{const panel=$('map-panel'),show=panel.hidden;panel.hidden=!show;$('map-toggle').setAttribute('aria-expanded',String(show));$('map-toggle').textContent=show?'Hide world map':'Open world map';if(show){open().then(refreshHealth);draw();if(mode==='news'&&country)loadCountry();if(mode!=='news')loadEvents()}};
 $('map-region').onchange=showRegion;$('map-hours').onchange=()=>{hours=Number($('map-hours').value);draw()};$('map-country').onchange=()=>choose($('map-country').value);$('map-clear').onclick=()=>{if(mode==='news')choose(null);else if(EnvironmentMap.has(mode))EnvironmentMap.clear();else{eventSelected=null;clusterItems=null;drawEventMap()}};for(const b of document.querySelectorAll('[data-map-mode]'))b.onclick=()=>changeMode(b.dataset.mapMode);$('event-hours').onchange=$('map-mag').onchange=$('map-severity').onchange=()=>{eventSelected=null;clusterItems=null;draw()};$('map-refresh').onclick=()=>{refreshHealth(true);if(mode==='news'){if(country)loadCountry(true);else $('refresh').click()}else loadEvents(true)};
 $('map-zoom-in').onclick=()=>{zoom=Math.min(8,zoom*1.5);if(mode!=='news')drawEventMap();else view()};$('map-zoom-out').onclick=()=>{zoom=Math.max(1,zoom/1.5);if(mode!=='news')drawEventMap();else view()};$('map-reset').onclick=()=>{zoom=1;center=[500,230];if(mode!=='news')drawEventMap();else view()};
 const el=$('world-svg');el.addEventListener('pointerdown',e=>{dragged=false;if(zoom===1||e.button!==0)return;drag={x:e.clientX,y:e.clientY,c:[...center],id:e.pointerId}});el.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5){dragged=true;el.setPointerCapture(e.pointerId);const rect=el.getBoundingClientRect(),scale=Math.min(rect.width/(1000/zoom),rect.height/(460/zoom));center=[drag.c[0]-dx/scale,drag.c[1]-dy/scale];view()}});for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,()=>{drag=null});el.addEventListener('pointerleave',()=>{if(!dragged)drag=null});
 }
 return {init,update};
})();
