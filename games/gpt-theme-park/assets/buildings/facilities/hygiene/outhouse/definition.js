'use strict';
const ParkOuthouseDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.publicToilet({"id":"outhouse",utilities:{electricityKw:0.2,perService:{waterLitres:3}},"name":"Outhouse","description":"A basic timber single-person toilet with a pitched roof and a small male and female pictogram sign.","catalogueOrder":1,"w":1,"h":1,"cost":180,"height":2.72,"capabilities":{"catalogueArt":"art-outhouse"},"construction":{"profile":"assembly","shell":2,"finish":2,"lift":1.5},"sanitation":{"useDirt":4,"threshold":35,"minutes":4},"settings":["visitSeconds"],"service":{"capacity":1,"maxCapacity":1,"queueCapacity":0,"doorInset":0.37,"centerAccess":true}});
})();
if(typeof module!=='undefined')module.exports=ParkOuthouseDefinition;
