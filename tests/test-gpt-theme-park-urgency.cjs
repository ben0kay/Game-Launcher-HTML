'use strict';
const assert=require('node:assert/strict'),root='../games/gpt-theme-park/';
const B=require(root+'simulation/visitors/behaviour-settings.js'),U=require(root+'simulation/visitors/urgency.js');
const rec={ride:.579,shopping:.084,carnival:.069,explore:.268},guest={hunger:10,thirst:10,toilet:10,stamina:95};
const shop=(need)=>({shop:{def:{effects:{[need]:{threshold:60}}}},weight:1});
const food=shop('hunger'),drink=shop('thirst'),toilet=shop('toilet'),near=(a,b)=>assert(Math.abs(a-b)<1e-9,a+' != '+b);
for(const [n,p] of [[30,0],[40,.03],[50,.1],[55,.175],[60,.25],[63,.34],[70,.55],[80,.8],[90,.95],[100,.99]]){
 const plan=U.distribution({...guest,hunger:n},[food],null,rec);
 near(plan.probabilities.food,p);near(plan.probabilities.ride,.579*(1-p));near(Object.values(plan.probabilities).reduce((a,b)=>a+b,0),1);
}
let plan=U.distribution({...guest,hunger:100,thirst:100,toilet:100,stamina:0},[food,drink,toilet],{},rec);
near(Object.values(plan.probabilities).reduce((a,b)=>a+b,0),1);near(plan.probabilities.ride,.00579);
assert(plan.probabilities.food>0&&plan.probabilities.drink>0&&plan.probabilities.toilet>0&&plan.probabilities.rest>0);
assert.equal(U.choose(plan,()=>.999999).channel,'explore');
near(U.distribution({...guest,hunger:100},[],null,rec).probabilities.food,0);
near(U.chance({...guest,stamina:40},'stamina'),.30);
assert(U.earlyEligible({...guest,hunger:50},'hunger',60));assert(!U.earlyEligible({...guest,hunger:30},'hunger',60));
const tuned=B.normalizeTuning({urgency:{hunger:[90,30,5,200,70,80,90,100]}});
assert.deepEqual(tuned.urgency.hunger,[0,30,30,99,99,99,99,99]);assert(Object.isFrozen(tuned.urgency.hunger));
const P=require(root+'debug/visitor-population.js'),L=require(root+'debug/visitor-lab.js'),V=require(root+'simulation/visitors/visitors.js');
const sim=V.create(),report=L.buildReport(sim,tuned,guest,2,'coaster',45);
assert.deepEqual(P.settingsFrom(report).urgency,tuned.urgency);
delete report.settings.urgency;assert.deepEqual(P.settingsFrom(report).urgency,B.urgency);
console.log('Urgency: gradual curves, competing needs, bounded recreation, unavailable service, fatigue inversion, tuning and legacy import passed.');
