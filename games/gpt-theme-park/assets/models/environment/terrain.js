'use strict';
const ParkTerrainModels=(()=>{
 function create(geo,ParkModel,arrivalGround,gate,parking,perimeter){
 const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface}=geo;
 function land(parcels=[],segments=ParkModel.boundary({parcels})){
  const L=ParkModel.LAND,w=L.maxX-L.minX,end=ParkModel.ARRIVAL.startZ;
  box((L.minX+L.maxX)/2,-.85,(L.minZ+end)/2,w,.85,end-L.minZ,palette.ground);
  for(let z=L.minZ;z<end;z+=8){const d=Math.min(8,end-z);box((L.minX+L.maxX)/2,.001,z+d/2,w,.035,d,surface(((z-L.minZ)/8)%2?'#83b85b':'#89bd61','meadow'))}
  arrivalGround();
  for(let z=0;z<80;z+=8)box(40,.037,z+4,80,.008,8,surface((z/8)%2?palette.grass:palette.grass2,'meadow'));
  const size=ParkModel.PLOT*ParkModel.TILE;
  for(const p of parcels)box(p.x*2+size/2,.037,p.z*2+size/2,size,.008,size,surface(palette.grass2,'meadow'));
  gate();parking();perimeter(segments);
 }
 function grid(parcels=[]){
  for(let i=0;i<=40;i++){
   const p=i*2,line=i%5===0?.075:.045,c=i%5===0?'#508746':'#6aa34e';
   box(p,.047,40,line,.008,80,c);box(40,.047,p,80,.008,line,c);
  }
  const size=ParkModel.PLOT*2;
  for(const p of parcels)for(let k=0;k<=ParkModel.PLOT;k++){
   const x=p.x*2,z=p.z*2,d=k*2;
   box(x+d,.047,z+size/2,.045,.008,size,'#6aa34e');
   box(x+size/2,.047,z+d,size,.008,.045,'#6aa34e');
  }
 }
 function plotOutline(p,color,y=.075){
  const size=ParkModel.PLOT*2,x=p.x*2,z=p.z*2,mid=size/2;
  for(const edge of [.15,size-.15]){
   box(x+edge,y,z+mid,.10,.045,size-.3,color);
   box(x+mid,y,z+edge,size-.3,.045,.10,color);
  }
 }

 return {land,grid,plotOutline};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkTerrainModels;
