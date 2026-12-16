'use strict';
const ParkCycloneDefinition=(()=>{
 return {id:'cyclone',utilities:{electricityKw:25,idle:{electricityKw:5},active:{electricityKw:25},standby:{electricityKw:1}},tier:1,attendantPost:{access:'exit',x:2.7,y:.12,z:3.3,facing:0,approach:[{x:2.8,y:0,z:3.92}]},maintenanceProfile:{profile:'ride'},name:'Cyclone',description:'A compact thrill ride with eight inward-facing seats on a colourful rotating ring that rises and tilts skyward.',cat:'rides',catalogueGroup:'thrill',catalogueOrder:4,w:4,h:4,height:6.1,cost:2400,
   capabilities:{maintenance:'condition',catalogueArt:'art-cyclone'},maintenanceStats:{durability:55,resistance:55},
   construction:{profile:'assembly',geometry:'custom',style:'assembly',shell:4,finish:6,lift:1.5},
   ride:{motion:'tilt-spinner',appeal:['thrill'],price:4,duration:12,minAge:10,maxAge:64,dispatchDelay:8,
    tiltSpinner:{load:.65,lift:2.75,radius:2.65,maxTilt:Math.PI*55/180,turns:5,tiltStart:.12,tiltRamp:.23},
    slots:Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return {x:2.04*Math.sin(a),z:2.04*Math.cos(a),y:.51,yaw:Math.PI-a,accessible:false}})},
   ports:[{role:'entrance',x:0,z:4,dx:0,dz:1,apron:2},{role:'exit',x:3,z:4,dx:0,dz:1,apron:2}]};
})();
if(typeof module!=='undefined')module.exports=ParkCycloneDefinition;
