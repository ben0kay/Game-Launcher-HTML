'use strict';
const ParkAttractionDefinitions=(()=>{
 const openAirStage=typeof ParkOpenAirStageDefinition!=='undefined'?ParkOpenAirStageDefinition:require('../buildings/attractions/shows/open-air-stage/definition.js');
 const waterBlasterRace=typeof ParkWaterBlasterRaceDefinition!=='undefined'?ParkWaterBlasterRaceDefinition:require('../buildings/attractions/carnival/water-blaster-race/definition.js');
 const testYourStrength=typeof ParkTestYourStrengthDefinition!=='undefined'?ParkTestYourStrengthDefinition:require('../buildings/attractions/carnival/test-your-strength/definition.js');
 const tennisCourt=typeof ParkTennisCourtDefinition!=='undefined'?ParkTennisCourtDefinition:require('../buildings/attractions/sports/tennis-court/definition.js');
 const hedgeMaze=typeof ParkHedgeMazeDefinition!=='undefined'?ParkHedgeMazeDefinition:require('../buildings/attractions/experiences/hedge-maze/definition.js');
 const spaceScienceCenter=typeof ParkSpaceScienceCenterDefinition!=='undefined'?ParkSpaceScienceCenterDefinition:require('../buildings/attractions/exhibitions/space-science-center/definition.js');
 const carnivalMaintenance={wear:.8,threshold:25,cost:35};
 return {shows:openAirStage,carnival:[waterBlasterRace(carnivalMaintenance),testYourStrength(carnivalMaintenance)],managed:[tennisCourt,hedgeMaze,spaceScienceCenter]};
})();
if(typeof module!=='undefined')module.exports=ParkAttractionDefinitions;
