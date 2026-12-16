'use strict';
const ParkDecorModels=(()=>{
 const fountainModel=typeof ParkStoneFountainModel!=='undefined'?ParkStoneFountainModel:require('../buildings/scenery/water/stone-fountain/model.js');
 const grand_fountainModel=typeof ParkGrandFountainModel!=='undefined'?ParkGrandFountainModel:require('../buildings/scenery/water/grand-fountain/model.js');
 const lily_pondModel=typeof ParkLilyPondModel!=='undefined'?ParkLilyPondModel:require('../buildings/scenery/water/lily-pond/model.js');
 const parkBin=typeof ParkParkBinModel!=='undefined'?ParkParkBinModel:require('../buildings/facilities/waste/park-bin/model.js');
 const lanternModel=typeof ParkGardenLanternModel!=='undefined'?ParkGardenLanternModel:require('../buildings/scenery/lighting/garden-lantern/model.js');
 const tall_lampModel=typeof ParkTallParkLampModel!=='undefined'?ParkTallParkLampModel:require('../buildings/scenery/lighting/tall-park-lamp/model.js');
 const statueModel=typeof ParkStarMonumentModel!=='undefined'?ParkStarMonumentModel:require('../buildings/scenery/decor/star-monument/model.js');
 function create(geo,tools){
  const bin=parkBin.create(geo);
  const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface,materials,vertexCount}=geo;
 function lamp(x,z){cylinder(x,.03,z,.19,.14,.15,palette.dark,8);rod([x,.15,z],[x,1.7,z],.055,surface(palette.dark,'paintedMetal'));sphere(x,1.72,z,.16,.19,.16,surface(palette.cream,'emissive'),8,5)}
  function variant(id,x,z){
   const {leaf,dark,stone,ball,planter}=tools.create(geo,x,z);
   switch(id){
   case 'bin':bin.build(x,z,dark);break;
   case 'lantern':lanternModel.build(geo,x,z,{leaf,dark,stone,ball,planter});break;
   case 'tall_lamp':tall_lampModel.build(geo,x,z,{leaf,dark,stone,ball,planter});break;
   case 'fountain':fountainModel.build(geo,x,z,{leaf,dark,stone,ball,planter});break;
   case 'grand_fountain':grand_fountainModel.build(geo,x,z,{leaf,dark,stone,ball,planter});break;
   case 'lily_pond':lily_pondModel.build(geo,x,z,{leaf,dark,stone,ball,planter});break;
   case 'statue':statueModel.build(geo,x,z,{leaf,dark,stone,ball,planter});break;
   }
  }
  return {lamp,variants:Object.fromEntries(["bin","lantern","tall_lamp","fountain","grand_fountain","lily_pond","statue"].map(id=>[id,variant]))};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkDecorModels;
