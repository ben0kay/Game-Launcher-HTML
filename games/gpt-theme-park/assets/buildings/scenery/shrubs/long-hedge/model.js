'use strict';
const ParkLongHedgeModel=(()=>{
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('../../../../models/library/vegetation.js');
 function build(geo,x,z,tools){
  const {tri,box,cylinder,rod}=geo;
  const {ball}=tools;
  box(x,.04,z,3.72,.74,.86,'#3f8650');vegetation.foliageRow(geo,x,z,Array.from({length:8},(_,i)=>(i-3.5)*.45),{y:.78,rx:.34,ry:.28,rz:.42,color:i=>i%2?'#72ad65':'#619f59',n:10,m:6});
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkLongHedgeModel;
