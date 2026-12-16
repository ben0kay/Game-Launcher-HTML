'use strict';
const ParkKrakenDefinition=(()=>{
 return [
  {id:'kraken',utilities:{electricityKw:55,idle:{electricityKw:10},active:{electricityKw:55},standby:{electricityKw:2}},tier:2,attendantPost:{access:'exit',x:-0.48,y:0.25,z:-11.08,facing:Math.PI,approach:[{x:-1,y:0,z:-11.9}]},maintenanceProfile:{profile:'ride'},name:'Kraken',description:"A colossal sea monster with an armored mantle, glaring amber eyes and eight lashing tentacles carrying sixteen riders.",cat:'rides',catalogueGroup:'thrill',catalogueOrder:2,w:12,h:12,height:9,cost:9500,
   unlockRequirements:'blueprint:unlock_kraken',capabilities:{maintenance:'condition',catalogueArt:'art-kraken'},maintenanceStats:{durability:45,resistance:55},
   construction:{profile:'assembly',geometry:'custom',shell:8,finish:10,lift:2.4},
   ride:{motion:'radial-wave',appeal:['thrill'],price:10,duration:24,minAge:12,maxAge:64,
    radialWave:{arms:8,hub:1.6,root:1.85,length:7.65,maxPitch:.75,turns:5,waves:8,headTurns:-4},
    slots:Array.from({length:16},(_,i)=>({arm:Math.floor(i/2),x:i%2?.43:-.43,y:.32,z:0,accessible:false}))},
   ports:[{role:'entrance',x:5,z:12,dx:0,dz:1,apron:2},{role:'exit',x:5,z:-1,dx:0,dz:-1,apron:2}]},
  {id:'kraken_legacy',utilities:{electricityKw:45,idle:{electricityKw:9},active:{electricityKw:45},standby:{electricityKw:2}},tier:2,attendantPost:{access:'exit',x:-0.48,y:0.25,z:-9.08,facing:Math.PI,approach:[{x:-1,y:0,z:-9.9}]},maintenanceProfile:{profile:'ride'},name:'Kraken',description:"The compact original Kraken layout, with eight lifting tentacles and sixteen seats.",cat:'rides',w:10,h:10,height:7.2,cost:9500,
   unlockRequirements:'blueprint:unlock_kraken',capabilities:{maintenance:'condition'},maintenanceStats:{durability:45,resistance:55},
   construction:{profile:'assembly',geometry:'custom',shell:8,finish:10,lift:2.4},
   ride:{motion:'radial-wave',appeal:['thrill'],price:10,duration:24,minAge:12,maxAge:64,
    radialWave:{arms:8,hub:1.35,root:1.45,length:6.1,maxPitch:.69,turns:5,waves:7,headTurns:-3},
    slots:Array.from({length:16},(_,i)=>({arm:Math.floor(i/2),x:i%2?.43:-.43,y:.32,z:0,accessible:false}))},
   ports:[{role:'entrance',x:4,z:10,dx:0,dz:1,apron:2},{role:'exit',x:4,z:-1,dx:0,dz:-1,apron:2}]},
 ];
})();
if(typeof module!=='undefined')module.exports=ParkKrakenDefinition;
