'use strict';
const assert=require('node:assert/strict'),L=require('../games/gpt-theme-park/ui/progression/locked-cards.js');
const label=s=>s.split(':')[1],tree=L.requirementTree({all:['milestone:visitors',{any:['research:ride','blueprint:wheel']}]},label,{completedResearch:['wheel']});
assert.equal(tree.type,'All of these');assert.equal(tree.children[0].type,'Milestone required');
assert.equal(tree.children[1].type,'Any one of these');assert.equal(tree.children[1].children[0].type,'Research required');
assert.equal(tree.children[1].children[1].type,'Blueprint purchase required');
assert.equal(L.requirementTree('blueprint:wheel',label).type,'Research & blueprint required');
const handlers={};
function node(tag){return {tag,children:[],attrs:{},style:{},classList:{add(c){this.value=c}},isConnected:true,offsetWidth:250,offsetHeight:140,
 append(...v){this.children.push(...v)},replaceChildren(...v){this.children=v},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k];if(k==='title')delete this.title},
 addEventListener(k,v){this[k]=v},matches(){return true},getBoundingClientRect(){return {left:5,top:200,bottom:240,width:100}}}}
const doc={body:node('body'),createElement:node,documentElement:{clientWidth:320,clientHeight:500},addEventListener(k,v){handlers[k]=v},defaultView:{addEventListener(){}}};
const cards=L.create(doc),row=node('button'),art=node('img'),text=node('div');row.title='native';
const opts={name:'Wheel',subtitle:'$100',labels:'Ride',rule:{all:['milestone:visitors','blueprint:wheel']},view:{label,describe:()=> 'visitors and wheel'},progress:{completedResearch:['wheel']}};
const wrapper=cards.decorate(row,art,text,opts);assert.equal(wrapper.children[0],art);assert.equal(wrapper.children[1].className,'asset-lock-padlock');assert.equal(row.title,undefined);assert.equal(text.children[0].textContent,'LOCKED');
row.pointerenter({pointerType:'touch'});assert.equal(doc.body.children.length,0);
row.pointerenter({pointerType:'mouse'});const tip=doc.body.children[0];assert(!tip.hidden);assert.equal(tip.attrs.role,'tooltip');assert.equal(row.attrs['aria-describedby'],tip.id);assert.equal(tip.style.left,'8px');assert.equal(tip.style.top,'52px');assert.equal(tip.children[1].children[0].textContent,'All of these');
row.pointerleave();assert(tip.hidden);row.focus();assert(!tip.hidden);row.blur();assert(tip.hidden);
row.focus();handlers.keydown({key:'Escape'});assert(tip.hidden);
const second=node('button');cards.decorate(second,node('svg'),node('div'),opts);second.focus();assert.equal(doc.body.children.length,1);assert(!tip.hidden);second.click();assert(tip.hidden);
console.log('Locked asset cards: typed nested requirements, shared tooltip, hover/focus, touch exclusion and dismissal passed.');

let opened=0;const secret=cards.secret(()=>opened++);
assert.equal(secret.attrs['aria-label'],'Locked · Discover through research');assert.equal(secret.children.length,1);
assert.equal(secret.children[0].className,'asset-secret-emblem');assert.equal(secret.children[0].children[0].className,'asset-lock-padlock');secret.click();assert.equal(opened,1);
