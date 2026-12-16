'use strict';
const ParkPicnicTableDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 const picnicRest={diningPreference:1.5,allSides:true,slots:[
  {x:-.37,z:-.65,y:.30,heading:0},{x:.37,z:-.65,y:.30,heading:0},
  {x:-.37,z:.65,y:.30,heading:Math.PI},{x:.37,z:.65,y:.30,heading:Math.PI}
 ]};
 return T.seating({id:'picnic',description:"A four-seat picnic table for resting and enjoying takeaway food and drinks.",catalogueOrder:17,name:"Picnic table",cost:145,height:0.85,amenity:picnicRest});
})();
if(typeof module!=='undefined')module.exports=ParkPicnicTableDefinition;
