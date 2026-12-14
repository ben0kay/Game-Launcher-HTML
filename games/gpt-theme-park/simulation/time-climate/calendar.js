'use strict';
// Shared park-time conversion and calendar presentation from absolute park minutes.
// Never wrap the simulation clock: construction, repairs and visitor timers use it.
const ParkCalendar=(()=>{
 const MINUTES_PER_DAY=1440;
 // Simulation seconds follow playback speed; park minutes advance at this rate.
 const MINUTES_PER_SIMULATION_SECOND=1;
 const toParkMinutes=seconds=>seconds*MINUTES_PER_SIMULATION_SECOND;
 const toSimulationSeconds=minutes=>minutes/MINUTES_PER_SIMULATION_SECOND;
 const MONTHS=Object.freeze([
  ['Jan',31],['Feb',28],['Mar',31],['Apr',30],['May',31],['Jun',30],
  ['Jul',31],['Aug',31],['Sep',30],['Oct',31],['Nov',30],['Dec',31]
 ].map(([name,days])=>Object.freeze({name,days})));
 const DAYS_PER_CYCLE=MONTHS.reduce((sum,month)=>sum+month.days,0);
 const START_OFFSET=MONTHS.slice(0,4).reduce((sum,month)=>sum+month.days,0);
 function clock(minutes){
  const day=Math.floor(minutes/MINUTES_PER_DAY)+1;
  const m=Math.floor(minutes)%MINUTES_PER_DAY;
  const dayOfYear=(START_OFFSET+day-1)%DAYS_PER_CYCLE+1;
  let monthIndex=0,dayOfMonth=dayOfYear;
  while(dayOfMonth>MONTHS[monthIndex].days)dayOfMonth-=MONTHS[monthIndex++].days;
  const month=monthIndex+1,monthName=MONTHS[monthIndex].name;
  return {day,time:String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'),
   month,dayOfMonth,dayOfYear,date:monthName+' '+dayOfMonth};
 }
 return Object.freeze({clock,MONTHS,MINUTES_PER_DAY,DAYS_PER_CYCLE,MINUTES_PER_SIMULATION_SECOND,toParkMinutes,toSimulationSeconds});
})();
if(typeof module!=='undefined')module.exports=ParkCalendar;
