'use strict';
const ParkOpenAirStageDefinition=(()=>{
 // Seven concentric rows widening towards the rear. Chairs and guests share these poses.
 const stageRowCounts=[8,10,10,12,12,14,14],stageFocusZ=-6.65;
 const stageSeats=Object.freeze(stageRowCounts.flatMap((count,row)=>{
  const radius=6.1+row*1.5,half=count/2;
  return Array.from({length:count},(_,col)=>{
   const side=col<half?-1:1,index=col<half?half-1-col:col-half;
   const angle=side*(2+index*1.48)/radius,accessible=row===stageRowCounts.length-1&&index===0;
   return Object.freeze({x:radius*Math.sin(angle),z:stageFocusZ+radius*Math.cos(angle),
    y:accessible?.12:.57,heading:Math.PI+angle,accessible});
  });
 }));
 // Keep original saved stages and their connected queue/exit intact.
 const legacyStage={id:'open_air_stage_legacy',utilities:{electricityKw:16,waterLitresPerHour:25,idle:{electricityKw:2,waterLitresPerHour:25},active:{electricityKw:16,waterLitresPerHour:25},standby:{electricityKw:.5}},name:'Open-air Stage',description:'An outdoor amphitheatre with a semicircular timber stage, seven curved audience rows for 80, a central aisle, rich curtains and three automatic performers.',cat:'attractions',w:12,h:10,cost:6500,height:5.8,
   capabilities:{model:'open_air_stage',catalogueArt:'art-open_air_stage',maintenance:'condition'},maintenanceProfile:{profile:'ordinary'},construction:{profile:'assembly',shell:8,finish:6,lift:2.4},
   lights:[{x:-4.6,z:-5.5,height:3.4,radius:5,strength:.23,color:'#e7c3ff'},{x:4.6,z:-5.5,height:3.4,radius:5,strength:.23,color:'#b6e9ff'},{x:0,z:6.5,height:1.2,radius:5,strength:.16,color:'#ffdfaa'}],
   ride:{motion:'stationary',appeal:['family','gentle'],price:4,duration:60,dispatchDelay:30,slots:stageSeats},
   ports:[{role:'entrance',x:2,z:10,dx:0,dz:1,apron:2},{role:'exit',x:9,z:10,dx:0,dz:1,apron:2}]};
 const {capabilities:legacyStageVisual,...stageDefaults}=legacyStage;
 const compactStageScale=.8;
 const compactStage={...stageDefaults,id:'open_air_stage',utilities:{electricityKw:12,waterLitresPerHour:20,idle:{electricityKw:1.5,waterLitresPerHour:20},active:{electricityKw:12,waterLitresPerHour:20},standby:{electricityKw:.4}},catalogueGroup:'shows',catalogueOrder:0,w:10,h:8,height:4.64,
  capabilities:{catalogueArt:legacyStageVisual.catalogueArt,maintenance:legacyStageVisual.maintenance},
  lights:legacyStage.lights.map(l=>({...l,x:l.x*compactStageScale,z:l.z*compactStageScale,height:l.height*compactStageScale,radius:l.radius*compactStageScale})),
  ride:{...legacyStage.ride,slots:Object.freeze(stageSeats.map(s=>Object.freeze({...s,x:s.x*compactStageScale,z:s.z*compactStageScale,y:s.accessible?.096:.432})))},
  ports:[{...legacyStage.ports[0],x:2,z:8},{...legacyStage.ports[1],x:7,z:8}]};
 return [compactStage,legacyStage];
})();
if(typeof module!=='undefined')module.exports=ParkOpenAirStageDefinition;
