'use strict';
// Little Meadow Railway station, track and rolling stock artwork.
const ParkMiniatureRailwayLocalModel=(()=>{
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('../../../../models/library/vegetation.js');
 const railings=typeof ParkModelRailings!=='undefined'?ParkModelRailings:require('../../../../models/library/railings.js');
 const furniture=typeof ParkModelFurniture!=='undefined'?ParkModelFurniture:require('../../../../models/library/furniture.js');
 function create(geo,ParkModel,railway,ParkRides){
 const {box,rod,sphere,cylinder,quad,tri,vertexCount,appendPose}=geo;
 function railwayStation(x,z,part){
  const cream='#f3dfad',red='#a94e40',green='#356b50',wood='#966c46',dark='#253f40',platformZ=z+6.24;
  if(part==='site'){
   box(x,.055,platformZ,11.6,.15,2.9,'#b8b0a0');
   for(const X of [-5.4,-2.7,0,2.7,5.4])for(const Z of [5.02,7.45]){
    box(x+X,.08,z+Z,.35,.17,.35,'#a9a08c');
    rod([x+X,.25,z+Z],[x+X,3.1,z+Z],.07,wood,5);
   }
   for(const Z of [5.02,7.45])rod([x-5.4,2.55,z+Z],[x+5.4,2.55,z+Z],.065,wood,5);
   return;
  }
  const delays=part==='track'?[]:null;
  if(part!=='track'){
   box(x,.065,platformZ,11.6,.25,2.9,'#b9a58b');
   box(x,.315,platformZ,11.45,.09,2.82,cream);
   box(x,.405,z+4.84,11.35,.055,.12,'#e5ba5e');
   for(const X of [-5.4,-2.7,0,2.7,5.4])for(const Z of [5.18,7.48]){
    box(x+X,.405,z+Z,.22,2.50,.22,green);
    box(x+X,.405,z+Z,.34,.18,.34,cream);
    box(x+X,2.81,z+Z,.32,.15,.32,wood);
   }
   box(x,2.96,platformZ,11.75,.18,3.0,green);
   const L=x-5.86,R=x+5.86,A=z+4.36,B=z+7.75,Y=3.14,H=3.94;
   quad([L,Y,A],[L,H,platformZ],[R,H,platformZ],[R,Y,A],red);
   quad([R,Y,B],[R,H,platformZ],[L,H,platformZ],[L,Y,B],'#c4674e');
   tri([L,Y,A],[L,Y,B],[L,H,platformZ],cream);tri([R,Y,B],[R,Y,A],[R,H,platformZ],cream);
   box(x,3.90,platformZ,11.78,.11,.16,green);box(x,3.01,B,11.65,.15,.15,cream);
   for(const X of [-4.7,-2.35,0,2.35,4.7])rod([x+X,Y,B],[x+X,H,platformZ],.03,'#e59b70',4);
   box(x,2.45,z+7.61,3.8,.47,.16,dark);box(x,2.51,z+7.71,3.6,.34,.08,cream);
   box(x-.26,2.56,z+7.76,.56,.16,.04,red);box(x-.43,2.72,z+7.76,.19,.10,.04,red);
   for(const X of [-.43,-.07])sphere(x+X,2.55,z+7.79,.08,.08,.035,dark,6,4);
   for(const X of [-3.7,3.7])furniture.blockBench(geo,x+X,z+6.92,{base:[.405,1.28,.37,.43],seat:[.775,1.33,.10,.50],baseColor:wood,seatColor:green});
  }
  if(part!=='station'){
   const samples=railway.samples;
   const at=(p,k,h=0)=>[x+p.x+p.side[0]*k,p.y+h,z+p.z+p.side[2]*k];
   for(let i=0;i<samples.length;i++){
    const start=vertexCount(),a=samples[i],b=samples[(i+1)%samples.length];
    rod(at(a,0,-.095),at(b,0,-.095),.14,'#8b8172',5);
    for(const side of [-1,1])rod(at(a,side*.43),at(b,side*.43),.045,'#56636a',5);
    rod(at(a,-.64,-.09),at(a,.64,-.09),.065,'#78583b',5);
    if(delays)railway.placement.appendDelays(delays,start,vertexCount(),railway.placement.delay(i));
   }
   const start=vertexCount();
   const fence=(a,b)=>railings.postAndRodRails(geo,x,z,...a,...b,{spacing:1.6,post:[.05,.11,.72,.11],postColor:green,heights:[.23,.61],radius:.045,railColor:green,sides:4,worldFirst:true});
   for(const [a,b] of [[[-9.8,-7.75],[9.8,-7.75]],[[-9.8,-7.75],[-9.8,7.75]],[[9.8,-7.75],[9.8,7.75]],[[-9.8,7.75],[-6.2,7.75]],[[-3.8,7.75],[3.8,7.75]],[[6.2,7.75],[9.8,7.75]]])fence(a,b);
   for(const X of [-3.1,0,3.1]){
    vegetation.rectangularPlanter(geo,x+X,z,[.05,1.8,.15,1.5,'#b3a18b'],[.20,1.60,.045,1.30,'#6e9556']);
    for(let j=0;j<4;j++){vegetation.floweringShrub(geo,x+X+(j-1.5)*.38,z+(j%2?.28:-.28),[.35,.22,.20,.22,'#568b54',6,4],[.52,.09,.08,.09,j%2?'#efb858':'#e77d69',6,4])}
   }
   if(delays)railway.placement.appendDelays(delays,start,vertexCount(),railway.placement.delay(samples.length-1));
  }
  return delays;
 }
 function railwayWheels(){
  for(const X of [-.43,.43])for(const Z of [-.65,.65]){
   rod([X-.11,.20,Z],[X+.11,.20,Z],.21,'#27343b',10);
   rod([X-.12,.20,Z],[X+.12,.20,Z],.105,'#ba9b60',8);
  }
  box(0,.22,0,1.35,.21,2.06,'#263a40');
  box(0,.26,-1.13,.20,.12,.30,'#37474b');box(0,.26,1.13,.20,.12,.30,'#37474b');
 }
 function locomotive(){
  railwayWheels();
  const green='#317655',red='#b4493c',gold='#e5bd62',dark='#293e3c';
  box(0,.43,0,1.42,.16,2.02,red);
  rod([0,.83,-.39],[0,.83,.90],.42,green,12);rod([0,.83,.87],[0,.83,1.00],.43,dark,12);
  sphere(0,.83,1.02,.28,.28,.08,dark,10,6);
  for(const Z of [-.13,.53])rod([0,.83,Z-.035],[0,.83,Z+.035],.44,gold,12);
  cylinder(0,1.14,.66,.15,.15,.38,dark,8);cylinder(0,1.52,.66,.23,.23,.10,gold,8);cylinder(0,1.19,.04,.15,.10,.16,gold,8);
  box(0,.59,-.69,1.35,.95,.69,green);
  for(const X of [-.69,.69])box(X,1.02,-.67,.04,.40,.43,'#9fd2dd');
  box(0,1.54,-.69,1.52,.12,.80,dark);box(0,.32,1.01,1.44,.15,.18,gold);sphere(0,1.04,1.02,.13,.13,.07,'#fff0b0',8,5);
 }
 function railwayCarriage(){
  railwayWheels();
  box(0,.43,0,1.50,.19,2.08,'#c58a43');
  for(const X of [-.69,.69]){
   box(X,.62,0,.14,.36,1.98,'#3b896e');box(X,.98,0,.16,.075,2.02,'#ebc775');
   for(const Z of [-.86,.86])box(X,1.055,Z,.085,.78,.085,'#365b4a');
  }
  for(const Z of [-.43,.43]){box(0,.63,Z,1.22,.10,.48,'#e5c690');box(0,.73,Z-.26,1.22,.36,.12,'#a85c42')}
  for(const Z of [-.98,.98])box(0,.62,Z,1.35,.25,.10,'#356d59');
  box(0,1.82,0,1.62,.12,2.10,'#ae5144');box(0,1.94,0,1.48,.08,1.98,'#c87551');
 }
 let engineMesh,carriageMesh;
 const miniature_railway={
  build:({x,z,part})=>railwayStation(x,z,part),
  preview(b){for(let i=0;i<railway.cars;i++)appendPose(i===0?locomotive:railwayCarriage,ParkRides.partPose(b,null,'car',i),false)},
  motion:{
   prepare(upload){engineMesh=upload(locomotive);carriageMesh=upload(railwayCarriage)},
   draw(mesh,b,r,tint){for(let i=0;i<railway.cars;i++)mesh(i===0?engineMesh:carriageMesh,0,-1,0,undefined,tint,ParkRides.partPose(b,r,'car',i))}
  }
 };
 return {miniature_railway};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkMiniatureRailwayLocalModel;
