'use strict';
const Model=require('./data-model.js');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
class FeedError extends Error{constructor(code){super(code);this.code=code}}
async function json(url,token,fetcher=fetch){
 for(let attempt=0;attempt<2;attempt++){
  try{
   const r=await fetcher(url,{headers:{Accept:'application/json',...(token?{Authorization:'Bearer '+token}:{})},signal:AbortSignal.timeout(12000),redirect:'error'});
   if(!r.ok)throw new FeedError(r.status===429?'rate-limited':r.status>=500?'provider-unavailable':r.status===401||r.status===403?'authentication-failed':'http-'+r.status);
   return await r.json();
  }catch(err){const code=err instanceof FeedError?err.code:'network-or-invalid-json';if(attempt===0&&['rate-limited','provider-unavailable','network-or-invalid-json'].includes(code)){await wait(code==='rate-limited'?2500:600);continue}throw new FeedError(code)}
 }
}
const str=s=>typeof s==='string'?s.trim().slice(0,500):'';
const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))?s:null;
const rating=(n,votes)=>Number.isFinite(n)&&n>=0&&n<=10&&(votes===undefined||votes>0)?n:null;
const poster=s=>typeof s==='string'&&/^\/[\w.-]+$/.test(s)?'https://image.tmdb.org/t/p/w342'+s:null;
const genreNames=(ids,map)=>[...new Set((Array.isArray(ids)?ids:[]).map(id=>map.get(id)).filter(Boolean))];
function tmdbItem(row,f,map,rank){if(!row||row.adult===true||!Number.isSafeInteger(row.id)||row.id<=0||!str(row.title||row.name))return null;
 return {id:'tmdb:'+f.kind+':'+row.id,provider:'tmdb',kind:f.kind,sourceId:row.id,title:str(row.title||row.name),genres:genreNames(row.genre_ids,map),poster:poster(row.poster_path),rating:rating(row.vote_average,row.vote_count),popularity:Number.isFinite(row.popularity)&&row.popularity>=0?row.popularity:null,date:date(f.kind==='movie'?row.release_date:row.first_air_date),url:'https://www.themoviedb.org/'+f.kind+'/'+row.id,rank:f.ranked?rank:null};
}
function episode(row){const s=row?.show;if(!s||!Number.isSafeInteger(row.id)||row.id<=0||!str(s.name)||!date(row.airdate))return null;
 const url=typeof row.url==='string'&&/^https:\/\/www\.tvmaze\.com\/episodes\/\d+(?:\/[^\s]*)?$/.test(row.url)?row.url:'https://www.tvmaze.com/episodes/'+row.id;
 const p=s.image?.medium;return {id:'tvmaze:episode:'+row.id,provider:'tvmaze',kind:'tv',sourceId:row.id,title:str(s.name),episode:str(row.name),season:Number.isInteger(row.season)?row.season:null,number:Number.isInteger(row.number)?row.number:null,network:str(s.network?.name||s.webChannel?.name),genres:[...new Set((Array.isArray(s.genres)?s.genres:[]).map(str).filter(Boolean))],poster:typeof p==='string'&&/^https:\/\/static\.tvmaze\.com\/[\w/.-]+$/.test(p)?p:null,rating:rating(s.rating?.average),date:date(row.airdate),url,rank:null};}
function dedupe(items){const seen=new Set();return items.filter(x=>{if(!x||seen.has(x.id))return false;seen.add(x.id);return true})}
function tmdbUrl(path,query={}){return 'https://api.themoviedb.org/3'+path+'?'+new URLSearchParams({language:'en-CA',...query})}
function canadaDay(now,offset){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));const d=new Date(Date.UTC(+p.year,+p.month-1,+p.day+offset));return d.toISOString().slice(0,10)}
function tvInfo(row,now){if(!row||typeof row!=='object')return null;
 const count=n=>Number.isSafeInteger(n)&&n>=0?n:null,e=row.next_episode_to_air,air=date(e?.air_date);
 const info={updatedAt:now.toISOString(),status:Model.tvStatuses.includes(row.status)?row.status:null,seasons:count(row.number_of_seasons),episodes:count(row.number_of_episodes),next:air?{date:air,season:count(e.season_number),number:count(e.episode_number),title:str(e.name)||null}:null};
 return info.status!==null||info.seasons!==null||info.episodes!==null||info.next?info:null;
}
function adapters(token,now,request=json){
 const maps=new Map();
 async function genreMap(kind){if(!maps.has(kind))maps.set(kind,(async()=>{const d=await request(tmdbUrl('/genre/'+kind+'/list'),token);if(!Array.isArray(d?.genres))throw new FeedError('invalid-genre-response');return new Map(d.genres.filter(g=>Number.isSafeInteger(g.id)&&str(g.name)).map(g=>[g.id,str(g.name)]))})());return maps.get(kind)}
 return {
  tmdb:async f=>{if(!token)throw new FeedError('missing-token');const map=await genreMap(f.kind);const all=[];for(let page=1;page<=(f.pages||3);page++){const d=await request(tmdbUrl(f.path,{...f.query,include_adult:'false',...(f.digital?{'release_date.gte':canadaDay(now,-30),'release_date.lte':canadaDay(now,60)}:{}),...(f.dateWindow?{[f.dateWindow.field+'.gte']:canadaDay(now,f.dateWindow.from),[f.dateWindow.field+'.lte']:canadaDay(now,f.dateWindow.to)}:{}),page:String(page),...(f.region?{region:f.region}:{})}),token);if(!Array.isArray(d?.results))throw new FeedError('invalid-list-response');for(const row of d.results)all.push(tmdbItem(row,f,map,all.length+1));if(!d.results.length||page>=d.total_pages)break;}return dedupe(all)},
  movieReleaseDates:async id=>{if(!token)throw new FeedError('missing-token');const row=await request(tmdbUrl('/movie/'+id+'/release_dates'),token);if(row?.id!==id||!Array.isArray(row.results))throw new FeedError('invalid-release-dates');const dates=[];for(const country of row.results){if(country.iso_3166_1!=='CA'||!Array.isArray(country.release_dates))continue;for(const r of country.release_dates){const d=date(typeof r.release_date==='string'?r.release_date.slice(0,10):'');if(d&&[2,3,4].includes(r.type))dates.push({date:d,type:r.type})}}return [...new Map(dates.map(x=>[x.type+':'+x.date,x])).values()].sort((a,b)=>a.date.localeCompare(b.date)||a.type-b.type).slice(0,60)},
  tvDetails:async id=>{if(!token)throw new FeedError('missing-token');const row=await request(tmdbUrl('/tv/'+id),token);return row?.id===id?tvInfo(row,now):null},
  tvmaze:async(f={})=>{const out=[];for(let offset=f.scheduleFrom??0;offset<=(f.scheduleTo??2);offset++){const day=canadaDay(now,offset),data=await request('https://api.tvmaze.com/schedule?'+new URLSearchParams({country:'CA',date:day}));if(!Array.isArray(data))throw new FeedError('invalid-schedule-response');out.push(...data.map(episode));}return dedupe(out).sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title)).slice(0,300)}
 };
}
module.exports={adapters,tmdbItem,episode,dedupe,canadaDay,tvInfo,FeedError,json};
