'use strict';
// Compatibility facade for the existing train geometry consumers and tests.
const ParkSteelViperCar=typeof ParkSteelViperLocalCar!=='undefined'?ParkSteelViperLocalCar:require('../../buildings/rides/thrill/steel-viper/train-model.js');
if(typeof module!=='undefined')module.exports=ParkSteelViperCar;
