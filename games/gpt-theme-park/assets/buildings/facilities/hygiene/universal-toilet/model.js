'use strict';
const ParkUniversalToiletModel=(()=>{
 const doors=typeof ParkModelDoors!=='undefined'?ParkModelDoors:require('../../../../models/library/architecture/doors.js');
 const shells=typeof ParkModelShells!=='undefined'?ParkModelShells:require('../../../../models/library/architecture/shells.js');
 const signage=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('../../../../models/library/signage.js');
 function create(geo,ParkModel){
  const {box,roof,surface}=geo;
 // Authored dimensions in world units, independent of the building footprint.
 const wcStyles={
  universal:{scale:1,radius:.024,color:'#325d6b'}
 };
 // Accessible universal restroom: recessed front forecourt with two waiting
 // columns. Shell and roof share the same geometry in preview and construction.
 // Four-sided raised wayfinding sign. Geometry stays inside the footprint,
 // above the roof and clear of the public waiting area.
 function restroomSign(x,z){signage.restroomPylon(geo,x,z,{navy:'#19485f',white:'#fff9e7',gold:'#edc777'})}
 function restroom(x,z,part){
  const cream='#e9e3d4',teal='#407c87',dark='#325d6b',tile='#c7d9d6',gold='#e9c78c';
  if(part!=='track'){
   box(x,.025,z,3.78,.10,3.78,'#bcb9a5');
   box(x,.13,z,3.56,.06,3.56,tile);
   box(x,.19,z-1.62,3.48,2.42,.20,cream);
   for(const side of [-1,1]){
    box(x+side*1.64,.19,z-.43,.20,2.42,2.58,cream);
    box(x+side*1.02,.19,z+.76,1.24,2.42,.20,cream);
    box(x+side*1.02,.19,z+.88,1.23,.58,.06,teal);
    box(x+side*1.08,1.78,z+.88,.63,.42,.055,'#8db9bd');
    for(let i=0;i<3;i++){
     box(x+side*.95,.25,z+1.77-i*.38,.67,.035,.29,'#e6eee4');
    }
   }
   doors.glazed(geo,'publicRecessed',[[x,z+.69],[x,z+.58]],['#344e68','#547f85']);
   box(x,2.27,z+.76,3.48,.34,.20,dark);
  }
  if(part!=='station'){
   shells.eavedGable(geo,x,z-.37,[2.61,3.72,.19,2.83,teal],[2.80,3.75,2.85,.38,dark]);
   box(x,2.16,z+1.08,1.42,.12,.66,teal);
   box(x,2.35,z+.91,1.26,.48,.11,'#f3f5e8');
   signage.wcLetters(geo,x,2.47,z+.98,wcStyles.universal);
   for(const side of [-1,1])box(x+side*.83,2.34,z+.90,.09,.42,.09,gold);
   restroomSign(x,z-.35);
  }
 }
  return {restroomSign,restroom,models:{universalToilet:{build:({x,z,part})=>restroom(x,z,part)}}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkUniversalToiletModel;
