'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const game=path.join(__dirname,'../games/gpt-theme-park');
const Inspector=require(path.join(game,'ui/inspectors/person/inspector.js'));
const html=fs.readFileSync(path.join(game,'index.html'),'utf8');

const nodes=new Map();
const doc={activeElement:null,querySelector:selector=>({
 getBoundingClientRect:()=>selector==='.bottom'?{top:600}:{bottom:77}
}),getElementById:id=>nodes.get(id)};
function node(id,parent){
 assert(html.includes('id="'+id+'"'),id+' must exist in the game');
 const events=new Map(),classes=new Set(),attributes=new Set();
 const element={parent,hidden:false,value:0,textContent:'',style:{},attributes,
  classList:{add:name=>classes.add(name)},
  addEventListener:(event,handler)=>events.set(event,handler),
  dispatch:event=>events.get(event)?.({type:event}),
  toggleAttribute:(name,enable)=>enable?attributes.add(name):attributes.delete(name),
  contains(child){return child===this||!!child.parent&&this.contains(child.parent)},
  closest(selector){assert.equal(selector,'[hidden]');return this.hidden?this:this.parent?.closest(selector)},
  focus(){doc.activeElement=this}
 };
 nodes.set(id,element);
 return element;
}
const guest={id:1,name:'Guest',mood:82,hunger:0,thirst:0,toilet:0,stamina:90,boredom:4};
const staff={...guest,id:2,roleId:'entertainer',name:'Employee'};
const people=new Map([[guest.id,guest],[staff.id,staff]]);
const cards={};
for(const [kind,prefix,needsPrefix] of [['guest','visitor',''],['staff','staff','staff-']]){
 const root=node(prefix+'-inspector');
 root.hidden=true;
 for(const field of ['close','name','profile'])node(prefix+'-'+field,root);
 for(const need of ['hunger','thirst','toilet','stamina','mood','boredom']){
  node(needsPrefix+'need-'+need,root);
  node(needsPrefix+'value-'+need,root);
 }
 cards[kind]={kind,prefix,needsPrefix,resolve:key=>people.get(key),
  identity:person=>({name:person.name,profile:person.roleId??'Visitor'})};
}
const visitor=node('visitor-status',nodes.get('visitor-inspector'));
const welfare=node('staff-welfare',nodes.get('staff-inspector'));
const entertainer=node('staff-entertainment',nodes.get('staff-inspector'));
const control=node('staff-entertainment-plan',entertainer);

const lifecycle=[],pov=[],closed=[];
const inspector=Inspector.create({document:doc,viewport:{innerHeight:700},cards,isInPark:()=>true,
 paintPOV:(kind,person)=>pov.push([kind,person.id]),onClose:kind=>closed.push(kind),invalidate(){}});
inspector.register({id:'visitor-status',kind:'guest',root:'visitor-status',matches:()=>true,
 paint:()=>lifecycle.push('guest paint')});
inspector.register({id:'staff-welfare',kind:'staff',root:'staff-welfare',matches:()=>true,
 paint:()=>lifecycle.push('staff paint'),refresh:()=>lifecycle.push('staff refresh')});
const specialist={
 id:'staff-entertainment',kind:'staff',root:'staff-entertainment',matches:({person})=>person.roleId==='entertainer',
 activate:()=>lifecycle.push('activate'),paint:()=>lifecycle.push('paint'),
 deactivate:()=>lifecycle.push('deactivate'),bind:on=>on('staff-entertainment-plan','change',()=>lifecycle.push('change'))
};
inspector.register(specialist);
assert.throws(()=>inspector.register(specialist),/duplicate/);

inspector.open('guest',guest.id);
assert.equal(nodes.get('value-mood').textContent,'82%');
assert.equal(nodes.get('visitor-inspector').style.maxHeight,'509px');
assert(!visitor.hidden&&welfare.hidden&&entertainer.hidden);
assert.deepEqual(pov.at(-1),['guest',guest.id]);
assert.deepEqual(lifecycle.splice(0),['guest paint']);

inspector.open('staff',staff.id);
assert(visitor.hidden&&!welfare.hidden&&!entertainer.hidden);
assert.deepEqual(closed,['guest']);
assert.deepEqual(lifecycle.splice(0),['staff paint','activate','paint']);
control.disabled=true;
control.dispatch('change');
control.disabled=false;
control.dispatch('change');
inspector.paint();
assert.deepEqual(lifecycle.splice(0),['change','staff refresh','paint']);

control.focus();
staff.roleId='medic';
inspector.paint();
control.dispatch('change');
assert(entertainer.hidden);
assert.equal(doc.activeElement,nodes.get('staff-close'));
assert.deepEqual(lifecycle.splice(0),['staff refresh','deactivate']);

inspector.presentation(false,false);
inspector.paint();
assert(welfare.hidden);
assert.deepEqual(lifecycle.splice(0),[]);
inspector.presentation(true,true);
assert(!welfare.hidden);
assert(nodes.get('staff-inspector').attributes.has('data-person-motion'));
people.delete(staff.id);
inspector.paint();
assert(nodes.get('staff-inspector').hidden);
assert.equal(inspector.selected('staff'),null);
assert.deepEqual(closed,['guest','staff']);
console.log('Person inspector selection, simultaneous sections, focus, hidden inputs, needs, POV and lifecycle passed.');
