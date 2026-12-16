'use strict';
// TEMPORARY SIM-PROF: capture-only diagnostics. Simulation callers use an
// optional injected sink; no gameplay imports, saved fields or RNG.
const ParkSimulationProfile=(()=>{
 const SAMPLE_STRIDE=32;
 const definitions=Object.freeze([
  Object.freeze({id:'visitor.node-decisions',label:'Public node decisions',unit:'decisions',kind:'counter',mode:'exact',group:'visitor'}),
  Object.freeze({id:'visitor.straight-ride-waypoints-skipped',label:'Straight ride waypoints using direct continuation',unit:'waypoints',kind:'counter',mode:'exact',group:'visitor'}),
  Object.freeze({id:'visitor.destination-decisions',label:'Activity destination searches',unit:'decisions',kind:'counter',mode:'exact',group:'visitor'}),
  Object.freeze({id:'visitor.provider-candidates',label:'Activity providers tested after priority gate',unit:'candidates',kind:'counter',mode:'exact',group:'visitor'}),
  Object.freeze({id:'visitor.recreation-candidates',label:'Recreation offer providers tested',unit:'candidates',kind:'counter',mode:'exact',group:'visitor'}),
  Object.freeze({id:'visitor.ride-candidates',label:'Ride records checked for destination offers',unit:'candidates',kind:'counter',mode:'exact',group:'visitor'}),
  Object.freeze({id:'visitor.shop-candidates',label:'Shop records checked for destination offers',unit:'candidates',kind:'counter',mode:'exact',group:'visitor'}),
  Object.freeze({id:'visitor.carnival-candidates',label:'Carnival records checked for destination offers',unit:'candidates',kind:'counter',mode:'exact',group:'visitor'}),
  Object.freeze({id:'visitor.stationary-queue-samples',label:'Ride lane samples performed at unchanged queue distance',unit:'samples',kind:'counter',mode:'exact',group:'visitor'}),
  Object.freeze({id:'visitor.stationary-queue-skipped',label:'Unchanged ride lane pose samples avoided by Astra',unit:'samples',kind:'counter',mode:'exact',group:'visitor'}),
  Object.freeze({id:'visitor.population-added',label:'Visitors added during simulation',unit:'people',kind:'counter',mode:'exact',group:'visitor'}),
  Object.freeze({id:'visitor.population-removed',label:'Visitors removed during simulation',unit:'people',kind:'counter',mode:'exact',group:'visitor'}),
  Object.freeze({id:'visitor.cache-reconciliations',label:'Crowd population cache reconciliations',unit:'events',kind:'counter',mode:'exact',group:'visitor'}),
  Object.freeze({id:'visitor.atlas-pruned',label:'Atlas templates removed by population pruning',unit:'templates',kind:'counter',mode:'exact',group:'visitor'}),
  Object.freeze({"id":"visitor.scenery","label":"Scenery exposure check","kind":"timing","mode":"sampled","group":"visitor"}),
  Object.freeze({"id":"visitor.cleanliness","label":"Cleanliness exposure and memory","kind":"timing","mode":"sampled","group":"visitor"}),
  Object.freeze({"id":"visitor.weather","label":"Weather exposure","kind":"timing","mode":"sampled","group":"visitor"}),
  Object.freeze({"id":"visitor.security-comfort","label":"Security discomfort","kind":"timing","mode":"sampled","group":"visitor"}),
  Object.freeze({"id":"visitor.needs","label":"Core needs / deferred needs","kind":"timing","mode":"sampled","group":"visitor"}),
  Object.freeze({id:'visitor.needs-execution',label:'Needs integration executed within the sampled routine scope',kind:'timing',mode:'sampled',group:'visitor'}),
  Object.freeze({id:'visitor.node-decision-time',label:'Public node decision including event flush and route selection',kind:'timing',mode:'exact',group:'visitor'}),
  Object.freeze({id:'visitor.environment',label:'Cached environmental exposure (optimized brain)',kind:'timing',mode:'sampled',group:'visitor'}),
  Object.freeze({"id":"visitor.security-observe","label":"Security observation","kind":"timing","mode":"sampled","group":"visitor"}),
  Object.freeze({"id":"visitor.weather-decision","label":"Weather purchase eligibility","kind":"timing","mode":"sampled","group":"visitor"}),
  Object.freeze({"id":"visitor.departure","label":"Departure checks","kind":"timing","mode":"sampled","group":"visitor"}),
  Object.freeze({"id":"visitor.entertainment","label":"Entertainment encounter checks","kind":"timing","mode":"sampled","group":"visitor"}),
  Object.freeze({"id":"visitor.waste","label":"Waste disposal update","kind":"timing","mode":"sampled","group":"visitor"}),
  Object.freeze({"id":"visitor.screening","label":"Entrance screening visitor update","kind":"timing","mode":"sampled","group":"visitor"}),
  Object.freeze({"id":"visitor.security-advance","label":"Security incident update","kind":"timing","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.security-detection","label":"Security detection (CCTV / guards / reports)","kind":"timing","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.security-deterrence","label":"Security deterrence lookup","kind":"timing","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.screening-advance","label":"Entrance screening update","kind":"timing","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.weather-advance","label":"Weather decision clock","kind":"timing","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.medical-roll","label":"Ride completion medical check","kind":"timing","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.price","label":"Purchase decision","kind":"timing","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.activity-shops","label":"Activity update: shops","kind":"timing","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.activity-rides","label":"Activity update: rides","kind":"timing","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.activity-carnival","label":"Activity update: carnival","kind":"timing","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.activity-rest","label":"Activity update: rest","kind":"timing","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.activity-medical-patient","label":"Activity update: medical-patient","kind":"timing","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.scenery-positive","label":"Positive scenery exposure samples","unit":"samples","kind":"counter","mode":"sampled","group":"visitor"}),
  Object.freeze({"id":"visitor.cleanliness-positive","label":"Positive cleanliness exposure samples","unit":"samples","kind":"counter","mode":"sampled","group":"visitor"}),
  Object.freeze({"id":"visitor.cleanliness-loss","label":"Requested rubbish mood loss (before clamping)","unit":"mood points","kind":"counter","mode":"sampled","group":"visitor"}),
  Object.freeze({"id":"visitor.weather-loss","label":"Requested weather mood loss (before clamping)","unit":"mood points","kind":"counter","mode":"sampled","group":"visitor"}),
  Object.freeze({"id":"visitor.price-accepted","label":"Accepted purchase quotes","unit":"decisions","kind":"counter","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.price-refused","label":"Too-expensive purchase quotes","unit":"decisions","kind":"counter","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.price-unaffordable","label":"Unaffordable purchase quotes","unit":"decisions","kind":"counter","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.entertainment-queries","label":"Entertainment queries","unit":"queries","kind":"counter","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.entertainment-candidates","label":"Entertainment candidates","unit":"candidates","kind":"counter","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.entertainment-encounters","label":"Entertainment encounters","unit":"encounters","kind":"counter","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.waste-pings","label":"Waste search requests","unit":"queries","kind":"counter","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.waste-nodes","label":"Waste search nodes","unit":"nodes","kind":"counter","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.waste-failed","label":"Failed waste deposits","unit":"events","kind":"counter","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"visitor.waste-placement","label":"Ground mess placement attempts","unit":"events","kind":"counter","mode":"exact","group":"visitor"}),
  Object.freeze({"id":"staff.dispatch","group":"staff","label":"Staff dispatch","kind":"timing","mode":"exact"})
 ]);
 // Future diagnostics register stable IDs in debug-owned modules. Snapshot the
 // registry once at capture start, never register per guest or per frame.
 function createRegistry(entries=definitions){
  const byId=new Map();
  function register(entry){
   const {id,group,label,kind,mode,unit}=entry;
   if(!/^[a-z][a-z0-9]*(?:\.[a-z][a-z0-9-]*)+$/.test(id)||byId.has(id)||
      !['visitor','staff','shared'].includes(group)||typeof label!=='string'||!label.trim()||
      !['timing','counter'].includes(kind)||!['sampled','exact'].includes(mode)||
      kind==='counter'&&(typeof unit!=='string'||!unit.trim()))throw Error('Invalid or duplicate simulation metric: '+id);
   byId.set(id,Object.freeze({id,group,label,kind,mode,...(kind==='counter'?{unit}:{})}));
  }
  for(const entry of entries)register(entry);
  return {register,snapshot:()=>[...byId.values()]};
 }
 function create({clock=()=>performance.now(),registry=createRegistry(),include=()=>true,needsCauses=[]}={}){
  for(const cause of needsCauses)registry.register({id:'visitor.needs-'+cause,label:'Needs execution: '+cause+' (sampled routine integration only)',kind:'timing',mode:'sampled',group:'visitor'});
  const descriptors=registry.snapshot().filter(include),lookup=new Map(descriptors.map(d=>[d.id,d]));
  let frame=null,sequence=0,offset=0;
  function beginFrame(){
   offset=sequence++%SAMPLE_STRIDE;
   frame={offset,metrics:Object.create(null)};
  }
  function sampleVisitor(index){return frame!==null&&Number.isSafeInteger(index)&&index>=0&&index%SAMPLE_STRIDE===offset}
  function mark(){return frame?clock():undefined}
  function item(id,kind){
   if(!frame||lookup.get(id)?.kind!==kind)return null;
   return frame.metrics[id]??=( {calls:0,total:0,peak:0} );
  }
  function end(id,start,detailId){
   if(!Number.isFinite(start)||!frame)return;
   const row=item(id,'timing');if(!row)return;
   const ms=Math.max(0,clock()-start);
   row.calls++;row.total+=ms;row.peak=Math.max(row.peak,ms);
   if(detailId){const detail=item(detailId,'timing');if(detail){detail.calls++;detail.total+=ms;detail.peak=Math.max(detail.peak,ms);}}
  }
  function count(id,value=1){
   if(!Number.isFinite(value)||!frame)return;
   const row=item(id,'counter');if(!row)return;
   row.calls++;row.total+=value;row.peak=row.calls===1?value:Math.max(row.peak,value);
  }
  function finishFrame(){
   if(!frame)return null;
   const data={definitions:descriptors,metrics:frame.metrics};
   frame=null;return data;
  }
  return {beginFrame,sampleVisitor,mark,end,count,finishFrame};
 }
 function summarize(samples){
  const frames=samples.filter(s=>s.simulationMechanics).map(s=>s.simulationMechanics);
  if(!frames.length)return null;
  const rows=new Map();
  for(const f of frames){
   for(const d of f.definitions){
    let row=rows.get(d.id);
    if(!row){row={...d,calls:0,total:0,peak:null,frames:0};rows.set(d.id,row);}
    const m=f.metrics[d.id];row.frames++;
    if(!m)continue;
    row.calls+=m.calls;row.total+=m.total;row.peak=row.peak===null?m.peak:Math.max(row.peak,m.peak);
   }
  }
  const round=(v,n=6)=>+v.toFixed(n);
  const metrics=Object.fromEntries([...rows].map(([id,r])=>{
   const meta={group:r.group,label:r.label,mode:r.mode,kind:r.kind,calls:r.calls,frames:r.frames};
   if(r.kind==='timing')return [id,{...meta,measuredTotalMs:round(r.total),measuredMsPerFrame:round(r.total/r.frames),meanCallMs:r.calls?round(r.total/r.calls):null,peakCallMs:r.peak===null?null:round(r.peak)}];
   return [id,{...meta,unit:r.unit,total:round(r.total),peakValue:r.peak===null?null:round(r.peak)}];
  }));
  return {version:1,frames:frames.length,visitorSampleStride:SAMPLE_STRIDE,metrics};
 }
 return {createRegistry,create,summarize,SAMPLE_STRIDE};
})();
if(typeof module!=='undefined')module.exports=ParkSimulationProfile;
