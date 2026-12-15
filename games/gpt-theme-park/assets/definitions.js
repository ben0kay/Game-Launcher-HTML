'use strict';
// Keep the historical registration order for consumers of the definition array.
const ParkAssetDefinitions=(()=>{
 const attractions=typeof ParkAttractionDefinitions!=='undefined'?ParkAttractionDefinitions:require('./definitions/attractions.js');
 const facilities=typeof ParkFacilityDefinitions!=='undefined'?ParkFacilityDefinitions:require('./definitions/facilities.js');
 const infrastructure=typeof ParkInfrastructureDefinitions!=='undefined'?ParkInfrastructureDefinitions:require('./definitions/infrastructure.js');
 const rides=typeof ParkRideDefinitions!=='undefined'?ParkRideDefinitions:require('./definitions/rides.js');
 const shops=typeof ParkShopDefinitions!=='undefined'?ParkShopDefinitions:require('./definitions/shops.js');
 const scenery=typeof ParkSceneryDefinitions!=='undefined'?ParkSceneryDefinitions:require('./definitions/scenery.js');
 return [
  ...attractions.shows,...attractions.carnival,...facilities.staff,...infrastructure,...rides,
  ...shops.drinks,...facilities.hygiene,...shops.dining,...attractions.managed,...shops.retail,...shops.foodKiosks,
  ...scenery.garden,...facilities.waste,...scenery.decor
 ];
})();
if(typeof module!=='undefined')module.exports=ParkAssetDefinitions;
