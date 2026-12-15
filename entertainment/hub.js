'use strict';
(function(){
 const M=window.EntertainmentData,O=window.EntertainmentOverview,C=window.EntertainmentCard,U=window.NexusUI,D=window.EntertainmentMovies,T=window.EntertainmentTV;
 const $=id=>document.getElementById(id),KEY='nexus-entertainment-snapshot-v1',URL=NexusURLs.data('entertainment','latest.json');
 let snapshot=null,mode='all',genre='all',layout='posters',busy=false,failed=false,fromCache=false,renderKey='',now=new Date(),checkedAt=null,unchanged=false,requestSequence=0;
 const limits=new Map(),initial=6,step=12;
 const charts=window.EntertainmentCharts.create(document,()=>render(true)),calendar=window.EntertainmentCalendar.create(document,()=>render(true));
 const changed=resetGenre=>{if(resetGenre)genre='all';limits.clear();render(true)};
 const movies=window.EntertainmentDiscoveryControls.create(document,changed),tv=window.EntertainmentDiscoveryControls.create(document,changed,{kind:'tv',model:T});
 const active=()=>mode==='movie'?{model:D,controls:movies}:mode==='tv'?{model:T,controls:tv}:null;
 const discoverySection=()=>{const a=active();return a?.model.section(snapshot,a.controls.state,genre,now)};
 const n=(tag,cls,text)=>U.element(tag,text,cls);
 function read(){try{const s=JSON.parse(localStorage.getItem(KEY));return M.valid(s)?s:null}catch{return null}}
 function write(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}}
 const stamp=s=>s?new Date(s).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}):'never';
 const healthLabel={ok:'Updated',partial:'Partial data',stale:'Stale data',unconfigured:'Setup required',unavailable:'Unavailable',waiting:'Awaiting collection'};
 function renderStatus(){
  const collection=snapshot?(fromCache?'Cached snapshot · ':'Last collection · ')+stamp(snapshot.generatedAt):'Awaiting first scheduled collection.';
  $('ent-status').textContent=collection+(busy?' · Refreshing…':failed?' · Refresh unavailable — retaining last available data':checkedAt?' · Checked '+stamp(checkedAt)+(unchanged?' (no newer collection)':''):'');
  $('ent-refresh').disabled=busy;
 }
 function renderGenres(){
  $('ent-genres').hidden=mode==='charts'||mode==='calendar';if(mode==='charts'||mode==='calendar')return;
  const a=active(),list=a?a.model.genres(snapshot,a.controls.state.category,now):O.genres(snapshot,mode);if(!list.some(g=>g.id===genre))genre='all';
  const holder=$('ent-genres'),focused=document.activeElement?.dataset?.genre,scroll=holder.scrollLeft;holder.replaceChildren();
  for(const g of list){const b=U.button(g.label,()=>{genre=g.id;limits.clear();render(true)},g.label+' · '+g.count+' collected entries');b.className='ent-button ent-chip';b.dataset.genre=g.id;b.setAttribute('aria-pressed',String(genre===g.id));if(g.id!=='all')b.append(n('span','ent-chip-count',String(g.count)));holder.append(b)}
  holder.scrollLeft=scroll;if(focused){const button=[...holder.children].find(b=>b.dataset.genre===focused);button?.focus({preventScroll:true})}
 }
 function renderSummary(){
  const s=O.summary(snapshot,mode,genre,now);
  const root=$('ent-summary');root.replaceChildren();const fields=[];
  const d=discoverySection();if(mode==='calendar'){const entries=window.EntertainmentCalendarData.events(snapshot);fields.push(['Dated releases',entries.dated.length],['Unscheduled / unverified',entries.unknown.length]);}else if(mode==='charts'){const all=M.allFeeds.filter(f=>f.ranked);fields.push(['TMDB ranked feeds',all.filter(f=>O.health(snapshot,[f.id],now)==='ok').length+' / '+all.length],['Netflix Canada',snapshot?.netflix?.status||'waiting']);}else if(d){fields.push([mode==='movie'?'Matching movies':tv.state.category==='tv-schedule'?'Matching episodes':'Matching series',d.items.length],['Collected in category',d.available]);if(mode==='tv'&&tv.state.category!=='tv-schedule')fields.push(['Upcoming episodes',s.episodes]);const ids=d.sourceIds;fields.push(['Fresh feeds',ids.filter(id=>O.health(snapshot,[id],now)==='ok').length+' / '+ids.length]);}else fields.push(['Movies',s.movies],['TV series',s.tv],['Upcoming episodes',s.episodes],['Fresh feeds',s.healthy+' / '+s.total]);
  for(const [label,value] of fields){const b=n('div','ent-stat');b.append(n('span','ent-eyebrow',label),n('strong','',snapshot?String(value):'—'));root.append(b)}
  const diag=$('ent-diagnostics-list');diag.replaceChildren();
  for(const f of (mode==='calendar'?M.allFeeds.filter(f=>['movie-now','movie-upcoming','movie-digital','tv-schedule','tv-calendar-schedule','tv-calendar-premieres','tv-new','tv-returning','tv-on-air','tv-trending'].includes(f.id)):active()?M.allFeeds.filter(f=>f.kind===mode):M.feeds)){const d=snapshot?.feeds?.[f.id],h=O.health(snapshot,[f.id],now),row=n('div','ent-diagnostic');row.append(n('strong','',f.label+' · '+(f.kind==='movie'?'Movies':'TV')),n('span','ent-meta',healthLabel[h]+(d?.updatedAt?' · '+stamp(d.updatedAt):'')+(d?.error?' · '+d.error:'')));diag.append(row)}
 }
 function emptyText(status,section){if(section.missing)return 'This new list will appear after the next collection.';if(section.id.endsWith('-discovery')&&section.available)return 'No titles match your filters. Try clearing filters or searching TMDB.';if(status==='unconfigured')return 'TMDB needs the repository API read token. TVmaze schedules work without it.';if(status==='waiting')return 'Awaiting the first published snapshot.';if(status==='unavailable')return 'This data source is currently unavailable.';if(status==='stale'&&!section.items.length)return 'No matching titles in the last available data.';return genre!=='all'?'No matching titles in this collected list.':'No titles in this collected list.'}
 function renderShelf(section){
  const box=n('section','ent-shelf');box.id='shelf-'+section.id;const head=n('div','ent-shelf-head'),title=n('div');
  title.append(n('h2','',section.label),n('p','ent-meta',section.scope));head.append(title);
  const status=O.health(snapshot,section.sourceIds,now),badge=n('span','ent-source',healthLabel[status]+' · '+section.items.length);badge.dataset.health=status;head.append(badge);box.append(head);
  if(!section.items.length){box.append(n('p','ent-empty',emptyText(status,section)));return box}
  const first=section.id.endsWith('-discovery')?24:initial,limit=limits.get(section.id)||first,grid=n('div','ent-posters'+(layout==='list'?' ent-list':''));
  const ranked=section.ranked??(M.feeds.find(f=>f.id===section.id)?.ranked===true);
  const dates=section.dates??(!ranked||section.id.startsWith('recent-'));
  for(const item of section.items.slice(0,limit))grid.append(C.card(item,{ranked,dates}));box.append(grid);
  if(section.items.length>first){
   const actions=n('div','ent-shelf-actions');
   if(section.items.length>limit){const b=U.button('Show more ('+(section.items.length-limit)+')',()=>{limits.set(section.id,limit+step);render(true,section.id)},'Show more '+section.label);b.className='ent-button';actions.append(b)}
   if(limit>first){const b=U.button('Show less',()=>{limits.delete(section.id);render(true,section.id)},'Show fewer '+section.label);b.className='ent-button';actions.append(b)}
   box.append(actions);
  }
  return box
 }
 function render(force=false,focusShelf=null){
  renderStatus();
  const key=[snapshot?.generatedAt,mode,genre,layout,now.toISOString().slice(0,13),JSON.stringify([...limits]),JSON.stringify(movies.state),JSON.stringify(tv.state),JSON.stringify(charts.state),JSON.stringify(calendar.state)].join('|');
  if(!force&&key===renderKey)return;
  movies.sync(snapshot,mode,now);tv.sync(snapshot,mode,now);charts.sync(mode);calendar.sync(snapshot,mode);$('ent-layout').hidden=mode==='charts'||mode==='calendar';renderGenres();renderSummary();
  U.setPressed([$ ('ent-all'),$('ent-movies'),$('ent-tv'),$('ent-charts'),$('ent-calendar')],$(mode==='all'?'ent-all':mode==='movie'?'ent-movies':mode==='tv'?'ent-tv':mode==='charts'?'ent-charts':'ent-calendar'));
  U.setPressed([$ ('ent-poster-view'),$('ent-list-view')],$(layout==='posters'?'ent-poster-view':'ent-list-view'));
  const root=$('ent-feeds');root.replaceChildren();if(mode==='charts')root.append(charts.render(snapshot,now));else if(mode==='calendar')root.append(calendar.render(snapshot,now));else for(const shelf of active()?[discoverySection()]:O.shelves(snapshot,mode,genre,now))root.append(renderShelf(shelf));
  renderKey=[snapshot?.generatedAt,mode,genre,layout,now.toISOString().slice(0,13),JSON.stringify([...limits]),JSON.stringify(movies.state),JSON.stringify(tv.state),JSON.stringify(charts.state),JSON.stringify(calendar.state)].join('|');
  if(focusShelf){const section=$('shelf-'+focusShelf);const next=section?.querySelector('button');if(next)next.focus({preventScroll:true});else section?.querySelector('a')?.focus({preventScroll:true})}
 }
 async function refresh(){if(busy)return;busy=true;renderStatus();try{
  // A unique URL bypasses upstream raw-GitHub CDN caching as well as the
  // browser cache. Refresh reads a published snapshot, never calls TMDB.
  const request=URL+'?refresh='+Date.now()+'-'+(++requestSequence);
  const r=await fetch(request,{cache:'no-store',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('unavailable');const s=await r.json();if(!M.valid(s))throw Error('invalid');if(snapshot&&Date.parse(s.generatedAt)<Date.parse(snapshot.generatedAt))throw Error('older snapshot');
  unchanged=!!snapshot&&s.generatedAt===snapshot.generatedAt;
  if(!unchanged){write(s);snapshot=s}checkedAt=new Date();failed=false;fromCache=false
 }catch{failed=true}finally{busy=false;now=new Date();render()}}
 function switchMode(next){if(mode===next)return;mode=next;genre='all';limits.clear();render(true)}
 function switchLayout(next){if(layout===next)return;layout=next;render(true)}
 $('ent-all').onclick=()=>switchMode('all');$('ent-movies').onclick=()=>switchMode('movie');$('ent-tv').onclick=()=>switchMode('tv');$('ent-charts').onclick=()=>switchMode('charts');$('ent-calendar').onclick=()=>switchMode('calendar');
 $('ent-poster-view').onclick=()=>switchLayout('posters');$('ent-list-view').onclick=()=>switchLayout('list');$('ent-refresh').onclick=refresh;
 snapshot=read();fromCache=!!snapshot;render(true);window.NexusPerformance.visibleTask(window,refresh,15*60*1000);
})();
