'use strict';
const ParkRecruitmentCentreModel=(()=>{
 const windowArt=typeof ParkModelWindows!=='undefined'?ParkModelWindows:require('../../../../models/library/architecture/windows.js');
 const shells=typeof ParkModelShells!=='undefined'?ParkModelShells:require('../../../../models/library/architecture/shells.js');
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('../../../../models/library/vegetation.js');
 const signage=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('../../../../models/library/signage.js');
 function create(geo,ParkModel){
  const {palette,quad,box,cylinder,sphere,rod,roof,surface,vertexCount}=geo;
 function recruitmentOffice(x,z,part){
  const stone='#e4d8c2',navy='#294961',glass='#699eb0',trim='#9cb8bd',gold='#dcb86a';
  if(part==='site'){
   box(x,.035,z,9.78,.10,5.78,'#bcb19a');
   for(const X of [-4.65,4.65])for(const Z of [-2.65,2.65]){
    box(x+X,.14,z+Z,.22,.15,.22,'#8d8170');
    rod([x+X,.29,z+Z],[x+X,3.5,z+Z],.055,'#c18b45',5);
   }
   for(const Z of [-2.65,2.65])rod([x-4.65,3.1,z+Z],[x+4.65,3.1,z+Z],.05,'#c18b45',5);
   return;
  }
  const delays=part==='track'?[]:null;
  const mark=(start,delay)=>{if(delays)for(let i=start;i<vertexCount();i++)delays.push(delay)};
  if(part!=='track'){
   box(x,.025,z,9.78,.13,5.78,'#c1b6a5');box(x,.155,z+.14,9.40,.055,5.45,'#d9d0bf');
   // Recessed central lobby with two symmetrical stone office wings.
   for(const side of [-1,1]){
    const X=x+side*2.88;
    shells.solidWall(geo,X,z-.42,[.21,3.34,3.01,3.98,stone],[.21,3.42,.35,4.02,'#a8a8a0']);
    for(let i=0;i<3;i++){
     const xx=X+(i-1)*1.02;
     windowArt.framed(geo,'corporateNarrow',[[xx,z+1.59],[xx,z+1.65],[xx,z+1.69],[xx,z+1.69]],[navy,glass,trim,trim]);
    }
    for(const Z of [-1.35,.10]){
     windowArt.framed(geo,'corporateSide',[[x+side*4.57,z+Z],[x+side*4.62,z+Z]],[navy,glass]);
    }
    box(X,2.71,z+1.62,3.36,.11,.12,trim);
    box(x+side*1.22,.21,z+1.45,.18,3.02,.28,navy);
   }
   box(x,.21,z-2.30,2.30,3.01,.24,stone);
   // Entrance is visually open, with glass sidelights and double-door frame.
   for(const side of [-1,1]){
    box(x+side*.92,.21,z+1.28,.40,2.39,.10,glass);
    box(x+side*.72,.21,z+1.34,.10,2.42,.15,navy);
    box(x+side*1.13,.21,z+1.34,.11,2.42,.15,navy);
   }
   box(x,2.60,z+1.30,2.36,.62,.19,navy);
   box(x,.21,z+1.98,2.35,.06,1.38,'#e9dfcd');
   for(const X of [-1,1])box(x+X,.27,z+2.54,.13,2.33,.13,navy);
  }
  if(part!=='station'){
   let start=vertexCount();
   // Stepped flat roof, inset mechanical detail, and broad floating entrance canopy.
   for(const side of [-1,1]){
    const X=x+side*2.88;
    shells.flatRoof(geo,X,z-.42,[3.22,3.60,.18,4.22,navy],[3.40,3.34,.11,3.98,'#b7c5c8']);
    for(const Z of [-2.35,1.51])box(X,3.51,z+Z,3.34,.17,.12,navy);
    for(const xx of [-1.61,1.61])box(X+xx,3.51,z-.42,.12,.17,3.98,navy);
   }
   box(x,3.22,z-.45,2.56,.46,4.10,navy);
   box(x,3.68,z-.45,2.70,.12,4.18,trim);
   box(x,3.80,z-.45,1.72,.22,1.40,'#a0aeb1');
   shells.flatRoof(geo,x,z+2.04,[2.65,2.78,.17,1.70,navy],[2.82,2.78,.07,1.70,gold]);
   box(x,2.62,z+2.91,2.56,.18,.09,'#f3e6bb');
   mark(start,.10);
   start=vertexCount();
   // Legible geometric lettering on a dark corporate fascia.
   signage.framedPanel(geo,x,[3.00,z+1.74,5.62,.64,.18,navy],[3.05,z+1.84,5.44,.50,.055,'#355b73']);
   const glyph={R:[[0,0],[0,1],[.66,1],[.8,.8],[.66,.55],[0,.55],null,[.4,.55],[.85,0]],E:[[.8,1],[0,1],[0,0],[.8,0],null,[0,.52],[.65,.52]],C:[[.8,1],[.15,1],[0,.8],[0,.2],[.15,0],[.8,0]],U:[[0,1],[0,.15],[.16,0],[.65,0],[.8,.15],[.8,1]],I:[[.1,1],[.7,1],null,[.4,1],[.4,0],null,[.1,0],[.7,0]],T:[[0,1],[.8,1],null,[.4,1],[.4,0]],M:[[0,0],[0,1],[.4,.5],[.8,1],[.8,0]],N:[[0,0],[0,1],[.8,0],[.8,1]]};
   const word='RECRUITMENT CENTRE';
   signage.strokePaths(geo,word,glyph,(i,v)=>[x+(i-(word.length-1)/2)*.296+(v[0]-.4)*.27,3.12+v[1]*.32,z+1.88],.017,'#fff2d3',5);
   // Low planters, accent lighting and a small flag at each corner.
   for(const side of [-1,1]){
    const X=x+side*3.25;
    vegetation.rectangularPlanter(geo,X,z+2.40,[.21,2.45,.25,.77,'#8b9c9f'],[.46,2.23,.045,.58,'#627f50']);
    vegetation.foliageRow(geo,X,z+2.40,[-.78,0,.78],{y:.66,rx:.28,ry:.26,rz:.25,color:'#6ea25e',n:8,m:5});
    rod([x+side*4.47,.21,z+2.40],[x+side*4.47,3.85,z+2.40],.036,'#a3b9c0',6);
    const px=x+side*4.47;
    quad([px,3.75,z+2.40],[px-side*.67,3.67,z+2.40],[px-side*.67,3.22,z+2.40],[px,3.30,z+2.40],navy);
    quad([px,3.30,z+2.40],[px-side*.67,3.22,z+2.40],[px-side*.67,3.12,z+2.40],[px,3.20,z+2.40],gold);
   }
   mark(start,1.48);
  }
  return delays;
 }

 function legacyRecruitment(x,z,part,paving){
  box(x,.025,z,3.72,.13,3.70,'#c4b59b');
  box(x,.155,z-1.52,3.28,2.22,.20,'#f2e3c9');
  for(const side of [-1,1]){
   box(x+1.54*side,.155,z,.20,2.22,3.17,'#a2c5d2');
   box(x+1.12*side,.155,z+1.50,.84,2.22,.22,'#f2e3c9');
  }
  box(x,1.82,z+1.51,1.62,.50,.23,'#274969');
  roof(x,2.30,z,3.75,3.45,.68,'#416b93');
  box(x,2.02,z+1.66,1.85,.25,.12,'#274969');
  for(const offset of [-.44,0,.44])box(x+offset,2.10,z+1.74,.23,.12,.06,'#f4cf75');
   }
  return {recruitment:{build:({x,z,part})=>recruitmentOffice(x,z,part)},
  recruitment_legacy:{build:({x,z,part,paving})=>legacyRecruitment(x,z,part,paving)}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkRecruitmentCentreModel;
