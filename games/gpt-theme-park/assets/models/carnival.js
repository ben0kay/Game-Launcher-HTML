'use strict';
const ParkCarnivalModels=(()=>{
 const water=typeof ParkWaterBlasterRaceModel!=='undefined'?ParkWaterBlasterRaceModel:require('../buildings/attractions/carnival/water-blaster-race/model.js');
 const strength=typeof ParkTestYourStrengthModel!=='undefined'?ParkTestYourStrengthModel:require('../buildings/attractions/carnival/test-your-strength/model.js');
 const props=typeof ParkModelProps!=='undefined'?ParkModelProps:require('./library/props.js');
 const signage=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('./library/signage.js');
 const railings=typeof ParkModelRailings!=='undefined'?ParkModelRailings:require('./library/railings.js');
 function create(geo,ParkCarnival,model=ParkModel){
  return {carnival_water_blaster:water.create(geo,ParkCarnival,model,props,signage,railings),carnival_strength_tester:strength.create(geo,ParkCarnival,model,props,signage,railings)};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkCarnivalModels;
