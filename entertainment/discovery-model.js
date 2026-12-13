'use strict';
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./data-model.js'):root.EntertainmentData,typeof module==='object'&&module.exports?require('./overview-model.js'):root.EntertainmentOverview);if(typeof module==='object'&&module.exports)module.exports=api;else root.EntertainmentDiscovery=api})(typeof globalThis==='undefined'?this:globalThis,function(M,O){
 const movieCategories=Object.freeze([{id:'all',label:'All movies'},{id:'movie-trending',label:'Trending'},{id:'movie-popular',label:'Popular'},{id:'movie-top-rated',label:'Top rated'},{id:'movie-now',label:'In cinemas'},{id:'movie-upcoming',label:'Upcoming'},{id:'recent-movies',label:'Recent'},{id:'movie-digital',label:'Digital · CA'}].map(Object.freeze));
 const sorts=Object.freeze([{id:'source',label:'Source order'},{id:'popularity',label:'Popularity'},{id:'rating',label:'Rating'},{id:'newest',label:'Newest release'},{id:'oldest',label:'Oldest release'},{id:'title',label:'Title A–Z'}].map(Object.freeze));
 const defaults=()=>({category:'all',query:'',year:'',rating:'0',sort:'source'});
 const items=(s,id)=>s?.feeds?.[id]?.items||[];
 function create(kind,categories){
 const tv=kind==='tv',mediaFeeds=M.allFeeds.filter(f=>f.kind===kind&&f.provider==='tmdb');
 function sources(s,category,now){
  if(category==='all')return {ids:mediaFeeds.filter(f=>!f.optional||s?.feeds?.[f.id]).map(f=>f.id),items:O.unique(mediaFeeds.flatMap(f=>items(s,f.id)))};
  if(category==='recent-movies')return {ids:['movie-now','movie-trending'],items:O.recent([...items(s,'movie-now'),...items(s,'movie-trending')],now)};
  if(category==='tv-schedule')return {ids:[category],items:O.upcoming(items(s,category),now)};
  if(category==='tv-new')return {ids:[category],items:O.recent(items(s,category),now)};
  return {ids:[category],items:items(s,category)};
 }
 const normalize=q=>String(q||'').normalize('NFKD').replace(/\p{M}/gu,'').toLocaleLowerCase().trim();
 function genres(s,category,now){const a=sources(s,category,now).items,c=new Map();for(const x of a)for(const g of new Set(x.genres))c.set(g,(c.get(g)||0)+1);return [{id:'all',label:'Overall',count:a.length},...[...c].sort((a,b)=>a[0].localeCompare(b[0])).map(([id,count])=>({id,label:id,count}))]}
 function years(s,category,now){return [...new Set(sources(s,category,now).items.map(x=>x.date?.slice(0,4)).filter(Boolean))].sort((a,b)=>b.localeCompare(a))}
 function section(s,filters,genre='all',now=new Date()){
  const f={...defaults(),...filters},cat=categories.find(c=>c.id===f.category)||categories[0],src=sources(s,cat.id,now),q=normalize(f.query),min=Number(f.rating)||0;
  const a=src.items.filter(x=>(genre==='all'||x.genres.includes(genre))&&(!q||q.split(/\s+/).every(word=>normalize(x.title).includes(word)))&&(!f.year||x.date?.slice(0,4)===f.year)&&(!min||x.rating!==null&&x.rating>=min));
  const alpha=(a,b)=>a.title.localeCompare(b.title)||a.id.localeCompare(b.id),numeric=k=>(a,b)=>(b[k]??-1)-(a[k]??-1)||alpha(a,b);
  const dateSort=sign=>(a,b)=>!a.date&&!b.date?alpha(a,b):!a.date?1:!b.date?-1:sign*a.date.localeCompare(b.date)||alpha(a,b);
  const comparators={popularity:numeric('popularity'),rating:numeric('rating'),newest:dateSort(-1),oldest:dateSort(1),title:alpha};
  if(comparators[f.sort])a.sort(comparators[f.sort]);
  else if(cat.id==='all')a.sort(numeric('popularity'));
  const def=M.allFeeds.find(x=>x.kind===kind&&x.id===cat.id);
  return {id:kind+'-discovery',kind,label:cat.label,scope:cat.id==='all'?'Collected TMDB '+(tv?'TV series':'movies')+' · deduplicated across all lists':cat.id==='recent-movies'?'Last 30 days · original dates':def?.scope||'Collected titles',sourceIds:src.ids,items:a,ranked:!!def?.ranked&&f.sort==='source',dates:true,available:src.items.length,missing:!!def?.optional&&!s?.feeds?.[def.id]};
 }
 return Object.freeze({categories,sorts,defaults,genres,years,section});
 }
 return Object.freeze({create,movieCategories});
});
