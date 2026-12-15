'use strict';
const assert=require('node:assert/strict');
const {createCatalogueGlow}=require('../games/gpt-theme-park/ui/progression/research-panel.js');
function button(){
 const calls=[];
 return {calls,animate(frames,options){
  const a={frames,options,currentTime:0,cancelled:false,cancel(){this.cancelled=true}};
  calls.push(a);return a;
 }};
}
const main=button(),shops=button(),tab=button(),other=button();
const root={querySelector:s=>s==='[data-cat="rides"]'?main:s==='[data-cat="shops"]'?shops:null,
 querySelectorAll:()=>[main,shops,tab,other]};
let time=0,motion=true;
const controller=createCatalogueGlow({catalogue:{
 rides:{ids:['wheel','drop'],groups:[{key:'gentle',ids:['wheel']},{key:'thrill',ids:['drop']}]},
 shops:{ids:['cake']}
},hidden:(park,id)=>!park.includes(id),root,now:()=>time,motion:()=>motion});
controller.notify([],['wheel']);
assert.equal(main.calls.length,1);
assert.equal(main.calls[0].options.iterations,3);
assert.equal(shops.calls.length,0);
time=10000;
controller.group('rides','thrill',other);
assert.equal(other.calls.length,0);
controller.group('rides','gentle',tab);
assert.equal(tab.calls[0].currentTime,0);
time+=1500;
const rebuilt=button();controller.group('rides','gentle',rebuilt);
assert.equal(rebuilt.calls[0].currentTime,1500);
time+=3000;
controller.group('rides','gentle',button());
controller.group('rides','gentle',tab);
assert.equal(tab.calls.length,1);
controller.notify(['wheel'],['wheel']);
assert.equal(main.calls.length,1);
motion=false;
controller.notify(['wheel'],['wheel','drop','cake']);
assert.equal(main.calls.length,2);
assert.equal(main.calls[0].cancelled,true);
assert.equal(main.calls[1].options.duration,4200);
assert.equal(shops.calls.length,1);
controller.reset();
assert.equal(main.calls[1].cancelled,true);
controller.group('rides','thrill',other);
assert.equal(other.calls.length,0);
console.log('GPT Theme Park catalogue discovery glow checks passed');
