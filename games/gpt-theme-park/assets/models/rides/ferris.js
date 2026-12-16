'use strict';
// Compatibility facade; authored ride geometry lives with the asset.
const ParkFerrisModels=typeof ParkFerrisLocalModel!=='undefined'?ParkFerrisLocalModel:require('../../buildings/rides/gentle/ferris-wheel/model.js');
if(typeof module!=='undefined')module.exports=ParkFerrisModels;
