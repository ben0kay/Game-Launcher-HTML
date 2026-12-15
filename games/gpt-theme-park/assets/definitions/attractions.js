'use strict';
const ParkAttractionDefinitions=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('./templates.js');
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
 const legacyStage={id:'open_air_stage_legacy',utilities:{electricityKw:16,waterLitresPerHour:25},name:'Open-air Stage',description:'An outdoor amphitheatre with a semicircular timber stage, seven curved audience rows for 80, a central aisle, rich curtains and three automatic performers.',cat:'attractions',w:12,h:10,cost:6500,height:5.8,
   capabilities:{model:'open_air_stage',catalogueArt:'art-open_air_stage',maintenance:'condition'},maintenanceProfile:{profile:'ordinary'},construction:{profile:'assembly',shell:8,finish:6,lift:2.4},
   lights:[{x:-4.6,z:-5.5,height:3.4,radius:5,strength:.23,color:'#e7c3ff'},{x:4.6,z:-5.5,height:3.4,radius:5,strength:.23,color:'#b6e9ff'},{x:0,z:6.5,height:1.2,radius:5,strength:.16,color:'#ffdfaa'}],
   ride:{motion:'stationary',appeal:['family','gentle'],price:4,duration:60,dispatchDelay:30,slots:stageSeats},
   ports:[{role:'entrance',x:2,z:10,dx:0,dz:1,apron:2},{role:'exit',x:9,z:10,dx:0,dz:1,apron:2}]};
 const {capabilities:legacyStageVisual,...stageDefaults}=legacyStage;
 const compactStageScale=.8;
 const compactStage={...stageDefaults,id:'open_air_stage',utilities:{electricityKw:12,waterLitresPerHour:20},catalogueGroup:'shows',catalogueOrder:0,w:10,h:8,height:4.64,
  capabilities:{catalogueArt:legacyStageVisual.catalogueArt,maintenance:legacyStageVisual.maintenance},
  lights:legacyStage.lights.map(l=>({...l,x:l.x*compactStageScale,z:l.z*compactStageScale,height:l.height*compactStageScale,radius:l.radius*compactStageScale})),
  ride:{...legacyStage.ride,slots:Object.freeze(stageSeats.map(s=>Object.freeze({...s,x:s.x*compactStageScale,z:s.z*compactStageScale,y:s.accessible?.096:.432})))},
  ports:[{...legacyStage.ports[0],x:2,z:8},{...legacyStage.ports[1],x:7,z:8}]};
 const carnivalMaintenance={wear:.8,threshold:25,cost:35};
 return {shows:[
  compactStage,
  legacyStage,
 ],carnival:[
  {id:'carnival_water_blaster',utilities:{electricityKw:3,waterLitresPerHour:80},maintenanceProfile:{profile:'mechanical',threshold:carnivalMaintenance.threshold,fixedRepairCost:carnivalMaintenance.cost,closeBelowThreshold:true,mechanic:true},description:"A competitive water-target game where visitors try their luck and can win a ribbon.",catalogueOrder:0,catalogueCategory:'attractions',catalogueGroup:'carnival',capabilities:{access:'plazaFrontage',maintenance:'condition'},name:'Water Blaster Race',cat:'carnival',w:4,h:3,cost:1200,construction:{geometry:'custom',shell:5,finish:5,style:'assembly',lift:3.6},height:4.7,
  carnival:{price:3,capacity:4,waitLimit:4,seconds:8,appeal:['family','gentle','competitive'],
   staminaCost:2,enjoyment:8,winBonus:7,prize:{id:'ribbon',quantity:1},staffRequired:0,
   maintenance:carnivalMaintenance}},
  {id:'carnival_strength_tester',name:'Test Your Strength',description:'A colourful fenced fairground high striker with a golden bell, hammer platform, rising metal puck and multicoloured lights. Beat the target to light the bell.',cat:'carnival',catalogueCategory:'attractions',catalogueGroup:'carnival',catalogueOrder:1,w:2,h:5,cost:1100,height:6.45,utilities:{electricityKw:1.2},capabilities:{access:'plazaFrontage',maintenance:'condition'},maintenanceProfile:{profile:'mechanical',threshold:carnivalMaintenance.threshold,fixedRepairCost:carnivalMaintenance.cost,closeBelowThreshold:true,mechanic:true},construction:{profile:'assembly',shell:4,finish:4,lift:2.8},
   carnival:{price:4,capacity:1,waitLimit:2,seconds:5,appeal:['competitive','activity'],staminaCost:3,enjoyment:7,winBonus:7,staffRequired:0,maintenance:carnivalMaintenance,scoreTarget:.82}},
 ],managed:[
  T.managedAttraction({id:'tennis_court',name:'Tennis Court',description:'An outdoor singles court with chain-link fencing, a centre net and space for two guests to enjoy a friendly rally.',catalogueGroup:'sports',catalogueOrder:0,w:7,h:11,cost:3200,height:2.6,tags:['experience'],construction:{profile:'assembly',shell:6,finish:6,lift:2.2},settings:['visitSeconds'],service:{recreation:'experience',attractiveness:.68,capacity:2,maxCapacity:2,seconds:25,doorInset:.7,price:5,moodBonus:14,visitRelief:18,pairedPlay:{"routes":[[[-5.7,9.1],[-5.7,7],[0,7]],[[-5.7,9.1],[-5.7,-7],[0,-7]]],"waitSeconds":40,"lateral":1.8,"rallySeconds":1.8}}}),
  T.managedAttraction({id:'hedge_maze',name:'Hedge Maze',description:'Wander through leafy hedges, winding paths and secluded corners in this open-air garden maze.',catalogueGroup:'experiences',catalogueOrder:0,w:9,h:9,cost:2400,height:2.35,tags:['experience','family','nature'],construction:{profile:'assembly',shell:6,finish:6,lift:2.2},settings:['visitCapacity','visitSeconds'],service:{recreation:'experience',attractiveness:.72,capacity:24,maxCapacity:32,seconds:24,durationRange:[18,32],doorInset:1,price:4,moodBonus:12,visitRelief:18,walkthrough:{layout:["#########","#...#...#","#.#.#.#.#","#.#...#.#","#.###.#.#","#.....#.#","###.#.#.#","#.......#","####.####"],pace:.65}}}),
  T.managedAttraction({id:'space_science_center',unlockRequirements:'blueprint:unlock_space_science_center',utilities:{electricityKw:22,waterLitresPerHour:50},name:'Space Science Center',description:'Explore planets, rockets and space science inside a modern exhibition hall and planetarium.',catalogueGroup:'exhibitions',catalogueOrder:0,tier:2,w:8,h:6,cost:6500,height:6.8,tags:['exhibition'],capabilities:{catalogueArt:'art-space_science_center'},construction:{profile:'assembly',shell:10,finish:8,lift:3.3},settings:['visitCapacity','visitSeconds'],service:{recreation:'exhibition',attractiveness:.85,capacity:80,maxCapacity:120,seconds:60,durationRange:[45,75],doorInset:.8,price:8,moodBonus:10,visitRelief:15}}),
 ]};
})();
if(typeof module!=='undefined')module.exports=ParkAttractionDefinitions;
