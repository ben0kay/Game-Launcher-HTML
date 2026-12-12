'use strict';
const assert=require('node:assert/strict');
const V=require('../games/gpt-theme-park/visitors.js');

const planner=V.createActivityPlanner(),trace=[];
planner.register({id:'ride',priority:40,tryStart:()=>{trace.push('ride');return true},tick:()=>trace.push('ride tick'),tickPriority:20});
planner.register({id:'service',priority:10,headingStage:'headingExample',managedStages:['exampleService'],
 eligible:g=>g.hungry,tryStart:()=>{trace.push('service');return true},tick:()=>trace.push('service tick'),tickPriority:10});
const guest={stage:'wandering',hungry:true};
assert(planner.seek(guest));
assert(planner.seek(guest,10));
assert(planner.seek({...guest,hungry:false}));
assert(!planner.seek({...guest,stage:'leaving'}));
planner.tick(.1);
assert.deepEqual(trace,['service','ride','ride','service tick','ride tick']);
assert.equal(planner.forStage('headingExample').id,'service');
assert.equal(planner.forStage('exampleService').id,'service');
assert.throws(()=>planner.register({id:'ride',priority:5,tryStart:()=>true}),/Duplicate/);
assert.throws(()=>planner.register({id:'other',priority:5,tryStart:()=>true,headingStage:'headingExample'}),/already registered/);

const sim=V.create({random:()=>.5,cap:1});
let starts=0,updates=0;
sim.registerActivity({
 id:'test',priority:5,managedStages:['testActivity'],
 tryStart(g){starts++;g.stage='testActivity';return true},
 tick(){updates++}
});
sim.updateNetwork([{id:'plaza',x:19,z:39},{id:'plaza',x:19,z:38}]);
for(let i=0;i<240;i++)sim.tick(.1);
assert.equal(starts,1);
assert.equal(sim.guests[0]?.stage,'testActivity');
assert.equal(sim.guests[0]?.target,null);
assert.equal(updates,240);
console.log('Visitor providers: ordered eligibility, continuation lookup, lifecycle updates, duplicate stages and custom registration passed.');
