'use strict';
const ParkExteriorRoadDefinition=(()=>{
 // Physical road segments and promenade rectangles, shared by art and routes.
 function compile(f,land,{buildEast,buildSouth,gate,roadNear,lotRight,taperRight,bayNear,finite,requireMap,rectangle,encloses}){
  const half=f.roadWidth/2,east=f.eastRoadX;
  if(east!==undefined)requireMap(finite(east)&&east-half>buildEast&&east+half+5<land.maxX&&
   east-half>lotRight&&east-half>taperRight&&land.minZ<roadNear,'east road');
  const eastEnd=east===undefined?land.maxX:east+half;
  const plazaWidth=f.plazaWidth;
  if(plazaWidth!==undefined)requireMap(finite(plazaWidth)&&plazaWidth>=gate.crossingWidth&&
   gate.x-plazaWidth/2>=land.minX&&gate.x+plazaWidth/2<=eastEnd&&bayNear>gate.z+4,'arrival plaza');
  const roadSegments=[Object.freeze({id:'south',axis:'x',from:land.minX,to:eastEnd,center:f.roadZ,width:f.roadWidth})];
  if(east!==undefined)roadSegments.push(Object.freeze({id:'east',axis:'z',from:land.minZ,to:roadNear,center:east,width:f.roadWidth}));
  const promenadeWidth=f.interiorPromenadeWidth;
  let interiorPromenade;
  if(promenadeWidth!==undefined){
   requireMap(finite(promenadeWidth)&&promenadeWidth>=12&&promenadeWidth<=roadNear-buildSouth&&
    (east===undefined||east-half-promenadeWidth>=buildEast)&&land.minZ<roadNear-promenadeWidth,'interior promenade');
   const innerEnd=east===undefined?eastEnd:east-half;
   const south=rectangle({minX:land.minX,maxX:innerEnd,minZ:roadNear-promenadeWidth,maxZ:roadNear},finite,'south promenade');
   const strips=[south];
   if(east!==undefined)strips.push(rectangle({minX:innerEnd-promenadeWidth,maxX:innerEnd,minZ:land.minZ,maxZ:south.minZ},finite,'east promenade'));
   interiorPromenade=Object.freeze(strips);
  }
  let eastReserve;
  if(f.eastReserve!==undefined){
   eastReserve=rectangle(f.eastReserve,finite,'east transport reserve');
   requireMap(east!==undefined&&encloses(land,eastReserve)&&eastReserve.minX>=east+half+5&&eastReserve.maxZ<=roadNear,'east transport reserve');
  }
  return {eastEnd,eastReserve,interiorPromenade,roadSegments};
 }
 return {compile};
})();
if(typeof module!=='undefined')module.exports=ParkExteriorRoadDefinition;
