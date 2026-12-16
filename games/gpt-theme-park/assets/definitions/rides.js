'use strict';
const ParkRideDefinitions=(()=>{
 const TrackProfiles=typeof ParkTrackProfiles!=='undefined'?ParkTrackProfiles:require('../../simulation/tracks/profiles.js');
 const carousel=typeof ParkCarouselDefinition!=='undefined'?ParkCarouselDefinition:require('../buildings/rides/gentle/merry-go-round/definition.js');
 const ferris=typeof ParkFerrisDefinition!=='undefined'?ParkFerrisDefinition:require('../buildings/rides/gentle/ferris-wheel/definition.js');
 const roundabout=typeof ParkRoundaboutDefinition!=='undefined'?ParkRoundaboutDefinition:require('../buildings/rides/children/mini-swing-roundabout/definition.js');
 const miniature_railway=typeof ParkMiniatureRailwayDefinition!=='undefined'?ParkMiniatureRailwayDefinition:require('../buildings/rides/children/little-meadow-railway/definition.js');
 const cyclone=typeof ParkCycloneDefinition!=='undefined'?ParkCycloneDefinition:require('../buildings/rides/thrill/cyclone/definition.js');
 const abyssDrop=typeof ParkDropTowerDefinition!=='undefined'?ParkDropTowerDefinition:require('../buildings/rides/thrill/abyss-drop/definition.js');
 const kraken=typeof ParkKrakenDefinition!=='undefined'?ParkKrakenDefinition:require('../buildings/rides/thrill/kraken/definition.js');
 const station=TrackProfiles.stationDesign;
 const steel=TrackProfiles.drafts.get('custom_steel_coaster');
 const skyloop=typeof ParkSkyloopDefinition!=='undefined'?ParkSkyloopDefinition:require('../buildings/rides/thrill/skyloop/definition.js');
 const splash=typeof ParkSplashDefinition!=='undefined'?ParkSplashDefinition:require('../buildings/rides/thrill/splash-ride/definition.js');
 return [
  {id:station.id,utilities:{electricityKw:100},tier:4,w:station.w,h:station.h,height:station.height,ports:station.ports,
   settings:['trainCars','trainPassengers','fleetDispatch'],
   name:'Steel Viper',description:'A charcoal and lime coaster with a custom pillar circuit and one configurable train (12 seats by default). Runs after the circuit passes clearance checks and access is connected.',
   cat:'rides',catalogueGroup:'thrill',catalogueOrder:90,cost:6500,coasterProfile:'custom_steel_coaster',coasterStation:station,
   capabilities:{maintenance:'condition',catalogueArt:'art-steel-viper'},maintenanceProfile:{profile:'ride'},
   maintenanceStats:{durability:45,resistance:45},attendantPost:{access:'exit',x:5,y:1.02,z:2.85,facing:0,approach:[{x:5,y:.19,z:4.9}]},
   construction:{profile:'assembly',geometry:'generic',shell:8,finish:6},
   ride:{kind:'coaster',motion:'pillar-coaster',appeal:['thrill'],price:9,slots:steel.slots,trainConfiguration:{cars:steel.train.cars,maxCars:4,passengers:steel.slots.filter(s=>s.car===0).length,maxPassengers:steel.slots.filter(s=>s.car===0).length,dispatch:10}}},
  skyloop,
  cyclone,
  abyssDrop,
  kraken[0],
  kraken[1],
  ferris[0],
  ferris[1],
  miniature_railway,
  roundabout,
  carousel,
  splash,
 ];
})();
if(typeof module!=='undefined')module.exports=ParkRideDefinitions;
