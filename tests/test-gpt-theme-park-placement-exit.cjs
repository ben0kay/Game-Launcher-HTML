'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const M=require('../games/gpt-theme-park/model.js');
const app=fs.readFileSync(path.join(__dirname,'../games/gpt-theme-park/app.js'),'utf8');
const build=app.slice(app.indexOf(' function build(p,touch=false,tile=tileAt(p))'),app.indexOf(' function demolitionTarget('));
const clear=app.slice(app.indexOf(' function clearTool(){'),app.indexOf(' function choose('));
const categorySource=app.slice(app.indexOf(' function setCategory('),app.indexOf(' function tileAt('));
const harness=new Function('M',`
 let scenerySeed=null,selected=null,category=null,trackEdit=null,moving=null,removing=false,patrolDraft=null,lastPointer=null,mobileTile=null,mobilePan=false,ghost=null,rotation=0,manualRotation=false,pathDrag=null,pathAnchor=null,pendingDemolition=null;
 let rebuilds=0,notices=[],inspections=0,hud=true,footer=false,sceneryGroup='flowers';
 const nodes={},$=id=>nodes[id]??(nodes[id]={hidden:false,setAttribute(){}});
 const currentTool=()=>selected?{commit:isPath()?()=>{}:commitBuilding}:null;
 const growthFX={add(){}},settings={pathMotion:true},demolition={reset(){}};
 const document={querySelectorAll:()=>[]},canvas={classList:{remove(){}}};
 const state=M.defaults(),tileAt=p=>p,target=(p,t)=>t,isPath=()=>M.items[selected]?.cat==='paths',isLand=()=>selected==='land';
 const landModeUI=()=>{},syncMobileControls=()=>{},statusText=()=>{},baseStatus=()=>'',invalidate=()=>{},closeStructure=()=>{},syncViewport=()=>{};
 function syncPlacement(){hud=!!(selected||trackEdit||moving||removing);footer=!hud}
 function rebuild(){rebuilds++}
 function toast(msg){notices.push(msg)}
 function updateGhost(){}
 function inspectAt(){inspections++}
 ${clear}
 ${categorySource}
 ${build}
 return {pick(id){selected=id;category=M.items[id].cat;mobileTile={x:10,z:10};mobilePan=true;ghost={};$('category-panel').hidden=false;syncPlacement()},place(x=10,z=10,mobile=false){const p={x,z,rot:0};build(mobile?null:p,false,p)},state:()=>({selected,category,sceneryGroup,mobileTile,mobilePan,ghost,hud,footer,hidden:$('category-panel').hidden,rebuilds,notices,inspections,buildings:state.builds.length})}
`);
for(const id of ['balloon_shop','burger','restaurant','restroom','carousel','ferris_wheel','coaster','splash','recruitment','carnival_water_blaster']){
 for(const mobile of [false,true]){
  const model=id==='ferris_wheel'?{...M,defaults(){
   const park=M.defaults();
   park.progression.completedResearch=['unlock_ferris_wheel'];
   park.progression.acquiredBlueprints=['unlock_ferris_wheel'];
   return M.normalize(park);
  }}:M;
  const g=harness(model);g.pick(id);g.place(10,10,mobile);const s=g.state();
  assert.equal(s.buildings,1,id);assert.equal(s.selected,null,id);assert.equal(s.category,M.items[id].cat,id+' retains catalogue category');assert.equal(s.sceneryGroup,'flowers');
  assert.equal(s.mobileTile,null);assert.equal(s.mobilePan,false);assert.equal(s.ghost,null);
  assert(!s.hud&&s.footer&&!s.hidden,id+' restores open catalogue');assert.equal(s.rebuilds,1);
  if(M.items[id].track)assert(s.notices[0].includes('track marker'));
  g.place(10,10);assert.equal(g.state().inspections,1,'next click inspects');
 }
}
const scenic=harness(M);scenic.pick('tree');scenic.place(10,10,true);scenic.place(11,10,true);
assert.equal(scenic.state().buildings,2);assert.equal(scenic.state().selected,'tree');assert(scenic.state().hud);
const invalid=harness(M);invalid.pick('burger');invalid.place(-100,-100);assert.equal(invalid.state().buildings,0);assert.equal(invalid.state().selected,'burger');assert(invalid.state().hud);
const paths=harness(M);paths.pick('garden');paths.place();assert.equal(paths.state().selected,'garden');assert(paths.state().hud);
assert(app.includes("if(port.kind==='track')return resumeTrack(owner)"));
assert(app.includes("setCategory('paths');choose(tool)"));
console.log('Building placement exits to the same open catalogue on success; scenery repeats, invalid placement stays active, ride access shortcuts remain.');
