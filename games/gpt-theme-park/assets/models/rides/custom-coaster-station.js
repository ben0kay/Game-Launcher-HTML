'use strict';
// Compatibility facade for the existing visual registry and tests.
const ParkCustomCoasterStation=typeof ParkSteelViperLocalModel!=='undefined'?ParkSteelViperLocalModel:require('../../buildings/rides/thrill/steel-viper/model.js');
if(typeof module!=='undefined')module.exports=ParkCustomCoasterStation;
