'use strict';
const ParkRoundaboutLocalModel=(()=>{
 function create(geo,ParkModel,ParkRides){
 const {palette,disk,cylinder,rod,box,sphere,quad,tri}=geo;
 function roundaboutSwings(x,z,item){
  cylinder(x,2.48,z,.96,.42,.28,'#efa758',18);
  for(const [i,slot] of item.ride.slots.entries()){
   const X=x+slot.x,Z=z+slot.z,color=['#e76869','#62acd4','#f5bd54','#74bd90'][i];
   rod([x,2.53,z],[X,2.53,Z],.078,'#3f7a85',7);
   for(const side of [-1,1]){
    const u=slot.z*.16*side,v=-slot.x*.16*side;
    rod([X+u,2.53,Z+v],[X+u,.59,Z+v],.027,'#a4b8bc',5);
   }
   box(X,.47,Z,.62,.14,.62,color);
   box(X-slot.x*.16,.61,Z-slot.z*.16,.19,.29,.19,color);
  }
 }
 function roundaboutBase(x,z){
  cylinder(x,.04,z,2.5,2.47,.13,'#68aab0',28);
  cylinder(x,.18,z,.17,.15,2.41,'#557e91',12);
 }
 return {mini_roundabout:ParkSpinnerModels.create(ParkModel,ParkRides,roundaboutBase,roundaboutSwings)};
 }
 return {create};
})();

if(typeof module!=='undefined')module.exports=ParkRoundaboutLocalModel;
