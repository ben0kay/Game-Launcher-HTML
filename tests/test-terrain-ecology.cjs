const assert=require('node:assert/strict'),C=require('../creation/terrain-core.js'),G=require('../creation/terrain-geography.js'),M=require('../creation/terrain-edits.js'),E=require('../creation/terrain-environment.js'),P=require('../creation/terrain-project.js'),N=require('../creation/nexus-terrain-loader.js');const s={...C.DEFAULTS,resolution:128,world:16000,climateStrength:100,temperature:10,temperatureGradient:30,season:3,forestCoverage:85,treeMix:3,shrubs:100,rocks:100,grass:100,flowers:100,wetlands:100,moisture:80,customGrass:'#779933'};const make=()=>E.prepare(M.apply(G.apply(C.generate(s)),[],[]));const a=make(),b=make();assert.deepEqual(a.environment,b.environment);assert(a.environment.props.length<=40000);assert(a.environment.props.some(p=>p.type==='rock'));assert(a.environment.props.some(p=>p.type==='shrub'));assert(a.environment.temperature.every(x=>x>=-35&&x<=45));assert(a.environment.moisture.every(x=>x>=0&&x<=1));assert(C.climateAt(a,.5,.9,0).temperature>C.climateAt(a,.5,.1,0).temperature);assert.equal(E.climateMap(a,'temperature').pixels.length,128*128*4);assert.equal(E.climateMap(a,'moisture').pixels.length,128*128*4);const mesh=E.buildScene(a).vegetation;assert(mesh.positions.length/3<=65535);assert(mesh.indices.every(i=>i<mesh.positions.length/3));const p=P.project(a,{edits:[],landmarks:[]},'Climate'),t=P.parse(JSON.parse(JSON.stringify(p))).terrain;assert.deepEqual(t.environment.props,a.environment.props);assert.deepEqual(t.environment.temperature,a.environment.temperature);assert.deepEqual(t.environment.moisture,a.environment.moisture);assert(Number.isFinite(N.climateAt(t,.5,.5).temperature));assert.equal(C.sanitize({customGrass:'bad'}).customGrass,'');console.log('Climate maps, seeded ecology, geometry budgets and portable climate fields passed');
const makeForest=(id,extra={})=>E.prepare(M.apply(G.apply(C.generate({...C.DEFAULTS,...C.ecologySettings(id),resolution:128,world:2000,water:0,forest:100,forestCoverage:70,shrubs:0,rocks:0,grass:0,flowers:0,...extra})),[],[]));
const boreal=makeForest('boreal'),temperate=makeForest('temperate'),bs=E.forestStats(boreal),ts=E.forestStats(temperate);
assert(bs.species.pine+bs.species.spruce>bs.species.oak&&bs.species.pine+bs.species.spruce>0);
assert(ts.species.oak>ts.species.pine&&ts.species.oak>0);
assert.equal(bs.classes[2]+bs.classes[3],Math.round(bs.classes.slice(1).reduce((a,b)=>a+b,0)*.7));
assert.equal(bs.classes[3],Math.round((bs.classes[2]+bs.classes[3])*.55));
assert(bs.trees[3]/bs.classes[3]>bs.trees[2]/bs.classes[2]);
assert.deepEqual(boreal.environment,makeForest('boreal').environment);
const empty=makeForest('mixed',{forestCoverage:0});assert(!empty.environment.props.some(p=>p.type==='tree'));
const custom=makeForest('mixed',{treeMode:1,pineWeight:0,spruceWeight:0,oakWeight:0,birchWeight:100});assert(custom.environment.props.some(p=>p.species==='birch'));assert(custom.environment.props.every(p=>p.type!=='tree'||p.species==='birch'));
for(const p of boreal.environment.props){assert(E.eligible(boreal,E.describe(boreal,p.u,p.v),p.u,p.v));assert.equal(E.forestAt(boreal,p.u,p.v),p.forestClass)}
const rt=P.parse(JSON.parse(JSON.stringify(P.project(boreal,{edits:[],landmarks:[]},'Forest')))).terrain;assert.deepEqual(rt.environment.forestMask,boreal.environment.forestMask);assert.deepEqual(rt.environment.props,boreal.environment.props);assert.equal(N.forestAt(rt,.5,.5),E.forestAt(boreal,.5,.5));assert.equal(E.forestMap(boreal).pixels.length,128*128*4);
const legacy=P.project(boreal,{edits:[],landmarks:[]},'Legacy');delete legacy.terrain.environment.forestMask;assert.equal(N.forestAt(P.parse(legacy).terrain,.5,.5),null);assert.equal(C.sanitize({treeMix:3}).birchWeight,100);
console.log('Forest presets, ranked coverage, density, species, exclusion, determinism and compatibility passed');

