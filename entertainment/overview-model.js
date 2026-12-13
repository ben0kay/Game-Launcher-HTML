'use strict';
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./data-model.js'):root.EntertainmentData);if(typeof module==='object'&&module.exports)module.exports=api;else root.EntertainmentOverview=api})(typeof globalThis==='undefined'?this:globalThis,function(M){
 const views=Object.freeze(['all','movie','tv']);
 const kinds=mode=>mode==='all'?['movie','tv']:[mode];
 const isKind=(f,mode)=>kinds(mode).includes(f.kind);
 function unique(items){const seen=new Set();return items.filter(x=>{if(seen.has(x.id))return false;seen.add(x.id);return true})}
 function itemsFor(s,id){return s?.feeds?.[id]?.items||[]}
 function day(now){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));return Date.UTC(+p.year,+p.month-1,+p.day)}
 function recent(items,now,days=30){const today=day(now),min=today-(days-1)*86400000;return unique(items).filter(x=>{const n=Date.parse(x.date||'');return Number.isFinite(n)&&n>=min&&n<=today}).sort((a,b)=>b.date.localeCompare(a.date)||a.title.localeCompare(b.title))}
 function upcoming(items,now){const today=day(now);return items.filter(x=>!x.date||Date.parse(x.date)>=today).sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||a.title.localeCompare(b.title))}
 // Only episode schedule dates are filtered against today's date. Movie release
 // dates in regional TMDB lists can be original releases in another market.
 function shelves(s,mode,genre='all',now=new Date()){
  const sections=[];
  const feed=(id,label)=>{const f=M.feeds.find(x=>x.id===id);if(!isKind(f,mode))return;let items=itemsFor(s,id);if(id==='tv-schedule')items=upcoming(items,now);sections.push({id,kind:f.kind,label:label||f.label,scope:f.scope,sourceIds:[id],items:M.filter(items,genre)})};
  feed('movie-trending','Trending movies');feed('tv-trending','Trending TV shows');
  if(mode!=='tv'){
   sections.push({id:'recent-movies',kind:'movie',label:'Recently released movies',scope:'Last 30 days · original dates in collected TMDB titles',sourceIds:['movie-now','movie-trending'],items:M.filter(recent([...itemsFor(s,'movie-now'),...itemsFor(s,'movie-trending')],now),genre)});
   feed('movie-now','Now in cinemas');feed('movie-upcoming','Coming soon · Movies');
  }
  if(mode!=='movie'){
   sections.push({id:'recent-tv',kind:'tv',label:'New TV series',scope:'First aired in last 30 days · collected TMDB titles',sourceIds:['tv-trending','tv-popular'],items:M.filter(recent([...itemsFor(s,'tv-trending'),...itemsFor(s,'tv-popular')],now),genre)});
   feed('tv-popular','Popular TV shows');feed('tv-schedule','Upcoming TV episodes');
  }
  return sections;
 }
 function genres(s,mode){
  const all=unique(M.feeds.filter(f=>isKind(f,mode)).flatMap(f=>itemsFor(s,f.id)));
  const counts=new Map();for(const x of all)for(const g of new Set(x.genres))counts.set(g,(counts.get(g)||0)+1);
  return [{id:'all',label:'Overall',count:all.length},...[...counts].sort((a,b)=>a[0].localeCompare(b[0])).map(([id,count])=>({id,label:id,count}))];
 }
 function health(s,ids,now=new Date()){
  if(!s)return 'waiting';const sources=ids.map(id=>s.feeds[id]).filter(Boolean);if(!sources.length)return 'waiting';
  const good=d=>d.status==='ok'&&now-Date.parse(d.updatedAt)<=12*3600000;
  if(sources.every(good))return 'ok';if(sources.some(good))return 'partial';
  if(sources.some(d=>d.updatedAt))return 'stale';if(sources.every(d=>d.status==='unconfigured'))return 'unconfigured';return 'unavailable';
 }
 function summary(s,mode,genre,now){const feeds=M.feeds.filter(f=>isKind(f,mode));const items=unique(feeds.flatMap(f=>itemsFor(s,f.id)));const filtered=M.filter(items,genre);
 return {movies:filtered.filter(x=>x.kind==='movie').length,tv:filtered.filter(x=>x.kind==='tv'&&x.provider==='tmdb').length,episodes:filtered.filter(x=>x.provider==='tvmaze'&&upcoming([x],now).length).length,healthy:feeds.filter(f=>health(s,[f.id],now)==='ok').length,total:feeds.length};}
 return Object.freeze({views,shelves,genres,health,summary,recent,upcoming,unique});
});
