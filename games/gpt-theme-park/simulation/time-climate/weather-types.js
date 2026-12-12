'use strict';
// Only fully implemented weather belongs here. Sunny leaves lighting unchanged.
const ParkWeatherTypes=Object.freeze({
 sunny:Object.freeze({id:'sunny',name:'Sunny',cloudCover:0,precipitation:0,lightMultiplier:1})
});
if(typeof module!=='undefined')module.exports=ParkWeatherTypes;
