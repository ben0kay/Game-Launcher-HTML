'use strict';
// Bounded best-effort enrichment: failure never invalidates a series list.
const M=require('./data-model.js');
const priorities=Object.freeze([['tv-trending',8],['tv-returning',8],['tv-new',4],['tv-on-air',4]]);
async function enrich(feeds,services){
 if(typeof services.tvDetails!=='function')return;
 const selected=new Set();
 for(const [id,budget] of priorities){const rows=feeds[id]?.status==='ok'?feeds[id].items:[];let count=0;for(const x of rows){if(selected.has(x.sourceId))continue;selected.add(x.sourceId);if(++count>=budget)break}}
 const ids=[...selected],details=new Map();let cursor=0;
 async function worker(){while(cursor<ids.length){const id=ids[cursor++];try{const info=await services.tvDetails(id);if(M.validTvInfo(info))details.set(id,info)}catch{/* list data remains available */}}}
 await Promise.all(Array.from({length:Math.min(3,ids.length)},worker));
 for(const f of M.allFeeds.filter(f=>f.kind==='tv'&&f.provider==='tmdb')){const d=feeds[f.id];if(d?.status==='ok')d.items=d.items.map(x=>details.has(x.sourceId)?{...x,tvInfo:details.get(x.sourceId)}:x)}
}
module.exports={enrich,priorities};
