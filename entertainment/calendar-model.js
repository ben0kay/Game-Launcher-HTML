'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.EntertainmentCalendarData=api})(typeof globalThis==='undefined'?this:globalThis,function(){
 const types=Object.freeze([{id:'cinema',label:'Cinema'},{id:'digital',label:'Digital'},{id:'premiere',label:'TV premiere'},{id:'season',label:'Season premiere'},{id:'episode',label:'Episode'}].map(Object.freeze));
 const movieSources=Object.freeze(['movie-upcoming','movie-digital','movie-now']),scheduleSources=Object.freeze(['tv-schedule','tv-calendar-schedule']),premiereSources=Object.freeze(['tv-calendar-premieres','tv-new']);
 const iso=s=>typeof s==='string'&&Number.isFinite(Date.parse(s));
 const day=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&iso(s)&&new Date(s).toISOString().slice(0,10)===s;
 const add=(s,n)=>new Date(Date.parse(s)+n*86400000).toISOString().slice(0,10);
 function today(now=new Date()){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day}
 const monthStart=s=>s.slice(0,7)+'-01',shiftMonth=(s,n)=>{const d=new Date(monthStart(s));d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,10)};
 const weekStart=s=>add(s,-((new Date(s).getUTCDay()+6)%7));
 function range(s,view){const start=view==='month'?monthStart(s):view==='week'?weekStart(s):s;return {start,end:view==='month'?add(shiftMonth(s,1),-1):add(start,view==='week'?6:29)}}
 function cells(s,view){const r=range(s,view),start=view==='month'?weekStart(r.start):r.start,end=view==='month'?add(weekStart(r.end),6):r.end;const out=[];for(let d=start;d<=end;d=add(d,1))out.push(d);return out}
 const validReleaseInfo=r=>!!(r&&['ok','stale'].includes(r.status)&&iso(r.updatedAt)&&Array.isArray(r.dates)&&r.dates.length<=60&&r.dates.every(x=>x&&day(x.date)&&[2,3,4].includes(x.type))&&new Set(r.dates.map(x=>x.type+':'+x.date)).size===r.dates.length);
 function events(s){
  const feeds=s?.feeds||{},out=new Map(),unknown=new Map(),movies=new Map(),tv=new Map();
  const rows=id=>feeds[id]?.items||[];
  const stale=id=>feeds[id]?.status!=='ok';
  function push(item,type,date,region,source,extra='',isStale=false,key=''){
   const id=item.id+':'+type+':'+(date||'unknown')+':'+key;
   const event={id,item,type,date:day(date)?date:null,region,provider:item.provider,source,extra,stale:isStale};
   const target=event.date?out:unknown,old=target.get(id);if(!old||old.stale&&!event.stale)target.set(id,event)
  }
  for(const id of movieSources)for(const x of rows(id)){const old=movies.get(x.id);if(!old||validReleaseInfo(x.releaseInfo)&&(!validReleaseInfo(old.item.releaseInfo)||old.item.releaseInfo.status==='stale'&&x.releaseInfo.status==='ok'))movies.set(x.id,{item:x,source:id})}
  for(const {item:x,source:id} of movies.values()){
   const info=x.releaseInfo;
   if(validReleaseInfo(info)&&info.dates.length){
    // Limited and general theatrical dates may coincide; show one cinema event per day.
    const seen=new Set();
    for(const d of [...info.dates].sort((a,b)=>a.date.localeCompare(b.date)||b.type-a.type)){const type=d.type===4?'digital':'cinema',key=type+':'+d.date;if(seen.has(key))continue;seen.add(key);push(x,type,d.date,'CA','TMDB Canadian release dates',d.type===2?'Limited theatrical':d.type===3?'Theatrical':'Digital release (not streaming availability)',info.status==='stale'||stale(id))}
   }else push(x,id==='movie-digital'?'digital':'cinema',null,'CA','TMDB Canadian list',validReleaseInfo(info)?'No dated Canadian cinema/digital release supplied':'Canadian date not verified',stale(id)||info?.status==='stale');
  }
  for(const id of premiereSources)for(const x of rows(id))push(x,'premiere',x.date,'global','TMDB first-air date','Series premiere',stale(id));
  for(const id of scheduleSources)for(const x of rows(id)){const type=x.number===1&&x.season===1?'premiere':x.number===1&&x.season>1?'season':'episode';push(x,type,x.date,'CA','TVmaze Canadian network schedule',x.season!=null&&x.number!=null?'S'+x.season+' E'+x.number:'',stale(id))}
  for(const [id,f] of Object.entries(feeds))if(id.startsWith('tv-'))for(const x of f?.items||[])if(x.provider==='tmdb'&&x.tvInfo?.next&&(!tv.has(x.id)||Date.parse(x.tvInfo.updatedAt)>Date.parse(tv.get(x.id).item.tvInfo.updatedAt)))tv.set(x.id,{item:x,source:id});
  for(const {item:x,source:id} of tv.values()){const ep=x.tvInfo.next,type=ep.number===1&&ep.season===1?'premiere':ep.number===1&&ep.season>1?'season':'episode';push(x,type,ep.date,'global','TMDB next listed episode', [ep.season!=null&&ep.number!=null?'S'+ep.season+' E'+ep.number:'',ep.title].filter(Boolean).join(' · '),stale(id))}
  const sort=(a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||a.item.title.localeCompare(b.item.title)||a.type.localeCompare(b.type);
  return {dated:[...out.values()].sort(sort),unknown:[...unknown.values()].sort(sort)};
 }
 function filter(rows,f={}){return rows.filter(e=>(!f.types||f.types.includes(e.type))&&(!f.region||f.region==='all'||e.region===f.region)&&(!f.provider||f.provider==='all'||e.provider===f.provider)&&(!f.genre||f.genre==='all'||e.item.genres.includes(f.genre)))}
 return Object.freeze({types,movieSources,scheduleSources,premiereSources,day,add,today,monthStart,shiftMonth,weekStart,range,cells,validReleaseInfo,events,filter});
});
