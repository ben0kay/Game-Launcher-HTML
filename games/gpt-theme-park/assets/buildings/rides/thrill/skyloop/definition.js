'use strict';
const ParkSkyloopDefinition=(()=>{
 const L=typeof ParkSkyloopLayout!=='undefined'?ParkSkyloopLayout:require('./layout.js');
 const skyloopLights=L.lights();
 return {id:'coaster',utilities:{electricityKw:75,idle:{electricityKw:15},active:{electricityKw:75},standby:{electricityKw:3}},tier:3,maintenanceProfile:{profile:'ride'},description:"A thrilling roller coaster with a fixed winding track and a multi-car train.",catalogueOrder:0,catalogueGroup:'thrill',capabilities:{maintenance:'condition',catalogueArt:'art-coaster'},name:'Skyloop',cat:'rides',maintenanceStats:{durability:45,resistance:45},w:12,h:12,cost:8500,height:15.3,lights:skyloopLights,attendantPost:{access:'exit',x:7.4,y:.81,z:11.55,facing:0,approach:[{x:7,y:0,z:11.95}]},construction:{geometry:'custom',profile:'track',trackPreset:'skyloop',shell:6,finish:10},ride:{motion:'coaster',kind:'coaster',appeal:['thrill'],price:9,duration:22,slots:Array.from({length:12},(_,i)=>({car:Math.floor(i/4),forward:i%4<2?.43:-.43,lateral:i%2?.32:-.32,y:.63,accessible:false}))},ports:L.ports.map(p=>({...p}))};
})();
if(typeof module!=='undefined')module.exports=ParkSkyloopDefinition;
