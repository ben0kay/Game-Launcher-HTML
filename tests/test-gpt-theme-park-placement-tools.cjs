'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {create}=require('../games/gpt-theme-park/ui/placement/tool-registry');
const model=require('../games/gpt-theme-park/model');

const app=fs.readFileSync(require.resolve('../games/gpt-theme-park/app'),'utf8');
const wiring=app.slice(app.indexOf(' const placementTools='),app.indexOf(' const placementControls='));
const setup=new Function('ParkPlacementTools','M',`
 let inPark=true,selected=null,moving=null,trackEdit=null,removing=false,patrolDraft=null;
 const calls=[];
 const callback=id=>(...args)=>calls.push([id,...args]);
 const paintMovePreview=callback('move preview'),commitMove=callback('move commit'),
  trackGhost=callback('track preview'),commitTrack=callback('track commit'),undoPoint=callback('undo'),
  previewDemolition=callback('bulldoze preview'),commitDemolition=callback('bulldoze commit'),
  previewLand=callback('land preview'),extendLandStroke=callback('land drag'),
  previewPath=callback('path preview'),pathClick=callback('path commit'),
  previewScenery=callback('scenery preview'),previewBuilding=callback('building preview'),
  commitBuilding=callback('building commit'),clearTool=callback('clear'),setCategory=callback('category');
 const isLand=()=>selected==='land',isPath=()=>M.items[selected]?.cat==='paths',isQueue=()=>selected==='queue';
 ${wiring}
 return {
  registry:placementTools,currentTool,cancelPlacement,calls,activeRotationAsset,
  select(id){selected=id;moving=null;trackEdit=null;removing=false},
  move(id){moving={build:{id}}},track(){trackEdit={}},bulldoze(){removing=true},leave(){inPark=false}
 };
`);
const park=setup({create},model);
for(const [asset,id] of [['burger','building'],['tree','scenery'],['plaza','public-path'],['queue','queue'],['land','land']]){
 park.select(asset);
 assert.equal(park.currentTool().id,id);
}
park.select('burger');
assert(park.currentTool().pinnedTouch());
assert.equal(park.activeRotationAsset(),'burger');
park.move('bench');
assert.equal(park.currentTool().id,'relocation');
park.currentTool().preview();
park.currentTool().commit({x:10,y:20},true,{x:3,z:7});
assert.deepEqual(park.calls.splice(0),[['move preview'],['move commit',{x:10,y:20},true,{x:3,z:7}]]);
park.select('plaza');
park.track();
assert.equal(park.currentTool().id,'custom-track');
park.currentTool().undo();
park.cancelPlacement(park.currentTool(),'escape');
assert.deepEqual(park.calls.splice(0),[['undo'],['clear']]);
park.select('land');
park.bulldoze();
assert.equal(park.currentTool().id,'bulldoze');
park.select('burger');
const survey=park.registry.register({
 id:'test-survey',matches:()=>true,
 preview:()=>park.calls.push(['survey preview']),commit:tile=>park.calls.push(['survey commit',tile]),
 cancel:source=>park.calls.push(['survey cancel',source])
});
assert.equal(park.currentTool(),survey);
survey.preview();
survey.commit(42);
park.cancelPlacement(survey,'done');
assert.deepEqual(park.calls,[['survey preview'],['survey commit',42],['survey cancel','done']]);
assert.throws(()=>park.registry.register(survey),/duplicate/);
assert.throws(()=>park.registry.register({id:'bad-tool',matches:()=>false}),/preview/);
assert.throws(()=>park.registry.register({id:'bad-drag',matches:()=>false,preview(){},dragStart(){}}),/dragCommit/);
park.leave();
assert.equal(park.currentTool(),null);
console.log('Placement tools: all built-in routes, priority, move, undo, cancellation and test-only extension passed.');
