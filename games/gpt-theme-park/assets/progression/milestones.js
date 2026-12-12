'use strict';

const ParkMilestoneDefinitions=Object.freeze({
 first_five_visitors:{
  title:'First crowd',
  targets:{peakVisitors:5}
 },
 peak_visitors_10:{
  title:'A lively park',
  prerequisites:'milestone:first_five_visitors',
  targets:{peakVisitors:10},
  funding:250
 },
 gentle_and_thrill:{
  title:'Something for everyone',
  targets:{gentleRides:1,thrillRides:1}
 },
 peak_visitors_100:{
  title:'100 guests at once',
  targets:{peakVisitors:100},
  future:true
 },
 peak_visitors_1000:{
  title:'1,000 guests at once',
  targets:{peakVisitors:1000},
  future:true
 }
});

if(typeof module!=='undefined')module.exports=ParkMilestoneDefinitions;
