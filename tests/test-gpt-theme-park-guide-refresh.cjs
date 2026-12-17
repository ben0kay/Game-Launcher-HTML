'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../games/gpt-theme-park'),read=n=>fs.readFileSync(path.join(root,n),'utf8');
const B=require('../games/gpt-theme-park/simulation/visitors/behaviour-settings.js');
const Q=require('../games/gpt-theme-park/simulation/visitors/queue-patience.js');
const Calendar=require('../games/gpt-theme-park/simulation/time-climate/calendar.js');
const Posts=require('../games/gpt-theme-park/simulation/staff/ride-attendant-posts.js');
const VG=require('../games/gpt-theme-park/ui/guide/visitor-guide.js');
const C=require('../games/gpt-theme-park/ui/guide/guide-charts.js');
const G=require('../games/gpt-theme-park/ui/guide/park-guide.js');
const V=require('../games/gpt-theme-park/simulation/visitors/thought-definitions.js');
const charts=VG.graphs(),round=n=>Math.round(n*10)/10;
assert.deepEqual(Object.keys(charts).sort(),['urgency','preferences','queue','duration','departures','starting','hourly','stamina','physical','tolerance','access','prestige','arrivalCadence'].sort());
for(const chart of Object.values(charts))for(const s of chart.series){
 assert.equal(s.values.length,chart.x.length,chart.id);
 assert(s.values.every(n=>Number.isFinite(n)&&n>=(chart.yMin??0)&&n<=chart.yMax),chart.id);
}
const adult=B.ageProfiles.find(a=>a.label==='Adult'),hour=Calendar.toSimulationSeconds(60);
for(const [i,key] of ['mood','stamina','hunger','thirst','toilet'].entries()){
 assert.equal(charts.starting.series[0].values[i],B.arrival[key][0]);
 assert.equal(charts.starting.series[1].values[i],B.arrival[key][1]);
}
for(const [i,key] of ['hunger','thirst','toilet'].entries())assert.equal(charts.hourly.series[i].values[1],round(B.rates[key]*B.needProfiles.walking.needRate*B.visit.needPace*(key==='hunger'?adult.appetite:1)*hour));
for(const [i,key] of ['walking','waiting','riding','resting','dining','carnivalPlay'].entries()){
 const rate=B.needProfiles[key].staminaRate;
 assert.equal(charts.stamina.series[0].values[i],round(rate*(rate<0?adult.staminaUse:adult.recovery)*hour));
}
for(const [i,appeal] of [.2,.5,.95].entries()){
 const patience=(B.arrival.patience[0]+B.arrival.patience[1])/2*adult.patience;
 const wait=Q.tolerance({patience,personality:{thrill:appeal}},{appeal:['thrill']});
 assert.equal(charts.tolerance.series[0].values[i],round(Calendar.toParkMinutes(wait)));
 assert.equal(charts.tolerance.series[1].values[i],round(Calendar.toParkMinutes(wait*Posts.modifierFor(5).queueToleranceMultiplier)));
}
for(let i=0;i<=10000;i++){
 const d=i/10000,expected=d<.055?'Wheelchair user':d<.10?'Uses a walking aid':d<.14?'Low vision':d<.18?'Hearing impairment':'No specific access need';
 assert.equal(B.accessibilityFor(d).label,expected);
}
assert.equal(B.mobilityPace('cane'),.73);assert.equal(B.mobilityPace('wheelchair'),.93);assert.equal(B.mobilityPace('walking'),1);
assert.deepEqual(charts.access.series[0].values,B.accessibility.map((a,i)=>round((a.until-(B.accessibility[i-1]?.until??0))*100)));
assert.equal(charts.access.series[0].values.reduce((a,b)=>a+b,0),100);
class Node{constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.style={}}setAttribute(k,v){this.attrs[k]=String(v)}append(...a){this.children.push(...a)}}
const doc={createElement:t=>new Node(t),createElementNS:(_,t)=>new Node(t)},flatten=n=>[n,...n.children.flatMap(flatten)];
for(const chart of Object.values(charts)){
 const nodes=flatten(C.render(doc,chart));
 assert(nodes.some(n=>n.tag==='table'));
 for(const n of nodes.filter(n=>n.tag==='rect'))assert(Number(n.attrs.height)>=0&&Number.isFinite(+n.attrs.y));
 if(chart.id==='stamina'){
  const rect=nodes.filter(n=>n.tag==='rect'),axis=nodes.filter(n=>n.tag==='line'&&n.attrs.class==='guide-chart-axis').at(-1),zero=+axis.attrs.y1;
  assert.equal(+rect[0].attrs.y,zero);assert(+rect[3].attrs.y<zero);
 }
}
const data=G.content({limits:{maximum:()=>64},catalogue:{},buildingTagGuide:()=>[]},V);
for(const title of ['Ride attendants','Park entrance & tickets','Park rating','Park finances','Seated shows','Steel Viper','Asset settings','Cleanliness & waste'])assert(data.mechanics.some(a=>a.title===title),title);
assert.deepEqual(data.subcategories.thoughts.flatMap(a=>a.charts??[]).map(c=>c.id).sort(),Object.values(charts).map(c=>c.id).sort());
assert(!JSON.stringify(data.subcategories).includes('will be rebalanced in TIME-01B'));
const html=read('index.html'),sw=read('park-sw.js');
for(const file of ['simulation/visitors/behaviour-settings.js','simulation/visitors/visitors.js','ui/guide/guide-charts.js','ui/guide/visitor-guide.js','ui/guide/park-guide.js']){
 const url=html.match(new RegExp(file.replaceAll('.','\\.')+'\\?v=\\d+'))?.[0];assert(url&&sw.includes("'"+url+"'"),file);
}
assert(html.indexOf('simulation/staff/ride-attendant-posts.js')<html.indexOf('ui/guide/visitor-guide.js'));
console.log('GUIDE-01D: thirteen source-derived charts, signed SVG bars, exact data tables, 10,001 accessibility thresholds, pace parity, current mechanics and offline URLs passed.');

