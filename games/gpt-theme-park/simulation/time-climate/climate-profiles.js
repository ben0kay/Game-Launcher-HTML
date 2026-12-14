'use strict';
// Northern-hemisphere temperate calendar; weights are gameplay configuration.
const ParkClimateProfiles=(()=>{
 const seasons=Object.freeze({
  spring:Object.freeze({id:'spring',name:'Spring',weights:Object.freeze({sunny:50,light_rain:50})}),
  summer:Object.freeze({id:'summer',name:'Summer',weights:Object.freeze({sunny:50,light_rain:50})}),
  autumn:Object.freeze({id:'autumn',name:'Autumn',weights:Object.freeze({sunny:50,light_rain:50})}),
  winter:Object.freeze({id:'winter',name:'Winter',weights:Object.freeze({sunny:50,light_rain:50})})
 });
 const seasonByMonth=Object.freeze(['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter']);
 function season(month){return seasons[seasonByMonth[month-1]]}
 return {seasons,season};
})();
if(typeof module!=='undefined')module.exports=ParkClimateProfiles;
