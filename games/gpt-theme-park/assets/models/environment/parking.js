'use strict';
const ParkParkingModels=(()=>{
 function create(geo,ParkModel,lamp){
 const D=(typeof ParkExteriorParkingDefinition!=='undefined'?ParkExteriorParkingDefinition:require('./transport/parking/definition.js')).dimensions;
 const sw=D.stallWidth,sd=D.stallDepth;
 const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface}=geo;
 function parking(part){
  const show=n=>part===undefined||part===n;
  const F=ParkModel.FRONTAGE,x=F.parkingX,z=F.parkingZ,w=F.parkingWidth,d=F.parkingDepth,road='#596778',asphalt='#697687';
  const apron=(F.roadFar+F.parkingNear)/2,depth=F.parkingNear-F.roadFar;
  if(show(0)){box(x,-.13,z,w+.9,.18,d+.9,'#c6bd9f');box(x,.05,z,w,.04,d,asphalt);}
  // Broad driveway mouths merge into the road, then narrow into uninterrupted parking aisles.
  for(const X of F.driveways){
   if(show(0)){box(X,.058,apron,7.6,.05,depth,road);quad([X-5.5,.075,F.roadFar],[X+5.5,.075,F.roadFar],[X+3.8,.075,apron-1],[X-3.8,.075,apron-1],road);
   box(X,.095,z,7.6,.012,d,'#626f80');}
   if(show(1))for(const Z of F.parkingAisles){for(const sign of [-1,1])box(X+sign*2.95,.115,Z,.11,.01,3.2,'#dbe2de')}
  }
  if(show(1))for(const s of ParkModel.PARKING_SLOTS){
   const col=s.accessible?'#dbeaf2':'#dce2de';
   if(s.accessible)box(s.x,.099,s.z,sw-.1,.012,sd,'#5187b0');
   for(const side of [-1,1])box(s.x+side*sw/2,.119,s.z,.075,.012,sd,col);
   const rear=s.z+(s.aisle>s.z?-sd/2:sd/2);box(s.x,.119,rear,sw,.012,.08,col);
   if(s.accessible){disk(s.x,s.z+.2,.65,.65,'#e0edf5',.135);disk(s.x,s.z+.2,.48,.48,'#5187b0',.139);box(s.x-.15,.142,s.z-.70,.13,.01,1.20,'#e0edf5');box(s.x+.15,.142,s.z-.30,.7,.01,.13,'#e0edf5');disk(s.x-.15,s.z-1.0,.18,.18,'#e0edf5',.14)}
  }
  // Central pedestrian route is continuous, with crossings across the two driving aisles.
  if(show(0)){box(x,.105,z,4.5,.025,d,'#d6ccb5');box(x,.06,apron,4.5,.065,depth,'#d6ccb5');}
  if(show(1))for(const Z of F.parkingAisles){box(x,.132,Z,4.5,.015,6.2,asphalt);for(let i=0;i<4;i++)box(x-1.55+i*1.03,.154,Z,.53,.012,5.7,'#f2e9d4')}
  if(show(2))for(const X of [x-27,x+27])for(const Z of [z-1,z+1]){if(Z===z+1)continue;box(X,.107,Z,2.4,.12,2.1,'#9fbd75');lamp(X,Z)}
 }
 return {parking};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkParkingModels;
