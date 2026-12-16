'use strict';
const ParkTennisCourtDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.managedAttraction({id:'tennis_court',name:'Tennis Court',description:'An outdoor singles court with chain-link fencing, a centre net and space for two guests to enjoy a friendly rally.',catalogueGroup:'sports',catalogueOrder:0,w:7,h:11,cost:3200,height:2.6,tags:['experience'],construction:{profile:'assembly',shell:6,finish:6,lift:2.2},settings:['visitSeconds'],service:{recreation:'experience',attractiveness:.68,capacity:2,maxCapacity:2,seconds:25,doorInset:.7,price:5,moodBonus:14,visitRelief:18,pairedPlay:{"routes":[[[-5.7,9.1],[-5.7,7],[0,7]],[[-5.7,9.1],[-5.7,-7],[0,-7]]],"waitSeconds":40,"lateral":1.8,"rallySeconds":1.8}}});
})();
if(typeof module!=='undefined')module.exports=ParkTennisCourtDefinition;
