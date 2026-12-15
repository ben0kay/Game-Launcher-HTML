'use strict';
// World distances are in metres. Build bounds and gate spans are tile coordinates.
const ParkSunshineMeadows={
 id:'sunshine-meadows',
 tile:2,
 starter:{x:0,z:0,w:80,h:80},
 bounds:{minX:-132,maxX:172,minZ:-168,maxZ:40},
 legacy:{minX:-39,maxX:79,minZ:-39,maxZ:40},
 land:{minX:-266,maxX:446,minZ:-338,maxZ:304},
 entrances:[{id:'main',firstTile:18,width:4,clearance:1,crossingWidth:9}],
 frontage:{
  roadZ:114,roadWidth:8,debugWalkInOffset:7.5,eastRoadX:374,plazaWidth:108,interiorPromenadeWidth:24,bayX:40,bayZ:108,bayWidth:44,bayDepth:4,
  parkingX:40,parkingZ:148,parkingWidth:92,parkingDepth:44,
  driveways:[4,76],coachStops:[53],activeCoachStop:0,
  parkingRows:[{z:129,aisle:0},{z:142,aisle:0},{z:154,aisle:1},{z:167,aisle:1}],
  parkingAisles:[135.5,160.5],stalls:{firstX:-2.5,count:28,spacing:3},
  eastReserve:{minX:384,maxX:436,minZ:-306,maxZ:92}
 },
 // Central starter scanners; unused slots are closed by modular security walls.
 securityPlazas:[{id:'main-security',entranceId:'main',rowOffset:10,slots:8,starterSlots:[3,4],scannerPrice:10000,scannerConstructionMinutes:60,screenSeconds:1,spacing:1.2,controlled:true,
  area:{minU:-24,maxU:24,minV:3,maxV:25},
  waiting:[{minU:-19,maxU:-1,minV:14,maxV:24},{minU:1,maxU:19,minV:14,maxV:24}],
  bypasses:[{minU:-24,maxU:-20,minV:3,maxV:25},{minU:20,maxU:24,minV:3,maxV:25}]}],
 transportSites:[
  {id:'parking-south-a',type:'parking',label:'South parking A',roadId:'south',along:130,recipe:'standard',price:6000,constructionMinutes:60},
  {id:'parking-south-b',type:'parking',label:'South parking B',roadId:'south',along:207,recipe:'standard',price:6000,constructionMinutes:60},
  {id:'parking-east-a',type:'parking',label:'East parking A',roadId:'east',along:-170,recipe:'standard',price:6000,constructionMinutes:60},
  {id:'coach-main-west',type:'coach',label:'Second main coach stop',roadId:'south',along:27,recipe:'main-bay-stop',price:1800,constructionMinutes:30},
  {id:'coach-west',type:'coach',label:'West coach lay-by',roadId:'south',side:'interior',along:-80,width:32,depth:10,price:1800,constructionMinutes:30},
  {id:'coach-south-east',type:'coach',label:'South-east coach lay-by',roadId:'south',side:'interior',along:266,width:32,depth:10,price:1800,constructionMinutes:30},
  {id:'coach-east-a',type:'coach',label:'East coach lay-by A',roadId:'east',side:'interior',along:-60,width:32,depth:10,price:1800,constructionMinutes:30},
  {id:'coach-east-b',type:'coach',label:'East coach lay-by B',roadId:'east',side:'interior',along:35,width:32,depth:10,price:1800,constructionMinutes:30},
  {id:'port-west',type:'port',label:'West passenger terminal',roadId:'south',along:-55,price:18000,constructionMinutes:120,
   footprint:{minX:-130,maxX:-36,minZ:216,maxZ:272},quayX:-106,
   approachWidth:10,berthLength:42,terminal:{x:-73,z:244,width:28,depth:22}}
 ],
 pedestrianBridges:[
  {id:'bridge-south-a',parkingSiteId:'parking-south-a'},
  {id:'bridge-south-b',parkingSiteId:'parking-south-b'},
  {id:'bridge-east-a',parkingSiteId:'parking-east-a'}
 ],
 arrival:{
  startZ:128,
  shore:[{z:128,x:-266},{z:144,x:-234},{z:160,x:-192},{z:176,x:-151},
   {z:200,x:-116},{z:216,x:-106},{z:272,x:-106},{z:288,x:-112},{z:304,x:-125}],
  parkingReserve:{minX:-12,maxX:130,minZ:174,maxZ:292},
  coachReserve:{minX:140,maxX:240,minZ:132,maxZ:292},
  dockReserve:{minX:-100,maxX:-36,minZ:216,maxZ:272}
 }
};
if(typeof module!=='undefined')module.exports=ParkSunshineMeadows;
