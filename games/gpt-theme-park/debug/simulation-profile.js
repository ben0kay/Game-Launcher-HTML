'use strict';
// TEMPORARY SIM-PROF: capture-only diagnostics. Simulation callers use an
// optional injected sink; no gameplay imports, saved fields or RNG.
const ParkSimulationProfile=(()=>{
 const SAMPLE_STRIDE=32;
 const definitions=Object.freeze([
  Object.freeze({id:'visitor.scenery',group:'visitor',label:'Scenery exposure check',kind:'timing',mode:'sampled'}),
  Object.freeze({id:'staff.dispatch',group:'staff',label:'Staff dispatch',kind:'timing',mode:'exact'})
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
 function create({clock=()=>performance.now(),registry=createRegistry()}={}){
  const descriptors=registry.snapshot(),lookup=new Map(descriptors.map(d=>[d.id,d]));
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
  function end(id,start){
   if(!Number.isFinite(start)||!frame)return;
   const row=item(id,'timing');if(!row)return;
   const ms=Math.max(0,clock()-start);
   row.calls++;row.total+=ms;row.peak=Math.max(row.peak,ms);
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
