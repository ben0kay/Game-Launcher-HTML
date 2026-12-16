'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root='../games/gpt-theme-park/';
const G=require(root+'assets/models/geometry.js'),D=require(root+'assets/models/model-detail.js'),C=require(root+'simulation/facilities/carnival.js');
const A=require(root+'assets/definitions/attractions.js'),M=require(root+'model.js');
const Managed=require(root+'assets/models/shops/attractions.js'),Carnival=require(root+'assets/models/carnival.js'),Stage=require(root+'assets/models/rides/stage.js');
const items=Object.fromEntries(Object.values(A).flat().map(a=>[a.id,a]));
const folders={"open_air_stage":"shows/open-air-stage","open_air_stage_legacy":"shows/open-air-stage","carnival_water_blaster":"carnival/water-blaster-race","carnival_strength_tester":"carnival/test-your-strength","tennis_court":"sports/tennis-court","hedge_maze":"experiences/hedge-maze","space_science_center":"exhibitions/space-science-center"};
const expected={tennis_court:2000124277,hedge_maze:3983846833,space_science_center:386448389,carnival_water_blaster:1104087265,carnival_strength_tester:4160691333,open_air_stage:804620005,open_air_stage_legacy:2311269253};
const base=id=>root+'assets/buildings/attractions/'+folders[id]+'/';
assert.deepEqual(Object.keys(items),['open_air_stage','open_air_stage_legacy','carnival_water_blaster','carnival_strength_tester','tennis_court','hedge_maze','space_science_center']);
assert.strictEqual(A.shows,require(base('open_air_stage')+'definition.js'));
assert.strictEqual(Stage,require(base('open_air_stage')+'model.js'));
assert.strictEqual(A.carnival[0].carnival.maintenance,A.carnival[1].carnival.maintenance);
for(const row of A.carnival)assert.deepEqual(row,require(base(row.id)+'definition.js')(row.carnival.maintenance));
for(const row of A.managed)assert.strictEqual(row,require(base(row.id)+'definition.js'));
assert(!M.catalogue.attractions.ids.includes('open_air_stage_legacy'));
assert.strictEqual(require(root+'ui/pov/water-blaster-play.js'),require(base('carnival_water_blaster')+'interactions.js'));
function hash(str){let h=2166136261;for(let i=0;i<str.length;i++)h=Math.imul(h^str.charCodeAt(i),16777619);return h>>>0}
for(const [id,expectedHash] of Object.entries(expected)){
 const checks=[];
 for(const level of [0,1,2])for(const smooth of [false,true])for(const [x,z] of [[7,11],[-3.25,14.5]])for(const part of [null,'site','station','track']){
  const verts=[],geo=G.create(()=>verts,10);geo.setModelProfile(D.profile(level,smooth));
  const visual=id.startsWith('open_air_stage')?Stage.create(geo,{items},{partPose:()=>({x:0,z:0,yaw:0})}).open_air_stage:id.startsWith('carnival')?Carnival.create(geo,C,M)[id]:Managed.create(geo)[id];
  visual.build({x,z,item:items[id],part,preview:true});
  assert(verts.length>0&&verts.every(Number.isFinite),id+' finite geometry');
  checks.push(hash(JSON.stringify(verts.map(v=>Math.round(v*1e6)))));
 }
 assert.equal(hash(JSON.stringify(checks)),expectedHash,id+' pre-move geometry');
}
const {createMeshProbe}=require(root+'tools/audit-asset-heights.cjs'),probe=createMeshProbe(M);
for(const id of Object.keys(expected)){const verts=probe({b:{id,x:10,z:10,rot:0},level:1,smooth:true,base:false,paving:false,thumbnail:true});assert(verts.length>0&&verts.every(Number.isFinite),id+' CPU audit preview');}
const gameDir=path.resolve(__dirname,root),html=fs.readFileSync(path.join(gameDir,'index.html'),'utf8'),sw=fs.readFileSync(path.join(gameDir,'park-sw.js'),'utf8');
const urls=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const slug of new Set(Object.values(folders)))for(const suffix of ['definition','model']){
 const url=urls.find(u=>u.startsWith('assets/buildings/attractions/'+slug+'/'+suffix+'.js?'));assert(url&&sw.includes("'"+url+"'"));
}
console.log('ORG-ASSET-02C/D: seven definitions, static geometry fingerprints, legacy alias, CPU audit and interaction compatibility.');
