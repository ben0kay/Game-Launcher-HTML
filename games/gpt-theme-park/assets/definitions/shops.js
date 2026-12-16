'use strict';
const ParkShopDefinitions=(()=>{
 const burger=typeof ParkBurgerStandDefinition!=='undefined'?ParkBurgerStandDefinition:require('../buildings/shops/food/burger-stand/definition.js');
 const lemonade=typeof ParkLemonadeStandDefinition!=='undefined'?ParkLemonadeStandDefinition:require('../buildings/shops/drink/lemonade-stand/definition.js');
 const restaurant=typeof ParkGardenRestaurantDefinition!=='undefined'?ParkGardenRestaurantDefinition:require('../buildings/shops/food/garden-restaurant/definition.js');
 const umbrellaShop=typeof ParkUmbrellaShopDefinition!=='undefined'?ParkUmbrellaShopDefinition:require('../buildings/shops/clothing/umbrella-shop/definition.js');
 const balloonShop=typeof ParkBalloonShopDefinition!=='undefined'?ParkBalloonShopDefinition:require('../buildings/shops/gifts/balloon-shop/definition.js');
 return {drinks:[lemonade],dining:[
  restaurant,
 ],retail:[
  umbrellaShop,
  balloonShop,
 ],foodKiosks:[
  burger,
 ]};
})();
if(typeof module!=='undefined')module.exports=ParkShopDefinitions;
