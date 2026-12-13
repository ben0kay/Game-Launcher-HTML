'use strict';
const assert=require('node:assert/strict'),M=require('../entertainment/data-model.js'),P=require('../entertainment/providers.cjs'),{collect}=require('../entertainment/collect.cjs');
(async()=>{
 const now=new Date('2026-12-13T03:00:00Z'),f=M.feeds[0],map=new Map([[28,'Action'],[18,'Drama']]);
 const raw={id:1,title:'Fixture',genre_ids:[28,18,28],poster_path:'/a.jpg',vote_average:7.5,vote_count:4,release_date:'2026-12-01'};
 const item=P.tmdbItem(raw,f,map,1);assert(M.validItem(item,f));assert.deepEqual(item.genres,['Action','Drama']);assert.equal(P.tmdbItem({...raw,adult:true},f,map,1),null);assert.equal(P.tmdbItem({...raw,poster_path:'https://evil.test/x'},f,map,1).poster,null);
 assert.deepEqual(P.dedupe([item,{...item,id:'other'},item]).map(x=>x.id),[item.id,'other']);
 const ep=P.episode({id:2,name:'Pilot',airdate:'2026-12-13',show:{name:'Fixture TV',genres:['Drama'],rating:{average:8}}});assert(M.validItem(ep,M.feeds.at(-1)));assert.equal(P.canadaDay(now,0),'2026-12-12');
 const fake={tmdb:async feed=>feed.id===f.id?[item]:[],tvmaze:async()=>[ep]};
 const a=await collect({}, {now,services:fake});assert(M.valid(a));assert.equal(a.feeds[f.id].status,'ok');assert.deepEqual(M.genres(a,'movie'),['Action','Drama']);assert.equal(M.filter([item],'Drama').length,1);assert.equal(M.filter([item],'Comedy').length,0);
 const b=await collect(a,{now:new Date('2026-12-14T00:00:00Z'),services:{tmdb:async()=>{throw new P.FeedError('missing-token')},tvmaze:fake.tvmaze}});assert.equal(b.feeds[f.id].status,'stale');assert.equal(b.feeds[f.id].updatedAt,a.generatedAt);assert.deepEqual(b.feeds[f.id].items,[item]);assert.equal(b.feeds['tv-schedule'].status,'ok');
 const c=await collect({}, {now,services:{tmdb:async()=>{throw new P.FeedError('missing-token')},tvmaze:fake.tvmaze}});assert(M.valid(c));assert.equal(c.feeds[f.id].status,'unconfigured');
 assert(!M.valid({...a,version:9}));assert(!M.valid({...a,feeds:{...a.feeds,[f.id]:{...a.feeds[f.id],items:[item,item]}}}));
 const calls=[];const adapters=P.adapters('fixture-token',now,async(url,token)=>{calls.push({url,token});if(url.includes('/genre/'))return {genres:[{id:28,name:'Action'}]};if(url.includes('tvmaze'))return [];return {results:[raw,raw],total_pages:1}});
 const items=await adapters.tmdb(f);assert.equal(items.length,1);assert.equal(items[0].rank,1);await adapters.tvmaze();assert.equal(calls.filter(x=>x.url.includes('tvmaze')).length,3);assert(calls.filter(x=>x.url.includes('tvmaze')).every(x=>!x.token));assert(calls.filter(x=>x.url.includes('themoviedb')).every(x=>x.token==='fixture-token'));
 console.log('Entertainment normalization, ID/genre filtering, source isolation, schema validation, cache fallback and missing credentials verified');
})().catch(e=>{console.error(e);process.exitCode=1});
