'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const T=require('../core/tabs.js'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const h=read('dev-options.html'),j=read('core/dev-options.js');
const matches=[...h.matchAll(/role="tab" id="([^"]+)" aria-controls="([^"]+)"/g)];assert.equal(matches.length,5);
for(const [,tab,panel] of matches)assert(h.includes('id="'+panel+'" role="tabpanel" aria-labelledby="'+tab+'"'));
assert(h.indexOf('core/tabs.js?v=1')<h.indexOf('core/dev-options.js?v=4'));assert(j.includes('form.hidden=!form.contains(active)'));
const form=h.slice(h.indexOf('<form id="appearance-form"'),h.indexOf('</form>'));for(const id of ['appearance-panel','layout-panel','preview-panel','appearance-status','reset-appearance'])assert(form.includes('id="'+id+'"'));
assert(!form.includes('id="settings-panel"'));assert(!form.includes('id="performance-panel"'));
new vm.Script(j);
const panels=matches.map(([,tab,id])=>({id,hidden:true})),tabs=panels.map(p=>({attrs:{'aria-controls':p.id},events:{},getAttribute(k){return this.attrs[k]},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this.events[k]=f},focus(){this.focused=true}}));
const list={hidden:true,ownerDocument:{getElementById:id=>panels.find(p=>p.id===id)},querySelectorAll:()=>tabs};
let last;const control=T.connect(list,{onChange:p=>last=p.id});
function check(i){assert.equal(control.active,i);assert.equal(last,panels[i].id);assert.equal(list.hidden,false);panels.forEach((p,n)=>{assert.equal(p.hidden,n!==i);assert.equal(tabs[n].attrs['aria-selected'],String(n===i));assert.equal(tabs[n].tabIndex,n===i?0:-1)})}
check(0);tabs[3].events.click();check(3);let prevented=false;tabs[3].events.keydown({key:'ArrowRight',preventDefault(){prevented=true}});assert(prevented&&tabs[4].focused);check(4);tabs[4].events.keydown({key:'ArrowRight',preventDefault(){}});check(0);tabs[0].events.keydown({key:'End',preventDefault(){}});check(4);tabs[4].events.keydown({key:'Home',preventDefault(){}});check(0);assert.equal(control.select(99),false);check(0);
assert.throws(()=>T.connect({...list,ownerDocument:{getElementById:()=>null}}));
console.log('Dev Options five tab panels, shared form, accessible selection, keyboard wrapping and script order verified');
