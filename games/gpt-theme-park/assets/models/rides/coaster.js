'use strict';
// Compatibility facade for the existing visual registry and tests.
const ParkCoasterModels=typeof ParkSkyloopLocalModel!=='undefined'?ParkSkyloopLocalModel:require('../../buildings/rides/thrill/skyloop/model.js');
if(typeof module!=='undefined')module.exports=ParkCoasterModels;
