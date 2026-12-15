'use strict';
const assert=require('node:assert/strict'),Viewer=require('../games/gpt-theme-park/ui/codex/asset-viewer.js');
function exercise(failure=false){
 class Element{
  constructor(tag){this.tag=tag;this.children=[];this.listeners={};this.attrs={};this.classList={add(){}};this.hidden=false;}
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(...nodes){this.children=nodes;}
  setAttribute(k,v){this.attrs[k]=v;}
  addEventListener(k,fn){(this.listeners[k]??=[]).push(fn);}
  emit(k,event={}){for(const fn of this.listeners[k]??[])fn({preventDefault(){},stopPropagation(){},...event});}
  showModal(){this.open=true;}
  close(){this.open=false;this.emit('close');}
  remove(){this.removed=true;}
  focus(){}
  setPointerCapture(){}
  getBoundingClientRect(){return {width:size,height:800};}
 }
 let size=400,seq=0,clock=0,captures=0,uploads=0,disposed=0,draws=[],pending=new Map();
 const doc=new Element('document'),guide=new Element('guide');guide.open=true;doc.body=new Element('body');doc.createElement=t=>new Element(t);
 const view=new Element('window');view.devicePixelRatio=3;view.requestAnimationFrame=fn=>{pending.set(++seq,fn);return seq;};view.cancelAnimationFrame=id=>pending.delete(id);
 const tick=(dt=16)=>{clock+=dt;const entries=[...pending.values()];pending.clear();for(const fn of entries)fn(clock);};
 const renderer={camera:(yaw=.58,pitch=.65,zoom=1)=>({yaw,pitch,zoom}),create:()=>({
  setDetail(){uploads++;return true;},draw(...args){draws.push(args);return !failure||!args[4];},dispose(){disposed++;}
 })};
 const viewer=Viewer.create({document:doc,view,guide,model:{items:{asset:{name:'Test',w:2,h:2,cost:5}}},preview:{capture:()=>[],hasImmersive:()=>true,captureImmersive(){captures++;return {animated:true};}},allowed:()=>true,renderer});
 assert.equal(viewer.open('asset'),true);assert.equal(captures,0);tick();assert.equal(pending.size,0);
 const dialog=doc.body.children[0],[head,viewport,toolbar]=dialog.children,canvas=viewport.children[0],mode=toolbar.children[7],play=toolbar.children[8];
 assert.equal(play.hidden,true);mode.emit('click');assert.equal(captures,1);assert.equal(uploads,1);tick();
 if(failure){assert.equal(disposed,1);assert.equal(toolbar.hidden,true);assert.equal(pending.size,0);viewer.close();assert.equal(disposed,1);return;}
 assert.equal(draws.at(-1)[4],true);assert.equal(draws.at(-1)[5],null);
 assert.equal(mode.attrs['aria-label'],'Show standard model');assert.equal(play.hidden,false);
 play.emit('click');tick();tick();assert.equal(pending.size,1);assert.ok(draws.at(-1)[5]>0);
 // Touch orbit and pinch while animating keep one RAF; switching modes retains camera.
 canvas.emit('pointerdown',{button:0,pointerId:1,clientX:20,clientY:30});
 canvas.emit('pointermove',{pointerId:1,clientX:60,clientY:30});
 canvas.emit('pointerdown',{button:0,pointerId:2,clientX:100,clientY:30});
 canvas.emit('pointermove',{pointerId:2,clientX:140,clientY:30});tick();
 const camera=draws.at(-1)[0];assert.ok(camera.zoom>1&&camera.yaw!==.58);
 doc.hidden=true;doc.emit('visibilitychange');assert.equal(pending.size,0);const before=draws.length;tick(5000);assert.equal(draws.length,before);
 doc.hidden=false;doc.emit('visibilitychange');tick();assert.equal(pending.size,1);assert.equal(draws.at(-1)[0],camera);
 size=0;tick();assert.equal(pending.size,0);size=400;view.emit('resize');tick();assert.equal(pending.size,1);
 play.emit('click');tick();assert.equal(pending.size,0);assert.equal(draws.at(-1)[5],null);
 mode.emit('click');tick();assert.equal(draws.at(-1)[4],false);assert.equal(draws.at(-1)[0],camera);
 mode.emit('click');tick();assert.equal(captures,1);assert.equal(uploads,1);
 play.emit('click');tick();viewer.close();assert.equal(pending.size,0);assert.equal(disposed,1);assert.equal(viewer.active,false);
}
exercise();exercise(true);
console.log('Immersive viewer lifecycle: opt-in, touch orbit/pinch, mode reuse, visibility, resize, stop/close and draw failure passed.');
