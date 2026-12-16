'use strict';
const ParkPicnicTableModel=(()=>{
 const furniture=typeof ParkModelFurniture!=='undefined'?ParkModelFurniture:require('../../../../models/library/furniture.js');
 function build(geo,x,z,tools){
  const {dark}=tools;
  furniture.picnicTable(geo,x,z,{frame:dark,top:'#c79564',seat:'#d2a36c'});
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkPicnicTableModel;
