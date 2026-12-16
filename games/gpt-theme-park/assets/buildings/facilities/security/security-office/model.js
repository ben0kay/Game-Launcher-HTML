'use strict';
const ParkSecurityOfficeModel=(()=>{
 const windowArt=typeof ParkModelWindows!=='undefined'?ParkModelWindows:require('../../../../models/library/architecture/windows.js');
 const doors=typeof ParkModelDoors!=='undefined'?ParkModelDoors:require('../../../../models/library/architecture/doors.js');
 const shells=typeof ParkModelShells!=='undefined'?ParkModelShells:require('../../../../models/library/architecture/shells.js');
 const fixtures=typeof ParkModelFixtures!=='undefined'?ParkModelFixtures:require('../../../../models/library/architecture/fixtures.js');
 const signage=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('../../../../models/library/signage.js');
 function create(geo,ParkModel){
  const {tri,quad,box,cylinder,sphere,rod,surface}=geo;
 function securityOffice(x,z){
  const navy=surface('#293e5b','paintedMetal'),trim=surface('#e0dfd5','concrete'),stone=surface('#a9b6bd','concrete');
  const dark=surface('#182a3d','paintedMetal'),blue=surface('#4876aa','paintedMetal'),glass=surface('#769eaf','glass');
  const gold='#e9c66a',white='#e6edf0',light='#f9e2ac';
  const B=(a,y,b,w,h,d,c)=>box(x+a,y,z+b,w,h,d,c);
  const R=(a,b,r,c,n=5)=>rod([x+a[0],a[1],z+a[2]],[x+b[0],b[1],z+b[2]],r,c,n);
  B(0,.02,0,13.84,.12,9.84,stone);
  B(0,.14,0,13.60,.065,9.60,'#d5d8d5');
  shells.solidWall(geo,x+(0),z+(-.74),[.205,12.36,3.14,6.92,navy],[.205,12.46,.28,7.02,trim]);
  shells.flatRoof(geo,x+(0),z+(-.74),[3.345,12.62,.20,7.16,trim],[3.545,12.32,.095,6.86,dark]);
  B(0,.205,.01,4.28,4.56,7.74,navy);
  shells.flatRoof(geo,x+(0),z+(.01),[4.765,4.56,.22,7.98,trim],[4.985,4.24,.10,7.64,dark]);
  B(0,.205,3.91,2.56,2.46,.13,dark);
  for(const side of [-1,1]){
   doors.leaf(geo,'securityLobby',[[x+(side*.58),z+(4.00)],[x+(side*.14),z+(4.058)]],[glass,trim]);
   B(side*1.51,.205,3.89,.24,4.54,.20,trim);
   B(side*1.15,2.94,3.905,.09,1.25,.075,trim);
  }
  B(0,2.93,3.93,2.20,1.28,.065,glass);
  B(0,2.94,4.00,.075,1.24,.035,dark);
  B(0,2.55,4.09,3.52,.22,.94,blue);
  B(0,4.28,3.93,3.16,.39,.16,dark);
  const letters={S:[[0,1,1,1],[0,1,0,.5],[0,.5,1,.5],[1,.5,1,0],[1,0,0,0]],E:[[0,0,0,1],[0,1,1,1],[0,.5,.8,.5],[0,0,1,0]],C:[[1,1,0,1],[0,1,0,0],[0,0,1,0]],U:[[0,1,0,0],[0,0,1,0],[1,0,1,1]],R:[[0,0,0,1],[0,1,1,1],[1,1,1,.5],[1,.5,0,.5],[0,.5,1,0]],I:[[.5,0,.5,1]],T:[[0,1,1,1],[.5,1,.5,0]],Y:[[0,1,.5,.5],[1,1,.5,.5],[.5,.5,.5,0]]};
  signage.strokeSegments(geo,'SECURITY',letters,(i,a,b)=>{const start=-1.27+i*.34;return [x+(start+a*.24),4.36+b*.22,z+4.03]},.019,white,4);
  B(0,4.77,3.91,.94,.53,.19,navy);
  const P=(a,b)=>[x+a,5.00+b,z+4.015];
  tri(P(-.31,.20),P(-.25,-.07),P(0,-.24),gold);
  tri(P(-.31,.20),P(0,-.24),P(.31,.20),gold);
  tri(P(.31,.20),P(0,-.24),P(.25,-.07),gold);
  B(-.055,4.97,4.027,.28,.13,.028,navy);
  B(.13,4.93,4.027,.075,.19,.028,navy);
  for(const side of [-1,1]){
   for(const off of [2.90,4.20,5.50]){
    const a=side*off;
    windowArt.framed(geo,'monitorFront',[[x+(a),z+(2.76)],[x+(a),z+(2.84)],[x+(a),z+(2.901)]],[dark,glass,dark]);
    B(a,.87,2.921,.82,.16,.025,'#496477');
    B(a-.24,1.06,2.925,.31,.25,.022,'#405b72');
    B(a+.24,1.06,2.925,.31,.25,.022,'#a3c9d1');
   }
   B(side*4.20,2.60,2.96,3.91,.18,.49,blue);
   B(side*6.05,.205,2.74,.21,3.14,.22,trim);
   windowArt.framed(geo,'monitorSide',[[x+(side*6.20),z+(-1.32)],[x+(side*6.27),z+(-1.32)],[x+(side*6.31),z+(-1.32)]],[dark,glass,trim]);
   B(side*4.39,.205,3.76,3.42,.30,.93,trim);
   B(side*4.39,.505,3.76,3.20,.045,.73,'#596e47');
   for(const off of [-1.14,-.57,0,.57,1.14]){
    sphere(x+side*4.39+off,.69,z+3.76,.27,.23,.29,'#568b4d',6,3);
    if(Math.abs(off)>.5)sphere(x+side*4.39+off,.86,z+3.88,.085,.075,.085,'#e1a3aa',5,3);
   }
   B(side*2.12,.205,4.42,.18,.63,.18,dark);
   B(side*2.12,.72,4.42,.13,.15,.13,light);
   B(side*1.70,1.43,4.02,.18,.47,.14,dark);
   B(side*1.70,1.51,4.105,.10,.30,.04,light);
   fixtures.ventUnit(geo,x+side*4.14,z-1.23,z-.628,{body:[3.64,1.54,.48,1.18,stone],slat:[3.71,.075,1.22,.033,.027,dark],count:5});
  }
  doors.glazed(geo,'securityRear',[[x+(0),z+(-4.231)],[x+(0),z+(-4.305)],[x+(.40),z+(-4.348)]],[dark,blue,trim]);
  for(const a of [-4.7,4.7])B(a,1.21,-4.24,1.45,.65,.12,dark);
  cylinder(x+1.18,5.085,z-1.35,.25,.25,.12,stone,8);
  R([1.18,5.205,-1.35],[1.18,5.91,-1.35],.04,dark);
  R([.82,5.63,-1.35],[1.54,5.63,-1.35],.028,dark);
  B(-1.06,5.085,-1.15,.90,.32,.80,stone);
  B(1.18,5.87,-1.35,.10,.07,.10,'#a9bcd1');
 }

 function securityOfficeLegacy(x,z){
  const navy=surface('#293e5b','paintedMetal'),trim=surface('#e0dfd5','concrete'),base=surface('#a9b6bd','concrete');
  const glass=surface('#709caf','glass'),dark=surface('#1c2b3c','paintedMetal'),blue=surface('#456d9d','paintedMetal');
  box(x,.02,z,7.84,.12,5.84,base);
  box(x,.14,z,7.60,.065,5.60,'#d7d9d3');
  shells.solidWall(geo,x,z-.38,[.205,6.78,2.52,4.35,navy],[.205,6.86,.27,4.43,trim]);
  shells.flatRoof(geo,x,z-.38,[2.725,7.06,.18,4.61,trim],[2.905,6.82,.10,4.36,dark]);
  for(const side of [-1,1]){
   box(x+side*3.37,.205,z-.38,.18,2.50,4.40,trim);
   box(x+side*2.96,.49,z+1.81,.20,1.95,.12,trim);
   box(x+side*1.14,.49,z+1.81,.16,1.95,.12,trim);
   windowArt.framed(geo,'monitorLegacyFront',[[x+side*2.06,z+1.84],[x+side*2.06,z+1.89],[x+side*2.06,z+1.92]],[dark,glass,dark]);
   box(x+side*2.06,2.20,z+1.99,1.76,.16,.50,blue);
   for(const offset of [-.34,.34]){
    box(x+side*2.06+offset,.82,z+1.922,.41,.35,.025,'#405c70');
    box(x+side*2.06+offset,.92,z+1.938,.32,.18,.012,'#91bcc9');
   }
   windowArt.framed(geo,'monitorLegacySide',[[x+side*3.43,z-.55],[x+side*3.47,z-.55],[x+side*3.49,z-.55]],[dark,glass,trim]);
   box(x+side*.99,1.39,z+1.97,.15,.44,.12,dark);
   box(x+side*.99,1.47,z+2.04,.085,.27,.035,'#f6e3b4');
   box(x+side*2.49,.20,z+2.43,2.01,.28,.65,trim);
   for(const off of [-.61,0,.61])sphere(x+side*2.49+off,.51,z+2.43,.32,.28,.28,'#5d8d48',6,3);
  }
  box(x,.205,z+1.82,1.66,2.04,.12,dark);
  for(const side of [-1,1]){
   doors.leaf(geo,'legacyLobby',[[x+side*.40,z+1.89],[x+side*.13,z+1.95]],[glass,trim]);
  }
  box(x,2.28,z+2.02,2.40,.19,.64,blue);
  box(x,2.50,z+1.91,2.28,.77,.19,trim);
  box(x,2.56,z+2.025,2.04,.65,.05,navy);
  const P=(u,v)=>[x+u,2.89+v,z+2.064];
  tri(P(-.25,.22),P(-.20,-.07),P(0,-.23),'#e9c66a');
  tri(P(-.25,.22),P(0,-.23),P(.25,.22),'#e9c66a');
  tri(P(.25,.22),P(0,-.23),P(.20,-.07),'#e9c66a');
  box(x-.035,2.84,z+2.078,.22,.10,.025,'#344f74');
  box(x+.11,2.81,z+2.078,.055,.15,.025,'#344f74');
  fixtures.ventUnit(geo,x-1.57,z-.85,z-.335,{body:[3.005,1.48,.42,1.00,base],slat:[3.07,.065,1.15,.027,.028,dark],count:4});
  cylinder(x+1.78,3.005,z-.96,.27,.27,.13,trim,8);
  rod([x+1.78,3.13,z-.96],[x+1.78,3.92,z-.96],.037,dark,5);
  rod([x+1.39,3.60,z-.96],[x+2.17,3.60,z-.96],.028,dark,5);
  box(x+1.78,3.86,z-.96,.10,.07,.10,'#a9bcd1');
 }
  return {security_office:{build:({x,z})=>securityOffice(x,z)},
  security_office_legacy:{build:({x,z})=>securityOfficeLegacy(x,z)}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkSecurityOfficeModel;
