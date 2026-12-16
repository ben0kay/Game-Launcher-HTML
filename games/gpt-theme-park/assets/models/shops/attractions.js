'use strict';
const ParkManagedAttractionModels=(()=>{
 const tennisCourt=typeof ParkTennisCourtModel!=='undefined'?ParkTennisCourtModel:require('../../buildings/attractions/sports/tennis-court/model.js');
 const hedgeMaze=typeof ParkHedgeMazeModel!=='undefined'?ParkHedgeMazeModel:require('../../buildings/attractions/experiences/hedge-maze/model.js');
 const spaceScienceCenter=typeof ParkSpaceScienceCenterModel!=='undefined'?ParkSpaceScienceCenterModel:require('../../buildings/attractions/exhibitions/space-science-center/model.js');
 function create(geo){return {tennis_court:tennisCourt.create(geo),hedge_maze:hedgeMaze.create(geo),space_science_center:spaceScienceCenter.create(geo)};}
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkManagedAttractionModels;
