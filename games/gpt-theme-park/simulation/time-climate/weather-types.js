'use strict';
// Only fully implemented weather belongs here. Sunny leaves lighting unchanged.
const ParkWeatherTypes=Object.freeze({
 sunny:Object.freeze({id:'sunny',name:'Sunny',cloudCover:0,precipitation:0,lightMultiplier:1}),
 light_rain:Object.freeze({id:'light_rain',name:'Light rain',cloudCover:.65,precipitation:.25,lightMultiplier:1,icon:'i-rain',screenEffect:'rain'})
});
if(typeof module!=='undefined')module.exports=ParkWeatherTypes;
