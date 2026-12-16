'use strict';
const ParkBalloonShopDefinition=(()=>{
 return {id:'balloon_shop',utilities:{electricityKw:1},description:"A colourful gift shop selling bright balloons that visitors carry around the park.",catalogueOrder:3,catalogueGroup:'gifts',capabilities:{access:'publicFrontage',maintenance:'condition',catalogueArt:'art-balloon_shop'},name:'Balloon gift shop',cat:'shops',w:2,h:2,cost:850,height:4.25,tags:['gifts','souvenirs'],construction:{geometry:'custom',shell:4,finish:4,style:'shop'},settings:['visitCapacity','visitSeconds'],service:{indoor:true,capacity:4,seconds:8,dwellVariation:.85,price:3,effects:{},merchandise:'balloon',servedThought:'purchasedGift'}};
})();
if(typeof module!=='undefined')module.exports=ParkBalloonShopDefinition;
