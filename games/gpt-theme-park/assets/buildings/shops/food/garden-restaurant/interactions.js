'use strict';
const ParkGardenRestaurantPlay=(()=>{
 const Play=typeof ParkVisitorPlay!=='undefined'?ParkVisitorPlay:require('../../../../../ui/pov/visitor-play.js');
 const L=typeof ParkGardenRestaurantInterior!=='undefined'?ParkGardenRestaurantInterior:require('./interior.js');
 const create=context=>Play.walkableShop(context,{id:'restaurant',L,halfWidth:.90,placeName:'restaurant',product:'meal',action:'menu',obstacles:shop=>L.obstacles(shop.def.tables)});
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkGardenRestaurantPlay;
