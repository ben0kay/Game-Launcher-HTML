'use strict';
const ParkMaintenanceDepotModel=(()=>{
 const windowArt=typeof ParkModelWindows!=='undefined'?ParkModelWindows:require('../../../../models/library/architecture/windows.js');
 const doors=typeof ParkModelDoors!=='undefined'?ParkModelDoors:require('../../../../models/library/architecture/doors.js');
 const shells=typeof ParkModelShells!=='undefined'?ParkModelShells:require('../../../../models/library/architecture/shells.js');
 const fixtures=typeof ParkModelFixtures!=='undefined'?ParkModelFixtures:require('../../../../models/library/architecture/fixtures.js');
 function create(geo,ParkModel,welfareSign){
  const {palette,quad,box,cylinder,sphere,rod,roof,surface,vertexCount}=geo;
 function maintenanceDepot(x,z){
  const B=(X,Y,Z,w,h,d,c)=>box(x+X,Y,z+Z,w,h,d,c);
  const steel=surface('#819197','paintedMetal'),dark=surface('#37454a','paintedMetal'),
   roofMetal=surface('#526269','paintedMetal'),cream='#d9d6c9',amber='#e8b944',
   glass=surface('#79a7b3','glass'),lamp=surface('#ffe0a2','emissive'),concrete='#a4aaa7';
  // Concrete workshop apron, two service bays and distinct pedestrian entrance.
  B(0,.02,0,11.76,.13,7.76,concrete);
  B(0,.15,2.71,11.46,.04,2.20,'#b9bfbb');
  B(-1.80,.19,-.68,7.52,3.30,5.04,cream);
  B(3.83,.19,-.68,3.40,2.88,5.04,'#a0a8a3');
  B(-1.80,.19,1.88,7.55,.34,.12,dark);
  B(3.83,.19,1.88,3.42,.34,.12,dark);
  // Tall framed ribbed garage shutters, each with overhead safety stripe.
  for(const X of [-3.65,.05]){
   doors.shutter(geo,x+X,z+1.89,z+2.01,z+2.075,{frame:[.19,3.32,2.78,.19,dark],panel:[.25,3.05,2.60,.10,steel],rib:[.37,.24,3.03,.035,.028,'#52636a'],count:10});
   B(X,.31,2.075,3.05,.10,.035,dark);
   B(X,2.82,2.075,3.32,.20,.14,amber);
   for(let i=0;i<6;i++)B(X-1.37+i*.55,2.83,2.16,.25,.17,.025,dark);
   for(const off of [-1.55,1.55]){
    B(X+off,.19,2.16,.105,.80,.105,amber);
    B(X+off,.67,2.16,.112,.12,.112,dark);
   }
   B(X,3.10,2.10,.50,.12,.18,lamp);
   B(X-1.45,.191,2.95,.075,.016,1.25,amber);
   B(X+1.45,.191,2.95,.075,.016,1.25,amber);
  }
  // Office door faces the same public frontage and has its own clear approach.
  doors.glazed(geo,'workshopGlazed',[[x+(3.20),z+(1.89)],[x+(3.20),z+(2.00)],[x+(3.20),z+(2.05)],[x+(3.61),z+(2.06)]],[dark,glass,dark,amber]);
  windowArt.framed(geo,'workshopFront',[[x+(4.73),z+(1.89)],[x+(4.73),z+(1.99)],[x+(4.73),z+(2.04)]],[dark,glass,dark]);
  shells.flatRoof(geo,x+(3.76),z+(2.26),[2.72,3.48,.15,.88,dark],[2.87,3.48,.09,.88,amber]);
  // Side windows, corrugated cladding, low-pitched roof and vents.
  for(const side of [-1,1]){
   const X=side<0?-5.57:5.55;
   for(const Z of [-2.25,-.85,.55]){
    windowArt.framed(geo,'workshopSide',[[x+(X),z+(Z)],[x+(X+side*.075),z+(Z)],[x+(X+side*.095),z+(Z)]],[dark,glass,steel]);
   }
  }
  shells.eavedGable(geo,x+(-1.80),z+(-.68),[3.49,7.78,.17,5.28,dark],[3.66,7.76,5.24,.78,roofMetal]);
  shells.flatRoof(geo,x+(3.83),z+(-.68),[3.07,3.56,.18,5.28,dark],[3.25,3.32,.12,5.00,roofMetal]);
  B(-1.80,4.43,-1.50,.64,.27,.85,steel); // measured top = 4.70 wu
  for(const X of [3.20,4.40]){
   fixtures.roofVentUnit(geo,x+X,z-1.85,{body:[3.37,.92,.38,.76,steel],slat:[3.75,.09,.05,.55,dark],slatXs:[0,1,2].map(i=>x+(X-.27+i*.27))});
  }
  // Front fascia and readable mesh lettering use the existing facility sign.
  B(-1.80,3.03,2.01,5.85,.43,.16,dark);
  welfareSign(x-1.80,3.10,z+2.10,'MAINTENANCE DEPOT',.074);
  // Fixed workshop props, placed to the side of the apron, not across access.
  B(5.14,.19,2.62,.87,.64,.64,dark);
  B(5.14,.83,2.62,.92,.10,.67,amber);
  for(let i=0;i<3;i++)B(5.14,.34+i*.15,2.96,.66,.045,.05,steel);
  B(-5.13,.19,2.72,.58,.67,.65,steel);
  B(-5.13,.86,2.72,.62,.09,.69,dark);
 }
  return {maintenance_depot:{build:({x,z})=>maintenanceDepot(x,z)}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkMaintenanceDepotModel;
