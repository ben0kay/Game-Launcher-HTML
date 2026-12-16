'use strict';
// Compatibility facade; authored ride geometry lives with the asset.
const ParkRoundaboutModels=typeof ParkRoundaboutLocalModel!=='undefined'?ParkRoundaboutLocalModel:require('../../buildings/rides/children/mini-swing-roundabout/model.js');
if(typeof module!=='undefined')module.exports=ParkRoundaboutModels;
