'use strict';

const ParkFacilities=(()=>{
 const M=typeof ParkModel!=='undefined'?ParkModel:require('../../model.js');
 const Carnival=typeof ParkCarnival!=='undefined'?ParkCarnival:require('./carnival.js');
 const Amenities=typeof ParkAmenities!=='undefined'?ParkAmenities:require('./amenities.js');
 const Demand=typeof ParkFacilityDemand!=='undefined'?ParkFacilityDemand:require('./demand.js');
 const Registry=typeof ParkFacilityRegistry!=='undefined'?ParkFacilityRegistry:require('./registry.js');
 const Audience=typeof ParkFacilityAudience!=='undefined'?ParkFacilityAudience:require('./audience.js');
 function create(rides,shops,carnival,demand=Demand.create()){
  const amenities=Amenities.create(demand.miss);
  function describe(build,fields){return {id:M.ownerKey(build),assetId:build.id,build,...fields};}
  const publicFacility=facility=>!facility.assetId&&!facility.build||Audience.allows(M.items[facility.assetId??facility.build?.id],'visitor');
  const registry=Registry.create({eligible:publicFacility});
  const providers=[
   {id:'ride',records:()=>rides.rides.values(),find:id=>rides.rides.get(id),sync:rides.sync,admit:rides.join,cancel:rides.cancelApproach,
    protects:(build,net,context)=>context?.builds&&build?rides.protects(context.builds,build):false,
    protectsBatch:rides.protectsBatch,describe:r=>describe(r.build,{kind:'ride',price:rides.price(r),capacity:r.def.slots.length,
    duration:r.duration,entry:r.entryKey,exit:r.exitKey,route:r.route,slots:r.def.slots,effects:{enjoyment:true},reserved:r.queue.length,
    occupied:r.riders.length,available:r.ready&&rides.open(r),busy:r.def.walkUp?!rides.hasWalkUpSpace(r):r.queue.length>=r.queueCapacity,
    eligible:g=>rides.canRide(g,r)})},
   {id:'shop',records:()=>shops.shops.values(),find:id=>shops.shops.get(id),sync:shops.sync,admit:shops.join,cancel:shops.cancelWaiting,protects:shops.protects,describe:s=>describe(s.build,{kind:'shop',price:shops.price(s),capacity:shops.capacity(s),
    duration:shops.duration(s),entry:s.access?.entry,exit:s.def.indoor?s.access?.entry:s.access?.exit,route:s.route,slots:s.def.slots,effects:s.def.effects,
    occupied:s.def.indoor?s.indoorGuests.length:s.line.length,reserved:s.def.indoor?s.line.length:0,waiting:s.def.indoor?s.line.length:0,available:!!s.access&&!M.isDown(s.build)&&!M.constructing(s.build),
    busy:s.def.indoor?s.indoorGuests.length>=shops.capacity(s)&&s.line.length>=shops.queueCapacity(s):s.line.length>=shops.capacity(s),eligible:g=>shops.canEnter(g,s)})},
   {id:'carnival',records:()=>carnival.games.values(),find:id=>carnival.games.get(id),sync:carnival.sync,admit:carnival.reserveAt,cancel:carnival.cancelWaiting,protects:carnival.protects,describe:c=>describe(c.build,{kind:'carnival',price:Carnival.price(c),capacity:c.def.capacity,
    duration:c.def.seconds,entry:c.entry,exit:c.entry,route:c.route,effects:{enjoyment:true},reserved:c.waiting.length,
    occupied:c.players.length,available:carnival.available(c),busy:c.waiting.length>=Carnival.limit(c),eligible:g=>carnival.qualifies(g,c)})},
   {id:'amenity',records:()=>amenities.sites.values(),find:id=>amenities.sites.get(id),sync:amenities.sync,admit:amenities.reserve,cancel:amenities.cancel,protects:amenities.protects,describe:a=>describe(a.build,{kind:'amenity',price:0,capacity:a.def.slots.length,
    duration:a.def.seconds,entry:a.entry,exit:a.entry,route:a.route,slots:a.def.slots,effects:a.def.effects,
    occupied:[...a.claims.values()].filter(g=>g.stage==='resting').length,reserved:[...a.claims.values()].filter(g=>g.stage!=='resting').length,
    available:amenities.open(a),busy:a.claims.size>=a.def.slots.length,eligible:Amenities.admits})}
  ];
  for(const provider of providers)registry.register(provider);
  return {...registry,sync:(builds,net)=>registry.sync(builds.filter(build=>Audience.allows(M.items[build.id],'visitor')),net),amenities,reportMiss:demand.miss,demandSummary:()=>Demand.summarize(demand,registry.all())};
 }
 return {create,seatPose:Amenities.seatPose,createDemand:Demand.create};
})();
if(typeof module!=='undefined')module.exports=ParkFacilities;