// GUIDE-01D: parity with authoritative policies and all seven visitor topics.
const base='../games/gpt-theme-park/';
const M=require(base+'model.js'),Brain=require(base+'simulation/visitors/brain.js'),Traits=require(base+'simulation/visitors/spawn-traits.js'),Sickness=require(base+'simulation/visitors/sickness.js'),Arrival=require(base+'simulation/transport/arrival-demand.js'),Attractiveness=require(base+'simulation/progression/attractiveness.js'),Registry=require(base+'assets/registry.js');
const sections=VG.sections(M),cards=new Map(sections.flatMap(s=>s.entries.map(c=>[c.title,c.description])));
assert.equal(sections.length,7);
for(const trait of Traits.defaults)assert(cards.get('Lifetime visitor traits').includes(trait.label));
for(const [id,risk] of Object.entries(Sickness.risks))assert(cards.get('Motion sickness').includes(id+' '+round(risk*100)+'%'));
assert(cards.get('Visitor Brain modes').includes(Brain.timing.simplifiedPeriod+' simulation-second'));
assert(cards.get('Visitor Brain modes').includes(Brain.timing.validationPeriod+' simulation seconds'));
assert(cards.get('Security waiting').includes('no discretionary ride-style queue patience roll'));
assert(cards.get('Abandonment').includes(Q.simplifiedCheckSeconds+' simulation second intervals'));
assert(cards.get('Park popularity').includes(round(Arrival.maximumEffectiveCarChance*100)+'%'));
assert.deepEqual(charts.prestige.series[0].values,Object.values(Registry.tierProfiles).filter(t=>t.tier!==null).map(t=>round(100*t.queuePatienceMultiplier)));
assert.deepEqual(charts.arrivalCadence.series[0].values,charts.arrivalCadence.x.map(r=>round(Arrival.carIntervalMinutes(r))));
assert.deepEqual(charts.arrivalCadence.series[1].values,charts.arrivalCadence.x.map(r=>round(Arrival.carIntervalMinutes(r,{bonus:Attractiveness.rules.maxBonus}))));
console.log('GUIDE-01D source parity, trait coverage, screening, brain timing and arrival charts passed.');
