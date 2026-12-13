'use strict';
const assert=require('node:assert/strict'),root='../games/gpt-theme-park/';
const T=require(root+'simulation/visitors/thought-definitions.js').thoughts,I=require(root+'ui/visitors/visitor-icons.js'),M=require(root+'simulation/visitors/memories.js');
for(const thought of Object.values(T))if(thought.overhead){assert(I.art[thought.art]);assert(['positive','need','negative'].includes(thought.tone))}
assert.notEqual(T.enjoyed.art,T.mealEnjoyed.art);assert.notEqual(T.mealEnjoyed.art,T.refreshed.art);assert.notEqual(T.hungry.art,T.fed.art);assert.notEqual(T.queueFull.art,T.unhappy.art);
const g={visitTime:12};
M.record(g,{kind:'service',subject:'Restaurant',thoughtId:'mealEnjoyed'});
assert.equal(I.experienceInfo(M.recent(g)[0]),T.mealEnjoyed);
M.record(g,{kind:'service',subject:'Lemonade',thoughtId:'refreshed'});
assert.equal(I.experienceInfo(M.recent(g)[0]),T.refreshed);
assert.equal(I.experienceInfo({kind:'ride'}),T.enjoyed);
assert.notEqual(I.experienceInfo({kind:'queueAbandoned'}).art,T.unhappy.art);
let creations=0;function node(){return {dataset:{},attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v},append(n){this.children.push(n)},replaceChildren(...n){this.children=n}}}
const doc={createElement:()=>node(),createElementNS:()=>{creations++;return node()}};
const bubble=node(),guide=node();I.paint(bubble,T.enjoyed,doc);I.paint(guide,T.enjoyed,doc);
assert.deepEqual(bubble.children,guide.children);const count=creations;I.paint(bubble,T.enjoyed,doc);assert.equal(creations,count);
I.paint(bubble,T.mealEnjoyed,doc);assert.notDeepEqual(bubble.children,guide.children);
const label=node();I.thoughtLabel(label,T.queue,doc);assert.equal(label.children.length,1);assert.equal(label.children[0].textContent,T.queue.label);
I.thoughtLabel(label,T.enjoyed,doc);assert.equal(label.children.length,2);
console.log('Shared visitor vector registry, distinct service memory artwork, text-only activity and cached renderer passed.');
