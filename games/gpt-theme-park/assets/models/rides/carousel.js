'use strict';
// Compatibility facade; authored ride geometry lives with the asset.
const ParkCarouselModels=typeof ParkCarouselLocalModel!=='undefined'?ParkCarouselLocalModel:require('../../buildings/rides/gentle/merry-go-round/model.js');
if(typeof module!=='undefined')module.exports=ParkCarouselModels;
