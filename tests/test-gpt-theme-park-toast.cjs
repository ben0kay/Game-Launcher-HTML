'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const game=path.join(__dirname,'../games/gpt-theme-park');
const source=fs.readFileSync(path.join(game,'app.js'),'utf8');
const css=fs.readFileSync(path.join(game,'ui/styles/navy.css'),'utf8');
const shell=fs.readFileSync(path.join(game,'index.html'),'utf8');
const worker=fs.readFileSync(path.join(game,'park-sw.js'),'utf8');
// Exercise the actual app functions with controlled HUD geometry and a fake timer.
const match=source.match(/ function layoutToast\(\)\{[\s\S]*?\n \}\n function toast\(text\)\{[^\n]+\}/);
assert(match,'shared notification functions');
let stats={bottom:54,height:50},clock={bottom:126},reads=0,writes=0,timers=[],clears=[];
const props=new Map(),notice={hidden:true,style:{getPropertyValue:k=>props.get(k),setProperty(k,v){writes++;props.set(k,v);}}};
const doc={querySelector(s){return {getBoundingClientRect(){reads++;return s==='.stats'?stats:clock;}};}};
const phone={matches:false};
const controller=new Function('$','document','phone','setTimeout','clearTimeout',
 'let inPark=true,toastTimer=0;'+match[0]+';return {toast,layoutToast,park(value){inPark=value;}};')(
 id=>notice,doc,phone,(fn,ms)=>{timers.push({fn,ms});return timers.length;},id=>clears.push(id));
controller.layoutToast();assert.equal(reads,0,'hidden toast does not measure');
controller.toast('Assigned');assert.equal(notice.textContent,'Assigned');assert.equal(notice.hidden,false);
assert.equal(props.get('--park-toast-top'),'62px');assert.equal(timers[0].ms,3000);
controller.layoutToast();assert.equal(writes,1,'unchanged geometry does not rewrite style');
stats={bottom:68.2,height:60};controller.layoutToast();assert.equal(props.get('--park-toast-top'),'77px');
phone.matches=true;controller.toast('New action');assert.equal(props.get('--park-toast-top'),'138px');
assert.equal(clears.at(-1),1,'new message replaces previous timeout');assert.equal(timers.at(-1).ms,3000);
timers.at(-1).fn();assert.equal(notice.hidden,true);
controller.park(false);const oldReads=reads;controller.toast('Menu message');assert.equal(reads,oldReads,'menu does not measure hidden park HUD');
assert.equal((shell.match(/id="toast"/g)||[]).length,1);
assert(css.includes('body.park-active #toast{top:var(--park-toast-top,64px);bottom:auto}'));
assert(css.includes('border-radius:18px'));
assert(shell.includes('ui/styles/navy.css?v=88')&&worker.includes('ui/styles/navy.css?v=88'));
assert(shell.includes('app.js?v=284')&&worker.includes('app.js?v=284'));
console.log('Park toast anchor, mobile clearance, replacement timer and cache checks passed.');
