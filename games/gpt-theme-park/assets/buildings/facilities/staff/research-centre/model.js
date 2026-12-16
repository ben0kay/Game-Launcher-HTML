'use strict';
const ParkResearchCentreModel=(()=>{
 const windowArt=typeof ParkModelWindows!=='undefined'?ParkModelWindows:require('../../../../models/library/architecture/windows.js');
 const doors=typeof ParkModelDoors!=='undefined'?ParkModelDoors:require('../../../../models/library/architecture/doors.js');
 const shells=typeof ParkModelShells!=='undefined'?ParkModelShells:require('../../../../models/library/architecture/shells.js');
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('../../../../models/library/vegetation.js');
 function create(geo,ParkModel){
  const {palette,quad,box,cylinder,sphere,rod,roof,surface,vertexCount}=geo;
 function researchCentre(x,z,part){
  const stone='#e4e9e6',navy='#315467',teal='#399c9f',glass=surface('#75b8ce','glass'),metal=surface('#9eafb3','paintedMetal');
  if(part==='site'){box(x,.03,z,11.76,.10,7.76,'#bcb19a');return}
  if(part!=='track'){
   box(x,.03,z,11.76,.14,7.76,'#b8c1bd');
   box(x,.17,z+.15,11.40,.07,7.30,'#dce2dc');
   for(const side of [-1,1]){
    const X=x+side*3.50;
    shells.solidWall(geo,X,z-.45,[.24,4.28,3.36,5.50,stone],[.24,4.36,.40,5.56,navy]);
    // Recessed-looking lab window bands and vertical mullions.
    for(const dx of [-1.36,0,1.36]){
     windowArt.framed(geo,'laboratoryTall',[[X+dx,z+2.32],[X+dx,z+2.39],[X+dx,z+2.43]],[navy,glass,metal]);
    }
    for(const dz of [-2.05,-.30,1.45]){
     windowArt.framed(geo,'laboratorySide',[[x+side*5.66,z+dz],[x+side*5.71,z+dz]],[navy,glass]);
    }
    box(X,3.13,z+2.36,4.18,.17,.12,teal);
   }
   box(x,.24,z-1.66,2.72,3.94,3.04,stone);
   // Raised glass lobby with doors aligned to the centre of the forecourt.
   box(x,.24,z+.72,2.72,3.94,1.82,navy);
   box(x,2.82,z+1.66,2.42,1.16,.09,glass);
   for(const side of [-1,1]){
    box(x+side*.65,.24,z+1.67,1.18,2.44,.11,glass);
    box(x+side*1.29,.24,z+1.77,.14,2.53,.17,navy);
    box(x+side*.12,1.25,z+1.76,.06,.31,.10,'#e3c67f');
   }
   box(x,.24,z+2.70,2.74,.055,2.02,'#eef0e7');
   box(x,2.73,z+2.50,3.42,.17,1.95,navy);
   for(const side of [-1,1])box(x+side*1.51,.24,z+3.28,.15,2.49,.15,metal);
  }
  if(part!=='station'){
   for(const side of [-1,1]){
    const X=x+side*3.50;
    shells.flatRoof(geo,X,z-.45,[3.60,4.48,.20,5.68,navy],[3.80,4.17,.12,5.36,'#c7d3d1']);
    for(const Z of [-3.05,2.15])box(X,3.92,z+Z,4.17,.17,.13,teal);
    box(X,3.92,z-1.60,1.50,.47,1.12,metal);
    for(let i=0;i<4;i++)box(X-.51+i*.34,4.39,z-1.60,.13,.045,.81,navy);
    box(X,3.92,z+.55,2.65,.18,1.56,navy);
    for(const dx of [-.66,.66])box(X+dx,4.10,z+.55,1.20,.10,1.38,glass);
   }
   shells.flatRoof(geo,x,z-.46,[4.18,2.96,.22,4.91,navy],[4.40,2.68,.11,4.64,teal]);
   // Low domed scientific observation housing and a slim vent.
   cylinder(x,4.51,z-.88,.91,.91,.18,metal,16);
   sphere(x,4.69,z-.88,.84,.79,.84,glass,16,8);
   cylinder(x+1.02,4.51,z-2.12,.14,.14,.67,metal,10);
   // High-contrast flask emblem on front fascia, built from shared primitives.
   box(x,3.30,z+1.80,1.66,.84,.13,teal);
   const P=(u,v)=>[x+u,3.41+v,z+1.88];
   const white='#f4fff4';
   for(const [a,b] of [[[-.16,.60],[.16,.60]],[[-.10,.60],[-.10,.35]],[[-.10,.35],[-.32,.04]],[[-.32,.04],[.32,.04]],[[.32,.04],[.10,.35]],[[.10,.35],[.10,.60]]])rod(P(...a),P(...b),.032,white,5);
   quad(P(-.22,.16),P(.22,.16),P(.30,.055),P(-.30,.055),'#ace9bb');
   for(const side of [-1,1]){
    vegetation.rectangularPlanter(geo,x+side*3.58,z+3.26,[.24,2.46,.26,.60,navy],[.50,2.24,.07,.44,'#567c63']);
    vegetation.foliageRow(geo,x+side*3.58,z+3.26,[-.73,0,.73],{y:.65,rx:.25,ry:.22,rz:.20,color:'#6da35e',n:8,m:5});
   }
  }
 }
  return {research_centre:{build:({x,z,part})=>researchCentre(x,z,part)}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkResearchCentreModel;
