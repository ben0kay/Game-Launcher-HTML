'use strict';
const ParkShrubModels=(()=>{
 const shrubModel=typeof ParkRoundedShrubModel!=='undefined'?ParkRoundedShrubModel:require('../buildings/scenery/shrubs/rounded-shrub/model.js');
 const hedgeModel=typeof ParkTrimmedHedgeModel!=='undefined'?ParkTrimmedHedgeModel:require('../buildings/scenery/shrubs/trimmed-hedge/model.js');
 const topiaryModel=typeof ParkTopiaryModel!=='undefined'?ParkTopiaryModel:require('../buildings/scenery/shrubs/topiary/model.js');
 const ornamental_grassModel=typeof ParkOrnamentalGrassModel!=='undefined'?ParkOrnamentalGrassModel:require('../buildings/scenery/shrubs/ornamental-grass/model.js');
 const hedge_rowModel=typeof ParkLongHedgeModel!=='undefined'?ParkLongHedgeModel:require('../buildings/scenery/shrubs/long-hedge/model.js');
 function create(geo,tools){
  function variant(id,x,z){
   const sceneryTools=tools.create(geo,x,z);
   switch(id){
   case 'shrub':shrubModel.build(geo,x,z,sceneryTools);break;
   case 'hedge':hedgeModel.build(geo,x,z,sceneryTools);break;
   case 'topiary':topiaryModel.build(geo,x,z,sceneryTools);break;
   case 'ornamental_grass':ornamental_grassModel.build(geo,x,z,sceneryTools);break;
   case 'hedge_row':hedge_rowModel.build(geo,x,z,sceneryTools);break;
   }
  }
  return {variants:Object.fromEntries(["shrub","hedge","topiary","ornamental_grass","hedge_row"].map(id=>[id,variant]))};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkShrubModels;
