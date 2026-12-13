'use strict';
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./chart-data.js'):root.EntertainmentChartData,typeof module==='object'&&module.exports?require('./calendar-model.js'):root.EntertainmentCalendarData);if(typeof module==='object'&&module.exports)module.exports=api;else root.EntertainmentData=api})(typeof globalThis==='undefined'?this:globalThis,function(Charts,Calendar){
 const feeds=Object.freeze([
 {id:'movie-trending',kind:'movie',provider:'tmdb',label:'Trending this week',scope:'Global · TMDB weekly trend',path:'/trending/movie/week',ranked:true},
 {id:'movie-now',kind:'movie',provider:'tmdb',label:'Now in cinemas',scope:'Canada · TMDB theatrical list',path:'/movie/now_playing',region:'CA'},
 {id:'movie-upcoming',kind:'movie',provider:'tmdb',label:'Coming soon',scope:'Canada · TMDB theatrical list',path:'/movie/upcoming',region:'CA'},
 {id:'tv-trending',kind:'tv',provider:'tmdb',label:'Trending this week',scope:'Global · TMDB weekly trend',path:'/trending/tv/week',ranked:true},
 {id:'tv-popular',kind:'tv',provider:'tmdb',label:'Popular TV shows',scope:'Global · TMDB popularity',path:'/tv/popular',ranked:true},
 {id:'tv-schedule',kind:'tv',provider:'tvmaze',label:'Upcoming TV episodes',scope:'Canada · TVmaze network schedule'}
 ].map(Object.freeze));
 // Optional expansion feeds keep existing six-feed v1 snapshots readable.
 const movieGenres=Object.freeze([{id:28,name:'Action'},{id:12,name:'Adventure'},{id:16,name:'Animation'},{id:35,name:'Comedy'},{id:80,name:'Crime'},{id:99,name:'Documentary'},{id:18,name:'Drama'},{id:10751,name:'Family'},{id:14,name:'Fantasy'},{id:36,name:'History'},{id:27,name:'Horror'},{id:10402,name:'Music'},{id:9648,name:'Mystery'},{id:10749,name:'Romance'},{id:878,name:'Science Fiction'},{id:10770,name:'TV Movie'},{id:53,name:'Thriller'},{id:10752,name:'War'},{id:37,name:'Western'}].map(Object.freeze));
 const movieDiscoveryFeeds=Object.freeze([
 {id:'movie-popular',label:'Popular movies',scope:'Global · TMDB popularity',path:'/movie/popular',ranked:true,pages:5},
 {id:'movie-top-rated',label:'Top rated movies',scope:'Global · TMDB rating chart',path:'/movie/top_rated',ranked:true,pages:5},
 {id:'movie-digital',label:'Canadian digital releases',scope:'Canada · digital release matches · last 30 / next 60 days',path:'/discover/movie',region:'CA',digital:true,pages:3,query:{with_release_type:'4',sort_by:'popularity.desc'}},
 ...movieGenres.map(g=>({id:'movie-genre-'+g.id,label:g.name+' discovery',scope:'Global · TMDB genre discovery by popularity',path:'/discover/movie',genre:g.name,pages:2,query:{with_genres:String(g.id),sort_by:'popularity.desc'}}))
 ].map(f=>Object.freeze({...f,kind:'movie',provider:'tmdb',optional:true,query:f.query?Object.freeze(f.query):undefined})));
 const tvGenres=Object.freeze([{id:10759,name:'Action & Adventure'},{id:16,name:'Animation'},{id:35,name:'Comedy'},{id:80,name:'Crime'},{id:99,name:'Documentary'},{id:18,name:'Drama'},{id:10751,name:'Family'},{id:10762,name:'Kids'},{id:9648,name:'Mystery'},{id:10763,name:'News'},{id:10764,name:'Reality'},{id:10765,name:'Sci-Fi & Fantasy'},{id:10766,name:'Soap'},{id:10767,name:'Talk'},{id:10768,name:'War & Politics'},{id:37,name:'Western'}].map(Object.freeze));
 const tvDiscoveryFeeds=Object.freeze([
 {id:'tv-top-rated',label:'Top rated TV series',scope:'Global · TMDB rating chart',path:'/tv/top_rated',ranked:true,pages:5},
 {id:'tv-new',label:'New series',scope:'Global · first aired in the past 30 days',path:'/discover/tv',dateWindow:{field:'first_air_date',from:-29,to:0},pages:3,query:{sort_by:'popularity.desc'}},
 {id:'tv-returning',label:'Returning series',scope:'Global · TMDB returning series status, not a confirmed season premiere',path:'/discover/tv',pages:3,query:{with_status:'0',sort_by:'popularity.desc'}},
 {id:'tv-on-air',label:'On the air',scope:'Global · episodes listed over the next 7 days',path:'/discover/tv',dateWindow:{field:'air_date',from:0,to:6},pages:3,query:{timezone:'America/Toronto',sort_by:'popularity.desc'}},
 ...tvGenres.map(g=>({id:'tv-genre-'+g.id,label:g.name+' TV discovery',scope:'Global · TMDB genre discovery by popularity',path:'/discover/tv',genre:g.name,pages:2,query:{with_genres:String(g.id),sort_by:'popularity.desc'}}))
 ].map(f=>Object.freeze({...f,kind:'tv',provider:'tmdb',optional:true,query:f.query?Object.freeze(f.query):undefined,dateWindow:f.dateWindow?Object.freeze(f.dateWindow):undefined})));
 const chartFeeds=Object.freeze(['movie','tv'].map(kind=>Object.freeze({id:kind+'-trending-day',kind,provider:'tmdb',label:'Trending today',scope:'Global · TMDB daily trend',path:'/trending/'+kind+'/day',ranked:true,pages:1,optional:true})));
 const calendarFeeds=Object.freeze([
 Object.freeze({id:'tv-calendar-premieres',kind:'tv',provider:'tmdb',label:'Upcoming series premieres',scope:'Global · next 60 days',path:'/discover/tv',dateWindow:Object.freeze({field:'first_air_date',from:0,to:60}),pages:3,query:Object.freeze({sort_by:'first_air_date.asc'}),optional:true}),
 Object.freeze({id:'tv-calendar-schedule',kind:'tv',provider:'tvmaze',label:'Extended Canadian episode schedule',scope:'Canada · days 4–14',scheduleFrom:3,scheduleTo:13,optional:true})
 ]);
 const allFeeds=Object.freeze([...feeds,...movieDiscoveryFeeds,...tvDiscoveryFeeds,...chartFeeds,...calendarFeeds]);
 const isDate=s=>typeof s==='string'&&Number.isFinite(Date.parse(s));
 const text=s=>typeof s==='string'&&s.length>0&&s.length<=500;
 const pos=n=>Number.isSafeInteger(n)&&n>0;
 const tvStatuses=Object.freeze(['Returning Series','Planned','In Production','Ended','Canceled','Cancelled','Pilot']);
 const count=n=>n===null||Number.isSafeInteger(n)&&n>=0;
 function validTvInfo(info){return !!(info&&typeof info==='object'&&isDate(info.updatedAt)&&(info.status===null||tvStatuses.includes(info.status))&&count(info.seasons)&&count(info.episodes)&&(info.next===null||info.next&&isDate(info.next.date)&&count(info.next.season)&&count(info.next.number)&&(info.next.title===null||text(info.next.title))));}
 function validItem(x,f){return x&&text(x.title)&&x.kind===f.kind&&x.provider===f.provider&&pos(x.sourceId)&&x.id===(f.provider==='tmdb'?'tmdb:'+f.kind+':':'tvmaze:episode:')+x.sourceId&&Array.isArray(x.genres)&&x.genres.every(text)&&typeof x.url==='string'&&(f.provider==='tmdb'?x.url==='https://www.themoviedb.org/'+f.kind+'/'+x.sourceId:/^https:\/\/www\.tvmaze\.com\/episodes\/\d+(?:\/[^\s]*)?$/.test(x.url))&&(x.poster===null||typeof x.poster==='string'&&(f.provider==='tmdb'?/^https:\/\/image\.tmdb\.org\/t\/p\/w342\/[\w.-]+$/.test(x.poster):/^https:\/\/static\.tvmaze\.com\/[\w/.-]+$/.test(x.poster)))&&(x.rating===null||typeof x.rating==='number'&&Number.isFinite(x.rating)&&x.rating>=0&&x.rating<=10)&&(x.popularity===undefined||x.popularity===null||typeof x.popularity==='number'&&Number.isFinite(x.popularity)&&x.popularity>=0)&&(x.tvInfo===undefined||f.kind==='tv'&&f.provider==='tmdb'&&validTvInfo(x.tvInfo))&&(x.releaseInfo===undefined||f.kind==='movie'&&f.provider==='tmdb'&&Calendar.validReleaseInfo(x.releaseInfo))&&(x.date===null||isDate(x.date))&&(f.ranked?pos(x.rank):x.rank===null);}
 function validFeed(d,f){return d&&['ok','stale','unavailable','unconfigured'].includes(d.status)&& (d.updatedAt===null||isDate(d.updatedAt))&&Array.isArray(d.items)&&d.items.length<=300&&d.items.every(x=>validItem(x,f))&&new Set(d.items.map(x=>x.id)).size===d.items.length&&(!(d.status==='ok'||d.status==='stale')||isDate(d.updatedAt))&&(!d.items.length||isDate(d.updatedAt));}
 function valid(s){return !!(s&&s.version===1&&s.region==='CA'&&isDate(s.generatedAt)&&s.feeds&&(s.chartHistory===undefined||Charts.validHistory(s.chartHistory))&&(s.netflix===undefined||Charts.validNetflix(s.netflix))&&allFeeds.every(f=>f.optional&&!Object.hasOwn(s.feeds,f.id)||validFeed(s.feeds[f.id],f)));}
 const genres=(s,kind)=>[...new Set(feeds.filter(f=>f.kind===kind).flatMap(f=>(s?.feeds?.[f.id]?.items||[]).flatMap(x=>x.genres)))].sort((a,b)=>a.localeCompare(b));
 const filter=(items,genre)=>genre==='all'?items:items.filter(x=>x.genres.includes(genre));
 return Object.freeze({feeds,allFeeds,movieGenres,movieDiscoveryFeeds,tvGenres,tvDiscoveryFeeds,chartFeeds,calendarFeeds,tvStatuses,validTvInfo,valid,validFeed,validItem,genres,filter});
});
