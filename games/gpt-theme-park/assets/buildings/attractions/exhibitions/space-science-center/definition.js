'use strict';
const ParkSpaceScienceCenterDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.managedAttraction({id:'space_science_center',unlockRequirements:'blueprint:unlock_space_science_center',utilities:{electricityKw:22,waterLitresPerHour:50,perService:{waterLitres:1}},name:'Space Science Center',description:'Explore planets, rockets and space science inside a modern exhibition hall and planetarium.',catalogueGroup:'exhibitions',catalogueOrder:0,tier:2,w:8,h:6,cost:6500,height:6.8,tags:['exhibition'],capabilities:{catalogueArt:'art-space_science_center'},construction:{profile:'assembly',shell:10,finish:8,lift:3.3},settings:['visitCapacity','visitSeconds'],service:{recreation:'exhibition',attractiveness:.85,capacity:80,maxCapacity:120,seconds:60,durationRange:[45,75],doorInset:.8,price:8,moodBonus:10,visitRelief:15}});
})();
if(typeof module!=='undefined')module.exports=ParkSpaceScienceCenterDefinition;
