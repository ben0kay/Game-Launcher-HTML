'use strict';
const ParkLemonadeStandDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.kiosk({id:'lemonade',utilities:{electricityKw:1.5,waterLitresPerHour:10,perService:{electricityKwh:.015,waterLitres:.5}},description:"A giant yellow lemonade cup with a striped bent straw and a front drinks counter.",catalogueOrder:0,catalogueGroup:'drink',capabilities:{model:'lemonadeKiosk',catalogueArt:'art-lemonade'},name:'Lemonade stand',cost:450,height:4.52,lights:[{x:0,z:2.1,height:2.1,radius:3.1,strength:.28,color:'#ffdf95'}],tags:['drinks'],service:{takeaway:{minutes:12,units:1},effects:{thirst:{threshold:60,relief:50}},price:3,seconds:1.5,unit:'drink',servedThought:'refreshed',moodBonus:12,visitRelief:8,seekWithoutShop:true}});
})();
if(typeof module!=='undefined')module.exports=ParkLemonadeStandDefinition;
