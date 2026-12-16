'use strict';
const ParkUmbrellaShopDefinition=(()=>{
 return {id:'umbrella_shop',name:'Umbrella Shop',description:'A small clothing shop selling colorful umbrellas that guests can use during rain.',cat:'shops',catalogueGroup:'clothing',catalogueOrder:0,w:2,h:2,cost:850,height:3.7,tags:['clothing','souvenirs'],capabilities:{access:'publicFrontage',maintenance:'condition',catalogueArt:'art-umbrella_shop'},construction:{profile:'assembly',shell:4,finish:4,lift:2.3},settings:['visitCapacity','visitSeconds'],service:{indoor:true,capacity:4,seconds:8,dwellVariation:.85,price:5,effects:{},merchandise:'umbrella',servedThought:'purchasedGift'}};
})();
if(typeof module!=='undefined')module.exports=ParkUmbrellaShopDefinition;
