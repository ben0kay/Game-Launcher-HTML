'use strict';
const ParkBurgerStandDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.kiosk({id:'burger',utilities:{electricityKw:3,waterLitresPerHour:20,perService:{electricityKwh:.08,waterLitres:2}},description:"A walk-up stand shaped like a giant layered burger, with a sesame bun and illuminated service counter.",catalogueOrder:1,catalogueGroup:'food',capabilities:{catalogueArt:'art-burger'},name:'Burger stand',cost:600,height:3.52,lights:[{x:0,z:2.1,height:2.1,radius:3.1,strength:.28,color:'#ffdf95'}],tags:['food'],service:{takeaway:{minutes:20,units:1},effects:{hunger:{threshold:60,relief:55}},price:5,seconds:2,unit:'burger',servedThought:'fed'}});
})();
if(typeof module!=='undefined')module.exports=ParkBurgerStandDefinition;
