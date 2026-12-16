'use strict';
// Static restaurant layout: same local coordinates drive art and collision.
const ParkGardenRestaurantInterior=(()=>{
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('../../../../models/library/vegetation.js');
 const floor=.215;
 const hall=Object.freeze({centerZ:-2.55,width:16.85,depth:6.72,wall:.18,doorWidth:1.35,doorHeight:2.43});
 const bounds=Object.freeze({minX:-8.12,maxX:8.12,minZ:-3.85,maxZ:5.65});
 const entry=Object.freeze({x:0,y:floor,z:5.35,heading:Math.PI});
 const tableRadius=1.49;
 const tables=Object.freeze([-4.65,4.65].map(x=>Object.freeze({x,z:-1.30})));
 const counter=Object.freeze({x:0,z:-4.38,width:8.4,depth:1.06});
 const stools=Object.freeze([-2.8,-1.4,0,1.4,2.8].map(x=>Object.freeze({x,z:-3.15})));
 const plants=Object.freeze([-7.45,7.45].map(x=>Object.freeze({x,z:-.55,id:'leafyFloor',radius:vegetation.indoorPlants.leafyFloor.radius})));
 const worker=Object.freeze({x:0,y:floor,z:-5.20});
 const rect=(x,z,rx,rz=rx)=>({minX:x-rx,maxX:x+rx,minZ:z-rz,maxZ:z+rz});
 function obstacles(terraceTables){
  const front=hall.centerZ+hall.depth/2,half=hall.width/2,wing=(hall.width-hall.doorWidth)/2;
  return [
   ...[-1,1].map(side=>rect(side*(hall.doorWidth+wing)/2,front,wing/2,hall.wall+.07)),
   ...terraceTables.map(t=>rect(t.x,t.z,tableRadius)),
   ...tables.map(t=>rect(t.x,t.z,tableRadius)),
   ...stools.map(t=>rect(t.x,t.z,.28)),
   ...plants.map(t=>rect(t.x,t.z,t.radius)),
   rect(counter.x,counter.z,counter.width/2,counter.depth/2)
  ];
 }
 const points=Object.freeze([
  Object.freeze({anchor:Object.freeze({x:0,y:1.65,z:-3.83}),action:'menu',instructions:'E to see meal price'}),
  Object.freeze({anchor:Object.freeze({x:0,y:1.8,z:5.60}),exit:true,instructions:'E to leave restaurant'})
 ]);
 return {floor,hall,bounds,entry,tables,counter,stools,plants,worker,obstacles,points};
})();
if(typeof module!=='undefined')module.exports=ParkGardenRestaurantInterior;
