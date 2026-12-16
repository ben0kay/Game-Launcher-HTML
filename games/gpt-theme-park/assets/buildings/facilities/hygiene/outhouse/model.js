'use strict';
const ParkOuthouseModel=(()=>{
 const doors=typeof ParkModelDoors!=='undefined'?ParkModelDoors:require('../../../../models/library/architecture/doors.js');
 const shells=typeof ParkModelShells!=='undefined'?ParkModelShells:require('../../../../models/library/architecture/shells.js');
 const signage=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('../../../../models/library/signage.js');
 function create(geo,ParkModel){
  const {box,roof,surface}=geo;
 function outhouse(x,z){
  const wood=surface('#987451','wood'),trim=surface('#6b5037','wood'),roofColor=surface('#56634b','paintedMetal');
  box(x,.025,z,1.88,.12,1.88,'#a99e88');
  box(x,.145,z-.10,1.46,2.10,1.48,wood);
  for(const side of [-1,1]){
   box(x+side*.69,.145,z-.10,.10,2.10,1.48,trim);
   for(let i=0;i<5;i++)box(x+side*.741,.19,z-.66+i*.28,.025,1.99,.025,'#70563d');
  }
  for(let i=0;i<5;i++)box(x-.57+i*.285,.19,z-.85,.025,1.99,.025,'#70563d');
  doors.glazed(geo,'outhouseTimber',[[x,z+.66],[x,z+.706]],[trim,surface('#b28b63','wood')]);
  for(let i=1;i<4;i++)box(x-.43+i*.215,.21,z+.732,.015,1.77,.012,'#806143');
  box(x+.31,1.04,z+.745,.10,.045,.08,'#d3b57b');
  box(x,1.68,z+.741,.49,.24,.035,'#e9dfc4');
  signage.restroomPictograms(geo,x,1.681,z+.766,0,1,{offset:0,scale:.20,spacing:.60,color:'#4c513e',divider:'#92794d'});
  shells.eavedGable(geo,x,z-.08,[2.245,1.70,.10,1.71,trim],[2.345,1.84,1.80,.375,roofColor]);
 }
  return {outhouse:{build:({x,z})=>outhouse(x,z)}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkOuthouseModel;
