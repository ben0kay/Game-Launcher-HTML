'use strict';

const ParkGroundCleaning=(()=>{
 const Local=typeof ParkStaffLocalJobs!=='undefined'?ParkStaffLocalJobs:require('./local-jobs.js');
 const Repairs=typeof ParkRideRepairs!=='undefined'?ParkRideRepairs:require('./ride-repairs.js');
 function create(getMess){
  return {
   id:'ground-cleaning',label:'Cleaning',roleIds:['janitor'],priority:Local.priorities.ground,
   welfarePolicy:'finish-work',
   localAt(tile){return getMess()?.at(tile);},
   localKey:row=>row.id,
   valid:row=>getMess()?.at(row.tile)===row,
   hasLocalWork:()=>!!getMess()?.count(),
   target(row){
    const mess=getMess(),type=mess.type(row.type);
    let elapsed=0;
    const safe=()=>mess.at(row.tile)===row;
    return {key:row.id,entry:row.tile,label:type.name,presentation:type.presentation,safe,
     advance(worker,minutes){
      elapsed+=minutes;
      return elapsed+1e-9>=type.cleaningMinutes*Repairs.qualification(worker).duration;
     },
     complete(){if(safe())mess.remove(row.id);}
    };
   }
  };
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkGroundCleaning;
