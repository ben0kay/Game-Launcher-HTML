'use strict';
// Compatibility facade for the existing visitor-play integration and tests.
const ParkWaterBlasterPlay=typeof ParkWaterBlasterInteraction!=='undefined'?ParkWaterBlasterInteraction:require('../../assets/buildings/attractions/carnival/water-blaster-race/interactions.js');
if(typeof module!=='undefined')module.exports=ParkWaterBlasterPlay;
