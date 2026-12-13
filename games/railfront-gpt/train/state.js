'use strict';
(function(R){
 function create(){return {routeId:R.route.definition.id,distance:0,speed:0,throttle:0,brake:1};}
 function pose(train){return R.route.sample(train.distance);}
 R.train={create,pose};
})(globalThis.Rail);
