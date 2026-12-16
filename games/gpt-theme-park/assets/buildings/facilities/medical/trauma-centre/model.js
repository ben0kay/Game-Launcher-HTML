'use strict';
const ParkTraumaCentreModel=(()=>{
 const windowArt=typeof ParkModelWindows!=='undefined'?ParkModelWindows:require('../../../../models/library/architecture/windows.js');
 const doors=typeof ParkModelDoors!=='undefined'?ParkModelDoors:require('../../../../models/library/architecture/doors.js');
 const shells=typeof ParkModelShells!=='undefined'?ParkModelShells:require('../../../../models/library/architecture/shells.js');
 const fixtures=typeof ParkModelFixtures!=='undefined'?ParkModelFixtures:require('../../../../models/library/architecture/fixtures.js');
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('../../../../models/library/vegetation.js');
 function create(geo,ParkModel){
  const {tri,quad,box,cylinder,sphere,rod,surface}=geo;
 function traumaCentre(x,z){
  const white=surface('#f1eee8','concrete'),stone=surface('#c0c9cb','concrete'),navy=surface('#2d4757','paintedMetal');
  const glass=surface('#75aeba','glass'),red=surface('#bc3545','paintedMetal'),teal=surface('#4a8791','paintedMetal');
  const B=(a,y,b,w,h,d,c)=>box(x+a,y,z+b,w,h,d,c);
  B(0,.02,0,19.8,.12,17.8,stone);
  B(0,.14,0,19.5,.06,17.5,'#e3e5e0');
  for(const side of [-1,1]){
   const cx=side*5.8;
   shells.solidWall(geo,x+(cx),z+(-2),[.20,7.2,3.9,12,white],[.20,7.3,.32,12.1,navy]);
   shells.flatRoof(geo,x+(cx),z+(-2),[4.10,7.45,.25,12.25,teal],[4.35,7.16,.12,11.95,stone]);
   B(cx,2.74,4.03,6.9,.20,.13,red);
   for(const off of [-2.35,0,2.35]){
    const a=cx+off;
    windowArt.framed(geo,'wardFront',[[x+(a),z+(4.035)],[x+(a),z+(4.115)],[x+(a),z+(4.151)],[x+(a),z+(4.151)],[x+(a),z+(4.2)]],[navy,glass,white,white,stone]);
   }
   for(const b of [-6.1,-3.4,-.7,2]){
    windowArt.framed(geo,'wardSide',[[x+(side*9.43),z+(b)],[x+(side*9.505),z+(b)],[x+(side*9.533),z+(b)]],[navy,glass,white]);
   }
   for(const b of [-5.6,0]){
    fixtures.ventUnit(geo,x+cx,z+b,z+(b+.89),{body:[4.47,2.4,.62,1.75,stone],cap:[5.09,2.48,.12,1.83,navy],slat:[4.55,.10,2.05,.036,.045,navy],count:5});
   }
   B(cx,4.47,-7.91,7.1,.32,.16,white);
   B(side*9.29,4.47,-2,.16,.32,11.8,white);
   vegetation.rectangularPlanter(geo,x+side*6.8,z+6.65,[.20,3.9,.34,1.48,white],[.54,3.65,.05,1.25,'#526c4a']);
   vegetation.foliageRow(geo,x+side*6.8,z+6.65,[-1.2,0,1.2],{y:.75,rx:.43,ry:.29,rz:.40,color:'#6d9859',n:8,m:4});
   B(side*4.1,.20,7.75,.18,.72,.18,navy);
   B(side*4.1,.92,7.75,.19,.16,.19,'#f5e4b1');
  }
  B(0,.20,-.55,4.8,5.82,12.65,white);
  shells.flatRoof(geo,x+(0),z+(-.55),[6.02,5.05,.24,12.9,teal],[6.26,4.7,.14,12.55,stone]);
  B(0,.20,5.82,3.3,2.70,.16,navy);
  for(const side of [-1,1]){
   doors.leaf(geo,'wardLobby',[[x+(side*.77),z+(5.925)],[x+(side*.10),z+(5.982)]],[glass,white]);
   B(side*1.95,.20,5.89,.25,5.8,.24,teal);
   B(side*1.48,.20,7.55,.25,2.62,.25,white);
  }
  B(0,3.06,5.90,3.28,1.64,.10,navy);
  B(0,3.18,5.97,3.06,1.40,.06,glass);
  for(const a of [-.99,0,.99])B(a,3.18,6.01,.06,1.40,.025,white);
  B(0,2.82,7.14,4.65,.22,2.95,white);
  B(0,3.04,8.50,4.65,.32,.16,red);
  B(0,4.90,5.93,2.25,1.03,.10,navy);
  B(0,5.00,6.01,.27,.79,.055,white);
  B(0,5.26,6.01,.79,.27,.055,white);
  B(0,6.40,-2.5,2.4,.20,1.7,navy);
  B(0,.201,7.42,3.25,.025,2.75,'#c9d9dc');
  for(const side of [-1,1])B(side*2.3,.206,7.83,.10,.025,1.8,red);
  // Low painted pads at the authoritative future standby anchors.
  for(const a of ParkModel.items.trauma_centre.medicalFacility.standby){
   B(a.x,a.y+.003,a.z,.67,.012,.67,teal);
   B(a.x,a.y+.015,a.z,.10,.012,.40,white);
   B(a.x,a.y+.015,a.z,.40,.012,.10,white);
  }
 }
  return {trauma_centre:{build:({x,z})=>traumaCentre(x,z)}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkTraumaCentreModel;
