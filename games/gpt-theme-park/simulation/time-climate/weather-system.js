'use strict';
const ParkWeather=(()=>{
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('./calendar.js');
 const types=typeof ParkWeatherTypes!=='undefined'?ParkWeatherTypes:require('./weather-types.js');
 const climate=typeof ParkClimateProfiles!=='undefined'?ParkClimateProfiles:require('./climate-profiles.js');
 const hasType=id=>typeof id==='string'&&Object.hasOwn(types,id);
 function select(weights,random=Math.random){
  const options=Object.entries(weights||{}).filter(([id,w])=>hasType(id)&&Number.isFinite(w)&&w>0);
  if(options.length<2)return options[0]?.[0]||'sunny';
  let roll=random()*options.reduce((sum,[,w])=>sum+w,0);
  for(const [id,w] of options){roll-=w;if(roll<0)return id}
  return options.at(-1)[0];
 }
 // Save only the absolute day and registered weather ID; season is derived.
 function restore(raw,minutes){
  const day=Math.floor(minutes/Calendar.MINUTES_PER_DAY)+1;
  return raw?.day===day&&hasType(raw.id)?{day,id:raw.id}:null;
 }
 function update(park,date=Calendar.clock(park.minutes),random=Math.random){
  const current=park.weather;
  if(current?.day===date.day&&hasType(current.id))return types[current.id];
  const id=select(climate.season(date.month)?.weights,random);
  park.weather={day:date.day,id};
  return types[id];
 }
 // Debug selection replaces today's weather only; the next day draws normally.
 function setToday(park,id){
  if(!park||!Number.isFinite(park.minutes)||park.minutes<0||!hasType(id))return false;
  park.weather={day:Calendar.clock(park.minutes).day,id};return true;
 }
 return {types,seasons:climate.seasons,season:climate.season,select,restore,update,setToday};
})();
if(typeof module!=='undefined')module.exports=ParkWeather;
