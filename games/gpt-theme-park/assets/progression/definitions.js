'use strict';

const ParkProgressionDefinitions=(()=>{
 const research=typeof ParkResearchDefinitions!=='undefined'?ParkResearchDefinitions:require('./research.js');
 return Object.freeze({
  fields:research.fields,
  research:research.technologies,
  milestone:typeof ParkMilestoneDefinitions!=='undefined'?ParkMilestoneDefinitions:require('./milestones.js')
 });
})();

if(typeof module!=='undefined')module.exports=ParkProgressionDefinitions;
