'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../games/gpt-theme-park');
const read=n=>fs.readFileSync(path.join(dir,n),'utf8');
const html=read('index.html'),sw=read('park-sw.js');
const urls=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
const definitions=require(path.join(dir,'assets/definitions/scenery.js'));
const models=require(path.join(dir,'assets/models/trees.js'));
const M=require(path.join(dir,'model.js'));
const capture=require(path.join(dir,'tools/audit-asset-heights.cjs')).createModelCapture(M);
function probe(api,id,x,z,s){let calls=[];const geo=new Proxy({palette:{wood:"wood",tree:"tree",tree2:"tree2"}},{get:(o,k)=>o[k]??((...args)=>{calls.push([k,...args]);return k==="surface"?args:undefined})});const m=api.create(geo);if(id==="tree")m.models.shadeTree.build({x,z});else if(id==="generic")m.tree(x,z,s);else m.variants[id](id,x,z);return calls}
const baseline={"tree":[["disk",0.22,0.2,0.83,0.6,"#78b64e"],["taperedCylinder",0,0.05,0,0.16,0.11,1.05,"wood",14],["ellipsoid",0,1.5,0,0.72,0.85,0.7,"tree",null,null],["ellipsoid",-0.42,1.28,0.1,0.52,0.59,0.51,"tree2",null,null],["ellipsoid",0.37,1.52,-0.13,0.51,0.63,0.51,"#63c75f",null,null],["ellipsoid",-0.11,1.89,-0.06,0.5,0.53,0.5,"#79ce61",null,null]],"pine":[["taperedCylinder",0,0.04,0,0.14,0.1,1,"#9e7656",8],["taperedCylinder",0,0.65,0,0.85,0.02,1.45,"#347b59",10],["taperedCylinder",0,1.4300000000000002,0,0.6699999999999999,0.02,1.3399999999999999,"#438f62",10],["taperedCylinder",0,2.21,0,0.49,0.02,1.23,"#62ad6f",10]],"birch":[["taperedCylinder",0,0.04,0,0.12,0.085,2.65,"#e6dec2",8],["box",-0.08,0.35,0.075,0.11,0.07,0.025,"#605e55"],["box",0.08,0.71,0.075,0.11,0.07,0.025,"#605e55"],["box",-0.08,1.0699999999999998,0.075,0.11,0.07,0.025,"#605e55"],["box",0.08,1.4300000000000002,0.075,0.11,0.07,0.025,"#605e55"],["box",-0.08,1.79,0.075,0.11,0.07,0.025,"#605e55"],["box",0.08,2.15,0.075,0.11,0.07,0.025,"#605e55"],["smoothRod",[0,1.4,0],[-0.35,2.05,0],0.055,"#e5dcc2",6],["ellipsoid",-0.35,2.5,0,0.48,0.69,0.48,"#a8cc69",10,6],["smoothRod",[0,1.4,0],[0.38,2.1999999999999997,0.12],0.055,"#e5dcc2",6],["ellipsoid",0.38,2.65,0.12,0.48,0.69,0.48,"#a8cc69",10,6],["smoothRod",[0,1.4,0],[0,2.5,-0.22],0.055,"#e5dcc2",6],["ellipsoid",0,2.95,-0.22,0.48,0.69,0.48,"#a8cc69",10,6]],"maple":[["taperedCylinder",0,0.04,0,0.17,0.11,1.35,"#94684a",10],["ellipsoid",0,2,0,0.61,0.6,0.58,"#d9703c",10,6],["ellipsoid",-0.42,1.72,0.1,0.61,0.6,0.58,"#ea9149",10,6],["ellipsoid",0.38,1.9,-0.12,0.61,0.6,0.58,"#e8ac4c",10,6],["ellipsoid",0,2.36,0.1,0.61,0.6,0.58,"#f1b951",10,6]],"palm":[["smoothRod",[0,0.04,0],[0.18,2.8,-0.13],0.12,"#b49064",8],["tri",[0.18,2.85,-0.13],[1,2.58,0.09],[1.18,2.18,-0.13],"#418c65"],["tri",[0.18,2.85,-0.13],[1.18,2.18,-0.13],[1,2.58,-0.35],"#75b879"],["tri",[0.18,2.85,-0.13],[0.6042640687119285,2.58,0.6053910524340094],[0.8871067811865476,2.18,0.5771067811865475],"#418c65"],["tri",[0.18,2.85,-0.13],[0.8871067811865476,2.18,0.5771067811865475],[0.9153910524340094,2.58,0.29426406871192845],"#75b879"],["tri",[0.18,2.85,-0.13],[-0.03999999999999995,2.58,0.69],[0.18000000000000005,2.18,0.87],"#418c65"],["tri",[0.18,2.85,-0.13],[0.18000000000000005,2.18,0.87],[0.4,2.58,0.69],"#75b879"],["tri",[0.18,2.85,-0.13],[-0.5553910524340093,2.58,0.29426406871192856],[-0.5271067811865475,2.18,0.5771067811865476],"#418c65"],["tri",[0.18,2.85,-0.13],[-0.5271067811865475,2.18,0.5771067811865476],[-0.24426406871192846,2.58,0.6053910524340095],"#75b879"],["tri",[0.18,2.85,-0.13],[-0.6399999999999999,2.58,-0.34999999999999987],[-0.8200000000000001,2.18,-0.1299999999999999],"#418c65"],["tri",[0.18,2.85,-0.13],[-0.8200000000000001,2.18,-0.1299999999999999],[-0.6399999999999999,2.58,0.09000000000000011],"#75b879"],["tri",[0.18,2.85,-0.13],[-0.2442640687119286,2.58,-0.8653910524340094],[-0.5271067811865477,2.18,-0.8371067811865475],"#418c65"],["tri",[0.18,2.85,-0.13],[-0.5271067811865477,2.18,-0.8371067811865475],[-0.5553910524340094,2.58,-0.5542640687119285],"#75b879"],["tri",[0.18,2.85,-0.13],[0.39999999999999986,2.58,-0.95],[0.1799999999999998,2.18,-1.13],"#418c65"],["tri",[0.18,2.85,-0.13],[0.1799999999999998,2.18,-1.13],[-0.04000000000000015,2.58,-0.95],"#75b879"],["tri",[0.18,2.85,-0.13],[0.9153910524340092,2.58,-0.5542640687119286],[0.8871067811865474,2.18,-0.8371067811865477],"#418c65"],["tri",[0.18,2.85,-0.13],[0.8871067811865474,2.18,-0.8371067811865477],[0.6042640687119283,2.58,-0.8653910524340095],"#75b879"],["ellipsoid",0.18,2.84,-0.13,0.22,0.18,0.22,"#558e53",10,6]],"generic":[["surface","tree","foliage"],["taperedCylinder",0,0.02,0,0.12,0.09,0.95,"wood",8],["ellipsoid",0,1.45,0,0.69,0.86,0.68,["tree","foliage"],null,null],["ellipsoid",-0.32,1.22,0.18,0.49,0.53,0.45,"tree2",null,null]]};
for(const [id,slug] of [["tree","shade-tree"],["pine","pine-tree"],["birch","birch-tree"],["maple","autumn-maple"],["palm","palm-tree"]]){
 const folder='assets/buildings/scenery/trees/'+slug+'/';
 const def=require(path.join(dir,folder,'definition.js'));
 assert.strictEqual(definitions.garden.find(d=>d.id===id),def);
 assert.equal(def.catalogueGroup,'trees');
 assert.equal(typeof require(path.join(dir,folder,'model.js')).build,'function');
 for(const [local,consumer] of [['definition','assets/definitions/scenery.js'],['model','assets/models/trees.js']]){
  const i=urls.findIndex(u=>u.startsWith(folder+local+'.js?'));
  assert(i>=0&&urls.findIndex(u=>u.startsWith(consumer+'?'))>i);
  assert(sw.includes("'"+urls[i]+"'"));
 }
 assert.equal(JSON.stringify(probe(models,id,0,0,1)),JSON.stringify(baseline[id]));
 for(const rot of [0,1,2,3]){
  const mesh=capture({b:{id,x:8,z:8,rot},level:1,smooth:true});
  assert(mesh.verts.length>0&&mesh.verts.every(Number.isFinite));
 }
}
assert.equal(JSON.stringify(probe(models,'generic',0,0,1)),JSON.stringify(baseline.generic));
assert.deepEqual(definitions.garden.filter(d=>d.catalogueGroup==='trees').map(d=>d.id),['tree','pine','birch','maple','palm']);
console.log('Tree scenery local definitions, model dispatch, loader order and finite CPU geometry passed.');
