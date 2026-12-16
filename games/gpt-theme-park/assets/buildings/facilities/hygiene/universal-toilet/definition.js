'use strict';
const ParkUniversalToiletDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.publicToilet({id:'restroom',utilities:{electricityKw:1.5,perService:{waterLitres:6}},sanitation:{useDirt:2,threshold:35,minutes:6},description:"A universal restroom with a recessed entrance and waiting area to relieve visitors' toilet needs.",catalogueOrder:0,capabilities:{model:'universalToilet',catalogueArt:'art-restroom'},name:'Universal toilet',w:2,h:2,cost:500,height:5.31,construction:{geometry:'custom',shell:3,finish:3,style:'assembly',lift:2.7},settings:['visitCapacity','visitSeconds'],service:{capacity:4,queueCapacity:6,doorInset:1.3}});
})();
if(typeof module!=='undefined')module.exports=ParkUniversalToiletDefinition;
