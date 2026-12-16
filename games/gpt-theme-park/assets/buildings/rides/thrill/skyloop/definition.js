'use strict';
const ParkSkyloopDefinition=(()=>{
 // Skyloop's authored fence-post positions; local units, no lights in access openings.
 // Keep in sync with the actual fence panels (covered by the perimeter-light test).
 const skyloopLights=[
  ...[-11.9,-7.14,-2.38,2.38,7.14,11.9].map(x=>[x,-11.9]),
  ...[-11.9,11.9].flatMap(x=>[-7.14,-2.38,2.38,7.14,11.9].map(z=>[x,z])),
  ...[-5.82,-1.164,3.492,5.82].map(x=>[x,11.9])
 ].map(([x,z])=>({x,z,height:1.22,radius:2.4,strength:.24,color:'#8beaff'}));
 return {id:'coaster',utilities:{electricityKw:75,idle:{electricityKw:15},active:{electricityKw:75},standby:{electricityKw:3}},tier:3,maintenanceProfile:{profile:'ride'},description:"A thrilling roller coaster with a fixed winding track and a multi-car train.",catalogueOrder:0,catalogueGroup:'thrill',capabilities:{maintenance:'condition',catalogueArt:'art-coaster'},name:'Skyloop',cat:'rides',maintenanceStats:{durability:45,resistance:45},w:12,h:12,cost:8500,height:15.3,lights:skyloopLights,attendantPost:{access:'exit',x:7.4,y:.81,z:11.55,facing:0,approach:[{x:7,y:0,z:11.95}]},construction:{geometry:'custom',profile:'track',trackPreset:'skyloop',shell:6,finish:10},ride:{motion:'coaster',kind:'coaster',appeal:['thrill'],price:9,duration:22,slots:Array.from({length:12},(_,i)=>({car:Math.floor(i/4),forward:i%4<2?.43:-.43,lateral:i%2?.32:-.32,y:.63,accessible:false}))},ports:[{role:'entrance',x:2,z:12,dx:0,dz:1,apron:3},{role:'exit',x:9,z:12,dx:0,dz:1,apron:3}]};
})();
if(typeof module!=='undefined')module.exports=ParkSkyloopDefinition;
