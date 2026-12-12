'use strict';
const ParkAssetDefinitions=(()=>{
 const benchRest={seconds:14,effects:{stamina:{recovery:true}},slots:[
  {x:-.32,z:.02,y:.30},{x:.32,z:.02,y:.30}
 ]};
 // Local dining layout shared by geometry and the indoor seat allocator.
 const restaurantTables=Object.freeze([-6.45,-2.25,2.25,6.45].map(x=>Object.freeze({x,z:3.25})));
 const restaurantSeats=Object.freeze(restaurantTables.flatMap((t,table)=>[[0,-1.10],[1.10,0],[0,1.10],[-1.10,0]].map(([dx,dz])=>Object.freeze({x:t.x+dx,z:t.z+dz,y:.43,heading:Math.atan2(-dx,-dz),table}))));
 return [
  {id:'carnival_water_blaster',catalogueOrder:0,catalogueCategory:'attractions',catalogueGroup:'carnival',capabilities:{access:'plazaFrontage',maintenance:'condition'},name:'Water Blaster Race',cat:'carnival',w:4,h:3,cost:1200,construction:{shell:5,finish:5,style:'assembly',lift:3.6},height:4.7,
  carnival:{price:3,capacity:4,waitLimit:4,seconds:8,appeal:['family','gentle','competitive'],
   staminaCost:2,enjoyment:8,winBonus:7,prize:{id:'ribbon',quantity:1},staffRequired:0,
   maintenance:{wear:.8,threshold:25,cost:35}}},
  {id:'staff_lounge',catalogueOrder:1,catalogueGroup:'staff',catalogueCategory:'facilities',capabilities:{access:'publicFrontage',maintenance:'condition'},name:'Staff Lounge',cat:'staff',w:5,h:3,cost:1250,construction:{shell:6,finish:6,style:'assembly',lift:2.8},height:3.9,tags:['staff-only','rest','seating'],staffRest:{capacity:10}},
  {id:'staff_lounge_legacy',capabilities:{access:'publicFrontage',maintenance:'condition'},name:'Staff Lounge',cat:'staff',w:2,h:2,cost:650,construction:{shell:4,finish:4,style:'assembly',lift:2.4},height:2.9,tags:['staff-only','rest','seating'],staffRest:{capacity:4}},
  {id:'recruitment',catalogueOrder:0,catalogueGroup:'staff',catalogueCategory:'facilities',capabilities:{access:'publicFrontage',maintenance:'condition'},name:'Recruitment Centre',cat:'staff',w:5,h:3,cost:900,height:4.5,tags:['recruitment'],recruitment:true,construction:{shell:6,finish:6,style:'office'}},
  {id:'recruitment_legacy',capabilities:{access:'publicFrontage',maintenance:'condition'},name:'Recruitment Centre',cat:'staff',w:2,h:2,cost:900,height:3.15,tags:['recruitment'],recruitment:true},
  {id:'land',catalogueOrder:0,capabilities:{placement:'landPurchase'},name:'Buy land',cat:'manage',w:3,h:3,cost:500,tags:['land-expansion']},
  {id:'garden',catalogueOrder:0,capabilities:{placement:'publicPath',catalogueArt:'art-garden'},name:'Garden path',cat:'paths',w:1,h:1,cost:30,tags:['public-path', 'garden-path']},
  {id:'plaza',catalogueOrder:1,capabilities:{placement:'publicPath',paving:'plaza',catalogueArt:'art-plaza'},name:'Plaza paving',cat:'paths',w:1,h:1,cost:50,tags:['public-path', 'plaza-paving']},
  {id:'queue',catalogueOrder:2,capabilities:{placement:'queuePath',catalogueArt:'art-queue'},name:'Queue path',cat:'paths',w:1,h:1,cost:40,tags:['queue-path']},
  {id:'coaster',catalogueOrder:0,catalogueGroup:'thrill',capabilities:{maintenance:'condition',catalogueArt:'art-coaster'},name:'Skyloop',cat:'rides',maintenanceStats:{durability:45,resistance:45},w:12,h:12,cost:8500,height:15,construction:{shell:6,finish:10},ride:{kind:'coaster',appeal:['thrill'],price:9,duration:22,slots:Array.from({length:12},(_,i)=>({car:Math.floor(i/4),forward:i%4<2?.43:-.43,lateral:i%2?.32:-.32,y:.63,accessible:false}))},ports:[{role:'entrance',x:2,z:12,dx:0,dz:1,apron:3},{role:'exit',x:9,z:12,dx:0,dz:1,apron:3}]},
  {id:'ferris_wheel',catalogueOrder:1,catalogueGroup:'gentle',capabilities:{maintenance:'condition',catalogueArt:'art-ferris_wheel'},name:'Ferris wheel',cat:'rides',maintenanceStats:{durability:55,resistance:55},w:8,h:4,cost:4200,construction:{shell:6,finish:8,style:'assembly',lift:8.4},height:14.9,ride:{kind:'ferris',appeal:['gentle','family'],price:6,duration:32,wheel:{cars:8,radius:6.25,hub:8.20,moveSeconds:1.8,dwellSeconds:2.5},slots:Array.from({length:16},(_,i)=>({car:Math.floor(i/2),x:i%2?.38:-.38,y:-1.22,z:0,accessible:false}))},ports:[{role:'entrance',x:1,z:4,dx:0,dz:1,apron:2},{role:'exit',x:6,z:4,dx:0,dz:1,apron:2}]},
  {id:'ferris_wheel_legacy',capabilities:{maintenance:'condition'},name:'Ferris wheel',cat:'rides',maintenanceStats:{durability:55,resistance:55},w:6,h:4,cost:4200,construction:{shell:6,finish:8,style:'assembly',lift:6.6},height:11.3,ride:{kind:'ferris',appeal:['gentle','family'],price:6,duration:32,wheel:{cars:8,radius:4.5,hub:6.45,moveSeconds:1.8,dwellSeconds:2.5},slots:Array.from({length:16},(_,i)=>({car:Math.floor(i/2),x:i%2?.38:-.38,y:-1.22,z:0,accessible:false}))},ports:[{role:'entrance',x:1,z:4,dx:0,dz:1,apron:2},{role:'exit',x:4,z:4,dx:0,dz:1,apron:2}]},
  {id:'mini_roundabout',catalogueOrder:0,catalogueGroup:'children',catalogueCategory:'rides',capabilities:{maintenance:'condition'},name:'Mini Swing Roundabout',cat:'play',w:3,h:3,cost:950,height:3.2,
  construction:{shell:3,finish:4,style:'assembly',lift:.65},
  ride:{walkUp:true,appeal:['gentle','family'],price:0,minAge:4,maxAge:12,adjustableMaxAge:true,
   duration:8,dispatchDelay:2,spinRate:.85,slots:Array.from({length:4},(_,i)=>{
    const a=i*Math.PI/2;
    return {x:Math.cos(a)*1.55,z:Math.sin(a)*1.55,y:.59,heading:Math.PI/2-a};
   })},ports:[{role:'exit',x:1,z:3,dx:0,dz:1,apron:.7}]},
  {id:'carousel',catalogueOrder:0,catalogueGroup:'gentle',capabilities:{maintenance:'condition',catalogueArt:'art-carousel'},name:'Merry-go-round',cat:'rides',maintenanceStats:{durability:50,resistance:60},w:4,h:4,cost:2500,construction:{shell:4,finish:6,style:'assembly',lift:0.5},height:5.5,ride:{appeal:['gentle','family'],price:5,duration:12,spinRate:.68,slots:Array.from({length:8},(_,i)=>({x:Math.cos(i*Math.PI/4)*2.5,z:Math.sin(i*Math.PI/4)*2.5,y:i===0?.48:1.36,accessible:i===0}))},ports:[{role:'entrance',x:0,z:4,dx:0,dz:1,apron:2},{role:'exit',x:3,z:4,dx:0,dz:1,apron:2}]},
  {id:'splash',catalogueOrder:1,catalogueGroup:'thrill',capabilities:{maintenance:'condition',catalogueArt:'art-splash'},name:'Splash Ride',cat:'rides',maintenanceStats:{durability:50,resistance:50},w:6,h:4,cost:4200,construction:{shell:5,finish:5,style:'assembly',lift:3.2},height:5.8,
  track:{launch:1,return:4,dock:1,speed:2.7},
  ride:{kind:'track',appeal:['family','water'],price:6,slots:Array.from({length:4},(_,i)=>({forward:i<2?.39:-.42,lateral:i%2?.32:-.32,y:.23,accessible:false}))},
  ports:[{role:'entrance',x:1,z:4,dx:0,dz:1,apron:1.5},{role:'exit',x:4,z:4,dx:0,dz:1,apron:1.5}]},
  {id:'lemonade',catalogueOrder:0,catalogueGroup:'drink',capabilities:{model:'lemonadeKiosk',access:'publicFrontage',maintenance:'condition',catalogueArt:'art-lemonade'},name:'Lemonade stand',cat:'shops',w:2,h:2,cost:450,construction:{shell:3,finish:3,style:'assembly',lift:2},tags:['drinks'],service:{effects:{thirst:{threshold:60,relief:50}},price:3,seconds:1.5,capacity:2,unit:'drink',servedThought:'refreshed',moodBonus:12,visitRelief:8,seekWithoutShop:true}},
  {id:'restroom',catalogueOrder:0,catalogueGroup:'hygiene',catalogueCategory:'facilities',capabilities:{model:'universalToilet',access:'publicFrontage',maintenance:'condition',catalogueArt:'art-restroom'},name:'Universal toilet',cat:'shops',w:2,h:2,cost:500,height:5.31,tags:['toilet'],construction:{shell:3,finish:3,style:'assembly',lift:2.7},service:{indoor:true,capacity:4,seconds:5,dwellVariation:.35,queueCapacity:6,doorInset:1.3,price:0,effects:{toilet:{threshold:60,relief:100}},seekingThought:'toilet',waitingThought:'toiletWait',servedThought:'toiletRelieved'}},
  {id:'restaurant',catalogueOrder:2,catalogueGroup:'food',capabilities:{access:'publicFrontage',maintenance:'condition',catalogueArt:'art-restaurant'},name:'Garden Restaurant',cat:'shops',w:9,h:6,cost:4800,height:4.75,tags:['food','drinks','seating'],construction:{shell:10,finish:8,style:'assembly',lift:3.3},service:{indoor:true,capacity:50,maxCapacity:50,seconds:22.5,dwellVariation:1,durationRange:[15,30],doorInset:5.12,centerAccess:true,activity:'dining',tables:restaurantTables,slots:restaurantSeats,price:12,effects:{hunger:{threshold:60,relief:100},thirst:{threshold:60,relief:100}},seekingThought:'dining',servedThought:'mealEnjoyed',moodBonus:18,visitRelief:15,unit:'meal'}},
  {id:'balloon_shop',catalogueOrder:3,catalogueGroup:'gifts',capabilities:{access:'publicFrontage',maintenance:'condition',catalogueArt:'art-balloon_shop'},name:'Balloon gift shop',cat:'shops',w:2,h:2,cost:850,height:4.25,tags:['gifts','souvenirs'],construction:{shell:4,finish:4,style:'shop'},service:{indoor:true,capacity:4,seconds:8,dwellVariation:.85,price:0,effects:{},servedThought:'browsed'}},
  {id:'burger',catalogueOrder:1,catalogueGroup:'food',capabilities:{access:'publicFrontage',maintenance:'condition',catalogueArt:'art-burger'},name:'Burger stand',cat:'shops',w:2,h:2,cost:600,construction:{shell:3,finish:3,style:'assembly',lift:2},tags:['food'],service:{effects:{hunger:{threshold:60,relief:55}},price:5,seconds:2,capacity:2,unit:'burger',servedThought:'fed'}},
  {id:'tree',catalogueOrder:0,catalogueGroup:'trees',capabilities:{model:'shadeTree',placement:'scenery',catalogueArt:'art-tree'},name:'Shade tree',cat:'scenery',w:1,h:1,cost:90},
  {id:'flower',catalogueOrder:5,catalogueGroup:'flowers',capabilities:{model:'flowerBed',placement:'scenery',catalogueArt:'art-flower'},name:'Flower bed',cat:'scenery',w:1,h:1,cost:55},
  {id:'bench',catalogueOrder:15,catalogueGroup:'furniture',capabilities:{model:'parkBench',placement:'scenery',maintenance:'condition',catalogueArt:'art-bench'},facing:true,name:'Park bench',cat:'scenery',w:1,h:1,cost:75,tags:['seating'],amenity:benchRest},
  {id:'pine',catalogueOrder:1,catalogueGroup:'trees',capabilities:{placement:'scenery'},name:"Pine tree",cat:'scenery',w:1,h:1,cost:110,height:3.7},
  {id:'birch',catalogueOrder:2,catalogueGroup:'trees',capabilities:{placement:'scenery'},name:"Birch tree",cat:'scenery',w:1,h:1,cost:120,height:3.6},
  {id:'maple',catalogueOrder:3,catalogueGroup:'trees',capabilities:{placement:'scenery'},name:"Autumn maple",cat:'scenery',w:1,h:1,cost:135,height:2.9},
  {id:'palm',catalogueOrder:4,catalogueGroup:'trees',capabilities:{placement:'scenery'},name:"Palm tree",cat:'scenery',w:1,h:1,cost:145,height:3.4},
  {id:'roses',catalogueOrder:6,catalogueGroup:'flowers',capabilities:{placement:'scenery'},name:"Rose planter",cat:'scenery',w:1,h:1,cost:75,height:0.68},
  {id:'tulips',catalogueOrder:7,catalogueGroup:'flowers',capabilities:{placement:'scenery'},name:"Tulip bed",cat:'scenery',w:1,h:1,cost:65,height:0.65},
  {id:'sunflowers',catalogueOrder:8,catalogueGroup:'flowers',capabilities:{placement:'scenery'},name:"Sunflower bed",cat:'scenery',w:1,h:1,cost:85,height:1.25},
  {id:'shrub',catalogueOrder:10,catalogueGroup:'shrubs',capabilities:{placement:'scenery'},name:"Rounded shrub",cat:'scenery',w:1,h:1,cost:45,height:0.9},
  {id:'hedge',catalogueOrder:11,catalogueGroup:'shrubs',capabilities:{placement:'scenery'},name:"Trimmed hedge",cat:'scenery',w:1,h:1,cost:60,height:0.92},
  {id:'topiary',catalogueOrder:12,catalogueGroup:'shrubs',capabilities:{placement:'scenery'},name:"Topiary",cat:'scenery',w:1,h:1,cost:100,height:1.85},
  {id:'ornamental_grass',catalogueOrder:13,catalogueGroup:'shrubs',capabilities:{placement:'scenery'},name:"Ornamental grass",cat:'scenery',w:1,h:1,cost:40,height:0.8},
  {id:'iron_bench',catalogueOrder:16,catalogueGroup:'furniture',capabilities:{placement:'scenery',maintenance:'condition'},facing:true,name:"Ornate bench",cat:'scenery',w:1,h:1,cost:110,height:0.85,tags:['seating'],amenity:benchRest},
  {id:'picnic',catalogueOrder:17,catalogueGroup:'furniture',capabilities:{placement:'scenery'},name:"Picnic table",cat:'scenery',w:1,h:1,cost:145,height:0.85,tags:['seating']},
  {id:'bin',catalogueOrder:0,catalogueGroup:'waste',catalogueCategory:'facilities',capabilities:{placement:'scenery'},facing:true,name:"Park bin",cat:'scenery',w:1,h:1,cost:35,height:0.82,tags:['waste-disposal']},
  {id:'lantern',catalogueOrder:20,catalogueGroup:'lighting',capabilities:{placement:'scenery'},name:"Garden lantern",cat:'scenery',w:1,h:1,cost:85,height:2.15},
  {id:'tall_lamp',catalogueOrder:21,catalogueGroup:'lighting',capabilities:{placement:'scenery'},name:"Tall park lamp",cat:'scenery',w:1,h:1,cost:160,height:3.5},
  {id:'fountain',catalogueOrder:22,catalogueGroup:'water',capabilities:{placement:'scenery'},name:"Stone fountain",cat:'scenery',w:1,h:1,cost:240,height:1.55},
  {id:'statue',catalogueOrder:23,catalogueGroup:'decor',capabilities:{placement:'scenery'},name:"Star monument",cat:'scenery',w:1,h:1,cost:190,height:2.4},
  {id:'grand_fountain',catalogueOrder:24,catalogueGroup:'water',capabilities:{placement:'scenery'},name:"Grand fountain",cat:'scenery',w:2,h:2,cost:620,height:2.8},
  {id:'flower_island',catalogueOrder:9,catalogueGroup:'flowers',capabilities:{placement:'scenery'},name:"Flower island",cat:'scenery',w:2,h:2,cost:210,height:0.9},
  {id:'garden_gazebo',catalogueOrder:19,catalogueGroup:'structures',capabilities:{placement:'scenery'},name:"Garden gazebo",cat:'scenery',w:2,h:2,cost:480,height:3.4,tags:['seating', 'shelter']},
  {id:'hedge_row',catalogueOrder:14,catalogueGroup:'shrubs',capabilities:{placement:'scenery'},name:"Long hedge",cat:'scenery',w:2,h:1,cost:110,height:1.1},
  {id:'lily_pond',catalogueOrder:25,catalogueGroup:'water',capabilities:{placement:'scenery'},name:"Lily pond",cat:'scenery',w:3,h:2,cost:540,height:1}
  ];
})();
if(typeof module!=='undefined')module.exports=ParkAssetDefinitions;
