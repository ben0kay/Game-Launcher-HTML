'use strict';
const fs=require('node:fs');
const Model=require('./data-model.js'),{adapters}=require('./providers.cjs');
const {enrich}=require('./tv-details.cjs'),MovieReleases=require('./movie-releases.cjs');
const Charts=require('./chart-data.js'),Netflix=require('./netflix-charts.cjs');
async function collect(previous,options={}){
 const now=options.now||new Date(),generatedAt=now.toISOString(),services=options.services||adapters(options.token||'',now),feeds={};
 let cursor=0;
 async function worker(){while(cursor<Model.allFeeds.length){const f=Model.allFeeds[cursor++];try{const items=await services[f.provider](f);const d={status:'ok',updatedAt:generatedAt,error:null,items};if(!Model.validFeed(d,f))throw Object.assign(Error('invalid feed'),{code:'invalid-normalized-data'});feeds[f.id]=d}catch(err){
  const old=previous?.version===1&&previous.region==='CA'?previous?.feeds?.[f.id]:null;
  const keep=Model.validFeed(old,f)&&old.updatedAt!==null;const missing=err.code==='missing-token';
  const code=typeof err.code==='string'&&/^[a-z0-9-]{1,64}$/.test(err.code)?err.code:'collection-failed';
  feeds[f.id]={status:keep?'stale':missing?'unconfigured':'unavailable',updatedAt:keep?old.updatedAt:null,error:code,items:keep?old.items:[]};
 }}}
 await Promise.all(Array.from({length:3},worker));
 await enrich(feeds,services);
 await MovieReleases.enrich(feeds,previous,services,now);
 const snapshot={version:1,region:'CA',generatedAt,feeds:Object.fromEntries(Model.allFeeds.map(f=>[f.id,feeds[f.id]])),chartHistory:Charts.history(previous,feeds)};
 if(!options.services||options.netflixLoader)snapshot.netflix=await Netflix.collect(previous?.netflix,now,options.netflixLoader);
 else if(Charts.validNetflix(previous?.netflix))snapshot.netflix=previous.netflix;if(!Model.valid(snapshot))throw Error('Snapshot validation failed');return snapshot;
}
async function main(){const [prior,out]=process.argv.slice(2);if(!prior||!out)throw Error('Usage: node entertainment/collect.cjs previous.json latest.json');let prev={};try{prev=JSON.parse(fs.readFileSync(prior,'utf8'))}catch(err){if(err.code!=='ENOENT'&&!(err instanceof SyntaxError))throw err}
 const snapshot=await collect(prev,{token:process.env.TMDB_READ_TOKEN||''});fs.writeFileSync(out,JSON.stringify(snapshot)+'\n');for(const f of Model.allFeeds){const d=snapshot.feeds[f.id];console.log(f.id+': '+d.status+' ('+d.items.length+')'+(d.error?' · '+d.error:''));}if(snapshot.netflix)console.log('netflix-ca: '+snapshot.netflix.status);
}
if(require.main===module)main().catch(()=>{console.error('Entertainment collection failed');process.exitCode=1});
module.exports={collect};
