'use strict';
(function(R){
 function create(ids){
  const consist=R.vehicles.consist(ids);
  return {routeId:R.route.definition.id,consist,distance:0,speed:0,acceleration:0,throttle:0,brake:1,brakeApplied:1,engine:'off',startRemaining:0,traction:0,endProtection:false,...R.accessories.create()};
 }
 function pose(train){return R.route.sample(train.distance);}
 R.train={create,pose};
})(globalThis.Rail);
