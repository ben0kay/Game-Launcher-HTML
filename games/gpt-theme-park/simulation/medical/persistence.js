'use strict';

// Ordinary guests are transient. Save the minimum public-path patient snapshot
// and reconcile assignments through the normal dispatcher after reloading.
const ParkMedicalPersistence=(()=>{
 const numbers=['age','pace','money','hunger','thirst','toilet','stamina','mood','boredom','visitTime','ridesTaken','heading'];
 const strings=['name','gender','accessibility','departureReason'];
 const integer=value=>Number.isSafeInteger(value)&&value>=0;
 const positive=value=>Number.isFinite(value)&&value>=0;
 function patient(g){
  const out={};
  for(const key of numbers)if(Number.isFinite(g?.[key]))out[key]=g[key];
  for(const key of strings)if(typeof g?.[key]==='string')out[key]=g[key].slice(0,80);
  return out;
 }
 function source(raw){
  const result={type:raw.type.slice(0,80),id:integer(raw.id)?raw.id:String(raw.id??'').slice(0,80)};
  if(typeof raw.assetId==='string')result.assetId=raw.assetId.slice(0,80);
  return result;
 }
 function normalize(raw){
  if(!raw||!integer(raw.rng)||raw.rng>0xffffffff)return undefined;
  const ids=new Set(),patients=new Set(),active=[];
  for(const row of Array.isArray(raw.active)?raw.active.slice(0,64):[]){
   if(!integer(row?.id)||!integer(row.patientId)||!integer(row.entry)||
    ids.has(row.id)||patients.has(row.patientId)||!positive(row.elapsed)||!positive(row.progress)||
    typeof row.source?.type!=='string'||!['minor','major','critical'].includes(row.severity))continue;
   ids.add(row.id);patients.add(row.patientId);
   const advanced={};
   if(row.severity!=='minor'){
    const bed=row.bed,transport=row.transport;
    advanced.phase=['response','transporting','recovering','discharging','assisting'].includes(row.phase)?row.phase:'response';
    for(const key of ['recovery','recoveryTime','careWait','assistanceTime'])if(positive(row[key]))advanced[key]=row[key];
    if(['recovered','critical-discharge','park-closed','care-unavailable','timeout','cancelled'].includes(row.dischargeReason))advanced.dischargeReason=row.dischargeReason;
    if(typeof bed?.owner==='string'&&/^-?\d+:-?\d+$/.test(bed.owner)&&typeof bed.assetId==='string'&&
       integer(bed.bed)&&bed.bed<64&&integer(bed.rotation)&&bed.rotation<4)advanced.bed={owner:bed.owner,assetId:bed.assetId,bed:bed.bed,rotation:bed.rotation};
    if(Number.isFinite(transport?.x)&&Number.isFinite(transport.z)&&Number.isFinite(transport.heading))
     advanced.transport={x:transport.x,z:transport.z,heading:transport.heading};
   }
   active.push({id:row.id,patientId:row.patientId,entry:row.entry,severity:row.severity,
    source:source(row.source),
    elapsed:row.elapsed,waiting:positive(row.waiting)?row.waiting:row.elapsed,progress:row.progress,patient:patient(row.patient),...advanced});
  }
  const serial=Math.max(integer(raw.serial)?raw.serial:0,...ids);
  return {rng:raw.rng,serial,active,resolved:integer(raw.resolved)?raw.resolved:0,unmet:integer(raw.unmet)?raw.unmet:0};
 }
 return {normalize,patient,source};
})();
if(typeof module!=='undefined')module.exports=ParkMedicalPersistence;
