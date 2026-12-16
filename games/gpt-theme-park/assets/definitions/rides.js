'use strict';
const ParkRideDefinitions=(()=>{
 const carousel=typeof ParkCarouselDefinition!=='undefined'?ParkCarouselDefinition:require('../buildings/rides/gentle/merry-go-round/definition.js');
 const ferris=typeof ParkFerrisDefinition!=='undefined'?ParkFerrisDefinition:require('../buildings/rides/gentle/ferris-wheel/definition.js');
 const roundabout=typeof ParkRoundaboutDefinition!=='undefined'?ParkRoundaboutDefinition:require('../buildings/rides/children/mini-swing-roundabout/definition.js');
 const miniature_railway=typeof ParkMiniatureRailwayDefinition!=='undefined'?ParkMiniatureRailwayDefinition:require('../buildings/rides/children/little-meadow-railway/definition.js');
 const cyclone=typeof ParkCycloneDefinition!=='undefined'?ParkCycloneDefinition:require('../buildings/rides/thrill/cyclone/definition.js');
 const abyssDrop=typeof ParkDropTowerDefinition!=='undefined'?ParkDropTowerDefinition:require('../buildings/rides/thrill/abyss-drop/definition.js');
 const kraken=typeof ParkKrakenDefinition!=='undefined'?ParkKrakenDefinition:require('../buildings/rides/thrill/kraken/definition.js');
 const steelViper=typeof ParkSteelViperDefinition!=='undefined'?ParkSteelViperDefinition:require('../buildings/rides/thrill/steel-viper/definition.js');
 const skyloop=typeof ParkSkyloopDefinition!=='undefined'?ParkSkyloopDefinition:require('../buildings/rides/thrill/skyloop/definition.js');
 const splash=typeof ParkSplashDefinition!=='undefined'?ParkSplashDefinition:require('../buildings/rides/thrill/splash-ride/definition.js');
 return [
  steelViper,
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
