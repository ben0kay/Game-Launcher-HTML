'use strict';
const ParkPremiumRestroomDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.publicToilet({"id":"premium_restroom",unlockRequirements:'blueprint:unlock_premium_restroom',utilities:{electricityKw:4,perService:{waterLitres:8}},"name":"Premium restroom","description":"A premium twin-pavilion washroom with pitched blue roofs, a recessed central entrance and prominent individual male and female signs.","catalogueOrder":2,"w":6,"h":5,"cost":3200,"height":6.25,"capabilities":{"catalogueArt":"art-premium_restroom"},"construction":{"profile":"assembly","shell":9,"finish":7,"lift":2.8},"sanitation":{"useDirt":0.5,"threshold":35,"minutes":10},"settings":["visitCapacity","visitSeconds"],"service":{"capacity":24,"maxCapacity":24,"queueCapacity":12,"doorInset":2.9,"moodBonus":4}});
})();
if(typeof module!=='undefined')module.exports=ParkPremiumRestroomDefinition;
