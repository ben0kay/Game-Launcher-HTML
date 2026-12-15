'use strict';
const ParkMedicalMetrics=(()=>{
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../time-climate/calendar.js');
 function create(getMinute=()=>0){
  let day=null;const daily=new Map(),seen=new WeakMap();
  function roll(){const next=Math.floor(getMinute()/Calendar.MINUTES_PER_DAY);if(day!==next){day=next;daily.clear();}}
  const empty=()=>({responses:0,treatments:0,transports:0,recoveries:0,responseMinutes:0});
  function record(incident,worker,event){
   const id=worker?.id;if(id==null)return;
   roll();let events=seen.get(incident);if(!events){events=new Set();seen.set(incident,events)}
   const key=event+':'+id;if(events.has(key))return;events.add(key);
   let row=daily.get(id);if(!row){row=empty();daily.set(id,row)}
   row[event]++;
   if(event==='responses')row.responseMinutes+=Math.max(0,incident.elapsed??0);
  }
  function read(id){roll();const row=daily.get(id)??empty();return {...row,averageResponse:row.responses?row.responseMinutes/row.responses:null};}
  return {record,read};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkMedicalMetrics;
