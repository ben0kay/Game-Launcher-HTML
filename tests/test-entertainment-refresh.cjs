'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const M=require('../entertainment/data-model.js'),O=require('../entertainment/overview-model.js');
const {create}=require('../core/urls.js'),urls=create(require('../core/site-config.json'));
const source=fs.readFileSync(path.join(__dirname,'../entertainment/hub.js'),'utf8');
const oldTime='2026-12-13T14:19:00Z',newTime='2026-12-13T14:33:00Z';
const movie={id:'tmdb:movie:1',sourceId:1,provider:'tmdb',kind:'movie',date:'2026-12-13',genres:['Action'],title:'Fixture',rank:1,poster:'https://image.tmdb.org/t/p/w342/fixture.jpg',rating:null,url:'https://www.themoviedb.org/movie/1'};
const series={...movie,id:'tmdb:tv:2',sourceId:2,kind:'tv',title:'Fixture series',url:'https://www.themoviedb.org/tv/2'};
const snapshot=(time,ready)=>({version:1,region:'CA',generatedAt:time,feeds:Object.fromEntries(M.feeds.map(f=>[f.id,{status:ready||f.provider==='tvmaze'?'ok':'unconfigured',updatedAt:ready||f.provider==='tvmaze'?time:null,error:null,items:ready?(f.id==='movie-trending'?[movie]:f.id==='tv-trending'?[series]:[]):[]}]))});
const old=snapshot(oldTime,false),fresh=snapshot(newTime,true);
assert(M.valid(old)&&M.valid(fresh));
function element(tag='div'){return {tag,children:[],dataset:{},attributes:{},textContent:'',value:'',scrollLeft:0,classList:{add(){}},append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes},setAttribute(k,v){this.attributes[k]=v},addEventListener(){},focus(){},querySelector(){return null}}}
function descendants(node,predicate){return node.children.flatMap(child=>[...(predicate(child)?[child]:[]),...descendants(child,predicate)])}
const cards=node=>descendants(node,x=>x.className==='ent-poster-card');
const images=node=>descendants(node,x=>x.tag==='img');
const elements=new Map(),get=id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id)};
const store=new Map([['nexus-entertainment-snapshot-v1',JSON.stringify(old)]]),calls=[];let next=fresh,fail=false,scheduled,writes=0;
const context={Date,AbortSignal,NexusURLs:urls,document:{getElementById:get,activeElement:null,createElement:element},localStorage:{getItem:k=>store.get(k),setItem(k,v){writes++;store.set(k,v)}},fetch:async(url,opts)=>{calls.push({url,opts});if(fail)throw Error('offline');return {ok:true,json:async()=>url.includes('?refresh=')?next:old}},window:{EntertainmentChartData:require('../entertainment/chart-data.js'),EntertainmentCalendarData:require('../entertainment/calendar-model.js'),EntertainmentMovies:require('../entertainment/movie-discovery.js'),EntertainmentTV:require('../entertainment/tv-discovery.js'),EntertainmentData:M,EntertainmentOverview:O,NexusUI:{element:(tag,text,cls)=>Object.assign(element(tag),{textContent:text||'',className:cls||''}),button:(text,cb)=>Object.assign(element('button'),{textContent:text,onclick:cb}),setPressed(group,selected){for(const node of group)node.setAttribute('aria-pressed',String(node===selected))}},NexusPerformance:{visibleTask(host,task){scheduled=task}}}};
(async()=>{
 for(const file of ['media-card.js','movie-controls.js','chart-view.js','calendar-view.js']){
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../entertainment',file),'utf8'),context);
 }
 vm.runInNewContext(source,context);
 assert(get('ent-status').textContent.includes('Cached snapshot'));
 assert.equal(get('ent-summary').children[0].children[1].textContent,'0');
 await scheduled();
 assert.equal(JSON.parse(store.get('nexus-entertainment-snapshot-v1')).generatedAt,newTime);
 assert.equal(get('ent-summary').children[0].children[1].textContent,'1');
 assert(get('ent-status').textContent.includes('Last collection'));
 assert(get('ent-status').textContent.includes('Checked'));
 assert.equal(writes,1);
 // Exercise the actual hub, controls and media-card renderer, not just the model counts.
 const feeds=get('ent-feeds');
 assert(cards(feeds).length>=2,'Overview must render media cards');
 for(const [tab,id,item] of [['ent-movies','movie-discovery',movie],['ent-tv','tv-discovery',series]]){
  get(tab).onclick();
  assert.equal(feeds.children[0].id,'shelf-'+id);
  assert.equal(cards(feeds).length,1);
  assert.equal(cards(feeds)[0].href,item.url);
  assert.equal(images(feeds)[0].src,item.poster);
  assert.equal(get(tab).attributes['aria-pressed'],'true');
  get('ent-list-view').onclick();
  assert.equal(descendants(feeds,x=>x.className==='ent-posters ent-list').length,1);
  get('ent-poster-view').onclick();
  assert.equal(images(feeds)[0].src,item.poster);
 }
 get('ent-movies').onclick();
 get('ent-movie-search').value='not a matching title';get('ent-movie-search').oninput();
 assert.equal(cards(feeds).length,0);
 assert.equal(descendants(feeds,x=>x.className==='ent-empty').length,1);
 get('ent-movie-reset').onclick();assert.equal(cards(feeds).length,1);
 get('ent-charts').onclick();
 assert.equal(feeds.children[0].className,'ent-shelf ent-chart');
 // Select weekly, which has a ranked item in the fixture.
 get('ent-chart-metrics').children[1].onclick();
 assert.equal(cards(feeds)[0].href,movie.url);
 get('ent-calendar').onclick();
 assert.equal(feeds.children[0].className,'ent-shelf ent-calendar');
 assert.equal(descendants(feeds,x=>x.className==='ent-calendar-grid').length,1);
 get('ent-all').onclick();assert(cards(feeds).length>=2);
 console.log('Entertainment all five tab renderers, discovery posters, compact view, filters and reset passed');
 await get('ent-refresh').onclick();
 assert.equal(writes,1);assert(get('ent-status').textContent.includes('no newer collection'));
 assert(calls.every(c=>c.url.startsWith(urls.data('entertainment','latest.json')+'?refresh=')&&c.opts.cache==='no-store'));
 assert.notEqual(calls[0].url,calls[1].url);
 next=old;await get('ent-refresh').onclick();assert(get('ent-status').textContent.includes('Refresh unavailable'));assert.equal(writes,1);
 next={version:0};await get('ent-refresh').onclick();assert.equal(writes,1);
 fail=true;await get('ent-refresh').onclick();assert.equal(writes,1);assert.equal(get('ent-summary').children[0].children[1].textContent,'1');
 assert(!get('ent-refresh').disabled);
 console.log('Entertainment refresh bypasses stale URL cache, renders newer data and preserves valid snapshot on unchanged, older, invalid and failed responses');
})().catch(e=>{console.error(e);process.exitCode=1});
