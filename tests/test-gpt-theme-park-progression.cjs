'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {createRequire}=require('node:module');

const dir=path.join(__dirname,'../games/gpt-theme-park');
const modelPath=path.join(dir,'model.js');
const original=require(modelPath);
const definitions=require(path.join(dir,'assets/definitions.js'));
const Progression=require(path.join(dir,'simulation/progression/state.js'));

const research='research:blueprint',milestone='milestone:attendance';
const catalog={
 research:{blueprint:{prerequisites:milestone},alternate:{},unlock_ferris_wheel:{},unlock_kraken:{}},
 milestone:{attendance:{}}
};
const rules={
 tree:milestone,bench:research,
 flower:{all:[milestone,{any:[research,'research:alternate']}]},
 garden:research,queue:milestone,land:milestone
};
const Model=vm.runInNewContext(fs.readFileSync(modelPath,'utf8')+'\nParkModel',{
 require:createRequire(modelPath),
 ParkAssetDefinitions:definitions.map(item=>({...item,unlockRequirements:Object.hasOwn(rules,item.id)?rules[item.id]:undefined})),
 ParkProgressionDefinitions:catalog
},{filename:modelPath});
const data=value=>JSON.parse(JSON.stringify(value));
const point=(x,z)=>({x,z});
const park=Model.defaults(),other=Model.defaults();
const empty={completedResearch:[],achievedMilestones:[],grantedAssets:[]};

for(const [id,item] of Object.entries(original.items))assert.equal(original.assetAvailability(original.defaults(),id).available,item.unlockRequirements===undefined,id);
assert.deepEqual(data(Model.normalize({version:1,minutes:0,cash:0,speed:1}).progression),empty);
assert.deepEqual(data(Model.assetAvailability(park,'flower')),{
 available:false,unmetRequirements:{all:[milestone,{any:[research,'research:alternate']}]}
});
assert.equal(Model.progressionPrerequisites(park,'research','blueprint').unmetRequirements,milestone);
assert(!Model.recordProgression(park,'research','blueprint'));
assert(!Model.recordProgression(park,'milestone','unknown'));

assert.equal(Model.toggleFavorite([], 'tree').ids[0],'tree');
const unchanged=data(park);
assert.equal(Model.place(park,'tree',2,2).unmetRequirements,milestone);
assert.equal(Model.placePaths(park,'garden',point(2,2),point(2,4)).unmetRequirements,research);
assert.equal(Model.placeQueue(park,point(10,14),point(10,15)).unmetRequirements,milestone);
assert.equal(Model.buyLand(park,point(42,12)).unmetRequirements,milestone);
assert.equal(Model.buyLandBrush(park,[point(40,12)]).unmetRequirements,milestone);
assert(!Model.check(park,'tree',2,2,0,new Map(),true).ok);
assert(!Model.structureMovePlan(park,{id:'tree',x:2,z:2,rot:0},point(4,4),0,{ok:true,builds:[]}).ok);
assert.deepEqual(data(park),unchanged);

assert(Model.recordProgression(park,'milestone','attendance'));
assert(!Model.recordProgression(park,'milestone','attendance'));
assert(Model.place(park,'tree',2,2).ok);
assert(Model.buyLand(park,point(-1,6)).ok);
assert(!Model.assetAvailability(park,'bench').available);
assert(Model.recordProgression(park,'research','alternate'));
assert(Model.assetAvailability(park,'flower').available);
assert(!Model.assetAvailability(other,'flower').available);
assert(Model.recordProgression(park,'research','blueprint'));
assert(Model.placePaths(park,'garden',point(2,3),point(2,4)).ok);
assert(Model.place(park,'carousel',10,10).ok);
assert(Model.placeQueue(park,point(10,14),point(10,15)).ok);

const storage=new Map();
const store={getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)};
assert(Model.saveMap(store,'Unlocked Park',park).ok);
assert(Model.saveMap(store,'Separate Park',other).ok);
const maps=Model.savedMaps(store);
const saved=maps.find(map=>map.name==='Unlocked Park').park;
assert.deepEqual(data(saved.progression),data(park.progression));
assert(!Model.assetAvailability(maps.find(map=>map.name==='Separate Park').park,'tree').available);
saved.progression.completedResearch=[];
saved.progression.achievedMilestones=[];
assert(Model.assetAvailability(Model.normalize(saved),'bench').available);

const legacy=data(park);
delete legacy.progression;
const restored=Model.normalize(legacy);
assert.deepEqual(data(restored.progression),empty);
const tree=restored.builds.find(b=>b.id==='tree');
assert(!Model.place(restored,'tree',4,4).ok);
assert(!Model.structureMovePlan(restored,tree,point(4,4),0,{ok:true,builds:[]}).ok);
const moved=Model.structureMovePlan(restored,tree,point(4,4));
assert(moved.ok,moved.reason);
restored.builds=moved.builds;
assert(Model.remove(restored,4,4));
assert(Model.structureMovePlan(restored,restored.builds.find(b=>b.id==='garden'),point(5,5)).ok);
assert(Model.structureMovePlan(restored,restored.builds.find(b=>b.id==='queue'&&b.order===1),point(11,14)).ok);

const create=(rule,table=catalog,id='sample')=>Progression.create({[id]:{id,unlockRequirements:rule}},table);
assert(create([]).assetStatus(empty,'sample').available);
assert(create({all:[]}).assetStatus(empty,'sample').available);
assert.throws(()=>create('research:missing'),/Unknown/);
assert.throws(()=>create(null),/Invalid/);
assert.throws(()=>create({any:[]}),/Invalid/);
assert.throws(()=>create({all:[research],any:[milestone]}),/Invalid/);
const cycle={all:[]};
cycle.all.push(cycle);
assert.throws(()=>create(cycle),/Invalid/);
assert.throws(()=>create(undefined,{
 research:{blueprint:{prerequisites:milestone}},
 milestone:{attendance:{prerequisites:research}}
}),/Circular/);
assert.throws(()=>create(research,catalog,'recruitment'),/Starter facility/);
assert.throws(()=>create(milestone,catalog,'research_centre'),/Starter facility/);
assert.deepEqual(create(research).normalize({
 completedResearch:['blueprint','blueprint','missing',42],
 achievedMilestones:'attendance',
 grantedAssets:['missing',null]
}),{completedResearch:['blueprint'],achievedMilestones:[],grantedAssets:['sample']});
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const browser=vm.createContext({});
for(const [, script] of html.matchAll(/<script src="([^"?]+)\?v=\d+"><\/script>/g)){
 vm.runInContext(fs.readFileSync(path.join(dir,script),'utf8'),browser,{filename:script});
 if(script==='model.js')break;
}
assert(vm.runInContext("ParkModel.assetAvailability(ParkModel.defaults(),'tree').available",browser));
console.log('Theme Park progression: prerequisites, permanent park-specific unlocks, save migration and placement checks passed.');
