'use strict';
const ParkPineTreeModel=(()=>{
 function build(geo,x,z){
  const {palette,tri,box,taperedCylinder,ellipsoid,smoothRod,disk,surface}=geo;
  taperedCylinder(x,.04,z,.14,.1,1.0,'#9e7656',8);for(let i=0;i<3;i++)taperedCylinder(x,.65+i*.78,z,.85-i*.18,.02,1.45-i*.11,['#347b59','#438f62','#62ad6f'][i],10);
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkPineTreeModel;
