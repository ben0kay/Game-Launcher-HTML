'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js'),V=require('../games/gpt-theme-park/simulation/visitors/visitors.js'),Needs=require('../games/gpt-theme-park/simulation/visitors/needs.js'),S=require('../games/gpt-theme-park/simulation/visitors/scenery-influence.js'),Registry=require('../games/gpt-theme-park/assets/registry.js');
const field=S.create(M),at=(x,z)=>field.at((x+.5)*M.TILE,(z+.5)*M.TILE),near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);
const tree={id:'tree',x:10,z:10,rot:0};
near(at(10,10),0);field.rebuild([tree]);near(at(10,10),.35);near(at(11,10),.28);near(at(14,10),.07);near(at(15,10),0);
field.rebuild(Array.from({length:10},()=>tree));near(at(10,10),1);
field.rebuild([{id:'lily_pond',x:10,z:10,rot:1}]);near(at(11,12),.55);assert(at(12,12)<.55);
field.rebuild([{...tree,x:20}]);near(at(10,10),0);near(at(20,10),.35);
field.rebuild([]);near(at(20,10),0);near(field.at(Infinity,0),0);
for(const v of [{radius:0,strength:.3},{radius:17,strength:.3},{radius:4,strength:2},{radius:4,strength:NaN},null])assert.throws(()=>Registry.create([{...M.items.tree,sceneryInfluence:v}]),/Invalid scenery influence/);
assert.throws(()=>Registry.create([{...M.items.garden,sceneryInfluence:{radius:4,strength:.3}}]),/Invalid scenery influence/);
function guest(age){return { ...V.profileForAge(age,'walking',2,()=>.5),hunger:85,thirst:85,toilet:85,stamina:60,mood:70,boredom:100,elapsed:50,patience:20,stage:'wandering'};}
for(const [age,benefit] of [[9,0],[16,.05],[35,.25],[79,.4]]){
 const a=guest(age),b=guest(age);Needs.tick(a,1,'walking',0);Needs.tick(b,1,'walking',1);near(b.mood-a.mood,.6*benefit);
 for(const k of ['hunger','thirst','toilet','stamina','boredom','elapsed'])near(a[k],b[k]);
 for(const profile of ['waiting','riding','resting','dining','staffWalking','shopExit']){
  const c=guest(age),d=guest(age);Needs.tick(c,1,profile,0);Needs.tick(d,1,profile,1);near(c.mood,d.mood);
 }
}
const a=guest(79),b=guest(79);Needs.tick(a,1,'walking',1);Needs.tick(b,1,'walking',100);near(a.mood,b.mood);
console.log('Scenery influence: local radius, rotation, overlap, rebuilds, metadata validation, age benefits and isolated walking boredom penalty passed.');
