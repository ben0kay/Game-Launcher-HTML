'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../games/gpt-theme-park');
const read=n=>fs.readFileSync(path.join(dir,n),'utf8');
const html=read('index.html'),sw=read('park-sw.js');
const urls=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
const definitions=require(path.join(dir,'assets/definitions/scenery.js'));
const models=require(path.join(dir,'assets/models/shrubs.js'));
const tools=require(path.join(dir,'assets/models/scenery-tools.js'));
const M=require(path.join(dir,'model.js'));
const capture=require(path.join(dir,'tools/audit-asset-heights.cjs')).createModelCapture(M);
function probe(api,tools,id,x,z){let calls=[];const geo=new Proxy({palette:{}},{get:(o,k)=>o[k]??((...args)=>{calls.push([k,...args]);return undefined})});api.create(geo,tools).variants[id](id,x,z);return calls;}
const baseline={"shrub":[["sphere",-0.36,0.43,0,0.43,0.4,0.43,"#438e59",10,6],["sphere",0,0.43,0.12,0.43,0.4,0.43,"#6eb267",10,6],["sphere",0.36,0.43,0,0.43,0.4,0.43,"#438e59",10,6]],"hedge":[["box",0,0.045,0,1.65,0.65,0.83,"#408750"],["sphere",-0.57,0.67,0,0.29,0.23,0.4,"#6cac63",10,6],["sphere",-0.19,0.67,0,0.29,0.23,0.4,"#6cac63",10,6],["sphere",0.19,0.67,0,0.29,0.23,0.4,"#6cac63",10,6],["sphere",0.57,0.67,0,0.29,0.23,0.4,"#6cac63",10,6]],"topiary":[["cylinder",0,0.04,0,0.43,0.33,0.29,"#b88661",10],["rod",[0,0.33,0],[0,1.6,0],0.07,"#966c48",6],["sphere",0,0.76,0,0.48,0.4,0.48,"#4d925a",10,6],["sphere",0,1.39,0,0.34,0.35,0.34,"#76b96e",10,6]],"ornamental_grass":[["tri",[0,0.04,0.1],[0.52,0.48,0],[0,0.04,-0.1],"#6ba05e"],["tri",[-0.0676200236412231,0.04,-0.07367178837764446],[-0.38309329956375116,0.58,0.35162412293436013],[0.0676200236412231,0.04,0.07367178837764446],"#9ebf72"],["tri",[0.09963376143575008,0.04,0.00855064805520856],[0.04446336988708451,0.6799999999999999,-0.5180955594659004],[-0.09963376143575008,0.04,-0.00855064805520856],"#6ba05e"],["tri",[-0.07918392411404274,0.04,0.06107295769734361],[0.3175793800261868,0.78,0.4117564053930222],[0.07918392411404274,0.04,-0.06107295769734361],"#9ebf72"],["tri",[0.0170386645690742,0.04,-0.09853772835671916],[-0.5123961874549396,0.48,-0.08860105575918584],[-0.0170386645690742,0.04,0.09853772835671916],"#6ba05e"],["tri",[0.054078546306632606,0.04,0.08411605571685703],[0.4374034897276565,0.58,-0.28120844079448953],[-0.054078546306632606,0.04,-0.08411605571685703],"#9ebf72"],["tri",[-0.09671992895453196,0.04,-0.02540187676196956],[-0.13208975916224172,0.6799999999999999,0.5029436305635663],[0.09671992895453196,0.04,0.02540187676196956],"#6ba05e"],["tri",[0.088432056450149,0.04,-0.04668802193280053],[-0.24277771405056275,0.78,-0.45984669354077473],[-0.088432056450149,0.04,0.04668802193280053],"#9ebf72"],["tri",[-0.033579026017373774,0.04,0.09419367819405151],[0.4898071266090679,0.48,0.17461093529034363],[0.033579026017373774,0.04,-0.09419367819405151],"#6ba05e"],["tri",[-0.03895551847656139,0.04,-0.0921003125956817],[-0.47892162549754486,0.58,0.2025686960781192],[0.03895551847656139,0.04,0.0921003125956817],"#9ebf72"]],"hedge_row":[["box",0,0.04,0,3.72,0.74,0.86,"#3f8650"],["sphere",-1.575,0.78,0,0.34,0.28,0.42,"#619f59",10,6],["sphere",-1.125,0.78,0,0.34,0.28,0.42,"#72ad65",10,6],["sphere",-0.675,0.78,0,0.34,0.28,0.42,"#619f59",10,6],["sphere",-0.225,0.78,0,0.34,0.28,0.42,"#72ad65",10,6],["sphere",0.225,0.78,0,0.34,0.28,0.42,"#619f59",10,6],["sphere",0.675,0.78,0,0.34,0.28,0.42,"#72ad65",10,6],["sphere",1.125,0.78,0,0.34,0.28,0.42,"#619f59",10,6],["sphere",1.575,0.78,0,0.34,0.28,0.42,"#72ad65",10,6]]};
for(const [id,slug] of [["shrub","rounded-shrub"],["hedge","trimmed-hedge"],["topiary","topiary"],["ornamental_grass","ornamental-grass"],["hedge_row","long-hedge"]]){
 const folder='assets/buildings/scenery/shrubs/'+slug+'/';
 const def=require(path.join(dir,folder,'definition.js'));
 assert.strictEqual([...definitions.garden,...definitions.decor].find(d=>d.id===id),def);
 assert.equal(def.catalogueGroup,'shrubs');
 assert.equal(typeof require(path.join(dir,folder,'model.js')).build,'function');
 for(const [local,consumer] of [['definition','assets/definitions/scenery.js'],['model','assets/models/shrubs.js']]){
  const i=urls.findIndex(u=>u.startsWith(folder+local+'.js?'));
  assert(i>=0&&urls.findIndex(u=>u.startsWith(consumer+'?'))>i);
  assert(sw.includes("'"+urls[i]+"'"));
 }
 assert.equal(JSON.stringify(probe(models,tools,id,0,0)),JSON.stringify(baseline[id]));
 for(const rot of [0,1,2,3]){
  const mesh=capture({b:{id,x:8,z:8,rot},level:1,smooth:true});
  assert(mesh.verts.length>0&&mesh.verts.every(Number.isFinite));
 }
}
assert.deepEqual([...definitions.garden,...definitions.decor].filter(d=>d.catalogueGroup==='shrubs').map(d=>d.id),['shrub','hedge','topiary','ornamental_grass','hedge_row']);
console.log('Shrub scenery local definitions, original geometry commands, loader order and finite CPU geometry passed.');
