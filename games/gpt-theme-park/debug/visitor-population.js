'use strict';
const ParkVisitorPopulation=(()=>{
 const B=typeof ParkVisitorBalance!=='undefined'?ParkVisitorBalance:require('../simulation/visitors/behaviour-settings.js');
 const Q=typeof ParkQueuePatience!=='undefined'?ParkQueuePatience:require('../simulation/visitors/queue-patience.js');
 const Policy=typeof ParkRecreationPolicy!=='undefined'?ParkRecreationPolicy:require('../simulation/visitors/recreation-policy.js');
 const Urgency=typeof ParkVisitorUrgency!=='undefined'?ParkVisitorUrgency:require('../simulation/visitors/urgency.js');
 const defaultLabels=Object.freeze({...Urgency.serviceLabels,...Policy.labels});
 const labelsFor=sim=>sim?.recreationPolicy&&sim.recreationPolicy!==Policy?{...Urgency.serviceLabels,...sim.recreationPolicy.labels}:defaultLabels;
 const sizes=[100,500,1000,5000,10000],channels=Object.freeze(Object.keys(defaultLabels));
 const presets={normal:{label:'Normal arrivals'},family:{label:'Family day',groups:[.35,.15,.48,.02]},teen:{label:'Teenage invasion',groups:[.05,.8,.13,.02]},senior:{label:'Senior outing',groups:[0,.02,.18,.8]},hungry:{label:'Hungry visitors',ranges:{hunger:[75,100]}},hot:{label:'Hot summer day',ranges:{thirst:[75,100]}},budget:{label:'Low-budget visitors',ranges:{money:[3,15]}},impatient:{label:'Impatient crowd',patience:.5},tired:{label:'Exhausted visitors',ranges:{stamina:[10,35]}},custom:{label:'Custom test visitor'}};
 const defaults={preset:'normal',count:1000,seed:12345,rideId:'coaster',wait:60};
 const clamp=(n,min,max,fallback)=>Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback;
 function normalize(raw={},rides=null){return {preset:Object.hasOwn(presets,raw.preset)?raw.preset:'normal',count:sizes.includes(raw.count)?raw.count:1000,seed:Math.floor(clamp(raw.seed,0,4294967295,12345)),rideId:typeof raw.rideId==='string'&&(!rides||rides.includes(raw.rideId))?raw.rideId:rides?.[0]??'coaster',wait:clamp(raw.wait,0,240,60)}}
 function rng(seed){let s=seed>>>0;return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)}
 const ranges=[[7,13],[13,19],[19,65],[65,83]];
 function scenarioFor(config,random,custom={}){
  const preset=presets[config.preset],range=a=>a[0]+(a[1]-a[0])*random();let age=Math.floor(range(B.arrival.age));
  if(preset.groups){let r=random(),i=preset.groups.findIndex(w=>(r-=w)<0);age=Math.floor(range(ranges[i<0?3:i]))}
  const gender=random()<.5?'male':'female',d=random(),g={age,gender,mobility:d<.055?'wheelchair':d<.10?'cane':'walking',patienceMultiplier:preset.patience??1};
  for(const key of ['money','hunger','thirst','toilet','stamina','mood']){const n=range(preset.ranges?.[key]??B.arrival[key]);g[key]=key==='money'?Math.floor(n):n}
  if(config.preset==='custom'){for(const key of ['money','hunger','thirst','toilet','stamina','mood'])g[key]=clamp(custom[key],0,100,g[key]);if(['walking','cane','wheelchair'].includes(custom.mobility))g.mobility=custom.mobility;if(['male','female'].includes(custom.gender))g.gender=custom.gender}
  return g;
 }
 function cumulative(wait,threshold,interval){if(!Number.isFinite(threshold)||threshold<=0||!Number.isFinite(interval)||interval<=0)return 0;let survival=1;for(let t=threshold;t<=wait+1e-8;t+=interval)survival*=1-Q.probability(t,threshold);return 1-survival}
 const bucket=channels=>({count:0,activityCount:0,queueCount:0,choices:Object.fromEntries(channels.map(c=>[c,0])),thrill:0,shopping:0,threshold:0,abandonment:0});
 function add(b,p,c,s){b.count++;if(!p)return;b.activityCount++;for(const k of Object.keys(b.choices))b.choices[k]+=p.probabilities[k]??0;b.thrill+=p.guest.personality.thrill;b.shopping+=p.guest.personality.shopping;if(p.queue){b.queueCount++;b.threshold+=p.queue.threshold;b.abandonment+=cumulative(c.wait,p.queue.threshold,s.queue.checkSeconds)}}
 function summary(b){const mean=(n,d)=>d?n/d:null;return {count:b.count,activityCount:b.activityCount,queueCount:b.queueCount,choices:Object.fromEntries(Object.keys(b.choices).map(k=>[k,mean(b.choices[k],b.activityCount)])),meanThrill:mean(b.thrill,b.activityCount),meanShopping:mean(b.shopping,b.activityCount),meanQueueThreshold:mean(b.threshold,b.queueCount),queueAbandonment:mean(b.abandonment,b.queueCount)}}
 function create(sim,draft,raw,custom){
  const config=normalize(raw,sim.queueRideOptions().map(r=>r.id)),active=B.normalizeTuning(sim.tuning),candidate=B.normalizeTuning(draft),a=sim.prepareVisitorPreview(active),b=sim.prepareVisitorPreview(candidate),random=rng(config.seed),keys=Object.keys(labelsFor(sim)),totals=[bucket(keys),bucket(keys)],groups=B.ageProfiles.map(p=>({label:p.label,active:bucket(keys),draft:bucket(keys)}));let done=0;
  return {config,get done(){return done},step(limit=25){const end=Math.min(config.count,done+Math.max(1,Math.min(100,Math.floor(limit)||25)));for(;done<end;done++){const g=scenarioFor(config,random,custom),seed=Math.floor(random()*4294967296),group=groups[B.ageProfiles.findIndex(p=>g.age<p.before)],ap=a(g,rng(seed),config.rideId,config.wait),bp=b(g,rng(seed),config.rideId,config.wait);add(totals[0],ap,config,active);add(group.active,ap,config,active);add(totals[1],bp,config,candidate);add(group.draft,bp,config,candidate)}return done===config.count},result(){return {kind:'paired-gate-forecast',config:{...config},sampled:done,active:summary(totals[0]),draft:summary(totals[1]),ageGroups:groups.map(g=>({label:g.label,active:summary(g.active),draft:summary(g.draft)})),notes:['Expected next-choice shares, not observed visits. Same random samples; current offers can change during testing. Pause the park for stable offers.','Queue estimate assumes continuous waiting without boarding, closure or other departures, regardless of ride eligibility.','Normal arrivals use direct-arrival age range, not the transport family mix. Custom uses test visitor needs, budget and mobility with varied ages/personality.']}}};
 }
 function settingsFrom(raw){const s=raw?.settings;if(raw?.reportVersion!==1||!['visitor-lab-balance','visitor-lab-preset'].includes(raw.kind)||!s||!Array.isArray(s.ageProfiles)||s.ageProfiles.length!==B.ageProfiles.length)throw Error('Not a supported Visitor Lab report.');const valid=(o,fields)=>Object.keys(fields).every(k=>((k==='exhibition'||k==='experience')&&o?.[k]===undefined)||(Number.isFinite(o?.[k])&&o[k]>=fields[k][1]&&o[k]<=fields[k][2]));if(!s.ageProfiles.every(o=>valid(o,B.ageFields))||!valid(s.decisions,B.decisionFields)||!valid(s.queue,B.queueFields))throw Error('Invalid or incomplete balance fields.');if(s.urgency!==undefined&&(!s.urgency||Object.keys(B.urgency).some(k=>!Array.isArray(s.urgency[k])||s.urgency[k].length!==B.urgencyKnots.length||s.urgency[k].some((n,i)=>!Number.isFinite(n)||n<0||n>99||(i===0&&n!==0)))))throw Error('Invalid need urgency curves.');return B.normalizeTuning(s)}
 const key='gpt-theme-park-visitor-lab-presets-v1';
 function loadPresets(storage){try{const raw=JSON.parse(storage.getItem(key)||'[]');return Array.isArray(raw)?raw.filter(p=>{try{return typeof p.name==='string'&&p.name.length>0&&p.name.length<=50&&!!settingsFrom(p)}catch{return false}}).slice(0,20):[]}catch{return []}}
 function storePresets(storage,records){storage.setItem(key,JSON.stringify(records.slice(0,20)))}
 return {sizes,channels,labelsFor,presets,defaults,normalize,rng,scenarioFor,cumulative,create,settingsFrom,loadPresets,storePresets};
})();
if(typeof module!=='undefined')module.exports=ParkVisitorPopulation;
