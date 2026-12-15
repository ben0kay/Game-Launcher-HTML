'use strict';
const assert=require('node:assert/strict');
const Max=require('../games/gpt-theme-park/ui/hud/insight-maximize.js');
function node(id=''){
 const classes=new Set(),attrs={};
 return {id,hidden:false,inert:false,children:[],classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),toggle:(k,v)=>v?classes.add(k):classes.delete(k),contains:k=>classes.has(k)},setAttribute:(k,v)=>attrs[k]=v,attrs,focus(){this.focused=true},append(...nodes){this.children.push(...nodes)}};
}
function panel(name){
 const p=node(name+'-window'),close=node(),heading={textContent:name};
 close.before=actions=>p.actions=actions;
 p.querySelector=s=>s==='h2'?heading:close;
 return p;
}
const finance=panel('finance'),staff=panel('staff'),controls=node(),toolbar=node(),footer=node(),rail=node(),parent=node();
staff.hidden=true;footer.inert=true;
parent.children=[toolbar,rail,footer];rail.parentElement=parent;rail.children=[controls,finance,staff];
const nodes={'finance-window':finance,'staff-window':staff};let changes=0;
const m=Max.create({$:id=>nodes[id],doc:{createElement:()=>node()},rail,names:['finance','staff'],onChange:()=>changes++});
const b=finance.actions.children[0];
assert.equal(b.attrs['aria-pressed'],'false');
assert.equal(m.maximize('staff'),false);
b.onclick();assert.equal(m.active,'finance');assert.equal(b.attrs['aria-pressed'],'true');
assert(rail.classList.contains('insight-expanded')&&finance.classList.contains('insight-maximized'));
assert(toolbar.inert&&controls.inert&&staff.inert&&!finance.inert);
b.onclick();assert.equal(m.active,null);assert(!toolbar.inert&&!controls.inert&&!staff.inert&&footer.inert);
assert.equal(b.attrs['aria-pressed'],'false');assert(!rail.classList.contains('insight-expanded'));
staff.hidden=false;finance.hidden=true;assert(m.maximize('staff'));assert(m.restore(false));assert.equal(changes,4);
console.log('Theme park insight maximize: shared controls, visibility, focus, inert restoration and lifecycle.');

const modal=node('research-dialog'),toggle=node();const events={};modal.addEventListener=(k,fn)=>events[k]=fn;
let modalChanges=0;const dialogMax=Max.connectDialog({dialog:modal,button:toggle,title:'Research',onChange:()=>modalChanges++});
assert.equal(toggle.attrs['aria-pressed'],'false');toggle.onclick();assert(dialogMax.active&&modal.classList.contains('insight-dialog-maximized'));
assert.equal(toggle.attrs['aria-label'],'Restore Research');events.close();assert(!dialogMax.active&&!modal.classList.contains('insight-dialog-maximized'));assert.equal(modalChanges,2);
