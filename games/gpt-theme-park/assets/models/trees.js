'use strict';
const ParkTreeModels=(()=>{
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('./library/vegetation.js');
 const shadeTreeModel=typeof ParkShadeTreeModel!=='undefined'?ParkShadeTreeModel:require('../buildings/scenery/trees/shade-tree/model.js');
 const pineModel=typeof ParkPineTreeModel!=='undefined'?ParkPineTreeModel:require('../buildings/scenery/trees/pine-tree/model.js');
 const birchModel=typeof ParkBirchTreeModel!=='undefined'?ParkBirchTreeModel:require('../buildings/scenery/trees/birch-tree/model.js');
 const mapleModel=typeof ParkAutumnMapleModel!=='undefined'?ParkAutumnMapleModel:require('../buildings/scenery/trees/autumn-maple/model.js');
 const palmModel=typeof ParkPalmTreeModel!=='undefined'?ParkPalmTreeModel:require('../buildings/scenery/trees/palm-tree/model.js');
 function create(geo){
  const {palette,tri,box,taperedCylinder,ellipsoid,smoothRod,disk,surface}=geo;
 function tree(x,z,s=1){vegetation.taperedTree(geo,x,z,[.02,.12,.09,.95,palette.wood,8],[[0,1.45,0,.69,.86,.68,surface(palette.tree,'foliage')],[-.32,1.22,.18,.49,.53,.45,palette.tree2]],s)}
 function roundedTree(x,z){shadeTreeModel.build(geo,x,z)}
  function variant(id,x,z){
   switch(id){
   case 'pine':pineModel.build(geo,x,z);break;
   case 'birch':birchModel.build(geo,x,z);break;
   case 'maple':mapleModel.build(geo,x,z);break;
   case 'palm':palmModel.build(geo,x,z);break;
   }
  }
  return {tree,roundedTree,models:{shadeTree:{build:({x,z})=>roundedTree(x,z)}},variants:Object.fromEntries(["pine","birch","maple","palm"].map(id=>[id,variant]))};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkTreeModels;
