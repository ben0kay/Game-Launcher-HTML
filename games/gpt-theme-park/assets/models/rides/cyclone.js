'use strict';
// Compatibility facade; authored ride geometry lives with the asset.
const ParkCycloneModels=typeof ParkCycloneLocalModel!=='undefined'?ParkCycloneLocalModel:require('../../buildings/rides/thrill/cyclone/model.js');
if(typeof module!=='undefined')module.exports=ParkCycloneModels;
