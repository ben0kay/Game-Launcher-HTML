'use strict';
const ParkSplashDefinition={id:'splash',utilities:{electricityKw:45,waterLitresPerHour:800,idle:{electricityKw:8,waterLitresPerHour:100},active:{electricityKw:45,waterLitresPerHour:800},standby:{electricityKw:2,waterLitresPerHour:25},perDispatch:{waterLitres:12}},tier:2,attendantPost:{access:'exit',x:4.3,y:0.385,z:3.46,facing:0,approach:[{x:3,y:0,z:3.92}]},maintenanceProfile:{profile:'ride'},description:"A family boat ride with a custom water channel circuit that players design and connect to the station.",catalogueOrder:1,catalogueGroup:'thrill',capabilities:{maintenance:'condition',catalogueArt:'art-splash'},name:'Splash Ride',cat:'rides',maintenanceStats:{durability:50,resistance:50},w:6,h:4,cost:4200,construction:{geometry:'custom',shell:5,finish:5,style:'assembly',lift:3.2},height:5.8,
  settings:['fleetCount','fleetPassengers','fleetDispatch','fleetSpacing'],
  track:{profile:'splash_channel',launch:1,return:4,dock:1,speed:2.7},
  ride:{motion:'custom-track',fleet:{count:1,maxCount:4,passengers:4,dispatch:10,spacing:4},kind:'track',appeal:['family','water'],price:6,slots:Array.from({length:4},(_,i)=>({forward:i<2?.39:-.42,lateral:i%2?.32:-.32,y:.23,accessible:false}))},
  ports:[{role:'entrance',x:1,z:4,dx:0,dz:1,apron:1.5},{role:'exit',x:4,z:4,dx:0,dz:1,apron:1.5}]};
if(typeof module!=='undefined')module.exports=ParkSplashDefinition;
