'use strict';
const ParkGardenRestaurantDefinition=(()=>{
 // Local dining layout shared by geometry and the indoor seat allocator.
 const restaurantTables=Object.freeze([-6.45,-2.25,2.25,6.45].map(x=>Object.freeze({x,z:3.25})));
 const restaurantSeats=Object.freeze(restaurantTables.flatMap((t,table)=>[[0,-1.10],[1.10,0],[0,1.10],[-1.10,0]].map(([dx,dz])=>Object.freeze({x:t.x+dx,z:t.z+dz,y:.43,heading:Math.atan2(-dx,-dz),table}))));
 return {id:'restaurant',unlockRequirements:'blueprint:unlock_garden_restaurant',utilities:{electricityKw:18,waterLitresPerHour:500},maintenanceProfile:{profile:'mechanical',mechanic:true},clearancePadding:0.11,description:"A spacious dining venue with terrace tables, serving meals that satisfy hunger and thirst.",catalogueOrder:2,catalogueGroup:'food',capabilities:{access:'publicFrontage',maintenance:'condition',catalogueArt:'art-restaurant'},name:'Garden Restaurant',cat:'shops',w:9,h:6,cost:4800,height:4.75,tags:['food','drinks','seating'],construction:{geometry:'custom',shell:10,finish:8,style:'assembly',lift:3.3},settings:['visitCapacity','visitSeconds'],service:{indoor:true,capacity:50,maxCapacity:50,seconds:22.5,dwellVariation:1,durationRange:[15,30],doorInset:5.12,centerAccess:true,activity:'dining',tables:restaurantTables,slots:restaurantSeats,price:12,effects:{hunger:{threshold:60,relief:100},thirst:{threshold:60,relief:100}},seekingThought:'dining',servedThought:'mealEnjoyed',moodBonus:18,visitRelief:15,unit:'meal'}};
})();
if(typeof module!=='undefined')module.exports=ParkGardenRestaurantDefinition;
