'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../games/gpt-theme-park');
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
const Demolition=require(path.join(root,'ui/placement/demolition.js'));
const Assignments=require(path.join(root,'simulation/staff/assignments.js'));
const ParkSecurityCameras=require(path.join(root,'simulation/security/cameras.js'));
const from=app.indexOf(' const demolition=ParkDemolition.connect('),to=app.indexOf(' const {requestDemolition}=demolition;',from);
const moveFrom=app.indexOf(' function commitMove('),moveTo=app.indexOf(' function trashStructure()',moveFrom);
assert(from>=0&&to>from&&moveFrom>=0&&moveTo>moveFrom);
// Real app callbacks and confirmation controller, isolated from the renderer.
const restaurant={id:'restaurant',x:4,z:5},ride={id:'carousel',x:8,z:9},queue={id:'queue',x:8,z:10,owner:'8:9'},paving={id:'plaza',x:3,z:5};
const state={builds:[restaurant,ride,queue,paving],staff:[{assignment:{provider:'ride-attendant-post',assetId:ride.id,owner:'8:9'}}],cash:1000};
const nodes=new Map(),$=id=>{if(!nodes.has(id))nodes.set(id,{focus(){}});return nodes.get(id)};
let closed=null,rebuilds=0,clears=0,blocked=false,notice='';
const dialog={open:false,showModal(){this.open=true},close(){this.open=false;closed()},addEventListener(type,fn){assert.equal(type,'close');closed=fn}};
const M={items:{restaurant:{name:'Garden Restaurant'},carousel:{name:'Carousel',ride:{}},plaza:{name:'Plaza'},queue:{name:'Queue'}},
 ownerKey:b=>b.x+':'+b.z,moveStaffAssignments:Assignments.moved,publicPath:id=>id==='plaza',
 demolitionPlan(park,objects){if(objects.some(o=>!park.builds.includes(o)))return {ok:false,reason:'Selection changed'};
  const removed=park.builds.filter(o=>objects.includes(o)||o===queue&&objects.includes(ride));
  const paths=removed.filter(o=>['queue','plaza'].includes(o.id)).length;
  return {ok:true,removed,builds:park.builds.filter(o=>!removed.includes(o)),paths,objects:removed.length-paths,attached:removed.includes(queue)&&!objects.includes(queue)?1:0}}};
const crew={protects:()=>blocked,protectsAccess:()=>false},visitors={canRemoveBatch:()=>true};
const deps={ParkDemolition:Demolition,ParkSecurityCameras,$,M,demolitionDialog:dialog,state,crew,visitors,
 pathFX:{clear(){}},growthFX:{clear(){}},rebuild:()=>rebuilds++,updateGhost(){},invalidate(){},toast:s=>notice=s,
 closeStructure:()=>clears++};
const build=new Function(...Object.keys(deps),'let moving=null,fx=null,growthFrame=null,lastPointer=null;let selectedStructure=state.builds[0];\n'+app.slice(from,to)+'\nreturn demolition;');
const tool=build(...Object.values(deps));
tool.requestDemolition([restaurant],false);assert(dialog.open);
$('demolition-cancel').onclick();assert(!dialog.open&&state.builds.includes(restaurant));assert.equal(rebuilds,0);
tool.requestDemolition([restaurant],false);$('demolition-confirm').onclick();
assert(!dialog.open&&!state.builds.includes(restaurant));assert.equal(rebuilds,1);assert.equal(clears,1);assert.equal(state.cash,1000);
tool.requestDemolition([ride],true);blocked=true;$('demolition-confirm').onclick();
assert(!dialog.open&&state.builds.includes(ride)&&state.builds.includes(queue));assert(/Staff/.test(notice));assert.equal(rebuilds,1);
blocked=false;tool.requestDemolition([ride],true);$('demolition-confirm').onclick();
assert(!dialog.open&&!state.builds.includes(ride)&&!state.builds.includes(queue));assert.equal(rebuilds,2);
tool.requestDemolition([paving],false);assert(!dialog.open&&!state.builds.includes(paving));assert.equal(rebuilds,3);
state.builds.push(restaurant);tool.requestDemolition([restaurant],false);state.builds.pop();$('demolition-confirm').onclick();assert(!dialog.open&&/Selection changed/.test(notice));assert.equal(rebuilds,3);
// Verify the actual move callback invokes the assignment remapper.
const relocated={...ride,x:20,z:21};state.builds=[ride];
const moveDeps={M,state,ParkSecurityCameras,moving:{build:ride,touchTarget:null},movePlan:()=>({ok:true,build:relocated,builds:[relocated]}),canEditStructure:()=>true,
 pathFX:deps.pathFX,growthFX:deps.growthFX,clearTool(){},rebuild:deps.rebuild,selectStructure(){},toast:deps.toast,updateGhost(){},invalidate(){}};
new Function(...Object.keys(moveDeps),'let fx=null,growthFrame=null;\n'+app.slice(moveFrom,moveTo)+'\ncommitMove(null,false,{x:20,z:21});')(...Object.values(moveDeps));
assert.equal(state.staff[0].assignment.owner,'20:21');assert.strictEqual(state.builds[0],relocated);assert.equal(rebuilds,4);
console.log('Demolition confirmation/cancel, safety recheck, area/queue removal, immediate path removal, stale selection and move assignment callback passed.');
