'use strict';
// Compatibility facade; authored ride geometry lives with the asset.
const ParkKrakenModels=typeof ParkKrakenLocalModel!=='undefined'?ParkKrakenLocalModel:require('../../buildings/rides/thrill/kraken/model.js');
if(typeof module!=='undefined')module.exports=ParkKrakenModels;
