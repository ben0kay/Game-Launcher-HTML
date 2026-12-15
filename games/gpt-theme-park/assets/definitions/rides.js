'use strict';
const ParkRideDefinitions=(()=>{
 const TrackProfiles=typeof ParkTrackProfiles!=='undefined'?ParkTrackProfiles:require('../../simulation/tracks/profiles.js');
 const station=TrackProfiles.stationDesign;
 const steel=TrackProfiles.drafts.get('custom_steel_coaster');
 // Skyloop's authored fence-post positions; local units, no lights in access openings.
 // Keep in sync with the actual fence panels (covered by the perimeter-light test).
 const skyloopLights=[
  ...[-11.9,-7.14,-2.38,2.38,7.14,11.9].map(x=>[x,-11.9]),
  ...[-11.9,11.9].flatMap(x=>[-7.14,-2.38,2.38,7.14,11.9].map(z=>[x,z])),
  ...[-5.82,-1.164,3.492,5.82].map(x=>[x,11.9])
 ].map(([x,z])=>({x,z,height:1.22,radius:2.4,strength:.24,color:'#8beaff'}));
 return [
  {id:station.id,utilities:{electricityKw:100},tier:4,w:station.w,h:station.h,height:station.height,ports:station.ports,
   settings:['trainCars','trainPassengers','fleetDispatch'],
   name:'Steel Viper',description:'A charcoal and lime coaster with a custom pillar circuit and one configurable train (12 seats by default). Runs after the circuit passes clearance checks and access is connected.',
   cat:'rides',catalogueGroup:'thrill',catalogueOrder:90,cost:6500,coasterProfile:'custom_steel_coaster',coasterStation:station,
   capabilities:{maintenance:'condition',catalogueArt:'art-steel-viper'},maintenanceProfile:{profile:'ride'},
   maintenanceStats:{durability:45,resistance:45},attendantPost:{access:'exit',x:5,y:1.02,z:2.85,facing:0,approach:[{x:5,y:.19,z:4.9}]},
   construction:{profile:'assembly',geometry:'generic',shell:8,finish:6},
   ride:{kind:'coaster',motion:'pillar-coaster',appeal:['thrill'],price:9,slots:steel.slots,trainConfiguration:{cars:steel.train.cars,maxCars:4,passengers:steel.slots.filter(s=>s.car===0).length,maxPassengers:steel.slots.filter(s=>s.car===0).length,dispatch:10}}},
  {id:'coaster',utilities:{electricityKw:75},tier:3,maintenanceProfile:{profile:'ride'},description:"A thrilling roller coaster with a fixed winding track and a multi-car train.",catalogueOrder:0,catalogueGroup:'thrill',capabilities:{maintenance:'condition',catalogueArt:'art-coaster'},name:'Skyloop',cat:'rides',maintenanceStats:{durability:45,resistance:45},w:12,h:12,cost:8500,height:15.3,lights:skyloopLights,attendantPost:{access:'exit',x:7.4,y:.81,z:11.55,facing:0,approach:[{x:7,y:0,z:11.95}]},construction:{geometry:'custom',profile:'track',trackPreset:'skyloop',shell:6,finish:10},ride:{motion:'coaster',kind:'coaster',appeal:['thrill'],price:9,duration:22,slots:Array.from({length:12},(_,i)=>({car:Math.floor(i/4),forward:i%4<2?.43:-.43,lateral:i%2?.32:-.32,y:.63,accessible:false}))},ports:[{role:'entrance',x:2,z:12,dx:0,dz:1,apron:3},{role:'exit',x:9,z:12,dx:0,dz:1,apron:3}]},
  {id:'cyclone',utilities:{electricityKw:25},tier:1,attendantPost:{access:'exit',x:2.7,y:.12,z:3.3,facing:0,approach:[{x:2.8,y:0,z:3.92}]},maintenanceProfile:{profile:'ride'},name:'Cyclone',description:'A compact thrill ride with eight inward-facing seats on a colourful rotating ring that rises and tilts skyward.',cat:'rides',catalogueGroup:'thrill',catalogueOrder:4,w:4,h:4,height:6.1,cost:2400,
   capabilities:{maintenance:'condition',catalogueArt:'art-cyclone'},maintenanceStats:{durability:55,resistance:55},
   construction:{profile:'assembly',geometry:'custom',style:'assembly',shell:4,finish:6,lift:1.5},
   ride:{motion:'tilt-spinner',appeal:['thrill'],price:4,duration:12,minAge:10,maxAge:64,dispatchDelay:8,
    tiltSpinner:{load:.65,lift:2.75,radius:2.65,maxTilt:Math.PI*55/180,turns:5,tiltStart:.12,tiltRamp:.23},
    slots:Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return {x:2.04*Math.sin(a),z:2.04*Math.cos(a),y:.51,yaw:Math.PI-a,accessible:false}})},
   ports:[{role:'entrance',x:0,z:4,dx:0,dz:1,apron:2},{role:'exit',x:3,z:4,dx:0,dz:1,apron:2}]},
  {id:'abyss_drop',unlockRequirements:'blueprint:unlock_abyss_drop',utilities:{electricityKw:90},tier:2,attendantPost:{access:'exit',x:5.45,y:0.595,z:6.65,facing:0,approach:[{x:5,y:0,z:7.85}]},maintenanceProfile:{profile:'ride'},name:'Abyss Drop',description:"A towering steel freefall ride with a 32-seat outward-facing carriage that plunges into a recessed industrial chamber.",cat:'rides',catalogueGroup:'thrill',catalogueOrder:3,w:8,h:8,height:30,cost:12500,
   capabilities:{maintenance:'condition',catalogueArt:'art-abyss_drop'},maintenanceStats:{durability:45,resistance:50},
   construction:{profile:'assembly',geometry:'custom',style:'assembly',shell:10,finish:8,lift:10},
   lights:[...[-6.8,6.8].flatMap(x=>[-6.8,0,6.8].map(z=>({x,z,height:1.5,radius:2.8,strength:.24,color:'#8beaff'}))),{x:0,z:6.8,height:1.5,radius:3,strength:.20,color:'#d8f4ff'}],
   ride:{motion:'vertical-drop',appeal:['thrill'],price:12,duration:30,minAge:12,maxAge:64,
    verticalDrop:{load:.24,peak:26,ascent:15,hold:3,fall:2,brake:1,settle:2,brakeHeight:.22},
    slots:Array.from({length:32},(_,i)=>{const side=Math.floor(i/8),a=side*Math.PI/2,t=(i%8-3.5)*.82;return {x:t*Math.cos(a)-3.75*Math.sin(a),z:t*Math.sin(a)+3.75*Math.cos(a),y:.83,yaw:a,accessible:false}})},
   ports:[{role:'entrance',x:1,z:8,dx:0,dz:1,apron:2},{role:'exit',x:6,z:8,dx:0,dz:1,apron:2}]},
  {id:'kraken',utilities:{electricityKw:55},tier:2,attendantPost:{access:'exit',x:-0.48,y:0.25,z:-11.08,facing:Math.PI,approach:[{x:-1,y:0,z:-11.9}]},maintenanceProfile:{profile:'ride'},name:'Kraken',description:"A colossal sea monster with an armored mantle, glaring amber eyes and eight lashing tentacles carrying sixteen riders.",cat:'rides',catalogueGroup:'thrill',catalogueOrder:2,w:12,h:12,height:9,cost:9500,
   unlockRequirements:'blueprint:unlock_kraken',capabilities:{maintenance:'condition',catalogueArt:'art-kraken'},maintenanceStats:{durability:45,resistance:55},
   construction:{profile:'assembly',geometry:'custom',shell:8,finish:10,lift:2.4},
   ride:{motion:'radial-wave',appeal:['thrill'],price:10,duration:24,minAge:12,maxAge:64,
    radialWave:{arms:8,hub:1.6,root:1.85,length:7.65,maxPitch:.75,turns:5,waves:8,headTurns:-4},
    slots:Array.from({length:16},(_,i)=>({arm:Math.floor(i/2),x:i%2?.43:-.43,y:.32,z:0,accessible:false}))},
   ports:[{role:'entrance',x:5,z:12,dx:0,dz:1,apron:2},{role:'exit',x:5,z:-1,dx:0,dz:-1,apron:2}]},
  {id:'kraken_legacy',utilities:{electricityKw:45},tier:2,attendantPost:{access:'exit',x:-0.48,y:0.25,z:-9.08,facing:Math.PI,approach:[{x:-1,y:0,z:-9.9}]},maintenanceProfile:{profile:'ride'},name:'Kraken',description:"The compact original Kraken layout, with eight lifting tentacles and sixteen seats.",cat:'rides',w:10,h:10,height:7.2,cost:9500,
   unlockRequirements:'blueprint:unlock_kraken',capabilities:{maintenance:'condition'},maintenanceStats:{durability:45,resistance:55},
   construction:{profile:'assembly',geometry:'custom',shell:8,finish:10,lift:2.4},
   ride:{motion:'radial-wave',appeal:['thrill'],price:10,duration:24,minAge:12,maxAge:64,
    radialWave:{arms:8,hub:1.35,root:1.45,length:6.1,maxPitch:.69,turns:5,waves:7,headTurns:-3},
    slots:Array.from({length:16},(_,i)=>({arm:Math.floor(i/2),x:i%2?.43:-.43,y:.32,z:0,accessible:false}))},
   ports:[{role:'entrance',x:4,z:10,dx:0,dz:1,apron:2},{role:'exit',x:4,z:-1,dx:0,dz:-1,apron:2}]},
  {id:'ferris_wheel',utilities:{electricityKw:20},tier:1,attendantPost:{access:'exit',x:5.65,y:0.155,z:2.8,facing:0,approach:[{x:5,y:0,z:3.9}]},maintenanceProfile:{profile:'ride'},unlockRequirements:'blueprint:unlock_ferris_wheel',description:"A towering observation wheel with colourful gondolas for a gentle family ride.",catalogueOrder:1,catalogueGroup:'gentle',capabilities:{maintenance:'condition',catalogueArt:'art-ferris_wheel'},name:'Ferris wheel',cat:'rides',maintenanceStats:{durability:55,resistance:55},w:8,h:4,cost:4200,construction:{geometry:'custom',shell:6,finish:8,style:'assembly',lift:8.4},height:14.9,ride:{motion:'wheel',kind:'ferris',appeal:['gentle','family'],price:6,duration:32,wheel:{cars:8,radius:6.25,hub:8.20,moveSeconds:1.8,dwellSeconds:2.5},slots:Array.from({length:16},(_,i)=>({car:Math.floor(i/2),x:i%2?.38:-.38,y:-1.22,z:0,accessible:false}))},ports:[{role:'entrance',x:1,z:4,dx:0,dz:1,apron:2},{role:'exit',x:6,z:4,dx:0,dz:1,apron:2}]},
  {id:'ferris_wheel_legacy',utilities:{electricityKw:16},tier:1,attendantPost:{access:'exit',x:3.85,y:0.155,z:3.12,facing:0,approach:[{x:3,y:0,z:3.9}]},maintenanceProfile:{profile:'ride'},unlockRequirements:'blueprint:unlock_ferris_wheel',description:"A compact observation wheel with colourful gondolas for a gentle family ride.",capabilities:{maintenance:'condition'},name:'Ferris wheel',cat:'rides',maintenanceStats:{durability:55,resistance:55},w:6,h:4,cost:4200,construction:{geometry:'custom',shell:6,finish:8,style:'assembly',lift:6.6},height:11.3,ride:{motion:'wheel',kind:'ferris',appeal:['gentle','family'],price:6,duration:32,wheel:{cars:8,radius:4.5,hub:6.45,moveSeconds:1.8,dwellSeconds:2.5},slots:Array.from({length:16},(_,i)=>({car:Math.floor(i/2),x:i%2?.38:-.38,y:-1.22,z:0,accessible:false}))},ports:[{role:'entrance',x:1,z:4,dx:0,dz:1,apron:2},{role:'exit',x:4,z:4,dx:0,dz:1,apron:2}]},
  {id:'miniature_railway',utilities:{electricityKw:12},name:'Little Meadow Railway',description:'A gentle ground-level train circuit with a covered station, steam-style locomotive and two open passenger carriages.',cat:'rides',catalogueGroup:'children',catalogueOrder:1,tier:1,w:10,h:8,cost:2800,height:4.02,capabilities:{maintenance:'condition',catalogueArt:'art-miniature_railway'},maintenanceProfile:{profile:'ride'},maintenanceStats:{durability:65,resistance:60},construction:{profile:'track',geometry:'custom',trackPreset:'miniature_railway',shell:5,finish:8,lift:2.4},ride:{motion:'coaster',appeal:['gentle','family'],price:3,duration:26,minAge:4,dispatchDelay:8,slots:Array.from({length:8},(_,i)=>({car:1+Math.floor(i/4),forward:i%4<2?.43:-.43,lateral:i%2?.32:-.32,y:.73,accessible:false}))},ports:[{role:'entrance',x:2,z:8,dx:0,dz:1,apron:2},{role:'exit',x:7,z:8,dx:0,dz:1,apron:2}]},
  {id:'mini_roundabout',utilities:{electricityKw:3},tier:1,attendantPost:{access:'exit',x:1.9,y:0,z:2.5,facing:0,approach:[{x:0,y:0,z:2.95}]},maintenanceProfile:{profile:'ride'},description:"A small spinning swing ride for children, with direct boarding from a public path.",catalogueOrder:0,catalogueGroup:'children',catalogueCategory:'rides',capabilities:{maintenance:'condition',catalogueArt:'art-mini_roundabout'},name:'Mini Swing Roundabout',cat:'play',w:3,h:3,cost:950,height:3.2,
  construction:{geometry:'custom',shell:3,finish:4,style:'assembly',lift:.65},
  settings:['maxRideAge'],ride:{motion:'spinner',walkUp:true,appeal:['gentle','family'],price:0,minAge:4,maxAge:12,adjustableMaxAge:true,
   duration:8,dispatchDelay:2,spinRate:.85,slots:Array.from({length:4},(_,i)=>{
    const a=i*Math.PI/2;
    return {x:Math.cos(a)*1.55,z:Math.sin(a)*1.55,y:.59,heading:Math.PI/2-a};
   })},ports:[{role:'exit',x:1,z:3,dx:0,dz:1,apron:.7}]},
  {id:'carousel',utilities:{electricityKw:8},tier:1,attendantPost:{access:'exit',x:3.45,y:0,z:3.45,facing:0,approach:[{x:3,y:0,z:3.95}]},maintenanceProfile:{profile:'ride'},description:"A classic merry-go-round with a striped canopy and rotating seats for a gentle family ride.",catalogueOrder:0,catalogueGroup:'gentle',capabilities:{maintenance:'condition',catalogueArt:'art-carousel'},name:'Merry-go-round',cat:'rides',maintenanceStats:{durability:50,resistance:60},w:4,h:4,cost:2500,construction:{geometry:'custom',shell:4,finish:6,style:'assembly',lift:0.5},height:5.5,ride:{motion:'spinner',appeal:['gentle','family'],price:5,duration:12,spinRate:.68,slots:Array.from({length:8},(_,i)=>({x:Math.cos(i*Math.PI/4)*2.5,z:Math.sin(i*Math.PI/4)*2.5,y:i===0?.48:1.36,accessible:i===0}))},ports:[{role:'entrance',x:0,z:4,dx:0,dz:1,apron:2},{role:'exit',x:3,z:4,dx:0,dz:1,apron:2}]},
  {id:'splash',utilities:{electricityKw:45,waterLitresPerHour:800},tier:2,attendantPost:{access:'exit',x:4.3,y:0.385,z:3.46,facing:0,approach:[{x:3,y:0,z:3.92}]},maintenanceProfile:{profile:'ride'},description:"A family boat ride with a custom water channel circuit that players design and connect to the station.",catalogueOrder:1,catalogueGroup:'thrill',capabilities:{maintenance:'condition',catalogueArt:'art-splash'},name:'Splash Ride',cat:'rides',maintenanceStats:{durability:50,resistance:50},w:6,h:4,cost:4200,construction:{geometry:'custom',shell:5,finish:5,style:'assembly',lift:3.2},height:5.8,
  settings:['fleetCount','fleetPassengers','fleetDispatch','fleetSpacing'],
  track:{profile:'splash_channel',launch:1,return:4,dock:1,speed:2.7},
  ride:{motion:'custom-track',fleet:{count:1,maxCount:4,passengers:4,dispatch:10,spacing:4},kind:'track',appeal:['family','water'],price:6,slots:Array.from({length:4},(_,i)=>({forward:i<2?.39:-.42,lateral:i%2?.32:-.32,y:.23,accessible:false}))},
  ports:[{role:'entrance',x:1,z:4,dx:0,dz:1,apron:1.5},{role:'exit',x:4,z:4,dx:0,dz:1,apron:1.5}]},
 ];
})();
if(typeof module!=='undefined')module.exports=ParkRideDefinitions;
