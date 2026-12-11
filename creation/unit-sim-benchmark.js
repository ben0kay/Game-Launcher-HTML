'use strict';
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./unit-sim-core.js'):root.UnitSim);if(typeof module==='object'&&module.exports)module.exports=api;else root.UnitSimBenchmark=api})(typeof globalThis!=='undefined'?globalThis:this,function(S){
function settings(o={}){const int=(v,d,a,b)=>Math.min(b,Math.max(a,Math.round(Number.isFinite(Number(v))?Number(v):d)));return {ticks:int(o.ticks,600,60,1800),repeats:int(o.repeats,3,1,5),warmup:30}}
function summarize(values){const v=values.slice().sort((a,b)=>a-b),q=p=>v[Math.max(0,Math.ceil(v.length*p)-1)]??0;return {mean:v.reduce((a,b)=>a+b,0)/Math.max(1,v.length),p50:q(.5),p95:q(.95),p99:q(.99),max:v.at(-1)??0,misses:v.filter(x=>x>1000/60).length,samples:v.length}}
function run(config,options={},clock=()=>performance.now(),progress=()=>{}){const o=settings(options),c=S.normalize(config),initial=S.create(c),fingerprint=S.fingerprint(initial),all=[],phase={},trials=[],qualitySamples=[],start=clock();let diagnosticMs=0;
for(let trial=0;trial<o.repeats;trial++){const warm=S.create(c);for(let i=0;i<o.warmup;i++)S.step(warm);const sim=S.create(c),samples=[];let prev=null;const qualityTrial=[];
 for(let i=0;i<o.ticks;i++){const t=clock();S.step(sim,clock);const elapsed=clock()-t;all.push(elapsed);samples.push(elapsed);for(const [k,v] of Object.entries(sim.phaseTimes||{}))phase[k]=(phase[k]||0)+v;
 if((i+1)%30===0||i===o.ticks-1){const q0=clock(),q=S.quality(sim,prev);diagnosticMs+=clock()-q0;prev=q.next;qualityTrial.push({tick:sim.tick,...q.metrics});}
 if((i+1)%60===0||i===o.ticks-1)progress({trial:trial+1,repeats:o.repeats,tick:i+1,ticks:o.ticks});}
 const snap=S.snapshot(sim);trials.push({timing:summarize(samples),totals:snap.totals,peakCorrection:snap.peakCorrection,final:qualityTrial.at(-1)});if(trial===0)qualitySamples.push(...qualityTrial)}
 const final=trials[0].final,totals=trials[0].totals;return {schema:'nexus-unit-benchmark-v4',engine:S.snapshot(initial).engine,config:c,fingerprint,...o,timing:summarize(all),phaseMs:Object.fromEntries(Object.entries(phase).map(([k,v])=>[k,v/all.length])),diagnosticMs,wallMs:clock()-start,trials,qualitySamples,final,totals,peakCorrection:trials[0].peakCorrection,rangeOpportunity:totals.aliveUnitTicks?totals.inRange/totals.aliveUnitTicks:null,qualityDeterministic:trials.every(t=>t.peakCorrection===trials[0].peakCorrection&&JSON.stringify(t.totals)===JSON.stringify(totals)&&JSON.stringify(t.final)===JSON.stringify(final))}}
return Object.freeze({settings,summarize,run});
});
