'use strict';
// Compatibility facade for the existing scene and CommonJS consumers.
const ParkStageModels=typeof ParkOpenAirStageModel!=='undefined'?ParkOpenAirStageModel:require('../../buildings/attractions/shows/open-air-stage/model.js');
if(typeof module!=='undefined')module.exports=ParkStageModels;
