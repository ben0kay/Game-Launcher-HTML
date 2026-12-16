'use strict';
const assert=require('node:assert/strict');
const {createCatalogueGlow}=require('../games/gpt-theme-park/ui/progression/research-panel.js');
function button(){
 const calls=[];
 return {calls,isConnected:true,visible:true,checkVisibility(){return this.visible;},animate(frames,options){
  const a={frames,options,currentTime:0,cancelled:false,paused:false,
   cancel(){this.cancelled=true;},pause(){this.paused=true;},play(){this.paused=false;}};
  calls.push(a);return a;
 }};
}
const main=button(),shops=button(),tab=button(),other=button();
let io,mo,visibility,overlay=false,motion=true;
const doc={hidden:false,querySelector:()=>overlay?{}:null,querySelectorAll:()=>[{}],
 addEventListener(_,fn){visibility=fn;},removeEventListener(){visibility=null;},
 defaultView:{
  IntersectionObserver:class{constructor(fn){this.fn=fn;this.targets=new Set();io=this;}
   observe(b){this.targets.add(b);}unobserve(b){this.targets.delete(b);}disconnect(){this.targets.clear();}
   emit(b,ratio){if(this.targets.has(b))this.fn([{target:b,isIntersecting:ratio>0,intersectionRatio:ratio}]);}},
  MutationObserver:class{constructor(fn){this.fn=fn;mo=this;}observe(){}disconnect(){}}
 }};
const root={ownerDocument:doc,querySelector:s=>s==='[data-cat="scenery"]'?main:s==='[data-cat="shops"]'?shops:null};
const controller=createCatalogueGlow({catalogue:{
 scenery:{ids:['grand_fountain','garden'],groups:[{key:'water',ids:['grand_fountain']},{key:'flowers',ids:['garden']}]},
 shops:{ids:['cake']}
},hidden:(park,id)=>!park.includes(id),root,motion:()=>motion});
controller.notify([],['grand_fountain']);
assert.equal(main.calls.length,0,'hidden toolbar does not consume its glow');
io.emit(main,0);assert.equal(main.calls.length,0);
overlay=true;io.emit(main,1);assert.equal(main.calls.length,0,'research notice blocks glow');
overlay=false;mo.fn();assert.equal(main.calls.length,1);
assert.equal(main.calls[0].options.iterations,3);
assert.equal(main.calls[0].currentTime,0);
main.calls[0].currentTime=1200;io.emit(main,0);assert.equal(main.calls[0].paused,true);
io.emit(main,1);assert.equal(main.calls[0].paused,false);
assert.equal(main.calls[0].currentTime,1200);
doc.hidden=true;visibility();assert.equal(main.calls[0].paused,true);
doc.hidden=false;visibility();assert.equal(main.calls[0].paused,false);
main.calls[0].onfinish();io.emit(main,1);assert.equal(main.calls.length,1);
controller.group('scenery','flowers',other);io.emit(other,1);assert.equal(other.calls.length,0);
controller.group('scenery','water',tab);io.emit(tab,.2);assert.equal(tab.calls.length,0,'clipped Water tab waits');
io.emit(tab,1);assert.equal(tab.calls.length,1);assert.equal(tab.calls[0].currentTime,0);
tab.calls[0].currentTime=1500;tab.isConnected=false;
const rebuilt=button();controller.group('scenery','water',rebuilt);io.emit(rebuilt,1);
assert.equal(tab.calls[0].cancelled,true);assert.equal(rebuilt.calls[0].currentTime,1500);
rebuilt.calls[0].onfinish();controller.group('scenery','water',tab);io.emit(tab,1);assert.equal(tab.calls.length,1);
// The asset has its own pending lifetime, independent of finished category/group pulses.
const fountain=button(),garden=button(),duplicate=button();
controller.asset('scenery','garden',garden);io.emit(garden,1);assert.equal(garden.calls.length,0);
controller.asset('favorites','grand_fountain',duplicate);io.emit(duplicate,1);assert.equal(duplicate.calls.length,0);
controller.asset('scenery','grand_fountain',fountain);io.emit(fountain,.2);assert.equal(fountain.calls.length,0);
overlay=true;io.emit(fountain,1);assert.equal(fountain.calls.length,0);
overlay=false;mo.fn();assert.equal(fountain.calls.length,1);
assert.equal(fountain.calls[0].options.iterations,3);
fountain.calls[0].currentTime=1700;io.emit(fountain,0);assert.equal(fountain.calls[0].paused,true);
const replacement=button();controller.asset('scenery','grand_fountain',replacement);io.emit(replacement,1);
assert.equal(fountain.calls[0].cancelled,true);assert.equal(replacement.calls[0].currentTime,1700);
replacement.calls[0].onfinish();controller.asset('scenery','grand_fountain',fountain);io.emit(fountain,1);assert.equal(fountain.calls.length,1);
controller.notify(['grand_fountain'],['grand_fountain']);io.emit(main,1);assert.equal(main.calls.length,1);
motion=false;controller.notify(['grand_fountain'],['grand_fountain','garden','cake']);
io.emit(main,1);io.emit(shops,1);assert.equal(main.calls.length,2);
assert.equal(main.calls[1].options.duration,4200);assert.equal(shops.calls.length,1);
const cake=button();controller.asset('shops','cake',cake);io.emit(cake,1);
assert.equal(cake.calls[0].options.duration,4200,'reduced motion asset tint');
controller.reset();assert.equal(main.calls[1].cancelled,true);assert.equal(cake.calls[0].cancelled,true);
controller.asset('scenery','garden',garden);io.emit(garden,1);assert.equal(garden.calls.length,0,'reset clears pending asset');
controller.group('scenery','flowers',other);io.emit(other,1);assert.equal(other.calls.length,0);
assert.equal(io.targets.size,0);assert.equal(visibility,null);
console.log('GPT Theme Park visible catalogue discovery glow checks passed');
