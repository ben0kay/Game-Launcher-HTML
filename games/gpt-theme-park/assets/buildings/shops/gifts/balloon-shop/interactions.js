'use strict';
const ParkBalloonShopPlay=(()=>{
 const Play=typeof ParkVisitorPlay!=='undefined'?ParkVisitorPlay:require('../../../../../ui/pov/visitor-play.js');
 const L=typeof ParkBalloonShopInterior!=='undefined'?ParkBalloonShopInterior:require('./interior.js');
 const create=context=>Play.walkableShop(context,{id:'balloon_shop',L,halfWidth:L.entranceHalfWidth,placeName:'balloon shop',product:'balloon',action:'price',obstacles:()=>L.obstacles()});
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkBalloonShopPlay;
