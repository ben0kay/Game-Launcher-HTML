'use strict';
const ParkExteriorParkingDefinition=(()=>{
 // One authoritative physical recipe. Map sites choose a recipe; geometry
 // and later operational providers consume the same compiled stall coordinates.
 const standard=Object.freeze({width:64,depth:52,parkingX:0,parkingZ:30,parkingWidth:63,parkingDepth:43,roadFar:0,parkingNear:8.5,
  driveways:Object.freeze([-22,22]),parkingAisles:Object.freeze([17.5,42.5]),
  rows:Object.freeze([{z:11,aisle:0},{z:24,aisle:0},{z:36,aisle:1},{z:49,aisle:1}].map(Object.freeze)),
  firstX:-27,lastX:27,spacing:3,centralClearance:6,driveClearance:5,accessibleRadius:10});
 const recipes=Object.freeze({standard});
 const dimensions=Object.freeze({stallWidth:3,stallDepth:5.2,walkWidth:4.5,driveWidth:7.6});
 function recipeFor(site,requireMap){
  const recipe=Object.hasOwn(recipes,site.recipe??'standard')?recipes[site.recipe??'standard']:null;
  requireMap(recipe,'parking recipe '+site.id);
  requireMap((site.width===undefined||site.width===recipe.width)&&(site.depth===undefined||site.depth===recipe.depth),'parking recipe dimensions');
  return recipe;
 }
 function starter(f,{lotLeft,lotRight,parkingNear,lotFar,bayLeft,bayRight,ordered,finite,integer,requireMap}){
  requireMap(ordered(f.driveways,x=>finite(x)&&x>lotLeft&&x<lotRight)&&
   ordered(f.coachStops,x=>finite(x)&&x-5.5>=bayLeft&&x+5.5<=bayRight)&&
   integer(f.activeCoachStop)&&f.activeCoachStop>=0&&f.activeCoachStop<f.coachStops.length&&
   ordered(f.parkingAisles,z=>finite(z)&&z>parkingNear&&z<lotFar),'arrival lanes');
  requireMap(Array.isArray(f.parkingRows)&&ordered(f.parkingRows.map(row=>row?.z),z=>finite(z)&&z>parkingNear&&z<lotFar)&&
   f.parkingRows.every(({aisle})=>integer(aisle)&&aisle>=0&&aisle<f.parkingAisles.length),'parking rows');
  const stalls=f.stalls;
  requireMap(stalls&&integer(stalls.count)&&stalls.count>0&&stalls.count*f.parkingRows.length<=1024&&
   finite(stalls.firstX)&&finite(stalls.spacing)&&stalls.spacing>0&&stalls.firstX>lotLeft&&
   stalls.firstX+(stalls.count-1)*stalls.spacing<lotRight,'parking stalls');
  const columns=Array.from({length:stalls.count},(_,i)=>stalls.firstX+i*stalls.spacing)
   .filter(x=>Math.abs(x-f.parkingX)>6&&f.driveways.every(d=>Math.abs(x-d)>5));
  requireMap(columns.length>0,'usable parking stalls');
  const parkingSlots=Object.freeze(f.parkingRows.flatMap(({z,aisle},row)=>columns.map(x=>{
   const drive=f.driveways.reduce((best,d)=>Math.abs(d-x)<Math.abs(best-x)?d:best);
   return Object.freeze({x,z,row,aisle:f.parkingAisles[aisle],drive,accessible:Math.abs(x-f.parkingX)<10});
  })));
  return parkingSlots;
 }
 function compile(s,common,world,requireMap){
  const r=recipeFor(s,requireMap);
  const {parkingX,parkingZ,parkingWidth,parkingDepth,roadFar,parkingNear,driveways,parkingAisles}=r;
  const layout=Object.freeze({parkingX,parkingZ,parkingWidth,parkingDepth,roadFar,parkingNear,driveways,parkingAisles,
   parkingRows:Object.freeze(r.rows.map(row=>row.z))});
  requireMap([r.width,r.depth,parkingWidth,parkingDepth,r.spacing].every(n=>Number.isFinite(n)&&n>0)&&r.spacing>=dimensions.stallWidth&&
   Math.abs(parkingX)+parkingWidth/2+.45<=r.width/2&&parkingZ-parkingDepth/2===parkingNear&&parkingZ+parkingDepth/2+.45<=r.depth&&
   parkingNear>=roadFar&&r.rows.length>0&&r.rows.length<=32&&r.firstX<=r.lastX&&(r.lastX-r.firstX)/r.spacing<=128&&
   driveways.length>=2&&driveways.every(x=>Number.isFinite(x)&&Math.abs(x)+dimensions.driveWidth/2<parkingWidth/2)&&
   parkingAisles.every(z=>Number.isFinite(z)&&z>parkingNear&&z<parkingZ+parkingDepth/2),'parking recipe layout');
  const stalls=[];
  for(let row=0;row<r.rows.length;row++){
   const {z,aisle:aisleIndex}=r.rows[row],aisle=parkingAisles[aisleIndex];
   requireMap(Number.isFinite(z)&&Number.isFinite(aisle)&&z-dimensions.stallDepth/2>=parkingNear-.1&&z+dimensions.stallDepth/2<=parkingZ+parkingDepth/2+.1,'parking recipe row');
   for(let x=r.firstX;x<=r.lastX;x+=r.spacing){
    if(Math.abs(x-parkingX)<=r.centralClearance||driveways.some(d=>Math.abs(d-x)<=r.driveClearance))continue;
    requireMap(Math.abs(x-parkingX)+dimensions.stallWidth/2<=parkingWidth/2,'parking recipe stall');
    const drive=driveways.reduce((best,d)=>Math.abs(d-x)<Math.abs(best-x)?d:best);
    const local=Object.freeze({x,z,row,aisle,drive,accessible:Math.abs(x-parkingX)<r.accessibleRadius});
    const p=world(x,z);
    stalls.push(Object.freeze({id:s.id+':'+row+':'+x,x:p.x,z:p.z,local,aisle:world(x,aisle),drive:world(drive,0)}));
   }
  }
  requireMap(stalls.length>0&&stalls.length<=1024,'parking recipe capacity');
  return Object.freeze({...common,layout,stalls:Object.freeze(stalls),capacity:stalls.length,pedestrianAccess:world(parkingX,0)});
 }
 return {recipes,dimensions,recipeFor,starter,compile};
})();
if(typeof module!=='undefined')module.exports=ParkExteriorParkingDefinition;