const scatterOpts={forestCoverage:0,forest:0,scatter:100,scatterSpacing:40,scatterMode:1,scatterPine:0,scatterSpruce:0,scatterOak:0,scatterBirch:100};
const scatter=makeForest('mixed',scatterOpts);
assert(scatter.environment.props.length>0);
assert(scatter.environment.props.every(p=>p.type==='tree'&&p.species==='birch'&&p.forestClass===1&&p.group));
assert.deepEqual(scatter.environment,makeForest('mixed',scatterOpts).environment);
assert.equal(makeForest('mixed',{...scatterOpts,scatterLink:1}).environment.props.length,0);
const customScatter=makeForest('mixed',{...scatterOpts,treeMode:1,pineWeight:0,spruceWeight:0,oakWeight:0,birchWeight:0,forestCoverage:70});
assert(customScatter.environment.props.length>0&&customScatter.environment.props.every(p=>p.forestClass===1));
const lushOpts={scatter:80,ferns:100,logs:100,longGrass:100,wheat:100,sunflowers:100,forestCoverage:50,previewQuality:1};
const lush=makeForest('mixed',lushOpts),scene=E.buildScene(lush);
assert(lush.environment.props.length>2200&&lush.environment.props.length<=40000);
for(const kind of ['longGrass','fern','log','wheat','sunflower'])assert(lush.environment.props.some(p=>p.type===kind),'missing '+kind);
for(const p of lush.environment.props){const d=E.describe(lush,p.u,p.v);assert(!d.submerged);if(p.type==='tree')assert(E.eligible(lush,d,p.u,p.v));if(['fern','log'].includes(p.type))assert(E.forestAt(lush,p.u,p.v)>=2);if(['wheat','sunflower','longGrass'].includes(p.type))assert(E.forestAt(lush,p.u,p.v)<2)}
assert(scene.chunks.length<=64&&scene.chunks.length>0);for(const c of scene.chunks){assert(c.farCount<=c.nearCount);for(const m of [c.near,c.far].filter(Boolean)){assert(m.positions.length/3<=65535);assert(m.indices.every(i=>i<m.positions.length/3));assert(m.positions.every(Number.isFinite));assert(m.normals.every(Number.isFinite))}}
assert.deepEqual(lush.environment.props,makeForest('mixed',{...lushOpts,previewQuality:0}).environment.props);
const big=makeForest('boreal',{world:16000,previewQuality:0,scatter:40});assert(big.environment.props.length>2200&&big.environment.props.length<=40000);
const restored=P.parse(JSON.parse(JSON.stringify(P.project(lush,{edits:[],landmarks:[]},'Lush')))).terrain;assert.deepEqual(restored.environment.props,lush.environment.props);assert.deepEqual(restored.environment.sceneryInfo,lush.environment.sceneryInfo);
const R=require('../creation/terrain-renderer.js'),identity=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);assert(R.chunkVisible([-.5,-.5,-.5],[.5,.5,.5],identity));assert(!R.chunkVisible([2,0,0],[3,1,1],identity));
console.log('Independent groves, habitat-specific scenery, world budgets, LOD meshes, culling and exact export checks passed');
