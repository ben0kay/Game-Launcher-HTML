'use strict';
// Official publicly downloadable country data. Keep only Canada's two latest
// consecutive complete weeks; no catalogue joining, inferred views or posters.
const C=require('./chart-data.js');
const URL='https://www.netflix.com/tudum/top10/data/all-weeks-countries.tsv';
const LIMIT=80*1024*1024;
function parse(tsv){
 const lines=tsv.replace(/^\uFEFF/,'').split(/\r?\n/),headers=lines.shift().split('\t'),idx=k=>headers.indexOf(k),cols=['country_iso2','week','category','weekly_rank','show_title','season_title'];
 if(cols.some(k=>idx(k)<0))throw Error('invalid-header');
 const buckets={movie:new Map(),tv:new Map()};
 for(const line of lines){if(!line)continue;const a=line.split('\t');if(a[idx('country_iso2')]!=='CA')continue;
  const k=({'Films':'movie','TV':'tv'})[a[idx('category')]],week=a[idx('week')],rank=Number(a[idx('weekly_rank')]),title=a[idx('show_title')]?.trim(),seasonRaw=a[idx('season_title')]?.trim()||'',season=seasonRaw==='N/A'?'':seasonRaw;
  if(!k||!week||!title||!Number.isInteger(rank)||rank<1||rank>10)continue;
  const b=buckets[k];if(!b.has(week))b.set(week,[]);b.get(week).push({id:C.netflixKey(title,season),title,season,rank});
 }
 const charts={};for(const k of C.kinds){const weeks=[...buckets[k]].map(([week,rows])=>({week,rows:rows.sort((a,b)=>a.rank-b.rank)})).sort((a,b)=>b.week.localeCompare(a.week));
  if(!C.validWeek(weeks[0]))throw Error('incomplete-week');
  const current=weeks[0],prev=weeks[1];charts[k]={current,previous:C.validWeek(prev)&&Date.parse(current.week)-Date.parse(prev.week)===604800000?prev:null};
 }
 return charts;
}
async function download(fetcher=fetch){
 const r=await fetcher(URL,{signal:AbortSignal.timeout(45000),redirect:'error',headers:{Accept:'text/tab-separated-values,text/plain,*/*'}});
 if(!r.ok||!r.body||Number(r.headers.get('content-length'))>LIMIT)throw Error('download-unavailable');
 const reader=r.body.getReader(),decoder=new TextDecoder();let size=0,parts=[];
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>LIMIT){await reader.cancel();throw Error('download-too-large')}parts.push(decoder.decode(value,{stream:true}))}parts.push(decoder.decode());return parts.join('')}finally{reader.releaseLock()}
}
async function collect(previous,now,loader=download){
 const old=C.validNetflix(previous)?previous:null,stamp=now.toISOString();
 // A weekly dataset does not need to be downloaded every six hours.
 if(old?.status==='ok'&&now-Date.parse(old.checkedAt)<24*3600000)return old;
 try{const charts=parse(await loader());if(C.kinds.some(k=>old?.charts[k]&&charts[k].current.week<old.charts[k].current.week))throw Error('older-week');
  const n={status:'ok',checkedAt:stamp,updatedAt:stamp,error:null,charts};if(!C.validNetflix(n))throw Error('invalid-data');return n;
 }catch{return {status:old?.updatedAt?'stale':'unavailable',checkedAt:stamp,updatedAt:old?.updatedAt||null,error:'netflix-source-unavailable',charts:old?.updatedAt?old.charts:{movie:null,tv:null}}}
}
module.exports={parse,collect,download};
