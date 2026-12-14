'use strict';
const assert=require('node:assert/strict');
const I=require('../games/gpt-theme-park/simulation/visitors/guest-insights.js');
const model=I.create([{label:'Child'},{label:'Adult'},{label:'Older adult'}]);
assert.equal(model.snapshot().count,0);
assert.equal(model.snapshot().ages[0].mood,null);
model.observe({inside:false,ageGroup:'Child',mood:0,stage:'arriving'});
model.observe({inside:true,ageGroup:'Child',mood:80,stage:'queue',accessibility:'Wheelchair user',stamina:20});
model.observe({inside:true,ageGroup:'Adult',mood:60,stage:'shopInside',shopActivity:'dining',accessibility:'No specific access need',stamina:90});
model.observe({inside:true,ageGroup:'Adult',mood:100,stage:'futureStage',accessibility:'No specific access need',stamina:60});
const s=model.snapshot();
assert.equal(s.count,3);assert.equal(s.tired,1);
assert.equal(s.ages[1].mood,80);assert.equal(s.ages[2].mood,null);
assert.equal(s.activities.reduce((n,a)=>n+a.count,0),3);
assert.deepEqual(s.ages[0].activities,[{label:'Waiting',count:1}]);
assert.deepEqual(s.activities.map(a=>a.label),['Waiting','Dining','Other activity']);
assert.equal(s.access.reduce((n,a)=>n+a.count,0),3);
assert.equal(I.feedback(s,[{label:'Food',missed:4,reason:'Full'}]).length,1);
assert.match(I.feedback(s,[{label:'Food',missed:5,reason:'No reachable entrance'}])[1],/paths and facility entrances/);
assert.deepEqual(I.feedback(I.create([]).snapshot()),[]);
assert.match(I.feedback(I.create([]).snapshot(),[{label:'Rest',missed:0,waiting:3,capacity:4,occupied:4}])[0],/3 waiting/);
const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'../games/gpt-theme-park');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'park-sw.js'),'utf8'),app=fs.readFileSync(path.join(root,'app.js'),'utf8');
const urls=[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]);
for(const file of ['simulation/visitors/guest-insights.js','ui/hud/guest-insights-panel.js','ui/hud/guest-insights.css']){
 const matches=urls.filter(url=>url.split('?')[0]===file);assert.equal(matches.length,1,file);assert.match(matches[0],/\?v=\d+$/);assert.ok(sw.includes("'"+matches[0]+"'"),matches[0]);
}
assert.match(app,/includeInsights:\(\)=>insight==='happiness'/);
console.log('Guest Insights aggregation, feedback and integration checks passed.');
