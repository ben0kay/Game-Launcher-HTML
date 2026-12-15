'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const M=require('../entertainment/data-model.js'),C=require('../entertainment/chart-data.js'),N=require('../entertainment/netflix-charts.cjs'),{collect}=require('../entertainment/collect.cjs');
const oldTime='2026-12-12T18:00:00Z',newTime='2026-12-13T00:00:00.000Z',id='movie-trending';
const item=(n,rank)=>({id:'tmdb:movie:'+n,provider:'tmdb',kind:'movie',sourceId:n,title:'Title '+n,genres:[],poster:null,rating:null,date:null,url:'https://www.themoviedb.org/movie/'+n,rank});
const old={status:'ok',updatedAt:oldTime,error:null,items:[item(1,1),item(2,2),item(11,11)]};
const fresh={status:'ok',updatedAt:newTime,error:null,items:[item(2,1),item(3,2)]};
function tsv(){
 const a=['country_iso2\tweek\tcategory\tweekly_rank\tshow_title\tseason_title'];
 for(const week of ['2026-11-29','2026-12-06'])for(const cat of ['Films','TV'])for(let n=1;n<=10;n++){
  const title='Fixture '+cat+' '+n,rank=week==='2026-12-06'&&n<=2?3-n:n;
  a.push(['CA',week,cat,rank,title,cat==='TV'?'Season '+n:''].join('\t'));
 }
 a.push('US\t2026-12-13\tFilms\t1\tIgnore\t');return a.join('\n');
}
(async()=>{
 assert.equal(M.allFeeds.length-M.calendarFeeds.length,50);assert.equal(C.feedIds.length,8);assert.equal(C.feedId('tv','daily'),'tv-trending-day');
 const hist=C.history({feeds:{[id]:old}},{[id]:fresh});assert(C.validHistory(hist));assert.equal(hist[id].rows.length,2);
 assert.deepEqual(C.movement(item(2,1).id,1,hist[id].rows),{delta:1});assert.deepEqual(C.movement(item(3,2).id,2,hist[id].rows),{outside:true});assert.equal(C.movement('x',1,null),null);
 assert.deepEqual(C.history({feeds:{[id]:fresh},chartHistory:hist},{[id]:{...fresh,status:'stale'}}),hist);
 assert(!C.validHistory({...hist,[id]:{...hist[id],previousAt:newTime}}));
 assert(!C.validHistory({...hist,[id]:{...hist[id],rows:[{id:'tmdb:tv:2',rank:1}]}}));
 const charts=N.parse(tsv());assert.equal(charts.movie.current.week,'2026-12-06');assert.equal(charts.tv.previous.week,'2026-11-29');assert.equal(charts.movie.current.rows[0].title,'Fixture Films 2');
 assert.deepEqual(C.movement(charts.tv.current.rows[0].id,1,charts.tv.previous.rows),{delta:1});
 assert.throws(()=>N.parse('bad header'));assert.throws(()=>N.parse(tsv().split('\n').filter(l=>!l.includes('CA\t2026-12-06\tFilms\t10')).join('\n')));
 let calls=0;const now=new Date(newTime),loader=async()=>{calls++;return tsv()};
 const netflix=await N.collect(null,now,loader);assert(C.validNetflix(netflix));assert.equal(netflix.status,'ok');
 assert.deepEqual(await N.collect(netflix,new Date(+now+21600000),loader),netflix);assert.equal(calls,1);
 const stale=await N.collect(netflix,new Date(+now+86400000),async()=>{throw Error('offline')});assert.equal(stale.status,'stale');assert.deepEqual(stale.charts,netflix.charts);
 const unavailable=await N.collect(null,now,async()=>{throw Error('offline')});assert(C.validNetflix(unavailable));assert.equal(unavailable.status,'unavailable');
 const prev={version:1,region:'CA',generatedAt:oldTime,feeds:Object.fromEntries(M.feeds.map(f=>[f.id,f.id===id?old:{status:'ok',updatedAt:oldTime,error:null,items:[]}]))};assert(M.valid(prev));
 const out=await collect(prev,{now,services:{tmdb:async f=>f.id===id?fresh.items:[],tvmaze:async()=>[]},netflixLoader:loader});
 assert(M.valid(out));assert.deepEqual(out.chartHistory,hist);assert.equal(out.netflix.status,'ok');assert(!M.valid({...out,netflix:{...out.netflix,status:'made-up'}}));
 const html=fs.readFileSync(path.join(__dirname,'../entertainment.html'),'utf8');assert(html.includes('id="ent-charts"')&&html.includes('id="ent-chart-controls"'));assert(html.indexOf('chart-data.js?v=1')<html.indexOf('data-model.js?v=5'));assert(html.indexOf('chart-view.js?v=1')<html.indexOf('hub.js?v=ent07fix1'));
 console.log('Charts: source ranks, comparable movement, Canadian weekly parsing, throttling, stale fallback, schema compatibility and script order passed');
})().catch(e=>{console.error(e);process.exitCode=1});
