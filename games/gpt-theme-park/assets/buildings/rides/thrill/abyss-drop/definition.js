'use strict';
const ParkDropTowerDefinition=(()=>{
 return {id:'abyss_drop',unlockRequirements:'blueprint:unlock_abyss_drop',utilities:{electricityKw:90,idle:{electricityKw:12},active:{electricityKw:90},standby:{electricityKw:3}},tier:2,attendantPost:{access:'exit',x:5.45,y:0.595,z:6.65,facing:0,approach:[{x:5,y:0,z:7.85}]},maintenanceProfile:{profile:'ride'},name:'Abyss Drop',description:"A towering steel freefall ride with a 32-seat outward-facing carriage that plunges into a recessed industrial chamber.",cat:'rides',catalogueGroup:'thrill',catalogueOrder:3,w:8,h:8,height:30,cost:12500,
   capabilities:{maintenance:'condition',catalogueArt:'art-abyss_drop'},maintenanceStats:{durability:45,resistance:50},
   construction:{profile:'assembly',geometry:'custom',style:'assembly',shell:10,finish:8,lift:10},
   lights:[...[-6.8,6.8].flatMap(x=>[-6.8,0,6.8].map(z=>({x,z,height:1.5,radius:2.8,strength:.24,color:'#8beaff'}))),{x:0,z:6.8,height:1.5,radius:3,strength:.20,color:'#d8f4ff'}],
   ride:{motion:'vertical-drop',appeal:['thrill'],price:12,duration:30,minAge:12,maxAge:64,
    verticalDrop:{load:.24,peak:26,ascent:15,hold:3,fall:2,brake:1,settle:2,brakeHeight:.22},
    slots:Array.from({length:32},(_,i)=>{const side=Math.floor(i/8),a=side*Math.PI/2,t=(i%8-3.5)*.82;return {x:t*Math.cos(a)-3.75*Math.sin(a),z:t*Math.sin(a)+3.75*Math.cos(a),y:.83,yaw:a,accessible:false}})},
   ports:[{role:'entrance',x:1,z:8,dx:0,dz:1,apron:2},{role:'exit',x:6,z:8,dx:0,dz:1,apron:2}]};
})();
if(typeof module!=='undefined')module.exports=ParkDropTowerDefinition;
