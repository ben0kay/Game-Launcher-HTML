'use strict';
const ParkShadeTreeModel=(()=>{
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('../../../../models/library/vegetation.js');
 function build(geo,x,z){
  const {palette,tri,box,taperedCylinder,ellipsoid,smoothRod,disk,surface}=geo;
  disk(x+.22,z+.2,.83,.60,'#78b64e');vegetation.taperedTree(geo,x,z,[.05,.16,.11,1.05,palette.wood,14],[[0,1.50,0,.72,.85,.70,palette.tree],[-.42,1.28,.10,.52,.59,.51,palette.tree2],[.37,1.52,-.13,.51,.63,.51,'#63c75f'],[-.11,1.89,-.06,.50,.53,.50,'#79ce61']])
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkShadeTreeModel;
