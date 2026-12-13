'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.EntertainmentData=api})(typeof globalThis==='undefined'?this:globalThis,function(){
 const feeds=Object.freeze([
 {id:'movie-trending',kind:'movie',provider:'tmdb',label:'Trending this week',scope:'Global · TMDB weekly trend',path:'/trending/movie/week',ranked:true},
 {id:'movie-now',kind:'movie',provider:'tmdb',label:'Now in cinemas',scope:'Canada · TMDB theatrical list',path:'/movie/now_playing',region:'CA'},
 {id:'movie-upcoming',kind:'movie',provider:'tmdb',label:'Coming soon',scope:'Canada · TMDB theatrical list',path:'/movie/upcoming',region:'CA'},
 {id:'tv-trending',kind:'tv',provider:'tmdb',label:'Trending this week',scope:'Global · TMDB weekly trend',path:'/trending/tv/week',ranked:true},
 {id:'tv-popular',kind:'tv',provider:'tmdb',label:'Popular TV shows',scope:'Global · TMDB popularity',path:'/tv/popular',ranked:true},
 {id:'tv-schedule',kind:'tv',provider:'tvmaze',label:'Upcoming TV episodes',scope:'Canada · TVmaze network schedule'}
 ].map(Object.freeze));
 const isDate=s=>typeof s==='string'&&Number.isFinite(Date.parse(s));
 const text=s=>typeof s==='string'&&s.length>0&&s.length<=500;
 const pos=n=>Number.isSafeInteger(n)&&n>0;
 function validItem(x,f){return x&&text(x.title)&&x.kind===f.kind&&x.provider===f.provider&&pos(x.sourceId)&&x.id===(f.provider==='tmdb'?'tmdb:'+f.kind+':':'tvmaze:episode:')+x.sourceId&&Array.isArray(x.genres)&&x.genres.every(text)&&typeof x.url==='string'&&(f.provider==='tmdb'?x.url==='https://www.themoviedb.org/'+f.kind+'/'+x.sourceId:/^https:\/\/www\.tvmaze\.com\/episodes\/\d+(?:\/[^\s]*)?$/.test(x.url))&&(x.poster===null||typeof x.poster==='string'&&(f.provider==='tmdb'?/^https:\/\/image\.tmdb\.org\/t\/p\/w342\/[\w.-]+$/.test(x.poster):/^https:\/\/static\.tvmaze\.com\/[\w/.-]+$/.test(x.poster)))&&(x.rating===null||typeof x.rating==='number'&&Number.isFinite(x.rating)&&x.rating>=0&&x.rating<=10)&&(x.date===null||isDate(x.date))&&(f.ranked?pos(x.rank):x.rank===null);}
 function validFeed(d,f){return d&&['ok','stale','unavailable','unconfigured'].includes(d.status)&& (d.updatedAt===null||isDate(d.updatedAt))&&Array.isArray(d.items)&&d.items.length<=300&&d.items.every(x=>validItem(x,f))&&new Set(d.items.map(x=>x.id)).size===d.items.length&&(!(d.status==='ok'||d.status==='stale')||isDate(d.updatedAt))&&(!d.items.length||isDate(d.updatedAt));}
 function valid(s){return !!(s&&s.version===1&&s.region==='CA'&&isDate(s.generatedAt)&&s.feeds&&feeds.every(f=>validFeed(s.feeds[f.id],f)));}
 const genres=(s,kind)=>[...new Set(feeds.filter(f=>f.kind===kind).flatMap(f=>(s?.feeds?.[f.id]?.items||[]).flatMap(x=>x.genres)))].sort((a,b)=>a.localeCompare(b));
 const filter=(items,genre)=>genre==='all'?items:items.filter(x=>x.genres.includes(genre));
 return Object.freeze({feeds,valid,validFeed,validItem,genres,filter});
});
