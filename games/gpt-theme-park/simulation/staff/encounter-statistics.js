'use strict';
const ParkStaffEncounterStatistics=(()=>{
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../time-climate/calendar.js');
 const dayAt=minute=>Math.floor(minute/Calendar.MINUTES_PER_DAY);
 const totals=()=>({encounters:0,unique:0,welcome:0,queue:0,happiness:0,boredom:0});
 function create(){
  const days=[null,null],seen=new WeakMap();
  let serial=0,latestDay=-Infinity;
  const begin=(staffId,type)=>({id:++serial,staffId,type,counted:[null,null],delivered:false});
  function deliver(event,visitor,minute,happiness,boredom){
   if(!(happiness>0||boredom>0))return false;
   const first=!event.delivered;
   event.delivered=true;
   const day=dayAt(minute);
   latestDay=Math.max(day,latestDay);
   if(day<latestDay-1)return first;
   const slot=day%2;
   let bucket=days[slot];
   if(bucket?.day!==day)days[slot]=bucket={day,staff:new Map()};
   let row=bucket.staff.get(event.staffId);
   if(!row)bucket.staff.set(event.staffId,row=totals());
   row.happiness+=happiness;row.boredom+=boredom;
   if(event.counted[slot]===day)return first;
   event.counted[slot]=day;
   row.encounters++;
   if(event.type==='welcome')row.welcome++;
   if(event.type==='queue')row.queue++;
   let visitorDays=seen.get(visitor);
   if(!visitorDays)seen.set(visitor,visitorDays=[null,null]);
   let visit=visitorDays[slot];
   if(visit?.day!==day)visitorDays[slot]=visit={day,staff:new Set()};
   if(!visit.staff.has(event.staffId)){visit.staff.add(event.staffId);row.unique++;}
   return first;
  }
  function read(staffId,minute){
   const day=dayAt(minute),bucket=days[day%2];
   const row=bucket?.day===day?bucket.staff.get(staffId):null;
   return row?{...row}:totals();
  }
  return {begin,deliver,read};
 }
 return {create,dayAt};
})();
if(typeof module!=='undefined')module.exports=ParkStaffEncounterStatistics;
