'use strict';
const ParkRoundaboutDefinition=(()=>{
 return {id:'mini_roundabout',utilities:{electricityKw:3,idle:{electricityKw:0.6},active:{electricityKw:3},standby:{electricityKw:0.15}},tier:1,attendantPost:{access:'exit',x:1.9,y:0,z:2.5,facing:0,approach:[{x:0,y:0,z:2.95}]},maintenanceProfile:{profile:'ride'},description:"A small spinning swing ride for children, with direct boarding from a public path.",catalogueOrder:0,catalogueGroup:'children',catalogueCategory:'rides',capabilities:{maintenance:'condition',catalogueArt:'art-mini_roundabout'},name:'Mini Swing Roundabout',cat:'play',w:3,h:3,cost:950,height:3.2,
  construction:{geometry:'custom',shell:3,finish:4,style:'assembly',lift:.65},
  settings:['maxRideAge'],ride:{motion:'spinner',walkUp:true,appeal:['gentle','family'],price:0,minAge:4,maxAge:12,adjustableMaxAge:true,
   duration:8,dispatchDelay:2,spinRate:.85,slots:Array.from({length:4},(_,i)=>{
    const a=i*Math.PI/2;
    return {x:Math.cos(a)*1.55,z:Math.sin(a)*1.55,y:.59,heading:Math.PI/2-a};
   })},ports:[{role:'exit',x:1,z:3,dx:0,dz:1,apron:.7}]};
})();
if(typeof module!=='undefined')module.exports=ParkRoundaboutDefinition;
