'use strict';
// Compatibility facade; authored ride geometry lives with the asset.
const ParkMiniatureRailwayModels=typeof ParkMiniatureRailwayLocalModel!=='undefined'?ParkMiniatureRailwayLocalModel:require('../../buildings/rides/children/little-meadow-railway/model.js');
if(typeof module!=='undefined')module.exports=ParkMiniatureRailwayModels;
