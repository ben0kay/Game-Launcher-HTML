'use strict';
const assert=require('node:assert/strict'),H=require('../games/gpt-theme-park/ui/inspectors/asset-hover.js');
const A={id:'tree'},B={id:'bench'};let enabled=true,world=true,clock=0,id=0,timers=new Map(),changes=[],hits=0;
const h=H.create({resolve:p=>{hits++;return p.x<50?A:B},allowed:()=>enabled,overWorld:()=>world,change:b=>changes.push(b),schedule(fn,ms){timers.set(++id,{fn,at:clock+ms});return id},cancel(i){timers.delete(i)}});
function advance(ms){clock+=ms;for(const [i,t] of timers)if(t.at<=clock){timers.delete(i);t.fn()}}
h.move({x:10,y:10});advance(499);assert.equal(h.target,null);h.move({x:12,y:10});advance(1);assert.equal(h.target,A);assert.equal(hits,1);
h.move({x:25,y:10});assert.equal(h.target,A);h.move({x:70,y:10});assert.equal(h.target,null);advance(500);assert.equal(h.target,B);
enabled=false;h.validate();assert.equal(h.target,null);enabled=true;
h.move({x:10,y:10});h.clear();advance(500);assert.equal(h.target,null);
world=false;h.move({x:10,y:10});advance(500);assert.equal(h.target,null);world=true;
h.move({x:10,y:10});advance(300);h.move({x:30,y:10});advance(200);assert.equal(h.target,null);advance(300);assert.equal(h.target,A);h.clear();assert.equal(timers.size,0);
const O=require('../games/gpt-theme-park/rendering/overlays.js'),M=require('../games/gpt-theme-park/model.js');let calls=[];
const overlay=O.create({box:(...args)=>calls.push(args)},M,{});
overlay.selectOutline({id:'tree',x:10,z:10,rot:0});const selected=calls;calls=[];overlay.selectOutline({id:'tree',x:10,z:10,rot:0},true);assert.equal(calls.length,selected.length);assert(calls[0][5]<selected[0][5]);assert.notEqual(calls[0][6],selected[0][6]);
console.log('Asset hover: dwell, cancellation, same-target movement and shared outline passed.');
