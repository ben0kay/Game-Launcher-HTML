'use strict';
// Bounded regional detail lookups, never infer a CA date from the global list.
const Calendar=require('./calendar-model.js');
const quotas=Object.freeze([['movie-upcoming',16],['movie-digital',12],['movie-now',12]]);
async function enrich(feeds,previous,services,now){
 if(typeof services.movieReleaseDates!=='function')return;
 const selected=new Set(),old=new Map();
 for(const id of Calendar.movieSources)for(const x of previous?.feeds?.[id]?.items||[])if(Calendar.validReleaseInfo(x.releaseInfo))old.set(x.id,x.releaseInfo);
 for(const [id,cap] of quotas){let n=0;for(const x of feeds[id]?.status==='ok'?feeds[id].items:[]){if(selected.has(x.sourceId))continue;selected.add(x.sourceId);if(++n>=cap)break}}
 const ids=[...selected],details=new Map();let cursor=0;
 async function worker(){while(cursor<ids.length){const id=ids[cursor++],key='tmdb:movie:'+id;try{const info={status:'ok',updatedAt:now.toISOString(),dates:await services.movieReleaseDates(id)};if(!Calendar.validReleaseInfo(info))throw Error('invalid-date');details.set(key,info)}catch{if(old.has(key))details.set(key,{...old.get(key),status:'stale'})}}}
 await Promise.all(Array.from({length:Math.min(3,ids.length)},worker));
 for(const id of Calendar.movieSources){const f=feeds[id];if(f?.status==='ok')f.items=f.items.map(x=>details.has(x.id)?{...x,releaseInfo:details.get(x.id)}:old.has(x.id)?{...x,releaseInfo:{...old.get(x.id),status:'stale'}}:x)}
}
module.exports={enrich,quotas};
