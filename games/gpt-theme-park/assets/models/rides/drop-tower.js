'use strict';
// Compatibility facade; authored ride geometry lives with the asset.
const ParkDropTowerModels=typeof ParkDropTowerLocalModel!=='undefined'?ParkDropTowerLocalModel:require('../../buildings/rides/thrill/abyss-drop/model.js');
if(typeof module!=='undefined')module.exports=ParkDropTowerModels;
