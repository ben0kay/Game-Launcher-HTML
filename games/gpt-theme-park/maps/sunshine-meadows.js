'use strict';
// World distances are in metres. Build bounds and gate spans are tile coordinates.
const ParkSunshineMeadows={
 id:'sunshine-meadows',
 tile:2,
 starter:{x:0,z:0,w:80,h:80},
 bounds:{minX:-132,maxX:172,minZ:-168,maxZ:40},
 legacy:{minX:-39,maxX:79,minZ:-39,maxZ:40},
 land:{minX:-266,maxX:346,minZ:-338,maxZ:280},
 entrances:[{id:'main',firstTile:18,width:4,clearance:1,crossingWidth:9}],
 frontage:{
  roadZ:90,roadWidth:8,bayX:40,bayZ:84,bayWidth:44,bayDepth:4,
  parkingX:40,parkingZ:124,parkingWidth:92,parkingDepth:44,
  driveways:[4,76],coachStops:[27,53],activeCoachStop:1,
  parkingRows:[{z:105,aisle:0},{z:118,aisle:0},{z:130,aisle:1},{z:143,aisle:1}],
  parkingAisles:[111.5,136.5],stalls:{firstX:-2.5,count:28,spacing:3}
 },
 arrival:{
  startZ:104,
  shore:[{z:104,x:-266},{z:120,x:-234},{z:136,x:-192},{z:152,x:-151},
   {z:176,x:-116},{z:192,x:-106},{z:248,x:-106},{z:264,x:-112},{z:280,x:-125}],
  parkingReserve:{minX:-12,maxX:130,minZ:150,maxZ:268},
  coachReserve:{minX:140,maxX:240,minZ:108,maxZ:268},
  dockReserve:{minX:-100,maxX:-36,minZ:192,maxZ:248}
 }
};
if(typeof module!=='undefined')module.exports=ParkSunshineMeadows;
