'use strict';

const ParkProgressionDefinitions=Object.freeze({
 research:Object.freeze({}),
 milestone:typeof ParkMilestoneDefinitions!=='undefined'?ParkMilestoneDefinitions:require('./milestones.js')
});

if(typeof module!=='undefined')module.exports=ParkProgressionDefinitions;
