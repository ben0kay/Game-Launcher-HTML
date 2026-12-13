'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.EntertainmentChartData=api})(typeof globalThis==='undefined'?this:globalThis,function(){
 const kinds=Object.freeze(['movie','tv']),metrics=Object.freeze([{id:'daily',label:'Daily trending',metric:'TMDB daily trend'},{id:'weekly',label:'Weekly trending',metric:'TMDB weekly trend'},{id:'popular',label:'Popularity',metric:'TMDB popularity'},{id:'rated',label:'Top rated',metric:'TMDB rating chart'},{id:'netflix',label:'Netflix Top 10',metric:'Netflix weekly viewing rank'}].map(Object.freeze));
 const feedId=(kind,metric)=>kind+'-'+({daily:'trending-day',weekly:'trending',popular:'popular',rated:'top-rated'}[metric]||'trending-day');
 const feedIds=Object.freeze(kinds.flatMap(k=>metrics.filter(m=>m.id!=='netflix').map(m=>feedId(k,m.id))));
 const iso=s=>typeof s==='string'&&Number.isFinite(Date.parse(s));
 const day=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&iso(s)&&new Date(s).toISOString().slice(0,10)===s;
 const text=s=>typeof s==='string'&&s.length>0&&s.length<=500;
 const rank=n=>Number.isInteger(n)&&n>=1&&n<=10;
 const netflixKey=(title,season)=>JSON.stringify([title,season||'']);
 function validRanks(rows,keyValid){return Array.isArray(rows)&&rows.length<=10&&rows.every(x=>x&&keyValid(x.id)&&rank(x.rank))&&new Set(rows.map(x=>x.id)).size===rows.length&&new Set(rows.map(x=>x.rank)).size===rows.length}
 function validHistory(h){return !!(h&&typeof h==='object'&&!Array.isArray(h)&&Object.entries(h).every(([id,v])=>feedIds.includes(id)&&v&&iso(v.currentAt)&&iso(v.previousAt)&&Date.parse(v.previousAt)<Date.parse(v.currentAt)&&validRanks(v.rows,k=>typeof k==='string'&&new RegExp('^tmdb:'+id.split('-')[0]+':[1-9][0-9]*$').test(k))))}
 const rankRows=rows=>rows.filter(x=>rank(x.rank)).sort((a,b)=>a.rank-b.rank).map(x=>({id:x.id,rank:x.rank}));
 function history(previous,feeds){
  const out={},prior=validHistory(previous?.chartHistory)?previous.chartHistory:{};
  for(const id of feedIds){const current=feeds[id],old=previous?.feeds?.[id];if(!current?.updatedAt)continue;
   if(current.status==='ok'&&old?.updatedAt&&iso(old.updatedAt)&&Date.parse(old.updatedAt)<Date.parse(current.updatedAt)&&Array.isArray(old.items)&&old.items.length&&validRanks(rankRows(old.items),k=>typeof k==='string'&&new RegExp('^tmdb:'+id.split('-')[0]+':[1-9][0-9]*$').test(k)))out[id]={currentAt:current.updatedAt,previousAt:old.updatedAt,rows:rankRows(old.items)};
   else if(prior[id]?.currentAt===current.updatedAt)out[id]=prior[id];
  }return out;
 }
 function validWeek(w){return !!(w&&day(w.week)&&new Date(w.week+'T00:00:00Z').getUTCDay()===0&&Array.isArray(w.rows)&&w.rows.length===10&&w.rows.every(x=>x&&text(x.title)&&typeof x.season==='string'&&x.season.length<=500&&x.id===netflixKey(x.title,x.season)&&rank(x.rank))&&validRanks(w.rows,k=>typeof k==='string'))}
 function validNetflix(n){return !!(n&&['ok','stale','unavailable'].includes(n.status)&&(n.checkedAt===null||iso(n.checkedAt))&&(n.updatedAt===null||iso(n.updatedAt))&&(n.error===null||typeof n.error==='string'&&/^[a-z0-9-]{1,64}$/.test(n.error))&&n.charts&&kinds.every(k=>{const c=n.charts[k];return c===null?n.status==='unavailable':c&&validWeek(c.current)&&(c.previous===null||validWeek(c.previous)&&Date.parse(c.current.week)-Date.parse(c.previous.week)===7*86400000)} )&&(n.status==='unavailable'||iso(n.updatedAt)))}
 function movement(id,rank,prior){if(!prior)return null;const old=prior.find(x=>x.id===id);return old?{delta:old.rank-rank}:{outside:true}}
 return Object.freeze({kinds,metrics,feedId,feedIds,netflixKey,validWeek,validNetflix,validHistory,history,movement,rankRows});
});
