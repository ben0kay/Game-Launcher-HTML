'use strict';
const ParkShopModels=(()=>{
 const attractions=typeof ParkManagedAttractionModels!=='undefined'?ParkManagedAttractionModels:require('./shops/attractions.js');
 const kiosks=typeof ParkKioskModels!=='undefined'?ParkKioskModels:require('./shops/kiosks.js');
 const restaurant=typeof ParkGardenRestaurantModel!=='undefined'?ParkGardenRestaurantModel:require('../buildings/shops/food/garden-restaurant/model.js');
 const umbrellaShop=typeof ParkUmbrellaShopModel!=='undefined'?ParkUmbrellaShopModel:require('../buildings/shops/clothing/umbrella-shop/model.js');
 const balloonShop=typeof ParkBalloonShopModel!=='undefined'?ParkBalloonShopModel:require('../buildings/shops/gifts/balloon-shop/model.js');
 function create(geo,ParkModel){
  const food=kiosks.create(geo,ParkModel);
  return {kiosk:food.kiosk,models:{
   ...attractions.create(geo),
   restaurant:restaurant.create(geo,ParkModel),
   balloon_shop:balloonShop.create(geo,ParkModel),
   umbrella_shop:umbrellaShop.create(geo,ParkModel),
   ...food.models
  }};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkShopModels;
