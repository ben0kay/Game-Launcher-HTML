'use strict';
const ParkUmbrellaShopPlay=(()=>{
 const Play=typeof ParkVisitorPlay!=='undefined'?ParkVisitorPlay:require('../../../../../ui/pov/visitor-play.js');
 const L=typeof ParkUmbrellaShopInterior!=='undefined'?ParkUmbrellaShopInterior:require('./interior.js');
 const create=context=>Play.walkableShop(context,{id:'umbrella_shop',L,halfWidth:L.entranceHalfWidth,placeName:'umbrella shop',product:'umbrella',action:'price',obstacles:()=>L.obstacles()});
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkUmbrellaShopPlay;
