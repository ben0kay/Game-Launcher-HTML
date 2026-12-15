'use strict';

const ParkFacilities=(()=>{
 const M=typeof ParkModel!=='undefined'?ParkModel:require('../../model.js');
 const Carnival=typeof ParkCarnival!=='undefined'?ParkCarnival:require('./carnival.js');
 const Amenities=typeof ParkAmenities!=='undefined'?ParkAmenities:require('./amenities.js');
 const Demand=typeof ParkFacilityDemand!=='undefined'?ParkFacilityDemand:require('./demand.js');
 const Registry=typeof ParkFacilityRegistry!=='undefined'?ParkFacilityRegistry:require('./registry.js');
 const MedicalFacilities=typeof ParkMedicalFacilities!=='undefined'?ParkMedicalFacilities:require('../medical/facilities.js');
 const Audience=typeof ParkFacilityAudience!=='undefined'?ParkFacilityAudience:require('./audience.js');
 function create(rides,shops,carnival,demand=Demand.create(),canAdmit){
  const amenities=Amenities.create(demand.miss),medical=MedicalFacilities.create(M);
  function describe(build,fields){return {id:M.ownerKey(build),assetId:build.id,build,...fields};}
  const publicFacility=facility=>!facility.assetId&&!facility.build||Audience.allows(M.items[facility.assetId??facility.build?.id],'visitor');
  const registry=Registry.create({eligible:publicFacility,canAdmit,resolveOperational:M.operationalState});
  const providers=[
   {id:'ride',records:()=>rides.rides.values(),find:id=>rides.rides.get(id),sync:(builds,net,park,scope)=>rides.sync(builds,net,park,null,scope),admit:rides.join,cancel:rides.cancelApproach,
    protects:(build,net,context)=>context?.builds&&build?rides.protects(context.builds,build):false,
    protectsBatch:rides.protectsBatch,
    operational:r=>({ready:!!r.ready,connected:r.ready?true:null,evacuating:r.evacuating,broken:r.broken,queue:r.queue,riders:r.riders}),
    describe:r=>describe(r.build,{kind:'ride',price:rides.price(r),capacity:r.def.slots.length,
    duration:r.duration,entry:r.entryKey,exit:r.exitKey,route:r.route,slots:r.def.slots,effects:{enjoyment:true},reserved:r.queue.length,
    occupied:r.riders.length,available:rides.available(r),busy:r.def.walkUp?!rides.hasWalkUpSpace(r):r.queue.length>=r.queueCapacity,
    eligible:g=>rides.canRide(g,r)})},
   {id:'shop',records:()=>shops.shops.values(),find:id=>shops.shops.get(id),sync:shops.sync,admit:shops.join,cancel:shops.cancelWaiting,protects:shops.protects,
    operational:s=>({connected:!!s.access,ready:!!s.access}),describe:s=>describe(s.build,{kind:'shop',price:shops.price(s),capacity:shops.capacity(s),
    duration:shops.duration(s),entry:s.access?.entry,exit:s.def.indoor?s.access?.entry:s.access?.exit,route:s.route,slots:s.def.slots,effects:s.def.effects,
    occupied:s.def.indoor?s.indoorGuests.length:s.line.length,reserved:s.def.indoor?s.line.length:0,waiting:s.def.indoor?s.line.length:0,available:shops.available(s),
    busy:s.def.pairedPlay?shops.pairedBusy(s)||s.indoorGuests.length>=shops.capacity(s):s.def.indoor?s.indoorGuests.length>=shops.capacity(s)&&s.line.length>=shops.queueCapacity(s):s.line.length>=shops.capacity(s),eligible:g=>shops.canEnter(g,s)})},
   {id:'carnival',records:()=>carnival.games.values(),find:id=>carnival.games.get(id),sync:carnival.sync,admit:carnival.reserveAt,cancel:carnival.cancelWaiting,protects:carnival.protects,
    operational:c=>({connected:Number.isInteger(c.entry)&&c.entry>=0,ready:!!c.ready,evacuating:c.evacuating}),describe:c=>describe(c.build,{kind:'carnival',price:Carnival.price(c),capacity:c.def.capacity,
    duration:c.def.seconds,entry:c.entry,exit:c.entry,route:c.route,effects:{enjoyment:true},reserved:c.waiting.length,
    occupied:c.players.length,available:carnival.available(c),busy:c.waiting.length>=Carnival.limit(c),eligible:g=>carnival.qualifies(g,c)})},
   {id:'amenity',records:()=>amenities.sites.values(),find:id=>amenities.sites.get(id),sync:amenities.sync,admit:amenities.reserve,cancel:amenities.cancel,protects:amenities.protects,
    operational:a=>({connected:!!a.ready,ready:!!a.ready}),describe:a=>describe(a.build,{kind:'amenity',price:0,capacity:a.def.slots.length,
    duration:a.def.seconds,entry:a.entry,exit:a.entry,route:a.route,slots:a.def.slots,effects:a.def.effects,
    occupied:[...a.claims.values()].filter(g=>g.stage==='resting').length,reserved:[...a.claims.values()].filter(g=>g.stage!=='resting').length,
    available:amenities.open(a),busy:a.claims.size>=a.def.slots.length,eligible:Amenities.admits})}
  ];
  for(const provider of [...providers,medical.provider])registry.register(provider);
  return {...registry,sync:(builds,net,park,scope)=>registry.sync(builds.filter(build=>Audience.allows(M.items[build.id],'visitor')),net,park,scope),amenities,medical,reportMiss:demand.miss,demandSummary:()=>Demand.summarize(demand,registry.all())};
 }
 return {create,seatPose:Amenities.seatPose,createDemand:Demand.create};
})();
if(typeof module!=='undefined')module.exports=ParkFacilities;
