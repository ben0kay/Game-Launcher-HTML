'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../games/gpt-theme-park'),read=n=>fs.readFileSync(path.join(dir,n),'utf8');
const C=require(path.join(dir,'rendering/crowd.js')),P=require(path.join(dir,'debug/performance.js'));
const scene=read('rendering/scene.js'),start=scene.indexOf(' const autoUltra='),end=scene.indexOf(' if(!gpu&&gpuActive)',start);
assert(start>=0&&end>start);
const select=new Function('ParkCrowdRenderer','let automaticOverviewCrowd=false,overviewCrowd=false;return (zoom,diag={},capturing=false,perspective=false)=>{const getZoomPercent=()=>zoom;'+scene.slice(start,end)+'return {ultra,automaticOverviewCrowd,overviewCrowd};}')(C);
assert.equal(P.freshFlags().force2DCrowd,false);
assert.equal(select(100).ultra,false);
assert.equal(select(100,{force2DCrowd:true,characterLOD:false,astraOptimization:false}).ultra,true);
assert.equal(select(5,{force2DCrowd:true}).automaticOverviewCrowd,false);
assert.equal(select(5).ultra,false);
assert.equal(select(4).ultra,true);
assert.equal(select(5,{force2DCrowd:true}).automaticOverviewCrowd,true);
assert.equal(select(5,{force2DCrowd:true},true).ultra,false);
assert.equal(select(5).ultra,true);
assert.equal(select(6).ultra,false);
assert.equal(select(100,{force2DCrowd:true},false,true).ultra,false);
assert.equal(select(4,{characterLOD:false}).ultra,false);
assert(scene.includes('const lod=diag?.characterLOD===false&&!ultra?null:'));
assert(scene.includes('billboard:ultra?view.crowdBillboard(height):null'));
assert(scene.includes("if(guests.length&&diag?.crowd!==false)"));
assert(scene.includes('if(gpu&&!ultra)'));
const html=read('index.html'),sw=read('park-sw.js');
for(const p of ['rendering/scene.js','debug/performance.js']){
 const url=html.match(new RegExp(p.replaceAll('.','\\.')+'\\?v=\\d+'))[0];assert(sw.includes("'"+url+"'"));
}
console.log('Force 2D crowd: default off, independent override, automatic hysteresis restoration, perspective/CCTV exclusions and cache URLs passed.');
