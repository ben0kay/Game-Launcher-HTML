'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const P=require('../games/gpt-theme-park/debug/performance.js'),H=require('../games/gpt-theme-park/rendering/shadows.js');
const scene=fs.readFileSync(path.join(__dirname,'../games/gpt-theme-park/rendering/scene.js'),'utf8');
const call=scene.match(/shadowPass\.drawContact\([^\n]+?\);/)[0];
const dispatch=new Function('shadowPass','ownedKey','sunPass','graphics','contact','lighting','revision','builds','parcels','diag','guests','mesh','pose',call);
const guests=[{id:1,x:2,z:3}],builds=[{id:'tree'}],parcels=[];
let dynamicUploads=0,staticRebuilds=0,releases=0;const draws=[];
const gl=new Proxy({DYNAMIC_DRAW:1},{get:(o,k)=>o[k]??(()=>{})});
const shadowPass=H.create(gl,{uContact:'contact'},true,{
 replace(_mesh,fn){fn();return {buffer:'static'}},
 upload(fn,existing){dynamicUploads++;fn();return existing??{buffer:'people'}},
 releaseBuffer(){releases++},
 staticContact(){staticRebuilds++},guestContact(){},boundary(){}
});
function render(diag,night){draws.length=0;dispatch(shadowPass,'owned',false,{contactStrength:.75},2,{night},1,builds,parcels,diag,guests,m=>{if(m)draws.push(m.buffer)},g=>g);}
for(const night of [0,1])for(const diag of [undefined,P.freshFlags(),{shadows:false},{}]){
 render(diag,night);assert.equal(dynamicUploads,0);assert.deepEqual(draws,['static']);
}
assert.equal(staticRebuilds,1);
render({shadows:true},0);assert.equal(dynamicUploads,1);assert.deepEqual(draws,['people','static']);
render(P.freshFlags(),0);assert.equal(dynamicUploads,1);assert.equal(releases,1);assert.deepEqual(draws,['static']);
assert.equal(staticRebuilds,1);
console.log('Visitor shadows disabled by default on desktop and non-debug/mobile; optional debug comparison, buffer release and world contact parity passed.');
