'use strict';
const ParkExteriorDefinitions=(()=>{
 // Stable family registry. Map compilation dispatches by type, never by site ID.
 const parking=typeof ParkExteriorParkingDefinition!=='undefined'?ParkExteriorParkingDefinition:require('./parking/definition.js');
 const coach=typeof ParkExteriorCoachDefinition!=='undefined'?ParkExteriorCoachDefinition:require('./coach/definition.js');
 const port=typeof ParkExteriorPortDefinition!=='undefined'?ParkExteriorPortDefinition:require('./port/definition.js');
 const bridge=typeof ParkExteriorBridgeDefinition!=='undefined'?ParkExteriorBridgeDefinition:require('./bridge/definition.js');
 const roads=typeof ParkExteriorRoadDefinition!=='undefined'?ParkExteriorRoadDefinition:require('./roads/definition.js');
 const security=typeof ParkExteriorSecurityDefinition!=='undefined'?ParkExteriorSecurityDefinition:require('./security/definition.js');
 const types=Object.freeze({parking,coach,port});
 return Object.freeze({types,parking,coach,port,bridge,roads,security});
})();
if(typeof module!=='undefined')module.exports=ParkExteriorDefinitions;
