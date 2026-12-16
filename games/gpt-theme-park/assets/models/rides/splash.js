'use strict';
// Compatibility facade for the existing visual registry and tests.
const ParkSplashModels=typeof ParkSplashLocalModel!=='undefined'?ParkSplashLocalModel:require('../../buildings/rides/thrill/splash-ride/model.js');
if(typeof module!=='undefined')module.exports=ParkSplashModels;
